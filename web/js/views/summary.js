// Özet satırı: "131 ürün · 2022-08-08 → 2026-09-22 · harcama X TL ≈ $Y (iade/iptal hariç; n ürün) · fiyatı bilinmeyen k ürün"
// ve altında birkaç gösterge kartı.
(function (SD) {
  const { h, t } = SD;
  const b = (txt) => h('strong', { class: 'hl' }, txt);

  SD.views.summary = function (root) {
    return (items) => {
      const heading = h('h2', { class: 'page-title' }, t('summary'));
      if (!items.length) { root.replaceChildren(heading, h('p', { class: 'muted' }, t('noMatch'))); return; }
      const spent = items.filter(SD.data.spent);
      const tl = spent.reduce((a, i) => a + i.total, 0);
      const usd = spent.reduce((a, i) => a + (i.usd || 0), 0);
      const noUsd = spent.filter(i => i.usd == null).length;
      const bad = items.filter(i => i.state !== 'ok').length;
      const badTl = items.filter(i => i.state !== 'ok' && i.total != null).reduce((a, i) => a + (i.paid ?? i.total), 0);   // Temu: iade edilen ödenen
      const noPrice = items.filter(i => i.total == null).length;
      const est = items.filter(i => i.estimated).length;
      const dates = items.map(i => i.date).filter(Boolean).sort();
      const orders = new Set(spent.map(i => i.store + i.orderNo)).size;
      const top = spent.reduce((m, i) => (!m || i.total > m.total ? i : m), null);
      const itemCount = n => t('itemCount', { n: SD.fmtInt(n) });

      const line = h('p', { class: 'summary-line' },
        b(itemCount(items.length)), ' · ',
        dates.length ? `${SD.fmtDate(dates[0])} → ${SD.fmtDate(dates[dates.length - 1])}` : t('noDate'), ` · ${t('spending')} `,
        b(SD.fmtTL(tl)), spent.length > noUsd ? [' ≈ ', b(SD.fmtUSD(usd))] : '',
        h('span', { class: 'muted' }, ` (${t('excludeReturns')}${bad ? `; ${itemCount(bad)}` : ''})`),
        noPrice ? ` · ${t('unknownPrices', { n: SD.fmtInt(noPrice) })}` : '',
        est ? h('span', { class: 'muted' }, ` · ${t('estimatedPrices', { n: SD.fmtInt(est) })}`) : '',
        noUsd ? h('span', { class: 'warn' }, ` · ${t('missingRates', { n: SD.fmtInt(noUsd) })}`) : '');

      const tile = (k, v, sub) => h('div', { class: 'tile' }, h('div', { class: 'tile-k' }, k), h('div', { class: 'tile-v' }, v), sub ? h('div', { class: 'tile-s' }, sub) : null);
      const tiles = h('div', { class: 'tiles' },
        tile(t('orders'), SD.fmtInt(orders), t('excludeReturns')),
        tile(t('averageOrder'), orders ? SD.fmtTL(tl / orders) : '—', orders && !noUsd ? SD.fmtUSD(usd / orders) : null),
        tile(t('returnedCancelled'), SD.fmtTL(badTl), itemCount(bad)),
        tile(t('mostExpensive'), top ? SD.fmtTL(top.total) : '—', top ? top.name || t('unnamed') : null));

      const note = h('p', { class: 'muted small rate-note' }, t('fxNote'));
      // Temu dökümü yalnız Temu tek seçiliyken: ürün tutarı + gümrük vergisi → ödenen − iade = net (harcamaya net girer)
      const st = SD.data.state.stores;
      const temu = st.size === 1 && st.has('temu') ? items.filter(i => i.paid != null) : [];
      const sum = k => temu.reduce((a, i) => a + (i[k] || 0), 0);
      const temuLine = temu.length ? h('p', { class: 'temu-line' },
        h('strong', {}, t('temuNet') + ': '), t('temuFormula', {
          line: SD.fmtTL(sum('line')), tax: SD.fmtTL(sum('tax')), paid: SD.fmtTL(sum('paid')), refund: SD.fmtTL(sum('refund')),
        }) + ' ',
        b(SD.fmtTL(sum('net'))),
        h('span', { class: 'muted' }, ` (${t('temuEstimate')})`)) : null;

      root.replaceChildren(...[heading, line, tiles, temuLine, note].filter(Boolean));
    };
  };
})(window.SD);
