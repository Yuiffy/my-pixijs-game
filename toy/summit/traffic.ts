// Count application bytes plus a per-send allowance for WS, TLS and TCP/IP.
// This is a soft feedback loop, not a proxy for the provider's byte counter.
// Only redundant snapshots are coalesced. Inputs, resets and interactions
// keep running at their normal rate even when all rooms are busy.
export class Traffic {
  private limit: number;
  private cost = 0;
  private since = Date.now();
  private low = 0;
  private high = 0;
  interval = 120;
  constructor(kbit: number) {
    this.limit = Number.isFinite(kbit) && kbit > 0 ? kbit / 8 : 0;
  }
  write(bytes: number) {
    this.cost += bytes + 80 + Math.floor(bytes / 1400) * 52;
  }
  sample(now: number) {
    const elapsed = now - this.since;
    if (elapsed < 1000) return;
    const rate = this.cost / elapsed;
    this.since = now;
    this.cost = 0;
    if (!this.limit) return;
    if (rate > this.limit) {
      this.low = 0;
      // Filter out a single welcome burst, then quickly make headroom.
      if (++this.high >= 2) {
        this.interval = Math.min(280, this.interval + (rate > 1.44 * this.limit ? 80 : 40));
        this.high = 0;
      }
    } else {
      this.high = 0;
      this.low = rate < this.limit * 0.67 ? this.low + 1 : 0;
      if (this.low >= 4) {
        this.interval = Math.max(120, this.interval - 40);
        this.low = 0;
      }
    }
  }
}
