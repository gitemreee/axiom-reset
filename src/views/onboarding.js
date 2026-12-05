/**
 * Giriş akışı — AXIOM 2.0 (brif §7.6): dört kısa, görsel adım.
 *   1 Durum  — şu an en çok neye ihtiyacın var? (NEEDS)
 *   2 Hedef  — 90 gün sonra nasıl hissetmek istersin?
 *   3 Yol    — önerilen program (RESET 90 / RESET 21), dürüst karşılaştırma
 *   4 Başla  — ad + karakter + AXI tanışması (rehber mod)
 * Seçimler yalnız kişiselleştirme içindir (store.ui.onb); puanlama ve plan90 değişmez.
 */
import { el, btn, toast, icon } from '../ui/dom.js';
import { makeScene } from '../app/app.js';
import { store } from '../app/store.js';
import { IMG, characterSrc } from '../ui/character.js';
import { DISCLAIMERS, NEEDS } from '../content/strings.js';
import { helix, neural } from '../ui/visuals.js';

const GOALS = [
  ['sakin', 'Daha sakin'], ['enerji', 'Daha enerjik'], ['odak', 'Daha odaklı'],
  ['duzen', 'Daha düzenli'], ['yakin', 'Kendime daha yakın']
];

/** Duruma göre önerilen program: başlangıç/nefes ihtiyacı → 21 gün; diğerleri → 90 gün. */
export function recommendProgram(need) {
  return need === 'baslangic' || need === 'nefes' ? '21' : '90';
}

