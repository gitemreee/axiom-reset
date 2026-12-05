// src/state/schema.js
// Birleşik durum şeması v2: blank() ve tolerant normalize().
// Prototipteki blank/axBlank/axNormalize/normalize fonksiyonlarının v2 portu.
// v2 eklemeleri: axiom.draftAnswers (FIX #3), kalıcı kimlikli quest nesneleri
// (FIX #2), assessment.plan, protocol21, prefs.

import { cleanAnswers, assessmentComplete } from "../logic/questions.js";
import { assess } from "../logic/derive.js";
import { localDay, axValidDate } from "../logic/journey.js";

export const SCHEMA_VERSION = 2;
export const KEY = "axiom.reset.unified.v2";
export const LEGACY_KEYS = [
  "axiom.reset.unified.v1",
  "yeniden.protocol.v1",
  "axiom.program.v2",
  "axiom.days.v1",
  "axiom.demo.v1",
];

/** RESET alanı anahtarları (prototipteki fieldDefs'in anahtarları). */
export const FIELD_KEYS = [
  "dissatisfaction",
  "hiddenGoal",
  "anti",
  "vision",
  "year",
  "month",
  "daily",
  "rules",
];

/** Günlük kayıttaki boolean bayraklar (prototipteki axNormalize listesi). */
export const LOG_FLAGS = ["morning", "subtract", "core", "care", "evening", "evidence", "mini", "postponed"];

/** Metin güvenliği (prototipteki axText): string değilse '', fazlası kırpılır. */
export function axText(v, n = 4000) {
  return typeof v === "string" ? v.slice(0, n) : "";
}

let questIdCounter = 0;
/**
 * Kararlı quest kimliği (FIX #2): crypto.randomUUID varsa onu, yoksa
 * artan sayaçlı yerel kimlik kullanır.
 * @returns {string}
 */
export function newQuestId() {
  try {
    if (globalThis.crypto && typeof globalThis.crypto.randomUUID === "function")
      return globalThis.crypto.randomUUID();
  } catch {}
  questIdCounter += 1;
  return `quest-${questIdCounter}`;
}

/** Boş AXIOM alt durumu (prototipteki axBlank + v2 eklemeleri). */
export function axBlank() {
  return {
    answers: {},
    // FIX #3: taslak yanıtlar, kaydedilmiş yanıtlardan ayrı tutulur.
    draftAnswers: {},
    quizIndex: 0,
    consent: false,
    assessment: null,
    start: "",
    goal: "",
    release: "",
    pairing: "",
    waiting: "",
    weekly: "",
    logs: {},
    legacyBackup: null,
    // Plan kişiselleştirme girdileri (canlı sitedeki profil/motivasyon adımları)
    name: "",
    profil: {},
    degisim: [],
    motivasyon: {},
  };
}

/**
 * Boş birleşik durum v2 (prototipteki blank portu + v2 eklemeleri).
 * @returns {object}
 */
export function blank() {
  return {
    version: SCHEMA_VERSION,
    day: localDay(),
    axiom: axBlank(),
    fields: {},
    interrupts: [],
    // FIX #2: quest'ler artık kararlı kimlikli nesneler: {id, text, done}.
    quests: [],
    spaces: [],
    sessions: [],
    feedback: "",
    sound: false,
    stage: 3,
    bagua: 4,
    // 21 günlük program durumu.
    protocol21: { startedAt: "", currentDay: 0, entries: {} },
    prefs: { sound: false, reducedFx: false, reminderTime: "" },
  };
}

/**
 * AXIOM alt durumunu normalize eder (prototipteki axNormalize portu).
 * FIX #10: log'lar önce TARİHE GÖRE SIRALANIR, sonra son 730 gün tutulur
 * (prototip ekleme sırasına göre kırpıyordu).
 * @param {unknown} raw
 * @returns {object}
 */
