// src/logic/questions.js
// AXIOM'un 31 soruluk değerlendirme verisi ve yanıt doğrulama yardımcıları.
// Veriler prototype/index.html'den (satır ~102-106) BİREBİR taşınmıştır —
// soru metinleri, id'ler ve seçenek değerleri karakteri karakterine aynıdır.

/** 31 soruluk değerlendirme (AXI_QUESTIONS). */
export const AXI_QUESTIONS = [
  {
    "id": "a1",
    "section": "A",
    "kind": "single",
    "story": "Selin 34 yaşında. \"Günün nasıldı?\" diye sorunca ne diyeceğini bilemiyor.",
    "text": "Günün genelde nasıl geçiyor?",
    "options": [
      {
        "value": "sakin",
        "label": "Sakin",
        "icon": "leaf"
      },
      {
        "value": "dolu",
        "label": "Dolu",
        "icon": "layers"
      },
      {
        "value": "daginik",
        "label": "Dağınık",
        "icon": "scribble"
      },
      {
        "value": "tasmis",
        "label": "Fazlasıyla dolu",
        "icon": "wave"
      },
      {
        "value": "bos",
        "label": "Boş",
        "icon": "moon"
      }
    ]
  },
  {
    "id": "a2",
    "section": "A",
    "kind": "scale",
    "text": "Akşam \"bugün hiçbir şeye yetişemedim\" dediğin olur mu?",
    "anchors": [
      "Hiç",
      "Her akşam"
    ]
  },
  {
    "id": "a3",
    "section": "A",
    "kind": "grid",
    "text": "Şu an seni neler yoruyor?",
    "sub": "Birden fazla seçebilirsin.",
    "options": [
      {
        "value": "is",
        "label": "İş yoğunluğu",
        "icon": "calendar"
      },
      {
        "value": "ev",
        "label": "Ev işleri ve bakım",
        "icon": "home"
      },
      {
        "value": "yarim",
        "label": "Yarım kalmış projeler",
        "icon": "scribble"
      },
      {
        "value": "borc",
        "label": "Borç ve para sıkıntısı",
        "icon": "wallet"
      },
      {
        "value": "sosyal",
        "label": "Başkalarına verdiğin sözler",
        "icon": "users"
      },
      {
        "value": "dijital",
        "label": "Telefon ve bildirimler",
        "icon": "bell"
      },
      {
        "value": "ortam",
        "label": "Dağınık ortam",
        "icon": "layers"
      },
      {
        "value": "saglik",
        "label": "Sağlık",
        "icon": "shield"
      }
    ],
    "noneLabel": "Hiçbiri",
    "axiComment": true
  },
  {
    "id": "a4",
    "section": "A",
    "kind": "scale",
    "text": "Gün içinde telefon seni ne sık bölüyor?",
    "anchors": [
      "Neredeyse hiç",
      "Sürekli"
    ]
  },
  {
    "id": "a6",
    "section": "A",
    "kind": "scale",
    "text": "Dün öğleden sonra ne yaptığını hatırlıyor musun?",
    "anchors": [
      "Hiç hatırlamıyorum",
      "Çok iyi hatırlıyorum"
    ]
  },
  {
    "id": "a7",
    "section": "A",
    "kind": "single",
    "story": "Murat 47 yaşında. Takviminde tek bir dişçi randevusu var. Onu da eşi yazmış.",
    "text": "Son 30 günde kendinle ilgili bir şey not ettin mi?",
    "sub": "Defter, takvim, telefon ya da buzdolabındaki bir kâğıt. Hepsi sayılır.",
    "options": [
      {
        "value": "hayir",
        "label": "Hayır, hiç"
      },
      {
        "value": "birkac",
        "label": "Birkaç kez"
      },
      {
        "value": "haftada",
        "label": "Haftada birkaç kez"
      },
      {
        "value": "hergun",
        "label": "Hemen her gün"
      }
    ]
  },
  {
    "id": "b1",
    "section": "B",
    "kind": "single",
    "text": "Hafta içi bir gecede kaç saat uyuyorsun?",
    "options": [
      {
        "value": "lt6",
        "label": "6 saatten az"
      },
      {
        "value": "h6_7",
        "label": "6–7 saat"
      },
      {
        "value": "h7_8",
        "label": "7–8 saat"
      },
      {
        "value": "h8p",
        "label": "8 saat ve üzeri"
      }
    ],
    "axiComment": true
  },
  {
    "id": "b2",
    "section": "B",
    "kind": "scale",
    "text": "Sabah uyandığında kendini nasıl hissediyorsun?",
    "anchors": [
      "Hep yorgun",
      "Hep dinlenmiş"
    ]
  },
  {
    "id": "b3",
    "section": "B",
    "kind": "single",
    "text": "Haftada kaç gün en az 20 dakika hareket ediyorsun?",
    "sub": "Durağa yürümek de sayılır.",
    "options": [
      {
        "value": "g0",
        "label": "Hiç"
      },
      {
        "value": "g1_2",
        "label": "1–2 gün"
      },
      {
        "value": "g3_4",
        "label": "3–4 gün"
      },
      {
        "value": "g5p",
        "label": "5 gün ve üzeri"
      }
    ]
  },
  {
    "id": "b4",
    "section": "B",
    "kind": "scale",
    "text": "Yemeklerini her gün aynı saatlerde mi yersin?",
    "anchors": [
      "Hep farklı saatte",
      "Hep aynı saatte"
    ]
  },
  {
    "id": "b6",
    "section": "B",
    "kind": "single",
    "story": "Deniz 29 yaşında. \"On dakika bakıp yatarım\" dedi. Saat gece bir buçuk, hâlâ telefonda.",
    "text": "Yatmadan önceki son bir saatte ne yaparsın?",
    "options": [
      {
        "value": "ekran",
        "label": "Telefona ya da ekrana bakarım",
        "icon": "phone"
      },
      {
        "value": "yari",
        "label": "Biraz ekran, biraz başka şey",
        "icon": "moon"
      },
      {
        "value": "ekransiz",
        "label": "Ekrana bakmam",
        "icon": "bed"
      }
    ]
  },
  {
    "id": "b7",
    "section": "B",
    "kind": "single",
    "text": "Günün hangi saatinde kafan en açık?",
    "sub": "Planını bu saate göre kuracağız.",
    "options": [
      {
        "value": "sabah_erken",
        "label": "Sabah erken",
        "icon": "sun"
      },
      {
        "value": "ogleden_once",
        "label": "Öğleden önce",
        "icon": "clock"
      },
      {
        "value": "ogleden_sonra",
        "label": "Öğleden sonra",
        "icon": "clock"
      },
      {
        "value": "aksam",
        "label": "Akşam",
        "icon": "moon"
      }
    ]
  },
  {
    "id": "c1",
    "section": "C",
    "kind": "single",
    "text": "Şu an değiştirmek istediğin kaç şey var?",
    "options": [
      {
        "value": "bir",
        "label": "Bir tane"
      },
      {
        "value": "iki_uc",
        "label": "2–3"
      },
      {
        "value": "dort_alti",
        "label": "4–6"
      },
      {
        "value": "sayamam",
        "label": "Sayamayacağım kadar çok"
      }
    ]
  },
  {
    "id": "c2",
    "section": "C",
    "kind": "text",
    "text": "90 gün sonra tek bir şey değişse, ne olsun isterdin?",
    "sub": "Bir cümle yeter. Bu cümle planında hedefin olarak yazılır.",
    "required": true,
    "maxLength": 140,
    "axiComment": true
  },
  {
    "id": "c3",
    "section": "C",
    "kind": "scale",
    "text": "Bu senin için neden önemli? İki cümleyle anlatabilir misin?",
    "anchors": [
      "Anlatamam",
      "Hemen anlatırım"
    ]
  },
  {
    "id": "c4",
    "section": "C",
    "kind": "scale",
    "text": "Bir şeye başlayıp iki hafta sonra başka bir şeye geçer misin?",
    "anchors": [
      "Hiç",
      "Hep öyle yaparım"
    ]
  },
  {
    "id": "c5",
    "section": "C",
    "kind": "single",
    "story": "Ayşe 52 yaşında. Yazacağı kitabın kapağını bile hazırlattı. İlk sayfası hâlâ boş.",
    "text": "Hedefin için en çok ne yapıyorsun?",
    "options": [
      {
        "value": "hayal",
        "label": "Sonucu hayal ediyorum",
        "icon": "sparkle"
      },
      {
        "value": "plan",
        "label": "Plan yapıyorum",
        "icon": "edit"
      },
      {
        "value": "adim",
        "label": "Küçük adımlar atıyorum",
        "icon": "step"
      },
      {
        "value": "hic",
        "label": "Pek bir şey yapmıyorum",
        "icon": "x"
      }
    ]
  },
  {
    "id": "c6",
    "section": "C",
    "kind": "single",
    "text": "Bu hedefi gerçekten kim istiyor?",
    "options": [
      {
        "value": "benim",
        "label": "Ben istiyorum"
      },
      {
        "value": "cevre",
        "label": "Çevrem bekliyor"
      },
      {
        "value": "emin_degil",
        "label": "Emin değilim"
      }
    ]
  },
  {
    "id": "c7",
    "section": "C",
    "kind": "single",
    "text": "İlk 90 günde hangisiyle başlayalım?",
    "sub": "Sadece birini seç. Diğerleri sonra gelir.",
    "options": [
      {
        "value": "is",
        "label": "İş ve kariyer",
        "icon": "target"
      },
      {
        "value": "beden",
        "label": "Beden ve sağlık",
        "icon": "run"
      },
      {
        "value": "para",
        "label": "Para",
        "icon": "wallet"
      },
      {
        "value": "iliskiler",
        "label": "İlişkiler",
        "icon": "users"
      },
      {
        "value": "ogrenme",
        "label": "Öğrenme ve üretme",
        "icon": "book"
      },
      {
        "value": "zihin",
        "label": "Zihin ve huzur",
        "icon": "leaf"
      }
    ]
  },
  {
    "id": "d1",
    "section": "D",
    "kind": "single",
    "text": "Bir alışkanlığı 60 günden uzun sürdürdüğün oldu mu?",
    "sub": "Spor, yazı yazmak, erken kalkmak. Ne olursa olur.",
    "options": [
      {
        "value": "hic",
        "label": "Hiç"
      },
      {
        "value": "bir",
        "label": "Bir kez"
      },
      {
        "value": "birkac",
        "label": "Birkaç kez"
      },
      {
        "value": "sik",
        "label": "Sık sık"
      }
    ]
  },
  {
    "id": "d2",
    "section": "D",
    "kind": "single",
    "story": "Kerem 38 yaşında. Kırk gün her sabah koştu. Bir sabah yağmur yağdı, o günden beri koşmuyor.",
    "text": "Bir günü kaçırınca ne yaparsın?",
    "options": [
      {
        "value": "biraktim",
        "label": "Genelde bırakırım"
      },
      {
        "value": "sucluluk",
        "label": "Kendimi suçlarım, zor devam ederim"
      },
      {
        "value": "devam",
        "label": "Ertesi gün devam ederim"
      },
      {
        "value": "farketmem",
        "label": "Kaçırdığımı fark etmem bile"
      }
    ],
    "axiComment": true
  },
  {
    "id": "d3",
    "section": "D",
    "kind": "scale",
    "text": "\"Tam yapamayacaksam hiç yapmam.\" Sen de böyle misin?",
    "anchors": [
      "Hiç değilim",
      "Tam olarak öyleyim"
    ]
  },
  {
    "id": "d5",
    "section": "D",
    "kind": "scale",
    "text": "Sabahların hep aynı sırayla mı geçiyor?",
    "anchors": [
      "Her sabah farklı",
      "Hep aynı sırayla"
    ]
  },
  {
    "id": "d6",
    "section": "D",
    "kind": "single",
    "story": "Ece 25 yaşında. Ocakta bir İspanyolca uygulaması indirdi. Dokuz aydır bir kez bile açmadı.",
    "text": "Yeni bir şeye genelde ne zaman başlarsın?",
    "options": [
      {
        "value": "vakit",
        "label": "Vakit bulunca"
      },
      {
        "value": "hafta",
        "label": "Bu hafta bir ara"
      },
      {
        "value": "gun_saat",
        "label": "Belli bir gün ve saatte"
      },
      {
        "value": "aliskanlik",
        "label": "Her gün yaptığım bir şeyin hemen ardından"
      }
    ],
    "axiComment": true
  },
  {
    "id": "d8",
    "section": "D",
    "kind": "grid",
    "text": "Hangileri her gün aşağı yukarı aynı saatte oluyor?",
    "sub": "Birden fazla seçebilirsin. Yeni alışkanlığını bunlardan birinin ardına koyacağız.",
    "options": [
      {
        "value": "kahve",
        "label": "Sabah kahvesi/çayı",
        "icon": "cup"
      },
      {
        "value": "gidis",
        "label": "İşe ya da okula gidiş",
        "icon": "arrowRight"
      },
      {
        "value": "ogle",
        "label": "Öğle yemeği",
        "icon": "sun"
      },
      {
        "value": "donus",
        "label": "Eve dönüş",
        "icon": "home"
      },
      {
        "value": "yatis",
        "label": "Yatış",
        "icon": "bed"
      }
    ],
    "noneLabel": "Hiçbirinin saati belli değil"
  },
  {
    "id": "d9",
    "section": "D",
    "kind": "single",
    "text": "Bir şeyi en çok ne yüzünden yarıda bırakırsın?",
    "options": [
      {
        "value": "dolu_raf",
        "label": "Yoğun bir hafta",
        "icon": "calendar"
      },
      {
        "value": "bos_pil",
        "label": "Hevesimin kaçması",
        "icon": "battery"
      },
      {
        "value": "otopilot",
        "label": "Unutmak",
        "icon": "eye"
      },
      {
        "value": "hep_bastan",
        "label": "Mükemmel yapamamak",
        "icon": "loop"
      },
      {
        "value": "daginik_sinyal",
        "label": "Aklıma yeni bir şey gelmesi",
        "icon": "sparkle"
      },
      {
        "value": "hazir_olunca",
        "label": "Doğru anı beklemek",
        "icon": "clock"
      }
    ]
  },
  {
    "id": "e1",
    "section": "E",
    "kind": "single",
    "story": "Cem 41 yaşında. Her pazartesi \"bu hafta başlıyorum\" diyor. Her hafta aynı cümle.",
    "text": "Bu cümlelerden hangisini kendine sık söylersin?",
    "options": [
      {
        "value": "dolu_raf",
        "label": "\"Önce şunları bitireyim\"",
        "icon": "layers"
      },
      {
        "value": "daginik_sinyal",
        "label": "\"Hepsini aynı anda halledebilirim\"",
        "icon": "sparkle"
      },
      {
        "value": "hazir_olunca",
        "label": "\"Hazır olunca başlarım\"",
        "icon": "clock"
      },
      {
        "value": "bos_pil",
        "label": "\"Enerjim olunca yaparım\"",
        "icon": "battery"
      },
      {
        "value": "hep_bastan",
        "label": "\"Bir gün kaçırdım, her şey bozuldu\"",
        "icon": "loop"
      },
      {
        "value": "otopilot",
        "label": "\"Zaman nereye gidiyor bilmiyorum\"",
        "icon": "eye"
      }
    ],
    "axiComment": true
  },
  {
    "id": "e2",
    "section": "E",
    "kind": "scale",
    "text": "Değişmek için hep yeni bir şey mi eklersin? Uygulama, kurs, plan gibi.",
    "anchors": [
      "Hiç",
      "Hep öyle"
    ]
  },
  {
    "id": "e4",
    "section": "E",
    "kind": "single",
    "story": "Zeynep 31 yaşında. \"Haftan nasıldı?\" diye sorunca omuz silkip \"Geçti işte\" diyor.",
    "text": "Hafta bitince haftanın nasıl geçtiğine bakar mısın?",
    "options": [
      {
        "value": "hayir",
        "label": "Hayır, bakmam"
      },
      {
        "value": "zihin",
        "label": "Kafamda bir düşünürüm"
      },
      {
        "value": "not",
        "label": "Bir iki not alırım"
      },
      {
        "value": "rakam",
        "label": "Rakamlara bakarım"
      }
    ]
  },
  {
    "id": "e5",
    "section": "E",
    "kind": "scale",
    "text": "Yeni bir şeye başlarken \"bunun için neyi bırakayım?\" diye düşünür müsün?",
    "anchors": [
      "Hiç",
      "Hep düşünürüm"
    ]
  },
  {
    "id": "e6",
    "section": "E",
    "kind": "text",
    "text": "Bırakmak isteyip bırakamadığın bir şey var mı?",
    "sub": "İstersen boş bırakabilirsin. Tek kelime de yeter.",
    "required": false,
    "maxLength": 140
  }
];

