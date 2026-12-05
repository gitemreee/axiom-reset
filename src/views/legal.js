/**
 * Hukuki sayfalar — Gizlilik Politikası (/gizlilik) ve Kullanım Koşulları (/kosullar).
 * Metinler uygulamanın GERÇEK davranışını anlatır: hesap yok, sunucu yok, veriler cihazda.
 * Köşeli parantezli alanlar yayın öncesi hukuk onayıyla doldurulur (docs/PLAY-STORE.md §5).
 */
import { el, btn } from '../ui/dom.js';
import { makeScene } from '../app/app.js';
import { logoLockup } from '../ui/logo.js';
import { store } from '../app/store.js';

const UPDATED = '5 Aralık 2026';

const PRIVACY = [
  ['Özet', [
    'AXIOM bir hesap oluşturmanı istemez ve bir sunucusu yoktur. Uygulamaya girdiğin her şey yalnızca kendi cihazında saklanır. Bu bilgileri biz göremeyiz, satmayız ve kimseyle paylaşmayız.'
  ]],
  ['Hangi bilgiler cihazında tutulur?', [
    'Adın ve seçtiğin karakter; değerlendirme yanıtların ve bunlardan hesaplanan sonuçlar; günlük notların, işaretlerin ve program ilerlemen; uygulama ayarların (örneğin hatırlatma saati, hareket azaltma tercihi).',
    'Değerlendirme yanıtların uyku, ruh hâli ve stres gibi sağlığa yakın konulara değinebilir. Bu yanıtlar da yalnızca cihazında kalır ve yalnızca sana özel planını cihazının içinde hazırlamak için kullanılır.'
  ]],
  ['Bu bilgiler nereye gönderilir?', [
    'Hiçbir yere. Uygulama içinde analiz, reklam veya izleme aracı kullanılmaz; çerez yoktur.',
    'AXI şu an rehber modunda çalışır: yanıtları cihazdaki hazır senaryolardan gelir, yazdıkların bir yapay zekâ servisine gönderilmez. Gelecekte gerçek bir yapay zekâ özelliği eklenirse, bu ancak açık iznin alınarak ve bu metin güncellenerek yapılır.'
  ]],
  ['Üçüncü taraf hizmetler', [
    'Web sürümü Netlify üzerinden sunulur; bağlantı kurulduğu için barındırma sağlayıcısı IP adresin gibi standart teknik bilgileri görebilir.',
    'Android sürümünde satın almalar Google Play üzerinden yapılır. Ödeme bilgilerin Google tarafından işlenir; bize iletilmez.',
    'Hatırlatma bildirimleri cihazının kendi bildirim sistemiyle, internet bağlantısı olmadan kurulur.'
  ]],
  ['Haklarınız (KVKK, 6698 sayılı Kanun)', [
    'Kişisel verilerinin işlenip işlenmediğini öğrenme, düzeltilmesini veya silinmesini isteme gibi hakların vardır. Veriler cihazında tutulduğu için bu hakları doğrudan uygulamadan kullanabilirsin: Profil → Verilerim ekranından verilerini dışa aktarabilir veya tamamen silebilirsin.',
    'Uygulamayı kaldırdığında ya da tarayıcı verilerini temizlediğinde, cihazındaki AXIOM verileri de silinir.'
  ]],
  ['Çocukların gizliliği', [
    'AXIOM 18 yaş ve üzeri kullanıcılar için tasarlanmıştır. Değerlendirme başlamadan önce yaş onayı istenir.'
  ]],
  ['Veri sorumlusu ve iletişim', [
    '[Veri sorumlusunun adı/unvanı ve iletişim e-postası yayın öncesi eklenecektir.]'
  ]]
];

