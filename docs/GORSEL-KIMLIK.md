# Görsel Kimlik ve Hareket Sistemi

## GÜNCEL YÖN (30 Kas 2026, kullanıcı referansıyla): "Açık premium soft UI"

Uygulama teması AÇIK ve pastel: yumuşak lavanta-nane gradyan zemin, beyaz
yumuşak gölgeli kartlar (radius 18-24, shadow #5d4ef510), ilerleme halkası,
pastel ikon kutulu hızlı eylemler, haftalık aktivite çubukları, Sabah/Gün/Akşam
zaman çizelgesi, Gün 1-90 şeridi. Koyu neon (DNA/beyin/nöro) görseller yalnızca
KART İÇİ aksan ve plan belgesi/PDF görseli olarak yaşar. AXI sağ altta süzülen
balon; tıklayınca açık temalı sohbet sayfası açılır. Aşağıdaki koyu sahne
bölümleri artık yalnızca kart içi görseller ve Higgsfield istemleri için
referanstır.

## Eski yön (arşiv): "Sessiz menekşe, açılan alan"

Mevcut mor aile korunur ama kart yığını estetiğinden çıkılır. İlke:
**her sahne tek fikir anlatır; dekorasyon değil bilgi hareket eder.**

### Renk

| Rol | Değer | Not |
|---|---|---|
| Zemin | `#0f0d1a → #1a1630` gradyan (koyu sahneler) / `#f8f7fb` (gündüz yüzeyler) | Sahne bazlı; tek global tema değil |
| Ana menekşe | `#7c6cf0` | AXI, vurgu, ilerleme |
| Derin menekşe | `#4f41a3` | Basılı durumlar, derin sahne |
| Işık | `#cfc5ff` | Parçacıklar, sarmal ışıması |
| Adaçayı | `#6fae8f` | Tamamlanan eylem — tek "yapıldı" rengi |
| Kehribar | `#d9a05f` | Yük/yoğunluk sahneleri (anti-vizyon tarafı) |
| Mürekkep | `#211d35` / metin `#efeaff` | |

Kontrast hedefi: WCAG AA (metin 4.5:1). Renk tek başına durum göstermez.

### Tipografi
Başlık: Plus Jakarta Sans (mevcut, korunur). Gövde: Inter. Mono: JetBrains Mono
(sayılar/günler). Fontlar üretimde yerel servis edilir.

## Yaşam kodu görsel dili (sembolik — ölçüm değil)

Tek bir sürekli motif: **"iplik" (yaşam kodu sarmalı)**. Her sahne aynı motifin
farklı hâli; böylece modüller arasında görsel süreklilik doğar:

| Sahne | Motifin hâli |
|---|---|
| Yükü fark etme (Röntgen) | İplikler düğümlü, yoğun, kehribar tonlu |
| Eksiltme | Düğümlerden biri çözülür, alan açılır, nefes payı |
| Yön seçme | Dağınık iplikler arasından TEK hat menekşe parlar |
| Tekrar | Hat üzerinde ritmik boncuklar birikir (günler) |
| Geri dönüş | Hat kırılmaz; kısa bir boşluktan sonra AYNI hat devam eder |
| Nefes | Işık alanı 4 sn döngüyle genişler/daralır |
| 90 gün geçişleri | Sarmal üç faz boyunca sıklaşır ve durulur |

Kural: Kullanıcı verisinden gelen görsel (altı boyut haritası, gün takvimi) ile
sahne animasyonu AYRI etiketlenir. Veri yoksa kişiselmiş gibi grafik çizilmez.
"Beynin %42 değişti" tarzı hiçbir iddia görselleştirilmez.

## Neon nöro katmanı (29 Kas 2026 eklendi)

Kullanıcının verdiği stil referansları (`assets/ref/stil-*.jpg`): neon ağ grafı,
iki yarımküreli neon beyin, iki ışıklı siluet + bağ ipliği. Bu dil üç gerçek
zamanlı Canvas sahnesi olarak uygulanır (`src/ui/neuro.js`), video değil:

| Sahne | Kullanım | Veri eşlemesi |
|---|---|---|
| `graph` kümeli ağ | Hayat oyunu "zihin haritası": 6 küme = 6 bileşen | Küme parlaklığı = o alanın doluluğu (gerçek kullanıcı verisi, etikette yazar) |
| `brain` iki yarımküre | Değerlendirme sonucu: düzen ↔ gürültü | Sol düzen = ritimEtkin/100, sağ gürültü = yük/100 — öz değerlendirme; ölçüm DEĞİL |
| `bond` siluet + iplik | Anti-vizyon ↔ vizyon günleri (protokol 4,5,7,8,14) ve oyun | Dekoratif; veri iddiası yok |

Kurallar aynı: "beynin değişti" gibi iddialar yasak; beyin görseli sembolik ve
altında açıkça yazar. dpr ≤ 2, görünmeyince durur, reduced-motion'da statik kare.

## AXI karakteri

Mevcut "gülümseyen mor top"dan, **nefes alan bir ışık çekirdeği**ne evrilir:
yumuşak asimetrik orb, içinde yavaş akan iplik dokusu; yüz ifadesi minimal
(iki göz, ağız yok veya çok hafif). Duygu, şekil ve hareketle anlatılır.

### AXI durum makinesi (zorunlu durumlar)

| Durum | Hareket | Süre/Ritim |
|---|---|---|
| `idle` Sakin bekleme | %2 ölçek nefesi, 6 sn döngü | sürekli |
| `greet` Karşılama | Hafif yükselme + parlama, tek seferlik | 600 ms |
| `listen` Dinleme | Kullanıcı yazarken ışık kullanıcıya doğru eğilir | yazarken |
| `space` Düşünmeye alan açma | Geri çekilir, küçülür, sahneyi karartmaz | soru ekranları |
| `point` Dikkat çekme | Kenara süzülür, ince ışık hattı hedefe uzanır | 400 ms |
| `breathe` Nefes eşliği | Seans ritmiyle birebir genişler/daralır | 4 sn döngü |
| `celebrate` Ölçülü kutlama | Tek yumuşak nabız + adaçayı ışıması; konfeti yok | 800 ms |
| `welcome-back` Yargısız karşılama | Normal greet'ten daha yavaş, daha sıcak; kırmızı/üzgün yok | 900 ms |
| `close` Günün kapanışı | Işık loşlaşır, yavaşça alçalır | 1.2 sn |

Kurallar: AXI asla zıplamaz, asla sürekli dikkat istemez; aynı anda tek durum;
durumlar arası geçiş ≤300 ms cross-fade. `prefers-reduced-motion` açıkken tüm
durumlar statik varyantlarına düşer (opaklık/renk değişimiyle anlatım sürer).

## Hareket sistemi genel kuralları

- Süre ölçeği: mikro 150–250 ms · sahne geçişi 350–500 ms · ritüel (nefes) 4 sn.
- Easing: `cubic-bezier(.22,.9,.3,1)` standart; nefes için linear sinüs.
- Ekran dışındaki animasyonlar durur (IntersectionObserver).
- Dekoratif hareketi durdurma anahtarı ayarlarda; azaltılmış harekette işlev kaybı yok.
- Ses varsayılan kapalı; 432/528 Hz kullanılırsa yalnızca "ses tasarımı seçimi"
  olarak etiketlenir, iyileştirme iddiası yok.
- Canvas: devicePixelRatio'ya göre çizim; düşük donanımda parçacık sayısı düşer
  (`navigator.hardwareConcurrency` + frame süresi ölçümü ile).

## Uygulama tekniği

Gerçek zamanlı her şey SVG/Canvas/CSS ile üretilir. Video yalnızca atmosfer
geçişleri için (Higgsfield briefleri ayrı dosyada); hiçbir kullanıcı eylemi
video oynatmaya bağımlı değildir ve her videonun durağan yedeği vardır.
