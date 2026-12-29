import type { Play } from "./play";
import { block, clamp } from "./plan";
import { ramp } from "./walker";

export const offset = 4.25;
export const threshold = 24.46;
export const runLength = 21.6;
export const lastKnob = 48.51;
export const doors = 5;
export const years = 25;
export const span = runLength / doors;
const doorstep = lastKnob - 2.2;

const faces = [
  ["周宁", "本人", "只吃一顿饭"],
  ["周宁", "本人", "两家都满意"],
  ["周宁", "本人", "替你回了好"],
  ["表妹", "联系人　周宁", "只吃一顿饭"],
  ["表妹", "联系人　周宁", "我替她回了"],
  ["表妹", "联系人　周宁", "她总会懂的"],
];
export class Schedule {
  active = false;
  age = 0;
  distance = 0;
  loan = false;
  private echo = -1;
  private pending: "saleTake" | "thirdRumor" | null = null;
  takeEcho() {
    const next = this.pending;
    this.pending = null;
    return next;
  }
  private counter = 0;
  private missed = false;
  private latched;
  constructor(x: number) {
    this.latched = block(x + offset - 1.18, x + offset + 1.18, 24.39, 24.62, 3.39, "schedule");
  }
  get open() {
    return ramp(this.age / 1.24);
  }
  get walking() {
    return this.distance > 0;
  }
  get progress() {
    return clamp(this.distance / runLength);
  }
  get index() {
    return Math.floor(this.progress * doors);
  }
  get person() {
    return faces[this.index];
  }
  get months() {
    return Math.floor(this.progress * years * 12);
  }
  get spent() {
    return Math.floor(this.months / 12);
  }
  reset() {
    this.active = false;
    this.loan = false;
    this.latched.h = 3.39;
    this.age = 0;
    this.distance = 0;
    this.missed = false;
    this.counter = 0;
    this.echo = -1;
    this.pending = null;
  }
  enter(g: Play, credit: boolean) {
    this.active = true;
    this.loan = credit;
    this.age = 0.01;
    g.sound("gate", { x: g.x, z: threshold });
  }
  get warned() {
    return this.index >= 3;
  }
  get waiting() {
    return this.missed && this.distance >= doorstep - threshold - 0.0001;
  }
  // If the phone covered the change of name, a held key isn't consent to
  // cross the final door. Stop at the last sheet, never pull the player back.
  approach(g: Play, dz: number) {
    if (!this.warned || dz <= 0) this.missed = false;
    else if (g.story.phone) this.missed = true;
    return this.missed && dz > 0 ? Math.min(dz, Math.max(0, doorstep - g.z)) : dz;
  }
  step(g: Play, dt: number, x: number) {
    this.age += dt;
    if (this.open > 0.84) this.latched.h = 0;
    const old = this.index;
    this.distance = g.x > x + 2.52 ? Math.max(0, g.z - threshold) : 0;
    if (!this.walking) {
      if (this.echo >= 0) {
        g.sound("latch");
        this.echo = -1;
        this.pending = null;
        this.counter = 0;
      }
      return false;
    }
    if (old !== this.index) {
      g.sound(this.index > old ? "stamp" : "linen");
    }
    const marker = this.loan ? 3 : 2;
    const free = !g.story.line && !g.story.phone;
    if (this.index > this.echo) {
      this.echo = this.index;
      if (!this.index && free) {
        const first = g.story.messages.includes("firstRumor") ? "firstRumor" : "firstOther";
        g.story.say(g, this.loan ? "saleDad" : first);
      }
      // The stamp can fall a fraction before the recording ends. Keep
      // that line while moving on, but let a retreat silence it.
      if (this.index === marker) this.pending = this.loan ? "saleTake" : "thirdRumor";
    }
    if (this.pending && this.index >= marker && free) g.story.say(g, this.takeEcho()!);
    const pulse = this.loan ? Math.floor(this.months / 6) : Math.floor(this.distance * 1.2);
    if (pulse !== this.counter) {
      g.sound(this.counter > pulse ? "reelTooth" : "throwFilm");
      this.counter = pulse;
    }
    return !g.story.phone && !this.missed && g.z >= lastKnob - 0.965;
  }
}
