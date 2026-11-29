// src/logic/plan90.js
// 90 günlük plan DOKÜMANI üretimi (14 bölüm). Tüm tablolar, metinler ve
// seçim kuralları production bundle'dan (app.pretty.js) birebir alınmıştır:
//   nn (profiller) ~11757, tt (çekirdek eylem adayları) ~11938, $m (bos_pil
//   sabit eylemi) ~12826, mb (çapa cümleleri) ~12841, hb (B planı koşulları)
//   ~12851, Rn/Bc (eksiltme havuzları) ~12045, Nj (günlük kart) ~12085,
//   Qd (kaçırma protokolü) ~12138, cr (fazlar) ~12165, _i (boyut yorumları)
//   ~11682, yt (plan montajı) ~13137, pd sayfaları (n_, a_, t_, r_, i_, l_,
//   s_, o_, c_, rh, u_, m_, h_) ~21928-23585, f0=45 / p0=90 ~15091.
// Saf modül: DOM yok, Date.now yok; tarih aritmetiği journey.axDate ile.

import { axDate } from "./journey.js";
import { crisisMatch } from "./crisis.js";

/* ------------------------------------------------------------------ */
/* Sabitler (bundle: Pc=64, kf=90, f0=45, p0=90)                        */
/* ------------------------------------------------------------------ */
export const PHASE3_START = 64; // Pc
export const TOTAL_DAYS = 90; // kf / p0
export const SHORT_XRAY_DAY = 45; // f0 — "Kısa Röntgen"

/* ------------------------------------------------------------------ */
/* Profiller (bundle: nn) — BİREBİR                                    */
/* ------------------------------------------------------------------ */
export const PROFILES = {
  dolu_raf: {
    id: "dolu_raf",
    name: "Dolu Raf",
    runningCode: "Önce şunları bitireyim, sonra başlarım.",
    newCode: "Önce yer açarım, sonra başlarım.",
    summary:
      "Ne istediğini biliyorsun ama hayatında yer yok. Her yeni plan, zaten dolu bir rafa konuyor ve düşüyor. Günün o kadar dolu ki yeni bir şey tutunamıyor.",
    strength:
      "Ne istediğin belli ve sorumluluk sahibisin. Bir işe girişince gerçekten yapıyorsun.",
    trap: '"Bitirince başlarım" dediğin an hiç gelmiyor, çünkü hep yeni işler ekleniyor. Bir şeyi bırakmak sana suçluluk hissettiriyor.',
    day90:
      "Sıradan bir salı. Takviminde boş bir saat var ve onu doldurmuyorsun. Çekirdek Eylemin artık sabah kahvenin hemen arkasında. Bugün de yapıldı.",
    prototype: { hafiflik: 25, kapasite: 55, sinyal: 70, ritim: 55, esleme: 55, gozlem: 55 },
  },
  daginik_sinyal: {
    id: "daginik_sinyal",
    name: "Dağınık Sinyal",
    runningCode: "Hepsini aynı anda halledebilirim.",
    newCode: "90 gün tek hedef. Gerisi Bekleme Listesi'nde.",
    summary:
      "Enerjin de isteğin de var. Ama aynı anda beş farklı şeye koşuyorsun. Gücün bölündüğü için hiçbiri yerleşemiyor.",
    strength: "Meraklısın ve yeni bir şeye başlamaktan korkmuyorsun.",
    trap: 'Her hafta yeni bir "asıl mesele" çıkıyor.',
    day90:
      "Yeni bir fikir geldi. Not aldın, listeye yazdın ve Çekirdek Eylemine döndün. İlk kez bir şeyi üç ay boyunca büyüttün.",
    prototype: { hafiflik: 55, kapasite: 60, sinyal: 30, ritim: 50, esleme: 50, gozlem: 50 },
  },
  hazir_olunca: {
    id: "hazir_olunca",
    name: "Hazır Olunca",
    runningCode: "Hazır olunca başlarım.",
    newCode: "Bugün küçük bir adımla başlarım.",
    summary:
      'Hedefin net ama "ne zaman" sorusunun cevabı yok. Doğru anı ve doğru koşulları bekliyorsun. Ama koşullar hiçbir zaman tam olmuyor. Beklemek de seni yoran bir yük.',
    strength:
      "Ne istediğin belli ve derin düşünürsün. Başladığında işi iyi yaparsın.",
    trap: "Hazırlanmak, işin kendisinin yerini alıyor.",
    day90:
      'Kahveni koydun ve iki dakika sonra çoktan başlamıştın. "Hazır mıyım?" diye sormadığını fark ettin.',
    prototype: { hafiflik: 55, kapasite: 60, sinyal: 70, ritim: 55, esleme: 30, gozlem: 50 },
  },
  bos_pil: {
    id: "bos_pil",
    name: "Boş Pil",
    runningCode: "Enerjim olunca yaparım.",
    newCode: "Enerjiyi beklemem, üretirim.",
    summary:
      "Sorun sende ya da iradende değil. Uykun, hareketin ve yemek düzenin bozulunca yeni alışkanlıklar zor tutuyor. Enerjinin gelmesini beklemek yerine onu uyku ve hareketle toplamaya çalışacağız.",
    strength:
      "Bedeninin verdiği işaretleri iyi fark edersin. Uykun ve enerjin düzelince çabuk toparlanırsın.",
    trap: "Bir şey yapmak için önce enerjinin gelmesini bekliyorsun. Bedenindeki yorgunluğu kafanda plan yaparak çözmeye çalışıyorsun.",
    day90:
      'Yatış saatin bir ay boyunca aynı kaldı. Öğleden sonraki yorgunluk tamamen geçmedi ama azaldı. "Enerjim yok" dediğinde artık vazgeçmiyorsun, sadece o günkü durumu not ediyorsun.',
    prototype: { hafiflik: 50, kapasite: 25, sinyal: 55, ritim: 50, esleme: 50, gozlem: 50 },
  },
  hep_bastan: {
    id: "hep_bastan",
    name: "Hep Baştan",
    runningCode: "Bir gün kaçırdıysam bozuldu.",
    newCode: "Bir gün kaçırırsam ertesi gün devam ederim.",
    summary:
      "Sık sık ve iyi başlıyorsun. Ama ilk aksaklıkta her şeyi bırakıp sıfırdan başlıyorsun. Eksik olan tek şey, kaçırdıktan sonra geri dönmek.",
    strength:
      "Başlarken enerjin yüksek ve çabuk öğreniyorsun. Disiplinli dönemlerin de oluyor.",
    trap: '"Ya hep ya hiç" diye düşünüyorsun. Bir gün kaçınca "her şey bozuldu" hissine kapılıyorsun.',
    day90:
      'Bir gün kaçırdın. Ertesi sabah kart "Devam" dedi. İki dakikalık halini yaptın. O gün gri kaldı ama hafta yeşil bitti.',
    prototype: { hafiflik: 55, kapasite: 60, sinyal: 65, ritim: 30, esleme: 60, gozlem: 50 },
  },
  otopilot: {
    id: "otopilot",
    name: "Otopilot",
    runningCode: "Zaman nereye gidiyor, bilmiyorum.",
    newCode: "Neye düzenli bakarsam onu değiştirebilirim.",
    summary:
      "Günler akıp gidiyor, sen de izliyorsun. Bir şeyi değiştirmek için önce onu görmen gerekiyor. Görmek de bir alışkanlık. İlerlemeni görmeyince hiç ilerlemiyormuşsun gibi geliyor.",
    strength: "Uyumlu ve sakinsin. Baskı altında kolay kolay dağılmazsın.",
    trap: "Aylar fark etmeden geçip gidiyor.",
    day90:
      "Pazar akşamı on üç haftalık grafiğine baktın ve geçen ayı hatırladın. Küçük bir şey ama ilk kez zamanının nereye gittiğini biliyorsun.",
    prototype: { hafiflik: 55, kapasite: 60, sinyal: 55, ritim: 55, esleme: 55, gozlem: 30 },
  },
};

