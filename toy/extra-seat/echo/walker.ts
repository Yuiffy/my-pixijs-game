import { route } from "./hunt";
import { clamp, clear, dist, visible, type Point } from "./plan";

export const angleDelta = (v:number) => Math.atan2(Math.sin(v), Math.cos(v));
export const facing = (a:Point, b:Point) => Math.atan2(b.x - a.x, b.z - a.z);
export const turn = (yaw:number, goal:number, dt:number, rate = 8) => yaw + angleDelta(goal - yaw) * (1 - Math.exp(-dt * rate));
export const ramp = (f:number) => clamp(f) ** 2 * (3 - 2 * clamp(f));

// The route endpoints are world positions. Chase and avoidance use the same
// collision volume as the original watcher, including live shutter changes.
export class Walker {
  x = 0;
  z = 0;
  yaw = 0;
  walk = 0;
  stride = 0;
  path:Point[] = [];
  decision = 0;
  stalled = 0;
  prevStep = 0;
  constructor(q:Point & { yaw?:number }) { this.place(q) }
  place(q:Point & { yaw?:number }) {
    this.x = q.x;
    this.z = q.z;
    this.yaw = q.yaw ?? this.yaw;
    this.path = [];
    this.stride = 0;
    this.walk = 0;
    this.prevStep = 0;
    this.decision = 0;
    this.stalled = 0;
  }
  idle(dt:number, watch?:Point) {
    if (watch) this.yaw = turn(this.yaw, facing(this, watch), dt, 5);
    this.walk *= Math.exp(-dt * 11);
  }
  approach(target:Point, dt:number, speed:number, stop:number, refresh = 0.36, height = 1.24) {
    const distance = dist(this, target);
    this.decision -= dt;
    if (distance < stop && visible(this, target, 0.05, height)) {
      this.idle(dt, target);
      return false;
    }
    if (this.decision <= 0) {
      this.path = route(this, target);
      this.decision = refresh;
    }
    const point = this.path[0];
    if (!point || speed <= 0) {
      this.stalled += dt;
      this.idle(dt, target);
      return false;
    }
    const range = dist(point, this);
    const step = Math.min(range, speed * dt);
    const k = range < 1e-5 ? 1 : step / range;
    const x = this.x + (point.x - this.x) * k;
    const z = this.z + (point.z - this.z) * k;
    if (!clear(x, z, 0.208)) {
      this.stalled += dt;
      this.decision = Math.min(this.decision, 0.12);
      this.idle(dt, target);
      return false;
    }
    if (range > 1e-5) {
      this.yaw = turn(this.yaw, facing(this, point), dt, 13);
      this.stalled = 0;
    }
    this.x = x; this.z = z;
    this.stride += step;
    this.walk += (1 - this.walk) * clamp(dt * 13);
    if (range <= step + 0.00001) this.path.shift();
    if (this.stride - this.prevStep >= (speed > 2.5 ? 0.93 : 0.66)) {
      this.prevStep = this.stride;
      return true;
    }
    return false;
  }
}
