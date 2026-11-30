/**
 * Açılış sayfası — dört bölümlük scroll hikâyesi + tanıtım:
 *   1 Kahraman   : piksel ikonlardan kendini kuran "Kendine yer aç." (lp/hero.js)
 *   2 Hikâye     : yük kartları → yığın → ters dönüp adım olur → çark (RESET) ve
 *                  ortadan büyüyen yükseliş haritası, zirve bayrağına zoom (lp/story.js)
 *   3 Manifesto  : koyu yeşil, yana kayan tek cümle (lp/manifesto.js)
 *   4 Tanıtım    : AXIOM nedir · RESET kuramı · programlar · AXI · başlangıç
 * Tek rAF döngüsü; masaüstünde (ince imleç) okunan scroll yumuşatılır, tekerlek ele geçirilmez.
 * reduced-motion / no-fx: her şey son hâliyle, uzun scroll yükseklikleri olmadan.
 */
import { el, btn } from '../ui/dom.js';
import { makeScene } from '../app/app.js';
import { store } from '../app/store.js';
import { IMG } from '../ui/character.js';
import { programCard } from './onboarding.js';
import { DISCLAIMERS } from '../content/strings.js';
import { createHero } from './lp/hero.js';
import { createStory } from './lp/story.js';
import { createManifesto } from './lp/manifesto.js';
import compassWebm from '../assets/video/compass-loop.webm';
import compassMp4 from '../assets/video/compass-loop.mp4';
import compassPoster from '../assets/video/compass-poster.webp';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const frameK = (w, dt) => 1 - (1 - w) ** (dt / 16.67);

const RESET = [
  ['R', 'Röntgen', 'Önce fotoğraf çekilir. Otuz bir soruluk değerlendirme, günündeki yükü ve alışkanlıklarını altı boyutta önüne serer.'],
  ['E', 'Eksilt', 'Yeni bir şey eklemeden önce yük azaltılır. Her gün tek bir fazlalığı bırakır, kendine alan açarsın.'],
  ['S', 'Seç', 'Başkalarının ölçüsü bir kenara konur. Kendine ait, tek cümlelik bir yön seçersin.'],
  ['E', 'Eşle', 'Yeni alışkanlığın, günündeki sabit bir âna bağlanır. Böylece iradene değil, düzenine yaslanırsın.'],
  ['T', 'Tekrarla', 'Seçtiğin adımı küçük hâliyle her gün tekrar edersin. Doksanıncı günde yeniden ölçer, farkı kendin görürsün.']
];

function measure() {
  const W = innerWidth, H = innerHeight;
  const mobile = W < 820 && W < H * 1.1;
  const n = mobile ? Math.min(1, W / 560) : clamp(W / 1440, 0.62, 1.25);
  const hfs = mobile ? Math.min(W * 0.105, H * 0.085) : Math.min(W * 0.074, H * 0.135);
  return {
    W, H, mobile, n, hfs,
    ic: hfs * 0.62,
    pfs: mobile ? Math.min(W * 0.075, 36) : Math.min(W * 0.0335, H * 0.062),
    sfs: mobile ? Math.min(W * 0.085, 40) : Math.min(W * 0.042, H * 0.078),
    mfs: mobile ? Math.min(W * 0.15, H * 0.085) : Math.min(W * 0.05, H * 0.1),
    cw: mobile ? Math.min(W * 0.33, H * 0.2) : Math.min(W / 1440, H / 780) * 218,
    navH: mobile ? 64 : 86 * n
  };
}

function section(eyebrow, title, cls = '') {
  const s = el('section', 'lp-sec lp-reveal ' + cls);
  s.append(el('div', 'eyebrow', eyebrow));
  if (title) s.append(el('h2', 'lp-h2', title));
  return s;
}

