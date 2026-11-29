# AXIOM × RESET Studio

**Önce alan aç. Kendi yönünü seç. Küçük bir adımla yeniden başla.**

Kişisel düşünme ve eylem alanı: 31 soruluk yaşam kodu değerlendirmesi, günlük
RESET kartı, "Kendini 21 Günde Değiştir" başlangıç protokolü, 90 günlük yolculuk
(Boşalt · Kodla · Sabitle), hayat oyunu, bilinç & mekân çalışması ve nefes
seansları. Tüm veriler yalnızca tarayıcıda (localStorage) saklanır.

> AXIOM kişisel düzen ve alışkanlık pratiği için bir araçtır; tıbbi, psikolojik
> ya da terapi hizmeti değildir. Hiçbir süre/sonuç garantisi verilmez.

## Kurulum ve çalıştırma

```bash
npm install
npm run dev          # geliştirme sunucusu
npm test             # puanlama / taşıma / yolculuk regresyon testleri
npm run build        # dist/        → Netlify dağıtım çıktısı
npm run build:single # dist-single/ → tek dosyalık taşınabilir index.html
```

## Depo yapısı

```
index.html, src/            Uygulama (vanilla JS + Vite)
  logic/                    Saf iş mantığı: sorular, puanlama, yaşam kodu,
                            türetmeler, 90 gün (DOM'suz, test edilebilir)
  state/                    Şema v2, eski veriden taşıma, güvenli depolama
  views/                    Sahneler: karşılama, bugün, protokol, keşif,
                            oyun, alan, nefes, yolculuk, veri
  ui/                       AXI durum makinesi, iplik sahneleri, DOM yardımcıları
  content/                  21 gün içeriği, AXI metinleri
tests/                      Vitest; prototiple birebir davranışı sabitler
prototype/index.html        Önceki tek dosyalık birleşik prototip (referans)
docs/                       Ürün kararları, felsefe, program, görsel kimlik,
                            canlı site analizi, Higgsfield briefleri, devir
```

## Üretimle ilişki (önemli)

Canlı site **https://axiom-reset.netlify.app** ayrı bir React uygulamasıdır ve
kaynak deposu elimizde değildir; `/api/axi` adlı canlı bir sunucu fonksiyonu
içerir. **Bu depo üretimi doğrudan güncellemez.** Yeni sürüm aynı Netlify
sitesine yalnızca *deploy preview* olarak yüklenir; üretime geçiş bilinçli ve
ayrı bir karardır. Ayrıntı: `docs/CANLI-SITE.md` ve `docs/NETLIFY.md`.

## Korunan davranışlar

- 31 sorunun puanlama tabloları, 6 boyut, 6 yaşam kodu kademesi ve L (14/21/28)
  kuralı prototipten **birebir** taşındı; `tests/` altında sabitlendi.
- Eski veriler okunur: birleşik v1 yedeği, eski AXIOM dışa aktarımı
  (`program`/`days`/`demo`, yapılandırılmış akşam gözlemi dahil) ve aynı
  tarayıcıdaki eski anahtarlar. Ham yedek her zaman `legacyBackup` içinde korunur.

## Belgeler

- `docs/URUN-KARARLARI.md` — araştırma sentezi ve kararlar
- `docs/FELSEFE.md` — kuramsal çerçeve (uyarlama etiketleriyle)
- `docs/PROGRAM-21-GUN.md` — 21 günlük protokol içeriği
- `docs/GORSEL-KIMLIK.md` — görsel dil + AXI hareket durumları
- `docs/research/` — davranış bilimi ve onboarding araştırma özetleri
- `docs/HIGGSFIELD-BRIEF.md` — varlık üretim briefleri
- `docs/DEVIR.md` — başka bir oturumun devam etmesi için devir notu
