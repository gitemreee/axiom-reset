/**
 * Yerel platform köprüsü (Capacitor) — yalnız Android/iOS'ta iş yapar, web'de sessiz no-op.
 * Tek özellik: günlük hatırlatma bildirimi (varsayılan sesle). Eklenti dinamik import
 * edilir ki web paketine girmesin; izin reddi sessizce raporlanır, asla dayatılmaz.
 */
import { Capacitor } from '@capacitor/core';

export const isNative = Capacitor.isNativePlatform();

const REMINDER_ID = 9001;
const CHANNEL_ID = 'gunluk-hatirlatma';

async function plugin() {
  const m = await import('@capacitor/local-notifications');
  return m.LocalNotifications;
}

/** Uygulama açılışında: bildirim kanalı (Android 8+) + kayıtlı hatırlatmayı tazele. */
export async function initNative(reminderTime) {
  if (!isNative) return;
  try {
    const LN = await plugin();
    if (Capacitor.getPlatform() === 'android') {
      await LN.createChannel({
        id: CHANNEL_ID,
        name: 'Günlük hatırlatma',
        description: 'Günde bir kez, senin seçtiğin saatte',
        importance: 4,
        sound: 'default',
        visibility: 1
      });
    }
    if (reminderTime) await syncDailyReminder(reminderTime);
  } catch { /* bildirimsiz de uygulama tam çalışır */ }
}

/**
 * Hatırlatmayı kur ya da kaldır. timeHHMM: "08:30" gibi; boş string kapatır.
 * Dönüş: { ok, reason? } — reason 'web' | 'izin' | 'hata'.
 */
export async function syncDailyReminder(timeHHMM) {
  if (!isNative) return { ok: false, reason: 'web' };
  try {
    const LN = await plugin();
    await LN.cancel({ notifications: [{ id: REMINDER_ID }] }).catch(() => {});
    if (!timeHHMM) return { ok: true };
    const perm = await LN.requestPermissions();
    if (perm.display !== 'granted') return { ok: false, reason: 'izin' };
    const [hour, minute] = timeHHMM.split(':').map(Number);
    await LN.schedule({
      notifications: [{
        id: REMINDER_ID,
        channelId: CHANNEL_ID,
        title: 'Bugünün küçük adımı',
        body: 'İki madde yeter: çekirdek eylem + akşam gözlemi. Çizgin kaldığı yerden devam ediyor.',
        schedule: { on: { hour, minute }, allowWhileIdle: true },
        smallIcon: 'ic_stat_axiom'
      }]
    });
    return { ok: true };
  } catch {
    return { ok: false, reason: 'hata' };
  }
}
