/**
 * Premium (entitlement) katmanı — docs/PAYWALL.md.
 * Tek kilit iki programı birden açar.
 *
 * GÜVEN MODELİ (AXIOM 2.0, P0):
 *  - Gerçek yetki yalnızca ödeme sağlayıcısından gelir (Play Billing / RevenueCat).
 *    Sağlayıcı her açılışta sorgulanır; sonuç BELLEKTE tutulur (`billingEntitlement`),
 *    localStorage'daki bir bayrak tek başına premium açamaz.
 *  - 'preview' kilidi yalnız önizleme kanalında (VITE_PREVIEW_UNLOCK !== '0') geçerlidir;
 *    mağaza derlemesi (`npm run build:store`) bu kilidi tamamen kapatır.
 *  - Sağlayıcı henüz bağlı değil: mağaza derlemesinde premium, Billing gelene kadar kapalıdır.
 */
import { store } from '../app/store.js';
import { localDay } from './journey.js';

/** Önizleme kanalı mı? Mağaza derlemesi .env.store ile '0' yapar. */
export const PREVIEW_UNLOCK = import.meta.env?.VITE_PREVIEW_UNLOCK !== '0';

/**
 * Ödeme sağlayıcısından gelen yetki (bellekte). Billing modülü bağlandığında
 * `setBillingEntitlement({ kind, until? })` çağrılır; null = yetki yok.
 */
let billingEntitlement = null;
export function setBillingEntitlement(ent) {
  billingEntitlement = ent && ent.kind ? { ...ent } : null;
  store.notify('premium');
}

/** Saf karar fonksiyonu (test edilir). */
export function decidePremium({ billing, stored, previewAllowed, today }) {
  if (billing && billing.kind) {
    if (billing.kind === 'lifetime') return true;
    return !!billing.until && billing.until >= today;
  }
  return !!(previewAllowed && stored && stored.kind === 'preview');
}

/** Fiyatlar TR vitrini içindir; Play Console'da manuel sabitlenir (PAYWALL.md §2). */
export const PLANS = [
  {
    id: 'monthly', name: 'Aylık', price: '129,99 TL', per: '/ay',
    cta: 'Aylık Planı Başlat',
    terms: '129,99 TL/ay, otomatik yenilenir. İstediğin an Google Play’den iptal edebilirsin.'
  },
  {
    id: 'annual', name: 'Yıllık', price: '649,99 TL', per: '/yıl', sub: '≈ 54 TL/ay',
    badge: 'ÖNERİLEN', save: 'Yıllıkla %58 tasarruf', trial: '7 gün ücretsiz dene',
    cta: '7 Gün Ücretsiz Dene',
    terms: '7 gün ücretsiz, sonra 649,99 TL/yıl. Otomatik yenilenir; istediğin an Google Play’den iptal edebilirsin.'
  },
  {
    id: 'lifetime', name: 'Ömür Boyu', price: '999,99 TL', per: 'tek seferlik', sub: 'Abonelik yok',
    cta: 'Ömür Boyu Aç — 999,99 TL',
    terms: 'Tek seferlik ödeme. Mevcut iki programı (90 Gün + 21 Gün) ve bakım güncellemelerini kapsar.'
  }
];

export function isPremium() {
  return decidePremium({
    billing: billingEntitlement,
    stored: store.ui.premium,
    previewAllowed: PREVIEW_UNLOCK,
    today: localDay()
  });
}

/** Önizleme kilidi — ödeme bağlanana kadar test için. */
export function grantPreview() {
  if (!PREVIEW_UNLOCK) return;
  store.setUi({ premium: { kind: 'preview', since: localDay() } });
  store.notify('premium');
}

export function clearPremium() {
  store.setUi({ premium: null });
  store.notify('premium');
}

/**
 * "Satın Alımları Geri Yükle" — Android'de Play Billing queryPurchases'a bağlanır.
 * Web önizlemesinde yalnız yereldeki kaydı doğrular.
 */
export function restorePurchases() {
  if (isPremium()) return { ok: true, msg: 'Premium bu cihazda zaten etkin.' };
  return {
    ok: false,
    msg: 'Geri yüklenecek satın alım bulunamadı. Google Play bağlantısı Android sürümüyle gelecek.'
  };
}

/** Paywall'ı bağlamıyla aç: '90g' | '21g' | 'ayarlar'. */
export function openPaywall(navigate, src = 'ayarlar') {
  store.setUi({ paywallSrc: src });
  navigate('/premium');
}

/** Paywall kapatılınca dönülecek yer. */
export function paywallBackPath() {
  return ({ '90g': '/plan', '21g': '/protokol' })[store.ui.paywallSrc] || '/daha';
}
