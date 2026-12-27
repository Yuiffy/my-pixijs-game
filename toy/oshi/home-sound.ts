import { inBowl, isDrink, validMeal } from './provisions';
import { screenSound } from './screen-sound';
import { cookTime, mealTempo } from './supper';

import type { House, Worker } from './house';
import type { StreetAudio } from './audio';
import type { Story } from './home-stories';
import type { Spot } from './loft';
import { range, clamp, angle, delta } from './world';

// Short, non-musical physical effects through the existing local game mixer.
// Use pose clocks instead of timers so a paused scene cannot queue impacts.
export class HomeSound {
  private gain = -1;
  private nextDrop = 0;
  private nextRoom = 0;
  private nextCrew = 0;
  private heel = -1;
  private foot = new WeakMap<Worker, number>();
  private activity?: Spot;
  private presses = 0;
  private lastMealTime = -1;
  private prev?: House['together']['active'];
  private last = -1;
  private clinks = 0;
  private sports = 0;
  private channel = 0;
  constructor(private a: StreetAudio) {}
  private rush(hz: number, end: number, span: number, v: number, pan = 0, delay = 0, attack = 0.006) {
    this.a.voice('noise', hz, end, span, v, pan, delay, attack);
  }
  private china(v: number, pan = 0) {
    this.rush(4683, 1473, 0.063, 0.096 * v, pan);
    for (const [hz, span, level] of [
      [1871, 0.35, 0.054],
      [3196, 0.24, 0.014],
      [6632, 0.146, 0.009],
    ]) {
      this.a.voice('sine', hz, hz * 0.995, span, v * level, pan, 0.003, 0.001);
    }
  }
  private wet(v: number, pan: number) {
    this.rush(1140, 3290, 0.51, v * 0.073, pan, 0, 0.043);
    for (let j = 0; j < 4; j++) {
      const k = 915 + Math.random() * 479;
      this.a.voice('sine', k, k * 1.52, 0.071, v * 0.024, pan, j * 0.091 + 0.012, 0.004);
    }
  }
  private paper(v: number) {
    this.rush(1150, 4330, 0.217, v * 0.1, -0.21, 0, 0.055);
    this.rush(2360, 1080, 0.226, v * 0.091, 0.19, 0.108, 0.017);
    this.rush(779, 415, 0.107, v * 0.19, 0.24, 0.251);
  }
  private snap() {
    this.rush(4032, 994, 0.074, 0.247, 0.056);
    this.rush(2700, 1243, 0.048, 0.168, -0.08, 0.061, 0.002);
    this.rush(963, 355, 0.077, 0.172, 0, 0.088, 0.003);
  }
  private step(quiet: boolean, v: number, pan = 0) {
    const hi = quiet ? 650 : 1530;
    this.rush(hi, 272, 0.112, 0.116 * v, pan);
    this.rush(2560, hi, 0.106, 0.058 * v, pan, 0.036);
    this.a.voice('sine', quiet ? 136 : 165, 79, 0.071, 0.051 * v, pan, 0, 0.004);
  }
  private weather(h?: House) {
    const gain = h ? this.rain(h) : 0.063;
    if (this.a.rain && this.a.ctx && Math.abs(this.gain - gain) > 0.0007) {
      this.gain = gain;
      this.a.rain.gain.setTargetAtTime(gain, this.a.ctx.currentTime, 0.155);
    }
  }
  private rain(h: House) {
    const { x, z } = h.player;
    const wet = h.g.save.homeSky === 3;
    if (!wet) return 0;
    const open = x >= 31 && x < 37.4 && z < -4.4;
    const window = clamp((1 - z) * 0.184, 0, 1) * (x < 17 || x >= 48 || (x > 31 && x < 37.36) ? 1 : 0.5);
    return open ? 0.206 : 0.041 + 0.082 * window;
  }
  leave() {
    this.weather();
    this.activity = undefined;
    this.prev = undefined;
    this.last = -1;
  }
  private event(k: Story, t: number, pan: number) {
    const due = (time: number) => this.last < time && t >= time;
    if (k === 'reading' && due(0.16)) this.paper(0.84);
    else if (k === 'lights') {
      for (let i = 0; i < 3; i++) {
        const j = 0.54 * i;
        const dir = [0.32, -0.31, 0.015][i];
        if (due(j)) this.rush(812, 2635, 0.57, 0.098, dir, 0, 0.043);
        if (due(0.728 + j)) {
          this.rush(602, 84, 1.272, 0.319, dir, 0, 0.013);
          this.rush(4513, 1624, 0.643, 0.086, dir, 0.037);
          this.a.voice('sine', 123, 44, 0.466, 0.154, dir, 0, 0.013);
        }
      }
    } else if (k === 'drinks' && due(0.774)) this.china(1, pan);
    else if (k === 'breeze' && due(0.15)) this.rush(938, 223, 0.541, 0.12, pan, 0, 0.101);
    else if (k === 'muse' && due(0.17)) this.paper(0.503);
    else if (k === 'cakes' && due(0.176)) this.china(0.413, pan);
    else if (k === 'tea' && due(2.983)) this.china(0.58, pan);
    else if (k === 'supper' && due(1.12)) {
      this.rush(3810, 1719, 1.486, 0.167, -0.084, 0, 0.116);
      this.china(0.52, -0.27);
    } else if (k === 'hug' && due(0.49)) {
      this.rush(684, 197, 0.151, 0.247, pan);
      this.rush(427, 207, 0.157, 0.16, pan, 0.324);
    } else if ((k === 'pillow' || k === 'lean' || k === 'sway') && due(0.32)) this.rush(1023, 1843, 0.729, 0.094, pan, 0, 0.139);
    this.last = t;
  }
  tick(h: House) {
    const { a } = this;
    const p = h.player;
    const t = h.time;
    const { save } = h.g;
    if (!a.ctx || !a.bus) return;
    this.weather(h);
    if (!save.volume) return;
    if (h.photo || h.together.photograph) this.snap();
    const d = h.together.active;
    if (d !== this.prev || d?.count !== this.clinks) {
      this.prev = d;
      this.clinks = d?.count || 0;
      this.last = -0.1;
    }
    if (d && !d.onFoot && d.count > 0 && !Number.isFinite(d.end)) this.event(d.plan.key, d.time - d.event, 0.071);
    const q = h.using;
    if (q !== this.activity) {
      this.activity = q;
      this.lastMealTime = -1;
      this.presses = 0;
      if (q?.seat) this.rush(1394, 311, 0.5, 0.128, -0.072, 0, 0.072);
    }
    if (q && validMeal(q.dish)) {
      const delay = cookTime(q);
      const age = t - h.startedUsing - (q.served || 0) - delay;
      if (this.lastMealTime > age) this.lastMealTime = age - 0.02;
      if (delay && age >= 0 && this.lastMealTime < 0) {
        a.voice('sine', 1728, 1728, 0.158, 0.047, -0.051, 0, 0.002);
      }
      const period = mealTempo(q.dish);
      const phase = age / period;
      const last = this.lastMealTime / period;
      if (age >= 0 && phase % 1 >= 0.623 && last < Math.floor(phase) + 0.623) {
        if (isDrink(q.dish)) this.wet(0.509, -0.041);
        else if (inBowl(q.dish)) this.china(0.674);
        else this.rush(5928, 1293, 0.182, 0.086, 0.087);
      }
      this.lastMealTime = age;
    }
    if (q && (q.touches || 0) > this.presses) {
      this.presses = q.touches || 0;
      if (q.act === 'read' || q.act === 'frame') this.paper(0.85);
      if (q.act === 'paint') this.rush(2018, 921, 0.546, 0.119, -0.197, 0, 0.041);
      if (q.act === 'feed') this.wet(0.82, 0.153);
      if (q.act === 'tea') this.china(0.524);
      if (q.act === 'swing') this.rush(886, 199, 0.45, 0.116, -0.324, 0, 0.081);
    }
    const { games } = h;
    const nearbyTV = clamp((10 - Math.hypot(p.x - 35.55, p.z - 4.44)) / 6, 0, 1);
    screenSound(a, games.tv, nearbyTV);
    if (games.channel !== this.channel) {
      this.channel = games.channel;
      if (nearbyTV) this.rush(3011, 1203, 0.084, 0.156 * nearbyTV, 0.18);
    }
    if (games.shots > this.sports && (games.game === 'pool' || games.game === 'ping')) {
      this.a.voice('triangle', games.game === 'ping' ? 674 : 820, 449, 0.073, 0.062, 0.147, 0, 0.001);
      this.rush(2076, 543, 0.065, 0.176, 0.19);
    }
    this.sports = games.shots;
    const heel = Math.floor(p.walk / Math.PI);
    if (heel !== this.heel && this.heel !== -1 && p.pace > 0.67 && !p.jumping && !q && !p.riding) {
      this.step(
        save.homeFloor === 3 || (Math.abs(p.x) < 2 && Math.abs(p.z) < 1.86),
        clamp(p.pace * 0.22, 0.59, 1),
        heel % 2 ? 0.081 : -0.082,
      );
    }
    this.heel = heel;
    if (t > this.nextCrew) {
      const relative = (w: Worker) => Math.sin(delta(h.g.yaw, angle(p, w.actor)));
      for (const w of h.staff.values()) {
        const stride = Math.floor(w.actor.walk / Math.PI);
        const old = this.foot.get(w);
        this.foot.set(w, stride);
        if (
          old === undefined ||
          old === stride ||
          w.actor.pace < 0.74 ||
          w.toss ||
          h.companion === w ||
          h.spar?.has(w.actor)
        ) continue;
        const dist = range(w.actor, p);
        if (dist > 3.564 || dist < 0.5) continue;
        this.step(true, 0.57 / (dist + 0.4), relative(w) * 0.67);
        this.nextCrew = t + 0.195;
        break;
      }
    }
    if (t >= this.nextDrop && this.gain > 0.052) {
      this.nextDrop = t + 0.164 + 0.546 * Math.random();
      this.rush(2951, 916, 0.064, this.gain * 0.441, Math.random() * 1.65 - 0.825);
    }
    if (t < this.nextRoom) return;
    this.nextRoom = t + 0.457;
    if (q?.act === 'garden' || q?.act === 'wash' || q?.act === 'soak' || q?.act === 'shower') this.wet(0.47, -0.099);
    if ((q?.act === 'cook' && !q.dish) || (d && !d.onFoot && d.plan.key === 'supper')) this.rush(4712, 2173, 0.747, 0.071, -0.17, 0, 0.22);
    if (!q && !d && t % 2.046 < 0.458) {
      for (const w of h.staff.values()) {
        if (!w.visit || w.route.length || w.toss || range(p, w.actor) > 3.4) continue;
        const pan = Math.sin(delta(h.g.yaw, angle(p, w.actor)));
        if (w.visit.act === 'read' && Math.random() < 0.61) {
          this.paper(0.229);
          break;
        }
        if (w.visit.act === 'cook' || w.visit.act === 'garden') {
          this.rush(3161, 986, 0.935, 0.056, pan, 0, 0.072);
          break;
        }
      }
    }
  }
}