function buildInfo(go) {
  const wrap = el('div', 'lp-rest');

  const what = section('AXIOM NEDİR?', 'Tek bir doğrudan yola çıkan bir yöntem.', 'lp-what');
  what.append(
    el('p', 'lp-body', 'Aksiyom, kanıt gerektirmeyen başlangıç doğrusu demektir. AXIOM’un bütün yöntemi tek cümlelik bir aksiyomun üzerine kuruludur:'),
    el('div', 'lp-formula', 'ALAN = KAPASİTE − YÜK'),
    el('p', 'lp-body', 'Değişemiyorsan tembel olduğun için değil, günün dolu olduğu için değişemiyorsun. Yeni bir hayat, dolu bir güne sığmaz. Bu yüzden AXIOM işe bir şey ekleyerek değil, önce yer açarak başlar.'),
    el('p', 'small muted', 'Bu bir düşünme metaforudur; bilimsel bir ölçüm iddiası taşımaz.'));

  const reset = section('RESET KURAMI NEDİR?', 'Beş harf, beş adım.');
  reset.append(el('p', 'lp-body', 'RESET, bu aksiyomu günlük hayata çeviren çerçevedir. Adını, sırayla attığın beş adımın baş harflerinden alır:'));
  const letters = el('article', 'card lp-letters');
  for (const [letter, name, desc] of RESET) {
    const row = el('div', 'lp-letter');
    const tx = el('div');
    tx.append(el('strong', '', name), el('p', '', desc));
    row.append(el('b', '', letter), tx);
    letters.append(row);
  }
  reset.append(letters,
    el('p', 'small muted', 'RESET bir terapi ya da tanı aracı değildir; kendi hayatın üzerinde çalışan yapılandırılmış bir düşünme ve uygulama çerçevesidir.'));

  const progs = section('İKİ PROGRAM', 'Sana hangisi uygun?', 'lp-progs');
  const list = el('div', 'stack');
  list.append(
    programCard(IMG.cover90, '90 GÜN', '90 Günde Kendini Değiştir',
      'Köklü bir değişim isteyenler için hazırlandı: yaşam kodunu çıkarırsın, sana özel tarihli eylem planınla gün gün ilerlersin.', go),
    programCard(IMG.cover21, '21 GÜN', '21 Günde Kendini Değiştir',
      'Hızlı bir başlangıç isteyenler için hazırlandı: günde 10–15 dakikada bir soru, küçük bir eylem ve kısa bir akşam gözlemi.', go));
  progs.append(list,
    el('p', 'small muted', 'Kararsızsan şöyle düşün: nedenlere inip hayatını yeniden kurmak istiyorsan 90 Gün, önce küçük bir zafer istiyorsan 21 Gün sana göredir. İstediğin an diğerine geçebilirsin.'));

  const honest = el('section', 'lp-sec lp-reveal');
  const hCard = el('article', 'card lp-axi');
  const axiIm = document.createElement('img');
  axiIm.src = IMG.axiGreen; axiIm.alt = ''; axiIm.loading = 'lazy';
  const hTx = el('div');
  hTx.append(el('strong', '', 'Yanında AXI var'),
    el('p', 'small muted', 'Takıldığın her an köşedeki balondan yazabilirsin: erteleme, uyku, sosyal medya, zor günler. AXI senaryolu bir rehberdir; yazdıkların cihazından çıkmaz.'));
  hCard.append(axiIm, hTx);
  honest.append(hCard, el('p', 'small muted', DISCLAIMERS.general));

  const close = el('section', 'lp-close lp-reveal');
  close.append(
    el('div', 'lp-word', 'AXIOM'),
    el('p', 'lp-sub lp-center', 'Artık AXIOM’u tanıyorsun. Şimdi sıra sende: önce seninle tanışalım, sonra 31 soruyla fotoğrafını çekelim ve planını birlikte kuralım.'),
    btn('btn block lp-cta', 'Başlayalım', go),
    el('p', 'small muted lp-center', DISCLAIMERS.data));

  wrap.append(what, reset, progs, honest, close);
  return wrap;
}

