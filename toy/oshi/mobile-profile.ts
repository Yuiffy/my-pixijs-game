// iPadOS also identifies as a Mac when Safari requests the desktop site.
// Decide before the first material is painted. Never write a device override
// to the save, which can also be used on a desktop.
export function appleTouch(ua: string, platform: string, touches: number) {
  return /iP(hone|ad|od)/i.test(ua) || (touches > 1 && /Mac/i.test(platform));
}
export const compact = typeof window !== 'undefined' && (
  appleTouch(navigator.userAgent, navigator.platform, navigator.maxTouchPoints) ||
  new URLSearchParams(window.location.search).get('lite') === '1'
);

export const touch = compact && (navigator.maxTouchPoints > 0 || /iP(hone|ad|od)/i.test(navigator.userAgent));
// A system-killed tab cannot run a catch handler. Leave a short-lived
// per-tab marker only while a sortie is loading and presenting its first
// frames. It neither replays a sortie nor changes the long-term save.
const interrupted = 'oshi.mobile.deploy';
function pendingStart() {
  if (!compact) return false;
  try {
    const previous = Number(window.sessionStorage.getItem(interrupted));
    const age = Date.now() - previous;
    return previous > 0 && age >= 0 && age < 180000;
  } catch {
    return false;
  }
}
export const recoveryGraphics = pendingStart();
let armed = false;
let settle = 0;
export function watchEntry(loading: boolean) {
  if (!compact || (!loading && !armed)) return;
  try {
    if (loading) window.sessionStorage.setItem(interrupted, String(Date.now()));
    else window.sessionStorage.removeItem(interrupted);
  } catch {
    // Safari may block storage in a cross-site frame. Gameplay still works.
  }
  armed = loading;
  window.clearTimeout(settle);
}
export function settleEntry() {
  if (armed) settle = window.setTimeout(() => watchEntry(false), 6000);
}
export const detail = (quality: number) => (compact ? 0 : quality);

// Small icons need their original strokes. For the atlases use the same
// logical layout, including gutters and UVs, in a smaller backing store.
export function paintScale(w: number, h: number) {
  if (!compact) return 1;
  const pixels = w * h;
  const ratio = pixels > 960 * 512 ? 0.28125 : pixels > 256 * 160 ? 0.4375 : 0.75;
  return Math.min(recoveryGraphics ? ratio * 0.7 : ratio, 1152 / Math.max(w, h));
}

export function pixelRatio(w: number, h: number, quality: number) {
  if (recoveryGraphics) return Math.min(devicePixelRatio, 1, 768 / Math.max(w, h), Math.sqrt(270000 / (w * h)));
  if (compact) return Math.min(devicePixelRatio, 1.15, 960 / Math.max(w, h), Math.sqrt(440000 / (w * h)));
  return Math.min(devicePixelRatio, quality === 0 ? 0.82 : 1.4, [1060, 1500, 1920][quality] / w);
}
