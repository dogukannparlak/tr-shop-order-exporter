# Mimari

[English](ARCHITECTURE.md) · **Türkçe**

Sipariş paneli statik bir sayfadır. `index.html` bölümleri tanımlar ve `file://` üzerinde çalışabilmek için klasik betikler yükler. `web/css/style.css` renkleri, yerleşimi ve etkileşim stillerini içerir. `web/js/preferences.js` ortak üst çubuğu ve görünüm tercihlerini yönetir. Panel, ayarlar ve açılış ekranı ortak altbilgi için `web/js/components/footer.js` ile `web/css/footer.css` dosyalarını kullanır. Menü ve altbilginin dış bağlantıları `web/js/components/site-links.js` içinde, arayüz metinleri `web/js/i18n/` altındadır.

`web/js/pages.js` adresin `#` bölümünü kullanarak özet, grafik, dağılımlar ve ürünler arasında geçiş yapar. Yüklenmiş dosyalar ve filtreler bu sayfalar arasında bellekte kalır. Veri katmanı mağazaların dosyalarını ayrı tutar ve seçili dosyalardaki siparişleri tekilleştirir.

Dar ekranda panel bağlantıları hamburger menüye geçer. Ayarlar bağlantısı uzantıda menü ve altbilgide görünür. Portföy düzenindeki altbilgi, geniş içerik alanında kimlik, bağlantılar ve sosyal simgeleri üç sütunda gösterir. İçerik daraldığında bunları tek sütunda ortalar. İlk kullanımda tema sistemden okunur. Tema düğmesi açık veya koyu tercihini kaydeder.

`web/js/folder.js` sipariş dosyalarını okur. `web/js/data.js` siparişleri doğrular ve mağaza bazında tekilleştirir. Mağaza adaptörleri ürüne çevirir, görünümler filtrelenmiş veriyi gösterir. Kur servisine yalnız tarih sınırları gönderilir. Ürün küçük resimleri kaynak adreslerinden yüklenir.

Uzantı paketi aynı paneli, ayarları ve sipariş betiklerini içerir. Ayarlar, seçilen dosyaları uzantının IndexedDB alanında tek kullanımlık bir kayıtla panele aktarır. Panel bu kaydı okur ve kaldırır. Klasör erişim API’si destekleniyorsa klasör tutamacı da saklanabilir. Depodaki kişisel sipariş dosyaları pakete alınmaz.

## Demo görselleri

`web/js/demo.js` örnek siparişleri panelin normal içe aktarma akışına verir. [README galerisi](../README.md#demo-ekranları) bu siparişleri ve örnek döviz kurlarını kullanır. Tarih seçici, oturum açılmamış örnek bir sayfada uzantının kendi seçim kutusuyla gösterilir. Görseller Brave’de 1440 × 900 görünüm alanıyla tam sayfa çekildi.
