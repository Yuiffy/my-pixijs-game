import type { Spot } from './loft';
import { clamp } from './world';

const makeBall = (x: number, z: number) => ({ x, z, vx: 0, vz: 0, hidden: false });
function rack(dir: number) {
  const balls = [makeBall(-dir, 0)];
  for (let i = 0; i < 4; i++) for (let j = 0; j <= i; j++) balls.push(makeBall(dir * (0.53 + 0.091 * i), 0.099 * (j - i * 0.5)));
  return balls;
}
export class RecHall {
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
  playing = false;
  basket = 0.5;
  star = 0.5;
  missed = 0;
  get incoming() {
    return this.phase >= 1.72 && this.phase <= 2.14;
  }
  start(q?: Pick<Spot, 'id' | 'label' | 'act'>) {
    this.anchor = q?.id || '';
    this.game = q && ['pool', 'ping', 'spar', 'pc'].includes(q.act) ? q.act : '';
    if (q?.id.startsWith('sofa') && q.label === '看电视') this.game = 'tv';
    this.playing = false;
    this.dir = this.anchor.endsWith('2') ? -1 : 1;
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
  }
  hit() {
    if (this.game === 'tv') {
      this.channel = (this.channel + 1) % 4;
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
      b.vx = Math.cos(this.aim) * this.power;
      b.vz = Math.sin(this.aim) * this.power;
      this.rolling = true;
      this.shots++;
      this.message = '';
    } else if (this.game === 'ping') {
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
        const n = Math.ceil(dt * 180);
        for (let i = 0; i < n; i++) this.step(dt / n);
      } else {
        this.aim += (+keys.has('ArrowRight') - +keys.has('ArrowLeft')) * dt * (keys.has('ShiftLeft') ? 0.28 : 1.6);
      }
    } else if (this.game === 'ping' && this.rally) {
      this.phase += dt * Math.min(2.45, 1.28 + this.score * 0.084);
      if (this.phase > 2.14) {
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
    }
  }
  hint() {
    if (this.game === 'tv') return `正在收看 · ${['柳江夜航', '五星商圈', '玩具世界', '街巷寻味'][this.channel]} · 空格换台`;
    if (this.game === 'pc') {
      if (!this.playing) return '办公 · 据点简报 / 空格玩接星星';
      if (this.missed >= 3) return `接到 ${this.score} 颗星星 · 空格返回办公`;
      return `← → 接星星 · ${this.score} 分 · 剩 ${3 - this.missed} 次 · 空格返回办公`;
    }
    if (this.game === 'pool') {
      const status = this.rolling
        ? '球在滚动'
        : this.score === 10
          ? '清台！空格再来'
          : `← → 瞄准 · Shift 微调 · 空格击球 ${Math.round((this.power / 5.5) * 100)}%`;
      return `台球\u3000${this.shots} 杆 · 进球 ${this.score}/10\u3000${this.message} ${status}`;
    }
    if (this.game === 'ping') {
      const status = this.rally
        ? this.incoming
          ? '<em>现在回球！</em>'
          : this.phase < 1
            ? '对侧接球'
            : '准备回球'
        : `${this.message} 空格发球`;
      return `乒乓球\u3000连续 ${this.score} · 最佳 ${this.record}\u3000${status}`;
    }
    if (this.game === 'spar') return `拳靶\u3000连击 ${this.score}\u3000${this.message}\u3000${Math.abs(this.phase - 0.7) < 0.19 ? '<em>空格出拳！</em>' : '等待亮靶'}`;
    return '';
  }
}
