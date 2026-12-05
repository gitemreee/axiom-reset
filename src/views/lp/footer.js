/**
 * Açılış altbilgisi: AXIOM hakkında, KVKK aydınlatma metni, veri saklama,
 * kullanım koşulları ve telif. Metinler uygulamanın GERÇEK davranışını anlatır
 * (hesap yok, sunucu yok, veriler cihazda). Yayın öncesi hukuki inceleme gerekir.
 */
import { el } from '../../ui/dom.js';
import { logoLockup } from '../../ui/logo.js';

const BLOCKS = [
  ['KVKK Aydınlatma Metni', [
    '6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında seni bilgilendirmek isteriz.',
    'AXIOM’u kullanırken girdiğin bilgiler (adın, seçtiğin karakter, değerlendirme yanıtların, günlük notların ve işaretlerin) yalnızca kendi cihazında, tarayıcının yerel depolama alanında tutulur. Bu bilgiler bize ya da herhangi bir üçüncü kişiye gönderilmez; bir hesap veya sunucu kaydı oluşturulmaz.',
    'Değerlendirme yanıtların uyku, ruh hâli ve stres gibi sağlığa yakın konulara değinebilir. Bu yanıtlar da yalnızca cihazında kalır ve yalnızca sana özel planını hazırlamak amacıyla, cihazının içinde işlenir.',
    'KVKK’nın 11. maddesi uyarınca kişisel verilerinin işlenip işlenmediğini öğrenme, düzeltilmesini veya silinmesini isteme gibi hakların vardır. Veriler cihazında tutulduğu için bu hakları doğrudan uygulamanın "Profil → Verilerim" ekranından kullanabilirsin: verilerini dışa aktarabilir ya da tamamen silebilirsin.',
    'Veri sorumlusu ve iletişim bilgileri, uygulama yayına alınmadan önce bu metne eklenecektir.'
  ]],
  ['Verilerin nasıl saklanır?', [
    'Tüm kayıtların tarayıcının yerel depolama alanında (localStorage) durur. Aynı cihazda ve aynı tarayıcıda kaldığın sürece kaybolmaz.',
    'Tarayıcı verilerini temizlersen ya da başka bir cihaza geçersen kayıtların oraya gelmez. Bunun için "Verilerim" bölümünden yedek dosyası indirebilir, istediğin zaman geri yükleyebilirsin.',
    'Uygulama çerez veya reklam takibi kullanmaz. Sayfa, yazı tiplerini Google Fonts’tan yükler ve Netlify üzerinden sunulur; bu hizmet sağlayıcılar, teknik olarak bağlantı kurulduğu için IP adresin gibi standart bağlantı bilgilerini görebilir.'
  ]],
  ['Kullanım koşulları ve sorumluluk', [
    'AXIOM kişisel düzen ve alışkanlık pratiği için hazırlanmış bir araçtır. Tıbbi, psikolojik ya da terapötik bir hizmet değildir ve bunların yerini tutmaz.',
    'Yaşam kodu değerlendirmesi klinik olarak doğrulanmış bir ölçek değildir; bir öz değerlendirme ve başlangıç fotoğrafıdır. Programlar bir yol haritası sunar, belirli bir sonucu garanti etmez.',
    'Kendini uzun süredir iyi hissetmiyorsan bir uzmana danış; Türkiye’de 182 üzerinden randevu alabilirsin. Acil bir durumda 112’yi ara.'
  ]]
];

export function buildFooter() {
  const f = el('footer', 'lp-foot');
  const top = el('div', 'lp-foot-top');
  const brand = el('div', 'lp-foot-brand');
  brand.append(logoLockup(28),
    el('p', '', 'Önce alan aç. Kendi yönünü seç. Küçük bir adımla yeniden başla. AXIOM, RESET Kanunu’na dayanan 90 ve 21 günlük kişisel değişim programlarıdır.'));
  top.append(brand);

  const legal = el('div', 'lp-foot-legal');
  for (const [title, paras] of BLOCKS) {
    const d = el('details', 'lp-foot-d');
    d.append(el('summary', '', title));
    for (const p of paras) d.append(el('p', '', p));
    legal.append(d);
  }

  const links = el('nav', 'lp-foot-links');
  const lp = el('a', '', 'Gizlilik Politikası'); lp.href = '#/gizlilik';
  const lt = el('a', '', 'Kullanım Koşulları'); lt.href = '#/kosullar';
  links.append(lp, lt);

  const bottom = el('div', 'lp-foot-bottom');
  bottom.append(
    el('span', '', '© ' + new Date().getFullYear() + ' AXIOM. Tüm hakları saklıdır.'),
    el('span', 'lp-foot-draft', 'Hukuki metinler taslaktır; yayın öncesi gözden geçirilecektir.'));
  f.append(top, legal, links, bottom);
  return f;
}
