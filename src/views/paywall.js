/**
 * AXIOM+ ekranı (soft paywall) — docs/PAYWALL.md, brif §7.7.
 * Sakin, premium: koyu orman zemininde nöral ağ + DNA sarmalı; yalnız VAR OLAN özellikler listelenir.
 * Kurallar: X anında görünür ve çalışır; sahte indirim/geri sayım/kıtlık YOK;
 * reddetme nötr ("Şimdi değil"); fiyat + dönem + yenileme açık yazılı;
 * "Satın Alımları Geri Yükle" her zaman mevcut. Varsayılan seçim: Yıllık.
 * Ödeme bu sürümde bağlı değil: CTA dürüstçe söyler, önizleme kilidi ayrı karttadır.
 */
import { el, btn, icon, toast } from '../ui/dom.js';
import { makeScene } from '../app/app.js';
import { store } from '../app/store.js';
import { helix, neural } from '../ui/visuals.js';
import {
  PLANS, isPremium, grantPreview, clearPremium, restorePurchases, paywallBackPath, PREVIEW_UNLOCK
} from '../logic/premium.js';

const HEADS = {
  '90g': ['Planın hazır.', 'Kişisel 90 günlük planının tamamı, AXI ve ilerleme raporları AXIOM+ ile açılır.'],
  '21g': ['İlk üç gün tamam.', 'Gün 4–21, AXI ve ilerleme raporları AXIOM+ ile açılır.'],
  ilerleme: ['Gelişimini daha derin gör.', 'Başlangıç → şimdi → hedef çizgisi ve haftalık rapor AXIOM+ ile açılır.'],
  axi: ['AXI ile konuş.', 'Gününü planla, motivasyonunu toparla, haftanı birlikte oku.'],
  ayarlar: ['Tek kilit, tüm yol.', 'İki programın tamamı, AXI konuşmaları ve ilerleme raporları tek AXIOM+ ile.']
};

const GAINS = [
  ['map', 'RESET 90 planının tamamı', 'Gelecek günler, tarihli takvim ve PDF plan belgesi'],
  ['spark', 'RESET 21: Gün 4–21', 'Üç ücretsiz günün devamı, kaldığın yerden'],
  ['heart', 'AXI konuşmaları', 'Bugünü planla, motivasyon, haftalık analiz (rehber mod)'],
  ['data', 'Derin ilerleme', 'Başlangıç → şimdi → hedef çizgisi ve haftalık rapor']
];

