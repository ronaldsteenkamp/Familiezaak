/** Houdt het scherm aan zolang de app in beeld is. De telefoon laat het slot los bij wegklikken, dus vraag het daarna opnieuw. */
let slot: WakeLockSentinel | null = null;
let bezig = false;
async function houdWakker() {
  if (!('wakeLock' in navigator) || document.visibilityState !== 'visible' || bezig || (slot && !slot.released)) return;
  bezig = true;
  // Weigert de telefoon, bijvoorbeeld bij een bijna lege accu, dan proberen we het bij de volgende tik.
  try { slot = await navigator.wakeLock.request('screen'); } catch { slot = null; }
  bezig = false;
}
export function blijfWakker() {
  document.addEventListener('visibilitychange', () => void houdWakker());
  addEventListener('pointerdown', () => void houdWakker(), { passive: true });
  void houdWakker();
}
