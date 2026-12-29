import { dateWalls } from "./datePlan";
import { clear, dist, type Point } from "./plan";
import type { Play } from "./play";
import { ramp } from "./walker";

type Axis = "x" | "z";
export type PaneHit = Point & { y: number; axis: Axis; side: number };

// Test the actual last collision sample, before the coin backs away from
// the wall. Bronze rails, the sill, the crosspiece and mullions don't sing.
export function hitWindow(from: Point, x: number, y: number, z: number): PaneHit | undefined {
  if (y < 0.56 || y > 2.95 || Math.abs(y - 2.49) < 0.043) return;
  for (const wall of dateWalls) {
    if (wall.style !== "cafe" && wall.style !== "shop") continue;
    if (Math.abs(x - wall.x) > wall.w * 0.5 + 0.025 || Math.abs(z - wall.z) > wall.d * 0.5 + 0.025) continue;
    const axis = wall.w < wall.d ? "x" : "z";
    const width = Math.max(wall.w, wall.d);
    const segment = width / Math.ceil(width / 1.56);
    const u = (axis === "x" ? z - wall.z : x - wall.x) + width * 0.5;
    if (u < 0.095 || width - u < 0.095 || Math.abs(u - Math.round(u / segment) * segment) < 0.042) continue;
    const side = Math.sign(wall[axis] - from[axis]);
    if (side) return { x, y, z, axis, side, [axis]: wall[axis] };
  }
}

type Listener = Point & {
  variant: number;
  attention: Point;
  bait: number;
  walk: number;
  lured: boolean;
};

const lastBeat = 1.35;
const beats = [0, 0.46, lastBeat];
const anticipation = 0.22;

// One woman on the far side can answer. Everyone else follows the
// ordinary coin sound. Never pause the chase or move a player for this.
export function answerAtPane(hit: PaneHit, caller: Listener[]) {
  const { axis, side } = hit;
  const to = { x: hit.x, z: hit.z, [axis]: hit[axis] + side * 0.31 };
  if (!clear(to.x, to.z, 0.208)) return;
  const who = caller.filter(q => (q[axis] - hit[axis]) * side > 0)
    .sort((a, b) => dist(a, hit) - dist(b, hit))[0];
  if (!who) return;
  who.attention = to;
  return new WindowReply(hit, who);
}

export class WindowReply {
  count = 0;
  weight = 0;
  tap = 0;
  age = 0;
  readonly hand: Point & { y: number };
  constructor(readonly hit: PaneHit, readonly who: Listener) {
    this.hand = { ...hit, y: 1.26 };
  }
  get mark() { return this.count ? this.hand : this.hit; }
  stop() {
    if (this.count && this.count < beats.length) this.who.bait = Math.max(0, this.who.bait - lastBeat);
  }
  tick(g: Play, dt: number) {
    const q = this.who;
    const { axis, side } = this.hit;
    this.age += dt;
    if (!q.lured || (this.count && !g.low)) {
      this.stop();
      return false;
    }
    const distance = dist(q, q.attention);
    const ready = (q[axis] - this.hit[axis]) * side > 0 && distance < 1.35;
    const near = ready && distance < 0.86 && q.walk < 0.16;
    if (ready && !this.count) {
      // Bring the knuckles up to the pane, independently of how high
      // the player threw. The palm doesn't follow them across the aisle.
      const across = axis === "x" ? "z" : "x";
      this.hand[across] = q[across] * 0.65 + this.hit[across] * 0.35;
    }
    const phase = anticipation - q.bait + (this.count ? lastBeat : 0);
    if (phase >= 0 && !this.count) {
      if (!g.low || !near || q.bait <= 0) return false;
      q.bait += lastBeat;
    }
    if (this.count < beats.length && phase >= beats[this.count]) {
      this.age = 0;
      this.count++;
      g.sound("paneTap", this.hand);
    }
    const lift = ready ? ramp((phase + 0.87) / 0.58) * (1 - ramp((phase - lastBeat) / 0.25)) : 0;
    this.weight += (lift - this.weight) * Math.min(1, 15 * dt);
    this.tap = 0;
    for (const t of beats) this.tap = Math.max(this.tap, ramp(1 - Math.abs(phase - t) / 0.165));
    return phase < lastBeat + 0.4;
  }
}
