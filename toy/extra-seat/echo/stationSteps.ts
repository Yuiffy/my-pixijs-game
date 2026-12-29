import { clamp, clear, dist, gates, visible } from "./plan";
import type { Play } from "./play";
import type { Walker } from "./walker";

// Coordinates of the brass pull on the shutter before it rises.
export const stationPull = { x: 1.105, z: 44.777, height: 1.19 };

// After lifting the shutter Lin holds the clear side of the staircase.
// Nothing here changes the player's movement, camera or checkpoint.
export class StationSteps {
  private side = 0;
  private yielding = false;
  private clear(lin: Walker) {
    if (this.side) lin.decision = 0;
    this.side = 0;
    this.yielding = false;
    return false;
  }
  follow(g: Play, lin: Walker, dt: number) {
    const gate = gates[1];
    if (g.stage !== 1 || !gate.open || g.z < 42.05 || g.z >= 51 ||
      Math.abs(g.x) >= 1.86 || dist(lin, g) >= 3.8) return this.clear(lin);
    if (!this.side) {
      lin.decision = 0;
      this.side = g.x > 0.49 ? -1 : 1;
    }
    if (g.x * this.side > 0.48) {
      this.side = -this.side;
      lin.decision = 0;
      // If there's too little space for her to cross ahead, let the
      // player through first. Don't cut straight across their face.
      this.yielding = lin.z - g.z < 1.03 && (lin.x - g.x) * this.side < 0.48;
    }
    if ((lin.x - g.x) * this.side > 0.67) this.yielding = false;
    const open = gate.progress > 0.76;
    const apart = Math.abs(lin.x - g.x);
    const latch = !open && !this.yielding && lin.z >= 44 && apart > 0.73;
    const passing = this.yielding && g.z - lin.z < 0.56 && g.walking > 0.42 && apart > 0.2;
    const point = {
      x: clamp(g.x + this.side * 0.94, -1.33, 1.33),
      z: this.yielding ? Math.min(lin.z, g.z - 0.67) : open ? clamp(g.z + 1.35, 44.34, 51.6) : 44.34,
    };
    const d = dist(lin, point);
    if (latch || passing || d < 0.105) {
      lin.idle(dt, g);
      lin.decision = 0;
      return true;
    }
    if (!clear(point.x, point.z, 0.29) || !visible(lin, point, 0.21, 0.01)) return this.clear(lin);
    const pace = g.sprint ? 4.65 : g.low ? 1.27 : g.listening ? 1.56 : 2.67;
    const speed = open ? 5.72 : clamp(1.09 + gate.progress * 6, 1.65, 4.22);
    if (lin.approach(point, dt, Math.min(speed, pace + 2.5 * d), 0.045, 0.054)) g.sound("softStep", lin);
    return true;
  }
}
