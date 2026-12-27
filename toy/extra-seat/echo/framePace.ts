// Rendering has a budget of its own. Input goes straight to Play, which
// advances by elapsed time in 1/60 s steps, even on a slower display.
export function framePace(active: () => boolean, tick: (seconds: number) => void, playing: () => boolean) {
  let cap = 60;
  try {
    if (localStorage.getItem("echo.fps") === "30") cap = 30;
  } catch { /* local files can run with storage disabled */ }
  let pending: number | null = null;
  let due = 0;
  let last = 0;
  let count = 0;
  let stress = 0;
  let limited = false;
  let stable = 0;
  let recovery = 8000;
  let late = 0;
  let reduced = false;
  let fullSizeAfter = 15000;
  function clearPressure() {
    late = 0;
    stable = 0;
  }
  const target = () => (limited ? 30 : cap);
  // Never inspect other tabs. A series of missed presentation deadlines
  // is a better signal of contention than monitor Hz or device model.
  function adapt(ms: number) {
    if (!playing() || ms <= 0) return;
    if (target() === 30) {
      // A competing decoder or a slow integrated GPU can still miss the
      // 30 Hz budget. Resize just the 3D drawing buffer, and only after
      // persistent misses. A single shader, photo or save never triggers it.
      late = ms > 48 ? late + 1 : Math.max(0, late - 0.35);
      stable = ms > 48 ? 0 : stable + ms;
      if (!reduced && late >= 14) {
        reduced = true;
        clearPressure();
      } else if (reduced && stable >= fullSizeAfter) {
        reduced = false;
        clearPressure();
        fullSizeAfter = Math.min(60000, fullSizeAfter * 2);
      } else if (!reduced && limited && stable >= recovery) {
        limited = false;
        clearPressure();
        recovery = Math.min(45000, recovery * 2);
      }
    } else {
      // Ordinary 60/75/90Hz cadence can include ~27 ms draws. Tolerate
      // that pattern and isolated GC / scene changes. Yield on a streak.
      if (ms > 29) {
        stress += Math.min(2.4, ms / 32);
        stable = 0;
      } else {
        stress = Math.max(0, stress - ms / 125);
        stable += ms;
        if (stable > 5000) recovery = 8000;
      }
      if (stress >= 6) {
        limited = true;
        stress = 0;
        stable = 0;
      }
    }
  }
  function run(now: number) {
    pending = null;
    if (!active() || document.hidden) return;
    if (now + 0.45 >= due) {
      adapt(now - last);
      const step = 1000 / target();
      const seconds = Math.min(0.1, Math.max(0, now - last) / 1000);
      last = now;
      // Preserve the fractional remainder on 75 / 144 / 184 Hz panels.
      // Never send a burst of catch-up renders after a slow load.
      due = (due && now - due < step ? due : now) + step;
      count++;
      tick(seconds);
    }
    if (pending === null && !document.hidden && active()) pending = requestAnimationFrame(run);
  }
  function reset() {
    last = performance.now();
    due = 0;
    stress = 0;
    clearPressure();
  }
  function sync() {
    if (document.hidden || !active()) {
      if (pending !== null) cancelAnimationFrame(pending);
      pending = null;
    } else if (pending === null) {
      reset();
      pending = requestAnimationFrame(run);
    }
  }
  return {
    sync,
    reset,
    get cap() { return cap; },
    get reduced() { return reduced; },
    snapshot: () => ({ cap, target: target(), limited, reduced, count, scheduled: pending !== null }),
    change() {
      cap = cap === 60 ? 30 : 60;
      limited = false;
      reduced = false;
      fullSizeAfter = 15000;
      recovery = 8000;
      reset();
      try { localStorage.setItem("echo.fps", String(cap)); } catch { /* use for this session */ }
    },
  };
}
