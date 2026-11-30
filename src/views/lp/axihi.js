/**
 * AXI karşılaması — başlık kurulunca AXI zıplayarak sahneye girer, yaprak kolunu sallar
 * ve kısa bir selam balonu gösterir. Sonra arada bir yeniden el sallar.
 * Video beyaz zeminli; multiply ile beyaz kaybolur. Hareketsiz modda yalnız poster + balon.
 * Yer: düğme ile yelpaze kartları arasında yer varsa ortada, yoksa başlığın sağında;
 * ikisi de sığmıyorsa gizlenir.
 */
import { el } from '../../ui/dom.js';

const WAVE_EVERY_MS = 8000;

export function createAxiHi({ media, still = false }) {
  const wrap = el('div', 'lp-axihi');
  const fig = el('div', 'lp-axihi-fig');
  fig.setAttribute('aria-hidden', 'true');
  const bubble = el('p', 'lp-axibub', 'Merhaba, ben AXI! Bu yolculukta yanındayım.');
  wrap.append(fig, bubble);

  let v = null;
  if (still || !media) {
    const im = document.createElement('img');
    im.src = media?.poster || ''; im.alt = '';
    fig.append(im);
  } else {
    v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.preload = 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    v.poster = media.poster;
    for (const [src, type] of [[media.webm, 'video/webm; codecs=vp9'], [media.mp4, 'video/mp4']]) {
      const s = document.createElement('source');
      s.src = src; s.type = type;
      v.append(s);
    }
    fig.append(v);
  }

  let entered = false, visible = true, timer = 0, bubbleTimer = 0;
  const wave = () => {
    if (!v || !visible) return;
    v.currentTime = 0;
    v.play().catch(() => { /* otomatik oynatma engellendiyse poster kalır */ });
  };
  v?.addEventListener('ended', () => {
    clearTimeout(timer);
    timer = setTimeout(wave, WAVE_EVERY_MS);
  });

  function enter() {
    if (entered) return;
    entered = true;
    wrap.classList.add('in');
    setTimeout(wave, 380);
    bubbleTimer = setTimeout(() => wrap.classList.add('talk'), 650);
    setTimeout(() => wrap.classList.remove('talk'), 6500);
  }

  /** Yerleşim: hero kökü koordinatlarında. */
  function place({ ctaBottom, fanTop, midY, contentW, W, mobile }) {
    const gap = fanTop - ctaBottom;
    let size = Math.min(mobile ? 104 : 150, gap - 10);
    if (size >= 68) {
      wrap.dataset.mode = 'center';
      wrap.style.setProperty('--axs', size + 'px');
      wrap.style.left = W / 2 - size / 2 + 'px';
      wrap.style.top = ctaBottom + (gap - size) / 2 + 'px';
      wrap.hidden = false;
      return;
    }
    size = mobile ? 88 : 140;
    const side = (W - contentW) / 2;
    if (side >= size + 32) {
      wrap.dataset.mode = 'side';
      wrap.style.setProperty('--axs', size + 'px');
      wrap.style.left = W / 2 + contentW / 2 + Math.min(40, (side - size) / 2) + 'px';
      wrap.style.top = midY - size / 2 + 'px';
      wrap.hidden = false;
      return;
    }
    wrap.hidden = true;
  }

  function setOpacity(o) {
    wrap.style.setProperty('--o', o.toFixed(3)); // ebeveyn opaklığı multiply'i yalıtır; alt öğelere uygulanır
    const on = o > 0.02;
    if (on === visible) return;
    visible = on;
    if (!on) { clearTimeout(timer); v?.pause(); }
    else if (entered && v && v.paused) timer = setTimeout(wave, 600);
  }

  function showStill() {
    entered = true;
    wrap.classList.add('in', 'talk');
  }

  function cleanup() { clearTimeout(timer); clearTimeout(bubbleTimer); v?.pause(); }

  return { el: wrap, enter, place, setOpacity, showStill, cleanup };
}
