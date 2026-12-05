import { copyFile, cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { Script } from 'node:vm';
import { basename } from 'node:path';
import { amazonTabPortName, openBackgroundAmazonTab } from './amazon-tab.mjs';
import { selectRange } from './range-panel.mjs';
import { isOrdersPage, sites } from './sites.mjs';

const output = new URL('../dist/browser-extension/', import.meta.url);
const assets = ['manifest.json', 'background.mjs', 'amazon-tab.mjs', 'amazon-worker.mjs', 'popup.html', 'popup.css', 'popup.mjs', 'sites.mjs', 'options.html', 'options.js'];
const scraperOutput = new URL('scrapers/', output);
const [markup, css] = await Promise.all(
  ['range-panel.html', 'popup.css'].map(file => readFile(new URL(file, import.meta.url), 'utf8')),
);

async function buildScraper(site) {
  const sourceUrl = new URL(`../${site.id}/${site.id}-scraper.js`, import.meta.url);
  let source = await readFile(sourceUrl, 'utf8');
  const rangePanel = /^const askRange = site => [\s\S]*?^const RANGE = await askRange\([^)]+\);/m;
  if (!rangePanel.test(source)) throw new Error(`Aralık seçimi bulunamadı (${site.id})`);
  source = source.replace(rangePanel, 'const RANGE = selectedRange;');
  if (site.wrapped) {
    const entryPoint = /^\(async \(\) => \{/m;
    if (!entryPoint.test(source)) throw new Error(`Betik giriş noktası bulunamadı (${site.id})`);
    source = source.replace(entryPoint, 'await $&');
  }
  const backgroundReader = site.id === 'amazon'
    ? `const openBackgroundAmazonTab = StopExport => (${openBackgroundAmazonTab})(StopExport, ${JSON.stringify(amazonTabPortName)});\n`
    : '';

  const packaged = `// ${site.id}/${site.id}-scraper.js dosyasından üretildi.
(() => {
  const isOrdersPage = ${isOrdersPage};
  const site = ${JSON.stringify({ id: site.id, name: site.name, host: site.host, path: site.path })};
  if (!isOrdersPage(site, location)) return 'wrong-page';

  const running = Symbol.for('tr-shop-order-exporter.running');
  if (window[running]) return 'busy';
  window[running] = true;

  (async () => {
    const selectRange = ${selectRange};
    const selectedRange = await selectRange(site, ${JSON.stringify(markup)}, ${JSON.stringify(css)});
    if (!selectedRange) return;
${backgroundReader}${source}
  })().catch(error => {
    console.error('[Sipariş Dışa Aktarıcı]', error);
    alert('Aktarım başlatılamadı. Sipariş sayfasını yenileyip tekrar dene.');
  }).finally(() => {
    delete window[running];
  });
  return 'started';
})();
`;
  new Script(packaged, { filename: `${site.id}.js` });
  return writeFile(new URL(`${site.id}.js`, scraperOutput), packaged);
}

await mkdir(scraperOutput, { recursive: true });
await Promise.all(assets.map(asset => copyFile(new URL(asset, import.meta.url), new URL(asset, output))));
await Promise.all([
  copyFile(new URL('../index.html', import.meta.url), new URL('index.html', output)),
  cp(new URL('../web/', import.meta.url), new URL('web/', output), {
    recursive: true,
    filter: path => !basename(path).startsWith('.') && !/\.(?:json|csv)$/i.test(path),
  }),
]);
await Promise.all(sites.map(buildScraper));
console.log('Uzantı hazır: dist/browser-extension');