/** bundle: _j — dolu_raf + sinyal<50 özel özeti. */
export const DOLU_RAF_LOW_SIGNAL_SUMMARY =
  "Ne istediğin henüz tam belli değil ve hayatında yer yok. Her yeni plan, zaten dolu bir rafa konuyor ve düşüyor. Günün o kadar dolu ki yeni bir şey tutunamıyor.";

/** bundle: bj. */
export const HAZIR_ZEMIN_BADGE = "Hazır Zemin";

/* ------------------------------------------------------------------ */
/* Alan ve çapa etiketleri (bundle: da, Kn)                            */
/* ------------------------------------------------------------------ */
export const AREA_LABELS = {
  is: "İş ve kariyer",
  beden: "Beden ve sağlık",
  para: "Para",
  iliskiler: "İlişkiler",
  ogrenme: "Öğrenme ve üretme",
  zihin: "Zihin ve huzur",
};

export const ANCHOR_LABELS = {
  kahve: "Sabah kahvesi/çayı",
  gidis: "İşe ya da okula gidiş",
  ogle: "Öğle yemeği",
  donus: "Eve dönüş",
  yatis: "Yatış",
};

/* ------------------------------------------------------------------ */
/* Çekirdek eylem adayları (bundle: tt, le) — alan başına 4 aday       */
/* ------------------------------------------------------------------ */
const act = (full, mini, trigger) => ({ full, mini, trigger, triggerLabel: ANCHOR_LABELS[trigger] });

export const CORE_ACTIONS = {
  is: [
    act("Günün tek önemli işini seç ve ilk 10 dakikasını yap", "İşi tek satır olarak yaz, dosyayı aç", "kahve"),
    act("Alanınla ilgili 10 dk okuma, tek not", "Bir paragraf oku", "gidis"),
    act("Portfolyo / CV / profilde bir maddeyi güncelle", "Bir cümle düzelt", "ogle"),
    act("Bir kişiye mesleki tek mesaj yaz (teşekkür, soru, teklif)", "Mesajı taslağa yaz", "donus"),
  ],
  beden: [
    act("10 dk yürüyüş", "Kapıdan çık, 2 dk yürü", "ogle"),
    act("10 dk esneme / hareket serisi", "2 dk esneme", "kahve"),
    act("Yatıştan 1 saat önce ekranı kapat, 10 dk kitap", "Ekranı kapat, 2 dk nefes", "yatis"),
    act("İlk öğünü sabit saatte oturarak ye", "Bir bardak su + ilk lokma", "kahve"),
  ],
  para: [
    act("Günün harcamalarını yaz (5 dk)", "Son harcamayı yaz", "donus"),
    act("Bir aboneliği / otomatik ödemeyi gözden geçir", "Bir aboneliği listeye yaz", "ogle"),
    act("Bütçe tablosuna günün satırını gir (5 dk)", "Bakiyeye bak, tek rakam yaz", "yatis"),
    act('Ertelediğin bir alışverişi "almadım" satırına kaydet', "Ürünü listeye yaz", "donus"),
  ],
  iliskiler: [
    act("Bir kişiye telefonsuz 10 dk tam dikkat", 'Tek mesaj: "nasılsın?"', "donus"),
    act("Yakın birine bir teşekkür / takdir cümlesi söyle", "Cümleyi yaz", "ogle"),
    act("Akşam yemeğinde telefonlar masadan uzak, 10 dk sohbet", "Telefonu kapat, 2 dk sor-dinle", "donus"),
    act("Haftanın görüşme planını tek kişiyle netleştir (5 dk)", "Takvime bir isim yaz", "kahve"),
  ],
  ogrenme: [
    act("10 dk odaklı çalışma / yazma / pratik", "2 cümle yaz ya da 1 alıştırma", "kahve"),
    act("Bir ders / bölüm / videoyu 10 dk izle-oku, tek not", "Başlığı aç, ilk paragrafı oku", "gidis"),
    act("10 dk dil pratiği", "5 kelime", "ogle"),
    act("Ürettiğin şeyi bir kişiye göster / paylaş", "Taslağı kaydet, dosyayı aç", "donus"),
  ],
  zihin: [
    act("10 dk sessiz oturma / nefes", "2 dk nefes", "kahve"),
    act("10 dk yazarak kafadaki her şeyi boşalt", "3 satır yaz", "yatis"),
    act("Telefonsuz 10 dk yürüyüş", "Telefonu bırak, pencereye git, 2 dk dur", "ogle"),
    act("Günün tek iyi anını yaz (5 dk)", "Bir cümle", "yatis"),
  ],
};

/** bundle: $m — bos_pil profili için sabit çekirdek eylem. */
export const BOS_PIL_ACTION = {
  full: "Yatış saatinden 1 saat önce ekranı kapat + gün içinde 10 dk yürüyüş",
  mini: "Ekranı kapatıp 2 dk esneme",
  trigger: "yatis",
  triggerLabel: "Yatış",
};

/** bundle: mb — d8 çapası → "X'ten sonra, nerede" cümle parçaları. */
export const ANCHOR_PHRASES = {
  kahve: { after: "Sabah kahvemi/çayımı koyduktan sonra", where: "mutfakta" },
  gidis: { after: "İşe-okula gidişte yola çıktıktan sonra", where: "yolda" },
  ogle: { after: "Öğle yemeğinden sonra", where: "masamda" },
  donus: { after: "Eve döndükten sonra", where: "evde" },
  yatis: { after: "Yatışa hazırlanmaya başladıktan sonra", where: "yatak odasında" },
};

/** bundle: hb — B planı koşulu (d9 ya da profil id anahtarı). */
export const BPLAN_CONDITIONS = {
  dolu_raf: "yoğun bir hafta gelirse",
  bos_pil: "motivasyonum düşerse",
  otopilot: "unutursam",
  hep_bastan: "mükemmel yapamayacaksam",
  daginik_sinyal: "yeni bir fikir gelirse",
  hazir_olunca: "doğru an bir türlü gelmezse",
};

/* ------------------------------------------------------------------ */
/* Eksiltme havuzları (bundle: Rn, Bc, Lc)                             */
/* NOT: Lc'de "borc" ve "saglik" YOK — bundle borcu eksiltme maddesi   */
/* yapmaz, destek konusu sayar (u_ Para adımı metni).                  */
/* ------------------------------------------------------------------ */
export const SUBTRACTION_ORDER = ["is", "ev", "yarim", "sosyal", "dijital", "ortam"]; // Lc

export const SUBTRACTION_SOURCES = {
  is: [
    "Bu haftaki bir toplantıyı iptal et ya da katılma",
    'Yapılacaklar listesinden bir maddeyi "yapmayacağım" diye sil',
    "Seni ilgilendirmeyen bir e-posta grubundan çık",
  ],
  ev: [
    "Haftada bir yaptığın bir ev işini iki haftada bire indir ya da başkasına bırak",
    "Bir eşyayı bağışla ya da at",
    "Bir işi kusursuz yapmaktan vazgeç (ör. ütü, her gün süpürme)",
  ],
  yarim: [
    "Yarım kalan bir projeyi bitmemiş haliyle kapat",
    "Yarım kalan bir kitabı ya da kursu Bekleme Listesi'ne yaz",
    "Yarım kalan bir iadeyi, başvuruyu ya da formu bugün bitir",
  ],
  sosyal: [
    'Bir "evet"i geri al',
    'Bir etkinliğe "bu kez gelmiyorum" de',
    "Bir grup sohbetini sessize al ya da ayrıl",
  ],
  dijital: [
    "Bir uygulamanın bildirimini kapat",
    "Bir aboneliği / bülteni iptal et",
    "Bir uygulamayı ana ekrandan kaldır",
  ],
  ortam: [
    "Çalışma masasından 5 eşya kaldır",
    "Bir çekmeceyi boşalt",
    "Telefon ana ekranını tek sayfaya indir",
  ],
};

export const GENERIC_SUBTRACTIONS = [
  "Bir bildirimi kapat",
  "Bir aboneliği iptal et",
  'Bir "evet"i geri al',
  "Bir toplantıyı bırak",
  "Bir eşyayı bırak",
  "Bir sekmeyi kapat",
];

