/**
 * Giriş akışı (BetterMe/Me+ kalıbı, sade):
 *   1 Açılış — uygulamanın amacı (ne yapar, nasıl yapar)
 *   2 Giriş ekranı — isim + karakter (şimdilik cihazda; Android'de hesap gelecek)
 *   3 "Sana hangisi uygun?" — iki programın dürüst karşılaştırması
 * Değerlendirme giriş kapısı değil; 90 gün programının içinden başlar.
 */
import { el, btn, toast } from '../ui/dom.js';
import { makeScene } from '../app/app.js';
import { store } from '../app/store.js';
import { IMG, characterSrc } from '../ui/character.js';
import { DISCLAIMERS } from '../content/strings.js';

export function onboardingView({ app, navigate }) {
  const { scene, body } = makeScene({ nav: false });
  body.classList.add('onb');
  app.append(scene);

  const rail = el('div', 'progress-rail');
  for (let i = 0; i < 2; i++) rail.append(el('i'));
  const stage = el('div', 'onb-stage');
  body.append(rail, stage);

  const setP = (n) => [...rail.children].forEach((s, i) => s.style.setProperty('--p', i < n ? 1 : 0));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.dataset.noFx;
  const swap = (...nodes) => {
    stage.replaceChildren(...nodes);
    if (!reducedMotion) {
      stage.animate?.([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
        { duration: 320, easing: 'cubic-bezier(.22,.9,.3,1)' });
    }
  };

  /* 1 — Giriş ekranı: isim + karakter (yerel; Android'de hesapla giriş gelecek).
     Tanıtım/amaç anlatımı artık açılış sayfasında (landing.js). */
  function stepSignin() {
    setP(1);
    const h = el('h1', 'onb-title', 'Seninle tanışalım');
    const p = el('p', 'onb-sub', 'Adın planının kapağına yazılır; karakterin programın boyunca seninle yürür. İkisini de sonra değiştirebilirsin.');

    const inp = el('input');
    inp.type = 'text'; inp.maxLength = 80; inp.placeholder = 'Adın…';
    inp.value = store.state.axiom.name || '';
    inp.setAttribute('aria-label', 'Adın');

    let picked = store.ui.avatar || '';
    const grid = el('div', 'char-grid');
    for (const [kind, label] of [['kadin', 'Kadın'], ['erkek', 'Erkek']]) {
      const c = btn('char-card', '', () => {
        picked = kind;
        for (const sib of grid.children) sib.setAttribute('aria-pressed', 'false');
        c.setAttribute('aria-pressed', 'true');
      }, { 'aria-pressed': String(picked === kind) });
      const im = document.createElement('img'); im.src = characterSrc(kind); im.alt = label + ' karakter';
      c.append(im, el('strong', '', label));
      grid.append(c);
    }

    const go = btn('btn block', 'Devam', () => {
      const name = inp.value.trim();
      if (!name) { toast('Adını yazarsan planını sana göre hazırlarız.'); inp.focus(); return; }
      if (!picked) { toast('Bir karakter seç — sonra değiştirebilirsin.'); return; }
      store.setUi({ avatar: picked }); // karakter yalnız görünüm; cinsiyet değerlendirmede ayrıca sorulur
      store.update((s) => { s.axiom.name = name; }, 'assess');
      stepProgram();
    });
    const note = el('p', 'small muted', DISCLAIMERS.data);
    note.style.textAlign = 'center';
    swap(h, p, inp, grid, go, note);
    setTimeout(() => inp.focus(), 350);
  }

  /* 2 — Sana hangisi uygun? */
  function stepProgram() {
    setP(2);
    const h = el('h1', 'onb-title', 'Sana hangisi uygun?');
    const p = el('p', 'onb-sub', 'İkisi ayrı program. Birini seç; istediğin an diğerine de geçebilirsin.');
    const list = el('div', 'stack');
    list.append(
      programCard(IMG.cover90, '90 GÜN', '90 Günde Kendini Değiştir',
        'Köklü değişim isteyenler için: yaşam kodunu çıkar, sana özel tarihli eylem planınla gün gün ilerle. Alan aç · Yeni rutin · Sürdür.',
        () => finish('/program90')),
      programCard(IMG.cover21, '21 GÜN', '21 Günde Kendini Değiştir',
        'Hızlı bir başlangıç isteyenler için: günde 10–15 dakika — bir soru, küçük bir eylem, kısa bir akşam gözlemi.',
        () => finish('/program21')));

    const helper = el('article', 'card dim');
    helper.append(el('div', 'eyebrow', 'KARARSIZ MISIN?'),
      el('p', 'small', 'Nedenlere inip hayatını yeniden kurmak istiyorsan 90 Gün ile başla. Önce küçük bir zafer isteyip ritmi denemek istiyorsan 21 Gün daha iyi bir ilk adım.'));
    swap(h, p, list, helper);
  }

  function finish(path) {
    store.setUi({ onboarded: true });
    store.markSeen();
    navigate(path);
  }

  stepSignin();
  return null;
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
