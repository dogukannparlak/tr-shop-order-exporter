import { isOrdersPage, sites } from './sites.mjs';
import { registerAmazonWorker } from './amazon-worker.mjs';

registerAmazonWorker();

chrome.action.onClicked.addListener(async tab => {
  try {
    const url = tab.url && new URL(tab.url);
    const site = url && sites.find(candidate => isOrdersPage(candidate, url));
    if (!site || tab.id == null) {
      await chrome.tabs.create({ url: chrome.runtime.getURL('popup.html') });
      return;
    }

    const [injection] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      world: 'ISOLATED',
      files: [`scrapers/${site.id}.js`],
    });
    if (injection?.result === 'wrong-page') {
      await chrome.tabs.create({ url: chrome.runtime.getURL('popup.html') });
    }
  } catch (error) {
    console.error('[Sipariş Dışa Aktarıcı]', error);
    await chrome.tabs.create({ url: chrome.runtime.getURL('popup.html') });
  }
});
