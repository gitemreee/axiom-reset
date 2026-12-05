/**
 * AXI rehber modu — kurala dayalı yanıt motoru (SAF, test edilir).
 * Bu bir yapay zekâ modeli DEĞİLDİR: yazılanı anahtar kelimelerle bir niyete eşler
 * ve kullanıcının kendi verisinden (plan, günlük işaretler, motivasyon cümleleri)
 * kısa yanıtlar kurar. Kriz ifadeleri her zaman önce yakalanır ve 182 / 112'ye yönlendirilir.
 */
import { crisisMatch } from './crisis.js';
import { MENTOR_TOPICS, DISCLAIMERS } from '../content/strings.js';

export const QUICK = [
  { key: 'plan', label: 'Bugünü planla' },
  { key: 'week', label: 'Bu hafta analiz et' },
  { key: 'motiv', label: 'Beni toparla' },
  { key: 'update', label: 'Planı bana göre güncelle' },
  { key: 'simplify', label: 'Hedefimi sadeleştir' }
];

const KEYWORDS = {
  plan: ['planla', 'plan yap', 'bugün ne', 'ne yapmalı', 'nereden başla'],
  motiv: ['motivasyon', 'isteksiz', 'moral', 'hevesim', 'canım istemiyor', 'enerjim yok', 'bıktım'],
  update: ['güncelle', 'değiştir', 'programı', 'zor geliyor', 'çok zor', 'kolaylaştır'],
  simplify: ['sadeleştir', 'basitleştir', 'hedefim net değil', 'kafam karışık'],
  week: ['hafta', 'analiz', 'rapor', 'nasıl gidiyor', 'ilerleme'],
  odak: ['odak', 'dikkat', 'konsantr', 'dağınık'],
  birakma: ['bırakıyorum', 'yarım', 'devam edemiyorum', 'sürdüremiyorum'],
  zaman: ['zaman', 'vakit', 'yoğun', 'meşgul'],
  cokhedef: ['çok hedef', 'her şeyi', 'hepsini'],
  basari: ['başarı', 'yetersiz', 'kıyasl'],
  erteleme: ['ertel', 'sonraya', 'üşen', 'son dakika'],
  sosyalmedya: ['instagram', 'tiktok', 'sosyal medya', 'youtube', 'telefon', 'kaydır'],
  uyku: ['uyku', 'uyuyam', 'uykusuz', 'gece geç', 'yorgun']
};

const lower = (t) => String(t || '').toLocaleLowerCase('tr-TR');

/** Serbest metni niyete eşler. Kriz her zaman önceliklidir. */
export function axiIntent(text) {
  const t = lower(text).trim();
  if (!t) return null;
  if (crisisMatch(text)) return 'crisis';
  let best = null, hits = 0;
  for (const [key, words] of Object.entries(KEYWORDS)) {
    const n = words.filter((w) => t.includes(w)).length;
    if (n > hits) { best = key; hits = n; }
  }
  return best || 'unknown';
}

/**
 * Niyet + bağlam → yanıt. ctx: { name, goal, day, phaseLabel, core:{full,mini}, subtraction,
 * insight:{lines,focus,energy,evening,momentum:{score,label,trend}}, motivations:[], finished }
 * Dönüş: { text, lines?, suggest?, link?:{label, path} }
 */
export function axiReply(intent, ctx = {}) {
  const ins = ctx.insight || { lines: [], focus: 0, energy: 0, evening: 0, momentum: { score: 0, label: 'Başlıyor', trend: 'start' } };
  const mini = ctx.core?.mini || 'en küçük hâli, 2 dakika';
  const full = ctx.core?.full || 'sana ait küçük bir eylem';
  switch (intent) {
    case 'crisis':
      return { text: DISCLAIMERS.crisis, crisis: true };
    case 'plan':
      return {
        text: ctx.day ? `Gün ${ctx.day} için sade bir plan:` : 'Bugün için sade bir plan:',
        lines: [
          'Sabah: güne tek bir sinyalle başla (su, ışık ya da kısa bir esneme).',
          ctx.subtraction ? `Alan aç: ${ctx.subtraction}` : `Ana odak: ${full}`,
          `Zor gelirse: ${mini}`,
          'Akşam: günü tek cümleyle not et.'
        ],
        link: { label: 'Bugün ekranına git', path: '/bugun' }
      };
    case 'motiv': {
      const own = (ctx.motivations || []).filter(Boolean);
      const lead = ins.momentum.trend === 'down'
        ? 'Son günler biraz yavaşladı. Bu bir kopuş değil; ritim bazen böyle dalgalanır.'
        : 'Motivasyon gelip gider; seni taşıyan şey küçük ve sabit adımlar.';
      return {
        text: lead,
        lines: own.length ? own.slice(0, 2).map((m) => `Kendi cümlen: “${m}”`) : ['Bugün yalnızca 2 dakikalık sürüm yeter. Zincir böyle korunur.'],
        suggest: mini
      };
    }
    case 'update': {
      const lines = [];
      if (ins.focus < 50) lines.push(`Bu hafta ana odağı küçült: ${mini}.`);
      else lines.push('Ana odağın düzenli görünüyor; aynı saatte sürdürmek yeterli.');
      if (ins.evening < 40) lines.push('Akşam gözlemini tek cümleye indir; uzun yazmak zorunda değilsin.');
      if (ins.energy < 30) lines.push('Gününe kısa bir öz bakım adımı ekle: 5 dakikalık yürüyüş ya da su molası.');
      if (ctx.finished) lines.push('90 gün tamamlandı. Yeniden ölçüm, yeni planını çıkarır.');
      return {
        text: 'Rehber modda planını kendim yeniden yazmıyorum; işaretlerine bakarak şu ayarları öneriyorum:',
        lines,
        link: ctx.finished ? { label: 'Yeniden ölç', path: '/kesif' } : { label: 'Programı aç', path: '/program' }
      };
    }
    case 'simplify': {
      const g = String(ctx.goal || '').trim();
      return {
        text: 'Hedefi küçültmek vazgeçmek değil; ona giden yolu görünür yapmaktır.',
        lines: [
          g ? `Yönün: “${g.length > 120 ? g.slice(0, 117) + '…' : g}”` : 'Yönünü tek cümleye indir: “90 gün sonra tek bir şey değişmiş olsa, şu olsun: …”',
          `Bu hafta yalnızca şuna bak: ${full}.`,
          'Diğer hedefler silinmez; bekleme listesine alınır.'
        ],
        suggest: mini
      };
    }
    case 'week':
      return {
        text: `Momentumun ${ins.momentum.score}/100 · ${ins.momentum.label.toLocaleLowerCase('tr-TR')}.`,
        lines: [...ins.lines, `Son 7 gün: ana odak %${ins.focus}, enerji %${ins.energy}, akşam gözlemi %${ins.evening}.`],
        link: { label: 'İlerlemeyi aç', path: '/ilerleme' }
      };
    case 'unknown':
      return {
        text: 'Bunu rehber modda tam anlayamayabilirim. Aşağıdaki konulardan biri yakınsa oradan ilerleyelim.',
        showTopics: true
      };
    default: {
      const t = MENTOR_TOPICS.find((x) => x.key === intent);
      if (t) return { text: t.reply, suggest: t.suggest };
      return { text: 'Buradayım. Bugün küçük olan yeter.' };
    }
  }
}
