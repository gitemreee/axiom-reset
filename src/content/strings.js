/**
 * AXI dili ve onboarding içerikleri.
 * Kurallar (docs/research/davranis-bilimi.md): sor, buyurma · kullanıcının sözü ·
 * küçük olan standart · süreç anlat, sonuç vadetme · kaçamak veridir ·
 * klinik dil yok · sabit tip etiketi yok · tamamlamayı kutla.
 * AXI yerel senaryolarla çalışır; bu her diyalog yüzeyinde belirtilir.
 */

export const AXI_TAG = 'AXI şu an rehber modunda: hazır senaryolarla yanıt verir, yazdıkların cihazından çıkmaz.';

export const WELCOME = {
  greet: 'Ben AXI. Sana yeni görevler yüklemek için değil, gününde yeniden alan açmana yardım etmek için buradayım.',
  notExam: 'Bu bir sınav değil. İstediğin zaman ara verip kaldığın yerden devam edebilirsin.',
  ask: 'Şu an neye ihtiyacın var?'
};

/** İlk anlamlı seçim — her seçenek görünür bir şeyi değiştirir. */
export const NEEDS = [
  {
    key: 'yuk', title: 'Üzerimdeki yükü azaltmak', small: 'Her şey çok fazla; önce nefes payı lazım.',
    glyph: 'layers', scene: 'breath', sceneAfter: 'breath',
    axi: 'O hâlde bugün hiçbir şey eklemiyoruz. Tek bir yükü biraz hafifletmekle başlayalım mı?',
    action: { title: 'Bir yükü 2 dakikalığına kapat', desc: 'Bildirimleri sustur, masandan tek bir şeyi kaldır ya da bir sekme kapat. Küçük ve geri alınabilir olsun.' }
  },
  {
    key: 'yon', title: 'Bir yön bulmak', small: 'Çok şey istiyorum ama hangisi benim, bilmiyorum.',
    glyph: 'compass', scene: 'breath', sceneAfter: 'line',
    axi: 'Yön büyük bir karar değil; bir sonraki küçük seçim. Tek bir hattı birlikte netleştirelim.',
    action: { title: 'Tek cümlelik yön taslağı', desc: 'Şu cümleyi tamamla: "90 gün sonra tek bir şey değişmiş olsa, şu olsun: …" Kusursuz olması gerekmiyor.' }
  },
  {
    key: 'baslangic', title: 'Yeniden başlamak', small: 'Daha önce denedim, koptu. Dönmek istiyorum.',
    glyph: 'spark', scene: 'path', sceneAfter: 'path',
    axi: 'Önceki emeğin kaybolmadı; yalnızca kısa bir ara verdin. Bugün nereden devam etmek istersin?',
    action: { title: 'İki dakikalık dönüş', desc: 'Bıraktığın şeyin en küçük parçasını seç ve yalnızca 2 dakika ayır. Fazlası hediye.' }
  },
  {
    key: 'nefes', title: 'Sadece nefes almak', small: 'Şu an karar bile yorucu.',
    glyph: 'wind', scene: 'breath', sceneAfter: 'breath',
    axi: 'Karar yok, plan yok. Bir dakika boyunca sadece nefesine eşlik edeceğim.',
    action: { title: 'Bir dakikalık nefes', desc: 'Ekrandaki halkayla nefes al. Ritim zorlarsa kendi doğal nefesine dön — o da sayılır.' }
  }
];

export const AFTER_ACTION = {
  done: 'Tamamlandı. İlerlemen kaydedildi.',
  framing: 'Bugünkü hedefini tamamladın. Küçük adım standarttır; fazlası hediye.',
  next: 'Yarın buradan devam edebilirsin. İstersen önünde iki yol var:'
};

export const PATHS = {
  protocol: { title: 'Kendini 21 Günde Değiştir', desc: 'Günde 10–15 dakika: bir soru, küçük bir eylem, kısa bir akşam gözlemi. 21 gün bir çalışma çerçevesi; garanti değil.' },
  assess: { title: 'Yaşam kodunu derin keşfet', desc: '31 soru, yaklaşık 6 dakika: günündeki yükü ve alışkanlıklarını altı boyutta gör. Tanı değil; başlangıç fotoğrafı.' }
};

export const RETURN_COPY = {
  oneDay: 'Dün ara verdin. İlerlemen kaybolmadı; bugün yeniden başlayabiliriz.',
  fewDays: (n) => `${n} gün ara verdin. Bu, süreci bozmaz; bugün 2 dakikalık sürüm yeter.`,
  long: 'Uzun bir ara oldu. Önceki kayıtların duruyor; istersen birlikte yeni bir sayfa açalım.',
  curious: 'Seni ne uzaklaştırdı? Tek engel, tek B planı yeter.'
};

