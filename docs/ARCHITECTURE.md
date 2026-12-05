# Architecture

**English** · [Türkçe](ARCHITECTURE.tr.md)

The dashboard is a static page. `index.html` declares the sections and loads classic scripts so it can run from `file://`. `web/css/style.css` defines the palette, layouts and interaction styles. `web/js/preferences.js` provides the shared header and appearance preferences. The dashboard, settings and launcher share the footer component in `web/js/components/footer.js` and its styles in `web/css/footer.css`. The header menu and footer share external links from `web/js/components/site-links.js`. Interface strings are in `web/js/i18n/`.

`web/js/pages.js` routes between the overview, chart, breakdowns and products using URL fragments. Each page shares the imports and filters held in memory. The data layer keeps each store's files separately and deduplicates the orders from selected files.

On narrow screens, dashboard links move into the hamburger menu. In the extension, Settings is available from both the menu and the footer. The portfolio-style footer lays out the brand, navigation and social links in three columns and centers them in one column as its container narrows. The first visit follows the system theme. The theme button saves a light or dark preference.

`web/js/folder.js` reads exports, then `web/js/data.js` validates and deduplicates orders by store before adapters produce product rows. Views subscribe to the filtered dataset. Exchange-rate requests receive date bounds, and product thumbnails load from their source URLs.

The extension build includes the same dashboard with its options page and scraper bundle. The options page transfers the selected files through a one-time IndexedDB record on the extension origin. The dashboard consumes that record and removes it. When the directory API is supported, IndexedDB can also retain the directory handle. The package excludes the repository’s personal exports.

## Demo images

`web/js/demo.js` supplies synthetic order files through the dashboard’s normal import flow. The [README gallery](../README.en.md#demo-screenshots) uses these orders and example exchange rates. Its order picker image uses the actual extension dialog on a sample page without a signed-in store account. All captures are full-page Brave screenshots using a 1440 × 900 viewport.
