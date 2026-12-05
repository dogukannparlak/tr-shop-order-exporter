# data/

Kendi sipariş dosyaların için klasör. Buradaki kişisel `.json` dosyaları `.gitignore` kapsamındadır. [Kurulum ve demo ekranları](../README.md)

## Kullanım

1. Scraper'ların indirdiği JSON'ları bu klasöre koy. Adlarını değiştirme.
2. Uzantının **Ayarlar** sayfasından **Klasör seç ve paneli aç**'ı kullan. Bağımsız panelde `index.html`'i açıp **Klasör seç** ile bu klasörü seç.
3. Yeni dosya eklediğinde, kayıtlı erişim varsa **Klasörü yenile**'ye bas. Tarayıcı klasör erişimini saklamıyorsa klasörü yeniden seç.

## Tanınan dosyalar

| Site | Dosya adı |
|---|---|
| Hepsiburada | `hepsiburada-siparisler.json` |
| Trendyol | `trendyol-siparisler.json` |
| Trendyol Milla | `trendyol-milla-siparisler.json` |
| Amazon TR | `amazon-siparisler.json` (sayfa sayfa indirdiysen `amazon-siparisler-*.json`) |
| Temu | `temu-siparisler.json` |

- İkinci bir hesabın dosyası `<site>-<ek>-siparisler.json` adıyla (ör. `trendyol-hesap2-siparisler.json`) aynı mağazaya eklenir.
- Aynı sitenin birden çok dosyası sipariş numarasına göre birleştirilir; aynı sipariş iki kez sayılmaz.
- Bu adlara uymayan dosyalar (ör. not, seçim listesi) panelde yok sayılır.
- Demo için panelde **Örnek verilerle dene**'ye bas veya `examples/` klasörünü seç. Bir klasörde gerçek sipariş dosyaları varsa `*.example.json` dosyaları yüklenmez.

## Gizlilik

Sipariş dosyaları adres, maskeli telefon ve kart son haneleri içerebilir. Panel JSON dosyalarını tarayıcıda işler. Kur isteği yalnız tarih aralığını içerir. Ürün küçük resimleri kaynak adreslerinden yüklenir. README görüntüleri yerleşik demo siparişleriyle çekildi.
