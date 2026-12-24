import * as T from 'three';
import type { Puppet } from './actors';
import type { Actor } from './entity';
import { names } from './entity';
import type { HomeSpar } from './home-spar';
import { angle, delta, range } from './world';
import { grip, localBone } from './home-grip';
import { mascot } from './crew';

const { smoothstep: ease } = T.MathUtils;
const hip = new T.Vector3();
const aim = new T.Vector3();

// Keep the final exchange separate from the score. Neither a fall nor a
// helping hand may run the raid damage, capture or revive timers.
export class SparFinish {
  age = 0;
  loser?: Actor;
  helper?: Actor;
  private riseAt = Infinity;
  private assistAt = 0;

  constructor(
    private match: HomeSpar,
    private player: Actor,
    private free: (x: number, z: number) => boolean,
  ) {
    const score = match.first.score - match.second.score;
    if (match.done && score) {
      this.loser = score > 0 ? match.b : match.a;
      this.riseAt = this.loser === player ? 2.6 : 6.5;
    }
  }
  get done() {
    return this.loser ? this.age >= this.riseAt + 1.05 : this.age >= 0.54;
  }
  has(a: Actor) {
    return !this.done && ((this.match.has(a) && (a === this.loser || this.age < 0.54)) || a === this.helper);
  }
  private distance() {
    const a = this.loser;
    if (!a || a === this.player) return Infinity;
    for (const f of [0.25, 0.5, 0.75]) if (!this.free(a.x + (this.player.x - a.x) * f, a.z + (this.player.z - a.z) * f)) return Infinity;
    return range(this.player, a);
  }
  hint() {
    if (!this.loser || this.age < 0.54) return '';
    if (this.helper) return `正在扶起${names[this.loser.role]}`;
    if (this.age >= this.riseAt) return this.loser === this.player ? '起身中' : '';
    if (this.loser === this.player) return '<kbd>F</kbd> 起身';
    return this.distance() < 1.75 ? `<kbd>F</kbd> 扶起${names[this.loser.role]}` : '';
  }
  help() {
    if (!this.loser || this.helper || this.age < 0.54 || this.age >= this.riseAt) return false;
    if (this.loser === this.player) this.riseAt = this.age;
    else if (this.distance() < 1.75) {
      this.helper = this.player;
      this.assistAt = this.age;
      this.riseAt = this.age + 0.55;
    } else return false;
    return true;
  }
  tick(dt: number) {
    this.age += dt;
    const a = this.loser;
    if (!a) return;
    if (this.age < 0.28) {
      const d = 1.8 * dt * (1 - this.age / 0.28);
      const x = a.x - Math.sin(a.yaw) * d;
        const z = a.z + Math.cos(a.yaw) * d;
      if (this.free(x, z)) {
        a.x = x;
        a.z = z;
      }
    }
    const h = this.helper;
    if (!h) return;
    h.yaw = angle(h, a);
    a.yaw += delta(a.yaw, angle(a, h)) * Math.min(1, dt * 10);
    const step = T.MathUtils.clamp(range(h, a) - 0.86, -2.7 * dt, 2.7 * dt);
    const x = h.x + Math.sin(h.yaw) * step;
      const z = h.z - Math.cos(h.yaw) * step;
    if (this.free(x, z)) {
      h.x = x;
      h.z = z;
    }
  }
  pose(a: Actor, b: Puppet) {
    a.pace = 0;
    if (this.age < 0.54) {
      const weight = ease(this.age, 0.06, 0.54);
      const normal = Array.from(b.rig.values(), (j) => j.b.quaternion.clone());
      const pos = b.pivot.position.clone();
      this.match.pose(a, b);
      let index = 0;
      for (const j of Array.from(b.rig.values())) j.b.quaternion.slerp(normal[index++], weight);
      b.pivot.position.lerp(pos, weight);
    }
    const l = this.loser;
    if (!l || (a !== l && a !== this.helper)) return;
    const up = ease(this.age - this.riseAt, 0, 1);
    const fall = ease(this.age, 0.04, 0.54);
    const down = fall * (1 - up);
    const pull = this.helper ? ease(this.age - this.assistAt, 0, 0.5) * (1 - ease(up, 0.68, 1)) : 0;
    const kneel = Math.sin(up * Math.PI);
    b.root.rotation.y = Math.PI - a.yaw;
    if (a === l) {
      if (mascot(a.role)) {
        b.pivot.rotation.z = down * 1.2;
        b.pivot.position.y = down * 0.16;
        b.pivot.position.x = down * 0.48;
        return;
      }
      const shock = Math.sin(Math.PI * fall);
      const height = localBone(b, 'Hips', hip) ? hip.y : b.size * 0.5;
      b.pivot.position.y += down * (0.158 - height);
      b.pivot.position.z -= 0.13 * down;
      b.turn(
        'Spine',
        -0.29 + 0.91 * kneel - 0.35 * shock + 0.04 * Math.sin(3 * this.age),
        0,
        0.13,
        Math.min(1, down + shock),
      );
      b.turn('Head', 0.28 - 0.53 * shock, -0.14, 0.12, down);
      for (const s of [-1, 1]) {
        const key = s === 1 ? 'Left' : 'Right';
        const knee = (s === 1 ? 1.24 : 0.56) + 0.6 * kneel;
        b.turn(`${key}UpLeg`, -1.42 - knee * 0.5, 0.13 * s, 0.18 * s, down);
        b.turn(`${key}Leg`, knee, 0, 0, down);
        b.turn(`${key}Foot`, 0.34, 0, -0.08 * s, down);
        b.turn(`${key}Arm`, s === 1 ? 0.37 : -0.88, 0, -0.35 * s, down);
        b.turn(`${key}ForeArm`, s === 1 ? -0.24 : -0.69, 0, 0, down);
      }
    } else {
      const bend = pull * (1 - 0.64 * up);
      b.pivot.position.y -= 0.23 * bend;
      b.turn('Spine', 0.62, 0, 0, bend);
      b.turn('Head', 0.15, 0, 0, bend);
      for (const s of ['Left', 'Right']) {
        b.turn(`${s}UpLeg`, -0.78, 0, 0, bend);
        b.turn(`${s}Leg`, 1.5, 0, 0, bend);
        b.turn(`${s}Foot`, -0.69, 0, 0, bend);
      }
    }
    if (pull > 0 && this.helper) {
      if (localBone(b, 'RightHand', aim)) {
        aim.lerp(hip.set(-0.085, 0.73 + up * 0.41, range(l, this.helper) * 0.5), pull);
        grip(b, 'Right', aim.x, aim.y, aim.z, -0.6, -1, 0);
      }
    }
  }
  text() {
    return { loser: this.loser?.role, helping: !!this.helper, gettingUp: this.age >= this.riseAt, elapsed: this.age };
  }
}
