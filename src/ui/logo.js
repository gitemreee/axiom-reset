/**
 * AXIOM logosu — pusula halkası: dört yön çentiği ve kuzeydoğuyu gösteren ibre.
 * "Kendi yönünü seç" fikrinin işareti; açılıştaki cam pusulayla aynı dil.
 * Tek renk (currentColor) + açık yeşil ibre yarısı; koyu zeminde de çalışır.
 */
export const LOGO_PATHS =
  '<circle cx="24" cy="24" r="19" fill="none" stroke="currentColor" stroke-width="3.2"/>' +
  '<path d="M24 3.6v5.2M24 39.2v5.2M3.6 24h5.2M39.2 24h5.2" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>' +
  '<path d="M33.2 14.8 26.1 26.1 21.9 21.9Z" fill="currentColor"/>' +
  '<path d="M14.8 33.2 21.9 21.9 26.1 26.1Z" fill="var(--logo-soft, #9ad6bd)"/>' +
  '<circle cx="24" cy="24" r="2.4" fill="#fff" stroke="currentColor" stroke-width="1.4"/>';

export function logoMark(size = 26, label = '') {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 48 48');
  s.setAttribute('width', size); s.setAttribute('height', size);
  s.classList.add('logo-mark');
  if (label) { s.setAttribute('role', 'img'); s.setAttribute('aria-label', label); }
  else s.setAttribute('aria-hidden', 'true');
  s.innerHTML = LOGO_PATHS;
  return s;
}

/** İşaret + AXIOM yazısı. */
export function logoLockup(size = 26) {
  const w = document.createElement('span');
  w.className = 'logo-lockup';
  const t = document.createElement('span');
  t.className = 'logo-word';
  t.textContent = 'AXIOM';
  w.append(logoMark(size), t);
  return w;
}
