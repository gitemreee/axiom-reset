/**
 * AXI dili ve onboarding içerikleri.
 * Kurallar (docs/research/davranis-bilimi.md): sor, buyurma · kullanıcının sözü ·
 * küçük olan standart · süreç anlat, sonuç vadetme · kaçamak veridir ·
 * klinik dil yok · sabit tip etiketi yok · tamamlamayı kutla.
 * AXI yerel senaryolarla çalışır; bu her diyalog yüzeyinde belirtilir.
 */

export const AXI_TAG = 'AXI yerel senaryolarla çalışır; yazdıkların hiçbir yere gönderilmez.';

export const WELCOME = {
  greet: 'Selam, ben AXI. Burası sana yeni görevler yükleyen bir yer değil — hayatında yeniden alan açman için bir çalışma alanı.',
  notExam: 'Bu bir sınav değil. Geri dönebilir, ara verebilir, kaldığın yerden devam edebilirsin.',
  ask: 'Şu anda neye ihtiyacın var?'
};

/** İlk anlamlı seçim — her seçenek görünür bir şeyi değiştirir. */
export const NEEDS = [
  {
    key: 'yuk', title: 'Üzerimdeki yükü azaltmak', small: 'Her şey çok fazla; önce nefes payı lazım.',
    glyph: 'layers', scene: 'breath', sceneAfter: 'breath',
    axi: 'O zaman bugün hiçbir şey eklemiyoruz. Tek bir yükü biraz azaltmayı deneyeceğiz.',
    action: { title: 'Bir yükü 2 dakikalığına kapat', desc: 'Telefon bildirimlerini kapat, masandaki tek bir şeyi kaldır veya bir sekmeyi kapat. Küçük ve geri alınabilir olsun.' }
  },
  {
    key: 'yon', title: 'Bir yön bulmak', small: 'Çok şey istiyorum ama hangisi benim, bilmiyorum.',
    glyph: 'compass', scene: 'breath', sceneAfter: 'line',
    axi: 'Yön, büyük bir karar değil; bir sonraki küçük seçim. Tek bir hattı birlikte belirginleştirelim.',
    action: { title: 'Tek cümlelik yön taslağı', desc: 'Şu cümleyi tamamla: "90 gün sonra tek bir şey değişmiş olsa, şu olsun: …" Mükemmel olması gerekmiyor.' }
  },
  {
    key: 'baslangic', title: 'Yeniden başlamak', small: 'Daha önce denedim, koptu. Dönmek istiyorum.',
    glyph: 'spark', scene: 'path', sceneAfter: 'path',
    axi: 'Önceki emeğin silinmedi. Yol kırılmadı — kısa bir boşluk var, o kadar. Bugün nereden dönmek istersin?',
    action: { title: 'İki dakikalık dönüş', desc: 'Bıraktığın şeyin en küçük parçasını seç ve sadece 2 dakika yap. Fazlası hediye.' }
  },
  {
    key: 'nefes', title: 'Sadece nefes almak', small: 'Şu an karar bile yorucu.',
    glyph: 'wind', scene: 'breath', sceneAfter: 'breath',
    axi: 'Karar yok, plan yok. Bir dakika boyunca sadece nefese eşlik edeceğim.',
    action: { title: 'Bir dakikalık nefes', desc: 'Ekrandaki halkayla birlikte nefes al. Ritim zorlayıcı gelirse kendi doğal nefesine dön — o da sayılır.' }
  }
];

export const AFTER_ACTION = {
  done: 'Yaptın. Bu sayılır.',
  framing: 'Bugünün tamam. Küçük olan standarttır; fazlası hediye.',
  next: 'Yarın buradan devam edebilirsin. İstersen şimdi iki yol var:'
};