/** bundle: al — Donanım Dozu seçenekleri. */
export const DONANIM_OPTIONS = [
  "10 dk yürüyüş",
  "Yatış saatini 20 dk öne al",
  "İlk öğünü sabit saatte ye",
  "3 dk nefes",
];

/* ------------------------------------------------------------------ */
/* Günlük kart iskeleti (bundle: Nj) ve kaçırma protokolü (Qd)         */
/* ------------------------------------------------------------------ */
export const DAILY_CARD_BASE = [
  { key: "sabah_sinyali", name: "Sabah Sinyali", when: "Sabah, uyandıktan sonraki 30 dk", minutes: 2, required: false },
  { key: "gunun_eksiltmesi", name: "Günün Eksiltmesi", when: "Sabah veya öğle", minutes: 3, required: false },
  { key: "cekirdek_eylem", name: "Çekirdek Eylem", when: "Bağladığın an", minutes: 2, required: true },
  { key: "donanim_dozu", name: "Donanım Dozu", when: "Gün içinde", minutes: 10, required: false },
  { key: "aksam_gozlemi", name: "Akşam Gözlemi", when: "Akşam, 21:00 civarı", minutes: 2, required: true },
  { key: "kanit_satiri", name: "Kanıt Satırı (isteğe bağlı)", when: "Akşam, kapanış", minutes: 0.5, required: false },
];

export const MISS_PROTOCOL = [
  "Bir gün kaçırırsan → gün gri görünür ve hiçbir şey sıfırlanmaz.",
  'İki gün üst üste kaçırırsan → ertesi sabah AXI kartı "Devam" başlığıyla açar: "Dün olmadı, sorun değil. Bugün iki dakikalık hali yeter."',
  "Üç gün üst üste kaçırırsan → haftalık gözden geçirmeyi beklemeden Eşleme Onarımı yaparsın. İş aynı kalır, sadece bağladığın an değişir.",
];

/** bundle: qy. */
export const NO_STREAK_NOTE =
  "Panelde art arda gün sayacı yok. Onun yerine toplam gün ve geri dönüş sayısı var.";

/* ------------------------------------------------------------------ */
/* Fazlar (bundle: cr)                                                 */
/* ------------------------------------------------------------------ */
export const PHASE_INFO = [
  {
    n: 1,
    key: "bosalt",
    name: "Boşalt",
    goal: "Yer açmak: fazlalıkları bırakıp gününü görmeye başlamak",
    changes:
      "Amaç yükü ve kafandaki kalabalığı azaltmak, gününü daha net görmek. Çekirdek Eylemi sadece 2 dakikalık haliyle yaparsın. Tek istisna Hazır Zemin, o durumda 1. günden tam süre yaparsın. Böylece alışkanlık ısınır ve tekrar sayın 1. günden başlar. Son gün Yön Kilidi: hedef taslağını yeniden seçmezsin, sadece onaylarsın.",
    resetSteps: "Röntgen + Eksilt (+ Seç: onay)",
    plain: {
      when: "İlk 2–4 hafta (kaç gün olacağını test söyler: 14, 21 ya da 28)",
      what: "Her gün hayatından küçük bir fazlalığı çıkarırsın: bir bildirim, gereksiz bir 'evet', yarım kalmış bir iş. Yeni alışkanlık henüz yok. Sadece 2 dakikalık kısa hali var.",
      result: "Günde ve kafanda yer açılır. Yeni bir şey için zemin hazırlanır.",
      example: "Telefonu yatak odasından çıkarmak. Akşam üç satır not.",
    },
  },
  {
    n: 2,
    key: "kodla",
    name: "Kodla",
    goal: "Yeni alışkanlığı kurmak: her gün aynı anda ve aynı şeyden sonra yapmak",
    changes:
      "Çekirdek Eylem tam süresine çıkar (3, 5 ya da 10 dk). Bu dönemin ilk günü, işi bağladığın cümleyi yeniden yazarsın. Haftalık hedef ilk dönemde herkes için 7 günün 5'i. Bu dönemden itibaren kişiye göre 5 ya da 6 gün (5/7 ya da 6/7). Bu dönemin 63. günde bitmesi bizim kararımız. 66 günlük ortanca bulgudan ilham aldık ama süreyi oradan hesaplamadık.",
    resetSteps: "Seç + Eşle + Tekrarla",
    plain: {
      when: "Boşalt bitince, 63. güne kadar",
      what: "Tek bir yeni alışkanlığı her gün aynı anda, aynı şeyden sonra yaparsın (örneğin sabah kahvesinden sonra 5 dakika).",
      result: "Aynı şeyi tekrar ettikçe iş düşünmeden yapılır hale gelmeye başlar.",
      example: "Kahveden sonra 5 dakika yürüyüş. Ya da işe oturunca ilk 5 dakika tek iş.",
    },
  },
  {
    n: 3,
    key: "sabitle",
    name: "Sabitle",
    goal: "Alışkanlığı kalıcı yapmak: zor haftalarda da sürdürmek",
    changes:
      'Bir zor hafta denemesi var (seyahat ya da yoğun bir hafta). O hafta 2 dakikalık haliyle devam edersin. Panel üç hafta üst üste haftada en az 6 gün (≥ 6/7) görürse "Sıçrama" rozetini açar. 90. günde testi yeniden çözersin ve Reset Skorunun önceki ve sonraki halini görürsün. 91. gün için Bekleme Listesi\'nden yeni bir hedef seçersin.',
    resetSteps: "Tekrarla + Röntgen (yeniden)",
    plain: {
      when: "Gün 64–90",
      what: "Aynı alışkanlığı zor haftalarda da sürdürürsün. Seyahatte ya da yoğun bir haftada 2 dakikalık hali yeter. 90. günde testi yeniden çözersin.",
      result: "Amaç, bu alışkanlığın senin bir parçan olması. 'Ben bunu yapan biriyim' diyebilmen.",
      example: "Tatilde de kahveden sonra 2 dakika.",
    },
  },
];

/* ------------------------------------------------------------------ */
/* Boyut yorumları (bundle: _i) — "YAŞAM KODU HARİTASI" sayfası        */
/* ------------------------------------------------------------------ */
export const DIMENSION_INFO = {
  yuk: {
    name: "Yük",
    symbol: "Y",
    low: "Hafif, yer var",
    high: "Çok dolu, yeni bir şeye yer yok",
  },
  kapasite: {
    name: "Kapasite (Donanım)",
    symbol: "K",
    low: "Enerji çok düşük, önce bedene bak",
    high: "Enerji yerinde",
  },
  sinyal: {
    name: "Sinyal (Yön Netliği)",
    symbol: "S",
    low: "Belirsiz ya da çok fazla hedef",
    high: "Tek ve somut bir hedef",
  },
  ritim: {
    name: "Ritim",
    symbol: "R",
    low: "Başlar, bırakır. Ya hep ya hiç",
    high: "Küçük ama sürekli",
  },
  esleme: {
    name: "Eşleme",
    symbol: "Ş",
    low: '"Vakit bulunca"',
    high: '"Her sabah kahveden sonra"',
  },
  gozlem: {
    name: "Gözlem",
    symbol: "G",
    low: "Günler fark etmeden geçiyor",
    high: "Takip ediyor, not alıyor",
  },
};

const DIMENSION_ORDER = ["yuk", "kapasite", "sinyal", "ritim", "esleme", "gozlem"]; // Ia

/** bundle: jj — alan bandı metinleri. */
export const BAND_TEXT = {
  negatif: "Şu an yer yok, önce biraz boşalt",
  dar: "Az yer var",
  var: "Yer var",
};

/** bundle: Xd. */
export const NEGATIVE_SPACE_NOTE =
  "Sorun sende değil. Günün çok dolu. Planın ilk dönemi tam olarak bunun için var.";

/* ------------------------------------------------------------------ */
/* Güvenlik / dürüstlük metinleri (bundle: wn.safety, Zd, ub/Ej, pn,   */
/* Oi, qd, Xl)                                                         */
/* ------------------------------------------------------------------ */
export const SAFETY_HEALTH =
  "Özel bir sağlık durumun varsa hareket ve uyku kurallarını doktoruna danışarak kendine göre ayarla.";