export function axNormalize(raw) {
  const a = axBlank();
  if (!raw || typeof raw !== "object") return a;
  a.answers = cleanAnswers(raw.answers);
  a.draftAnswers = cleanAnswers(raw.draftAnswers);
  a.consent = raw.consent === true;
  a.quizIndex = Number.isInteger(raw.quizIndex) ? Math.max(0, Math.min(30, raw.quizIndex)) : 0;
  for (const k of ["goal", "release", "pairing", "waiting", "weekly"]) a[k] = axText(raw[k]);
  a.start = axValidDate(raw.start) ? raw.start : "";
  // Değerlendirme (plan dahil) her zaman temiz yanıtlardan yeniden hesaplanır.
  if (raw.assessment && assessmentComplete(a.answers)) a.assessment = assess(a.answers);
  if (raw.logs && typeof raw.logs === "object") {
    const entries = Object.entries(raw.logs)
      .sort(([d1], [d2]) => (d1 < d2 ? -1 : d1 > d2 ? 1 : 0)) // FIX #10
      .slice(-730);
    for (const [date, l] of entries) {
      if (!axValidDate(date) || !l || typeof l !== "object") continue;
      const log = { note: axText(l.note, 2000) };
      for (const k of LOG_FLAGS) log[k] = l[k] === true;
      a.logs[date] = log;
    }
  }
  if (raw.legacyBackup && typeof raw.legacyBackup === "object") a.legacyBackup = raw.legacyBackup;
  a.name = axText(raw.name, 80);
  if (raw.profil && typeof raw.profil === "object") {
    for (const k of ["yas", "cinsiyet", "meslek", "yasam", "sosyal"]) {
      if (typeof raw.profil[k] === "string") a.profil[k] = raw.profil[k].slice(0, 40);
    }
  }
  if (Array.isArray(raw.degisim)) {
    a.degisim = [...new Set(raw.degisim.filter((x) => typeof x === "string"))].slice(0, 6);
  }
  if (raw.motivasyon && typeof raw.motivasyon === "object") {
    for (const k of ["m1", "m2", "m3"]) {
      if (typeof raw.motivasyon[k] === "string") a.motivasyon[k] = raw.motivasyon[k].slice(0, 300);
    }
  }
  return a;
}

/**
 * Tek quest nesnesini doğrular; geçersizse null.
 * @param {unknown} q
 * @returns {{id:string, text:string, done:boolean}|null}
 */
function normalizeQuest(q) {
  if (!q || typeof q !== "object") return null;
  const text = axText(q.text, 500);
  if (!text.trim()) return null;
  return {
    id: typeof q.id === "string" && q.id ? q.id.slice(0, 64) : newQuestId(),
    text,
    done: q.done === true,
  };
}

/** protocol21 alt durumunu normalize eder. */
function normalizeProtocol21(raw) {
  const p = { startedAt: "", currentDay: 0, entries: {} };
  if (!raw || typeof raw !== "object") return p;
  p.startedAt = axValidDate(raw.startedAt) ? raw.startedAt : "";
  p.currentDay = Number.isInteger(raw.currentDay) ? Math.max(0, Math.min(21, raw.currentDay)) : 0;
  if (raw.entries && typeof raw.entries === "object") {
    for (const [k, v] of Object.entries(raw.entries).slice(0, 64)) {
      if (v && typeof v === "object") p.entries[String(k).slice(0, 32)] = v;
    }
  }
  return p;
}

/** prefs alt durumunu normalize eder. */
function normalizePrefs(raw) {
  const p = { sound: false, reducedFx: false, reminderTime: "" };
  if (!raw || typeof raw !== "object") return p;
  p.sound = raw.sound === true;
  p.reducedFx = raw.reducedFx === true;
  p.reminderTime = axText(raw.reminderTime, 40);
  return p;
}

/**
 * Tolerant durum normalizasyonu (prototipteki normalize'ın v2 portu).
 * Metinler 4000/2000 ile kırpılır; raw.day bugünden farklıysa günlük
 * diziler (interrupts/spaces/sessions) sıfırlanır ve quest'lerin done
 * bayrakları temizlenir (quest ögeleri kararlı kimlikleriyle korunur).
 * @param {unknown} raw
 * @returns {object} geçerli v2 durumu
 */
export function normalize(raw) {
  const s = blank();
  if (!raw || raw.version !== SCHEMA_VERSION) return s;
  s.axiom = axNormalize(raw.axiom);
  for (const k of FIELD_KEYS)
    s.fields[k] = typeof raw.fields?.[k] === "string" ? raw.fields[k].slice(0, 4000) : "";
  s.feedback = typeof raw.feedback === "string" ? raw.feedback.slice(0, 2000) : "";
  s.sound = raw.sound === true;
  s.stage = Number.isInteger(raw.stage) && raw.stage >= 0 && raw.stage < 9 ? raw.stage : 3;
  s.bagua = Number.isInteger(raw.bagua) && raw.bagua >= 0 && raw.bagua < 9 ? raw.bagua : 4;
  const sameDay = raw.day === s.day;
  if (sameDay) {
    for (const [k, n] of [
      ["interrupts", 6],
      ["spaces", 9],
      ["sessions", 3],
    ])
      s[k] = Array.from({ length: n }, (_, i) => raw[k]?.[i] === true);
  }
  const quests = Array.isArray(raw.quests) ? raw.quests.map(normalizeQuest).filter(Boolean) : [];
  s.quests = quests.slice(0, 3).map((q) => (sameDay ? q : { ...q, done: false }));
  s.protocol21 = normalizeProtocol21(raw.protocol21);
  s.prefs = normalizePrefs(raw.prefs);
  return s;
}