export const DISCLAIMERS = {
  general: 'AXIOM kişisel düzen ve alışkanlık pratiği için bir araçtır; tıbbi, psikolojik ya da terapötik bir hizmet değildir ve bunların yerini tutmaz. Uyku, ruh hâli ya da sağlığınla ilgili bir endişen varsa bir uzmana danışmanı öneririz.',
  data: 'Verilerin yalnızca bu cihazda saklanır. İstediğin zaman yedekleyebilir veya silebilirsin.',
  symbolic: 'Sarmal ve iplik görselleri sembolik bir anlatımdır; DNA’nı, beynini veya ruhunu ölçmez.',
  crisis: 'Yazdıkların, zor bir dönemden geçiyor olabileceğini düşündürüyor. Burası koçluk pratiği için bir alan; böyle zamanlarda bir uzmanla konuşmak iyi gelebilir — Türkiye’de 182 üzerinden randevu alabilirsin, acil durumda 112.'
};

export const AXI_DAILY = {
  fresh: 'Yeni bir şey eklemek zorunda değilsin. Bugün neye yer açmak istersin?',
  hasGoal: (goal) => `Yönün: "${goal}". Bugün bunun 2 dakikalık hâli yeter.`,
  done: 'Çekirdek adımın tamam. Gün kapanırken tek cümlelik bir gözlem yeterli.',
  evening: 'Gün kapanırken: bugün neyi fark ettin?'
};

/** AXI mentor senaryoları (yerel). */
export const MENTOR_TOPICS = [
  { key: 'odak', label: 'Odaklanamıyorum',
    reply: 'Odak bir karakter özelliği değil, ortamın sonucu. Dikkatin nereye kaçıyorsa, orada onu çağıran bir şey var.',
    suggest: 'Başlamadan önce telefonu başka bir odaya bırak (2 dk).' },
  { key: 'birakma', label: 'Başlayıp bırakıyorum',
    reply: 'Bırakmak çoğu zaman "tam yapamayacaksam hiç yapmayayım" kalıbından gelir. Küçük sürüm zinciri korur.',
    suggest: 'Bugün hedefinin yalnızca 2 dakikalık hâlini yap.' },
  { key: 'zaman', label: 'Zaman bulamıyorum',
    reply: 'Zaman bulunmaz; mevcut bir alışkanlığa eklenir. Kahve, yol, yemek — günün çapaları hazır.',
    suggest: 'Eylemini bir çapaya bağla: "Kahvemi koyduktan sonra …" (2 dk).' },
  { key: 'cokhedef', label: 'Çok hedefim var',
    reply: 'Çok hedef, çoğu zaman hiç hedef demektir. Diğerleri silinmez; bekleme listesine alınır.',
    suggest: 'Tek bir yön seç; kalanları bekleme listesine yaz.' },
  { key: 'basari', label: 'Kendi başarımı unuttum',
    reply: 'Başkasının ölçüsüyle koşarken kendi çizgin silikleşir. Başarı, sana ait bir hayatta yeniden hareket edebilmek.',
    suggest: 'Senin için başarının ne olduğunu tek cümleyle yaz.' },
  { key: 'erteleme', label: 'Sürekli erteliyorum',
    reply: 'Erteleme tembellik değil; iş büyük göründüğünde zihnin kendini koruması. İş küçülünce direnç de küçülür.',
    suggest: 'Ertelediğin işin sadece ilk 2 dakikasını yap — gerisi bugünün konusu değil.' },
  { key: 'sosyalmedya', label: 'Sosyal medyadan kopamıyorum',
    reply: 'Bu bir irade sınavı değil; o uygulamalar dikkatini tutmak için tasarlandı. Savaşmak yerine araya mesafe koymak yeter.',
    suggest: 'En çok açtığın uygulamayı ana ekrandan kaldır — silme, bir adım uzaklaştır (2 dk).' },
  { key: 'uyku', label: 'Uyku düzenim bozuk',
    reply: 'Uyku bir düğme değil, iniş pisti; beden sinyalle yavaşlar. Saati değil, kapanış sinyalini sabitlemeyi dene.',
    suggest: 'Bu gece tek bir kapanış sinyali seç: ışığı kıs ya da telefonu uzağa şarja koy (2 dk).' }
];
