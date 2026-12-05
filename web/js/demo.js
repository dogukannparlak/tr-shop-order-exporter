// Kişisel veri içermeyen, çevrimdışı açılabilen örnek siparişler.
(function (SD) {
  SD.demoFiles = function () {
    const rows = [
      ['amazon', '2026-01-12', 640, 'demoStand'],
      ['hepsiburada', '2026-01-19', 230, 'demoCable'],
      ['trendyol', '2026-03-05', 420, 'demoNotebook'],
      ['amazon', '2026-03-19', 180, 'demoCable'],
      ['hepsiburada', '2026-04-08', 520, 'demoStand'],
      ['trendyol', '2026-04-14', 160, 'demoNotebook'],
    ];
    const files = new Map();
    for (const [index, [store, date, total, item]] of rows.entries()) {
      if (!files.has(store)) files.set(store, []);
      files.get(store).push({
        orderNo: 'DEMO-' + (index + 1),
        date,
        total,
        items: [{ name: SD.t(item), quantity: 1, unitPrice: total, lineTotal: total, price: total }],
      });
    }
    return [...files].map(([store, orders]) => ({
      name: store + '-demo-siparisler.json',
      text: async () => JSON.stringify(orders),
    }));
  };
})(window.SD);