export const SAFETY_FATIGUE =
  "Haftalardır süren yorgunluk, uykusuzluk ya da ciddi enerji düşüşü yaşıyorsan bu planla birlikte bir doktora da görünmen önemli. Bu plan tıbbi bir muayenenin yerini tutmaz.";

export const SAFETY_EXPERT =
  "Bu konuda bir uzmandan destek alman daha doğru olur. Planın geri kalanında seninleyiz.";

export const DISCLAIMER =
  "AXIOM kişisel düzen ve alışkanlık için bir araçtır. Tıbbi, psikolojik ya da terapi hizmeti değildir ve bunların yerini tutmaz. Sonuçlar kişiden kişiye değişir. AXIOM belli bir sonucu garanti etmez. Uyku, ruh hali ya da sağlığınla ilgili bir endişen varsa lütfen bir uzmana danış.";

export const TEST_NOTE =
  "Bu test bilimsel olarak doğrulanmış bir ölçek değildir. Kendini tanıman için bir araçtır. Puanlar seni etiketlemez, sadece nereden başladığını gösterir.";

export const HONESTY_TEXT =
  'RESET Kanunu bir fizik yasası değildir, bir modeldir. Alan, yük, sinyal, kod, entropi, gözlemci etkisi ve sıçrama gibi kelimeleri hayatı anlatmak için fizikten ödünç aldık. Kuantum fiziğinin ya da herhangi bir fizik yasasının insan hayatını yönettiğini iddia etmiyoruz. Kanunun kendisi de bilimsel olarak kanıtlanmış bir yasa değildir. "Kanıt" etiketi olan yerler gerçek ve hakemli araştırmalara dayanır: bir şeyi çıkararak çözme yolunun gözden kaçması (Adams ve ark., 2021), uygulama niyetleri (Gollwitzer & Sheeran, 2006), alışkanlığın ne kadar sürede oturduğu (Lally ve ark., 2010), ortam ve alışkanlık (Wood & Neal, 2007), ilerlemeyi takip etmek (Harkin ve ark., 2016), hedefin net olması (Locke & Latham, 2002), olumlu hayallerin düşük çabayla ilişkisi ve hayali engelle karşılaştırmak (Oettingen & Mayer, 2002 ve Oettingen, 2012), uyku (Watson ve ark., 2015), hareket (Bull ve ark., 2020) ve farkındalık programları (Goyal ve ark., 2014). İki denklem, Tutma Gücü, Reset Skoru, profiller, dönemlerin süresi ve "iki gün kuralı" bu bulguları bir araya getiren bizim tasarım kararlarımızdır. Bunlar ölçülmüş doğa kanunları değildir. Test klinik ya da bilimsel olarak doğrulanmış bir ölçek değildir, kendini tanıma aracıdır. "Önce ve sonra" ölçümleri senin kendi cevaplarına dayanır. Kaynak göstermediğimiz hiçbir cümleyi "bilimsel" diye sunmuyoruz.';

export const HONESTY_HELIX_NOTE =
  "Kapaktaki sarmal da bir benzetme. Alışkanlıklarını ve düşünce kalıplarını gösterir. Bu program genlerini değiştirmez, böyle bir iddiası da yok.";

export const REFERENCES = [
  "Adams, G. S., Converse, B. A., Hales, A. H., & Klotz, L. E. (2021). People systematically overlook subtractive changes. Nature.",
  "Bull, F. C., et al. (2020). World Health Organization 2020 guidelines on physical activity and sedentary behaviour. British Journal of Sports Medicine.",
  "Gollwitzer, P. M., & Sheeran, P. (2006). Implementation intentions and goal achievement: A meta-analysis of effects and processes. Advances in Experimental Social Psychology.",
  "Goyal, M., et al. (2014). Meditation programs for psychological stress and well-being: A systematic review and meta-analysis. JAMA Internal Medicine.",
  "Harkin, B., et al. (2016). Does monitoring goal progress promote goal attainment? A meta-analysis of the experimental evidence. Psychological Bulletin.",
  "Lally, P., van Jaarsveld, C. H. M., Potts, H. W. W., & Wardle, J. (2010). How are habits formed: Modelling habit formation in the real world. European Journal of Social Psychology.",
  "Locke, E. A., & Latham, G. P. (2002). Building a practically useful theory of goal setting and task motivation. American Psychologist.",
  "Oettingen, G., & Mayer, D. (2002). The motivating function of thinking about the future: Expectations versus fantasies. Journal of Personality and Social Psychology.",
  "Oettingen, G. (2012). Future thought and behaviour change. European Review of Social Psychology.",
  "Watson, N. F., et al. (2015). Recommended amount of sleep for a healthy adult: A joint consensus statement of the American Academy of Sleep Medicine and Sleep Research Society. Sleep.",
  "Wood, W., & Neal, D. T. (2007). A new look at habits and the habit–goal interface. Psychological Review.",
];

/* ------------------------------------------------------------------ */
/* Motivasyon soruları (bundle: br — id + text)                        */
/* ------------------------------------------------------------------ */
export const MOTIVATION_QUESTIONS = {
  m1: "Neden şimdi başlamak istiyorsun?",
  m2: "90 gün sonra değiştiğini kimin görmesini istersin?",
  m3: "Hayatından ne çıksa en çok rahatlarsın?",
};

/* ------------------------------------------------------------------ */
/* Uygulama alanı sayfaları (bundle: d_, ip)                           */
/* ------------------------------------------------------------------ */
const AREA_PAGE_HEADINGS = {
  is: {
    eyebrow: "Uygulama alanı · İş",
    headline: "İşte de önce bir şeyi bırakırsın. Sonra tek bir işe odaklanırsın.",
  },
  ev: {
    eyebrow: "Uygulama alanı · İlişkiler ve ev",
    headline:
      'Evde de önce bir "evet"ini geri alırsın. Sonra her gün bir kişiye tam dikkat verirsin.',
  },
  uc: {
    eyebrow: "Uygulama alanı · Para, sağlık, zihin",
    headline: "Para, sağlık ve zihin için birer küçük adım.",
  },
};

export const PROFILE_AREA_NOTES = {
  dolu_raf: {
    is: 'İşte "bunu bitirince başlarım" dersin. Ama o an hiç gelmez. Önce bir toplantıyı ya da bir görevi bırak.',
    ev: 'Evde de her "evet" gününe bir iş daha ekler. Haftada bir "hayır" de ve onu bozma.',
    uc: "Para, sağlık ve zihin için de kural aynı. Bir şey eklemeden önce bir şey çıkar.",
  },
  daginik_sinyal: {
    is: "İşte beş projeyi aynı anda açarsın. Bu 90 gün tek bir işe bak. Diğerlerini Bekleme Listesi'ne yaz.",
    ev: "Evde de herkese aynı anda yetişmeye çalışma. Bir kişiye tam dikkat ver.",
    uc: "Para, sağlık ve zihinle ilgili yeni bir fikir gelirse listeye yaz. Sonra çekirdek eylemine dön.",
  },
  hazir_olunca: {
    is: "İşte hazırlanmak yapmanın önüne geçer. Kötü ama yapılmış iş de sayılır. Burada puan yok, sadece E/H var.",
    ev: 'Evde "uygun anı" bekleme. Eve dönünce hemen küçük bir adım at.',
    uc: "Para, sağlık ve zihin için de saat hep aynı kalır. Zor gelirse işi küçült, saati değiştirme.",
  },
  bos_pil: {
    is: "İşte enerjinin gelmesini beklersin. Bu 90 gün önceliğin uyku ve enerji. İş tarafında 2 dakikalık hali yeter.",
    ev: "Evde ekranı erken kapatmak ilişkin için de en iyi adım. Önce uyku.",
    uc: "Para ve zihin 91. günden sonra. Şimdilik sadece enerjine bak.",
  },
  hep_bastan: {
    is: "İşte bir aksilik olunca her şeyi baştan başlatırsın. Kaçırdığın gün gri kalır. Ertesi gün 2 dakikalık hali yeter.",
    ev: "Evde de ya hep ya hiç yok. Bir akşam kaçtıysa ertesi akşam küçük halini yap.",
    uc: "Para, sağlık ve zihinde de geri dönmek önemli. Burada üst üste gün sayılmaz.",
  },
  otopilot: {
    is: "İşte zamanının nereye gittiğini fark etmezsin. İlk hafta her akşam tek satırla zamanını yaz.",
    ev: "Evde en önemli madde akşam notu. Neye dikkat edersen o değişmeye başlar.",
    uc: "Para, sağlık ve zihin için de önce durumu gör. Sonra değiştir. Rakamı yaz.",
  },
};

