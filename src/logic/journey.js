// src/logic/journey.js
// 90 günlük yolculuk takvimi: yerel gün, gün sayacı, faz hesabı ve
// gün durumu. Tarih yardımcıları prototype/index.html'den birebirdir.

/**
 * Cihazın yerel gününü YYYY-MM-DD döner (prototipteki localDay).
 * @param {Date} [d] test edilebilirlik için enjekte edilebilir tarih
 * @returns {string}
 */
export function localDay(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/**
 * YYYY-MM-DD biçiminde geçerli bir takvim günü mü? (prototipteki axValidDate)
 * @param {unknown} s
 * @returns {boolean}
 */
export function axValidDate(s) {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + "T12:00:00");
  return (
    !Number.isNaN(d.getTime()) &&
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` ===
      s
  );
}

/**
 * Başlangıçtan bugüne 1 tabanlı gün numarası (prototipteki axDay).
 * UTC öğlen çapalarıyla hesaplandığı için yaz saati (DST) geçişlerinden etkilenmez.
 * Geçersiz başlangıç → 0 (henüz başlanmadı).
 * @param {string} start YYYY-MM-DD
 * @param {string} [today] YYYY-MM-DD (varsayılan: bugün)
 * @returns {number}
 */
export function axDay(start, today = localDay()) {
  if (!axValidDate(start)) return 0;
  return Math.max(
    0,
    Math.round((Date.parse(today + "T12:00:00Z") - Date.parse(start + "T12:00:00Z")) / 86400000) + 1,
  );
}

/**
 * Başlangıç + offset gününün tarihi (prototipteki axDate).
 * @param {string} start YYYY-MM-DD
 * @param {number} offset gün sayısı
 * @returns {string} YYYY-MM-DD
 */
export function axDate(start, offset) {
  const d = new Date(start + "T12:00:00");
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/**
 * Gün numarasından faz (prototipteki renderAxiom faz mantığının saf hali):
 * 0 → 'sifir'; 1..L → 'bosalt'; L+1..63 → 'kodla'; 64..90 → 'sabitle'; >90 → 'tamam'.
 * @param {number} day 1 tabanlı gün (0 = başlamadı)
 * @param {number} L Boşalt fazı uzunluğu
 * @returns {"sifir"|"bosalt"|"kodla"|"sabitle"|"tamam"}
 */
export function phaseFor(day, L) {
  return day === 0
    ? "sifir"
    : day > 90
      ? "tamam"
      : day <= L
        ? "bosalt"
        : day <= 63
          ? "kodla"
          : "sabitle";
}

/**
 * Değerlendirmeden plan uzunluğu; değerlendirme yoksa prototipteki gibi 21.
 * @param {{L:number}|null|undefined} assessment
 * @returns {number}
 */
export function planLength(assessment) {
  return assessment?.L || 21;
}

/**
 * Takvim hücresi durumu (prototipteki renderJourney'den):
 * done = çekirdek + akşam gözlemi; partial = done değilken herhangi bir
 * kayıt (core/morning/subtract/care/note/evidence).
 * FIX #4: prototip `evidence`'ı partial hesabına katmıyordu; yalnızca
 * kanıt satırı işaretli bir gün "boş" görünüyordu. Bilinçli düzeltme olarak
 * evidence artık partial sayılır.
 * @param {object|null|undefined} log günlük kaydı
 * @returns {{done:boolean, partial:boolean}}
 */
export function dayStatus(log) {
  const l = log || null;
  const done = !!(l?.core && l?.evening);
  const partial = !done && !!(l && (l.core || l.morning || l.subtract || l.care || l.note || l.evidence));
  return { done, partial };
}

/**
 * Takvim hücresi için tek kelimelik durum. Görünümler string karşılaştırır;
 * dayStatus nesne döndürdüğü için doğrudan `=== 'done'` hep false olur.
 * @param {object|null|undefined} log
 * @returns {"done"|"partial"|"none"}
 */
export function dayState(log) {
  if (!log) return "none";
  const { done, partial } = dayStatus(log);
  return done ? "done" : partial ? "partial" : "none";
}

/**
 * 90 günlük yolculuğun konumu. Görüntülenen gün 1..90'da kalır ama faz ham
 * günden hesaplanır; böylece 91. günden sonra "tamam" durumuna geçilir.
 * @param {string} start YYYY-MM-DD (boş = başlanmadı)
 * @param {number} L Boşalt fazı uzunluğu
 * @param {string} [today]
 * @returns {{raw:number, day:number, phase:string, finished:boolean, daysLeft:number}}
 */
export function journeyPosition(start, L, today = localDay()) {
  const raw = start ? axDay(start, today) : 0;
  const finished = raw > 90;
  return {
    raw,
    day: Math.min(raw, 90),
    phase: phaseFor(raw, L),
    finished,
    daysLeft: finished ? 0 : Math.max(0, 90 - raw),
  };
}

/**
 * Kaydedilen pratik günü sayısı (prototipteki renderAxiom "done" sayacı):
 * core+evening işaretli ve başlangıç penceresi (start..start+89) içindeki günler.
 * @param {object} logs tarih → günlük kaydı
 * @param {string} start YYYY-MM-DD (boş olabilir)
 * @returns {number}
 */
export function countPracticeDays(logs, start) {
  return Object.entries(logs).filter(
    ([d, l]) => l.core && l.evening && (!start || (d >= start && d <= axDate(start, 89))),
  ).length;
}
