# Devir Notu — Devam Edecek Oturum İçin

Son güncelleme: 29 Kas 2026.

## Projenin kısa hikâyesi

- Canlı üretim: https://axiom-reset.netlify.app — React SPA + `POST /api/axi`
  fonksiyonu. **Kaynağı elimizde yok; üretime bu depodan dağıtım YAPILMAZ.**
  Ayrıntı: `CANLI-SITE.md`, `NETLIFY.md`.
- Bu depo: tek dosyalık birleşik prototipin (prototype/index.html) modüler,
  yeniden tasarlanmış halefi. Mobil öncelikli, sahne tabanlı, AXI rehberli.
- Kuramsal çerçeve kullanıcının verdiği metinden uyarlandı (`FELSEFE.md`):
  anti-vizyon/vizyon, kimlik, otopilot kesme, sibernetik döngü, hayat oyunu.
- **"Kendini 1 Günde Değiştir" → "Kendini 21 Günde Değiştir"** (kullanıcı kararı):
  üç faz (Uyumsuzluk 1–7, Belirsizlik 8–14, Keşif 15–21), Boşalt fazının
  varsayılanı. İçerik: `PROGRAM-21-GUN.md` + `src/content/protocol21.js`.

## Mimari

- Vanilla JS + Vite. `src/logic` (saf, DOM'suz) + `src/state` (şema v2 +
  taşıma + güvenli depolama) + `src/views` (sahneler) + `src/ui` (AXI, iplik
  canvas, DOM yardımcıları) + `src/content` (metinler).
- Puanlama/kademeler prototipten birebir; `tests/` regresyon fikstürleriyle
  sabit. DEĞİŞTİRME — mevcut kullanıcıların profili sessizce değişir.
- Depolama anahtarı `axiom.reset.unified.v2`; eskiler okunur: v1, yeniden.protocol.v1,
  axiom.program.v2, axiom.days.v1, axiom.demo.v1. Ham yedek `legacyBackup`te korunur.
- UI durumu (onboarding bayrağı) ayrı anahtarda: `axiom.reset.ui.v1`.

## Bilinçli kararlar

1. Değerlendirme giriş kapısı değil; karşılama → tek seçim → ilk 2 dk eylem →
   günlük kart. (`URUN-KARARLARI.md`)
2. Seri sayacı yok; birincil metrik azalmayan "toplam pratik günü".
3. AXI tamamen yerel senaryolu ve bunu her yüzeyde söylüyor. Gerçek AI
   entegrasyonu yapılacaksa sunucu tarafında (`/api/axi` kalıbı) yapılmalı;
   anahtar istemciye konmaz.
4. XP ikincil; tamamlanan göreve toggle (geri alma XP'yi geri alır).
5. Yolculuk yalnız açık onayla başlar (prototipteki gizli başlatma kaldırıldı).
6. Prototipte bulunan 10 doğrulanmış sorun ve çözümleri: `URUN-KARARLARI.md` tablosu.

## Bağlantılar (doğrulandı)

- GitHub (özel): https://github.com/gitemreee/axiom-reset — main @ ilk commit itildi
- Netlify taslak önizleme: https://6b0c90138485f74efe7deb18--axiom-reset.netlify.app
  (üretim DEĞİL; üretim deploy'u değişmedi: 6aea517d613e8a3d6a005146)
- AXI referans görselleri: assets/ref/ (Higgsfield, 1.5 kredi harcandı)
- Bilinen ortam sorunu: bu derin klasör yolunda esbuild MAX_PATH'e takılır;
  build/test için ESBUILD_BINARY_PATH'i kısa yollu bir esbuild kopyasına
  yönlendir (0.21.5 vitest için, 0.25.12 vite build için) ya da depoyu kısa
  bir yola klonla — GitHub'dan taze klonda sorun yok.

## Android / Ücretli Uygulama Yol Haritası (30 Kas 2026 — kullanıcı kararı)

Hedef: BetterMe tarzı, sade ve profesyonel, **ücretli Android uygulaması**.
Aşamalar:

1. **PWA temeli (bu depoda hazır):** manifest + ikonlar + service worker →
   telefona kurulabilir, tam ekran, çevrimdışı açılır.
2. **Android paketi:** iki yol — (a) Bubblewrap/TWA: PWA'yı Play Store paketine
   sarar, en hızlı yol; (b) **Capacitor** (önerilen): WebView + native köprü —
   **yerel bildirim + bildirim sesi + günlük görev hatırlatmaları** için
   `@capacitor/local-notifications` kullanılır (sunucu gerekmez; plan verisi
   cihazda olduğundan 90 günlük bildirim takvimi cihazda kurulur).
3. **Hesap + panel (en son):** kullanıcı kaydı/girişi sunucu ister (ör.
   Supabase/kendi API). Canlı sitede hazır ama kapalı bir cloud-repo arayüzü
   var (bkz. CANLI-SITE.md). Giriş geldiğinde veriler localStorage'dan hesaba
   taşınır (mevcut export/import altyapısı taşıma yolu).
4. **Ödeme:** Play Billing (abonelik veya tek seferlik). Paywall yerleşimi:
   plan önizlemesi ücretsiz, tam plan + günlük takip ücretli (BetterMe kalıbı;
   karanlık kalıplar yok — docs/research/onboarding-ux.md §6).
5. Sadelik ilkesi: ana gezinme 5 sekmeyi geçmez; süsleme yalnız karşılama ve
   kutlama anlarında; soru ekranları tamamen sade.

## Durum / yapılacaklar

- [x] Araştırma (BetterMe UX, davranış bilimi, canlı site, prototip incelemesi)
- [x] Mantık + taşıma + testler; UI sahneleri; 21 gün protokolü
- [ ] Higgsfield varlık üretimi (`HIGGSFIELD-BRIEF.md`; hesapta Ultra plan,
  ~587 kredi doğrulandı; bütçe hedefi ≤150 kredi)
- [ ] Fontların yerel servis edilmesi (şu an Google Fonts @import + sistem yedeği)
- [ ] Netlify deploy preview sonrası gerçek cihaz doğrulaması
- [ ] Üretime geçiş kararı (kullanıcıda; önkoşullar `NETLIFY.md`)

## Test/doğrulama

`npm test` — puanlama/taşıma/yolculuk. Tarayıcı doğrulaması: onboarding akışı,
31 soru ileri/geri/ara ver, içe aktarma önizlemesi, nefes zamanlayıcısı,
gün devri (sistem saatiyle), reduced-motion.
