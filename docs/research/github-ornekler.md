# GitHub Araştırması: Habit/Program Takip UI Örnekleri

> Axiom Reset Studio (vanilla JS, beyaz + yeşil/turuncu premium tema) için açık kaynak UI referansları.
> Tarama: `gh search repos` + web araması, 2026-11-30. Dosya yolları GitHub code search ile doğrulandı.

## Özet Tablo

| Repo | Yıldız | Lisans | Bizim için değeri |
|---|---|---|---|
| [iSoron/uhabits](https://github.com/iSoron/uhabits) (Loop) | 10.4k | GPL-3.0 | Skor halkası + gün şeridi + takvim heatmap |
| [daya0576/beaverhabits](https://github.com/daya0576/beaverhabits) | 1.9k | BSD-3 | Minimal liste + satır içi heatmap, "hedefsiz" felsefe |
| [FriesI23/mhabit](https://github.com/FriesI23/mhabit) (Table Habit) | 1.7k | Apache-2.0 | Habit-başı renk, büyüme eğrisi, boş durum ekranı |
| [xpavle00/Habo](https://github.com/xpavle00/Habo) | 1.6k | GPL-3.0 | 3 durumlu işaretleme (yap/atla/başarısız) |
| [ilyaizen/streak-calendar](https://github.com/ilyaizen/streak-calendar) | — | MIT | Next.js + Tailwind + shadcn; yıllık aktivite grid'i |
| [dohsimpson/HabitTrove](https://github.com/dohsimpson/HabitTrove) | 700 | AGPL-3.0 | Coin/ödül ekonomisi, heatmap + streak istatistikleri |

**Lisans kuralı:** *Pattern/fikir kopyalamak* (layout, etkileşim, görsel dil) her lisansta serbesttir. *Kod kopyalamak* ise sadece MIT (streak-calendar), BSD-3 (beaverhabits) ve Apache-2.0 (mhabit) projelerinden güvenlidir. GPL/AGPL (uhabits, Habo, HabitTrove) kodunu kopyalarsak kendi kodumuz da GPL olur — bunlardan yalnızca ilham al, kod alma.

---

## 1) Loop Habit Tracker — iSoron/uhabits (GPL-3.0)

En rafine açık kaynak habit UI'ı. Ekranlar: [screenshots/](https://github.com/iSoron/uhabits/tree/dev/screenshots) (1.png–6.png).

**Neyi iyi yapıyor:**
- **Gün şeridi:** Ana liste her satırda habit adı + son 4-7 günün onay kutusu; tek dokunuşla toggle.
- **Habit Strength halkası:** Streak yerine üstel yumuşatmalı bir "güç skoru" (her tekrar artırır, kaçırma azaltır ama sıfırlamaz). Halka bu skoru doldurur: [RingView.kt](https://github.com/iSoron/uhabits/blob/dev/uhabits-android/src/main/java/org/isoron/uhabits/activities/common/views/RingView.kt).
- **Takvim heatmap:** Habit detayında geçmiş: [HistoryChart.kt](https://github.com/iSoron/uhabits/blob/dev/uhabits-core/src/commonMain/kotlin/org/isoron/uhabits/core/ui/views/HistoryChart.kt) (platform bağımsız çizim mantığı — okunması kolay).

**Vanilla JS çıkarımı:** Skor halkası = SVG `circle` + `stroke-dasharray`/`stroke-dashoffset`. Skor formülü basit: `yeniSkor = eskiSkor * k + yapıldı * (1-k)`. "3 gün kaçırdım, her şey sıfırlandı" moral çöküşünü önler — premium his tam burada.

## 2) Beaver Habits — daya0576/beaverhabits (BSD-3)

Web tabanlı (Python/NiceGUI), Loop'tan ilham alan self-host uygulama. Frontend: [beaverhabits/frontend/](https://github.com/daya0576/beaverhabits/tree/main/beaverhabits/frontend) (`components.py`, `habit_page.py`, `streaks.py`, `stats_page.py`). Ekran görüntüleri README'de.

**Neyi iyi yapıyor:**
- Ana sayfa = tek sütun liste + her satırda son günlerin tik şeridi; sıfır dekorasyon, sıfır gürültü.
- Habit detayında GitHub-tarzı yıllık heatmap (`streaks.py`).
- "Goals yok" felsefesi: sayı/hedef baskısı yerine sadece yapıldı kaydı — boş durum (empty state) bile sakin.

**Vanilla JS çıkarımı:** Mobil ekranda gün şeridini "bugün + geriye 5 gün" olarak kes, yatay scroll yok. BSD olduğu için heatmap hücre/renk kademelendirme mantığını doğrudan port edebiliriz.

## 3) Table Habit — FriesI23/mhabit (Apache-2.0)

Flutter, Material You. Görseller: [docs/README/images/](https://github.com/FriesI23/mhabit/tree/main/docs/README/images) (`feature-hero-showcase.png`, `feature-growth-chart.webp`, `feature-offline-empty.png`, `feature-edit-habit.png`).

**Neyi iyi yapıyor:**
- **Habit-başı aksan rengi:** Swatch'tan seçilen renk kartı, grafiği ve ilerlemeyi boyar — tek temada çeşitlilik hissi.
- **Büyüme eğrisi:** Heatmap yerine zamanla yükselen skor eğrisi; "ilerliyorum" hissini en iyi veren grafik.
- **Boş durum:** `feature-offline-empty.png` — hesap istemeyen, tek illüstrasyon + tek CTA'lı davetkâr empty state.
- Gruplama + daralt/genişlet + sürükle-bırak sıralama.

**Vanilla JS çıkarımı:** CSS custom property ile habit rengi: karta `style="--habit-accent: var(--green-500)"` ver; ring, bar ve chip hepsi `var(--habit-accent)` okusun. Apache-2.0 → kod da kopyalanabilir (NOTICE korunarak).

## 4) Habo — xpavle00/Habo (GPL-3.0)

Flutter, iOS/Android, gizlilik odaklı. Site/görsel: [habo.space](https://habo.space), repo README'de tanıtım bandı.

**Neyi iyi yapıyor:**
- **3 durumlu işaretleme:** yapıldı / **atlandı (skip)** / başarısız. Skip streak'i bozmaz — hastalık/tatil günleri için dürüst model.
- Aylık takvim grid'inde bu üç durum farklı renkte görünür.
- Kart başına motivasyon/ödül metni; Dark/Light/OLED tema disiplini.

**Vanilla JS çıkarımı:** Gün şeridi hücresine 3 durumlu toggle (tık döngüsü: boş → ✓ yeşil → ➖ gri-turuncu → ✕). Program takibinde "dinlenme günü"nü birinci sınıf durum yapmak bizi me+/Fabulous'tan ayrıştırır.

## 5) Streak Calendar — ilyaizen/streak-calendar (MIT)

Next.js + Tailwind + **shadcn/ui** + Framer Motion; canlı demo: [streakcalendar.com](https://www.streakcalendar.com). Bizim stack'e (web) en yakın referans.

**Neyi iyi yapıyor:**
- GitHub-contribution tarzı **yıllık aktivite grid'i**; takvim başına tema rengi (yeşil/turuncu varyantımıza birebir uyar).
- Çoklu takvim = bizim "program" kavramı: her programın kendi renk kimliği ve grid'i.
- Responsive grid + yumuşak mikro animasyonlar; görevlere dahili zamanlayıcı.

**Vanilla JS çıkarımı:** MIT → Tailwind sınıflarını düz CSS'e çevirip grid'i aynen alabiliriz: `display:grid; grid-template-rows:repeat(7,1fr); grid-auto-flow:column; gap:3px` + 5 kademeli `--green-100…900` opaklık skalası. shadcn'in token yaklaşımı (`--background`, `--primary`, `--muted`) beyaz+yeşil temamızın iskeleti olabilir.

## 6) HabitTrove — dohsimpson/HabitTrove (AGPL-3.0)

Next.js tabanlı web uygulaması, PWA.

**Neyi iyi yapıyor:**
- **Coin ekonomisi:** her habit tamamlanınca belirlenen coin kazanılır; **wishlist**'ten ödül "satın alınır". Program bitirme motivasyonunu oyunlaştırır (Habitica'nın sade hali).
- Heatmap + streak sayaçlı istatistik sayfası, karanlık mod, 9 dil.

**Vanilla JS çıkarımı:** Program kartına "tamamlayınca +50 puan" rozeti ve basit bir ödül ekranı; localStorage'da sayaç tutmak yeterli. AGPL → sadece fikir, kod alma.

---

## Boşluk: "Program kapak kartı" (me+ / Fabulous tarzı)

Taramada me+/Fabulous klonu **bulunamadı** (ikisi de kapalı kaynak; GitHub'da UI klonu yok). Kapak kartlı program galerisi bizim özgün alanımız olacak. En yakın tarifler: streak-calendar'ın takvim-başına renk kimliği + mhabit'in habit-başı aksan rengi + HabitTrove'un ödül katmanı. Kapak kartı için ücretsiz görsel: unDraw/illüstrasyon yerine CSS gradient (yeşil→turuncu) + büyük emoji/ikon — görsel lisans derdi sıfır.

İkincil adaylar (gerekirse bak): [HabitRPG/habitica](https://github.com/HabitRPG/habitica) (GPL, oyunlaştırma referansı), [InlitX/streak](https://github.com/InlitX/streak) (minimal Flutter), [Jinjinov/OpenHabitTracker](https://github.com/Jinjinov/OpenHabitTracker).

## En Güçlü Tek Pattern

**Loop'un "Habit Strength" skoru + SVG halka + gün şeridi üçlüsü.** Streak sayacı ceza odaklıdır; üstel yumuşatmalı skor ise affedicidir ve halka animasyonuyla birleşince premium his verir. Vanilla JS'de ~30 satır: skor formülü + `stroke-dashoffset` geçişi (`transition: stroke-dashoffset .6s ease`). Ana listede her program kartına mini halka + son 6 gün şeridi koy; detayda beaverhabits/streak-calendar tarzı yıllık heatmap göster.