/** Boş yanıt şablonu (AXI_EMPTY). */
export const AXI_EMPTY = {
  "consent18": false,
  "consentData": false,
  "a1": null,
  "a2": null,
  "a3": [],
  "a4": null,
  "a5": null,
  "a6": null,
  "a7": null,
  "b1": null,
  "b2": null,
  "b3": null,
  "b4": null,
  "b5": null,
  "b6": null,
  "b7": null,
  "c1": null,
  "c2": "",
  "c3": null,
  "c4": null,
  "c5": null,
  "c6": null,
  "c7": null,
  "d1": null,
  "d2": null,
  "d3": null,
  "d4": null,
  "d5": null,
  "d6": null,
  "d7": null,
  "d8": [],
  "d9": null,
  "e1": null,
  "e2": null,
  "e3": null,
  "e4": null,
  "e5": null,
  "e6": "",
  "name": "",
  "motivasyon": {
    "m1": "",
    "m2": "",
    "m3": ""
  },
  "axi": [],
  "profil": {
    "yas": null,
    "cinsiyet": null,
    "meslek": null,
    "yasam": null,
    "sosyal": null
  },
  "degisim": []
};

/** Yaşam kodu profilleri (AXI_PROFILES). */
export const AXI_PROFILES = {
  "dolu_raf": {
    "name": "Dolu Raf",
    "newCode": "Önce yer açarım, sonra başlarım.",
    "runningCode": "Önce şunları bitireyim, sonra başlarım."
  },
  "daginik_sinyal": {
    "name": "Dağınık Sinyal",
    "newCode": "90 gün tek hedef. Gerisi Bekleme Listesi'nde.",
    "runningCode": "Hepsini aynı anda halledebilirim."
  },
  "hazir_olunca": {
    "name": "Hazır Olunca",
    "newCode": "Bugün küçük bir adımla başlarım.",
    "runningCode": "Hazır olunca başlarım."
  },
  "bos_pil": {
    "name": "Boş Pil",
    "newCode": "Enerjiyi beklemem, üretirim.",
    "runningCode": "Enerjim olunca yaparım."
  },
  "hep_bastan": {
    "name": "Hep Baştan",
    "newCode": "Bir gün kaçırırsam ertesi gün devam ederim.",
    "runningCode": "Bir gün kaçırdıysam bozuldu."
  },
  "otopilot": {
    "name": "Otopilot",
    "newCode": "Neye düzenli bakarsam onu değiştirebilirim.",
    "runningCode": "Zaman nereye gidiyor, bilmiyorum."
  }
};

