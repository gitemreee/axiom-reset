/**
 * "Değişimi gör" galerisi — RESET hikâyeleri için dikey video rafı.
 * Şimdilik yer tutucu klipler (assets/gallery/ornek-NN.mp4); gerçek katılımcı videoları
 * gelince yalnız ITEMS listesi ve dosyalar değişir. Her kart açıkça "ÖRNEK" etiketlidir:
 * gerçek bir kişinin sonucu gibi sunulmaz.
 * Oynatma: yalnız ekranda en görünür kart sessizce oynar; dokunma oynat/durdur yapar.
 */
import { el, btn } from '../../ui/dom.js';

const CLIPS = import.meta.glob('../../assets/gallery/ornek-*.mp4', { eager: true, query: '?url', import: 'default' });
const POSTERS = import.meta.glob('../../assets/gallery/ornek-*.webp', { eager: true, query: '?url', import: 'default' });

const TITLES = [
  ['Sabah rutini', 'Alan aç'], ['Ekran saatini yarıya indirmek', 'Eksilt'], ['İlk koşu haftası', 'Yeni rutin'],
  ['Dağınık masadan sade masaya', 'Eksilt'], ['Her akşam tek cümle', 'Tekrarla'], ['Kendi başarı tanımı', 'Seç'],
  ['Odakla geçen 20 dakika', 'Eşle'], ['AXI ile zor bir gün', 'Tekrarla'], ['Yön değiştirmek', 'Seç'], ['90. gün: yeniden ölçüm', 'Sürdür']
];

export function buildGallery({ still = false } = {}) {
  const s = el('section', 'lp-sec lp-reveal lp-gallery');
  s.append(el('div', 'eyebrow', 'DEĞİŞİMİ GÖR'),
    el('h2', 'lp-h2', 'RESET hikâyeleri'),
    el('p', 'lp-body', 'Burada RESET’i uygulayan insanların doksan günlük yolculuklarından kısa kesitler yer alacak: ilk gün neredeydiler, neyi bıraktılar, neyi kurdular.'),
    el('p', 'lp-note', 'Şu an gördüğün klipler yalnızca tasarım için konmuş örneklerdir; gerçek katılımcı videoları izinleri alınarak eklenecek.'));

  const keys = Object.keys(CLIPS).sort();
  const rail = el('div', 'lp-rail');
  rail.setAttribute('role', 'list');
  const vids = [];
  keys.forEach((k, i) => {
    const [title, tag] = TITLES[i] || ['Örnek hikâye', 'RESET'];
    const card = el('article', 'lp-clip');
    card.setAttribute('role', 'listitem');
    const v = document.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    v.poster = POSTERS[k.replace('.mp4', '.webp')] || '';
    v.src = CLIPS[k];
    v.setAttribute('aria-label', `Örnek video ${i + 1}: ${title}`);
    const meta = el('div', 'lp-clip-meta');
    meta.append(el('span', 'lp-clip-tag mono', 'ÖRNEK · ' + String(i + 1).padStart(2, '0') + ' · ' + tag.toUpperCase()),
      el('strong', '', title));
    const toggle = btn('lp-clip-btn', '', () => {
      if (v.paused) { v.play().catch(() => {}); card.dataset.user = 'play'; }
      else { v.pause(); card.dataset.user = 'pause'; }
    }, { 'aria-label': `${title} videosunu oynat veya durdur` });
    card.append(v, meta, toggle);
    rail.append(card);
    vids.push({ v, card });
  });
  s.append(rail);

  if (still) return { section: s, cleanup() {} };

  // Ekranda en görünür kart oynar; kullanıcı durdurduysa ona dokunulmaz.
  const ratios = new Map();
  const io = new IntersectionObserver((es) => {
    for (const e of es) ratios.set(e.target, e.intersectionRatio);
    let best = null, bestR = 0.6;
    for (const { card } of vids) { const r = ratios.get(card) || 0; if (r > bestR) { best = card; bestR = r; } }
    for (const { v, card } of vids) {
      const want = card === best && card.dataset.user !== 'pause';
      if (want && v.paused) v.play().catch(() => {});
      if (!want && !v.paused && card.dataset.user !== 'play') v.pause();
    }
  }, { threshold: [0, 0.6, 0.8, 1] });
  vids.forEach(({ card }) => io.observe(card));
  return { section: s, cleanup() { io.disconnect(); vids.forEach(({ v }) => v.pause()); } };
}
