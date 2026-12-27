import type { Spot } from './loft';
import { Screen } from './screen-programs';
import { clamp } from './world';

const makeBall = (x: number, z: number) => ({ x, z, vx: 0, vz: 0, hidden: false });
function rack(dir: number) {
  const balls = [makeBall(-dir, 0)];
  for (let i = 0; i < 4; i++) for (let j = 0; j <= i; j++) balls.push(makeBall(dir * (0.53 + 0.091 * i), 0.099 * (j - i * 0.5)));
  return balls;
}

const halfX = 1.93;
const halfZ = 1.24;
const perimeter = 4 * (halfX + halfZ);
const wrap = (s: number) => ((s % perimeter) + perimeter) % perimeter;
const noKeys = new Set<string>();
const automatic = new WeakMap<RecHall, Map<string, RecHall>>();
export class RecHall {
  // Distance along the walking rectangle, never a chord through the table.
  rail = 0;
  walk = 0;
  stride = 0;
  crouch = 0;
  delay = 0;
  pending = 0;
  travel = 1;
  reach = 0.93;

  get railPoint() {
    const p = wrap(this.rail);
    if (p < 2 * halfX) return { x: p - halfX, z: -halfZ, yaw: 0 };
    if (p < 2 * (halfX + halfZ)) return { x: halfX, z: p - 2 * halfX - halfZ, yaw: Math.PI / 2 };
    if (p < 4 * halfX + 2 * halfZ) return { x: 3 * halfX + 2 * halfZ - p, z: halfZ, yaw: Math.PI };
    return { x: -halfX, z: perimeter - p - halfZ, yaw: -Math.PI / 2 };
  }
  private behindCue() {
    const b = this.balls[0];
    const dx = -Math.cos(this.aim);
    const dz = -Math.sin(this.aim);
    const tx = (halfX - Math.sign(dx) * b.x) / Math.max(1e-6, Math.abs(dx));
    const tz = (halfZ - Math.sign(dz) * b.z) / Math.max(1e-6, Math.abs(dz));
    if (tx < tz) return dx > 0 ? 2 * halfX + halfZ + b.z + dz * tx : perimeter - halfZ - b.z - dz * tx;
    return dz > 0 ? 3 * halfX + 2 * halfZ - b.x - dx * tz : halfX + b.x + dx * tz;
  }
  private moveToShot(dt: number) {
    const diff = wrap(this.behindCue() - this.rail + perimeter / 2) - perimeter / 2;
    const step = clamp(diff, -dt * 2.65, dt * 2.65);
    if (Math.abs(step) > 0.00001) this.travel = Math.sign(step);
    this.rail = wrap(this.rail + step);
    this.walk += Math.abs(step);
    this.stride += (Math.min(1, Math.abs(step) / Math.max(0.0001, dt * 1.45)) - this.stride) * Math.min(1, dt * 12);
    this.crouch = clamp(this.crouch + dt * (Math.abs(diff) < 0.24 ? 2.6 : -5), 0, 1);
  }
  table(id: string) {
    return this.game === id ? this : automatic.get(this)?.get(id);
  }
  residents(dt: number, spots: string[]) {
    let tables = automatic.get(this);
    if (!tables) automatic.set(this, (tables = new Map()));
    for (const game of ['pool', 'ping'] as const) {
      const anchor = spots.includes(game) ? game : spots.includes(`${game}2`) ? `${game}2` :
        game === 'ping' ? spots.find(id => id === 'ping3' || id === 'ping4') : '';
      if (game === 'ping' && this.game === game) this.lineup(spots);
      if (!anchor || this.game === game) {
        tables.delete(game);
        continue;
      }
      let cpu = tables.get(game);
      if (!cpu) {
        tables.set(game, (cpu = new RecHall()));
        cpu.start({ act: game, id: anchor, label: '' });
        cpu.delay = 1.2;
      }
      if (!spots.includes(cpu.anchor)) {
        cpu.anchor = anchor;
        if (game === 'ping') cpu.dir = /[24]$/.test(anchor) ? -1 : 1;
      }
      if (game === 'ping') cpu.lineup(spots);
      cpu.tick(dt, noKeys);
      cpu.delay -= dt;
      if (game === 'pool' && cpu.delay < 0 && !cpu.rolling && cpu.crouch > 0.96) {
        cpu.hit();
        cpu.delay = 2.7;
      }
      if (game === 'ping' && cpu.delay < 0 && (!cpu.rally || cpu.phase >= 1.96)) cpu.hit();
    }
  }