/** Bölüm başlıkları (AXI_SECTIONS). */
export const AXI_SECTIONS = {
  "A": "Günün ve yükün",
  "B": "Kapasiten ve düzenin",
  "C": "Kendi yönün",
  "D": "Tekrar ve başlangıç anın",
  "E": "Bakışın ve gözlemin"
};

/** Radar grafiği eksenleri (AXI_AXES). */
export const AXI_AXES = [
  [
    "hafiflik",
    "Hafiflik"
  ],
  [
    "kapasite",
    "Kapasite"
  ],
  [
    "sinyal",
    "Sinyal"
  ],
  [
    "ritim",
    "Ritim"
  ],
  [
    "esleme",
    "Eşleme"
  ],
  [
    "gozlem",
    "Gözlem"
  ]
];

/**
 * Tek bir sorunun yanıtı geçerli/yeterli mi? (prototipteki answerOK)
 * @param {object} q AXI_QUESTIONS öğesi
 * @param {object} answers yanıt haritası
 * @returns {boolean}
 */
export function answerOK(q, answers) {
  const v = answers[q.id];
  return q.kind === "text"
    ? !q.required || (typeof v === "string" && v.trim().length > 0)
    : q.kind === "grid"
      ? Array.isArray(v)
      : v !== undefined;
}

