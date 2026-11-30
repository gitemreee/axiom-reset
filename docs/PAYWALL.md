# AXIOM — Paywall & Monetizasyon Stratejisi

> Durum: Öneri v1.0 · Tarih: 2026-11-30 · Kapsam: "90 Günde Kendini Değiştir" + "21 Günde Kendini Değiştir"
> Platform: Android-first (Play Billing), veri cihaz üzerinde, hesap yok (ileride panel planlı)

---

## 1. MODEL ÖNERİSİ

**Öneri: Soft paywall + Hibrit monetizasyon (Abonelik + Lifetime tek seferlik kilit açma)**

### Neden abonelik + lifetime hibrit, neden salt tek seferlik değil?

| Seçenek | Artı | Eksi | Karar |
|---------|------|------|-------|
| Salt abonelik (Me+/Fabulous modeli) | Yüksek LTV, tekrarlayan gelir | TR pazarında abonelik direnci çok yüksek; sunucu maliyeti yokken "neden her ay ödeyeyim?" itirazı güçlü | Tek başına yetersiz |
| Salt tek seferlik unlock | TR fiyat hassasiyetine uygun, on-device yapıya dürüst | LTV tavanı düşük, ileriki hesap/panel ve yeni programlar için gelir yolu kapanır | Tek başına riskli |
| **Hibrit: Yıllık + Aylık abonelik + Lifetime** | Abonelik istemeyene çıkış kapısı (lifetime), isteyene düşük giriş (aylık), ana gelir yıllıkta | Paywall'da 3 seçenek dengesi dikkat ister | **ÖNERİLEN** |

### Neden soft paywall (hard değil, freemium değil)?

