import { ordersUrl, sites } from './sites.mjs';

window.ShopUI.mount('launcher');
const storeLinks = document.getElementById('store-links');
for (const site of sites) {
  const item = document.createElement('li');
  const link = document.createElement('a');
  link.href = ordersUrl(site);
  link.textContent = site.name;
  item.append(link);
  storeLinks.append(item);
}
