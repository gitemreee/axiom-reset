/**
 * Açılıştaki uzun okuma bölümleri: AXIOM hakkında, RESET Kanunu ve
 * "Hayatını değiştirsen nasıl olur?" makalesi (kaynaklı bilimsel bulgular).
 * Dürüst çerçeve: RESET bir bilimsel yasa değil, bulgulardan esinlenen bir çalışma çerçevesidir.
 */
import { el } from '../../ui/dom.js';

function sec(eyebrow, title, cls = '') {
  const s = el('section', 'lp-sec lp-reveal lp-long ' + cls);
  s.append(el('div', 'eyebrow', eyebrow));
  if (title) s.append(el('h2', 'lp-h2', title));
  return s;
}
const P = (t) => el('p', 'lp-body', t);
const H3 = (t) => el('h3', 'lp-h3', t);

/* ---------------- AXIOM hakkında ---------------- */
export function buildAbout() {
  const s = sec('AXIOM HAKKINDA', 'Tek bir doğrudan yola çıkan bir yöntem.', 'lp-what');
  s.append(
    P('Aksiyom, kanıt gerektirmeyen başlangıç doğrusu demektir. Matematikte her şey birkaç aksiyomun üzerine kurulur; onları tartışmazsın, onlardan yola çıkarsın. AXIOM da kişisel değişimi tek bir başlangıç doğrusunun üzerine kurar:'),
    el('div', 'lp-formula', 'ALAN = KAPASİTE − YÜK'),
    P('Kapasite; enerjin, zamanın ve dikkatindir. Yük ise bu kapasiteyi senden habersiz tüketen her şeydir: bitmeyen bildirimler, ertelenmiş işler, başkalarının ölçüleri, yarım kalan planlar. Geriye kalan alan, yeni bir şeyin yerleşebileceği tek yerdir.'),
    P('Çoğu değişim girişimi tersten başlar: zaten dolu olan bir güne yeni hedefler eklenir. Birkaç gün irade yeter, sonra gün kendi düzenine geri döner ve kişi bunu kendi eksikliği sanar. AXIOM’un iddiası daha sadedir: değişemiyorsan tembel olduğun için değil, günün dolu olduğu için değişemiyorsun.'),
    H3('AXIOM ne yapar?'),
    P('Önce otuz bir soruyla bugünkü hâlinin fotoğrafını çeker ve günündeki yükü altı boyutta önüne serer. Sonra bu fotoğrafa göre sana özel, tarihli bir eylem planı çıkarır. Her gün tek bir küçük adım, kısa bir akşam gözlemi ve gerektiğinde yanında AXI. Doksanıncı günde aynı soruları yeniden yanıtlar ve farkı kendi gözünle görürsün.'),
    H3('AXIOM ne değildir?'),
    P('Bir terapi, tanı ya da tedavi aracı değildir. Bir günde dönüşüm vaat etmez ve kimseyi başkasıyla yarıştırmaz. Senin ölçün, yalnızca dünkü hâlindir.'),
    el('p', 'small muted', 'ALAN = KAPASİTE − YÜK bir düşünme metaforudur; bilimsel bir ölçüm formülü değildir.'));
  return s;
}

/* ---------------- RESET Kanunu ---------------- */
const RESET = [
  ['R', 'Röntgen', 'Önce fotoğraf çekilir. Otuz bir soruluk değerlendirme, günündeki yükü ve alışkanlıklarını altı boyutta önüne serer. Neyi değiştireceğini bilmeden değiştiremezsin; bu yüzden ilk adım her zaman görmektir.'],
  ['E', 'Eksilt', 'Yeni bir şey eklemeden önce yük azaltılır. Her gün hayatından tek bir fazlalığı bırakırsın: bir bildirim, bir gereksiz söz, bir dağınık köşe. Küçük bir boşluk, büyük bir karardan daha çok iş görür.'],
  ['S', 'Seç', 'Başkalarının ölçüsü bir kenara konur. Kendine ait, tek cümlelik bir yön seçersin. Aynı anda beş hedef değil, tek bir yön: odak dağılmadığında ilerleme görünür hâle gelir.'],
  ['E', 'Eşle', 'Yeni alışkanlığın, günündeki sabit bir âna bağlanır: "Sabah kahvemi koyduğumda iki sayfa okurum." Böylece iradene değil, zaten var olan düzenine yaslanırsın.'],
  ['T', 'Tekrarla', 'Seçtiğin adımı küçük hâliyle her gün tekrar edersin. Bir günü kaçırmak hiçbir şeyi sıfırlamaz; çizgi kaldığı yerden devam eder. Doksanıncı günde yeniden ölçer, farkı kendin görürsün.']
];
const PHASES = [
  ['Alan aç', '1–21. gün', 'Yeni hiçbir şey eklemezsin. Her gün tek bir yükü bırakır, kendine yer açarsın.'],
  ['Yeni rutin', '22–63. gün', 'Açılan alana tek bir alışkanlık yerleştirir, onu günündeki sabit bir âna bağlarsın.'],
  ['Sürdür', '64–90. gün', 'Alışkanlığı zor haftalarda da sürdürür, doksanıncı günde başladığın noktayı yeniden ölçersin.']
];

