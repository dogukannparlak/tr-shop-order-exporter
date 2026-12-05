// Veri katmanı: yüklenen dosyaları tanır, ürün satırlarına çevirir, filtre durumunu tutar ve değişince görünümlere haber verir.
(function (SD) {
  const STORE_ORDER = ShopUI.config.storeIds;
  const sources = {};          // store -> { files: Map, orders }
  let items = [];
  const listeners = [];

  const state = { stores: new Set(), year: 'all', search: '', includeBad: true };

  const label = s => SD.adapters[s]?.label || s;

  // Dosya adı önce, yoksa içerik yapısı
  function detect(name, json) {
    const n = name.toLowerCase();
    if (!Array.isArray(json)) return null;
    for (const s of ['trendyol-milla', 'hepsiburada', 'trendyol', 'amazon', 'temu'])
      if (n.includes(s)) return { kind: 'orders', store: s };
    const o = json.find(x => x && !x.error);
    const s = ['temu', 'trendyol-milla', 'trendyol', 'hepsiburada', 'amazon'].find(k => SD.adapters[k].detect(o));
    return s ? { kind: 'orders', store: s } : null;
  }

  function rebuild() {
    const raw = [];
    for (const s of STORE_ORDER) {
      const source = sources[s];
      if (!source) continue;
      const unique = new Map();
      for (const file of source.files.values()) {
        if (!file.enabled) continue;
        for (const order of file.orders) {
          const id = String(order.orderNo);
          const previous = unique.get(id);
          if (!previous || (previous.error && !order.error)) unique.set(id, order);
        }
      }
      source.orders = [...unique.values()];
      for (const order of source.orders) if (!order.error) raw.push(...SD.adapters[s].toItems(order));
    }
    // Tek ürünlü siparişte fiyat yoksa sipariş toplamı tahmin olarak alınır
    const perOrder = {};
    for (const it of raw) perOrder[it.store + it.orderNo] = (perOrder[it.store + it.orderNo] || 0) + 1;
    items = raw.map((it, i) => {
      if (it.total == null && perOrder[it.store + it.orderNo] === 1 && it.orderTotal != null) { it.total = it.orderTotal; it.estimated = true; }
      return {
        ...it, id: i,
        year: it.date ? it.date.slice(0, 4) : '—',
        recipient: it.recipient,
        // Banka yalnız sitenin verdiği bilgidir (şu an yalnız Trendyol); yoksa kartlı ödemede '—', kartsızda ödeme yöntemi
        bank: it.pay.bank || (it.pay.last4 ? '—' : it.pay.method || '—'), card: it.pay.last4 || '—',
        usd: SD.rates.usd(it.total, it.date),
        rate: SD.rates.rate(it.date),
      };
    });
    if (state.year !== 'all' && !items.some(item => item.year === state.year)) state.year = 'all';
    emit();
  }

  function refreshRates() {
    for (const it of items) { it.usd = SD.rates.usd(it.total, it.date); it.rate = SD.rates.rate(it.date); }
  }

  const spent = it => it.state === 'ok' && it.total != null;

  function filtered() {
    const q = SD.norm(state.search);
    return items.filter(it =>
      (!state.stores.size || state.stores.has(it.store)) &&
      (state.year === 'all' || it.year === state.year) &&
      (state.includeBad || it.state === 'ok') &&
      (!q || SD.norm([it.name, it.recipient, it.category, it.seller, it.orderNo, label(it.store)].join(' ')).includes(q)));
  }

  function emit() { const f = filtered(); for (const fn of listeners) fn(f, items); }

  // Klasör yenilendiğinde dosya listesi eşitlenir. Tekil yüklemede aynı adlı dosya yenilenir.
  async function addFiles(fileList, { replace = false } = {}) {
    const report = [], batch = new Map();
    for (const file of fileList) {
      let json;
      const name = file.name;
      try { json = JSON.parse(await file.text()); } catch { report.push({ type: 'err', key: 'jsonError', values: { name } }); continue; }
      const d = detect(file.name, json);
      if (!d) { report.push({ type: 'err', key: 'unknownSource', values: { name } }); continue; }
      const orders = json.filter(o => o?.orderNo != null
        && (o.error || (Array.isArray(o.items) && o.items.every(item => item && typeof item === 'object'))));
      const skipped = json.length - orders.filter(o => !o.error).length;
      if (json.length && !orders.length) {
        report.push({ type: 'err', key: 'unknownSource', values: { name } });
        continue;
      }
      if (!batch.has(d.store)) batch.set(d.store, new Map());
      batch.get(d.store).set(name, {
        name, orders, enabled: sources[d.store]?.files.get(name)?.enabled ?? true,
      });
      report.push({ type: skipped ? 'warn' : 'ok', key: 'importedFile', values: { name, store: label(d.store), count: orders.length }, skipped });
    }
    if (!batch.size) return report;
    if (replace) for (const k of Object.keys(sources)) delete sources[k];
    for (const [store, incoming] of batch) {
      const source = sources[store] ??= { files: new Map(), orders: [] };
      for (const [name, value] of incoming) source.files.set(name, value);
    }
    rebuild();
    const dates = items.map(i => i.date).filter(Boolean);
    for (const source of Object.values(sources)) {
      for (const file of source.files.values()) {
        for (const order of file.orders) {
          const date = SD.parseDate(order.date);
          if (date) dates.push(date);
        }
      }
    }
    dates.sort();
    const rateMsg = await SD.rates.ensure(dates[0], dates[dates.length - 1]);
    if (rateMsg !== 'ok' && rateMsg !== 'cache') report.push({ type: 'warn', key: 'rateError', values: { error: rateMsg } });
    refreshRates();
    emit();
    return report;
  }

  function clearAll() { for (const k of Object.keys(sources)) delete sources[k]; rebuild(); }

  function selectFile(store, name, enabled) {
    const file = sources[store]?.files.get(name);
    if (!file || file.enabled === enabled) return;
    file.enabled = enabled;
    rebuild();
  }

  SD.data = {
    STORE_ORDER, label, state, spent, addFiles, selectFile, clearAll,
    get items() { return items; },
    get sources() { return sources; },
    set(patch) { Object.assign(state, patch); emit(); },
    onChange(fn) { listeners.push(fn); },
  };
})(window.SD);
