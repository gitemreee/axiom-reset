/**
 * AXI — nefes alan ışık çekirdeği.
 * Durum makinesi: idle · greet · listen · space · point · breathe · celebrate ·
 * welcome-back · close  (docs/GORSEL-KIMLIK.md)
 * Hareket CSS'te; bu modül durumu ve konuşmayı yönetir.
 */
import { el } from './dom.js';

const VALID = ['idle', 'greet', 'listen', 'space', 'point', 'breathe', 'celebrate', 'welcome-back', 'close'];

export function createAxi({ size = 92 } = {}) {
  const wrap = el('div', 'axi-wrap');
  const orb = el('div', 'axi');
  orb.style.setProperty('--axi-size', size + 'px');
  orb.setAttribute('role', 'img');
  orb.setAttribute('aria-label', 'AXI, rehber karakter');
  orb.dataset.state = 'idle';

  const core = el('div', 'core');
  const shine = el('div', 'shine');
  const eyeL = el('div', 'eye l');
  const eyeR = el('div', 'eye r');
  core.append(shine, eyeL, eyeR);
  orb.append(core);
  wrap.append(orb);

  let revertTimer = null;
  const api = {
    root: wrap,
    orb,
    /** Duruma geç; geçici durumlar süre sonunda idle'a döner. */
    set(state, { revertMs = 0 } = {}) {
      if (!VALID.includes(state)) state = 'idle';
      clearTimeout(revertTimer);
      orb.dataset.state = state;
      if (revertMs > 0) {
        revertTimer = setTimeout(() => { orb.dataset.state = 'idle'; }, revertMs);
      }
      return api;
    },
    /** Nefes ritmini sahne ile eşle (saniye cinsinden tam döngü). */
    breathCycle(seconds) {
      orb.style.setProperty('--breath-cycle', seconds + 's');
      return api;
    }
  };
  return api;
}

/**
 * AXI konuşma balonu: metin harf harf değil, satır satır yumuşak girer.
 * reduced-motion'da anında görünür. Senaryolu olduğu etiketlenebilir.
 */
export function axiSpeech(text, { tag } = {}) {
  const box = el('div', 'axi-says');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    box.textContent = text;
  } else {
    box.textContent = '';
    const words = text.split(' ');
    let i = 0;
    const step = () => {
      if (i >= words.length) return;
      box.textContent = words.slice(0, ++i).join(' ');
      setTimeout(step, 34);
    };
    step();
  }
  if (tag) {
    const t = el('div', 'axi-tag', tag);
    const w = el('div');
    w.append(box, t);
    return w;
  }
  return box;
}
