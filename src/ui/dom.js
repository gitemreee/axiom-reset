/** Küçük DOM yardımcıları. Tüm kullanıcı metni textContent ile girer (XSS yok). */

export function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined && text !== null) n.textContent = text;
  return n;
}

export function btn(cls, text, onClick, attrs = {}) {
  const b = el('button', cls, text);
  if (onClick) b.addEventListener('click', onClick);
  for (const [k, v] of Object.entries(attrs)) b.setAttribute(k, v);
  return b;
}

export function append(parent, ...children) {
  for (const c of children) if (c) parent.append(c);
  return parent;
}

let toastTimer = new Map();
export function toast(msg, ms = 3400) {
  const area = document.getElementById('toasts');
  if (!area) return;
  const t = el('div', 'toast', msg);
  area.append(t);
  while (area.children.length > 3) area.firstChild.remove();
  const h = setTimeout(() => { t.remove(); toastTimer.delete(t); }, ms);
  toastTimer.set(t, h);
}

/** SVG ikonu (inline path) — Font Awesome bağımlılığı yok. */
export function icon(name, size = 20) {
  const paths = {
    sun: 'M12 4V2m0 20v-2m8-8h2M2 12h2m13.6-5.6 1.4-1.4M5 19l1.4-1.4M18.6 17.6 20 19M5 5l1.4 1.4M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z',
    moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z',
    map: 'M9 20l-6-2V4l6 2m0 14 6-2m-6 2V6m6 12 6 2V6l-6-2m0 14V4M9 6l6-2',
    spark: 'M12 2v6m0 8v6M2 12h6m8 0h6M5 5l4 4m6 6 4 4m0-14-4 4M9 15l-4 4',
    wind: 'M3 8h10a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7a2.5 2.5 0 1 1-2.5 2.5',
    compass: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm4-14-2.5 6.5L7 17l2.5-6.5L16 8Z',
    layers: 'M12 2 2 7l10 5 10-5-10-5ZM2 17l10 5 10-5M2 12l10 5 10-5',
    heart: 'M12 21C7 16.5 3 13.2 3 9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 4.2-4 7.5-9 12Z',
    data: 'M12 8c4.4 0 8-1.3 8-3s-3.6-3-8-3-8 1.3-8 3 3.6 3 8 3Zm8 2c0 1.7-3.6 3-8 3s-8-1.3-8-3m16 5c0 1.7-3.6 3-8 3s-8-1.3-8-3M4 5v12m16-12v12',
    back: 'M15 18l-6-6 6-6',
    check: 'M20 6 9 17l-5-5',
    home: 'M3 11.5 12 4l9 7.5M5.5 9.5V20h5v-5.5h3V20h5V9.5',
    route: 'M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm12-10a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM6 15V9.5A3.5 3.5 0 0 1 9.5 6H16M18 9v5.5a3.5 3.5 0 0 1-3.5 3.5H8',
    chart: 'M4 20V10m6 10V4m6 16v-7m4 7H2',
    chat: 'M4 5h16v11H9l-5 4V5Zm4 5h.01M12 10h.01M16 10h.01',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8c1.2-3.5 4-5 7-5s5.8 1.5 7 5',
    arrow: 'M5 12h14m-5-5 5 5-5 5',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v4.5l3 2',
    lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3'
  };
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('width', size); s.setAttribute('height', size);
  s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor');
  s.setAttribute('stroke-width', '1.8'); s.setAttribute('stroke-linecap', 'round');
  s.setAttribute('stroke-linejoin', 'round'); s.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', paths[name] || paths.spark);
  s.append(p);
  return s;
}

/** Odaktaki inputu ezmeden değer güncelle (FIX #5 — sekmeler arası yazı kaybı). */
export function setInputValue(input, value) {
  if (document.activeElement === input) return;
  if (input.value !== value) input.value = value;
}

export function charCount(input, metaEl, max) {
  const update = () => {
    const n = input.value.length;
    metaEl.textContent = n ? `${n} / ${max}` : '';
  };
  input.addEventListener('input', update);
  update();
}
