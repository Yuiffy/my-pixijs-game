import * as T from 'three';
import type { Puppet } from './actors';
import { names } from './entity';
import type { Actor } from './entity';
import { grip, localBone } from './home-grip';
import { angle, clamp, range } from './world';

const foot = new T.Vector3();
const { smoothstep } = T.MathUtils;
function fighter(actor: Actor, delay: number) {
  return {
    actor,
    score: 0,
    strikes: 0,
    blocks: 0,
    wind: 0,
    cooldown: delay,
    recover: 0,
    block: 0,
    guard: 0,
    recoil: 0,
    evade: 0,
    sidestep: 1,
    push: 0,
    side: 1,
    direction: 0,
  };
}
type Fighter = ReturnType<typeof fighter>;

// A point bout has its own clock and counters. Never enter raid combat or
// modify health, weapons, stamina, inventory, or a resident's assigned job.
export class HomeSpar {
  readonly first: Fighter;
  readonly second: Fighter;
  private clock = 0;
  private queued = 0;
  private message = '';
  private flash = 0;
  private center: { x: number; z: number };
  done = false;
  result = '';
  constructor(
    public a: Actor,
    public b: Actor,
    public manual: boolean,
    private free: (x: number, z: number) => boolean,
  ) {
    this.first = fighter(a, manual ? 0 : 0.55);
    this.second = fighter(b, manual ? 1.05 : 0.94);
    this.center = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 };
    this.second.sidestep = -1;
    a.yaw = angle(a, b);
    b.yaw = angle(b, a);
  }
  has(a: Actor) {
    return this.a === a || this.b === a;
  }
  punch() {
    this.queued = 0.21;
  }
  private clear(a: Actor, b: Actor) {
    for (let i = 1; i < 7; i++) if (!this.free(a.x + ((b.x - a.x) * i) / 7, a.z + ((b.z - a.z) * i) / 7)) return false;
    return true;
  }
  private move(f: Fighter, other: Actor, dt: number, direction: number, speed: number) {
    const a = f.actor;
    const { x } = a;
    const { z } = a;
    const room = (nx: number, nz: number) => {
      const d = Math.hypot(nx - other.x, nz - other.z);
      const radius = Math.hypot(nx - this.center.x, nz - this.center.z);
      return (
        (d >= 0.68 || d > range(a, other)) &&
        (radius < 2.1 || radius < Math.hypot(a.x - this.center.x, a.z - this.center.z)) &&
        this.free(nx, nz)
      );
    };
    const nx = x + Math.sin(direction) * dt * speed;
    const nz = z - Math.cos(direction) * dt * speed;
    if (room(nx, nz)) {
      a.x = nx;
      a.z = nz;
    } else if (room(nx, z)) a.x = nx;
    else if (room(x, nz)) a.z = nz;
    const moved = Math.hypot(a.x - x, a.z - z);
    a.pace = moved / Math.max(0.0001, dt);
    a.walk += moved * 7.35;
  }
  private prepare(f: Fighter, r: Fighter, dt: number, human: boolean, dir: number | null, punch: boolean, guard: boolean) {
    const a = f.actor;
    const target = r.actor;
    const d = range(a, target);
    a.yaw = angle(a, target);
    f.cooldown = Math.max(0, f.cooldown - dt);
    f.recover = Math.max(0, f.recover - dt);
    f.recoil = Math.max(0, f.recoil - dt);
    f.evade = Math.max(0, f.evade - dt);
    f.block = Math.max(0, f.block - dt);
    const ready = !f.wind && !f.recover && !f.recoil;
    if (!human) {
      // A readable feint, a sidestep, then a committed jab or cross.
      const response = (r.strikes + f.strikes * 2 + a.id) % 5;
      if (ready && r.wind > 0 && r.wind < 0.17 && d < 1.24 && !f.evade && !f.block) {
        if (response === 0) f.evade = 0.32;
        else if (response === 1 || response === 3) f.block = 0.31;
      }
      guard = f.block > 0;
      punch = !f.evade && d < 1.18;
    }
    const blocking = guard && ready;
    f.guard = clamp(f.guard + (blocking ? dt * 12 : -dt * 10), 0, 1);
    if (ready && punch && !guard && !f.cooldown && this.clear(a, target)) {
      f.strikes++;
      f.side = f.strikes % 2 ? 1 : -1;
      f.wind = (human ? 0.18 : 0.35) + (f.side < 0 ? 0.05 : 0);
      f.direction = a.yaw;
      f.cooldown = human ? 0.57 : 1.16 + ((f.strikes * 7 + a.id) % 5) * 0.096;
      if (human) this.queued = 0;
    }
    let yaw = dir ?? a.yaw;
    let speed = dir === null ? 0 : blocking ? 1.05 : 2.1;
    if (!human) {
      const approach = d > 1.08 || (!f.cooldown && d > 0.96);
      yaw = a.yaw + f.sidestep * (approach ? 0.18 : Math.PI * 0.57);
      speed = approach ? 1.55 : 0.59;
      if (f.evade) {
        yaw = a.yaw + f.sidestep * 2.39;
        speed = 2.12;
      }
      if (blocking) speed = 0.24;
    }
    if (f.recover) {
      speed *= 0.23;
    }
    if (f.wind) {
      yaw = f.direction;
      speed = f.wind < 0.13 && d > 0.78 ? 1.62 : 0.13;
    }
    if (f.push > 0 || d < 0.64) {
      yaw = a.yaw + Math.PI;
      speed = Math.max(d < 0.64 ? 1.45 : 0, f.push);
      f.push = Math.max(0, f.push - dt * 7.5);
    }
    this.move(f, target, dt, yaw, speed);
    if (!human && speed > 0.43 && a.pace < 0.05) f.sidestep *= -1;
  }
  private contact(f: Fighter, r: Fighter, dt: number) {
    if (!f.wind) return;
    f.wind = Math.max(0, f.wind - dt);
    if (f.wind) return;
    f.recover = 0.31;
    f.sidestep *= -1;
    const a = f.actor;
    const b = r.actor;
    if (range(a, b) > 1.06 || Math.cos(angle(a, b) - f.direction) < 0.79 || !this.clear(a, b)) {
      this.message = '闪开了';
    } else if (r.guard > 0.55) {
      r.blocks++;
      r.push = 0.86;
      f.push = 0.72;
      f.cooldown = Math.max(f.cooldown, 0.51);
      r.cooldown = Math.min(r.cooldown, 0.13);
      this.message = `${names[b.role]} 格挡 · 可反击`;
    } else {
      f.score++;
      f.cooldown = Math.max(f.cooldown, 0.74);
      r.recoil = 0.34;
      r.push = 1.92;
      r.wind = 0;
      r.cooldown = Math.max(r.cooldown, 0.44);
      this.message = `${names[a.role]} 得分`;
    }
    this.flash = 0.59;
  }
  tick(dt: number, dir: number | null = null, punch = false, guard = false) {
    if (this.done || dt <= 0) return;
    const n = Math.ceil(dt * 60);
    const step = dt / n;
    const l = this.first;
    const r = this.second;
    for (let i = 0; i < n && !this.done; i++) {
      this.clock += step;
      this.flash = Math.max(0, this.flash - step);
      this.prepare(l, r, step, this.manual, dir, punch || this.queued > 0, guard);
      this.prepare(r, l, step, false, null, false, false);
      this.queued = Math.max(0, this.queued - step);
      this.contact(l, r, step);
      this.contact(r, l, step);
      if (Math.max(l.score, r.score) >= 3 || this.clock >= 24) {
        this.done = true;
        this.a.pace = 0;
        this.b.pace = 0;
        const winner = l.score === r.score ? '平手' : `${names[(l.score > r.score ? this.a : this.b).role]} 获胜`;
        this.result = `切磋结束 · ${winner}\u3000${l.score} 比 ${r.score}`;
      }
    }
  }
  pose(a: Actor, b: Puppet) {
    if (!this.has(a)) return;
    const f = a === this.a ? this.first : this.second;
    const sway = Math.sin(this.clock * 6.4 + a.id);
    const stride = Math.sin(a.walk) * Math.min(1, a.pace * 0.75);
    const load = f.wind ? smoothstep(f.wind, 0, 0.14) : 0;
    const extension = f.wind ? 1 - smoothstep(f.wind, 0, 0.12) : smoothstep(f.recover, 0.08, 0.29);
    const hit = Math.sin((f.recoil * Math.PI) / 0.34);
    const twist = f.side * (0.5 * extension - 0.26 * load);
    b.root.rotation.y = Math.PI - a.yaw;
    b.arm.visible = false;
    b.offhand.visible = false;
    b.pivot.rotation.set(0, 0, 0);
    b.pivot.position.set(0.037 * sway, 0, 0.094 * extension - 0.056 * hit);
    b.turn('Spine', 0.18 + 0.12 * load - 0.39 * hit, twist, 0.04 * sway);
    b.turn('Head', -0.11 + 0.14 * f.guard - 0.19 * hit, -twist * 0.78);
    let lowest = Infinity;
    for (const side of [-1, 1]) {
      const limb = side > 0 ? 'Left' : 'Right';
      const hip = -0.27 - side * (0.21 + 0.23 * stride) - load * 0.14;
      const knee = 0.48 + 0.22 * load + 0.26 * Math.max(0, side * stride);
      b.turn(`${limb}UpLeg`, hip, 0.1 * side, 0.19 * side);
      b.turn(`${limb}Leg`, knee);
      b.turn(`${limb}Foot`, -hip - knee, 0, -side * 0.19);
      if (localBone(b, `${limb}Foot`, foot)) lowest = Math.min(lowest, foot.y);
    }
    if (Number.isFinite(lowest)) b.pivot.position.y += clamp(b.size * 0.06 - lowest, -0.24, 0.12);
    for (const side of [-1, 1]) {
      const active = side === f.side;
      const x = side * (0.15 - 0.072 * f.guard + 0.035 * load - (active ? 0.087 * extension : 0));
      const y = b.size * (0.718 + 0.063 * f.guard + 0.019 * sway - 0.077 * hit);
      const z = 0.255 + 0.04 * side + (active ? 0.46 * extension - 0.112 * load : 0);
      grip(b, side > 0 ? 'Left' : 'Right', x, y, z, side * 0.63, -1, -0.3);
    }
  }
  hint() {
    const f = this.first;
    const r = this.second;
    const status = this.flash ? this.message : r.wind ? '对方蓄力' : f.guard > 0.55 ? '防守中' : '先得 3 分';
    return `${names[this.a.role]} ${f.score} ∶ ${r.score} ${names[this.b.role]} · ${Math.max(0, Math.ceil(24 - this.clock))} 秒 · ${status}\u3000左键拳 · 右键防 · R 停止`;
  }
  text() {
    const state = (f: Fighter) => ({
      role: f.actor.role,
      score: f.score,
      guard: f.guard > 0.55,
      wind: f.wind,
      blocks: f.blocks,
      strikes: f.strikes,
    });
    return {
      manual: this.manual,
      a: state(this.first),
      b: state(this.second),
      done: this.done,
      seconds: this.clock,
      result: this.result,
    };
  }
}
