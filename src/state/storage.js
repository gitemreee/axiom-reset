// src/state/storage.js
// localStorage'a dokunan TEK dosya. Güvenli yükleme/kaydetme sarmalayıcısı:
// bozuk kayıt asla üzerine yazılmaz, kaydetme asla fırlatmaz.

import { KEY, LEGACY_KEYS, blank } from "./schema.js";
import { detectAndMigrate, legacyToState } from "./migrate.js";

// Bozuk/erişilemez depolama tespit edildiğinde yazma kilitlenir; bir sonraki
// başarılı loadState() kilidi yeniden değerlendirir.
let storageBroken = false;

function getItem(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * Durumu yükler: önce KEY, sonra sırasıyla LEGACY_KEYS (taşınarak).
 * Ana anahtar bozuksa kayıtlı veri SİLİNMEDEN/ÜZERİNE YAZILMADAN
 * {state: blank(), storageOK:false, corrupt:true} döner.
 * 'axiom.program.v2' okunurken 'axiom.days.v1' ve 'axiom.demo.v1' de
 * aynı içe aktarıma eklenir.
 * @returns {{state:object, storageOK:boolean, corrupt:boolean, migratedFrom:string|null}}
 */
export function loadState() {
  let available = true;
  try {
    // Erişim denemesi: localStorage tamamen kapalıysa (ör. gizli sekme kısıtı)
    // sessizce bellek-içi moda düşülür.
    localStorage.getItem(KEY);
  } catch {
    available = false;
  }
  if (!available) {
    storageBroken = true;
    return { state: blank(), storageOK: false, corrupt: false, migratedFrom: null };
  }
  const raw = getItem(KEY);
  if (raw !== null) {
    try {
      const state = detectAndMigrate(JSON.parse(raw));
      storageBroken = false;
      return { state, storageOK: true, corrupt: false, migratedFrom: null };
    } catch {
      // Bozuk kayıt: blob korunur, yazma kilitlenir.
      storageBroken = true;
      return { state: blank(), storageOK: false, corrupt: true, migratedFrom: null };
    }
  }
  for (const key of LEGACY_KEYS) {
    const legacyRaw = getItem(key);
    if (legacyRaw === null) continue;
    try {
      const parsed = JSON.parse(legacyRaw);
      let candidate = parsed;
      if (key === "axiom.program.v2") {
        candidate = { program: parsed, days: {} };
        try {
          candidate.days = JSON.parse(getItem("axiom.days.v1") || "{}");
        } catch {}
        const demoRaw = getItem("axiom.demo.v1");
        if (demoRaw !== null) {
          try {
            candidate.demo = JSON.parse(demoRaw);
          } catch {}
        }
        const state = legacyToState(candidate);
        storageBroken = false;
        return { state, storageOK: true, corrupt: false, migratedFrom: key };
      }
      const state = detectAndMigrate(candidate);
      storageBroken = false;
      return { state, storageOK: true, corrupt: false, migratedFrom: key };
    } catch {
      // Bu eski anahtar okunamadı; sıradakine geç (hiçbir şey silinmez).
      continue;
    }
  }
  storageBroken = false;
  return { state: blank(), storageOK: true, corrupt: false, migratedFrom: null };
}

/**
 * Durumu kaydeder. Asla fırlatmaz; depolama bozuksa yazmayı atlar.
 * @param {object} state
 * @returns {boolean} yazma başarılı mı
 */
export function saveState(state) {
  if (storageBroken) return false;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    storageBroken = true;
    return false;
  }
}

/**
 * Dışa aktarım zarfı.
 * @param {object} state
 * @returns {{format:string, exportedAt:string, state:object}}
 */
export function exportEnvelope(state) {
  return { format: "axiom-reset-unified-v2", exportedAt: new Date().toISOString(), state };
}

/**
 * İçe aktarım dosyası metnini güvenle çözümler.
 * @param {string} text dosya içeriği
 * @param {number} [maxBytes] boyut sınırı (varsayılan 3 MiB)
 * @returns {object} çözümlenmiş ham veri (detectAndMigrate'e verilmeye hazır)
 * @throws {Error} 'size' — sınır aşımı; 'format' — geçersiz JSON/tip
 */
export function parseImportFile(text, maxBytes = 3 * 1024 * 1024) {
  if (typeof text !== "string") throw Error("format");
  if (new TextEncoder().encode(text).length > maxBytes) throw Error("size");
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw Error("format");
  }
  if (!parsed || typeof parsed !== "object") throw Error("format");
  return parsed;
}