export function paywallView({ app, navigate }) {
  const { scene, body } = makeScene({ nav: false, fab: false });
  app.append(scene);
  body.classList.add('pw');

  const src = store.ui.paywallSrc || 'ayarlar';
  const back = () => navigate(paywallBackPath());

  /* X — anında, görünür (PAYWALL.md §4) */
  const close = btn('pw-close', '✕', back, { 'aria-label': 'Kapat' });
  body.append(close);

  const stack = el('div', 'stack');
  body.append(stack);

  /* Zaten premium ise: durum ekranı */
  if (isPremium()) {
    const p = store.ui.premium;
    const c = el('article', 'ax-card pw-status');
    const net = neural({ size: 96 });
    c.append(net.el, el('span', 'ax-kicker', 'AXIOM+'), el('h1', 'ax-sec', 'AXIOM+ etkin'),
      el('p', 'small muted', ({
        preview: 'Önizleme kilidi açık — ödeme altyapısı bağlanana kadar her şey test için serbest.',
        lifetime: 'Ömür boyu erişimin var: iki program, AXI koç ve gelecek bakım güncellemeleri.',
        annual: 'Yıllık aboneliğin etkin.', monthly: 'Aylık aboneliğin etkin.', trial: 'Deneme sürümün etkin.'
      })[p.kind] || 'Tam erişimin var.'),
      el('p', 'small muted', 'Başlangıç: ' + (p.since || '—')));
    const row = el('div', 'row wrap');
    row.append(btn('btn', 'Devam et', back));
    if (p.kind === 'preview') {
      row.append(btn('btn ghost', 'Önizleme kilidini kaldır', () => {
        clearPremium();
        toast('Önizleme kilidi kaldırıldı.');
        navigate('/premium');
      }));
    }
    c.append(row);
    stack.append(c);
    return null;
  }

  /* Başlık */
  const [h1txt, subtxt] = HEADS[src] || HEADS.ayarlar;
  const head = el('section', 'pw-hero');
  const hx = helix({ height: 220, intensity: 0.7, label: 'Soyut DNA sarmalı — sembolik görsel' });
  const net = neural({ size: 120 });
  const tx = el('div', 'pw-hero-tx');
  tx.append(el('span', 'ax-kicker', 'AXIOM+'), el('h1', 'ax-hero', h1txt), el('p', '', subtxt));
  head.append(hx.el, net.el, tx);
  stack.append(head);

  /* Kazanımlar */
  const gains = el('article', 'ax-card pw-gains');
  for (const [ic, t, d] of GAINS) {
    const row = el('div', 'gain-row');
    const ib = el('span', 'ic'); ib.append(icon(ic));
    const tx = el('div'); tx.append(el('strong', '', t), el('small', '', d));
    row.append(ib, tx);
    gains.append(row);
  }
  gains.append(el('p', 'ax-muted-note', 'Ücretsiz sürümde günlük takip, bugünün adımı ve temel göstergeler her zaman açık kalır.'));
  stack.append(gains);

  /* Planlar */
  let selected = 'annual';
  const wrap = el('div', 'pw-plans');
  wrap.setAttribute('role', 'radiogroup');
  wrap.setAttribute('aria-label', 'Plan seçimi');
  const cards = new Map();
  const cta = btn('btn block pw-cta', '', () => purchase());
  const terms = el('p', 'small muted pw-terms', '');

  const sync = () => {
    for (const [id, cEl] of cards) cEl.setAttribute('aria-pressed', String(id === selected));
    const plan = PLANS.find((x) => x.id === selected);
    cta.textContent = plan.cta;
    terms.textContent = plan.terms;
  };
  for (const plan of PLANS) {
    const c = btn('pw-plan', '', () => { selected = plan.id; sync(); }, { role: 'radio' });
    if (plan.badge) c.append(el('span', 'pw-badge', plan.badge));
    const top = el('div', 'pw-plan-top');
    top.append(el('strong', '', plan.name), el('span', 'pw-price', plan.price));
    const meta = el('div', 'pw-plan-meta');
    meta.append(el('small', '', plan.per + (plan.sub ? ' · ' + plan.sub : '')));
    c.append(top, meta);
    if (plan.save) c.append(el('span', 'pw-save', plan.save));
    if (plan.trial) c.append(el('small', 'pw-trial', plan.trial));
    wrap.append(c);
    cards.set(plan.id, c);
  }
  stack.append(wrap, cta, terms);
  sync();

  let preview = null;
  function purchase() {
    // Play Billing henüz bağlı değil — sahte satın alma OLMAZ (dürüst çerçeve).
    if (PREVIEW_UNLOCK) {
      toast('Ödeme, Google Play bağlantısıyla açılacak. Şimdilik aşağıdaki önizleme kilidini kullanabilirsin.');
      preview?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      toast('Satın alma şu an kullanılamıyor. Lütfen daha sonra yeniden dene.');
    }
  }

  /* Geri yükle + nötr kapatma */
  const row2 = el('div', 'row wrap pw-row2');
  row2.append(
    btn('btn ghost', 'Satın Alımları Geri Yükle', () => { toast(restorePurchases().msg); }),
    btn('btn quiet', 'Şimdi değil', back));
  stack.append(row2);

  /* Güven + yasal */
  stack.append(el('p', 'small muted pw-trust', 'Verilerin cihazında kalır. Hesap gerekmez.'));
  const legal = el('p', 'small muted pw-legal');
  const priv = el('a', '', 'Gizlilik');
  priv.href = '#/gizlilik';
  const tos = el('a', '', 'Kullanım Koşulları');
  tos.href = '#/kosullar';
  legal.append('Abonelikler Google Play üzerinden yönetilir ve iptal edilir. ', priv, ' · ', tos);
  stack.append(legal);

  /* Önizleme kilidi — yalnız önizleme kanalında; mağaza derlemesinde hiç oluşmaz */
  if (!PREVIEW_UNLOCK) return () => hx.destroy();
  preview = el('article', 'card dim pw-preview');
  preview.append(el('div', 'eyebrow', 'ÖNİZLEME SÜRÜMÜ'),
    el('p', 'small', 'Ödeme altyapısı (Google Play) Android paketiyle bağlanacak. Bu önizlemede AXIOM+’yı ücretsiz açıp tüm akışı deneyebilirsin; gerçek sürümde bu kart olmayacak.'),
    btn('btn sage small-btn', 'Önizleme kilidini aç', () => {
      grantPreview();
      toast('AXIOM+ (önizleme) açıldı.');
      back();
    }));
  stack.append(preview);

  return () => hx.destroy();
}
