/**
 * Kullanıcının seçtiği karakter (kadın/erkek) — avatar ve program ekranlarında eşlik eder.
 * Görseller: Higgsfield 3D soft render (assets/ref/char-*.png).
 */
import { store } from '../app/store.js';
import charKadin from '../assets/img/char-kadin.webp';
import charErkek from '../assets/img/char-erkek.webp';
import axiGreen from '../assets/img/axi-green.webp';
import cover90 from '../assets/img/cover-90.webp';
import cover21 from '../assets/img/cover-21.webp';

export const IMG = { charKadin, charErkek, axiGreen, cover90, cover21 };

export function characterSrc(kind = store.ui.avatar) {
  return kind === 'erkek' ? charErkek : charKadin;
}

/** Yuvarlak avatar (yüz bölgesine kırpılmış). */
export function avatarEl(size = 46, kind = store.ui.avatar) {
  const w = document.createElement('div');
  w.className = 'avatar';
  w.style.width = w.style.height = size + 'px';
  const im = document.createElement('img');
  im.src = characterSrc(kind);
  im.alt = kind === 'erkek' ? 'Erkek karakter' : 'Kadın karakter';
  w.append(im);
  return w;
}
