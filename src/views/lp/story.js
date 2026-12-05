/**
 * Pin'li hikâye sahnesi — RESET'in beş adımı tek koreografide:
 *   R Röntgen  : yük kartları yelpazeden masaya saçılır (gününü dolduranlar görünür olur)
 *   E Eksilt   : kartlar ortada bir yığında toplanır, ters döner — her yükün yerine bir adım
 *   S/E Seç·Eşle: adımlar alttaki çarka dizilir
 *   T Tekrarla : çark sağdan sola döner
 * Ardından yükseliş haritası ortadan büyür, rota zirveye çizilir ve bayrağa zoom yapılır.
 */
import { el } from '../../ui/dom.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const range = (v, a, b) => clamp((v - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const eInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const eGlide = (t) => 1 - (1 - t) ** 3 * (1 - 0.15 * t); // .25,.75,.2,1'e yakın yumuşak süzülüş
const backOut = (t, s = 1.15) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2;
const frameK = (w, dt) => 1 - (1 - w) ** (dt / 16.67);

/* Her yük kartının arkasında, onun yerine geçen küçük bir adım var. */
const PAIRS = [
  ['Bitmeyen bildirimler', 'Bildirimler günde iki kez'],
  ['Gece geç kaydırma', 'Telefon yatak odası dışında'],
  ['Ertelenen işler', 'Sabah ilk 20 dakika tek iş'],
  ['Başkalarının ölçüsü', 'Kendi başarı tanımın'],
  ['Dağınık sabahlar', 'Akşamdan hazır bir sabah'],
  ['Hep "yarın" demek', 'Bugün tek küçük adım'],
  ['Yarım kalan planlar', 'Haftalık rota düzeltmesi'],
  ['Kendini kıyaslamak', 'Dünkü hâlinle kıyas'],
  ['Plansız akşamlar', '21.30’da ekran kapanır'],
  ['Söylenmemiş hayırlar', 'Bir sınır, net bir cümle'],
  ['Tükenmiş enerji', 'Su, uyku ve nefes'],
  ['Gürültülü masa', 'Tek masa, tek iş']
];
const RISE_ORDER = [5, 2, 0, 1, 3, 4];
const RISE_AT = [0.53, 0.60, 0.63, 0.70, 0.80, 0.86];

const PHASES = [
  ['R · RÖNTGEN', 'Önce fotoğraf çekilir: gününü dolduran yükler masaya dökülür ve ilk kez hepsini birlikte görürsün.'],
  ['E · EKSİLT', 'Yükler bir köşede toplanır. Her birini bıraktığında yerinde küçük bir adıma yer açılır.'],
  ['S · SEÇ  ·  E · EŞLE', 'Açılan yere sana ait tek bir yön yerleşir; her adım gününün sabit bir ânına bağlanır.'],
  ['T · TEKRARLA', 'Adımlar her gün aynı ritimle döner. Değişim, tek bir büyük hamleden değil bu tekrardan doğar.']
];

const SCATTER_D = [[0.08, 0.46, -20], [0.20, 0.86, -12], [0.80, 0.84, 14], [0.38, 1.04, -8], [0.92, 0.42, 16], [0.62, 1.04, 9]];
const SCATTER_M = [[0.06, 0.60, -20], [0.45, 0.66, 12], [0.94, 0.60, 16], [0.22, 0.93, -14], [0.72, 0.96, 9], [0.5, 1.3, 0]];

const ROUTE = [
  'M30 388 C 62 384, 74 356, 98 348 C 112 343, 122 316, 132 300',
  'M132 300 C 150 272, 158 282, 180 258 C 202 234, 214 208, 236 186',
  'M236 186 C 256 168, 260 148, 284 128 C 302 113, 314 96, 326 80'
];
const LEG_NAMES = ['ALAN AÇ', 'YENİ RUTİN', 'SÜRDÜR'];
const LEG_DAYS = [[1, 21], [22, 63], [64, 90]];