- Hard paywall medyan dönüşümü %12,11 (ilk %10: %38,7) — ama yüksek niyetli, değer önermesi anında kanıtlanan uygulamalarda çalışır. AXIOM'un değer kanıtı **değerlendirme + plan önizleme** deneyiminden geçiyor; kullanıcı önce "bu plan benim için" hissini yaşamalı → hard paywall bu aktivasyonu öldürür.
- Freemium medyan dönüşümü %2,18 — network etkisi/viral büyüme yoksa (AXIOM'da yok, veri cihazda) hacim avantajı gerçekleşmez.
- Health & Fitness / self-improvement kategorisinde soft paywall ile trial-to-paid ~%35; genel trial-to-paid medyanı %25,6. Install-to-trial benchmark %10,9.
- Soft paywall = ücretsiz katman alışkanlık yaratır (değerlendirme, önizleme, 21g ilk 3 gün), premium kapı doğru anda (duygusal zirve) çıkar.

**Karar: Soft paywall. Ücretsiz katman "kancayı" kanıtlar, premium kapı planın/protokolün tam erişiminde devreye girer.**

---

## 2. FİYAT PLANLARI

TR = ana pazar (Play Billing TRY), global = USD. PPP gereği TR fiyatı global USD karşılığının %40-60 altında konumlanır. Charm pricing (X,99) kullanılır. **Haftalık plan YOK**: haftalık planlar 1,7-7,4x daha iyi dönüşür ama churn'ü çok yüksektir ve 90 günlük bir programla yapısal olarak çelişir; self-improvement kategorisinde yıllık planlar gelirin ~%60'ını taşır.

| Plan | TRY (TR) | USD (Global) | Rol |
|------|----------|--------------|-----|
| Aylık | **129,99 TL/ay** | $4.99/mo | Düşük giriş bariyeri, "önce deneyeyim" segmenti |
| **Yıllık (önerilen, varsayılan seçili)** | **649,99 TL/yıl** (~54 TL/ay) | $29.99/yr | Ana gelir planı; "%58 tasarruf" rozeti |
| Lifetime (tek seferlik) | **999,99 TL** | $49.99 | Abonelik istemeyen TR kullanıcısı için çıkış kapısı; ~1,5x yıllık |

Kurallar ve notlar:
- Yıllık, aylığa göre ay bazında ~%58 ucuz (hedef bant: %40-60). Tasarruf etiketi paywall'da açıkça gösterilir: "Yıllıkla %58 tasarruf".
- Lifetime, yıllığın ~1,5 katı: yıllığı "mantıklı orta nokta" yapan çapa (anchor) görevi görür.
- Lifetime, satın alma anındaki İKİ programı ve gelecekteki bakım güncellemelerini kapsar; ileride eklenecek büyük yeni programlar ayrı IAP olabilir (bunu şimdiden şartlarda netleştir).
- Bölgesel fiyatlama: TR fiyatları Play Console'da manuel sabitlenir (otomatik kur çevirimi KAPALI — TRY oynaklığında fiyat sıçramasını önler). IN/BR için de PPP tabanlı %40-70 indirimli şablon uygulanır.
- TRY enflasyonu nedeniyle fiyatlar 6 ayda bir gözden geçirilir; mevcut abonelerin fiyatı korunur (legacy price), zam yalnızca yeni kullanıcılara uygulanır.

---

## 3. TRIAL KONFİGÜRASYONU

| Parametre | Öneri | Gerekçe |
|-----------|-------|---------|
| Süre | **7 gün** | Trial'ların %52'si 5-9 gün bandında; 21g protokolünde ilk hafta alışkanlık penceresiyle örtüşür |
| Bağlı plan | **Yalnızca Yıllık** | Trial'ı yıllığa bağlamak LTV'yi maksimize eder; aylık ve lifetime trial'sız satılır |
| Tip | Ücretsiz deneme (free trial), kart bilgisi Play üzerinden, otomatik yenilemeli | Play Billing standardı |
| Auto-renew | Opt-out (Play varsayılanı) + **trial bitiminden 2 gün önce yerel bildirim**: "Denemen 2 gün içinde bitiyor" | Yasal zorunluluk değil ama güven inşa eder; iade/şikayet oranını düşürür |
| Grace period | Yıllık planda 14 gün grace period AÇIK (Play Console) | Ödeme hatasında churn'ü azaltır |
| Benchmark | Trial-to-paid hedefi: %30-35 (kategori soft paywall ortalaması %35, genel medyan %25,6) | İlk 90 günde ölçülüp paywall A/B'si buna göre yapılır |
| Intro offer (opsiyonel, trial alternatifi A/B kolu) | İlk yıl 449,99 TL, sonra 649,99 TL | "Gerçek" tanıtım fiyatı — sahte indirim DEĞİL, Play'de intro price olarak tanımlı |

---

## 4. PAYWALL YERLEŞTİRME (Akış içi)

Mevcut akış: `karşılama → karakter → program seçimi → [90g: değerlendirme → plan önizleme] / [21g: gün 1]`

### 90 Günde Kendini Değiştir
```
karşılama → karakter → program seçimi → 31 soruluk değerlendirme (ÜCRETSİZ)
  → PLAN ÖNİZLEME ekranı (ÜCRETSİZ: plan özeti, ilk hafta başlıkları, sembolik görsel)
    → [CTA: "Planımın Tamamını Aç"]  ← PAYWALL BURADA
      → ödeme/trial → tam plan + PDF + Gün 1 + AXI koç
```
**Kesin ekran:** Plan önizleme ekranındaki birincil CTA'ya ("Planımın Tamamını Aç") dokunulduğu an. Bu, duygusal zirve noktasıdır: kullanıcı 31 soruya emek vermiş, kişisel planının var olduğunu GÖRMÜŞ ama tamamını henüz almamıştır (emek yatırımı + sahiplik etkisi). Önizlemede 90 günün yalnızca 1. haftası başlık düzeyinde açık; 2-13. haftalar başlıkları bulanık/kilitli gösterilir (içerik gerçekten vardır, yapay kıtlık değildir).

### 21 Günde Kendini Değiştir
```
karşılama → karakter → program seçimi → Gün 1-2-3 (ÜCRETSİZ, tam deneyim)
  → Gün 3 tamamlama ekranı: "3 gündür buradasın" kutlaması + premium ön-bilgi kartı (kapatılabilir)
  → Gün 4'e geçiş dokunuşu  ← PAYWALL BURADA
```
**Kesin ekran:** Gün 4 içeriğini açma dokunuşu. İlk 3 gün tam deneyim (habit hook); Gün 3 kutlaması paywall'ı "haber verir" ama dayatmaz, asıl kapı Gün 4 girişindedir.

### Genel kurallar
- Onboarding sonunda zorlamalı paywall YOK (soft model); paywall yalnızca yukarıdaki iki feature-gate noktasında + ayarlardaki kalıcı "Premium'a Geç" girişinde görünür.
- Paywall her zaman kapatılabilir (X butonu, ilk 2 sn gecikmesiz, görünür kontrast).
- Paywall kapatan kullanıcıya 24 saat içinde aynı paywall tekrar zorla gösterilmez; yalnızca gate'e tekrar dokunursa açılır.

---

## 5. FEATURE GATING HARİTASI

İlke: Ücretsiz katman alışkanlık yaratacak kadar iyi, premium ödemeye değecek kadar güçlü.

### 90 Günlük Program
```
ÜCRETSİZ (değeri kanıtlar):
- 31 soruluk değerlendirmenin tamamı
- Plan önizleme: kişisel profil özeti + 1. hafta başlıkları + 1 sembolik görsel
- AXI tanışma mesajı (tek seferlik örnek koçluk)

PREMIUM:
- 90 günlük planın tamamı (gün gün aksiyonlar, 2-13. haftalar)
- Günlük program takibi, seri (streak) ve ilerleme ekranı
- PDF plan dokümanı (indirme/paylaşma)
- AXI koç (senaryolu koçluk akışının tamamı)
- Sembolik görsel setinin tamamı + dönüm noktası görselleri
```

### 21 Günlük Program
```
ÜCRETSİZ (değeri kanıtlar):
- Gün 1, 2, 3 — tam deneyim (protokol + takip + AXI mesajları)
- İlerleme ekranı (3 güne kadar)

PREMIUM:
- Gün 4-21 protokolü
- 21 gün tamamlama rozeti/sertifika görseli
- AXI koçun 4. günden itibaren tüm mesajları
```

### Çapraz kurallar
- Tek premium kilit İKİ programı birden açar (ayrı ayrı satılmaz — karışıklık ve çifte ödeme algısını önler).
- Değerlendirme sonucu ve ilk 3 gün verisi cihazda kalıcıdır; premium almayan kullanıcı verisini kaybetmez, dönüş yolunda kaldığı yerden devam eder (win-back zemini).

---

## 6. COPY & CTA

| Eleman | Metin (TR) | Not |
|--------|-----------|-----|
| Başlık (90g paywall) | **"Planın hazır. 90 günde yeni sen."** | Değer odaklı, özellik değil |
| Başlık (21g paywall) | **"3 gündür değişiyorsun. 18 gün daha var."** | Momentum/ilerleme çerçevesi |
| Alt metin | "Kişisel 90 günlük planın, AXI koçun ve günlük takibin — hepsi seninle." | |
| CTA (trial'lı yıllık) | **"7 Gün Ücretsiz Dene"** | Aksiyon odaklı |
| CTA (lifetime) | "Ömür Boyu Aç — 999,99 TL (tek seferlik)" | |
| Trial şartı metni | "7 gün ücretsiz, sonra 649,99 TL/yıl. İstediğin an iptal et." | Fiyat+dönem+yenileme AÇIK |
| Tasarruf rozeti | "Yıllıkla %58 tasarruf" | Gerçek matematiksel oran |
| Sosyal kanıt | Yalnızca GERÇEK veri varsa: "★ 4,7 · 12.000+ kullanıcı" | Veri yoksa bu blok hiç konmaz |
| Güven satırı | "Verilerin cihazında kalır. Hesap gerekmez." | AXIOM'a özgü ayırt edici güven önermesi |

### Etik kısıtlar (BAĞLAYICI)
- **Sahte indirim YOK**: Üstü çizili uydurma "eski fiyat" gösterilmez. Tek istisna: Play'de gerçekten tanımlı intro offer / gerçek legacy fiyat farkı.
- **Sahte geri sayım YOK**: "Son 10 dakika!" tarzı yapay sayaçlar yasak. Gerçek, tarihli bir lansman intro fiyatı varsa yalnızca bitiş tarihi düz metinle yazılabilir ("Tanıtım fiyatı 15 Ocak'a kadar").
- Sahte kıtlık ("son 3 kontenjan"), sahte sosyal kanıt, suçlayıcı reddetme metinleri ("Hayır, değişmek istemiyorum") YASAK. Kapatma seçeneği nötr: "Şimdi değil".

---

## 7. COMPLIANCE CHECKLIST

```
[ ] "Satın Alımları Geri Yükle" butonu paywall'da mevcut (cihaz değişimi/yeniden kurulum — hesap olmadığı için KRİTİK; Play Billing queryPurchases + RevenueCat restore)
[ ] Abonelik şartları görünür: fiyat + dönem + otomatik yenileme açıkça yazılı
[ ] "Aboneliği yönet/iptal et" bağlantısı (Play abonelik yönetimine deep link)
[ ] Gizlilik Politikası bağlantısı mevcut
[ ] Kullanım Şartları bağlantısı mevcut
[ ] Toggle paywall KULLANILMIYOR (Apple Ocak 2026'dan beri reddediyor; iOS'a genişleme planı için şimdiden uyumlu tasarla)
[ ] Paywall kapatılabilir (X görünür, geciktirilmiyor)
[ ] Trial bitişindeki fiyat net yazılı ("7 gün ücretsiz, sonra 649,99 TL/yıl")
[ ] Dark pattern yok (gizli iptal, kafa karıştırıcı plan seçimi, suçlayıcı copy yok)
[ ] Sahte indirim/geri sayım yok (bkz. Bölüm 6 — bağlayıcı)
[ ] Lifetime kapsamı şartlarda tanımlı (mevcut 2 program + bakım güncellemeleri)
[ ] TRY fiyatları Play Console'da manuel sabit (otomatik kur dönüşümü kapalı)
```

---

## 8. REVENUECAT / PLAY BILLING KONFİGÜRASYON TASLAĞI

### Play Console ürün kimlikleri
```
Abonelikler (subscription):
  axiom_premium                    # tek subscription group
    ├─ base plan: monthly   → axiom-premium-monthly   (P1M, 129,99 TL / $4.99)
    └─ base plan: annual    → axiom-premium-annual    (P1Y, 649,99 TL / $29.99)
         └─ offer: trial7   → 7 gün ücretsiz (yeni aboneler, offer eligibility: new customer)

Tek seferlik (in-app product):
  axiom_lifetime               # non-consumable, 999,99 TL / $49.99
```

### RevenueCat config
```json
{
  "entitlements": [
    { "identifier": "premium", "description": "Tum programlara tam erisim (90g + 21g)" }
  ],
  "products": [
    { "identifier": "axiom_premium:monthly",  "entitlement": "premium" },
    { "identifier": "axiom_premium:annual",   "entitlement": "premium" },
    { "identifier": "axiom_lifetime",         "entitlement": "premium" }
  ],
  "offerings": [{
    "identifier": "default",
    "packages": [
      { "identifier": "$rc_monthly",  "product": "axiom_premium:monthly" },
      { "identifier": "$rc_annual",   "product": "axiom_premium:annual" },
      { "identifier": "$rc_lifetime", "product": "axiom_lifetime" }
    ]
  }],
  "paywalls": [{
    "template": "template_5",
    "offering_id": "default",
    "config": {
      "header_90g": "Planin hazir. 90 gunde yeni sen.",
      "header_21g": "3 gundur degisiyorsun. 18 gun daha var.",
      "cta": "7 Gun Ucretsiz Dene",
      "trial_text": "7 gun ucretsiz, sonra 649,99 TL/yil. Istedigin an iptal et.",
      "default_selected": "$rc_annual",
      "badge_annual": "%58 tasarruf",
      "restore_button": true,
      "close_button": true,
      "trust_line": "Verilerin cihazinda kalir. Hesap gerekmez."
    }
  }],
  "placements": [
    { "identifier": "plan_preview_90g", "offering": "default" },
    { "identifier": "day4_gate_21g",    "offering": "default" },
    { "identifier": "settings_upsell",  "offering": "default" }
  ]
}
```

Notlar:
- Hesap olmadığı için RevenueCat **anonymous app user ID** kullanılır; ileride hesap/panel gelince `logIn()` ile alias'lanır (satın alımlar taşınır).
- Lifetime, `premium` entitlement'ına bağlı non-consumable olarak RevenueCat'te abonelikle aynı kapıyı açar; kodda tek kontrol: `customerInfo.entitlements.active["premium"]`.
- Offline doğrulama: on-device yapı gereği entitlement cache'i agresif kullan (RevenueCat SDK varsayılanı yeterli), internet yokken premium erişimi kesme.

---

## 9. A/B TEST PLANI (lansman sonrası ilk 90 gün)

| Test | Kollar | Metrik |
|------|--------|--------|
| 90g paywall konumu | Plan önizleme CTA'sı (öneri) vs değerlendirme bitişi hemen | Install→trial, trial→paid |
| Trial vs intro offer | 7 gün trial vs ilk yıl 449,99 TL intro | Yıllık net gelir / kullanıcı |
| Lifetime fiyatı | 999,99 vs 1.299,99 TL | Lifetime payı + toplam ARPU (yıllık yamyamlaşması izlenir) |
| 21g ücretsiz gün sayısı | 3 gün (öneri) vs 2 gün | D7 retention + dönüşüm |

Karar kuralı: Kısa vadeli dönüşüm tek başına kazanan ilan etmez; LTV + iade oranı + D30 retention birlikte değerlendirilir.

---

## 10. BENCHMARK REFERANSLARI

- Hard paywall medyan dönüşüm: %12,11 (top %10: %38,7) · Freemium medyan: %2,18
- Install-to-trial: %10,9 · Trial-to-paid genel: %25,6 · H&F soft paywall trial-to-paid: ~%35
- Trial'ların %52'si 5-9 gün · Freemium dönüşümünün %23'ü 6+ hafta sonra gerçekleşir (win-back önemli)
- Yıllık planlar H&F gelirinin %60,6'sı · Haftalık planlar 1,7-7,4x dönüşür ama churn yüksek (bu yüzden AXIOM'da yok)
- Apple toggle paywall'ları Ocak 2026'dan beri reddediyor (iOS genişlemesi için şimdiden uyumlu)
