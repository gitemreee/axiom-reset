# AXIOM — Android Paketi (Capacitor)

> Durum: v1 — imzalı release (AAB+APK) derleniyor; anahtar C:/Users/emrey/axiom-release-keys · appId `com.axiomreset.app` · appName `AXIOM`

## Mimari

- **Capacitor 9** sarmalayıcı: `dist/` (Vite web paketi) WebView içinde çalışır; veri yine
  localStorage'dadır, mimari değişmez.
- Tek yerel eklenti: `@capacitor/local-notifications` (günlük hatırlatma, varsayılan sesle).
- Web paketi yerel eklentiyi **dinamik import** eder (`src/app/native.js`); tarayıcıda hiç
  yüklenmez, her yerel çağrı `Capacitor.isNativePlatform()` arkasındadır.

## Günlük hatırlatma

- Ayar: Profil → Ayarlar → "Günlük hatırlatma" (saat seçimi, boş = kapalı). Değer
  `state.prefs.reminderTime` içinde durur; web'de de kaydedilir, bildirim yalnız Android'de kurulur.
- Android 8+ kanalı: `gunluk-hatirlatma` (importance 4 → ses çalar). Android 13+ bildirim izni
  ilk kurulumda istenir; reddedilirse sessizce vazgeçilir, uygulama tam çalışır.
- Açılışta `initNative()` kanalı ve kayıtlı saati tazeler (yeniden kurulum/yeniden başlatma sonrası).
- Durum çubuğu ikonu: `res/drawable/ic_stat_axiom.xml` (tek renk pusula).

## Derleme (Windows)

Gereksinimler: Android Studio (JBR Java'sı yeter), SDK Platform 35+. `JAVA_HOME`/`ANDROID_HOME`
boşsa betik Android Studio JBR'ını ve `%LOCALAPPDATA%\Android\Sdk`'yı kullanır.

```bat
REM test/önizleme APK (önizleme kilidi açık)
npm run build
npx cap sync android
scripts\build-apk.bat

REM MAĞAZA sürümü — önizleme kilidi kodda yok, premium yalnız Billing'den
npm run build:store
npx cap sync android
scripts\build-apk.bat release
```

> ⚠️ Play'e yüklenecek AAB **mutlaka** `npm run build:store` ile hazırlanır.
> Düz `npm run build` önizleme kilidini içerir; mağazaya giderse premium ücretsiz açılabilir.

Çıktı: proje kökünde `axiom-debug.apk`.

### Neden `scripts\build-apk.bat` kopyalayarak derliyor?

Bu çalışma klasörünün tam yolu Windows **MAX_PATH (260)** sınırını aşıyor. Gradle/AGP dosyaları
canonical (gerçek) yollarıyla çözdüğü için `android/` içinde doğrudan derleme
`java.io.IOException: Invalid file path` ile düşer (subst sürücüsü de çözmez — canonical yol yine
uzundur). Betik `android/` + gerekli `@capacitor` paketlerini `%USERPROFILE%\axapk` altına
robocopy ile aynalar, orada derler ve APK'yı geri kopyalar. Proje kısa bir yola taşınırsa betiğe
gerek kalmaz; `cd android && gradlew assembleDebug` yeter.

## Android görselleri

`android/app/src/main/res` içindekiler üretilmiştir (pusula logosu, `src/ui/logo.js` geometrisi):
launcher (legacy + round + adaptive foreground, zemin `#1F7A5C`), splash (beyaz zemin, yeşil işaret),
`ic_stat_axiom` bildirim ikonu. Kaynak üretici: tasarım değişirse Hızır'dan yeniden iste.

## Sürüm (release) için sıradaki adımlar

1. ~~İmza anahtarı~~ TAMAM: `axiom-release-keys/axiom-upload.keystore` (parola OKU-BENI.txt içinde; klasörü yedekle). Release: `scripts\build-apk.bat release` → `axiom-release.aab/.apk`.
2. Play Billing / RevenueCat entegrasyonu → `src/logic/premium.js` stub'ının yerine gerçek
   entitlement; paywall'daki "Önizleme kilidi" kartı kaldırılır (docs/PAYWALL.md §8 ürün kimlikleri).
3. Trial bitmeden 2 gün önce yerel bildirim (PAYWALL.md §3) — satın alma tarihi Play'den gelince.
4. `versionCode/versionName` (android/app/build.gradle), Play Console fiyatları (TRY sabit).
5. KVKK metnine veri sorumlusu + iletişim eklenmesi (hukuk onayı).
