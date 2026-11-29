# Canlı Site Analizi (axiom-reset.netlify.app)

Tarih: 29 Kas 2026. Derlenmiş üretim paketi tersine mühendislikle incelendi
(kaynak depo bu makinede ve GitHub hesabında BULUNAMADI — üretim kaynağı başka
yerde derlenmiş olmalı).

## Özet

Canlı site tek dosyalık prototip DEĞİL: **Vite + React 18 SPA**, 30+ rota,
tembel yüklenen parçalar (Akademi, AxiChat, Koç, Yönetim, Ölçüm, Rapor,
Topluluk) ve **canlı bir sunucu fonksiyonu: `POST /api/axi`** (Netlify function
`axi`; quiz yorumu ve sohbet; `{ok,text,followUp,source,remaining}` sözleşmesi,
4 sn istemci zaman aşımı, kriz modunda followUp bastırılır). Supabase bulut modu
derleme sırasında kapatılmış (boş URL/anahtar) — uygulama tamamen yereldir;
koç/yönetici panelleri istemci içi demo verisiyle çalışır.

## Kritik: yeniden dağıtımda KIRILMAMASI gerekenler

1. localStorage anahtarları ve şekilleri: `axiom.program.v2`, `axiom.demo.v1`,
   `axiom.days.v1`, `axiom.zero.v2`, `axiom.axi.v1`, `axiom.assessments.v1`,
   `axiom.archives.v1`, `axiom.demo-role.v1`, `axiom.migrate-declined.v1`,
   sessionStorage `axiom.quiz.v3`.
2. Puanlama determinizmi: profileId / yonTaslagi / coreAction / eslemeSentence
   her yüklemede YANITLARDAN yeniden hesaplanır — tablo/ağırlık/kademe değişirse
   mevcut kullanıcının profili sessizce değişir.
3. `POST /api/axi` yolu ve sözleşmesi; SPA fallback (`/* → /index.html 200`) ve
   `/api/* → functions` yönlendirmesi; Türkçe rota yolları (`/panel`, `/aciklik`,
   `/olcum/90` …) — `/aciklik` onam metinlerinde adıyla geçiyor.
4. Dışa aktarım şekli: `{exportedAt, mode, me, program, days[], axiMessages,
   assessments, archives}`; `days[i].evening` YAPILANDIRILMIŞ olabilir:
   `{yapildi:"E"|"yarim"|"yarin", alan:-5..5, yuk:string}`.
5. Ölçüm eşikleri: kısa form ≥ 45. gün, tam form ≥ 90. gün. Faz sınırları L/63/64/90.
6. Günlük kart done[] anahtarları: sabah_sinyali, gunun_eksiltmesi, cekirdek_eylem,
   donanim_dozu, aksam_gozlemi, kanit_satiri.

## Bu depodaki sonuçları

- **Üretim bu depodan GÜNCELLENMEZ** (üretim kaynağı elimizde değil; statik yeni
  sürüm, /api/axi ve React rotalarını silerdi). Yeni sürüm yalnızca **deploy
  preview** olarak aynı siteye yüklenir; üretime geçiş ayrı ve bilinçli bir karardır.
- Yeni uygulamanın içe aktarıcısı canlı sitenin dışa aktarım şeklini ve aynı
  tarayıcıdaki `axiom.program.v2` + `axiom.days.v1` + `axiom.demo.v1`
  anahtarlarını okur (yapılandırılmış akşam gözlemi dahil).
- Puanlama motoru canlı/prototip ile birebir aynı tablolardan taşındı ve
  regresyon testleriyle sabitlendi.

Ayrıntılı bulgular (rota listesi, puanlama tabloları, veri şekilleri) ajan
raporu olarak proje geçmişinde; kritik kısımlar `src/logic/` içinde kod +
testlerle yaşıyor.
