import { clamp, clear, dist, patrol, visible, type Point } from "./plan";

// Search on the same half-metre grid used for clearance checks. No navigation
// links through closed doors, shop counters, or between different floors.
const stride = 137;
// Use one clearance for actual movement and line-of-sight shortcuts. A
// watcher grazing a corner must still be able to plan its next step.
const radius = 0.208;
const canWalk = (a: Point, b: Point) => visible(a, b, radius, 0.01);
const previous = new Int32Array(stride * 438);
const queue = new Int32Array(previous.length);
export function route(a: Point, b: Point) {
  if (canWalk(a, b)) return [{ x: b.x, z: b.z }];
  let first = 0;
  let count = 0;
  const origin = a.x > 160 ? 220 : a.x > 50 ? 100 : 0;
  const start = Math.round(2 * (a.x - origin)) + 68 + stride * (Math.round(2 * a.z) + 60);
  const pos = (i:number) => ({ x: origin + ((i % stride) - 68) / 2, z: (Math.floor(i / stride) - 60) / 2 });
  queue[count++] = start;
  previous.fill(-1);
  previous[start] = start;
  let best = start;
  let nearest = dist(a, b);
  while (first < count) {
    const k = queue[first++];
    const p = k === start ? a : pos(k);
    const d = dist(p, b);
    if (d < nearest) {
      best = k;
      nearest = d;
    }
    if (nearest < 0.42) break;
    for (const i of [k - 1, k + 1, k - stride, k + stride]) {
      if (previous[i] !== -1 || Math.abs((i % stride) - (k % stride)) > 1) continue;
      const q = pos(i);
      if (!clear(q.x, q.z, 0.245) || !canWalk(p, q)) continue;
      previous[i] = k;
      queue[count++] = i;
    }
  }
  const nodes: Point[] = [];
  while (best !== start) {
    nodes.push(pos(best));
    best = previous[best];
  }
  const out: Point[] = [];
  let anchor = a;
  for (let i = nodes.length - 1; i >= 0;) {
    let next = i;
    while (next > 0 && canWalk(anchor, nodes[next - 1])) next--;
    anchor = nodes[next];
    out.push(anchor);
    i = next - 1;
  }
  if (canWalk(anchor, b)) out.push({ x: b.x, z: b.z });
  return out;
}
export type Sound = (kind: string, p?: Point) => void;
export class Watcher {
  x = 0;
  z = 0;
  yaw = 0;
  zone = -1;
  step = 0;
  stride = 0;
  motion = 0;
  foot = 0;
  grace = 0;
  state: "idle" | "patrol" | "listen" | "pursue" | "search" = "idle";
  path: Point[] = [];
  target: Point = { x: 0, z: 0 };
  locked = 0;
  seen = 0;
  wait = 0;
  index = 0;
  repath = 0;
  wake(area: number, delay: number) {
    this.zone = area;
    this.grace = delay;
    this.index = 0;
    this.seen = 0;
    this.locked = 0;
    this.state = "patrol";
    this.path = [];
    this.wait = 0;
    Object.assign(this, patrol[area][0]);
    this.yaw = Math.PI;
    this.go(patrol[area][1]);
  }
  go(p: Point) {
    this.target = { x: p.x, z: p.z };
    this.path = route(this, p);
    this.repath = 0.33;
  }
  hear(p: Point, coin: boolean, r: number) {
    if (
      this.state === "idle" ||
      (this.grace > 0.8 && !coin) ||
      dist(this, p) > r
    ) return;
    if (
      !coin &&
      (this.locked > 0 ||
        this.state === "pursue" ||
        (this.repath > 0 && this.state === "listen"))
    ) return;
    if (coin) {
      this.locked = this.zone === 2 ? 4.8 : 2.65;
      this.seen = 0;
      this.wait = 0.22;
    }
    this.state = "listen";
    this.go(p);
  }
  tick(dt: number, p: Point, crouch: boolean, alert: boolean, sound: Sound) {
    if (this.state === "idle") return false;
    this.motion *= Math.exp(-dt * 14);
    this.foot -= dt;
    this.grace -= dt;
    this.locked -= dt;
    this.wait -= dt;
    this.repath -= dt;
    if (this.grace > 0) return false;
    const d = dist(this, p);
    const dot =
      ((p.x - this.x) * Math.sin(this.yaw) +
        (p.z - this.z) * Math.cos(this.yaw)) /
      (d || 0.001);
    const sees =
      d < (crouch ? 3.6 : alert ? 11 : 7.4) &&
      (dot > 0.32 || d < 1.85) &&
      visible(this, p, 0.08, crouch ? 0.72 : 1.25);
    if (sees && this.locked <= 0) {
      this.seen = 1.45;
      if (this.state !== "pursue") {
        sound("alarm", this);
        this.wait = 0.32;
        this.repath = 0;
      }
      this.state = "pursue";
      if (this.repath <= 0) this.go(p);
    } else this.seen -= dt;
    if (this.state === "pursue" && this.seen <= 0) this.state = "listen";
    if (d < 0.76 && visible(this, p, 0.02, 0.05)) return true;
    if (this.wait > 0) return false;
    const q = this.path[0];
    if (!q) {
      if (this.state === "listen") {
        this.state = "search";
        this.wait = 1.65;
        return false;
      }
      if (this.state === "pursue") return false;
      this.index = (this.index + 1) % patrol[this.zone].length;
      this.state = "patrol";
      this.go(patrol[this.zone][this.index]);
      return false;
    }
    const speed =
      this.state === "pursue" ? 3.65 : this.state === "listen" ? 2.88 : 1.19;
    const range = dist(q, this);
    const k = clamp((dt * speed) / (range || 1));
    const x = this.x + (q.x - this.x) * k;
    const z = this.z + (q.z - this.z) * k;
    this.yaw = Math.atan2(q.x - this.x, q.z - this.z);
    if (!clear(x, z, radius)) {
      this.go(this.target);
      return false;
    }
    this.x = x;
    this.z = z;
    const traveled = range * k;
    this.step += traveled;
    this.stride += traveled;
    if (traveled > 0.0001) this.motion = 1;
    if (this.step > 0.85) {
      this.step = 0;
      this.foot = 0.37;
      sound("keys", this);
    }
    if (k >= 1 || range < 1e-6) this.path.shift();
    return false;
  }
}
