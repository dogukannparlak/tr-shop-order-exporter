export const sites = [
  { id: 'amazon', name: 'Amazon TR', host: 'amazon.com.tr', path: '/your-orders/orders', wrapped: true },
  { id: 'trendyol', name: 'Trendyol', host: 'trendyol.com', path: '/hesabim/siparislerim' },
  { id: 'hepsiburada', name: 'Hepsiburada', host: 'hepsiburada.com', path: '/siparislerim' },
  { id: 'trendyol-milla', name: 'Trendyol Milla', host: 'trendyol-milla.com', path: '/hesabim/siparislerim', wrapped: true },
  { id: 'temu', name: 'Temu', host: 'temu.com', path: '/tr/bgt_orders.html', wrapped: true },
];

// Paketlenen betik de bu kontrolü kendi sekmesinde tekrar yapar.
export function isOrdersPage(site, url) {
  return url.protocol === 'https:'
    && url.hostname.replace(/^www\./, '') === site.host
    && url.pathname.replace(/\/$/, '') === site.path;
}

export function ordersUrl(site) {
  return `https://www.${site.host}${site.path}`;
}
