# Ürün Kararları (Araştırma Sentezi)

Tarih: 29 Kas 2026. Kaynaklar: prototip teknik incelemesi, canlı site analizi,
onboarding UX araştırması (`research/onboarding-ux.md`), davranış bilimi taraması
(`research/davranis-bilimi.md`), kullanıcının kuramsal çerçevesi (`FELSEFE.md`).

## İlk 60–90 saniye

1. **AXI karşılaması** (tek ekran): AXI nefes alan ışık çekirdeği olarak belirir,
   iki cümle: bu alanın ne olduğu + ne olmadığı ("sınav değil"). Misafir öncelikli,
   kayıt yok.
2. **Tek anlamlı seçim:** "Şu anda neye ihtiyacın var?" — 4 seçenek
   (yükü azaltmak · yön bulmak · yeniden başlamak · sadece nefes almak).
   Dokun → 200 ms onay → otomatik ilerleme.
3. **Görsel tepki:** Seçime göre iplik sahnesi değişir (yoğun düğüm / tek hat /
   devam eden yol / ışık alanı). Cevap görünür bir şeyi DEĞİŞTİRİR.
4. **Başarı tanımı tohumlama:** "Senin için başarı ne olurdu?" — tek satır,
   isteğe bağlı, atlanabilir. Yazılırsa günlük karta taşınır.
5. **İlk küçük eylem (aktivasyon):** 2 dakikalık tek eylem önerisi (seçime göre)
   + "şimdi yap" akışı → tamamlanınca adaçayı ışıması (tek, ölçülü).
6. **Günlük karta iniş:** "Bugünün tamam. Yarın buradan devam." + iki açık yol:
   *21 günlük protokole başla* veya *Yaşam kodunu derin keşfet (31 soru)*.

Değerlendirme GİRİŞ KAPISI DEĞİL; isteğe bağlı derinleşme. (Canlı sitedeki
mevcut akışın tersine çevrilmesi — bilinçli karar.)

## AXI'nin rolü
Kuramın sesi; 9 hareket durumu (`GORSEL-KIMLIK.md`), ICF-hizalı dil kuralları
(`research/davranis-bilimi.md` §AXI). Yerel senaryolu olduğu her diyalog
yüzeyinde açıkça yazılır. Kriz dili algılanırsa (mevcut Oj filtresi korunur)
koçluk senaryosu yerine uzman yönlendirmesi gösterilir.

## Korunacak çekirdek (davranış birebir)
- 31 soru + puanlama: tüm harita/ağırlık/kademeler prototipten AYNEN taşınır;
  Vitest regresyon fikstürleriyle sabitlenir.
- 6 boyut, 6 yaşam kodu, RESET 5 adımı, Bagua/9 evre içerikleri.
- 90 gün: Boşalt L=14/21/28 (hazirZemin/alanBand kuralı), Kodla ≤63, Sabitle 64–90.
- Dışa aktarım zarfı `axiom-reset-unified-v1` OKUNMAYA devam eder; yeni zarf v2.
- localStorage anahtarları: eski 4 anahtar okunur; yeni ana anahtar
  `axiom.reset.unified.v2`; eski anahtarlar silinmez (geri dönüş yolu).
- legacyToState eşlemesi + `legacyBackup` passthrough.

## Düzeltilecek doğrulanmış sorunlar (prototip incelemesinden)
| # | Sorun | Çözüm |
|---|---|---|
| 1 | Gece yarısı yarışı: `save()` içindeki `axSyncCore` yeni güne sahte `core:true` yazabiliyor | Rollover tek kapıdan: save() gün kontrolü yapar, senkron yalnız aynı gün |
| 2 | Görev kimliği index+metin → metin düzeltmesi geçmişi bozuyor | Kalıcı görev id'leri (üretilen uuid), metin ayrı alan |
| 3 | Değerlendirme düzenlemede eski sonuç + yarım yanıt karışması | Taslak yanıtlar ayrı alanda (`draftAnswers`); sonuç yalnız "bitir"de yazılır |
| 4 | `evidence`-yalnız gün "kayıt yok" görünüyor | partial tanımına evidence dahil |
| 5 | Sekmeler arası yazarken metin kaybı | Odaklı input render'da korunur (activeElement guard her alanda) |
| 6 | Her tuşta tam re-render + tam serialize | Debounce'lu kayıt + bölgesel render |
| 7 | `completeDay` yolculuğu gizlice başlatıyor | Yolculuk yalnız açık onayla başlar |
| 8 | İçe aktarma aynı günün taze verisini ezebiliyor | Önizlemede tarih karşılaştırma uyarısı + bugünkü işaretleri birleştirme |
| 9 | `xb` plan alanları (coreMinutes vb.) hesaplanıp atılıyor | Artık saklanır ve GERÇEK kişiselleştirmede kullanılır |
| 10 | logs 730 kaydı ekleme sırasına göre kırpıyor | Tarihe göre sıralayıp kırpma |

## Yeni yapı kararları
- **"Kendini 21 Günde Değiştir"** başlangıç protokolü = Boşalt fazının varsayılanı
  (`PROGRAM-21-GUN.md`). Tek günlük kazı 21 güne yayıldı; eski 8 kazı alanı
  korunur ve protokol günlerinden beslenir.
- Teknoloji: vanilla JS + Vite. İki çıktı: `dist/` (Netlify) + `dist-single/`
  (taşınabilir tek dosya). Fontlar üretimde yerel. CDN bağımlılıkları kaldırılır
  (Tailwind 2 kalıntısı, Font Awesome → inline SVG; Tone.js → WebAudio sarmalayıcı).
- Metrik: birincil "toplam pratik günü" (azalmaz); seri sayacı yok. XP ikincil,
  mevcut tablo korunur (10/10/25/10/15, seviye=⌊xp/100⌋+1).
- Mobil öncelikli tek kolon sahne akışı; masaüstünde sahne genişler, kart
  yığınına dönüşmez.

## Netlify/GitHub
- Yeni özel depo `axiom-reset` (hesapta depo yok, isim boş — doğrulandı).
- Üretim sitesi `axiom-reset.netlify.app` (site id `95f989f6-…`) önce **preview
  deploy** alır; üretim ancak doğrulama sonrası güncellenir. Canlı sitenin mevcut
  kullanıcı verisi anahtarları (axiom.program.v2 / axiom.days.v1) yeni sürümde
  otomatik taşınır.
