/**
 * Giriş akışı (BetterMe/Me+ kalıbı, sade):
 *   1 Karşılama (AXI) → 2 Karakter seçimi (kadın/erkek) → 3 Program seçimi
 *   (90 Günde / 21 Günde Kendini Değiştir) → seçilen programın giriş ekranı.
 * Değerlendirme giriş kapısı değil; 90 gün programının içinden başlar.
 */
import { el, btn } from '../ui/dom.js';
import { makeScene } from '../app/app.js';
import { store } from '../app/store.js';
import { IMG, characterSrc } from '../ui/character.js';
import { DISCLAIMERS } from '../content/strings.js';

export function onboardingView({ app, navigate }) {
  const { scene, body } = makeScene({ nav: false });
  body.classList.add('onb');
  app.append(scene);

  const rail = el('div', 'progress-rail');
  for (let i = 0; i < 3; i++) rail.append(el('i'));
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

  /* 1 — Karşılama: insan karakter ikilisi, AXI yok */
  function stepWelcome() {
    setP(1);
    const duo = el('div', 'char-duo');
    for (const kind of ['kadin', 'erkek']) {
      const ph = el('div', 'ph');
      const im = document.createElement('img');
      im.src = characterSrc(kind); im.alt = '';
      ph.setAttribute('aria-hidden', 'true');
      ph.append(im);
      duo.append(ph);
    }
    const kicker = el('div', 'eyebrow onb-kicker', '90 gün · 21 gün');
    const h = el('h1', 'onb-title');
    h.append('Hayatını ', el('em', 'serif-i', 'değiştirmeye'), ' hazır mısın?');
    const p = el('p', 'onb-sub', 'Yeni bir görev listesi değil — kendine yeniden alan açacağın kişisel bir program. Her gün küçük, yapılabilir adımlar.');
    const go = btn('btn block', 'Başlayalım', stepCharacter);
    const note = el('p', 'small muted', DISCLAIMERS.data);
    note.style.textAlign = 'center';
    swap(duo, kicker, h, p, go, note);
  }

  /* 2 — Karakter */
  function stepCharacter() {
    setP(2);
    const h = el('h1', 'onb-title', 'Seni hangi karakter temsil etsin?');
    const p = el('p', 'onb-sub', 'Programın boyunca seninle yürüyecek. İstediğin zaman değiştirebilirsin.');
    const grid = el('div', 'char-grid');
    for (const [kind, label] of [['kadin', 'Kadın'], ['erkek', 'Erkek']]) {
      const c = btn('char-card', '', () => {
        c.classList.add('picked');
        store.setUi({ avatar: kind });
        store.update((s) => { s.axiom.profil = { ...s.axiom.profil, cinsiyet: kind }; }, 'assess');
        setTimeout(stepProgram, 260);
      }, { 'aria-pressed': String(store.ui.avatar === kind) });
      const im = document.createElement('img'); im.src = characterSrc(kind); im.alt = label + ' karakter';
      c.append(im, el('strong', '', label));
      grid.append(c);
    }
    swap(h, p, grid);
  }

  /* 3 — Program */
  function stepProgram() {
    setP(3);
    const h = el('h1', 'onb-title', 'Hangi programla başlamak istersin?');
    const p = el('p', 'onb-sub', 'İkisi ayrı programlar. Birini seç; diğerine sonra da geçebilirsin.');
    const list = el('div', 'stack');
    list.append(
      programCard(IMG.cover90, '90 GÜN', '90 Günde Kendini Değiştir',
        'Yaşam kodunu çıkar, sana özel 90 günlük eylem planınla gün gün ilerle. Boşalt · Kodla · Sabitle.',
        () => finish('/program90')),
      programCard(IMG.cover21, '21 GÜN', '21 Günde Kendini Değiştir',
        'Günde 10–15 dakika: bir soru, küçük bir eylem, kısa bir akşam gözlemi. Uyumsuzluk · Belirsizlik · Keşif.',
        () => finish('/program21')));
    swap(h, p, list);
  }

  function finish(path) {
    store.setUi({ onboarded: true });
    store.markSeen();
    navigate(path);
  }

  stepWelcome();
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
