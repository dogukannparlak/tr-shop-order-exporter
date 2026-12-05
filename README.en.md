# tr-shop-order-exporter

[Türkçe](README.md) · **English** · [Version 0.7.14](CHANGELOG.md#0714---2026-12-05)

Export order history from Amazon Türkiye, Hepsiburada, Trendyol, Trendyol Milla and Temu, then review it in a local dashboard.

![Overview of the dashboard loaded with sample orders](docs/images/en-panel-ozet.png)

[Three-step workflow](docs/images/panel-flow.svg) · [Demo screenshots](#demo-screenshots)

## Brave and Chrome

1. Run `node extension/build.mjs` in the repository.
2. Open `brave://extensions` or `chrome://extensions`, enable Developer mode and use **Load unpacked** with `dist/browser-extension`.
3. Sign in to a supported store and open its orders page. Select the extension, choose an order range and start the download.
4. Open **Settings** from the extension launcher, the dashboard hamburger menu, or the dashboard footer. Select **Choose folder and open dashboard** to load your exports. Use **Open dashboard** to skip the folder picker.

Language and appearance controls sit in the header. The dashboard follows the system theme on first use. The theme button switches between light and dark and remembers your choice. Settings and the packaged dashboard share these preferences and, when supported, saved folder access. **Forget folder** removes the saved folder connection. After rebuilding the package, reload the extension on the extensions page.

## Standalone panel

Open `index.html` locally. For static hosting, publish `index.html` and `web/` only. Keep personal exports in `data/` on the device. Select the `examples/` folder to try the dashboard with synthetic orders.

On first launch, **Try sample data** loads built-in example orders and **How do I download my orders?** opens the import guide. After import, the folder tools move into a compact bar. The Products view puts search above the filters and labels show the current store, files, and dates.

Navigate between **Overview**, **Chart**, **Breakdowns** and **Products** from the header on wide screens or from the hamburger menu on narrow screens. The chart shows monthly totals stacked by store color. Select a month to see each store’s spending, order count and item count. Breakdown cards start collapsed and each has its own search, filter and sort controls.

For stores with multiple exports, select the store and click the arrow beside it to choose individual files. The list closes after each change. An order present in multiple selected files counts once. You can also load JSON directly or drag files onto the dashboard.

The browser processes the order JSON. Exchange-rate requests contain the date range, and product thumbnails load from their source URLs.

## Demo screenshots

Captured in Brave as full-page screenshots at a 1440 × 900 viewport. The dashboard images use built-in sample orders and example USD/TRY rates. The picker is shown on a sample store page.

| Preview | What it shows |
|---|---|
| <a href="docs/images/en-panel-ozet.png"><img src="docs/images/en-panel-ozet.png" width="300" alt="Overview"></a> | **Overview** · Total spending, order count and average order |
| <a href="docs/images/panel-grafik.png"><img src="docs/images/panel-grafik.png" width="300" alt="Chart"></a> | **Chart** · Selected month and spending by store |
| <a href="docs/images/panel-tablolar.png"><img src="docs/images/panel-tablolar.png" width="300" alt="Breakdowns"></a> | **Breakdowns** · Expanded recipient table, search and filter |
| <a href="docs/images/panel-urunler.png"><img src="docs/images/panel-urunler.png" width="300" alt="Products"></a> | **Products** · Product search and sortable table |
| <a href="docs/images/panel-ayrinti.png"><img src="docs/images/panel-ayrinti.png" width="300" alt="Product details"></a> | **Product details** · A sample item from order `DEMO-6` |
| <a href="docs/images/panel-ayarlar.png"><img src="docs/images/panel-ayarlar.png" width="300" alt="Settings"></a> | **Settings** · Folder selection and dashboard launch |
| <a href="docs/images/scraper-secim-kutusu.png"><img src="docs/images/scraper-secim-kutusu.png" width="300" alt="Order range picker"></a> | **Order range picker** · Date and order range options |

[Architecture](docs/ARCHITECTURE.md) · [Changelog](CHANGELOG.md)
