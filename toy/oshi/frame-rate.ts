// Zero means one frame per browser refresh. Older saves have no frame limit.
export const frameLimits = [30, 45, 60, 90, 120, 144, 0];
export const defaultFrameLimit = 60;
export function readFrameLimit(value: unknown) {
  return typeof value === 'number' && frameLimits.includes(value) ? value : defaultFrameLimit;
}

export class FrameClock {
  private previous?: number;
  private due = 0;
  private limit = -1;

  reset(now?: number) {
    this.previous = now;
    this.limit = -1;
  }

  // Keep the cadence anchored to deadlines, not the last refresh. At e.g.
  // 144 Hz, rendering every third refresh would cap a 60 fps game at 48.
  step(now: number, limit: number) {
    if (limit !== this.limit) {
      this.limit = limit;
      this.due = now;
    }
    if (limit) {
      if (now + 0.5 < this.due) return null;
      const period = 1000 / limit;
      if (now - this.due >= period) this.due = now;
      this.due += period;
    }
    // Advance by real elapsed time across skipped callbacks. Discard long
    // stalls as before, and never replay missed frames after a tab switch.
    const elapsed = now - (this.previous ?? now);
    this.previous = now;
    return Math.min(80, Math.max(0, elapsed)) / 1000;
  }
}
