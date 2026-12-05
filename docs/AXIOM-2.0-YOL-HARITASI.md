# AXIOM RESET 2.0 — Uygulama Yol Haritası

> Kaynak: kullanıcının "AXIOM RESET 2.0 — Güncellenmiş geliştirme brifi" (5 Aralık 2026).
> Ürün değişmez; kalite, güven ve görsel dil yükseltilir. Kilitli: 31 soru puanlaması,
> `logic/plan90.js` üreticisi (testlerle sabit) — yeni terimler gösterim katmanında uygulanır.

## Faz 1 — Zemin ✅ (bu sürüm)
- **P0** Takvimde tamamlanan gün hatası: görünümler `dayStatus()` nesnesini string ile
  karşılaştırıyordu → hiçbir gün "tamamlandı" görünmüyordu. `dayState()` eklendi (testli).
- **P0** 90. gün bitişi: gün `min(…,90)` ile kesildiği için faz hiç "tamam" olmuyordu.
  `journeyPosition()` (testli); 90 Gün ekranında "Yeniden ölç" kartı.
- **P0** Premium güven modeli: yetki yalnız Billing'den (bellekte); localStorage bayrağı
  tek başına açamaz. Önizleme kilidi yalnız önizleme kanalında; `build:store` koddan siler.
- **P0** Ayrı hukuk sayfaları: `/gizlilik`, `/kosullar` (Play gizlilik URL'si için).
- **P1** Avatar ↔ cinsiyet ayrıldı (karakter yalnız görünüm).
- **P1** AXI "rehber mod" olarak açıkça etiketlendi.
- Tasarım sistemi: brif paleti (#F6F8F4 zemin, #2B7A57 ana yeşil…), **Sora + Inter** yerel
  (2 font), turuncu → nadir sıcak altın. Terim sözlüğü `src/content/terms.js`:
  Boşalt→Alan aç · Kodla→Yeni rutin · Sabitle→Sürdür · Donanım Dozu→Enerji ve öz bakım ·
  Kazı→Kendini keşfet. Metin standardı (strings.js) yeniden yazıldı.

## Faz 2 — Bilgi mimarisi + Bugün panosu ✅ (203b468)
- Alt navigasyon: **Bugün · Program · İlerleme · AXI · Profil** (21/90 → tek "Program").
- Bugün: karşılama, büyük ilerleme halkası (sweep), dönüşüm yolculuğu çizgisi,
  Momentum/Odak skorları, günün ana görevi, AXI içgörü kartı, mini istatistik.
- Giriş animasyonları (fade+rise, gecikmeli kartlar), reduced-motion ile.

## Faz 3 — İlerleme ekranı ✅ (/ilerleme)
- 7 gün momentum çizgisi, 30 gün istikrar, tamamlanma yüzdesi, 6 boyut grafiği,
  DNA tarzı ilerleme merdiveni (tamamlanan gün = parlayan segment), önce→şimdi→hedef.
- Metrikler "uygulama içi gösterge" olarak etiketlenir (bilimsel ölçüm DEĞİL).

## Faz 4 — AXI koç ekranı ✅ (rehber mod, logic/axiGuide.js)
- Bağlam özeti, sohbet akışı, hızlı aksiyon çipleri (Bugünü planla · Motivasyonumu
  toparla · Programı bana göre güncelle · Bu haftayı analiz et), İçgörü / Haftalık örüntü /
  Önerilen reset kartları, premium "düşünüyor" durumu. Gerçek AI gelene kadar rehber mod.

## Faz 5 — Görsel metaforlar + motion sistemi ✅ (ui/visuals.js, ui/charts.js, v2.css)
- Soyut DNA heliksi (nefes alan, ışık akışı), nöral düğüm nabzı, yolculuk çizgisi glow.
- Motion token'ları (süre/eğri), çizim animasyonlu grafikler; ayarlardan yoğunluk azaltma.

## Faz 6 — Onboarding kısaltma + paywall yenileme + koyu tema ✅
- Onboarding: 4 duygusal adım (durum → hedef → yol → AI ile başla), görsel ağırlıklı.
- Paywall: "AXIOM+" mesajı, nöral/DNA hero, sakin fiyat kartları.
- Koyu tema (brif §4.1 koyu palet) — semantik token'lar üzerinden.

## Dosya haritası (2.0)
- `src/logic/metrics.js` — momentum, istikrar, boyutlar, DNA merdiveni, haftalık içgörü (saf, testli)
- `src/logic/axiGuide.js` — AXI rehber modu: niyet eşleme + yanıt; kriz her zaman önce (saf, testli)
- `src/ui/charts.js` — halka, çizgi, çubuk, radar, DNA merdiveni, yolculuk çizgisi (saf SVG)
- `src/ui/visuals.js` — canvas DNA heliksi, nöral ağ (ekran dışında durur, reduced-motion'da tek kare)
- `src/app/theme.js` — Açık / Koyu / Sistem; koyu tema token'ları `v2.css` sonunda
- Görünümler: `today.js` (pano), `program.js`, `progress.js`, `axicoach.js`, `onboarding.js`, `paywall.js`

## Açık kalanlar
- Gerçek AI (sunucu tarafı `/api/axi`) — şimdilik rehber mod.
- Play Billing bağlantısı — AXIOM+ satın alma henüz bağlı değil (önizleme kilidi yalnız önizleme derlemesinde).
- Koyu temada eski alt sayfaların (oyun, alan, nefes) tek tek gözden geçirilmesi.

## Bilinçli sapmalar
- **Neural violet (#8E9BFF)** kullanılmadı: önceki marka kararı "mor yok". İstenirse tek
  bir AI vurgusu olarak eklenebilir.
- Plan belgesindeki kilitli üretici metinleri değiştirilmedi; yalnız terimler gösterimde çevrilir.
