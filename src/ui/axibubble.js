/**
 * AXI balonu — her ana ekranda süzülen simge; tıklayınca sohbet sayfası açılır.
 * Sohbet YEREL senaryoludur ve bunu başlıkta söyler. Kriz ifadesinde koçluk
 * yerine uzman yönlendirmesi gösterilir (crisisMatch).
 */
import { el, btn, toast } from './dom.js';
import { store } from '../app/store.js';
import { localDay, axDay, phaseFor } from '../logic/journey.js';
import { crisisMatch } from '../logic/crisis.js';
import { MENTOR_TOPICS, RETURN_COPY, DISCLAIMERS } from '../content/strings.js';
import axiPortrait from '../assets/img/axi-green.webp';

let sheetOpen = false;

export function mountAxiBubble(scene) {
  const fab = btn('axi-fab', '', openSheet, { 'aria-label': 'AXI ile konuş' });
  const im = document.createElement('img');
  im.src = axiPortrait; im.alt = '';
  fab.append(im);
  scene.append(fab);
}

function planLite() {
  const a = store.state.axiom;
  if (!a.assessment) return null;
  const day = a.start ? axDay(a.start, localDay()) : 0;
  const L = a.assessment.L || 21;
  const ph = a.start ? phaseFor(Math.min(day, 91), L) : 'sifir';
  const phName = { sifir: 'Sıfır noktası', bosalt: 'Boşalt', kodla: 'Kodla', sabitle: 'Sabitle', tamam: 'Tamamlandı' }[ph];
  return { day, phName, mini: a.assessment.plan ? null : null };
}

export function openAxiSheet() { openSheet(); }

function openSheet() {
  if (sheetOpen) return;
  sheetOpen = true;
  const dlg = el('dialog', 'axi-sheet');

  /* başlık */
  const head = el('div', 'axi-sheet-head');
  const im = document.createElement('img');
  im.src = axiPortrait; im.alt = '';
  const tw = el('div');
  const title = el('strong', '', 'AXI');
  title.id = 'axiSheetTitle';
  const subtitle = el('span', 'small', 'Yaşam koçu rehberin · yerel senaryolu, yazdıkların cihazında kalır');
  subtitle.id = 'axiSheetDesc';
  tw.append(title, subtitle);
  dlg.setAttribute('aria-labelledby', 'axiSheetTitle');
  dlg.setAttribute('aria-describedby', 'axiSheetDesc');
  const close = btn('btn quiet', 'Kapat', () => dlg.close());
  close.style.marginLeft = 'auto';
  head.append(im, tw, close);

  const body = el('div', 'axi-sheet-body');
  // Ekran okuyucular gecikmeli gelen AXI yanıtlarını duysun (kriz yönlendirmesi dahil)
  body.setAttribute('role', 'log');
  body.setAttribute('aria-live', 'polite');
  const foot = el('div', 'axi-sheet-foot');
  dlg.append(head, body, foot);

  // 'from-axi': genel .axi orb sınıfıyla çakışmayı önler (92px yükseklik hatası)
  const say = (text, who = 'from-axi') => {
    const b = el('div', 'chat-b ' + who, text);
    body.append(b);
    body.scrollTop = body.scrollHeight;
    return b;
  };

  /* bağlama göre açılış */
  const s = store.state;
  const name = s.axiom.name ? s.axiom.name + ', ' : '';
  const away = store.daysAway();
  const log = s.axiom.logs[localDay()] || {};
  const p = planLite();
  if (away >= 2) say(name + RETURN_COPY.fewDays(away));
  else if (log.core && log.evening) say(name + 'bugünün tamam. Yaptın; bu sayılır. 🌱');
  else if (p) say(`${name}${p.phName}${p.day ? ` · Gün ${Math.min(p.day, 90)}` : ''}. Bugün küçük olan yeter — ne üzerine konuşalım?`);
  else say(name + 'merhaba! Henüz 90 günlük planın yok. İstersen önce kısa tanışma + 31 soruyla planını çıkaralım.');

  /* hızlı konular */
  function renderChips() {
    foot.replaceChildren();
    for (const t of MENTOR_TOPICS) {
      foot.append(btn('chip-btn', t.label, () => {
        say(t.label, 'me');
        setTimeout(() => {
          say(t.reply);
          setTimeout(() => {
            const sg = say('Küçük adım önerim: ' + t.suggest);
            const add = btn('chip-btn', 'Kartıma ekle', () => {
              store.update((st) => {
                const lines = (st.fields.daily || '').split('\n').filter(Boolean);
                if (lines.includes(t.suggest)) { toast('Bu adım zaten kartında.'); return; }
                if (lines.length >= 3) { toast('Kartında 3 görev var — önce birini bırak.'); return; }
                lines.push(t.suggest);
                st.fields.daily = lines.join('\n');
                toast('Eklendi — senin seçiminle.');
              }, 'fields');
            });
            add.style.marginTop = '8px';
            sg.append(document.createElement('br'), add);
          }, 450);
        }, 350);
      }));
    }
    if (!s.axiom.assessment) {
      foot.append(btn('chip-btn', '90 günlük planımı oluştur', () => { dlg.close(); location.hash = '/kesif'; }));
    }
    /* serbest yazı — dürüst: senaryolu yanıt */
    const inp = el('input');
    inp.type = 'text'; inp.placeholder = 'Kendi cümlenle yaz…'; inp.maxLength = 300;
    inp.setAttribute('aria-label', "AXI'ye mesaj yaz");
    inp.style.cssText = 'flex:1;min-width:140px;border:1px solid #8a9690;border-radius:99px;padding:11px 14px;font-size:14px;background:var(--surface)';
    const send = btn('chip-btn', 'Gönder', () => {
      const v = inp.value.trim();
      if (!v) return;
      inp.value = '';
      say(v, 'me');
      setTimeout(() => {
        if (crisisMatch(v)) {
          const c = say(DISCLAIMERS.crisis);
          c.setAttribute('role', 'alert');
          return;
        }
        say('Bunu duydum. Sana hazır cevap uydurmayacağım — ben şimdilik senaryolu bir rehberim. Ama şunu sorabilirim: bunun 2 dakikalık, bugün yapılabilir hali ne olurdu? İstersen yukarıdaki konulardan da seçebilirsin.');
      }, 400);
    });
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') send.click(); });
    foot.append(inp, send);
  }
  renderChips();

  document.body.append(dlg);
  dlg.showModal();
  dlg.addEventListener('close', () => { sheetOpen = false; dlg.remove(); });
}
