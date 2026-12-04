# AXIOM — Play Console Vitrin Paketi

> Kopyala-yapıştır hazır. Kaynak: docs/PAZARLAMA.md (ASO) + docs/PAYWALL.md.
> Görseller: `store/` klasörü. Bağlayıcı kural: garanti/uydurma sayı/suçlama yok.

## 1. Mağaza kaydı (Store listing)

| Alan | Değer |
|------|-------|
| Uygulama adı (≤30) | **AXIOM: Kendini Değiştir** |
| Kısa açıklama (≤80) | **Kişisel 90 günlük değişim planı: küçük adımlar, net yön, suçlamasız takip.** |
| Kategori | Uygulama → Sağlık ve Fitness *(alternatif: Yaşam Tarzı)* |
| Etiketler | Kişisel gelişim, Alışkanlıklar |
| E-posta | (Play Console hesabındaki destek e-postası) |
| Uzun açıklama | PAZARLAMA.md §2 "Uzun açıklama" bloğu AYNEN (≈2.450 karakter) |

## 2. Grafikler (`store/`)

| Dosya | Boyut | İçerik |
|-------|-------|--------|
| `feature-graphic.png` | 1024×500 | Yeşil zemin, pusula işareti + AXIOM + tagline |
| `screenshot-1..5.png` | 1080×1920 | Storyboard kare 1, 2, 3, 6, 4 (PAZARLAMA.md §3) |
| Uygulama simgesi | 512×512 | `public/icons/icon-512.png` (hazır) |

## 3. Veri güvenliği formu (Data safety)

Uygulama **hesapsız ve sunucusuzdur**; tüm kullanıcı verisi cihazda (localStorage) kalır.

| Soru | Cevap |
|------|-------|
| Veri topluyor mu? | **Hayır** — hiçbir kullanıcı verisi geliştiriciye veya üçüncü tarafa gönderilmez |
| Veri paylaşıyor mu? | **Hayır** |
| Veriler şifreli aktarım? | Uygulanamaz (aktarım yok; sayfa varlıkları HTTPS ile gelir) |
| Veri silme talebi | Kullanıcı uygulama içinden siler: Profil → Verilerim → Verilerimi sil |
| Hesap oluşturma | Yok |

Not: Play Billing eklendiğinde satın alma işlemi Google üzerinden yürür; formda
"Satın alma geçmişi — Google Play tarafından işlenir" beyanı güncellenir.

## 4. İçerik derecelendirmesi (IARC anketi)

- Şiddet/korku/cinsellik/kumar/uyuşturucu: **Yok**. Küfür: Yok.
- Kullanıcılar etkileşiyor mu / konum paylaşımı / kişisel bilgi paylaşımı: **Hayır**.
- Beklenen sonuç: **PEGI 3 / Herkes**.
- Sağlık içeriği sorusu çıkarsa: uygulama tıbbi tavsiye vermez; metinlerde açık
  ("terapi, teşhis veya tedavi yerine geçmez").

## 5. Gizlilik politikası URL'si (ZORUNLU)

Play, herkese açık bir URL ister. Landing altbilgisindeki KVKK/veri metinleri temel
olacak; yayına alınmadan önce:

1. Metne **veri sorumlusu adı + iletişim** eklenecek (hukuk onayıyla).
2. Kalıcı bir adreste yayımlanacak (örn. `axiom-reset.netlify.app/gizlilik`).
   Üretim yayını kullanıcı onayıyla yapılır; Hızır kendi başına production'a basmaz.

## 6. Yayın öncesi kontrol listesi

- [ ] `axiom-release.aab` Console'a yüklendi (imza: axiom-upload.keystore — **yedeklendi mi?**)
- [ ] Play App Signing açık
- [ ] Fiyatlar TRY manuel sabit (otomatik kur KAPALI) — PAYWALL.md §2
- [ ] Ülke: önce Türkiye (kapalı test → açık test → üretim)
- [ ] Kapalı test için 12 test kullanıcısı / 14 gün kuralı (yeni kişisel hesaplarda)
- [ ] Gizlilik politikası URL'si girildi
- [ ] Veri güvenliği formu §3'e göre dolduruldu
