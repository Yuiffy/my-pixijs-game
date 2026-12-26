import * as T from 'three';
import type { House, Worker } from './house';
import { angle, delta, clamp, range, point, type Point } from './world';
import { mascot } from './crew';
import { grip } from './home-grip';

const middle = new T.Vector3();
const left = new T.Vector3();
const right = new T.Vector3();
const palm = new T.Vector3();
const pi = Math.PI;
function clearLine(h: House, a: Point, b: Point) {
  const n = Math.max(1, Math.ceil(range(a, b) / 0.114));
  for (let i = 1; i <= n; i++) {
    if (!h.free(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n)) return false;
  }
  return true;
}
export class HomeWalk {
  private worker?: Worker;
  private side = 1;
  private bearing = 0;
  private waypoints: Point[] = [];
  private repath = 0;
  private start = 0;
  private stride = 0;
  private speed = 0;
  private focus = 0;
  private still = 0;
  clear() {
    this.worker = undefined;
    this.waypoints = [];
    this.repath = 0;
    this.speed = 0;
    this.focus = 0;
  }
  // Walk a small arc when exchanging places. Fall into single file at doors.
  // Take the same indoor paths as a resident if a bookcase cuts off a corner.
  tick(h: House, w: Worker, dt: number) {
    const a = w.actor;
    const p = h.player;
    if (this.worker !== w) {
      this.clear();
      this.worker = w;
      this.start = h.time;
      this.still = h.time;
      this.stride = a.walk;
      this.bearing = angle(p, a);
      this.side = Math.sin(this.bearing - p.yaw) < 0 ? -1 : 1;
    }
    const age = h.time - this.start;
    const close = range(p, a);
    const desired = p.yaw + (this.side * pi) / 2;
    const bend = delta(this.bearing, desired);
    const dir = this.bearing + clamp(bend, -dt * 5.82, dt * 5.82);
    this.bearing = dir;
    const stride = mascot(a.role) ? 0.862 : 0.692;
    const lag = p.pace > 0.25 ? Math.min(0.16, p.pace * 0.039) : 0.012;
    let target: Point | undefined;
    for (const theta of [
      dir,
      desired,
      desired + this.side * 0.47,
      desired + this.side * 0.86,
      p.yaw + pi,
      desired + pi,
    ]) {
      const q = point(
        p.x + Math.sin(theta) * stride - Math.sin(p.yaw) * lag,
        p.z - Math.cos(theta) * stride + Math.cos(p.yaw) * lag,
      );
      if (!h.free(q.x, q.z) || !clearLine(h, p, q)) continue;
      if (range(a, q) < 1.6 && clearLine(h, a, q)) {
        target = q;
        this.waypoints = [];
        break;
      }
    }
    if (!target) {
      if (h.time >= this.repath) {
        this.repath = h.time + 0.217;
        this.waypoints = h.route(a, p);
      }
      while (this.waypoints.length && range(this.waypoints[0], a) < 0.06) this.waypoints.shift();
      target = this.waypoints[0] || p;
    }
    const d = range(target, a);
    const facing = angle(a, target);
    const limit = Math.min(7.46, Math.max(2.62, p.pace + 1.36) + Math.max(0, close - 0.96) * 3);
    const step = age < 0.108 && close < 0.98 ? 0 : Math.min(d, dt * limit, d * dt * (p.pace > 0.1 ? 28 : 14));
    const x = a.x + Math.sin(facing) * step;
    const z = a.z - Math.cos(facing) * step;
    const ax = a.x;
    const az = a.z;
    if (h.free(x, z)) {
      a.x = x;
      a.z = z;
    } else if (h.free(x, a.z)) a.x = x;
    else if (h.free(a.x, z)) a.z = z;
    const travel = Math.hypot(a.x - ax, a.z - az);
    const speed = travel / Math.max(0.0001, dt);
    this.speed += (speed - this.speed) * (1 - Math.exp(-dt * 17));
    this.stride += travel * 2.493;
    a.walk = this.stride;
    a.pace = this.speed < 0.13 ? 0 : this.speed;
    if (a.pace > 0.3 || p.pace > 0.3) this.still = h.time;
    const glance = h.time - this.still;
    const look = glance > 0.62 && Math.cos((glance - 0.62) * 1.73) > 0.04;
    this.focus += ((look ? 1 : 0) - this.focus) * (1 - Math.exp(-dt * 4.2));
    const aim = close > 1.025 ? facing : p.yaw - this.side * 0.197 * this.focus;
    a.yaw += clamp(delta(a.yaw, aim), -dt * 7.3, dt * 7.3);
  }
  pose(h: House, w: Worker) {
    if (h.holding || this.worker !== w || h.using || h.together.active || h.player.jumping || h.player.act === 'roll') return;
    const a = h.puppet;
    const b = w.puppet;
    if (mascot(w.actor.role)) {
      b.pivot.rotation.y += this.focus * this.side * 0.427;
      return;
    }
    const gap = a.root.position.distanceTo(b.root.position);
    if (gap > 1.117 || gap < 0.329) return;
    const focus = this.focus * this.side;
    const look = Math.sin(h.time * 2.169);
    a.turn('Head', 0.063 * look, -0.412 * focus, -0.061 * focus);
    b.turn('Head', 0.077 * look, 0.631 * focus, 0.082 * focus);
    const swing = Math.sin(this.stride * 0.982 + 0.12) * Math.min(0.112, 0.033 * h.player.pace);
    middle.lerpVectors(a.root.position, b.root.position, 0.5);
    const { yaw } = h.player;
    middle.y += Math.min(a.size, b.size) * 0.516 + 0.01 * look + Math.abs(swing) * 0.24;
    middle.x += Math.sin(yaw) * (0.128 + swing);
    middle.z -= Math.cos(yaw) * (0.128 + swing);
    a.root.worldToLocal(left.copy(middle));
    b.root.worldToLocal(right.copy(middle));
    for (const [p, v] of [
      [a, left],
      [b, right],
    ] as const) {
      const sign = v.x >= 0 ? 1 : -1;
      const arm = sign === 1 ? 'Left' : 'Right';
      palm.copy(v);
      // Keep a slight overlap at the metacarpals. Wrists shouldn't meet.
      palm.x += 0.028 * sign;
      grip(p, arm, palm.x, palm.y, palm.z, sign * 0.57, -1, -0.914);
      p.turn(`${arm}Hand`, -0.074, -0.187 * sign, 0.188 * sign);
    }
  }
}