const TERMS = [
  ['Hizmetin niteliği', [
    'AXIOM, kişisel düzen ve alışkanlık pratiği için hazırlanmış bir uygulamadır. Tıbbi, psikolojik ya da terapötik bir hizmet değildir ve bunların yerini tutmaz.',
    'Yaşam kodu değerlendirmesi klinik olarak doğrulanmış bir ölçek değildir; bir öz değerlendirme ve başlangıç fotoğrafıdır. Uygulama içindeki skorlar ve grafikler kişisel gelişim göstergeleridir, bilimsel ölçüm sonucu değildir.'
  ]],
  ['Sonuç garantisi yoktur', [
    'Programlar bir yol haritası sunar; belirli bir sağlık, gelir veya yaşam sonucunu garanti etmez. Nasıl uygulayacağına ve hangi kararları vereceğine sen karar verirsin.'
  ]],
  ['Sağlık ve güvenlik', [
    'Kendini uzun süredir iyi hissetmiyorsan bir uzmana danış; Türkiye’de 182 üzerinden randevu alabilirsin. Acil bir durumda 112’yi ara.'
  ]],
  ['AXIOM+', [
    'AXIOM+; 90 günlük planın tamamını, 21 günlük protokolün 4–21. günlerini, AXI konuşmalarını (rehber mod), ayrıntılı ilerleme raporlarını ve PDF plan belgesini açar. Tek satın alma iki programı birlikte kapsar.',
    'Abonelikler (aylık, yıllık) Google Play üzerinden faturalanır ve dönem sonunda otomatik yenilenir. İptal ve yönetim Google Play hesabından yapılır; iptal, mevcut dönemin sonunda geçerli olur.',
    'Yıllık plandaki ücretsiz deneme süresi bittiğinde, iptal edilmediyse yıllık ücret tahsil edilir.',
    'Ömür boyu erişim, satın alma anındaki iki programı ve bunların bakım güncellemelerini kapsar.',
    'İade talepleri Google Play iade politikasına tabidir.'
  ]],
  ['Fikrî haklar', [
    'AXIOM adı, logosu, metinleri, görselleri ve yazılımı [hak sahibi] adına korunmaktadır. Kişisel kullanım dışında çoğaltılamaz.'
  ]],
  ['Değişiklikler', [
    'Bu koşullar güncellenebilir. Önemli değişikliklerde uygulama içinde bilgilendirme yapılır.'
  ]]
];

function legalPage({ app, navigate }, title, lead, blocks) {
  const { scene, body } = makeScene({ nav: false, fab: false });
  app.append(scene);
  body.classList.add('legal');

  const top = el('header', 'legal-top');
  const back = btn('btn quiet', '← Geri', () => {
    if (history.length > 1) history.back();
    else navigate(store.ui.onboarded ? '/daha' : '/');
  });
  top.append(back, logoLockup(22));

  const art = el('article', 'legal-doc');
  art.append(el('div', 'eyebrow', 'AXIOM'), el('h1', '', title),
    el('p', 'legal-updated', 'Son güncelleme: ' + UPDATED), el('p', 'legal-lead', lead));
  for (const [h, paras] of blocks) {
    const sec = el('section');
    sec.append(el('h2', '', h));
    for (const p of paras) sec.append(el('p', '', p));
    art.append(sec);
  }
  art.append(el('p', 'legal-draft', 'Bu metin uygulamanın gerçek veri davranışını anlatır; yayın öncesi hukuki incelemeden geçirilecektir.'));

  const nav = el('nav', 'legal-links');
  const a1 = el('a', '', 'Gizlilik Politikası'); a1.href = '#/gizlilik';
  const a2 = el('a', '', 'Kullanım Koşulları'); a2.href = '#/kosullar';
  nav.append(a1, a2);

  body.append(top, art, nav);
  scrollTo(0, 0);
  return null;
}

export function privacyView(ctx) {
  return legalPage(ctx, 'Gizlilik Politikası',
    'Kısaca: verilerin senin cihazında kalır. Aşağıda neyin saklandığını ve haklarını açıkça anlatıyoruz.', PRIVACY);
}

export function termsView(ctx) {
  return legalPage(ctx, 'Kullanım Koşulları',
    'AXIOM’u kullanırken geçerli olan kurallar ve AXIOM+ aboneliğin koşulları.', TERMS);
}
