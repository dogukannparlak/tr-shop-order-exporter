import { amazonTabPortName } from './amazon-tab.mjs';
import { isOrdersPage, sites } from './sites.mjs';

const amazon = sites.find(site => site.id === 'amazon');
const listPath = amazon.path;
const detailPath = '/your-orders/order-details';

// Bu fonksiyon, gezinmesi tamamlanan yardımcı sekmede çalışır.
function snapshotAmazonPage(request) {
  const current = new URL(location.href);
  const target = new URL(request);
  if (document.readyState !== 'complete') return null;

  if (/validateCaptcha/i.test(current.pathname) || document.querySelector('form[action*="validateCaptcha"]')
      || /Robot Check|Type the characters you see|Karakterleri yazın/i.test(document.title)) {
    return { error: 'captcha', stopped: true };
  }
  if (current.pathname.startsWith('/ap/')) {
    return { error: 'Amazon oturum açma sayfası döndürdü', stopped: true };
  }
  if (current.pathname !== target.pathname) return null;

  const get = (url, key, fallback = null) => url.searchParams.get(key) || fallback;
  const list = target.pathname.endsWith('/orders');
  const ready = list
    ? get(current, 'timeFilter') === get(target, 'timeFilter')
      && get(current, 'page', '0') === get(target, 'page', '0')
      && document.querySelector('select[name="timeFilter"]')
    : get(current, 'orderID') === get(target, 'orderID')
      && document.querySelector('[data-component="orderId"]');
  return ready ? { url: location.href, html: document.documentElement.outerHTML } : null;
}

async function waitForAmazonPage(tabId, target, isConnected) {
  const deadline = Date.now() + 15000;
  while (isConnected() && Date.now() < deadline) {
    await new Promise(resolve => setTimeout(resolve, 250));
    const tab = await chrome.tabs.get(tabId).catch(() => null);
    if (!tab) return { error: 'yardımcı Amazon sekmesi kapatıldı', stopped: true };
    if (tab.status !== 'complete' || tab.pendingUrl) continue;
    if (!tab.url || new URL(tab.url).origin !== target.origin) {
      return { error: 'Amazon farklı bir adrese yönlendirdi', stopped: true };
    }
    let result;
    try {
      [{ result } = {}] = await chrome.scripting.executeScript({
        target: { tabId },
        func: snapshotAmazonPage,
        args: [target.href],
      });
    } catch {
      continue; // Belge hazırlanırken sekme tekrar gezinmeye başlayabilir.
    }
    if (result) return result;
  }
  return { error: target.pathname === listPath ? 'sipariş listesi yüklenemedi' : 'sipariş alanı bulunamadı' };
}

export function registerAmazonWorker() {
  chrome.runtime.onConnect.addListener(port => {
    if (port.name !== amazonTabPortName) return;
    const { tab, url, frameId } = port.sender ?? {};
    if (tab?.id == null || frameId !== 0 || !url || !isOrdersPage(amazon, new URL(url))) {
      port.disconnect();
      return;
    }
    const origin = new URL(url).origin;
    let helper;
    let connected = true;
    let busy = false;

    port.onDisconnect.addListener(() => {
      connected = false;
      helper?.then(({ id }) => chrome.tabs.remove(id)).catch(() => {});
    });

    port.onMessage.addListener(async message => {
      if (busy || !connected) return;
      busy = true;
      try {
        const target = new URL(message.url);
        if (target.origin !== origin || ![listPath, detailPath].includes(target.pathname)) {
          throw new Error('Geçersiz Amazon sipariş adresi');
        }

        if (helper) {
          const { id } = await helper;
          const current = await chrome.tabs.get(id);
          if (current.url === target.href) await chrome.tabs.reload(id);
          else await chrome.tabs.update(id, { url: target.href });
        } else {
          helper = chrome.tabs.create({ url: target.href, active: false, windowId: tab.windowId });
        }
        const { id } = await helper;
        const result = await waitForAmazonPage(id, target, () => connected);
        if (connected) port.postMessage(result);
      } catch (error) {
        if (connected) port.postMessage({ error: error.message, stopped: true });
      } finally {
        busy = false;
      }
    });
  });
}