/**
 * 31 sorunun tamamı yanıtlanmış mı? (prototipteki assessmentComplete)
 * @param {object} answers
 * @returns {boolean}
 */
export function assessmentComplete(answers) {
  return AXI_QUESTIONS.every((q) => answerOK(q, answers));
}

/**
 * Ham yanıt nesnesini soru tanımlarına göre temizler. (prototipteki cleanAnswers)
 * Geçersiz tipte/değerde yanıtlar atılır; metinler maxLength ile kırpılır.
 * @param {unknown} raw
 * @returns {object} temiz yanıtlar
 */
export function cleanAnswers(raw) {
  const out = {};
  if (!raw || typeof raw !== "object") return out;
  for (const q of AXI_QUESTIONS) {
    const v = raw[q.id];
    if (q.kind === "scale" && Number.isInteger(v) && v >= 1 && v <= 5) out[q.id] = v;
    else if (q.kind === "single" && q.options.some((o) => o.value === v)) out[q.id] = v;
    else if (q.kind === "grid" && Array.isArray(v))
      out[q.id] = [...new Set(v.filter((x) => q.options.some((o) => o.value === x)))];
    else if (q.kind === "text" && typeof v === "string") out[q.id] = v.slice(0, q.maxLength || 140);
  }
  return out;
}