/* ------------------------------------------------------------------ */
/* Yardımcılar (bundle: Cs, Rm, kb, yb, fb, pb, au, Im, gb, fo, Dc,    */
/* X1, Q1)                                                             */
/* ------------------------------------------------------------------ */
const toLowerTr = (e) => e.toLocaleLowerCase("tr-TR");
const lowerFirst = (e) => e && toLowerTr(e.charAt(0)) + e.slice(1); // Rm
const trimPunct = (e) => e.trim().replace(/[.!…\s]+$/, ""); // kb
const stripTrailingDot = (e) => e.replace(/[.\s]+$/, ""); // X1
const upperFirstTr = (e) => e && e.charAt(0).toLocaleUpperCase("tr-TR") + e.slice(1); // Q1

/** bundle: yb — fiil → 1. tekil şahıs geniş zaman. */
const VERB_MAP = {
  yap: "yaparım",
  yaz: "yazarım",
  oku: "okurum",
  güncelle: "güncellerim",
  ye: "yerim",
  kaydet: "kaydederim",
  söyle: "söylerim",
  göster: "gösteririm",
  paylaş: "paylaşırım",
  netleştir: "netleştiririm",
  geçir: "geçiririm",
  gir: "girerim",
  boşalt: "boşaltırım",
  kapat: "kapatırım",
  aç: "açarım",
  düzelt: "düzeltirim",
  bak: "bakarım",
  koy: "koyarım",
  sor: "sorarım",
  dur: "dururum",
  çık: "çıkarım",
  yürü: "yürürüm",
  esne: "esnerim",
  seç: "seçerim",
  bırak: "bırakırım",
  git: "giderim",
  not: "not alırım",
  kitap: "kitap okurum",
  sohbet: "sohbet ederim",
  dikkat: "dikkat veririm",
  nefes: "nefes alırım",
  "sor-dinle": "sorar, dinlerim",
};

/** bundle: fb — 2. şahıs → 1. şahıs düzeltmeleri. */
const FIRST_PERSON_FIXES = [
  [/\bÜrettiğin\b/g, "ürettiğim"],
  [/\bürettiğin\b/g, "ürettiğim"],
  [/\bErtelediğin\b/g, "ertelediğim"],
  [/\bertelediğin\b/g, "ertelediğim"],
  [/\bAlanınla\b/g, "alanımla"],
  [/\balanınla\b/g, "alanımla"],
  [/\bseçtiğin\b/g, "seçtiğim"],
];

/**
 * Emir kipindeki eylemi 1. tekil şahıs cümlesine çevirir (bundle: au).
 * @param {string} text
 * @returns {string}
 */
export function toFirstPerson(text) {
  let n = text.replace(/\s*\([^)]*\)\s*$/, "").trim();
  for (const [re, sub] of FIRST_PERSON_FIXES) n = n.replace(re, sub);
  const words = n.split(/\s+/);
  const last = words[words.length - 1] ?? "";
  const key = toLowerTr(last).replace(/[.,;:]+$/, "");
  const verb = VERB_MAP[key];
  if (verb) {
    words[words.length - 1] = verb;
    return lowerFirst(words.join(" "));
  }
  return `${lowerFirst(n)} yaparım`;
}

/** bundle: pb — token eleme listesi. */
const STOPWORDS = new Set([
  "için", "daha", "bir", "her", "gün", "hafta", "sonra", "önce", "ile",
  "ama", "çok", "tek", "dk", "dakika", "istiyorum", "olmak",
]);

/** bundle: Im. */
function tokenize(text) {
  return toLowerTr(text)
    .split(/[^\p{L}\p{N}]+/u)
    .map((t) => t.trim())
    .filter((t) => t.length >= 3 && !STOPWORDS.has(t));
}

/**
 * 4 karakterlik önek kesişimiyle örtüşme sayısı (bundle: gb) —
 * c2 metni ile aday eylem arasındaki seçim kuralı.
 */
export function tokenOverlap(goalText, actionText) {
  const prefixes = tokenize(goalText).map((t) => t.slice(0, 4));
  const candidate = new Set(tokenize(actionText).map((t) => t.slice(0, 4)));
  let score = 0;
  for (const p of prefixes) if (candidate.has(p)) score += 1;
  return score;
}

/** bundle: fo — çapa d8'de yoksa d8[0]'a düşer. */
function coerceTrigger(trigger, d8) {
  return d8.length === 0 || d8.includes(trigger) ? trigger : d8[0];
}

/** bundle: Dc. */
function withTrigger(action, trigger) {
  return { ...action, trigger, triggerLabel: ANCHOR_LABELS[trigger] };
}

/**
 * Alan için çekirdek eylem seçimi (bundle: jb): c2 ile en yüksek
 * token-örtüşmesine sahip aday; eşitlikte ilk aday. Çapa d8'e uyarlanır.
 */
export function pickCoreAction(area, goalText, d8) {
  const candidates = CORE_ACTIONS[area] ?? [];
  if (candidates.length === 0) {
    const t = coerceTrigger("kahve", d8);
    return {
      core: {
        full: "10 dk odaklı çalışma / yazma / pratik",
        mini: "2 cümle yaz ya da 1 alıştırma",
        trigger: t,
        triggerLabel: ANCHOR_LABELS[t],
      },
      alternatives: [],
    };
  }
  let best = 0;
  if (goalText.trim()) {
    let bestScore = -1;
    candidates.forEach((c, i) => {
      const s = tokenOverlap(goalText, `${c.full} ${c.mini}`);
      if (s > bestScore) {
        bestScore = s;
        best = i;
      }
    });
  }
  const chosen = candidates[best];
  const core = withTrigger(chosen, coerceTrigger(chosen.trigger, d8));
  const alternatives = candidates
    .filter((c, i) => i !== best)
    .map((c) => withTrigger(c, coerceTrigger(c.trigger, d8)));
  return { core, alternatives };
}

/** Eşleme cümlesi (bundle: bb): "<sonra>, <nerede>, <fiil>." */
export function eslemeSentence(action) {
  const a = ANCHOR_PHRASES[action.trigger];
  return `${a.after}, ${a.where}, ${toFirstPerson(action.full)}.`;
}

/** B planı cümlesi (bundle: _b). */
export function bPlanSentence(action, profileId, d9) {
  return `Eğer ${BPLAN_CONDITIONS[d9 ?? profileId]}, 2 dakikalık hali yeter: ${toFirstPerson(action.mini)}.`;
}

/** bundle: pf — tr-duyarlı, sırayı koruyan tekilleştirme. */
function dedupeTr(items) {
  const seen = new Set();
  const out = [];
  for (const raw of items) {
    const key = toLowerTr(raw.trim());
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(raw.trim());
  }
  return out;
}

/**
 * Faz-1 Eksiltme Listesi havuzu (bundle: Nb). Sıra: (varsa) e6 →
 * a3'te işaretli kaynaklar (Lc sırası) → işaretlenmemiş kaynaklar →
 * genel havuz (Bc); tekilleştirilir ve L uzunluğa döngüyle tamamlanır.
 * "borc" ve "saglik" Lc'de olmadığından eksiltme maddesi ÜRETMEZ.
 */
