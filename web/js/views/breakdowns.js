// Grup özetleri (Alıcı, Mağaza, Banka ve kart, Yıl, Kategori). Adet tüm satırları sayar; TL ve Dolar yalnız harcamayı (iade/iptal hariç).
(function (SD) {
  const { h, t } = SD;

  const groups = () => [
    { id: 'recipient', title: t('recipient'), keys: [['recipient', t('recipient')]] },
    { id: 'store', title: t('store'), keys: [['storeLabel', t('store')]], minGroups: 2 },
    { id: 'card', title: t('bankAndCard'), keys: [['bank', t('bank')], ['card', t('card')]] },
    { id: 'year', title: t('year'), keys: [['year', t('year')]], sort: { key: 'year', dir: -1 } },
    { id: 'category', title: t('category'), keys: [['category', t('category')]], skipEmpty: true },
  ];

  function group(items, keys) {
    const m = new Map();
    for (const it of items) {
      const vals = keys.map(([k]) => (k === 'storeLabel' ? SD.data.label(it.store) : k === 'recipient' ? it.recipient || t('unknownRecipient') : it[k]) ?? '—');
      const id = vals.join('\u0000');
      if (!m.has(id)) m.set(id, Object.assign(Object.fromEntries(keys.map(([k], i) => [k, vals[i]])), { n: 0, tl: 0, usd: 0 }));
      const g = m.get(id);
      g.n++;
      if (SD.data.spent(it)) { g.tl += it.total; g.usd += it.usd || 0; }
    }
    return [...m.values()];
  }

  SD.views.breakdowns = function (root) {
    const cards = groups().map(g => {
      const [[filterKey, filterLabel]] = g.keys;
      const table = SD.table({
        unit: t('row'),
        filterKey, filterLabel,
        searchPlaceholder: t('searchFields', { fields: g.keys.map(k => k[1].toLocaleLowerCase(SD.locale())).join(', ') }),
        sort: g.sort || { key: 'usd', dir: -1 },
        columns: [
          ...g.keys.map(([k, l]) => ({ key: k, label: l })),
          { key: 'n', label: t('quantity'), num: true, fmt: SD.fmtInt },
          { key: 'tl', label: 'TL', num: true, fmt: SD.fmtTL },
          { key: 'usd', label: t('usd'), num: true, fmt: SD.fmtUSD },
        ],
      });
      const card = h('details', { class: 'card breakdown-card' },
        h('summary', {}, h('span', {}, g.title)),
        h('div', { class: 'breakdown-content' }, table.el));
      return { g, table, card };
    });
    root.replaceChildren(h('h2', { class: 'page-title' }, t('breakdownsPage')),
      h('div', { class: 'grid' }, cards.map(c => c.card)));

    return (items) => {
      for (const { g, table, card } of cards) {
        const rows = group(items, g.keys);
        const hide = (g.minGroups && rows.length < g.minGroups) ||
          (g.skipEmpty && rows.every(r => r[g.keys[0][0]] === '—'));
        card.hidden = !!hide;
        if (!hide) table.update(rows);
      }
    };
  };
})(window.SD);
