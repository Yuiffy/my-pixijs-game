import { clamp } from './island';
import { feathers, inktips, names, callSigns, prices, outfits, clean, count, has } from './walk';
import type { Trip, Hiker } from './walk';

const key = SUMMIT_BOX ? 'summit.toy.journal.1' : 'summit.journal.1';
export const isTouch = () => window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
export const cheap = () => (navigator.hardwareConcurrency || 6) <= 4 || isTouch();
const toBits = (x: number) => (Number.isInteger(x) ? clamp(x, 0, 65535) : 0);
export function merge(a: number, b: number) {
  let bits = a;
  for (let i = 0; i < 16; i++) {
    if (has(b, i) && !has(a, i)) {
      bits += 2 ** i;
    }
  }
  return bits;
}
export const qualityNames = ['自动', '省电', '标准', '精细'];
export class Profile {
  color = 0;
  wing = 0;
  down = 0;
  freeColor = true;
  hat = 0;
  name = names[0];
  quiet = false;
  volume = 0.74;
  songs = true;
  sensitivity = 1;
  freeLook = true;
  invert = false;
  quality = 0;
  less = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  tags = true;
  chat = true;
  touch = isTouch();
  tips = false;
  stamps = 0;
  food = 0;
  walked = 0;
  trips = 0;
  private last = 0;
  private seed = -1;
  private done = -1;
  writable = true;
  constructor() {
    try {
      const s = JSON.parse(localStorage.getItem(key) || 'null');
      if (!s) {
        return;
      }
      this.freeColor = s.freeColor === true;
      this.name = clean(s.name, 10) || names[0];
      if (Number.isInteger(s.color) && names[s.color]) {
        this.color = s.color;
      }
      if (SUMMIT_BOX && !callSigns.includes(this.name)) {
        this.name = names[this.color];
      }
      if (Number.isInteger(s.wing) && inktips[s.wing]) {
        this.wing = s.wing;
      }
      if (Number.isInteger(s.down) && feathers[s.down]) {
        this.down = s.down;
      }
      if (Number.isInteger(s.hat) && outfits[s.hat]) {
        this.hat = s.hat;
      }
      if (Number.isInteger(s.quality) && qualityNames[s.quality]) {
        this.quality = s.quality;
      }
      if (Number.isFinite(s.volume)) {
        this.volume = clamp(s.volume);
      }
      if (Number.isFinite(s.sensitivity)) {
        this.sensitivity = clamp(s.sensitivity, 0.4, 2);
      }
      for (const k of ['quiet', 'less', 'invert', 'freeLook', 'songs', 'tags', 'chat', 'touch', 'tips'] as const) {
        if (typeof s[k] === 'boolean') {
          this[k] = s[k];
        }
      }
      // Earlier builds stored the old tutorial default on everyone's first visit.
      if (s.hintVersion !== 2) this.tips = false;
      this.stamps = toBits(s.stamps);
      this.food = toBits(s.food);
      this.trips = toBits(s.trips);
      if (Number.isFinite(s.walked)) {
        this.walked = Math.max(0, s.walked);
      }
    } catch {
      this.writable = false;
    }
  }
  open(i: number) {
    return prices[i] <= count(this.stamps);
  }
  save() {
    try {
      const {
        name,
        color,
        hat,
        wing,
        down,
        quiet,
        volume,
        songs,
        sensitivity,
        freeLook,
        invert,
        quality,
        less,
        tags,
        chat,
        touch,
        tips,
        stamps,
        food,
        trips,
        walked,
      } = this;
      localStorage.setItem(
        key,
        JSON.stringify({
          freeColor: this.freeColor,
          hintVersion: 2,
          name,
          color,
          hat,
          wing,
          down,
          quiet,
          volume,
          songs,
          sensitivity,
          freeLook,
          invert,
          quality,
          less,
          tags,
          chat,
          touch,
          tips,
          stamps,
          food,
          trips,
          walked,
        }),
      );
    } catch {
      this.writable = false;
    }
  }
  continuing(t: Trip, p: Hiker) {
    this.seed = t.seed;
    this.last = p.body.travel;
    if (t.lit) this.done = t.seed;
  }
  record(t: Trip, p: Hiker, leaving = false) {
    if (this.seed !== t.seed) {
      this.last = 0;
      this.seed = t.seed;
    }
    const was = count(this.stamps);
    const f = merge(this.food, t.dishes);
    const stamps = merge(this.stamps, t.finds);
    const win = t.lit && this.done !== t.seed;
    if (!leaving && f === this.food && stamps === this.stamps && !win && p.body.travel - this.last < 80) {
      return '';
    }
    this.walked += Math.max(0, p.body.travel - this.last);
    this.last = p.body.travel;
    if (win) {
      this.done = t.seed;
      this.trips++;
    }
    this.stamps = stamps;
    this.food = f;
    this.save();
    return outfits.filter((_, i) => prices[i] > was && this.open(i)).join('、');
  }
  applyColor(i: number) {
    if (!names[i]) {
      return;
    }
    if (this.name === names[this.color]) {
      this.name = names[i];
    }
    this.freeColor = false;
    this.color = i;
    this.save();
  }
}
