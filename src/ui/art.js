/**
 * Marka görselleri (Higgsfield, soyut — docs/HIGGSFIELD-PROMPTLARI.md).
 * Görsel, kapsayıcının arkasına ::before katmanı olarak konur; ::after metin için koyulaştırır.
 * Sembolik görsellerdir; içerik taşımaz, bu yüzden ekran okuyucudan gizlidir (CSS arka planı).
 */
import splash from '../assets/hf/splash.webp';
import paywall from '../assets/hf/paywall-hero.webp';
import onb1 from '../assets/hf/onb-1-daginik.webp';
import onb2 from '../assets/hf/onb-2-netlesme.webp';
import onb3 from '../assets/hf/onb-3-yapi.webp';
import onb4 from '../assets/hf/onb-4-varis.webp';

import splashV from '../assets/hf/splash.mp4';
import paywallV from '../assets/hf/paywall-hero.mp4';
import onb1V from '../assets/hf/onb-1-daginik.mp4';
import onb2V from '../assets/hf/onb-2-netlesme.mp4';
import onb3V from '../assets/hf/onb-3-yapi.mp4';
import onb4V from '../assets/hf/onb-4-varis.mp4';

export const ART = { splash, paywall, onb1, onb2, onb3, onb4 };
/** Aynı görselden üretilmiş dikişsiz döngüler (ilk = son kare). */
export const LOOP = { splash: splashV, paywall: paywallV, onb1: onb1V, onb2: onb2V, onb3: onb3V, onb4: onb4V };

export function withArt(node, url, pos = 'center', video = '') {
  node.classList.add('ax-art');
  node.style.setProperty('--art', `url("${url}")`);
  node.style.setProperty('--art-pos', pos);
  if (video && motionAllowed()) node.prepend(artVideo(video, pos));
  return node;
}

/** Hareket kapalıysa ya da veri tasarrufu açıksa video yüklenmez; durağan görsel kalır. */
function motionAllowed() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (document.body.dataset.noFx) return false;
  return !navigator.connection?.saveData;
}

/** Sessiz, döngülü arka plan videosu. Oynamaya başlayınca görselin üstüne yumuşakça gelir. */
function artVideo(src, pos) {
  const v = document.createElement('video');
  v.className = 'ax-art-video';
  v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
  v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
  v.setAttribute('aria-hidden', 'true');
  v.preload = 'auto';
  v.style.objectPosition = pos;
  v.addEventListener('playing', () => v.classList.add('on'), { once: true });
  v.addEventListener('error', () => v.remove(), { once: true });
  v.src = src;
  v.play?.().catch(() => { /* autoplay engellenirse görsel kalır */ });
  return v;
}
