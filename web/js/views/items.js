// Tüm ürünler tablosu + satıra tıklayınca açılan ayrıntı penceresi.
(function (SD) {
  const { h, t } = SD;
  const stateLabel = state => t({ ok: 'spentState', iade: 'return', iptal: 'cancelled' }[state]);
  // Temu dökümü (gümrük, ödenen, iade, net) yalnız tabloda sadece Temu satırları varken (Temu çipi tek seçiliyken)
  const temuOnly = rows => rows.length > 0 && rows.every(r => r.store === 'temu');

  function detail(dialog, it) {
    const row = (k, v) => (v == null || v === '' ? null : h('tr', {}, h('th', {}, k), h('td', {}, v)));
    dialog.replaceChildren(h('form', { method: 'dialog', class: 'dlg' },
      h('div', { class: 'dlg-head' },
        SD.webUrl(it.image) ? h('img', { src: SD.webUrl(it.image), alt: '', loading: 'lazy', referrerpolicy: 'no-referrer' }) : null,
        h('h3', { id: 'product-title' }, it.name || t('unnamed'))),
      h('table', { class: 'kv' }, h('tbody', {},
        row(t('store'), SD.data.label(it.store)),
        row(t('orderId'), it.orderNo),
        row(t('date'), it.date ? SD.fmtDate(it.date) : null),
        row(t('recipient'), it.recipient || t('unknownRecipient')),
        row(t('quantity'), it.qty),
        row(t('unitPrice'), SD.fmtTL(it.unit)),
        it.paid == null ? row(t('amount'), (it.estimated ? '≈ ' : '') + SD.fmtTL(it.total)) : null,
        it.paid != null ? row(t('productAmount'), SD.fmtTL(it.line)) : null,
        it.paid != null ? row(t('taxShare'), SD.fmtTL(it.tax)) : null,
        it.paid != null ? row(t('paidShare'), SD.fmtTL(it.paid)) : null,
        it.paid != null ? row(t('refundShare'), it.refund ? SD.fmtTL(it.refund) : '—') : null,
        it.paid != null ? row(t('net'), SD.fmtTL(it.net)) : null,
        row(t('usd'), it.usd != null ? SD.fmtUSD(it.usd) : null),
        row(t('rate'), it.rate ? SD.fmtRate(it.rate) : null),
        row(t('bank'), it.bank),
        row(t('card'), it.card !== '—' ? '•••• ' + it.card : null),
        row(t('category'), it.category),
        row(t('seller'), it.seller),
        row(t('variant'), it.variant),
        row(t('status'), it.statusText),
        row(t('link'), SD.webUrl(it.url) ? h('a', { href: SD.webUrl(it.url), target: '_blank', rel: 'noopener noreferrer' }, t('productPage')) : null))),
      h('div', { class: 'dlg-foot' }, h('button', { class: 'tb-btn', value: 'close' }, t('close')))));
    dialog.showModal();
  }

  SD.views.items = function (root, searchHost) {
    const dialog = h('dialog', { class: 'modal', 'aria-labelledby': 'product-title' });
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    const table = SD.table({
      unit: t('item'), pageSize: 50,
      filterKey: 'recipient', filterLabel: t('recipient'),
      searchPlaceholder: t('searchOrders'),
      searchHost,
      sort: { key: 'date', dir: -1 },
      onRow: it => detail(dialog, it),
      columns: [
        { key: 'date', label: t('date'), cls: 'nowrap', fmt: SD.fmtDate },
        { key: 'name', label: t('product'), cls: 'name', text: it => [it.name, it.orderNo, it.seller].join(' '),
          render: it => h('span', { class: 'name-cell' },
          SD.webUrl(it.image) ? h('img', { src: SD.webUrl(it.image), alt: '', loading: 'lazy', referrerpolicy: 'no-referrer' }) : h('span', { class: 'noimg' }),
          h('span', {}, it.name || t('unnamed'))) },
        { key: 'storeLabel', label: t('store'), text: it => SD.data.label(it.store), sortValue: it => SD.data.label(it.store),
          render: it => h('span', { class: `tag store-${it.store}` }, SD.data.label(it.store)) },
        { key: 'recipient', label: t('recipient'), render: it => it.recipient || t('unknownRecipient') },
        { key: 'category', label: t('category') },
        { key: 'qty', label: t('quantity'), num: true },
        { key: 'total', label: t('amount'), num: true, cls: 'nowrap', when: r => !temuOnly(r), render: it => (it.estimated ? '≈ ' : '') + SD.fmtTL(it.total) },
        { key: 'line', label: t('productAmount'), num: true, cls: 'nowrap', when: temuOnly, fmt: SD.fmtTL },
        { key: 'tax', label: t('customs'), num: true, cls: 'nowrap', when: temuOnly, fmt: SD.fmtTL },
        { key: 'paid', label: t('paid'), num: true, cls: 'nowrap', when: temuOnly, fmt: SD.fmtTL },
        { key: 'refund', label: t('return'), num: true, cls: 'nowrap', when: temuOnly, render: it => (it.refund ? SD.fmtTL(it.refund) : '—') },
        { key: 'net', label: t('net'), num: true, cls: 'nowrap', when: temuOnly, render: it => SD.h('strong', {}, SD.fmtTL(it.net)) },
        { key: 'usd', label: t('usd'), num: true, cls: 'nowrap', fmt: SD.fmtUSD },
        { key: 'bank', label: t('bank'), cls: 'nowrap' },
        { key: 'card', label: t('card') },
        { key: 'state', label: t('status'), text: it => `${stateLabel(it.state)} ${it.statusText || ''}`,
          render: it => h('span', { class: `badge st-${it.state}`, title: it.statusText || '' }, stateLabel(it.state)) },
      ],
    });
    root.replaceChildren(h('h2', { class: 'page-title' }, t('allProducts')), table.el, dialog);
    return items => table.update(items);
  };
})(window.SD);