export function buildSubtractionPool(answers, e6Usable, minLength) {
  const selected = SUBTRACTION_ORDER.filter((k) => answers.a3.includes(k));
  const rest = SUBTRACTION_ORDER.filter((k) => !answers.a3.includes(k));
  const all = [];
  if (e6Usable) all.push(answers.e6.trim());
  for (const k of selected) all.push(...(SUBTRACTION_SOURCES[k] ?? []));
  for (const k of rest) all.push(...(SUBTRACTION_SOURCES[k] ?? []));
  all.push(...GENERIC_SUBTRACTIONS);
  const pool = dedupeTr(all);
  const cycle = pool.length > 0 ? pool : [...GENERIC_SUBTRACTIONS];
  let c = 0;
  while (pool.length < minLength && cycle.length > 0) {
    pool.push(cycle[c % cycle.length]);
    c += 1;
  }
  return pool;
}

/** İlk eksiltme (bundle: zb). */
export function firstSubtraction(answers, e6Usable) {
  if (e6Usable) return answers.e6.trim();
  for (const k of SUBTRACTION_ORDER) {
    if (answers.a3.includes(k) && SUBTRACTION_SOURCES[k]?.length) {
      return SUBTRACTION_SOURCES[k][0];
    }
  }
  return GENERIC_SUBTRACTIONS[0];
}

/** Donanım Dozu seçenek sıralaması (bundle: wb). */
export function donanimOptions(answers) {
  const n = [];
  if (answers.b3 === "g0" || answers.b3 === "g1_2") n.push(DONANIM_OPTIONS[0]);
  if (answers.b1 === "lt6" || answers.b1 === "h6_7" || answers.b6 === "ekran")
    n.push(DONANIM_OPTIONS[1]);
  if (answers.b4 !== null && answers.b4 !== undefined && answers.b4 <= 2)
    n.push(DONANIM_OPTIONS[2]);
  return dedupeTr([...n, ...DONANIM_OPTIONS]);
}

/** Yön taslağı metni (bundle: yf). */
function directionText(profileId, yonTaslagi) {
  return profileId === "bos_pil"
    ? "uyku, hareket ve beslenme"
    : trimPunct(yonTaslagi) || "___";
}

/**
 * Günlük kart — kişiselleştirilmiş 6 madde (bundle: Sb + Nj).
 */
function buildDailyCard({ profile, params, derived, core, esleme, yonTaslagi, firstSub, donanim }) {
  const isBosPil = profile.id === "bos_pil";
  return DAILY_CARD_BASE.map((m) => {
    switch (m.key) {
      case "sabah_sinyali":
        return {
          ...m,
          what: `Üç satır yaz: "Bu 90 gün: ${directionText(profile.id, yonTaslagi)}." · "Beni durdurabilecek şey: ___." · "O olursa: ${toFirstPerson(core.mini)}." (Faz 1'de Yön Taslağını okuman yeter.)`,
        };
      case "gunun_eksiltmesi":
        return {
          ...m,
          what: `Bugün hayatından çıkaracağın tek şey. Yapınca "çıkarıldı" diye işaretle. İlk önerimiz: ${firstSub}. Faz 1'de kartın en önemli maddesi bu. Faz 2–3'te daha küçük şeyler çıkarırsın.`,
        };
      case "cekirdek_eylem": {
        const u = derived.hazirZemin
          ? `İlk günden tam süre yaparsın (${params.coreMinutes} dk, Hazır Zemin).`
          : `Faz 1'de 2 dakikalık halini yaparsın (${core.mini}).`;
        const h = isBosPil ? " Donanım Dozu da bu maddeye dahil." : "";
        return {
          ...m,
          minutes: params.coreMinutes,
          what: `${esleme} ${u} Faz 2–3'te ${params.coreMinutes} dk. Kötü bir günde 2 dakikalık hali de sayılır.${h}`,
        };
      }
      case "donanim_dozu": {
        const u = derived.flags.saglik ? `${SAFETY_HEALTH} ` : "";
        const h = isBosPil
          ? `${u}Bu madde çekirdek eyleminle aynı: ${core.full}.`
          : `${u}Birini seç: ${donanim.join(" / ")}.${params.donanimOnceligi === "bonus" ? " Senin için ekstra bir madde." : ""}`;
        return { ...m, what: h };
      }
      case "aksam_gozlemi": {
        const u = isBosPil ? " · Enerji (1–5)" : "";
        const h = params.gozlemDerin
          ? ` Faz 1'de buna 7 günlük zaman kaydı ve "gürültü sayımı" eklenir.`
          : "";
        const p =
          profile.id === "otopilot"
            ? ` Faz 1'de günün "yapıldı" sayılması için bu satır da gerekli.`
            : "";
        return {
          ...m,
          what: `Tek satır yaz: Yaptın mı (E / yarım / yarın) · Alan (−5…+5) · Bugün seni en çok yoran şey: ___${u}.${h}${p}`,
        };
      }
      case "kanit_satiri":
        return {
          ...m,
          what: `Geçmiş zamanla yaz: "Bugün ___ yapan biri oldum (E/H)." Faz 1: "${profile.newCode}" · Faz 2: haftada bir, cümlenin bir kelimesini kendi hayatına göre değiştir · Faz 3: cümleyi kendin yaz. Çekirdek eylemi yapmadıysan bu satırı yazma.`,
        };
      default:
        return { ...m };
    }
  });
}

/** Faz sınırları (bundle: vb). */
function buildPhases(L) {
  const bounds = [
    [1, L],
    [L + 1, PHASE3_START - 1],
    [PHASE3_START, TOTAL_DAYS],
  ];
  return PHASE_INFO.map((p, i) => ({
    n: p.n,
    key: p.key,
    name: p.name,
    startDay: bounds[i][0],
    endDay: bounds[i][1],
    goal: p.goal,
    changes: p.changes,
    resetSteps: p.resetSteps,
    plain: { ...p.plain },
  }));
}

/** Boyut yorumu seçimi (bundle: r_ içindeki l mantığı + X1). */
function dimensionComment(dim, score) {
  const info = DIMENSION_INFO[dim];
  const raw =
    dim === "yuk"
      ? score >= 65
        ? info.high
        : score <= 35
          ? info.low
          : "orta"
      : score <= 35
        ? info.low
        : score >= 65
          ? info.high
          : "orta";
  return stripTrailingDot(raw);
}

/** Kaçırma protokolü metni (bundle: c_ dönüşümü). */
function missText(raw) {
  return upperFirstTr(raw.replace(/^.*?→\s*/, "").replace(/Aksi/g, "AXI"));
}

/** bundle: rh içindeki th — çapa d8'de yoksa çekirdek eylemin çapası. */
function areaTrigger(answers, coreTrigger, wanted) {
  return answers.d8.includes(wanted) ? wanted : coreTrigger;
}

/* ------------------------------------------------------------------ */
/* Ana üretici                                                         */
/* ------------------------------------------------------------------ */

const EMPTY_ANSWER_DEFAULTS = { a3: [], d8: [], c2: "", e6: "", name: "" };

/**
 * 90 günlük plan dokümanının saf veri modelini üretir (14 bölüm).
 *
 * Bundle davranışına göre opsiyonel girdiler:
 * - `motivasyon` yoksa bölüm 13 soruları boş-satır modunda döner (m1/m2/m3 null).
 * - `degisim` yoksa cover.nextAreas boş dizi olur (bundle: sonrakiAlanlar).
 * - `profil` plan dokümanında HİÇ kullanılmaz (bundle da kullanmaz; yalnızca saklar).
 * - `name` yoksa motivasyon kapanışı "sen" hitabına düşer (bundle: m_).
 *
 * @param {{
 *   name?: string,
 *   answers: object,
 *   assessment: {scores:object, derived:object, L:number, plan:object},
 *   profil?: object|null,
 *   degisim?: string[],
 *   motivasyon?: {m1?:string,m2?:string,m3?:string}|null,
 *   startDate: string,
 * }} input
 * @returns {object} 14 bölümlük plan doküman verisi
 */