  // Each end has a serving order. The next return rotates partners, and
  // the off-ball player makes space instead of duplicating the same swing.
  partners: string[] = [];
  rivals: string[] = [];
  private lineup(spots: string[]) {
    const ids = ['ping', 'ping2', 'ping3', 'ping4'].filter(id => id !== this.anchor && spots.includes(id));
    this.partners = [this.anchor, ...ids.filter(id => (/[24]$/.test(id) ? -1 : 1) === this.dir)];
    this.rivals = ids.filter(id => !this.partners.includes(id));
  }
  get doubles() { return this.partners.length > 1 || this.rivals.length > 1; }
  get assist() { return this.partners.length > 1 && this.score % 2 === 0 && this.rally; }
  game = '';
  anchor = '';
  balls = rack(1);
  aim = 0;
  power = 0;
  shots = 0;
  score = 0;
  record = 0;
  rolling = false;
  dir = 1;
  phase = 0;
  rally = false;
  message = '';
  elapsed = 0;
  swing = 0;
  channel = 0;
  tv = new Screen((i) => { this.channel = i; });
  playing = false;
  basket = 0.5;
  star = 0.5;
  missed = 0;
  // Contact lanes are shared by the ball, footwork, and paddle animations.
  lane(index: number) {
    return [0.41, -0.59, 0.61, 0.28, -0.44, -0.67, 0.56, -0.39][index % 8] * this.dir;
  }
  get flight() {
    const a = this.rally ? Math.min(this.phase, 2) : 0;
    const returning = a >= 1;
    const f = returning ? a - 1 : a;
    const start = this.lane(this.score * 2 + Number(returning));
    const end = this.lane(this.score * 2 + Number(returning) + 1);
    const bounce = 0.77;
    const arc = f < bounce ? 0.29 + 0.58 * f - 1.33 * f * f : 1.65 * (f - bounce) - 1.7 * (f - bounce) ** 2;
    return { x: this.dir * (returning ? -1 : 1) * (f * 3.26 - 1.63), z: start + (end - start) * f, y: 0.845 + arc };
  }
  get incoming() {
    return this.phase >= 1.72 && this.phase <= 2.14;
  }
  start(q?: Pick<Spot, 'id' | 'label' | 'act'>) {
    this.anchor = q?.id || '';
    this.game = q && ['pool', 'ping', 'spar', 'pc'].includes(q.act) ? q.act : '';
    if (q?.id.startsWith('sofa') && q.label === '看电视') this.game = 'tv';
    this.playing = false;
    this.dir = /[24]$/.test(this.anchor) ? -1 : 1;
    this.partners = [];
    this.rivals = [];
    this.aim = this.dir < 0 ? Math.PI : 0;
    this.shots = 0;
    this.score = 0;
    this.phase = 0;
    this.elapsed = 0;
    this.swing = 0;
    this.power = 3.55;
    this.rolling = false;
    this.rally = false;
    this.message = '';
    this.balls = rack(this.dir);
    this.rail = this.behindCue();
    this.reach = 0.93;
    this.walk = 0;
    this.stride = 0;
    this.crouch = 0;
    this.pending = 0;
  }
  hit(partner = false) {
    if (this.game === 'tv') {
      this.tv.hit();
      return;
    }
    if (this.game === 'pc') {
      this.playing = !this.playing;
      this.basket = 0.5;
      this.star = 0.5;
      this.score = 0;
      this.missed = 0;
      this.phase = 0;
      return;
    }
    if (this.game === 'pool') {
      if (this.rolling) return;
      if (this.score === 10) {
        this.balls = rack(this.dir);
        this.score = 0;
        this.shots = 0;
        this.aim = this.dir < 0 ? Math.PI : 0;
        this.message = '';
        return;
      }
      const b = this.balls[0];
      if (this.crouch < 0.85) {
        this.pending = this.power;
        return;
      }

      b.vx = Math.cos(this.aim) * this.power;
      b.vz = Math.sin(this.aim) * this.power;
      const at = this.railPoint;
      this.reach = Math.hypot(at.x - b.x, at.z - b.z);
      this.rolling = true;
      this.shots++;
      this.message = '';
    } else if (this.game === 'ping') {
      if (this.assist && !partner) return;
      if (!this.rally) {
        this.score = 0;
        this.rally = true;
      } else if (this.incoming) {
        this.score++;
        this.record = Math.max(this.record, this.score);
      } else {
        this.rally = false;
        this.message = '出手太早';
        return;
      }
      this.phase = 0;
      this.message = '';
    } else if (this.game === 'spar') {
      if (this.swing > 0.09) return;
      const good = Math.abs(this.phase - 0.7) < 0.19;
      this.score = good ? this.score + 1 : 0;
      this.message = good ? '命中' : '调整时机';
    }
    this.swing = 0.32;
  }
  tick(dt: number, keys: Set<string>) {
    this.elapsed += dt;
    if (this.game === 'pc' && this.playing && this.missed < 3) {
      this.basket = clamp(this.basket + (+keys.has('ArrowRight') - +keys.has('ArrowLeft')) * dt * 1.07, 0.09, 0.91);
      this.phase += dt * Math.min(1.7, 0.76 + 0.063 * this.score);
      if (this.phase >= 1) {
        if (Math.abs(this.star - this.basket) <= 0.112) this.score++;
        else this.missed++;
        this.star = 0.1 + 0.8 * ((0.618034 * (this.score + this.missed) + 0.52) % 1);
        this.phase = 0;
      }
    }
    this.swing = Math.max(0, this.swing - dt);
    if (this.game === 'pool') {
      this.power = 3.55 + 1.95 * Math.sin(this.elapsed * 3);
      if (this.rolling) {
        if (this.swing < 0.16) this.crouch = Math.max(0, this.crouch - dt * 2.6);
        const n = Math.ceil(dt * 180);
        for (let i = 0; i < n && this.rolling; i++) this.step(dt / n);
      } else {
        this.aim += (+keys.has('ArrowRight') - +keys.has('ArrowLeft')) * dt * (keys.has('ShiftLeft') ? 0.28 : 1.6);
        this.moveToShot(dt);
        if (this.pending && this.crouch > 0.96) {
          this.power = this.pending;
          this.pending = 0;
          this.hit();
        }
      }
    } else if (this.game === 'ping' && this.rally) {
      this.phase += dt * Math.min(2.45, 1.28 + this.score * 0.084);
      if (this.assist && this.phase >= 1.97) this.hit(true);
      else if (this.phase > 2.14) {
        this.rally = false;
        this.message = '错过回球';
      }
    } else if (this.game === 'spar') this.phase = this.elapsed % 1;
  }
  step(dt: number) {
    const { balls } = this;
    let moving = false;
    for (const b of balls) {
      if (b.hidden) continue;
      b.x += b.vx * dt;
      b.z += b.vz * dt;
      const speed = Math.hypot(b.vx, b.vz);
      if (speed > 0.012) {
        moving = true;
        const friction = Math.max(0, 1 - dt * (0.49 + 0.51 / speed));
        b.vx *= friction;
        b.vz *= friction;
      } else {
        b.vx = 0;
        b.vz = 0;
      }
      if (Math.hypot(Math.abs(b.z) - 0.742, Math.min(Math.abs(b.x), Math.abs(Math.abs(b.x) - 1.42))) < 0.114) {
        b.hidden = true;
        if (b !== balls[0]) this.score++;
        else this.message = '白球落袋';
        continue;
      }
      if (Math.abs(b.x) > 1.397) {
        b.vx = -Math.sign(b.x) * Math.abs(b.vx) * 0.83;
        b.x = clamp(b.x, -1.397, 1.397);
      }
      if (Math.abs(b.z) > 0.715) {
        b.vz = -Math.sign(b.z) * Math.abs(b.vz) * 0.83;
        b.z = clamp(b.z, -0.715, 0.715);
      }
    }
    for (let i = 0; i < balls.length; i++) {
      const a = balls[i];
      if (a.hidden) continue;
      for (let j = i + 1; j < balls.length; j++) {
        const b = balls[j];
        if (b.hidden) continue;
        const d = Math.hypot(b.x - a.x, b.z - a.z);
        if (d >= 0.094 || d === 0) continue;
        const x = (b.x - a.x) / d;
        const z = (b.z - a.z) / d;
        const diff = (0.094 - d) / 2;
        a.x -= x * diff;
        a.z -= z * diff;
        b.x += x * diff;
        b.z += z * diff;
        const impulse = Math.max(0, (a.vx - b.vx) * x + (a.vz - b.vz) * z) * 0.97;
        a.vx -= x * impulse;
        a.vz -= z * impulse;
        b.vx += x * impulse;
        b.vz += z * impulse;
      }
    }
    if (!moving) {
      this.rolling = false;
      if (balls[0].hidden) {
        for (let i = 0; i < 14; i++) {
          const z = 0.1 * i - 0.65;
          if (balls.slice(1).every((b) => b.hidden || Math.hypot(b.x + this.dir, b.z - z) > 0.1)) {
            balls[0] = makeBall(-this.dir, z);
            break;
          }
        }
      }
      const cue = balls[0];
      // Choose an accessible line for the next shot. Penalize a stretched
      // reach across the long rail and an immediate full-table walk.
      let best = Infinity;
      let next = this.aim;
      for (const ball of balls.slice(1)) {
        if (ball.hidden) continue;
        this.aim = Math.atan2(ball.z - cue.z, ball.x - cue.x);
        const p = this.rail;
        this.rail = this.behindCue();
        const at = this.railPoint;
        const reach = Math.hypot(at.x - cue.x, at.z - cue.z);
        const walk = Math.abs(wrap(this.rail - p + perimeter / 2) - perimeter / 2);
        this.rail = p;
        const cost = Math.hypot(ball.x - cue.x, ball.z - cue.z) + 2 * Math.max(0, reach - 1.26) + 0.075 * walk;
        if (cost < best) {
          best = cost;
          next = this.aim;
        }
      }
      this.aim = next;
    }
  }
  hint() {
    if (this.game === 'tv') return this.tv.hint();
    if (this.game === 'pc') {
      if (!this.playing) return '办公 · 据点简报 / 空格玩接星星';
      if (this.missed >= 3) return `接到 ${this.score} 颗星星 · 空格返回办公`;
      return `← → 接星星 · ${this.score} 分 · 剩 ${3 - this.missed} 次 · 空格返回办公`;
    }
    if (this.game === 'pool') {
      const status = this.rolling
        ? '球在滚动'
        : this.crouch < 0.85
          ? this.pending
            ? '移步就位 · 已准备出杆'
            : '绕台选位 · ← → 调整方向'
          : this.score === 10
            ? '清台！空格再来'
            : `← → 瞄准 · Shift 微调 · 空格击球 ${Math.round((this.power / 5.5) * 100)}%`;
      return `台球\u3000${this.shots} 杆 · 进球 ${this.score}/10\u3000${this.message} ${status}`;
    }
    if (this.game === 'ping') {
      const status = this.rally
        ? this.assist ? '队友接球 · 准备下一拍' : this.incoming
          ? '<em>现在回球！</em>'
          : this.phase < 1
            ? '对侧接球'
            : this.lane(2 * this.score + 2) * this.dir > 0
              ? '正手上旋'
              : '反手回击'
        : `${this.message} 空格发球`;
      return `${this.doubles ? '双打' : '乒乓球'}\u3000连续 ${this.score} · 最佳 ${this.record}\u3000${status}`;
    }
    if (this.game === 'spar') return `拳靶\u3000连击 ${this.score}\u3000${this.message}\u3000${Math.abs(this.phase - 0.7) < 0.19 ? '<em>空格出拳！</em>' : '等待亮靶'}`;
    return '';
  }
}
