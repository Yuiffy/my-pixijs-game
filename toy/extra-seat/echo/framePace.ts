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
  let debt = 0;
  let pulse = 0;
  let longestGap = 0;
  let reduced = false;
  let severe = false;
  let stalls = 0;
  let blocked = 0;
  let stepUpAfter = 10000;
  let fullSizeAfter = 15000;
  function clearPressure() {
    late = 0;
    stalls = 0;
    blocked = 0;
    debt = 0;
    stress = 0;
    stable = 0;
  }
  const target = () => (limited ? 30 : cap);
  // Never inspect other tabs. A series of missed presentation deadlines
  // is a better signal of contention than monitor Hz or device model.
  function sample(gap: number, elapsed: number) {
    if (gap > 29) stress = Math.min(6, stress + Math.min(2.4, gap / 32));
    else stress = Math.max(0, stress - elapsed / 125);
  }
  function adapt(ms: number) {
    if (!playing() || ms <= 0) {
      blocked = 0;
      return;
    }
    // If the compositor is missing whole tenths of a second, the usual
    // two-step reduction could take many seconds. Skip the intermediate
    // resize only after three consecutive stalls in live gameplay.
    if (!severe) {
      blocked = ms >= 350 && longestGap >= 300 ? blocked + 1 : 0;
      if (blocked >= 3) {
        limited = cap > 30;
        reduced = true;
        severe = true;
        clearPressure();
        return;
      }
    }
    if (target() === 30) {
      // At 40 Hz a full 30 frames per second naturally includes 25, 25,
      // 50 ms. Distinguish a real stall from callbacks we chose to skip.
      // Also count smaller delays that build up to a whole frame of lag.
      const budget = 1000 / 30;
      debt = Math.max(0, Math.min(2 * budget, 0.9 * debt + ms - budget));
      const missed = ms > 48 && (longestGap > 48 || debt > budget);
      late = missed ? late + 1 : Math.max(0, late - 0.35);
      // One hitch should not wipe out a minute of good frames.
      stable = missed ? Math.max(0, stable - 1000) : stable + ms;
      // Only probe 60 again if callbacks themselves have headroom.
      // This avoids repeated attempts on 24/30 Hz or a busy compositor.
      if (limited) sample(longestGap, ms);
      // A sustained series below 10 fps needs help earlier than a
      // borderline 25-30 fps view. Keep isolated shader hitches harmless.
      stalls = ms > 100 && longestGap > 80 ? stalls + 1 : Math.max(0, stalls - 1.5);
      if (!reduced && (late >= 14 || stalls >= 5)) {
        reduced = true;
        clearPressure();
      } else if (reduced && !severe && stalls >= 8) {
        severe = true;
        clearPressure();
      } else if (severe && stable >= stepUpAfter) {
        severe = false;
        stepUpAfter = Math.min(60000, stepUpAfter * 2);
        clearPressure();
      } else if (reduced && !severe && stable >= fullSizeAfter) {
        reduced = false;
        clearPressure();
        fullSizeAfter = Math.min(60000, fullSizeAfter * 2);
      } else if (!reduced && limited && stable >= recovery && stress < 3) {
        limited = false;
        clearPressure();
        recovery = Math.min(45000, recovery * 2);
      }
    } else {
      // Ordinary 60/75/90Hz cadence can include ~27 ms draws. Tolerate
      // that pattern and isolated GC / scene changes. Yield on a streak.
      sample(ms, ms);
      stable = ms > 29 ? 0 : stable + ms;
      if (stable > 5000) recovery = 8000;
      if (stress >= 6) {
        limited = true;
        clearPressure();
      }
    }
    // Once full resolution has proved sustainable, an unrelated slow
    // scene should not inherit the backoff of the last one.
    if (!reduced && stable >= 30000) {
      stepUpAfter = 10000;
      fullSizeAfter = 15000;
    }
  }
  function run(now: number) {
    pending = null;
    if (!active() || document.hidden) return;
    longestGap = Math.max(longestGap, now - pulse);
    pulse = now;
    if (now + 0.45 >= due) {
      adapt(now - last);
      longestGap = 0;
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
    pulse = last;
    longestGap = 0;
    due = 0;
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
    get renderScale() { return severe ? 0.55 : reduced ? 0.75 : 1; },
    snapshot: () => ({ cap, target: target(), limited, reduced, severe, count, scheduled: pending !== null }),
    change() {
      cap = cap === 60 ? 30 : 60;
      limited = false;
      reduced = false;
      severe = false;
      stepUpAfter = 10000;
      fullSizeAfter = 15000;
      recovery = 8000;
      reset();
      try { localStorage.setItem("echo.fps", String(cap)); } catch { /* use for this session */ }
    },
  };
}
