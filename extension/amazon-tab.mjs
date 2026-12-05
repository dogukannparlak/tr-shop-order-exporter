export const amazonTabPortName = 'amazon-order-pages';

// Paketlenmiş sipariş betiğinde, Amazon sekmesinin yalıtılmış alanında çalışır.
export function openBackgroundAmazonTab(StopExport, portName) {
  const port = chrome.runtime.connect({ name: portName });
  let pending;

  port.onMessage.addListener(({ url, html, error, stopped }) => {
    const request = pending;
    pending = undefined;
    if (!request) return;
    if (error) {
      request.reject(stopped ? new StopExport(error) : new Error(error));
      return;
    }
    try {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const base = doc.createElement('base');
      base.href = url;
      doc.head.prepend(base);
      request.resolve(doc);
    } catch (error) {
      request.reject(error);
    }
  });

  port.onDisconnect.addListener(() => {
    pending?.reject(new StopExport('Amazon arka plan bağlantısı kapandı'));
    pending = undefined;
  });

  return {
    load: url => new Promise((resolve, reject) => {
      pending = { resolve, reject };
      try {
        port.postMessage({ url: url.href });
      } catch {
        pending = undefined;
        reject(new StopExport('Amazon arka plan bağlantısı kapandı'));
      }
    }),
    close: () => port.disconnect(),
  };
}