function mapSvg() {
  return '<svg viewBox="0 0 360 440" role="img" aria-label="Doksan günlük yükseliş haritası: Alan aç, Yeni rutin ve Sürdür evreleriyle vadiden zirveye tırmanan tek bir yol.">' +
    '<g aria-hidden="true">' +
    '<path d="M0 440 L0 408 C 90 396, 170 330, 232 262 C 286 203, 318 136, 344 92 L360 72 L360 440 Z" fill="#ffffff" fill-opacity=".55"/>' +
    '<path d="M0 440 L0 426 C 110 416, 196 364, 258 304 C 308 256, 334 198, 352 160 L360 150 L360 440 Z" fill="#cfe7da"/>' +
    '<g stroke="#17211C" stroke-opacity=".06"><line x1="0" y1="350" x2="360" y2="350"/><line x1="0" y1="260" x2="360" y2="260"/><line x1="0" y1="170" x2="360" y2="170"/></g></g>' +
    '<g fill="none" stroke="#17211C" stroke-opacity=".14" stroke-width="1.5" stroke-dasharray="3 7">' +
    ROUTE.map((d) => `<path d="${d}"/>`).join('') + '</g>' +
    '<g class="legs" fill="none" stroke-width="3.5" stroke-linecap="round">' +
    ['#A7C8B1', '#3E9B6A', '#2B7A57'].map((c, i) =>
      `<path pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" stroke="${c}" d="${ROUTE[i]}"/>`).join('') + '</g>' +
    '<g aria-hidden="true"><line x1="326" y1="80" x2="326" y2="50" stroke="#2B7A57" stroke-width="2"/><path d="M326 50 L348 57 L326 64 Z" fill="#2B7A57"/></g>' +
    '<g fill="#fff" stroke="#2B7A57" stroke-width="2"><circle cx="30" cy="388" r="5"/><circle cx="132" cy="300" r="5"/><circle cx="236" cy="186" r="5"/><circle cx="326" cy="80" r="5"/></g>' +
    '<g class="lp-mile" fill="#5D6A63" font-size="11"><text x="24" y="372">GÜN 1 — BUGÜN</text>' +
    '<text x="140" y="318">ALAN AÇ ✓</text><text x="244" y="206">YENİ RUTİN ✓</text>' +
    '<text x="318" y="42" text-anchor="end">GÜN 90</text></g>' +
    '<g class="rider"><circle r="12" fill="#2B7A57" opacity=".22"/><circle r="5" fill="#2B7A57"/><circle r="2" fill="#fff"/></g>' +
    '</svg>';
}

function words(container, parts) {
  const list = [];
  for (const [text, grey] of parts) {
    if (text === '\n') { container.append(el('br')); continue; }
    const w = el('span', 'lp-w' + (grey ? ' grey' : ''), text);
    container.append(w, document.createTextNode(' '));
    list.push(w);
  }
  return list;
}

