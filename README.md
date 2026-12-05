# tr-shop-order-exporter

**Türkçe** · [English](README.en.md) · [Sürüm 0.7.14](CHANGELOG.tr.md#0714---2026-12-05)

Hepsiburada, Trendyol, Trendyol Milla, Amazon TR ve Temu sipariş geçmişini tarayıcı uzantısı veya mağaza betikleriyle JSON olarak indirir.
İndirilen dosyalar [sipariş panelinde](#gösterge-paneli-indexhtml) görüntülenir. Panel, tarayıcı uzantısının içinden veya bağımsız olarak açılabilir.

![Örnek siparişler yüklenmiş Özet ekranı](docs/images/panel-ozet.png)

[Üç adımda kullanım akışı](docs/images/panel-akisi.svg) · [Demo ekranları](#demo-ekranları)

Betik ve arayüz değişikliklerini [sürüm notlarından](CHANGELOG.tr.md) takip edebilirsin. Mağazalar, sipariş sayfasını veya veri yapısını değiştirdiğinde indirme uyarlama gerektirebilir.

## Brave ve Chrome uzantısı

1. Proje dizininde `node extension/build.mjs` komutunu çalıştır.
2. Brave'de `brave://extensions`, Chrome'da `chrome://extensions` sayfasını aç.
3. **Geliştirici modu**nu aç. **Paketlenmemiş öğe yükle** ile `dist/browser-extension` klasörünü seç.
4. Mağazada oturum açıp **Siparişlerim** sayfasına git. Uzantı menüsünden **TR Sipariş Dışa Aktarıcı**'yı aç.
5. Sipariş sayfasının ortasında açılan kutuda tarih aralığını veya **Son N sipariş** seçeneğini seçip **İndirmeyi başlat**'a bas.

Özel tarih aralığında iki tarihi istediğin sırayla girebilirsin. Uzantı eski tarihi başlangıç olarak kullanır.

Uzantı Amazon TR, Trendyol, Hepsiburada, Trendyol Milla ve Temu betiklerini paketler. Etkin sekmeye, uzantıyı açtığında verilen geçici erişimi kullanır. Bir betik güncellendiğinde paketi yeniden üretip tarayıcının uzantılar sayfasında **Yenile**'ye bas.

Amazon aktarımı, siparişleri arkada açılan tek bir yardımcı sekmeden okur. İlerleme ve indirme açık tuttuğun sipariş sayfasında kalır. Uzantı, yardımcı sekmeyi okuyabilmek için Amazon TR alan adına erişim ister.

### Ayarlar ve sipariş paneli

- Panelin sağ üstündeki hamburger menüden veya altbilgiden **Ayarlar**’a git. Açılış ekranında doğrudan **Ayarlar** düğmesi de var.
- Ayarlar’da **Klasör seç ve paneli aç** ile sipariş JSON’larını içeren klasörü seç. Panel açılıp dosyaları yükler.
- **Paneli aç** seçim yapmadan paneli açar. Chrome/Brave klasöre kalıcı erişim verebiliyorsa panel kaydedilen klasörü kullanabilir. Klasör seçici yalnız dosya seçimi sağlıyorsa yeni bir açılışta klasörü tekrar seç.
- Dil ve tema düğmeleri üst bardadır. İlk kullanımda sistem teması uygulanır. Tema düğmesi açık ve koyu arasında geçiş yapar ve seçimi hatırlar. Tercihler panel ile Ayarlar arasında ortaktır. **Klasörü unut** kayıtlı klasör bağlantısını kaldırır.
- Bağımsız kullanım için `index.html` dosyasını yerelde aç. Statik yayın yaparken sadece `index.html` ve `web/` dizini gerekir. `data/` kişisel siparişleri içerir.

[Mimari](docs/ARCHITECTURE.tr.md) · [Sürüm notları](CHANGELOG.tr.md)

## Hızlı başlangıç

1. Siteye giriş yap, **Siparişlerim** sayfasını aç, `F5` ile yenile.
2. İlgili scraper dosyasının tamamını kopyala (`Cmd+A`, `Cmd+C`).
3. `F12` → **Console**'a yapıştır, Enter. "allow pasting" uyarısı çıkarsa önce `allow pasting` yaz, sonra yeniden yapıştır.
4. Console filtresine etiketi yaz (aşağıdaki tablo). Sayfanın kırmızı hataları gizlenir, yalnızca ilerleme görünür.
5. Ortada **Hangi siparişler indirilsin?** kutusu çıkar; aralığı seç ([ayrıntı](#tarih-aralığı--son-n-sipariş)), **İndirmeyi başlat**'a bas.
6. Sol altta ilerleme kutusu çıkar. Bitince JSON iner; Console'daki `hatalar:` satırı kaç hata olduğunu söyler.

| Site | Scraper | Başlangıç sayfası | Etiket | İnen dosya |
|---|---|---|---|---|
| Hepsiburada | `hepsiburada/hepsiburada-scraper.js` | hepsiburada.com/siparislerim | `[HB]` | `hepsiburada-siparisler.json` |
| Trendyol | `trendyol/trendyol-scraper.js` | trendyol.com/hesabim/siparislerim | `[TY]` | `trendyol-siparisler.json` |
| Trendyol Milla | `trendyol-milla/trendyol-milla-scraper.js` | trendyol-milla.com/hesabim/siparislerim | `[MILLA]` | `trendyol-milla-siparisler.json` |
| Amazon TR | `amazon/amazon-scraper.js` | amazon.com.tr → Siparişlerim | `[AMZ]` | `amazon-siparisler.json` |
| Temu | `temu/temu-scraper.js` | temu.com/tr/bgt_orders.html | `[TEMU]` | `temu-siparisler.json` |

### Tarih aralığı / son N sipariş

Scraper'ı yapıştırınca sayfada **Hangi siparişler indirilsin?** kutusu çıkar: Tümü, son 1 / 3 / 6 ay, son 1 yıl, tarih aralığı ya da son N sipariş. Seçince altında ne indirileceği yazar; **İndirmeyi başlat**'a bas.

![Örnek sipariş sayfasında Amazon TR tarih ve sipariş aralığı seçicisi](docs/images/scraper-secim-kutusu.png)

*Görsel, uzantının Amazon TR renk düzenini örnek bir sayfada gösteriyor.*

Kutuyu atlamak için scraper'dan önce Console'a `window.RANGE = { months: 3, from: null, to: null, last: null }` yaz (`from` / `to`: `'YYYY-AA-GG'`).

Liste en yeniden eskiye gittiği için tarih alt sınırında tarama durur. `to` ile eski bir aralık isterken aradaki yeni siparişler de taranır (atlanır), bu yüzden biraz daha yavaş olabilir. Temu'da iade listesi yine tam okunur. Tarih kutusu mağazanın sipariş sayfasında açılır. `index.html` paneli indirilen dosyaları görüntüler.

Aynı sekmede ikinci kez çalıştırmadan önce `F5` yap. Hepsiburada ve Trendyol kodları fonksiyona sarılı değil, tekrar yapıştırınca çakışır.

## Çıktı

- **Sipariş:** no, tarih, durum, toplam, teslimat adresi (alıcı, adres, il/ilçe, maskeli telefon).
- **Ödeme:** yöntem, kart son haneleri, banka/taksit, kargo, indirim kalemleri.
- **Ürün (satır bazlı):** ad, adet, fiyat, ürün kodu, link, görsel, satıcı, durum, kargo firması ve takip no, teslim tarihi.
- Bulunamayan alan `"-"` olur. Hatalı sipariş `error` alanıyla kayda girer, diğerleri devam eder.

Fiyat alanları siteye göre değişir:

| Site | Alanlar |
|---|---|
| Hepsiburada | `price` = satır toplamı (adet dahil), `unitPrice` = birim fiyat |
| Trendyol / Milla | `unitPrice` = birim fiyat, `lineTotal` = adet × birim |
| Amazon | `unitPrice` = birim fiyat, `lineTotal` = adet × birim (KDV dahil sayfa fiyatı) |
| Temu | `unitPrice` = birim fiyat, `lineTotal` = adet × birim; ithalat vergisi yalnız sipariş toplamında (`payment.importTax`) |

Alan yapısını `examples/*-siparisler.example.json` dosyalarında görebilirsin. Örneklerdeki kişiler, adresler, sipariş ve kart numaraları uydurmadır; ürün görselleri `examples/img/` altındaki basit simgelerdir.

## Gösterge paneli (`index.html`)

İndirilen JSON'ları tek sayfada özetler. Yalnız HTML, CSS ve JS; kurulum, derleme ya da sunucu gerekmez.

1. Scraper'ların indirdiği JSON'ları bir klasöre koy (ör. `data/`, git'e girmez). Adlarını değiştirme: dosyalar `<site>-siparisler*.json` adından tanınır. İkinci bir hesabın dosyası `<site>-<ek>-siparisler.json` adıyla (ör. `trendyol-hesap2-siparisler.json`) aynı mağazaya eklenir.
2. `index.html`'i tarayıcıda aç, **Klasör seç**'e tıkla, klasörü seç.
3. Tarayıcı klasör erişimini kaydetmeyi destekliyorsa panel sonraki açılışta kayıtlı klasörü tekrar kullanabilir. Gerekirse **Klasörü oku** ile erişim ver. Klasöre yeni dosya eklediğinde **Klasörü yenile**’ye bas.

Denemek için `examples/` klasörünü seç: klasörde gerçek dosya yoksa örnekler (`*.example.json`) yüklenir. Dosyaları sayfaya sürüklemek ya da **JSON yükle** de çalışır.

İlk ekranda **Örnek verilerle dene** düğmesi örnek siparişleri yükler. **Siparişlerimi nasıl indiririm?** bağlantısı indirme adımlarını açar. Veri yüklendiğinde klasör ve yenileme araçları kompakt bir satıra taşınır. Üst menüden **Ürünler**’e geçince arama en üstte görünür. Mağaza, dosya ve tarih bilgileri gösterilen verinin kapsamını belirtir.

**Özet**, **Grafik**, **Dağılımlar** ve **Ürünler** geniş ekranda üst barda, dar ekranda hamburger menüde görünür. Adres değişirken yüklenen dosyalar ve filtreler açık sekmede kalır. Aynı mağaza için birden fazla JSON yüklersen mağazayı seçip sağındaki oka bas. Bir dosyanın seçimini değiştirince liste kapanır. Birden fazla seçili dosyada bulunan aynı sipariş bir kez sayılır.

**Neler var**

- **Özet satırı:** ürün sayısı, tarih aralığı, harcama TL ve dolar (iade/iptal hariç), fiyatı bilinmeyen ürünler; altında sipariş sayısı, ortalama sipariş, iade/iptal tutarı, en pahalı ürün.
- **Genel filtreler:** mağaza çipleri, yıl, iade/iptal satırlarını gizle/göster. Bütün tablolar ve grafik bunlara göre güncellenir.
- **Aylık harcama grafiği:** TL / dolar. Toplam harcama ve seçili ayın tutarı grafiğin üstünde görünür. Her sütun ayın harcamasını mağaza renklerine böler. Bir aya basınca sağ panelde mağaza bazında tutar, sipariş ve ürün sayısı açılır. Oklarla önceki ve sonraki aylara gidilebilir. **Sipariş olmayan ayları gizle** seçeneği boş ayları atlar.
- **Dağılımlar:** alıcı, mağaza, banka ve kart, yıl, kategori kartları kapalı başlar. Başlığa basınca arama, bağımsız filtre ve sıralanabilir tablo açılır.
- **Tüm ürünler:** arama, alıcı filtresi, sıralama, sayfalama; satıra tıklayınca ayrıntı penceresi.

### Demo ekranları

Brave’de 1440 × 900 görünüm alanıyla tam sayfa çekildi. Panelde yerleşik demo siparişleri ve örnek USD/TRY değerleri kullanıldı.

| Önizleme | Gösterilen bölüm |
|---|---|
| <a href="docs/images/panel-ozet.png"><img src="docs/images/panel-ozet.png" width="300" alt="Özet"></a> | **Özet** · Toplam harcama, sipariş sayısı ve ortalama sipariş |
| <a href="docs/images/panel-grafik.png"><img src="docs/images/panel-grafik.png" width="300" alt="Grafik"></a> | **Grafik** · Seçilen ay ve mağaza bazında harcama dökümü |
| <a href="docs/images/panel-tablolar.png"><img src="docs/images/panel-tablolar.png" width="300" alt="Dağılımlar"></a> | **Dağılımlar** · Açık alıcı kartı, tablo araması ve filtre |
| <a href="docs/images/panel-urunler.png"><img src="docs/images/panel-urunler.png" width="300" alt="Ürünler"></a> | **Ürünler** · Arama ve sıralanabilir ürün tablosu |
| <a href="docs/images/panel-ayrinti.png"><img src="docs/images/panel-ayrinti.png" width="300" alt="Ürün ayrıntısı"></a> | **Ürün ayrıntısı** · `DEMO-6` siparişinden örnek ürün |
| <a href="docs/images/panel-ayarlar.png"><img src="docs/images/panel-ayarlar.png" width="300" alt="Ayarlar"></a> | **Ayarlar** · Klasör seçimi ve paneli açma |
| <a href="docs/images/scraper-secim-kutusu.png"><img src="docs/images/scraper-secim-kutusu.png" width="300" alt="Tarih seçici"></a> | **Tarih seçici** · Örnek mağaza sayfasında sipariş aralığı |

### Hesaplama kuralları

- **Harcama:** durumu iade ya da iptal olmayan ürün satırlarının toplamı. Adet sütunları iade/iptal dahil tüm satırları sayar.
- **Banka:** yalnız site veriyorsa görünür (şu an yalnız Trendyol). Diğerlerinde `—`; kartsız ödemede yöntem yazılır (Hepsipay, Trendyol Cüzdan, Hediye çeki).
- **Dolar:** alış gününün USD/TRY kuru, [Frankfurter](https://frankfurter.dev) (açık kaynak API, Avrupa Merkez Bankası referans kuru; hafta sonu ve tatilde önceki iş günü). API'ye yalnız tarih aralığı gönderilir, kurlar tarayıcıda (`localStorage`) saklanır. Bankanın uyguladığı kurdan farklıdır ve API hatalı/eksik dönebilir: **dolar tutarları yaklaşıktır.** API'ye ulaşılamazsa dolar sütunları boş kalır.
- **Fiyatı olmayan ürün:** sipariş tek ürünlüyse sipariş toplamı kullanılır ve `≈` ile işaretlenir.
- **Temu:** ürün satırları gümrük (ithalat) vergisini içermez, sipariş toplamı içerir. Panel ürün başına şunları gösterir (yalnız **Temu** çipi tek seçiliyken: özet satırının altında Temu net dökümü, tabloda Ürün tutarı / Gümrük / Ödenen / İade / Net sütunları; ayrıntı penceresinde her zaman):
  - **Gümrük vergisi:** siparişte ödenen ithalat vergisi, ürünlere satır tutarı oranında.
  - **Ödenen:** sipariş toplamının ürün payı (vergi dahil, kupon/kredi sonrası).
  - **İade:** Temu'nun iade kayıtları (vergi iadesi dahil), kaydın kapsadığı ürünlere ödenen oranında; kaydı olmayan iade (ör. iptal sipariş) siparişin tüm ürünlerine.
  - **Net = Ödenen − İade.** Tabloda Temu ürünlerinin **Tutar**'ı her zaman nettir (tüm mağazalar seçiliyken de). Harcamaya net girer; tamamı iade edilen ürün iade sayılır (net 0), kısmi iadede net düşer.
  - Dağıtımlar çıkarımdır. "Fiyat ayarlaması" iadelerinin tutarı Temu verisinde yok; bu ürünlerin neti fazla görünebilir.

**Yapı**

```
index.html
web/css/style.css
web/css/footer.css          altbilgi yerleşimi
web/js/preferences.js      üst bar, gezinme menüsü, dil ve tema tercihleri
web/js/pages.js            panel görünümleri
web/js/components/site-links.js  ortak dış bağlantılar ve sosyal simgeler
web/js/components/footer.js ortak altbilgi
web/js/util.js              biçimlendirme, tarih/tutar ayrıştırma, durum sınıflandırma
web/js/rates.js             USD/TRY kuru (Frankfurter + önbellek)
web/js/adapters/*.js        site başına: sipariş JSON'u -> ortak ürün satırı
web/js/data.js              dosya tanıma, birleştirme, filtre durumu
web/js/folder.js            klasör seçimi
web/js/components/table.js  aranabilir, sıralanabilir tablo
web/js/views/*.js           özet, grafik, tablolar, ürün listesi
web/js/app.js               bağlama
```

Dosyalar klasik `<script>` ile yüklenir, böylece sayfa `file://` üzerinden de çalışır. Yeni site eklerken `web/js/adapters/`, `index.html`, `web/js/preferences.js` ve uzantının mağaza listesi güncellenir.

## Siteye özel notlar

**Trendyol:** Sitenin iç sipariş API'sini kullanır (liste `api/orders`, detay `m-order-detail`). Fiyatı olmayan tek ürünlü siparişte fiyat ara toplamdan hesaplanır ve `priceEstimated: true` yazılır. Cüzdan ödemeleri `Cüzdan` olarak işaretlenir. Bazı ürünlerde kategori `"-"` gelir.

**Trendyol Milla:** Trendyol ile aynı altyapı ve kod. Fark: alan adı, `channelId=8`, dosya adı, etiket. Beden/renk `variant` alanında.

**Hepsiburada:** Sayfayı sonuna kadar kaydırır, her siparişi açıp ekrandan okur. Adet `xN` rozetinden gelir. Detay 6 saniyede açılmazsa o sipariş boş kalır (`items[0].name = "-"`). Bu durum dosyaya `error` olarak yazılmaz, yalnızca Console'daki `hatalar:` listesinde görünür. Görürsen scraper'ı yeniden çalıştır.

**Temu:** Liste `api/bg/aristotle/user_order_list`, detay `bgt_order_detail.html` içindeki `window.rawData`, iadeler "İadeler" sekmesinin isteğinden okunur. Ürün satırları ithalat vergisini içermez; sipariş toplamı içerir. Temu satıcı adı, kategori, banka ve takip no vermez. Kart bazen yalnız marka olarak gelir.

**Amazon:**
- `AUTO = true` (varsayılan): yılları ve sayfaları kendisi gezer, art arda 3 boş yılda durur. `AUTO = false`: yalnızca açık sayfayı alır.
- Konsoldan çalıştırıldığında Amazon betiği, liste ve detayları okumak için aynı oturumda bir yardımcı sekme açar. Tarayıcı sekmeyi engellerse ilerleme kutusundaki **Amazon sekmesini aç ve devam et** düğmesini kullan.
- Adet, ürün görselindeki rozetten okunur (rozet yoksa 1).
- Eski siparişlerin çoğunda Amazon durum metni vermez, ürün durumu `"-"` kalır.
- Scraper, iade penceresi metni olan ürünlere `"Teslim edildi (çıkarım)"` yazar. Bu çıkarımdır, kesin bilgi değil.
- İptal edilen siparişlerde toplam, adres ve ödeme `"-"` olur.
- `check.match: false` hata olmak zorunda değil; promosyon, vade farkı veya hediye kartı toplamı kaydırabilir.
- Captcha çıkarsa kod durur ve o ana kadarkini indirir.

## Gizlilik

- İndirilen JSON'lar kişisel veri içerir: adres, maskeli telefon, kart son haneleri. Paylaşma, herkese açık repoya koyma.
- `.gitignore` gerçek `*-siparisler.json` dosyalarını ve `data/` içindeki JSON'ları dışarıda tutar.
- Panel sipariş JSON’larını tarayıcıda işler. Kur servisine yalnız tarih aralığı gönderilir. Ürün küçük resimleri kaynak adreslerinden yüklenir.

## Sınırlar

- Yalnızca GET isteği atılır, istekler arasında bekleme vardır (Amazon'da daha uzun). Captcha, 403 veya "çok fazla istek" görürsen sayfayı yenile, bir süre bekle.
- Yöntem sitelerin belgelenmemiş yapısına dayanır; site değişirse scraper bozulabilir.
- Sitelerin kullanım şartlarını kontrol etmedim. Kendi hesabın ve kendi verin için kullan.
