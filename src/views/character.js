/** Karakter değiştirme (Profil > Karakterimi değiştir). */
import { el, btn, toast } from '../ui/dom.js';
import { makeScene, buildTopbar } from '../app/app.js';
import { store } from '../app/store.js';
import { characterSrc } from '../ui/character.js';

export function characterView({ app, navigate }) {
  const { scene, body } = makeScene({ nav: true, activePath: '/daha' });
  const { bar } = buildTopbar();
  scene.prepend(bar);
  app.append(scene);
  const stack = el('div', 'stack');
  body.append(stack);
  stack.append(el('h1', 'onb-title', 'Karakterini seç'),
    el('p', 'onb-sub', 'Programların boyunca seninle yürüyecek karakter.'));
  const grid = el('div', 'char-grid');
  for (const [kind, label] of [['kadin', 'Kadın'], ['erkek', 'Erkek']]) {
    const c = btn('char-card', '', () => {
      store.setUi({ avatar: kind });
      store.update((s) => { s.axiom.profil = { ...s.axiom.profil, cinsiyet: kind }; }, 'assess');
      toast('Karakterin güncellendi.');
      navigate('/bugun');
    }, { 'aria-pressed': String((store.ui.avatar || 'kadin') === kind) });
    const im = document.createElement('img'); im.src = characterSrc(kind); im.alt = label + ' karakter';
    c.append(im, el('strong', '', label));
    grid.append(c);
  }
  stack.append(grid);
  return null;
}