export function buildReset() {
  const s = sec('RESET KANUNU', 'Yeni bir alışkanlık, ancak ona yer açıldığında kök salar.');
  s.append(
    P('RESET Kanunu, AXIOM aksiyomunu günlük hayata çeviren çalışma çerçevesidir. Tek bir cümleye dayanır: önce yer aç, sonra kur. Adını, sırayla attığın beş adımın baş harflerinden alır.'));
  const letters = el('article', 'card lp-letters');
  for (const [letter, name, desc] of RESET) {
    const row = el('div', 'lp-letter');
    const tx = el('div');
    tx.append(el('strong', '', name), el('p', '', desc));
    row.append(el('b', '', letter), tx);
    letters.append(row);
  }
  s.append(letters,
    H3('Doksan gün, üç evre'),
    P('Beş adım, doksan günlük bir yolculuğun içinde üç evreye yayılır. Her evrenin tek bir işi vardır; bir sonrakine, öncekinin açtığı alanın üzerine geçilir.'));
  const ph = el('div', 'lp-phases');
  PHASES.forEach(([name, days, text], i) => {
    const c = el('article', 'lp-phasecard');
    c.append(el('span', 'lp-phasenum mono', String(i + 1).padStart(2, '0') + ' · ' + days), el('strong', '', name), el('p', '', text));
    ph.append(c);
  });
  s.append(ph,
    P('Evre süreleri bir çalışma tasarımıdır; değişimin son tarihi değildir. Değerlendirme sonucuna göre ilk evre kimi için 14, kimi için 28 güne kadar uzayabilir. Araştırmalar da bir alışkanlığın oturma süresinin kişiden kişiye çok farklı olduğunu gösteriyor; aşağıdaki makalede bunu kaynaklarıyla anlattık.'),
    el('p', 'small muted', 'RESET Kanunu bilimsel bir yasa değildir; alışkanlık ve davranış değişimi araştırmalarından esinlenen, yapılandırılmış bir düşünme ve uygulama çerçevesidir.'));
  return s;
}

/* ---------------- Makale: Hayatını değiştirsen nasıl olur? ---------------- */
const FINDINGS = [
  {
    stat: '%43',
    title: 'Günün neredeyse yarısı otomatik pilotta geçer.',
    text: 'Katılımcıların gün içindeki davranışlarını kaydettiği bir çalışmada, yapılanların yaklaşık %43’ünün neredeyse her gün aynı ortamda, üzerine düşünülmeden tekrarlandığı görüldü. Hayatını değiştirmek büyük ölçüde bu tekrarları değiştirmek demektir.',
    ref: 1
  },
  {
    stat: '66 gün',
    title: 'Bir alışkanlık ortalama iki ayda oturur — ama herkeste değil.',
    text: 'Gönüllülerin her gün yeni bir davranışı tekrarladığı bir araştırmada davranışın otomatikleşmesi ortanca 66 gün sürdü; kişiden kişiye 18 ile 254 gün arasında değişti. Aynı çalışmada tek bir günü kaçırmanın süreci anlamlı biçimde bozmadığı da görüldü.',
    ref: 2
  },
  {
    stat: '94 çalışma',
    title: '"Ne zaman, nerede?" diye planlamak işe yarar.',
    text: '"X olduğunda Y’yi yapacağım" biçimindeki planların (uygulama niyetleri) etkisini inceleyen 94 çalışmalık bir meta-analizde, bu planların hedefe ulaşmayı orta-büyük düzeyde artırdığı bulundu. RESET’in "Eşle" adımı bu fikre dayanır.',
    ref: 3
  },
  {
    stat: '138 çalışma',
    title: 'İlerlemeni izlemek, ilerlemeni artırır.',
    text: '138 çalışmayı birleştiren bir meta-analiz, hedefe doğru ilerlemeyi düzenli izlemenin hedefe ulaşma olasılığını artırdığını gösterdi; ilerleme yazılı olarak kaydedildiğinde etki daha güçlüydü. Akşam gözlemi ve gün çizgisi bu yüzden var.',
    ref: 4
  },
  {
    stat: '97 derleme',
    title: 'Hareket, ruh hâline de iyi gelir.',
    text: '97 sistematik derlemeyi bir araya getiren bir şemsiye çalışmada, düzenli fiziksel aktivitenin depresyon, kaygı ve psikolojik sıkıntı belirtilerini orta düzeyde azalttığı bulundu. Küçük bir yürüyüş bile hesaba girer.',
    ref: 5
  },
  {
    stat: 'Bağlam',
    title: 'Ortamı değiştirmek, iradeyi zorlamaktan kolaydır.',
    text: 'Alışkanlık araştırmalarının ortak bulgusu şudur: alışkanlıklar ortamdaki ipuçlarıyla tetiklenir. İpucunu değiştirmek ya da sürtünmeyi artırmak, aynı ortamda iradeyle direnmekten daha etkilidir. "Eksilt" adımı tam olarak bunu yapar.',
    ref: 6
  },
  {
    stat: 'Küçük zaferler',
    title: 'İlerleme hissi motivasyonu besler.',
    text: 'Çalışanların tuttuğu binlerce günlük kaydın incelendiği bir araştırmada, iyi geçen günlerin en sık ortak noktası anlamlı bir işte küçük de olsa ilerleme kaydetmekti. Her gün tek küçük adım, bu hissi düzenli hâle getirir.',
    ref: 7
  }
];

