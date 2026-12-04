/**
 * Premium (entitlement) katmanı — docs/PAYWALL.md v1.0.
 * Tek kilit iki programı birden açar. Durum store.ui.premium içinde tutulur:
 *   { kind: 'preview'|'monthly'|'annual'|'trial'|'lifetime', since: ISO, until?: ISO }
 * Bu sürümde gerçek ödeme YOK: Play Billing / RevenueCat, Android (Capacitor)
 * paketlemesiyle bağlanacak. Önizlemede yalnız 'preview' kilidi verilebilir;
 * satın alma akışları dürüst bir "henüz bağlı değil" mesajı gösterir.
 */
import { store } from '../app/store.js';
import { localDay } from './journey.js';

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
  const p = store.ui.premium;
  if (!p || !p.kind) return false;
  if (p.kind === 'lifetime' || p.kind === 'preview') return true;
  return !!p.until && p.until >= localDay();
}

/** Önizleme kilidi — ödeme bağlanana kadar test için. */
export function grantPreview() {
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
