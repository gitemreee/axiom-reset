/**
 * Uygulama içi gelişim göstergeleri (AXIOM 2.0). SAF fonksiyonlar — test edilir.
 *
 * Bunlar bilimsel ölçüm DEĞİLDİR: kullanıcının kendi işaretlerinden (günlük kayıtlar)
 * hesaplanan özet göstergelerdir. Arayüz bunu her yerde belirtir.
 *
 * Günlük kayıt bayrakları: morning (sabah sinyali), subtract (eksiltme), core (çekirdek),
 * care (enerji ve öz bakım), evening (akşam gözlemi), evidence (kanıt), mini, postponed.
 */
import { axDate, axDay, dayState } from './journey.js';

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null);

/** Bir günün puanı: tamam = 1, kısmi = 0.5, yok = 0. */
export function dayScore(log) {
  const s = dayState(log);
  return s === 'done' ? 1 : s === 'partial' ? 0.5 : 0;
}

/** today dahil son n günün tarihleri (eskiden yeniye). */
export function lastDays(today, n) {
  return Array.from({ length: n }, (_, i) => axDate(today, i - (n - 1)));
}

/**
 * Son n günün puan serisi. Başlangıçtan önceki günler null (sayılmaz);
 * bugün henüz kaydedilmediyse ve boşsa da null (gün bitmedi, cezalandırılmaz).
 */
export function scoreSeries(logs, today, n, start) {
  return lastDays(today, n).map((d) => {
    if (start && d < start) return null;
    const log = logs[d];
    if (d === today && !log) return null;
    return dayScore(log);
  });
}

const TREND_LABEL = { up: 'Yükseliyor', steady: 'Dengede', down: 'Yavaşladı', start: 'Başlıyor' };

/**
 * Momentum: son 7 günün ağırlıklı ortalaması (yakın günler daha ağır) × 100
 * ve yön (son 3 gün ↔ önceki 4 gün).
 */
export function momentum(logs, today, start) {
  const s = scoreSeries(logs, today, 7, start);
  let num = 0, den = 0;
  s.forEach((v, i) => { if (v !== null) { num += v * (i + 1); den += i + 1; } });
  const score = den ? Math.round((num / den) * 100) : 0;
  const recent = avg(s.slice(4).filter((v) => v !== null));
  const prev = avg(s.slice(0, 4).filter((v) => v !== null));
  let trend = 'start';
  if (recent !== null && prev !== null) {
    trend = recent - prev > 0.15 ? 'up' : prev - recent > 0.15 ? 'down' : 'steady';
  }
  return { score, trend, label: TREND_LABEL[trend], series: s };
}

/** İstikrar: pencere içinde (en çok n gün, başlangıçtan beri) tamamlanan gün oranı. */
export function consistency(logs, today, start, n = 30) {
  const s = scoreSeries(logs, today, n, start).filter((v) => v !== null);
  if (!s.length) return { rate: 0, done: 0, days: 0 };
  const done = s.filter((v) => v === 1).length;
  return { rate: Math.round((done / s.length) * 100), done, days: s.length };
}

/** Belirli bir bayrağın son n gündeki oranı (0–100). */
export function flagRate(logs, today, start, flag, n = 7) {
  const days = lastDays(today, n).filter((d) => !(start && d < start) && !(d === today && !logs[d]));
  if (!days.length) return 0;
  return Math.round((days.filter((d) => logs[d]?.[flag]).length / days.length) * 100);
}

/**
 * Kimlik Değişim Endeksi: başlangıçtan beri tamamlanan günler ve "kanıt satırı"
 * yazılan günlerin, geçen güne oranı. Yeni kimliğin ne sıklıkla eyleme döküldüğünü özetler.
 */
export function identityShift(logs, today, start) {
  const elapsed = start ? Math.min(axDay(start, today), 90) : 0;
  if (!elapsed) return 0;
  let done = 0, evidence = 0;
  for (const [d, l] of Object.entries(logs)) {
    if (d < start || d > today) continue;
    if (dayState(l) === 'done') done++;
    if (l.evidence) evidence++;
  }
  return Math.round(clamp01((done * 0.6 + evidence * 0.4) / elapsed) * 100);
}

/**
 * Altı boyut. Başlangıç = değerlendirme eksenleri (0–100). Şimdi = başlangıç +
 * son 14 günün ilgili pratiği ile güncellenen tahmini gösterge (en çok kalan
 * açığın yarısı kadar). Yeniden ölçüm 90. günde yapılır.
 */
export const DIMENSIONS = [
  { key: 'hafiflik', label: 'Zihin', flag: 'subtract' },
  { key: 'kapasite', label: 'Enerji', flag: 'care' },
  { key: 'sinyal', label: 'Odak', flag: 'morning' },
  { key: 'ritim', label: 'Disiplin', flag: 'core' },
  { key: 'esleme', label: 'Rutin', flag: 'core' },
  { key: 'gozlem', label: 'Farkındalık', flag: 'evening' }
];

export function dimensions(axes, logs, today, start) {
  return DIMENSIONS.map((d) => {
    const base = Math.round(Number(axes?.[d.key]) || 0);
    const rate = flagRate(logs, today, start, d.flag, 14) / 100;
    const now = Math.round(Math.min(100, base + (100 - base) * 0.5 * rate));
    return { key: d.key, label: d.label, base, now };
  });
}

/** 90 segmentlik DNA merdiveni: her gün için durum. */
export function ladder(logs, start, today) {
  const cur = start ? axDay(start, today) : 0;
  return Array.from({ length: 90 }, (_, i) => {
    const day = i + 1;
    if (!start || day > cur) return 'future';
    const st = dayState(logs[axDate(start, i)]);
    if (day === cur && st === 'none') return 'today';
    return st;
  });
}

/** Haftalık özet cümleleri (rehber mod — kurala dayalı, AI değil). */
export function weeklyInsight(logs, today, start) {
  const m = momentum(logs, today, start);
  const focus = flagRate(logs, today, start, 'core', 7);
  const energy = flagRate(logs, today, start, 'care', 7);
  const evening = flagRate(logs, today, start, 'evening', 7);
  const lines = [];
  if (m.trend === 'start') lines.push('İlk günlerindesin. Ritmi kurmak için çekirdek adımın yeterli.');
  else if (m.trend === 'up') lines.push('Son günlerde ritmin yükseliyor. Aynı saatte devam etmek bu ivmeyi korur.');
  else if (m.trend === 'down') lines.push('Son üç gün biraz yavaşladı. Bu normal; 2 dakikalık sürüm zinciri korur.');
  else lines.push('Ritmin dengede. Küçük ve düzenli devam etmek en güçlü stratejidir.');
  if (focus >= 70 && evening < 40) lines.push('Çekirdek adımın güçlü; akşam gözlemi daha seyrek. Tek cümle yeterli.');
  else if (energy < 30) lines.push('Enerji ve öz bakım adımları az işaretlenmiş. Kısa bir yürüyüş ya da su molası yeter.');
  else if (focus < 40) lines.push('Çekirdek adım bu hafta seyrek. Onu günündeki sabit bir âna bağlamayı dene.');
  return { lines, momentum: m, focus, energy, evening };
}