export function buildPlan90(input) {
  const answers = { ...EMPTY_ANSWER_DEFAULTS, ...(input.answers ?? {}) };
  const { scores, derived, plan: params } = input.assessment;
  const L = params.L;
  const start = input.startDate;
  const name = (input.name ?? answers.name ?? "").trim();
  const motivasyon = {
    m1: "",
    m2: "",
    m3: "",
    ...(answers.motivasyon ?? {}),
    ...(input.motivasyon ?? {}),
  };
  const degisim = Array.isArray(input.degisim)
    ? input.degisim
    : Array.isArray(answers.degisim)
      ? answers.degisim
      : [];

  const profile = PROFILES[derived.profile];
  const secondary = PROFILES[derived.secondary];
  const flags = derived.flags;
  const isBosPil = profile.id === "bos_pil";

  // bundle yt: c2 kriz/boş filtresi ve e6 kullanılabilirliği
  const yonTaslagi = flags.c2Filtered ? "" : answers.c2.trim();
  const e6Usable = answers.e6.trim() !== "" && !flags.e6Filtered;

  // Alan seçimi (bundle yt): bos_pil → beden/"Donanım", yoksa c7 ?? ogrenme
  const area = isBosPil ? "beden" : (answers.c7 ?? "ogrenme");
  const areaLabel = isBosPil ? "Donanım" : AREA_LABELS[area];
  const nextAreas = degisim.filter(
    (w, i, arr) => w !== area && w in AREA_LABELS && arr.indexOf(w) === i,
  );

  // Çekirdek eylem (bundle yt): bos_pil → $m sabit; aksi halde token-örtüşme seçimi
  const picked = isBosPil
    ? { core: withTrigger(BOS_PIL_ACTION, BOS_PIL_ACTION.trigger), alternatives: [] }
    : pickCoreAction(area, yonTaslagi, answers.d8);
  const core = picked.core;
  const esleme = eslemeSentence(core);
  const bPlan = bPlanSentence(core, profile.id, answers.d9);

  // Eksiltmeler
  const firstSub = firstSubtraction(answers, e6Usable);
  const pool = buildSubtractionPool(answers, e6Usable, L);
  const subtractions = pool.slice(0, L).map((text, i) => ({
    day: i + 1,
    date: axDate(start, i),
    text,
  }));

  // Donanım
  const donanim = donanimOptions(answers);
  const donanimNote =
    params.donanimOnceligi === "cekirdek"
      ? "Senin için Donanım Dozu, çekirdek eylemin ta kendisi."
      : params.donanimOnceligi === "kart"
        ? "Donanım Dozu kartında 4. sırada. Her gün yapılır."
        : "Donanım Dozu senin için ekstra bir madde. Enerjin yerinde.";
  const donanimGuideline =
    "Kılavuz: 7 saat uyku ve haftada 150 dk hareket [kanıt: Watson ve ark., 2015; Bull ve ark., 2020]. İlk öğünü sabit saatte yemek [model].";

  // Günlük kart
  const dailyCardRaw = buildDailyCard({
    profile,
    params,
    derived,
    core,
    esleme,
    yonTaslagi,
    firstSub,
    donanim,
  });
  const dailyCard = dailyCardRaw.map((m) => ({
    key: m.key,
    title: m.name,
    when: m.when,
    minutes: m.minutes,
    text: m.what,
    required: m.required,
  }));

  // Takvim (bundle q1: Sıfır Noktası / Yön Kilidi / Kısa Röntgen / Faz 3 /
  // Yeniden ölçüm; gün 0 tarihi = gün 1 tarihi = başlangıç)
  const milestones = [
    { day: 0, label: "Sıfır Noktası", date: start },
    { day: L, label: "Yön Kilidi", date: axDate(start, L - 1) },
    { day: SHORT_XRAY_DAY, label: "Kısa Röntgen", date: axDate(start, SHORT_XRAY_DAY - 1) },
    { day: PHASE3_START, label: "Faz 3", date: axDate(start, PHASE3_START - 1) },
    { day: TOTAL_DAYS, label: "Yeniden ölçüm", date: axDate(start, TOTAL_DAYS - 1) },
  ];

  // Kaçırma protokolü
  const missedDays = {
    one: missText(MISS_PROTOCOL[0]),
    two: missText(MISS_PROTOCOL[1]),
    three: missText(MISS_PROTOCOL[2]),
  };

  // Uygulama alanları (bundle rh × 2 + u_)
  const isSub = answers.a3.includes("is")
    ? SUBTRACTION_SOURCES.is[0]
    : answers.a3.includes("dijital")
      ? SUBTRACTION_SOURCES.dijital[0]
      : SUBTRACTION_SOURCES.is[1];
  const isCoreFull = area === "is" ? core.full : CORE_ACTIONS.is[0].full;
  const isCoreMini = area === "is" ? core.mini : CORE_ACTIONS.is[0].mini;
  const isTrig = area === "is" ? core.trigger : areaTrigger(answers, core.trigger, "kahve");
  const isNote = answers.a3.includes("is")
    ? 'Testte "iş yoğunluğu"nu işaretledin. Çıkarmaya buradan başla.'
    : "Testte iş yükünü işaretlemedin. Yine de yeni bir şey eklemeden önce eski bir şeyi çıkar.";

  const evSub = answers.a3.includes("sosyal")
    ? SUBTRACTION_SOURCES.sosyal[0]
    : answers.a3.includes("ev")
      ? SUBTRACTION_SOURCES.ev[0]
      : SUBTRACTION_SOURCES.sosyal[1];
  const evCoreFull = area === "iliskiler" ? core.full : CORE_ACTIONS.iliskiler[0].full;
  const evCoreMini = area === "iliskiler" ? core.mini : CORE_ACTIONS.iliskiler[0].mini;
  const evTrig =
    area === "iliskiler" ? core.trigger : areaTrigger(answers, core.trigger, "donus");
  const evNote =
    answers.a3.includes("ev") || answers.a3.includes("sosyal")
      ? 'Testte evi ya da sosyal hayatı yorucu diye işaretledin. İlk "hayır"ı burada söyle.'
      : "Testte evi ve sosyal hayatı işaretlemedin. Yine de ilk adım biraz yer açmak.";

  const areaSteps = (sub, coreFull, trig, mini) => [
    {
      label: "Bir şeyi çıkar",
      text: sub,
      sub: "Bir kere yapılır. İstersen geri alabilirsin.",
    },
    {
      label: "Tek işi seç",
      text: coreFull,
      sub: "Tek bir iş seç. Aklına gelen diğerlerini Bekleme Listesi'ne yaz.",
    },
    {
      label: "Her gün yap",
      text: `Her gün ${toLowerTr(ANCHOR_LABELS[trig])} anından sonra, aynı yerde: ${toLowerTr(mini)}.`,
      sub: "2 dakikalık hali de sayılır. Haftanın 7 günü yapman beklenmiyor.",
    },
  ];

  // u_: Para / Sağlık / Zihin
  const paraAction = area === "para" ? core : CORE_ACTIONS.para[0];
  const zihinAction = area === "zihin" ? core : CORE_ACTIONS.zihin[0];
  const saglikText =
    answers.b6 === "ekran" || answers.b6 === "yari"
      ? "Yatmadan 1 saat önce ekranı kapat."
      : answers.b1 === "lt6"
        ? "Yatış saatini 20 dk öne al."
        : "İlk öğünü sabit saatte ye.";
  const saglikSub =
    answers.b1 === "lt6"
      ? "Uykun 6 saatin altında. Önce uykuna bak."
      : answers.b3 === "g0"
        ? "Hiç hareket etmiyorsun. 10 dakikalık bir yürüyüş yeter."
        : "Uyku ve hareketin yerinde. Böyle devam et.";
  const ucItems = [
    {
      key: "Para",
      text: paraAction.full,
      sub: `${ANCHOR_LABELS[paraAction.trigger]} anından sonra · 2 dk: ${paraAction.mini}. ${flags.borc ? "Borcunu da hesaba kattık. Borç bu listede çıkarılacak bir madde olarak yer almaz. O ayrı bir destek konusu." : "Kullanmadığın bir aboneliğe bakmak iyi bir başlangıç."}`,
    },
    {
      key: "Sağlık",
      text: saglikText,
      sub: `${saglikSub} Burada sadece temel bakım var. Spor programı, diyet ya da hedef yok.${flags.saglik ? ` ${SAFETY_HEALTH}` : ""}`,
    },
    {
      key: "Zihin",
      text: zihinAction.full,
      sub: `${ANCHOR_LABELS[zihinAction.trigger]} anından sonra · 2 dk: ${zihinAction.mini}. Terapi ya da tedavi yerine geçmez.`,
    },
  ];

  const areas = [
    {
      key: "is",
      ...AREA_PAGE_HEADINGS.is,
      steps: areaSteps(isSub, isCoreFull, isTrig, isCoreMini),
      lead: PROFILE_AREA_NOTES[profile.id].is,
      note: isNote,
      apply: `Bugün sadece ilk adımı yap: ${isSub}`,
    },
    {
      key: "ev",
      ...AREA_PAGE_HEADINGS.ev,
      steps: areaSteps(evSub, evCoreFull, evTrig, evCoreMini),
      lead: PROFILE_AREA_NOTES[profile.id].ev,
      note: evNote,
      apply: `Bugün sadece ilk adımı yap: ${evSub}`,
    },
    {
      key: "uc",
      ...AREA_PAGE_HEADINGS.uc,
      items: ucItems,
      lead: PROFILE_AREA_NOTES[profile.id].uc,
      apply:
        "Bu üç alandan sadece birini seç ve 2 dakikalık halini bugün yap. Diğer ikisini Bekleme Listesi'ne yaz.",
    },
  ];

  // Motivasyon (bundle m_): kriz eşleşen cevap çıktıya ASLA yazılmaz.
  // (Bundle sayfada uzman-destek metnini gösterir; veri modelinde null tutuyoruz.)
  const motiv = {};
  for (const k of ["m1", "m2", "m3"]) {
    const raw = (motivasyon[k] ?? "").trim();
    motiv[k] = raw === "" || crisisMatch(raw) ? null : raw;
  }
  const axiLine = `${name ? `${name}, testte` : "Testte"} sana "Neyi bırakıyorsun?" diye sordum. Aşağıda senin cevapların var. Sonuç vaat etmiyorum. Ama bu cümleler 90 gün boyunca Sabah Sinyali'nin yanında dursun.`;
  const signLine = `${name ? `${name}, seninle` : "Seninle"} 90 gün birlikteyiz. Tek bir işe odaklanıyorsun. Kartında altı madde var, ikisi yeter.`;

  // Güvenlik satırları (bundle yt: b dizisi)
  const safetyLines = [];
  if (isBosPil) safetyLines.push(SAFETY_FATIGUE);
  if (flags.saglik) safetyLines.push(SAFETY_HEALTH);
  if (flags.e6Filtered || (flags.c2Filtered && answers.c2.trim() !== ""))
    safetyLines.push(SAFETY_EXPERT);
  safetyLines.push(DISCLAIMER);

  // Harita (bundle r_): yuk hariç en düşük puanlı boyut
  const lowestDim = DIMENSION_ORDER.filter((d) => d !== "yuk")
    .map((d) => ({ key: d, v: scores[d] }))
    .sort((a, b) => a.v - b.v)[0];
  const comments = {};
  for (const d of DIMENSION_ORDER) {
    comments[d] = {
      label: DIMENSION_INFO[d].name.split(" ")[0],
      score: scores[d],
      comment: dimensionComment(d, scores[d]),
    };
  }

  const alan = derived.alanIndeksi;
  const neg = alan <= 0;

  return {
    version: 1,
    startDate: start,

    // 1 — Kapak (bundle n_)
    cover: {
      name,
      startDate: start,
      day90Date: axDate(start, 89),
      lifeCode: { key: profile.id, name: profile.name },
      hazirZemin: derived.hazirZemin,
      hazirZeminBadge: derived.hazirZemin ? HAZIR_ZEMIN_BADGE : null,
      phase1Days: L,
      area: areaLabel,
      areaKey: area,
      nextAreas,
      coreSummary: derived.hazirZemin
        ? `${params.coreMinutes} dk · hedef ${params.ritimHedefi}`
        : `2 dk → ${params.coreMinutes} dk · hedef 5/7 → ${params.ritimHedefi}`,
      axes: { ...derived.axes },
    },

    // 2 — Kod (bundle a_)
    code: {
      runningCode: profile.runningCode,
      newCode: profile.newCode,
      comment:
        profile.id === "dolu_raf" && scores.sinyal < 50
          ? DOLU_RAF_LOW_SIGNAL_SUMMARY
          : profile.summary,
      strength: profile.strength,
      trap: profile.trap,
      apply: `Yeni cümleni bir kâğıda bir kez yaz: "${profile.newCode}" Sesli söylemene gerek yok. Yazman yeter.`,
    },

    // 3 — Alan denklemi (bundle t_)
    space: {
      kapasite: scores.kapasite,
      yuk: scores.yuk,
      alan,
      band: derived.alanBand,
      bandText: BAND_TEXT[derived.alanBand],
      lead: `${BAND_TEXT[derived.alanBand]}. Kapasiten ${scores.kapasite}, yükün ${scores.yuk}. ${neg ? NEGATIVE_SPACE_NOTE : "Yeni bir şeye yerin var. Plan bu yeri tek bir işe ayırıyor."}`,
      firstSubtraction: firstSub,
      apply: `İlk çıkaracağın şey: ${firstSub} Beş dakikadan kısa sürer. İstersen sonra geri alabilirsin.`,
    },

    // 4 — Yaşam Kodu haritası (bundle r_)
    map: {
      axes: { ...derived.axes },
      lowest: {
        key: lowestDim.key,
        label: DIMENSION_INFO[lowestDim.key].name.split(" ")[0],
        comment: dimensionComment(lowestDim.key, scores[lowestDim.key]),
      },
      comments,
      secondary: { key: secondary.id, name: secondary.name },
      apply:
        'Bu akşam tek satır yaz: "Bugün beni en çok yoran şey ___ oldu." Her yazdığın satır Gözlem puanını artırır.',
    },

    // 5 — Eksiltme Listesi · Faz 1 (bundle i_ + Nb)
    subtractions,

    // 6 — Çekirdek eylem + Donanım (bundle l_)
    core: {
      area,
      areaLabel,
      actionFull: core.full,
      actionMini: core.mini,
      anchor: {
        key: core.trigger,
        label: core.triggerLabel,
        after: ANCHOR_PHRASES[core.trigger].after,
        where: ANCHOR_PHRASES[core.trigger].where,
      },
      eslemeSentence: esleme,
      bPlan,
      alternatives: picked.alternatives,
      fullFrom: { day: L + 1, date: axDate(start, L) },
      coreMinutes: params.coreMinutes,
      ritimHedefi: params.ritimHedefi,
      donanim: { options: donanim, note: donanimNote, guideline: donanimGuideline },
      waitingList: isBosPil && yonTaslagi ? [yonTaslagi] : [],
    },

    // 7 — Faz takvimi (bundle s_ + q1)
    calendar: {
      milestones,
      phases: buildPhases(L),
      apply: `Takvimine iki tarih yaz: Yön Kilidi ${axDate(start, L - 1)} ve Gün 90 ${axDate(start, 89)}. Yön Kilidi gününde baştan seçim yapmazsın. Elindeki taslağı onaylarsın.`,
    },

    // 8 — Günlük Kod Kartı (bundle o_ + Sb)
    dailyCard,

    // 9 — Kaçırma protokolü (bundle c_ + Qd)
    missedDays,

    // 10/11/12 — Uygulama alanları (bundle rh + u_)
    areas,

    // 13 — Motivasyon (bundle m_)
    motivation: {
      questions: { ...MOTIVATION_QUESTIONS },
      ...motiv,
      axiLine,
      signLine,
    },

    // 14 — Kaynaklar + dürüstlük (bundle h_)
    honesty: {
      text: HONESTY_TEXT,
      helixNote: HONESTY_HELIX_NOTE,
      refs: [...REFERENCES],
      disclaimer: DISCLAIMER,
      testNote: TEST_NOTE,
      safetyLines,
    },

    // Bayraklar (derive.flags geçişi; borc = "destek konusu" bayrağı)
    flags: { ...flags },
  };
}