export function landingView({ app, navigate }) {
  const { scene, body } = makeScene({ nav: false, fab: false });
  scene.style.animation = 'none'; // sahne girişindeki transform sticky pin'i bozmasın
  body.classList.add('lp');
  app.append(scene);
  const go = () => navigate('/hosgeldin');

  /* sabit üst menü */
  const nav = el('header', 'lp-nav');
  const brand = btn('lp-brand', '', () => scrollTo({ top: 0, behavior: 'smooth' }), { 'aria-label': 'AXIOM — başa dön' });
  brand.append(el('span', 'mark'), document.createTextNode('AXIOM'));
  const navCta = btn('lp-navbtn', 'Giriş', go);
  nav.append(brand, navCta);

  let S = measure();
  let storyTop = 0, storyH = 1, maniTop = 0, maniH = 1;

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || store.ui.reducedFx;
  const story = createStory({ chipSrc: IMG.cover90 });
  const hero = createHero({
    still,
    media: { webm: compassWebm, mp4: compassMp4, poster: compassPoster },
    onLearn: () => scrollTo({ top: storyTop + 0.09 * (storyH - S.H), behavior: 'smooth' })
  });
  story.section.prepend(hero.root);
  const mani = createManifesto({ IMG });
  const info = buildInfo(go);
  body.append(nav, story.section, mani.section, info);

  function applySizes() {
    S = measure();
    for (const k of ['hfs', 'ic', 'pfs', 'sfs', 'mfs', 'n', 'navH']) body.style.setProperty('--' + k, String(S[k]));
    body.classList.toggle('lp-m', S.mobile);
    hero.resize(S); story.resize(S); mani.resize(S);
    requestAnimationFrame(() => {
      const sr = story.section.getBoundingClientRect(), mr = mani.section.getBoundingClientRect();
      storyTop = sr.top + scrollY; storyH = sr.height;
      maniTop = mr.top + scrollY; maniH = mr.height;
    });
  }
  applySizes();
  document.fonts?.ready.then(() => { if (scene.isConnected) applySizes(); });
  addEventListener('resize', applySizes);

  /* tanıtım bölümleri: görünür olunca bir kez */
  const io = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }, { threshold: 0.08, rootMargin: '0px 0px -4%' });
  info.querySelectorAll('.lp-reveal').forEach((s) => (still ? s.classList.add('in') : io.observe(s)));

  if (still) {
    body.classList.add('lp-still');
    hero.skip();
    story.freeze();
    mani.revealAll();
    return () => { removeEventListener('resize', applySizes); io.disconnect(); };
  }

  const fine = matchMedia('(pointer: fine)').matches;
  const t0 = performance.now();
  let last = t0, sy = scrollY, raf = 0, dark = false;

  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(64, now - last); last = now;
    const t = (now - t0) / 1000;
    if (fine && !S.mobile) {
      sy += (scrollY - sy) * frameK(0.12, dt);
      if (Math.abs(scrollY - sy) < 0.5) sy = scrollY;
    } else sy = scrollY;

    hero.update(t);
    hero.fade(S.navH);
    const p = clamp((sy - storyTop) / Math.max(1, storyH - S.H));
    if (sy < storyTop + storyH + S.H) story.update(p, t, dt, false);

    const mp = clamp((sy - maniTop) / Math.max(1, maniH - S.H));
    const near = maniTop - sy < S.H * 0.8 && sy < maniTop + maniH;
    if (near || mp > 0) mani.update(mp, near);

    const d = (p > 0.985 || sy + S.navH >= maniTop) && sy + S.navH < maniTop + maniH;
    if (d !== dark) { dark = d; nav.classList.toggle('dark', d); }
  };
  raf = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(raf);
    removeEventListener('resize', applySizes);
    io.disconnect();
  };
}
