import type { Play } from "./play";
import { clamp, dist } from "./plan";
import { facing, ramp } from "./walker";

// The appointment only takes shape if you stop to look at Dad's ticket.
// No timeout, points or effect on the evenings you can keep.
export const ticket = { x: -5.193, y: 0.513, z: 13.028 };
export const queues = [
  { x: -3.12, z: 11.236, front: 1, number: "016" },
  { x: 3.12, z: 11.236, front: 1, number: "017" },
  { x: 4.665, z: 15.114, front: -1, number: "018" },
];
export const screenY = 1.626;
const right = queues.findIndex(q => q.number === "017");

export class Clinic {
  readonly counters;
  private readonly seat;
  private gaze = 0;
  private rustled = false;
  private flutter = 0;
  private bell = 0;
  private retry = 0;
  private sinceAnswer = 0;
  private cooling = 0;
  age = 0;
  held = false;
  missed = -1;

  constructor(x: number) {
    this.counters = queues.map(q => ({ ...q, x: q.x + x }));
    this.seat = { ...ticket, x: x + ticket.x };
  }
  reset() {
    this.gaze = 0;
    this.rustled = false;
    this.flutter = 0;
    this.bell = 0;
    this.retry = 0;
    this.sinceAnswer = 0;
    this.cooling = 0;
    this.age = 0;
    this.missed = -1;
  }
  get calling() { return this.age > 0 && !this.held }
  get light() { return ramp(this.age / 1.16) * (1 - ramp(this.cooling / 1.75)) }
  get paper() {
    return ramp(this.age / 0.56) * (1 - ramp((this.sinceAnswer - 2.46) / 0.75));
  }
  pulse(i: number) {
    return i === right && this.calling ? ramp((this.bell - 3.55) / 0.97) : 0;
  }
  get lift() {
    const wave = this.flutter > 0 ? Math.sin(this.flutter * Math.PI) ** 2 : 0;
    return (wave + ramp(this.gaze / 0.54)) * (1 - ramp(this.age / 0.56));
  }
  hear(g: Play) {
    return !this.held && !this.age && !g.story.phone && g.x > this.seat.x + 0.27 &&
      dist(g, this.seat) < 2.81 && g.pitch < 0.27 && Math.cos(g.yaw - facing(g, this.seat)) > 0.68;
  }
  private reading(g: Play) {
    // Listening catches the loose edge of the ticket. Keep the silent
    // gaze route precise so looking at Dad never chooses for the player.
    if (g.listening && this.hear(g)) return true;
    const d = dist(g, this.seat);
    if (d > 2.25 || g.x < this.seat.x + 0.33) return false;
    const pitch = Math.atan2(this.seat.y - g.y, d);
    const forward = Math.cos(g.pitch) * Math.cos(pitch) * Math.cos(facing(g, this.seat) - g.yaw);
    return forward + Math.sin(pitch) * Math.sin(g.pitch) > 0.986;
  }
  near(g: Play) {
    if (!this.calling || g.story.phone || this.age < 1.16 || this.retry > 0) return -1;
    return this.counters.findIndex(q => (g.z - q.z) * q.front > 0.18 && dist(g, q) < 1.94 &&
      Math.cos(facing(g, q) - g.yaw) > 0.75 && Math.abs(g.pitch) < 0.88,);
  }
  answer(g: Play, i: number) {
    if (i !== right) {
      this.missed = i;
      this.retry = 1.2;
      this.bell = 0.82;
      g.sound("off", this.counters[i]);
      return;
    }
    this.held = true;
    g.sound("stamp", this.counters[i]);
    g.save();
  }
  step(g: Play, dt: number) {
    if (g.story.phone) return;
    if (this.held) {
      this.cooling += dt;
      this.sinceAnswer += dt;
      return;
    }
    if (!this.age) {
      if (!this.rustled && this.hear(g)) {
        this.rustled = true;
        this.flutter = 2;
        g.sound("fabric", this.seat);
      }
      this.flutter = Math.max(0, this.flutter - dt * 1.94);
      this.gaze = clamp(this.gaze + dt * (this.reading(g) ? 1 : -3));
      if (this.gaze < 0.54) return;
      g.sound("linen", this.seat);
      this.bell = 1.16;
    }
    this.age += dt;
    this.bell -= dt;
    this.retry = Math.max(0, this.retry - dt);
    if (!this.retry) this.missed = -1;
    if (this.bell <= 0) {
      g.sound("phoneTap", this.counters[right]);
      this.bell = 4.52;
    }
  }
  state(g: Play) {
    return { calling: this.calling, held: this.held, target: this.near(g), missed: this.missed, lift: this.lift };
  }
}
