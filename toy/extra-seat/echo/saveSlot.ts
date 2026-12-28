export const preview = typeof document !== "undefined" && document.body.dataset.preview === "rain";
export const slot = preview ? "chopsticks.echo.saturday" : "chopsticks.echo.reunion";

const filePage = typeof window !== "undefined" && window.location.protocol === "file:";
function writtenAt(raw: string | null | undefined): number {
  if (!raw) return 0;
  try {
    const stamp = JSON.parse(raw)?.fileWrite;
    return Number.isSafeInteger(stamp) && stamp > 0 ? stamp : 0;
  } catch { return 0; }
}

// Only the local package needs an ordering for reloads. Chapter numbers
// and elapsed play time can both go backwards on an intentional retry.
export function encodeSlot(data: object, previous: string | null | undefined) {
  if (!filePage) return JSON.stringify(data);
  const last = writtenAt(previous);
  // Do not evict an older album just to make room for the timestamp.
  if (previous && JSON.stringify(last ? { ...data, fileWrite: last } : data) === previous) return previous;
  return JSON.stringify({ ...data, fileWrite: Math.max(Date.now(), last + 1) });
}

// For the very first save after an upgrade, keep proof of the exact
// unversioned predecessor. Unrelated imports have no reliable ordering.
let upgrade: { before: string; after: string } | undefined;
export function commitSlot(data: object, previous: string | null | undefined) {
  const text = encodeSlot(data, previous);
  if (text === previous) return text;
  localStorage.setItem(slot, text);
  if (filePage) {
    const before = previous && !writtenAt(previous) ? previous :
      upgrade && upgrade.after === previous ? upgrade.before : undefined;
    upgrade = before ? { before, after: text } : undefined;
  }
  return text;
}

// A local HTML file can get an empty or stale localStorage area on Ctrl+R.
// Hand the last committed values across that one reload. Don't keep another
// copy during play, roll back a newer save, or move saves between files.
function protectFileReload() {
  const relay = `${slot}.reload`;
  const keys = [
    slot, `${slot}.river`, "chopsticks.echo.lin.photo", "chopsticks.echo.lin.coat",
    "chopsticks.echo.rim", "echo.mouse", "echo.fps", "echo.lens",
  ];
  window.addEventListener("pagehide", event => {
    if (event.persisted) return;
    try {
      sessionStorage.removeItem(relay);
      const values = keys.map(key => localStorage.getItem(key));
      if (values.every(v => v === null)) return;
      const next = { path: window.location.pathname, time: Date.now(), values };
      if (upgrade && values[0] === upgrade.after) {
        try {
          sessionStorage.setItem(relay, JSON.stringify({ ...next, before: upgrade.before }));
          return;
        } catch { /* Little space left. Prioritize the actual save. */ }
      }
      sessionStorage.setItem(relay, JSON.stringify(next));
    } catch { /* Storage can be disabled or full. The original save is untouched. */ }
  });
  try {
    const raw = sessionStorage.getItem(relay);
    if (!raw) return;
    sessionStorage.removeItem(relay);
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (nav?.type !== "reload") return;
    const saved = JSON.parse(raw);
    if (saved?.path !== window.location.pathname || !Array.isArray(saved.values) || !Number.isFinite(saved.time)) return;
    const age = Date.now() - saved.time;
    if (age < 0 || age >= 60000) return;
    keys.forEach((key, i) => {
      const value = saved.values[i];
      if (typeof value !== "string") return;
      const current = localStorage.getItem(key);
      const before = key === slot && typeof saved.before === "string" ? saved.before : null;
      if (current !== value) {
        const stamp = key === slot ? writtenAt(value) : 0;
        const seen = stamp ? writtenAt(current) : 0;
        if (current !== null && !(stamp > seen && (seen > 0 || current === before))) return;
        localStorage.setItem(key, value);
      }
      if (before) upgrade = { before, after: value };
    });
  } catch { /* No usable handoff. Continue with ordinary storage. */ }
}

if (filePage) protectFileReload();
