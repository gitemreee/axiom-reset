/**
 * Marka açılışı (splash) — 2.2 sn, oturum başına bir kez.
 * Koyu orman zemin → nöral düğümler yanar → AXIOM harfleri belirir → zemin açılır.
 * Dokununca geçer. Reduced-motion / no-fx ve açılış sayfasında gösterilmez.
 */
import { neural } from './visuals.js';

const KEY = 'axiom.splash.seen';

export function shouldShowSplash({ onboarded, reduced, seen }) {
  return !!onboarded && !reduced && !seen;
}

export function showSplash({ onboarded }) {
  let seen = false;
  try { seen = sessionStorage.getItem(KEY) === '1'; } catch { /* sessiz */ }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || !!document.body.dataset.noFx;
  if (!shouldShowSplash({ onboarded, reduced, seen })) return;
  try { sessionStorage.setItem(KEY, '1'); } catch { /* sessiz */ }

  const wrap = document.createElement('div');
  wrap.className = 'ax-splash';
  wrap.setAttribute('aria-hidden', 'true');
  const net = neural({ size: 132, label: '' });
  const word = document.createElement('div');
  word.className = 'ax-splash-word';
  [...'AXIOM'].forEach((ch, i) => {
    const s = document.createElement('span');
    s.textContent = ch;
    s.style.setProperty('--i', i);
    word.append(s);
  });
  const tag = document.createElement('p');
  tag.className = 'ax-splash-tag';
  tag.textContent = 'Zihnini, alışkanlıklarını ve yönünü yeniden kur.';
  wrap.append(net.el, word, tag);
  document.body.append(wrap);

  let done = false;
  const close = () => {
    if (done) return;
    done = true;
    wrap.classList.add('out');
    setTimeout(() => wrap.remove(), 520);
  };
  wrap.addEventListener('click', close);
  setTimeout(() => net.glow(), 900);
  setTimeout(close, 2300);
}
