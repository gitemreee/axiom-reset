# Netlify Kurulum Notları

## Mevcut durum (29 Kas 2026, doğrulandı)

- Site: **axiom-reset** · id `95f989f6-f894-4e5c-817f-a435a8d3ef4b` · plan team-pro
- Üretim: https://axiom-reset.netlify.app — React SPA + `axi` Netlify function
  (`POST /api/axi`). Bağlı Git deposu görünmüyor; üretim büyük olasılıkla manuel
  (CLI/sürükle-bırak) dağıtılmış.
- Üretim kaynak kodu bu depoda DEĞİL ve bu makinede bulunamadı.

## Kurallar

1. **Üretimi bu depodan güncelleme.** Statik yeni sürüm `/api/axi` fonksiyonunu
   ve React rotalarını ortadan kaldırır (bkz. docs/CANLI-SITE.md).
2. Yeni sürüm aynı siteye **deploy preview / branch deploy** olarak yüklenir:
   `netlify deploy --dir=dist --site=95f989f6-f894-4e5c-817f-a435a8d3ef4b`
   (— `--prod` BAYRAĞI YOK). Çıkan `deploy-url` doğrulama için kullanılır.
3. Üretime geçiş kararı kullanıcıya aittir ve şunlar çözülmeden önerilmez:
   - `/api/axi` eşleniği (yeni sürümde AXI tamamen yerel senaryolu — bu açıkça
     yazılıyor; fonksiyon istenirse üretim fonksiyonu korunmalı/taşınmalı)
   - Canlı React sürümündeki rotaların (plan/panel/akademi/koç…) kaderi
   - Mevcut kullanıcı verisinin otomatik taşınması (yeni sürüm eski anahtarları
     okuyabiliyor; ilk açılışta taşıma önerisi gösterilmeli)
4. Geri dönüş: Netlify panelinde önceki deploy'a "Publish deploy" ile dönülür;
   mevcut üretim deploy id: `6aea517d613e8a3d6a005146`.

## Yeni sürüm dağıtım çıktısı

- `npm run build` → `dist/` (hash'li varlıklar; hash tabanlı rota kullanılır,
  SPA yönlendirme kuralı GEREKMEZ)
- Tek dosyalık taşınabilir sürüm: `npm run build:single` → `dist-single/index.html`