export function onboardingView({ app, navigate }) {
  const { scene, body } = makeScene({ nav: false });
  body.classList.add('onb');
  app.append(scene);
  const cleanups = [];

  const rail = el('div', 'progress-rail');
  rail.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 4; i++) rail.append(el('i'));
  const stepLabel = el('p', 'ax-kicker onb-step');
  const stage = el('div', 'onb-stage');
  body.append(rail, stepLabel, stage);

  const onb = { ...(store.ui.onb || {}) };
  const save = () => store.setUi({ onb: { ...onb } });

  const setP = (n, label) => {
    [...rail.children].forEach((s, i) => s.style.setProperty('--p', i < n ? 1 : 0));
    stepLabel.textContent = `${n} / 4 · ${label}`;
  };
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.dataset.noFx;
  const swap = (...nodes) => {
    cleanups.splice(0).forEach((f) => f());
    stage.replaceChildren(...nodes);
    if (!reducedMotion) {
      stage.animate?.([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
        { duration: 320, easing: 'cubic-bezier(.22,.9,.3,1)' });
    }
    window.scrollTo?.(0, 0);
  };
  const back = (fn) => {
    const b = btn('ax-link onb-back', 'Geri', fn);
    b.prepend(icon('back', 16));
    return b;
  };

  /* 1 — Durum */
  function stepNeed() {
    setP(1, 'Durum');
    const h = el('h1', 'onb-title', 'Şu an en çok neye ihtiyacın var?');
    const p = el('p', 'onb-sub', 'Doğru ya da yanlış cevap yok. Bugünkü hâlin yeter.');
    const list = el('div', 'onb-options');
    list.setAttribute('role', 'radiogroup');
    for (const n of NEEDS) {
      const c = btn('onb-opt', '', () => { onb.need = n.key; save(); stepGoal(); },
        { role: 'radio', 'aria-checked': String(onb.need === n.key) });
      const ic = el('span', 'onb-opt-ic');
      ic.append(icon(n.glyph, 20));
      const tx = el('span');
      tx.append(el('strong', '', n.title), el('small', '', n.small));
      c.append(ic, tx);
      list.append(c);
    }
    swap(h, p, list);
  }

  /* 2 — Hedef */
  function stepGoal() {
    setP(2, 'Hedef');
    const h = el('h1', 'onb-title', '90 gün sonra nasıl hissetmek istersin?');
    const p = el('p', 'onb-sub', 'En fazla iki tane seç.');
    const picked = new Set(onb.goals || []);
    const chips = el('div', 'onb-chips');
    const go = btn('btn btn-primary btn-block', 'Devam', () => {
      if (!picked.size) { toast('En az bir tane seç.'); return; }
      onb.goals = [...picked]; save(); stepPath();
    });
    for (const [k, label] of GOALS) {
      const c = btn('ax-qchip', label, () => {
        if (picked.has(k)) picked.delete(k);
        else { if (picked.size >= 2) { toast('En fazla iki tane.'); return; } picked.add(k); }
        c.setAttribute('aria-pressed', String(picked.has(k)));
      }, { 'aria-pressed': String(picked.has(k)) });
      chips.append(c);
    }
    swap(back(stepNeed), h, p, chips, go);
  }

  /* 3 — Yol */
  function stepPath() {
    setP(3, 'Yol');
    const rec = recommendProgram(onb.need);
    const h = el('h1', 'onb-title', 'Sana önerdiğimiz yol');
    const p = el('p', 'onb-sub', 'İkisi ayrı program. İstediğin an diğerine geçebilirsin.');
    const list = el('div', 'stack');
    const pick = (k) => { onb.program = k; save(); stepStart(); };
    const c90 = programCard(IMG.cover90, rec === '90' ? 'ÖNERİLEN · 90 GÜN' : '90 GÜN', 'RESET 90',
      'Köklü değişim için: kısa değerlendirme, sana özel tarihli plan. Alan aç · Yeni rutin · Sürdür.', () => pick('90'));
    const c21 = programCard(IMG.cover21, rec === '21' ? 'ÖNERİLEN · 21 GÜN' : '21 GÜN', 'RESET 21',
      'Hızlı başlangıç için: günde 10–15 dakika. Bir soru, küçük bir eylem, kısa bir akşam gözlemi.', () => pick('21'));
    if (rec === '21') list.append(c21, c90); else list.append(c90, c21);
    list.firstChild.classList.add('recommended');
    swap(back(stepGoal), h, p, list);
  }

  /* 4 — Başla: ad + karakter + AXI */
  function stepStart() {
    setP(4, 'Başla');
    const hero = el('div', 'onb-hero');
    const hx = helix({ height: 130, intensity: 0.55 });
    cleanups.push(hx.destroy);
    const net = neural({ size: 120, label: 'AXI — sembolik nöral ağ' });
    hero.append(hx.el, net.el);
    const h = el('h1', 'onb-title', 'AXI ile başla');
    const p = el('p', 'onb-sub', 'AXI rehber modda gününü planlamana ve haftanı okumana yardım eder. Adın planının kapağına yazılır.');

    const inp = el('input');
    inp.type = 'text'; inp.maxLength = 80; inp.placeholder = 'Adın';
    inp.value = store.state.axiom.name || '';
    inp.setAttribute('aria-label', 'Adın');

    let pickedAv = store.ui.avatar || '';
    const grid = el('div', 'char-grid');
    for (const [kind, label] of [['kadin', 'Kadın'], ['erkek', 'Erkek']]) {
      const c = btn('char-card', '', () => {
        pickedAv = kind;
        for (const sib of grid.children) sib.setAttribute('aria-pressed', 'false');
        c.setAttribute('aria-pressed', 'true');
      }, { 'aria-pressed': String(pickedAv === kind) });
      const im = document.createElement('img'); im.src = characterSrc(kind); im.alt = label + ' karakter';
      c.append(im, el('strong', '', label));
      grid.append(c);
    }
    const avLabel = el('p', 'ax-cap onb-avlabel', 'Karakterin (yalnız görünüm, sonra değiştirebilirsin)');

    const go = btn('btn btn-primary btn-block', 'Başla', () => {
      const name = inp.value.trim();
      if (!name) { toast('Adını yazarsan planını sana göre hazırlarız.'); inp.focus(); return; }
      if (!pickedAv) { toast('Bir karakter seç; sonra değiştirebilirsin.'); return; }
      store.setUi({ avatar: pickedAv, programTab: onb.program || '90' });
      store.update((s) => { s.axiom.name = name; }, 'assess');
      finish('/program');
    });
    const note = el('p', 'ax-muted-note onb-note', DISCLAIMERS.data);
    swap(back(stepPath), hero, h, p, inp, avLabel, grid, go, note);
  }

  function finish(path) {
    store.setUi({ onboarded: true });
    store.markSeen();
    navigate(path);
  }

  stepNeed();
  return () => cleanups.forEach((f) => f());
}

/** Kapak görselli büyük program kartı (ana sayfa ve girişte ortak). */
export function programCard(img, badge, title, desc, onClick, progress) {
  const c = btn('prog-card', '', onClick);
  const cover = el('div', 'prog-cover');
  const im = document.createElement('img'); im.src = img; im.alt = ''; im.loading = 'lazy';
  cover.append(im, el('span', 'prog-badge', badge));
  const info = el('div', 'prog-info');
  info.append(el('strong', '', title), el('small', '', desc));
  if (progress) {
    const bar = el('div', 'prog-bar');
    const fill = el('i'); fill.style.width = Math.max(3, progress.pct) + '%';
    bar.append(fill);
    info.append(bar, el('span', 'prog-meta', progress.label));
  }
  c.append(cover, info);
  return c;
}