export const PATHS = {
  protocol: { title: 'Kendini 21 Günde Değiştir', desc: 'Günde 10–15 dakika: bir soru, küçük bir eylem, kısa bir akşam gözlemi. 21 gün bir çalışma çerçevesi — bir garanti değil.' },
  assess: { title: 'Yaşam kodunu derin keşfet', desc: '31 soru, ~6 dakika. Günündeki yükü ve alışkanlıklarını altı boyutta gör. Tanı değil; başlangıç fotoğrafı.' }
};

export const RETURN_COPY = {
  oneDay: 'Dün olmadı. Önceki emeğin silinmedi — bugün nereden dönmek istersin?',
  fewDays: (n) => `${n} gündür yoktun. Araştırmaya göre bu, süreci bozmaz. Bugün 2 dakikalık sürüm yeter.`,
  long: 'Bir süredir buradasın yoktun. İstersen yeni bir sayfa açalım — eski emeğin kaydında duruyor.',
  curious: 'Seni ne uzaklaştırdı? Tek engel, tek B planı yeter.'
};

export const DISCLAIMERS = {
  general: 'AXIOM kişisel düzen ve alışkanlık pratiği için bir araçtır. Tıbbi, psikolojik ya da terapi hizmeti değildir ve bunların yerini tutmaz. Uyku, ruh hâli ya da sağlığınla ilgili bir endişen varsa bir uzmana danışmanı öneririz.',
  data: 'Verilerin yalnızca bu cihazda, tarayıcında saklanır. Dilediğinde yedekleyebilir veya silebilirsin.',
  symbolic: 'Buradaki sarmal ve iplik görselleri sembolik anlatımdır; DNA’nı, beynini veya ruhunu ölçmez.',
  crisis: 'Yazdıklarında zor bir dönemden geçiyor olabileceğini düşündüren ifadeler var. Bu alan koçluk pratiği içindir; böyle zamanlarda bir uzmanla konuşmak iyi gelebilir. Türkiye’de 182 üzerinden randevu, acil durumda 112.'
};

export const AXI_DAILY = {
  fresh: 'Önce yeni bir şey eklemek zorunda değilsin. Bugün neye yer açmak istediğine karar ver.',
  hasGoal: (goal) => `Yönün: "${goal}". Bugün bunun 2 dakikalık hâli yeter.`,
  done: 'Bugünün tamam. Akşam tek cümlelik bir gözlem yeterli.',
  evening: 'Gün kapanırken: bugün neyi fark ettin?'
};

/** AXI mentor senaryoları (yerel). */
export const MENTOR_TOPICS = [
  { key: 'odak', label: 'Odaklanamıyorum',
    reply: 'Odak bir karakter özelliği değil, bir ortam sonucu. Dikkatin nereye kaçıyorsa, orada bir şey onu çağırıyor.',
    suggest: 'Çalışmaya başlamadan önce telefonu başka bir odaya koy (2 dk).' },
  { key: 'birakma', label: 'Başlayıp bırakıyorum',
    reply: 'Bırakmak çoğu zaman "tam yapamayacaksam hiç yapmayayım" kalıbından gelir. Küçük sürüm, zinciri korur.',
    suggest: 'Bugün hedefinin sadece 2 dakikalık hâlini yap.' },
  { key: 'zaman', label: 'Zaman bulamıyorum',
    reply: 'Zaman bulunmaz; mevcut bir alışkanlığa eklenir. Kahve, yol, yemek — günün çapaları hazır.',
    suggest: 'Eylemini bir çapaya bağla: "Kahvemi koyduktan sonra …" (2 dk).' },
  { key: 'cokhedef', label: 'Çok hedefim var',
    reply: 'Çok hedef, çoğu zaman hiç hedef demektir. Diğerleri silinmez — bekleme listesine alınır.',
    suggest: 'Tek bir yön seç; kalanları bekleme listesine yaz.' },
  { key: 'basari', label: 'Kendi başarımı unuttum',
    reply: 'Başkasının ölçüsüyle koşarken kendi çizgin silikleşir. Başarı, sana ait bir hayatta yeniden hareket edebilmek.',
    suggest: 'Senin için başarının ne olduğunu tek cümleyle yaz.' }
];

