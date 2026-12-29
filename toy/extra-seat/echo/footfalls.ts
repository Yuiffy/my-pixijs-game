import { dist, shifts, visible, type Point } from "./plan";
import type { Play } from "./play";

export type Print = {
  x: number;
  z: number;
  yaw: number;
  time: number;
  side: number;
  low: boolean;
};

// No second recorder. Pick alternating landings out of the existing poses,
// and let the delayed actors step on them with the same simulation clock.
export class Footfalls {
  prints: Print[] = [];
  private stride = -1;
  private side = 1;
  private room = -1;
  private until = 0;
  private last = -1;

  clear() {
    if (this.room < 0) return;
    this.room = -1;
    this.prints.length = 0;
    this.stride = -1;
    this.side = 1;
    this.until = 0;
    this.last = -1;
  }

  // Only the substitute at the reader should stand or make a sound
  // here, even if the recorded walk crosses exactly the same spot.
  covered(p: Play, q: Point) {
    const room = p.region - 5;
    return (room === 0 || room === 1) && p.side.visit.covers(room, 0) && dist(q, shifts[room][0]) < 0.66;
  }

  land(p: Play, room: number, delay: number) {
    if (room !== this.room) this.clear();
    this.room = room;
    const now = p.clock;
    const span = (room + 1) * delay;
    while (this.prints.length && this.prints[0].time < now - span - 1.2) this.prints.shift();
    if (this.stride < 0 || p.stride < this.stride) this.stride = p.stride;
    if (p.stride - this.stride >= (p.sprint ? 0.71 : 0.565)) {
      this.stride = p.stride;
      this.side *= -1;
      if (Math.abs(p.x) < 14.85 && !p.side.target) {
        const { x, z, yaw, low } = p;
        this.prints.push({ x, z, yaw, time: now, side: this.side, low });
      }
    }
    const previous = this.last;
    this.last = now;
    // A quiet pair of soles only becomes audible when you stop or listen.
    // Never queue muted steps for when the phone closes or a line ends.
    if (
      this.until > now || p.story.phone || p.story.line || p.side.target ||
      Math.abs(p.x) > 15 || (!p.guided && p.walking > 0.25)
    ) return;
    for (let i = 1; i <= room + 1; i++) {
      const pose = p.echoes.copies[i - 1];
      if (!pose || this.covered(p, pose)) continue;
      const d = dist(pose, p);
      if (d < 1.48 || d > 9.3) continue;
      const when = now - delay * i;
      for (const step of this.prints) {
        if (step.time > when) break;
        if (step.low || step.side > 0 || step.time <= previous - delay * i) continue;
        if (!this.covered(p, step) && visible(p, step)) {
          this.until = now + 0.32;
          p.sound(i === 1 ? "softStep" : "dragStep", step);
          return;
        }
      }
    }
  }

  // Keep the dotted coin arc off a nearby double. Looking at the floor
  // next to the person should immediately restore the landing point.
  watching(p: Play) {
    const room = p.region - 5;
    if ((room !== 0 && room !== 1) || p.side.target || Math.abs(p.x) > 15) return false;
    const dx = Math.sin(p.yaw);
    const dz = Math.cos(p.yaw);
    const lookingAt = (q: Point, height: number) => {
      const d = dist(q, p);
      if (d < 0.74 || d > 9.3 || Math.abs(q.x) > 15) return false;
      const along = (q.x - p.x) * dx + (q.z - p.z) * dz;
      if (along < 0.96 * d) return false;
      const head = Math.atan2(height - p.eye, along);
      const feet = -Math.atan2(p.eye, along);
      return p.pitch >= feet - 0.26 && p.pitch <= head + 0.1 && visible(p, q);
    };
    if (p.side.visit.shadow > 0 && lookingAt(shifts[room][0], 1.77)) return true;
    return p.echoes.copies.some(q => !this.covered(p, q) && lookingAt(q, 1.77 - 0.34 * q.sneak));
  }
}
