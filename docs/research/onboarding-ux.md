# UX Araştırması: BetterMe Tarzı Onboarding Mekanikleri

Kaynaklar: BetterMe funnel teardown'ları, Lazyweb/screensdesign akış arşivleri,
RevenueCat web-to-app analizi (Noom), Built for Mars (Fabulous/Finch), Google
Design (Fabulous), vmobify (Headspace). PATTERN = benimse · ADAPT = uyarla ·
AVOID = kaçın.

## İlk 60–90 saniye

- PATTERN: Ekran başına tek soru, büyük dokunma hedefi, tek dokunuşta otomatik
  ilerleme ("İleri" düğmesi sadece çoklu seçimde).
- PATTERN: İlk soru en kolay ve kimlik-onaylayan soru olmalı: hedef sorusu.
  Asla isim/e-posta/demografiyle açılmaz.
- PATTERN: İnce, fazlara bölünmüş ilerleme çubuğu ("Sen / Günün / Planın") —
  tek uzun anket değil üç kısa blok hissi.
- ADAPT: Her cevap sonraki ekranlarda görünür bir şeyi değiştirmeli; değiştirmeyen
  soru silinir. (Noom bulgusu: kişiselleştirme ancak görünür olunca gerçek hisseder.)
- ADAPT: 3–6 sn'lik "planın kuruluyor" ekranı, kullanıcının GERÇEK cevaplarını
  satır satır oynatır — dürüst sahne. AVOID: sahte yüzdeli dakikalarca süren analiz.
- PATTERN: Hassas sorudan sonra aynı ekranda güvence + neden sorduğumuz.
- PATTERN: Taahhüt (kayıt vb.) geç istenir; önce yatırım ve plan önizlemesi.

## Tempo

- Benchmark: BetterMe 26–38, Fabulous 42, Noom 113 ekran — bunlar reklam hunisi.
  ADAPT: organik web için **8–12 soru**, plan önizlemesine 90 saniyede.
- PATTERN: Her 4–5 soruda bir köprü ekranı (en fazla 2: bir motivasyon, bir
  "böyle çalışır" eğitimi).
- PATTERN: Soru tiplerini dönüşümlü kullan; geniş cevap bantları (yaş aralığı vb.).

## İlk küçük kazanım (1. oturum)

- PATTERN (en yüksek etki): Fabulous'un su bardağı kalıbı — onboarding, aynı
  oturumda işaretlenen önemsizce kolay bir eylemle biter. Plan ekranı pano değil,
  "1. günü şimdi başlat (2 dk)" düğmesiyle kapanır.
- PATTERN: Headspace — ilk oturumda seçim yok; sıralı, güdümlü tek deneyim;
  anlatıcı başarısızlığı normalleştirir.
- PATTERN: Finch — yaratım sahiplik doğurur. ADAPT: kullanıcı yolculuğuna ad
  verir veya tema seçer (tek yaratıcı eylem).
- ADAPT: Yumuşak taahhüt: ilk kazanımdan SONRA tek dokunuş "7 gün veriyorum."

## Görsel/hareket dili

- Rehber karakter işe yarar: tonu taşırsa, cevaplara tepki verirse. Rahatsız eder:
  dokunuşu engellerse, çok konuşursa, suçlarsa. Metin UI sesinde kalmalı,
  balon diyaloglara boğulmamalı.
- Hareket sözlüğü: seçili cevapta 150–250 ms onay (tik + ölçek) sonra otomatik
  ilerleme; tamamlanınca dolan halka; nefes için ~4 sn genişle/daral çemberi;
  ilerleme hissi veren kaydırmalı geçişler; ilk tamamlanan eylemde TEK ölçülü
  kutlama parlaması (kumarhane konfetisi değil). prefers-reduced-motion şart.

## Dönüş döngüleri / günlük kart

- PATTERN (Stoic): sabah niyeti → gün → akşam yansıması; saatleri kullanıcı seçer.
  Günlük kart = 1 çapa eylem + 1 isteğe bağlı ekstra; uzun liste değil.
- PATTERN (Finch): kaçan günde ceza yok; belirgin seri sayacından uzaklaşma
  ("sayı yoksa kırılacak şey de yok"). Kümülatif toplamlar yalnızca büyür.
- PATTERN: 2. gün dönüşü, onboarding'de kullanıcının seçtiği "reset anı" saatine
  bağlıdır — bu soru aynı zamanda gerçek kişiselleştirmedir.

## Kopyalanmayacak karanlık kalıplar

- Sahte kesinlik (tip etiketleri, kesin hedef tarihi projeksiyonu)
- Uzunlukla batık maliyet üretmek (35+ soru → paywall)
- Kazı-kazan indirimleri, geri sayımlar, yanıltıcı deneme çerçevesi
- Günlük deneyimi göstermeden ödeme istemek
- 1. ekranda upsell
- Girdiden bağımsız "kişiselleştirilmiş" aynı mesajlar
- Hassas soruya güvenlik ağı olmadan yer vermek

## Yeniden tasarım öncelik sırası

1. Karşılama → tek anlamlı seçim (hedef sorusu, dokun-ilerle, misafir öncelikli)
2. Anket: 8–12 soru, bölümlü ilerleme, 2 dürüst köprü ekranı
3. Plan kurulumu: gerçek cevapları oynatan 3–6 sn → önizleme → yumuşak söz
4. **Aynı oturumda ilk 2 dakikalık eylem** + tamamlanma animasyonu (aktivasyon metriği)
5. Günlük kart: 1 çapa eylem + kullanıcı saatli hatırlatma; kümülatif toplamlar;
   suçsuz dönüş metni