export function createStory({ chipSrc }) {
  const section = el('section', 'lp-story');
  section.id = 'lp-story';
  const stage = el('div', 'lp-stage2');

  /* süreç başlığı */
  const proc = el('div', 'lp-proc');
  const ph = el('h2', 'lp-proc-h');
  const chip = el('span', 'lp-w lp-chip');
  const chipIm = document.createElement('img');
  chipIm.src = chipSrc; chipIm.alt = '';
  chip.append(chipIm);
  const pw = words(ph, [['Önce', true], ['yükünü', false]]);
  ph.append(chip, document.createTextNode(' '));
  pw.push(chip);
  pw.push(...words(ph, [['gör,', true], ['\n'], ['sonra', true], ['kendine', false], ['yer', false], ['aç.', false]]));
  const phaseTag = el('div', 'lp-phase-tag mono', PHASES[0][0]);
  const phaseTx = el('p', 'lp-phase-tx', PHASES[0][1]);
  const phaseBox = el('div', 'lp-phase');
  phaseBox.setAttribute('aria-live', 'polite');
  phaseBox.append(phaseTag, phaseTx);
  proc.append(ph, phaseBox);
  pw.forEach((w, i) => { w.style.transitionDelay = (i * 0.11).toFixed(2) + 's'; });

  /* kartlar */
  const deck = el('div', 'lp-deck');
  deck.setAttribute('aria-hidden', 'true');
  const cards = PAIRS.map(([load, step], i) => {
    const c = el('div', 'lp-card2');
    const inner = el('div', 'lp-cin');
    const front = el('div', 'lp-face load');
    front.append(el('span', 'lp-ctag mono', 'YÜK'), el('span', 'lp-cbadge', '−'), el('strong', '', load));
    const back = el('div', 'lp-face step');
    back.append(el('span', 'lp-ctag mono', 'ADIM'), el('span', 'lp-cbadge', '+'), el('strong', '', step));
    inner.append(front, back);
    c.append(inner);
    deck.append(c);
    return { c, inner, d: null, w: 0.055 + (i % 4) * 0.008, flip: -1 };
  });

  /* harita paneli */
  const panel = el('div', 'lp-panel');
  const mtn = el('div', 'lp-mtn');
  mtn.innerHTML = '<svg viewBox="0 0 1200 400" preserveAspectRatio="none" aria-hidden="true">' +
    '<path d="M0 400 L0 250 C 160 200, 260 120, 400 150 C 520 175, 600 90, 760 70 C 900 52, 1040 150, 1200 120 L1200 400 Z" fill="#DCEEE2"/>' +
    '<path d="M0 400 L0 320 C 200 280, 330 230, 520 260 C 700 288, 860 210, 1020 230 C 1100 240, 1160 260, 1200 250 L1200 400 Z" fill="#d6ebe0"/></svg>';
  const mapWrap = el('div', 'lp-map');
  const readout = el('div', 'lp-map-read mono');
  const dayB = el('b', '', '1');
  const legName = el('span', '', LEG_NAMES[0]);
  readout.append('GÜN ', dayB, ' / 90 · ', legName);
  const svgBox = el('div', 'lp-map-svg');
  svgBox.innerHTML = mapSvg();
  mapWrap.append(readout, svgBox);
  const tl = el('div', 'lp-sky-w tl');
  const br = el('div', 'lp-sky-w br');
  const skyWords = [
    ...words(tl, [['Olduğun', true], ['yerden,', false]]),
    ...words(br, [['olmak', true], ['istediğin', false], ['yere.', false]])
  ];
  skyWords.forEach((w, i) => { w.style.transitionDelay = (i < 2 ? i * 0.12 : 0.45 + (i - 2) * 0.12).toFixed(2) + 's'; });
  const note = el('p', 'lp-map-note', 'Temsilî bir haritadır; gerçek ilerleme düz bir çizgi değildir. Gün kaçırmak hiçbir şeyi sıfırlamaz.');
  mapWrap.append(note);
  panel.append(mtn, mapWrap, tl, br);
  const blackout = el('div', 'lp-black');

  stage.append(proc, deck, panel, blackout);
  section.append(stage);

  const legs = [...svgBox.querySelectorAll('.legs path')];
  const rider = svgBox.querySelector('.rider');

  let S = null, procIn = false, phaseIdx = 0, mp = 0, skyIn = false, legIdx = 0;

  /* ---------- pozlar: [x, y, rot, scale, opacity] ---------- */
  const step = (R) => (2 * Math.asin(Math.min(1, ((S.mobile ? 1.16 : 1.08) * S.cw) / (2 * R))) * 180) / Math.PI;
  function fan(i) {
    if (i > 5) return [S.W * 0.5, S.H * 1.4, 0, 1, 0];
    const R = S.mobile ? S.W * 1.35 : (1250 * S.W) / 1440;
    const th = (i - 2.5) * step(R);
    const cx = S.mobile ? S.W * 0.5 : S.W * 0.55, cy = S.H * 0.86 + R;
    const r = (th * Math.PI) / 180;
    return [cx + R * Math.sin(r) - (S.mobile ? 0 : S.W * 0.02), cy - R * Math.cos(r) + (S.mobile ? S.cw * 0.2 : 0), th, 1, 1];
  }
  function scatter(i) {
    if (i > 5) return [S.W * 0.5, S.H * 1.4, 0, 1, 0];
    const [fx, fy0, rot] = (S.mobile ? SCATTER_M : SCATTER_D)[i];
    const fy = S.H < 500 && fy0 < 0.1 ? fy0 + 0.08 : fy0;
    return [fx * S.W, fy * S.H, rot, 1, 1];
  }
  function pile(i) {
    return [S.W * 0.5 + ((i % 3) - 1) * S.cw * 0.08, S.H * 0.64 + (((i * 7) % 5) - 2) * S.cw * 0.04,
      (i % 2 ? 1 : -1) * (4 + i * 1.3), 1, 1];
  }
  function wheel(i, rot) {
    const R = S.mobile ? S.W * 1.2 : (900 * S.W) / 1440;
    const slot = ((((i + rot) % 12) + 12) % 12) - 5.5;
    const ang = slot * step(R);
    const cx = S.W * 0.5, cy = (S.mobile ? S.H * 0.6 : S.H * 0.74) + R;
    const r = (ang * Math.PI) / 180;
    return [cx + R * Math.sin(r), cy - R * Math.cos(r), ang, 1, Math.abs(ang) < 62 ? 1 : 0];
  }
  const mix = (a, b, t) => a.map((v, k) => lerp(v, b[k], t));

  function target(i, p, t) {
    let pose = mix(fan(i), scatter(i), eInOut(range(p, 0.004, 0.085)));
    pose = mix(pose, pile(i), eInOut(range(p, 0.21, 0.31)));
    pose = mix(pose, wheel(i, -3 * eInOut(range(p, 0.41, 0.57))), eGlide(range(p, 0.31, 0.41)));
    // yükleme: yelpaze kartları aşağıdan yükselir
    const ri = RISE_ORDER.indexOf(i);
    if (ri >= 0 && p < 0.004) {
      const k = clamp((t - RISE_AT[ri]) / 0.7);
      const e = backOut(k);
      pose = [pose[0], lerp(S.H + S.cw * 1.2, pose[1], e), lerp(pose[2] + 8, pose[2], e), 1, k > 0 ? 1 : 0];
    }
    return pose;
  }

  function setPhase(i) {
    if (i === phaseIdx) return;
    phaseIdx = i;
    phaseBox.classList.add('swap');
    setTimeout(() => {
      phaseTag.textContent = PHASES[i][0];
      phaseTx.textContent = PHASES[i][1];
      phaseBox.classList.remove('swap');
    }, 180);
  }

  /** Kartlar + süreç metni. Dönüş: tüm kartlar hedefine oturdu mu? */
  function updateCards(p, t, dt, still) {
    let settled = true;
    cards.forEach((C, i) => {
      const tg = target(i, p, t);
      if (!C.d || p < 0.002 || still) C.d = tg.slice();
      else {
        const k = frameK(C.w, dt);
        C.d = C.d.map((v, j) => v + (tg[j] - v) * k);
      }
      if (Math.abs(C.d[0] - tg[0]) > 3 || Math.abs(C.d[1] - tg[1]) > 3 || Math.abs(C.d[2] - tg[2]) > 1) settled = false;
      const [x, y, r, s, o] = C.d;
      C.c.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${r.toFixed(2)}deg) scale(${s})`;
      C.c.style.opacity = o.toFixed(3);
      const f = eInOut(range(p, 0.25 + i * 0.004, 0.31 + i * 0.004));
      if (Math.abs(f - C.flip) > 0.001) { C.flip = f; C.inner.style.transform = `rotateY(${(f * 180).toFixed(1)}deg)`; }
    });
    // süreç bloğu
    const po = range(p, 0.05, 0.075);
    proc.style.opacity = po.toFixed(3);
    proc.style.visibility = po > 0 ? 'visible' : 'hidden';
    if (p < 0.05 && procIn) { procIn = false; proc.classList.remove('in'); }
    if (p > 0.078 && !procIn) { procIn = true; proc.classList.add('in'); }
    setPhase(p < 0.21 ? 0 : p < 0.30 ? 1 : p < 0.41 ? 2 : 3);
    return settled;
  }

  /** Harita paneli; kart çarkı bitmeden başlamaz, sonra yumuşakça yetişir. */
  function updatePanel(p, t, dt, allowed, still) {
    const tgt = allowed ? p : Math.min(p, 0.62);
    mp = still ? tgt : mp + (tgt - mp) * frameK(0.09, dt);
    const grow = eInOut(range(mp, 0.62, 0.74));
    panel.style.visibility = grow > 0.001 ? 'visible' : 'hidden';
    const ww = S.mobile ? 0.56 : 0.3, hh = S.mobile ? 0.26 : 0.34, off = S.mobile ? 0.04 : 0.06;
    const sx = ((1 - ww) / 2) * 100 * (1 - grow);
    const top = (0.5 - hh / 2 - off) * 100 * (1 - grow), bot = (0.5 - hh / 2 + off) * 100 * (1 - grow);
    panel.style.clipPath = `inset(${top.toFixed(2)}% ${sx.toFixed(2)}% ${bot.toFixed(2)}% ${sx.toFixed(2)}% round ${(18 * (1 - grow)).toFixed(1)}px)`;
    mtn.style.transform = `scale(${lerp(1.18, 1, grow).toFixed(4)})`;

    // rota çizimi
    const u = range(mp, 0.70, 0.86) * 3;
    const active = clamp(Math.floor(u), 0, 2);
    legs.forEach((path, i) => {
      path.style.strokeDashoffset = String(1 - clamp(u - i));
      if (i === active) {
        const pt = path.getPointAtLength(path.getTotalLength() * clamp(u - i));
        rider.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
      }
    });
    const [a, b] = LEG_DAYS[active];
    dayB.textContent = String(Math.round(clamp(a + clamp(u - active) * (b - a), 1, 90)));
    if (active !== legIdx) { legIdx = active; legName.textContent = LEG_NAMES[active]; }

    // hafif yalpalama + zirve bayrağına zoom
    const yaw = still ? 0 : lerp(-10, 10, range(mp, 0.74, 0.88));
    const bob = still ? 0 : Math.sin(t * 1.6) * 6 * S.n;
    const gate = range(grow, 0.9, 1);
    const q = range(mp, 0.88, 0.97) ** 1.6 * gate;
    const sc = lerp(0.55, 1, grow) * (1 + q * q * 28);
    mapWrap.style.transform = `translate3d(0,${bob.toFixed(1)}px,0) perspective(900px) rotateY(${yaw.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
    blackout.style.opacity = range(q, 0.45, 0.85).toFixed(3);
    const showWords = grow > 0.98 && q < 0.2;
    if (showWords !== skyIn) { skyIn = showWords; panel.classList.toggle('in', showWords); }
  }

  function update(p, t, dt, still) {
    if (!S) return;
    const settled = updateCards(p, t, dt, still);
    const wheelDone = p >= 0.57;
    updatePanel(p, t, dt, wheelDone && settled, still);
  }

  /** Hareketsiz mod: adımlar çarkta, harita tam çizili, zoom yok. */
  let frozen = false;
  function freeze() {
    frozen = true;
    section.classList.add('still');
    updateCards(0.6, 99, 16, true);
    updatePanel(0.87, 0, 16, true, true);
    panel.classList.add('in');
  }

  function resize(sizes) {
    S = sizes;
    deck.style.setProperty('--cw', String(S.cw));
    if (frozen) freeze();
    // zoom merkezi: bayrak (334,57) / (360,440) — svgBox içindeki konum, mapWrap'e göre
    requestAnimationFrame(() => {
      const wr = mapWrap.offsetWidth, hr = mapWrap.offsetHeight;
      const sb = svgBox.offsetTop, sw = svgBox.offsetWidth, sh = svgBox.offsetHeight;
      const ox = svgBox.offsetLeft + sw * (334 / 360), oy = sb + sh * (57 / 440);
      if (wr && hr) mapWrap.style.transformOrigin = `${((ox / wr) * 100).toFixed(2)}% ${((oy / hr) * 100).toFixed(2)}%`;
    });
  }

  return { section, update, resize, freeze };
}