const REFS = [
  ['Wood, W., Quinn, J. M. ve Kashy, D. A. (2002). Habits in everyday life: Thought, emotion, and action. Journal of Personality and Social Psychology, 83(6), 1281–1297.', 'https://doi.org/10.1037/0022-3514.83.6.1281'],
  ['Lally, P., van Jaarsveld, C. H. M., Potts, H. W. W. ve Wardle, J. (2010). How are habits formed: Modelling habit formation in the real world. European Journal of Social Psychology, 40(6), 998–1009.', 'https://doi.org/10.1002/ejsp.674'],
  ['Gollwitzer, P. M. ve Sheeran, P. (2006). Implementation intentions and goal achievement: A meta-analysis of effects and processes. Advances in Experimental Social Psychology, 38, 69–119.', 'https://doi.org/10.1016/S0065-2601(06)38002-1'],
  ['Harkin, B. ve ark. (2016). Does monitoring goal progress promote goal attainment? A meta-analysis of the experimental evidence. Psychological Bulletin, 142(2), 198–229.', 'https://doi.org/10.1037/bul0000025'],
  ['Singh, B. ve ark. (2023). Effectiveness of physical activity interventions for improving depression, anxiety and distress: an overview of systematic reviews. British Journal of Sports Medicine, 57(18), 1203–1209.', 'https://doi.org/10.1136/bjsports-2022-106195'],
  ['Wood, W. ve Rünger, D. (2016). Psychology of habit. Annual Review of Psychology, 67, 289–314.', 'https://doi.org/10.1146/annurev-psych-122414-033417'],
  ['Amabile, T. M. ve Kramer, S. J. (2011). The Progress Principle: Using Small Wins to Ignite Joy, Engagement, and Creativity at Work. Harvard Business Review Press.', '']
];

export function buildScience() {
  const s = sec('MAKALE', 'Hayatını değiştirsen nasıl olur?', 'lp-article');
  s.append(
    el('p', 'lp-lead', 'Bir sabah uyandığını düşün: telefon başucunda değil, gün sana değil sen güne karar veriyorsun. Akşam olduğunda "bugün ne yaptım ki?" diye sormuyorsun; çünkü küçük de olsa ne yaptığını biliyorsun.'),
    P('Bu bir motivasyon cümlesi değil, bir düzen tarifi. Değişimin büyük bir kararla değil, sıradan günlerde tekrarlanan küçük davranışlarla gerçekleştiğini gösteren güçlü bir araştırma birikimi var. Aşağıda AXIOM’un dayandığı temel bulguları, kaynaklarıyla birlikte topladık.'));

  const grid = el('div', 'lp-findings');
  for (const f of FINDINGS) {
    const c = el('article', 'lp-finding');
    const sup = el('sup', 'lp-refmark', '[' + f.ref + ']');
    const h = el('h3', '', f.title);
    h.append(' ', sup);
    c.append(el('div', 'lp-stat mono', f.stat), h, el('p', '', f.text));
    grid.append(c);
  }
  s.append(grid,
    H3('Peki senin için ne değişir?'),
    P('Bu bulguların ortak mesajı şu: değişim için daha güçlü bir irade beklemek zorunda değilsin. Gününde yer açarsan, yeni davranışı sabit bir âna bağlarsan, onu küçük tutup her gün tekrar edersen ve ilerlemeni görünür kılarsan, olasılıklar senin lehine döner.'),
    P('Bir günü kaçırdığında her şey bitmez; araştırmalar bunun süreci bozmadığını gösteriyor. Doksan gün sonra yeniden ölçtüğünde gördüğün fark, bir başkasının vaadi değil, kendi verindir.'),
    el('aside', 'lp-honest', 'Dürüst not: Bu çalışmalar grupların ortalamalarını anlatır; tek bir kişi için sonuç garanti etmez. AXIOM bir sağlık hizmeti değildir. Kendini uzun süredir iyi hissetmiyorsan bir uzmana danışmanı öneririz; acil bir durumda 112’yi ara.'));

  const refs = el('details', 'lp-refs');
  refs.append(el('summary', '', 'Kaynaklar (' + REFS.length + ')'));
  const ol = el('ol');
  for (const [txt, url] of REFS) {
    const li = el('li', '', txt + ' ');
    if (url) {
      const a = el('a', '', url.replace('https://', ''));
      a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
      li.append(a);
    }
    ol.append(li);
  }
  refs.append(ol);
  s.append(refs);
  return s;
}
