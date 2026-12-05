/**
 * AXI — yaşam koçu sayfası. Şimdilik tamamen YEREL senaryolu (her yerde yazar);
 * gerçek AI entegrasyonu yapılacaksa sunucu tarafında /api/axi kalıbıyla yapılır
 * (bkz. docs/CANLI-SITE.md §5); anahtar asla istemciye konmaz.
 * Dil kuralları: sor-buyurma, kullanıcının sözü, kaçamak veridir, klinik dil yok.
 */
import { el, btn, toast } from '../ui/dom.js';
import { createAxi, axiSpeech } from '../ui/axi.js';
import { makeScene, buildTopbar } from '../app/app.js';
import { store } from '../app/store.js';
import { localDay, axDay, phaseFor } from '../logic/journey.js';
import { MENTOR_TOPICS, AXI_TAG, RETURN_COPY, DISCLAIMERS } from '../content/strings.js';
import { buildPlan90 } from '../logic/plan90.js';
import { relabelDeep, phaseName } from '../content/terms.js';
import axiPortrait from '../assets/img/axi-green.webp';
import { isPremium, openPaywall } from '../logic/premium.js';

export function axiCoachView({ app, navigate, threads }) {
  const { scene, body } = makeScene({ light: false, mode: 'breath', nav: true, activePath: '/axi' });
  const { bar } = buildTopbar({});
  scene.prepend(bar);
  app.append(scene);

  const s = store.state;
  const a = s.axiom;
  const stack = el('div', 'stack');
  stack.style.justifyItems = 'center';
  body.append(stack);

  if (!isPremium()) {
    const c = el('article', 'card');
    const im = document.createElement('img');
    im.src = axiPortrait; im.alt = '';
    im.style.cssText = 'width:84px;height:84px;border-radius:50%;object-fit:cover;background:var(--g-50);mix-blend-mode:multiply';
    c.style.textAlign = 'center';
    c.append(im, el('div', 'eyebrow', 'AXI\u2019DEN ÖRNEK BİR MESAJ'),
      el('p', '', '\u201cBugün her şeyi düzeltmek zorunda değilsin. Tek bir fazlalığı bırak, yeter — akşam bana ne bıraktığını yazarsın.\u201d'),
      el('p', 'small muted', 'AXI koçun tamamı (erteleme, uyku, sosyal medya, zor günler için senaryolu akışlar) Premium ile açılır. Yazdıkların her durumda cihazında kalır.'));
    const b = btn('btn block', 'AXI koçu aç', () => openPaywall(navigate, store.ui.paywallSrc === '21g' ? '21g' : '90g'));
    b.style.marginTop = '12px';
    c.append(b, btn('btn quiet block', 'Şimdi değil', () => navigate('/daha')));
    stack.append(c);
    return null;
  }

  const axi = createAxi({ size: 96 });
  const away = store.daysAway();

  /* bağlama göre açılış mesajı */
  let plan = null;
  try {
    if (a.assessment) {
      plan = relabelDeep(buildPlan90({
        name: a.name || '', answers: a.answers, assessment: a.assessment,
        profil: a.profil || {}, degisim: a.degisim || [], motivasyon: a.motivasyon || {},
        startDate: a.start || localDay()
      }));
    }
  } catch { plan = null; }

  const todayLog = a.logs[localDay()] || {};
  const name = a.name ? a.name + ', ' : '';
  let opening;
  if (away >= 2) {
    axi.set('welcome-back', { revertMs: 1200 });
    opening = `${name}${RETURN_COPY.fewDays(away)} ${plan?.core?.actionMini ? 'Bugünün 2 dakikalık hali: ' + plan.core.actionMini : ''}`;
  } else if (todayLog.core && todayLog.evening) {
    axi.set('celebrate', { revertMs: 1000 });
    opening = `${name}bugünkü hedeflerini tamamladın. İlerlemen kaydedildi. Yarın aynı saatte devam ederiz.`;
  } else if (plan) {
    axi.set('greet', { revertMs: 900 });
    const day = a.start ? axDay(a.start, localDay()) : 0;
    const ph = a.start ? phaseFor(Math.min(day, 91), a.assessment?.L || 21) : 'sifir';
    const phName = ph === 'sifir' ? 'Yolculuğun henüz başlamadı' : ph === 'tamam' ? '90 gün tamamlandı' : `${phaseName(ph)} evresindesin (Gün ${day})`;
    opening = `${name}${phName}. ${plan.core?.actionMini ? 'Kötü bir gündeyse 2 dakikalık hali yeter: ' + plan.core.actionMini : 'Bugün küçük olan yeter.'}`;
  } else {
    axi.set('greet', { revertMs: 900 });
    opening = `${name}henüz 90 günlük planın yok. İstersen önce kısa tanışma + 31 soruyla planını çıkaralım — ben eşlik ederim.`;
  }

  // Yüksek çözünürlüklü AXI portresi (Higgsfield) — canlı orb ile aynı karakter
  const hero = el('div', 'axi-hero');
  const heroIm = document.createElement('img');
  heroIm.src = axiPortrait;
  heroIm.alt = 'AXI — yeşil ışıktan rehber';
  hero.append(heroIm);
  axi.root.hidden = true; // bu sayfada portre öne çıkar; orb diğer sahnelerde
  stack.append(hero, axi.root, axiSpeech(opening, { tag: AXI_TAG }));

  if (!a.assessment) {
    stack.append(btn('btn', 'Planımı oluştur (~8 dk)', () => navigate('/kesif')));
  }

  /* konu düğmeleri */
  const h = el('h3', '', 'Ne üzerine konuşalım?');
  h.style.marginTop = '12px';
  stack.append(h);
  const opts = el('div', 'row');
  opts.style.justifyContent = 'center';
  const resp = el('div', 'card');
  resp.style.cssText = 'color:var(--ink);width:100%;max-width:520px';
  resp.hidden = true;
  resp.setAttribute('role', 'status');
  let current = null;
  for (const t of MENTOR_TOPICS) {
    opts.append(btn('btn ghost small-btn', t.label, () => {
      current = t;
      axi.set('point', { revertMs: 700 });
      resp.hidden = false;
      resp.replaceChildren(
        el('p', '', t.reply),
        el('p', 'small muted', 'Küçük adım önerisi: ' + t.suggest));
      const add = btn('btn small-btn', 'Bu adımı kartıma ekle', () => {
        store.update((st) => {
          const lines = (st.fields.daily || '').split('\n').filter(Boolean);
          if (lines.includes(current.suggest)) { toast('Bu adım zaten kartında.'); return; }
          if (lines.length >= 3) { toast('Kartında 3 görev var — önce birini bırak.'); return; }
          lines.push(current.suggest);
          st.fields.daily = lines.join('\n');
          toast('Eklendi — senin seçiminle.');
        }, 'fields');
      });
      add.style.marginTop = '10px';
      resp.append(add);
    }));
  }
  stack.append(opts, resp);

  /* motivasyon cümleleri — zor gün için */
  const m = a.motivasyon || {};
  if (m.m1 || m.m2 || m.m3) {
    const mc = el('details', 'fold card');
    mc.style.cssText = 'color:var(--ink);width:100%;max-width:520px';
    mc.append(el('summary', '', 'Zor gün mü? Kendi cümlelerini oku'));
    for (const v of [m.m1, m.m2, m.m3]) if (v) mc.append(el('p', 'small', '“' + v + '”'));
    mc.append(el('p', 'small muted', 'Bunları sen yazdın. Ben sadece geri okuyorum.'));
    stack.append(mc);
  }

  stack.append(el('p', 'small muted', DISCLAIMERS.general));
  return null;
}
