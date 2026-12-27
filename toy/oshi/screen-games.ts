import type { ScreenCue } from './screen-programs';
import { Controllers } from './screen-input';

// Indices match the controller grips and the seats, including the second
// keyboard slot. A late arrival picks up a boat or a sugar puff in place.
export const padColors = ['#ffcc52', '#64eac5', '#ff8aaa', '#ba9dff'];
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(n, hi));
const frac = (x: number) => x - Math.floor(x);
const seed = (n: number) => frac(Math.sin((n + 1) * 873.7) * 43758.5453);
const keys2 = ['KeyJ', 'KeyL', 'KeyI'];
export const riverEnd = 6850;
export const gateSpacing = 227;
export const countIn = 3;
export const shelves = [
  { x: 400, y: 391, half: 389 },
  { x: 190, y: 280, half: 109 },
  { x: 610, y: 280, half: 109 },
  { x: 400, y: 179, half: 113 },
];
export const dessertTime = 47;
const puff = (i: number) => ({
  x: [112, 688, 287, 513][i],
  y: shelves[0].y,
  vx: 0,
  vy: 0,
  facing: 1,
  score: 0,
  ledge: 0,
  cooldown: 0,
  sparkle: 0,
  stun: 0,
  target: -1,
  plan: 0,
});
const boat = () => ({
  x: 0,
  vx: 0,
  speed: 0,
  distance: 0,
  finish: 0,
  hit: 0,
  gate: -1,
  boost: 0,
  cooldown: 0,
  flashes: 0,
});
export const boatAt = 334;
export type Gate = { at: number; danger: boolean; x: number };
type Candy = { x: number; y: number; ledge: number; flavor: number; bad: boolean; cool: number; age: number; gen: number };
type Sound = 'none' | 'boost' | 'bump' | 'jump' | 'pick' | 'go' | 'win' | 'fail';

function sweets() {
  const slots: Candy[] = [];
  for (let n = 0; n < shelves.length; n++) {
    const s = shelves[n];
    const count = n ? 3 : 7;
    for (let j = 0; j < count; j++) {
      const x = s.x + ((j * 2) / (count - 1) - 1) * (s.half - 53);
      const y = s.y - (n ? 48 : 35);
      slots.push({ x, y, ledge: n, flavor: (3 * n + j) % 4, bad: false, cool: 0, age: j, gen: 0 });
    }
  }
  return slots;
}

export class ConsolePlay {
  event: ScreenCue = '';
  source = -1;
  sound: Sound = 'none';
  serial = 0;
  game = 0;
  round = 0;
  time = 0;
  over = false;
  count = 2;
  second = false;
  result = '';
  goal = 0;
  points = 0;
  pads = new Controllers();
  boats: ReturnType<typeof boat>[] = [];
  puffs: ReturnType<typeof puff>[] = [];
  candy: Candy[] = [];
  gates: Gate[] = [];
  private player = false;
  private lock2 = false;
  private tap2 = false;
  private flash = 0;
  private stepEnd = 0;
  private queued = false;
  private rematch = 0;
  private scoreFlash = 0;

  start(game: number) {
    if (game !== this.game) this.release();
    this.game = game;
    this.round++;
    this.time = 0;
    this.stepEnd = 0;
    this.flash = 0;
    this.scoreFlash = 0;
    this.event = '';
    this.result = '';
    this.sound = 'none';
    this.source = -1;
    this.over = false;
    this.count = 2;
    this.points = 0;
    this.goal = 0;
    this.queued = false;
    this.rematch = 0;
    this.lock2 = false;
    this.tap2 = false;
    this.candy = sweets();
    this.boats = Array.from({ length: 4 }, boat);
    this.puffs = padColors.map((_, k) => puff(k));
    // Same gates for every boat. Gaps after a red buoy are always long
    // enough to steer to the next gold current even at sprint speed.
    this.gates = Array.from({ length: 28 }, (_, k) => ({
      at: 332 + k * gateSpacing,
      danger: k % 3 === 1 || (k % 3 === 2 && seed(k * 45 + this.round) > 0.58),
      x: (Math.floor(seed(k + this.round * 7) * 3) - 1) * 54,
    }));
  }

  private effect(sound: Sound, seat = -1) {
    if (this.player && seat > 0 && this.auto(seat)) return;
    this.serial++;
    this.sound = sound;
  }
  private react(seat: number, win: boolean) {
    // Keep reactions readable instead of alternating them every time a
    // computer-controlled player picks up a sweet.
    if (!this.over && this.scoreFlash > 0) return;
    this.event = win ? 'cheer' : 'oops';
    this.source = seat;
    this.flash = this.over ? 3.7 : 1.46;
    this.scoreFlash = 4.35;
  }
  private finish(win: boolean, message: string, seat = -1) {
    this.over = true;
    this.rematch = 0;
    this.result = message;
    this.react(seat, win);
    this.effect(win ? 'win' : 'fail');
  }
  hit() {
    if (this.over) {
      this.start(this.game);
      return;
    }
    if (this.time >= countIn - 0.12) this.queued = true;
  }
  join2() {
    this.second = true;
    if (this.over) this.start(this.game);
    else if (this.time >= countIn - 0.12) this.tap2 = true;
  }
  hint() {
    if (this.over) return `${this.result} · 空格再来一局`;
    const run = this.game ? '← → 移动 · 空格跳跃' : '← → 划船 · 空格冲刺';
    if (this.pads.count) return `${run} · 手柄摇杆 / A`;
    return this.second ? `${run} · 2P  J / L / I` : `${run} · J / L / I 加入 2P`;
  }
  get running() {
    return this.time - countIn;
  }
  get remaining() {
    return Math.max(0, (this.game ? dessertTime : 42) - Math.max(0, this.running));
  }
  auto(i: number) {
    return !this.player || (i !== 0 && !(i === 1 && this.second) && this.pads.ports[i] < 0);
  }
  release() {
    this.player = false;
    this.second = false;
    this.queued = false;
    this.lock2 = false;
    this.tap2 = false;
    this.pads.leave();
  }
  rank(i: number) {
    const b = this.boats[i];
    let place = 1;
    for (let j = 0; j < this.count; j++) {
      const r = this.boats[j];
      if (
        r.distance > b.distance ||
        (r.finish && r.finish < b.finish) ||
        (j < i && r.finish === b.finish && r.distance === b.distance)
      ) place++;
    }
    return place;
  }
  private seat(n: number) {
    if (this.running < 0) this.count = n;
    if (n <= this.count || this.over) return;
    if (!this.game) {
      // A third/fourth player joining after GO launches alongside the pack.
      // Skip already-passed gates to avoid granting extra pickups or hits.
      let progress = 0;
      for (let j = 0; j < this.count; j++) progress += this.boats[j].distance;
      progress /= this.count;
      for (let j = this.count; j < n; j++) {
        const b = this.boats[j];
        b.distance = progress;
        b.speed = 185;
        while (this.gates[b.gate + 1]?.at <= progress) b.gate++;
      }
    }
    this.count = n;
  }
  toJSON() {
    const { game, round, count, second, time, remaining, over, result, event, source, points, goal } = this;
    const seats = Array.from({ length: count }, (_, i) => (this.auto(i) ? 'cpu' : this.pads.ports[i] >= 0 ? 'pad' : 'keys'));
    const status = { game, round, count, seats, second, time, remaining, over, result, event, source };
    if (game) return {
        ...status,
        points,
        goal,
        puffs: this.puffs.slice(0, count).map(({ x, y, vy, ledge, score, stun }) => ({ x, y, vy, ledge, score, stun })),
        candy: this.candy.filter((c) => !c.cool).map(({ x, y, bad }) => ({ x, y, bad })),
      };
    return {
      ...status,
      boats: this.boats.slice(0, count).map(({ x, distance, boost, hit, cooldown, gate, finish }, i) => ({
        x,
        distance,
        boost,
        hit,
        cooldown,
        finish,
        rank: this.rank(i),
        next: this.gates[gate + 1],
      })),
    };
  }
  tick(dt: number, keys: Set<string>, roles: readonly string[]) {
    if (roles[0] === 'cookie') {
      this.player = true;
      if (keys2.some((key) => keys.has(key))) this.second = true;
      this.pads.update(this.queued || keys.has('ArrowLeft') || keys.has('ArrowRight'), this.second);
    } else if (this.player) this.release();
    // The co-op quota never moves after GO. Reserve seats if a guest leaves
    // so the bot taking their place can finish the shared round.
    const n = clamp(Math.max(roles.length, this.pads.count), 2, 4);
    this.seat(n);
    this.flash -= dt;
    this.scoreFlash -= dt;
    if (this.flash <= 0) this.event = '';
    if (this.over) {
      this.rematch += dt;
      if ((!this.player && this.rematch > 4.7) || (this.rematch > 0.28 && this.pads.tap.some(Boolean))) this.start(this.game);
      return;
    }
    const frames = Math.max(1, Math.ceil(dt * 75));
    const step = dt / frames;
    for (let nStep = 0; nStep < frames && !this.over; nStep++) {
      this.time += step;
      if (this.running < 0) {
        this.goal = 34 + 9 * this.count;
        continue;
      }
      if (this.running < step) this.effect('go');
      for (let i = 0; i < this.count; i++) {
        const move =
          this.pads.steer[i] || (i < 2 ? +keys.has(i ? 'KeyL' : 'ArrowRight') - +keys.has(i ? 'KeyJ' : 'ArrowLeft') : 0);
        const act = this.pads.tap[i] || (i === 0 ? this.queued : i === 1 && (this.tap2 || (keys.has('KeyI') && !this.lock2)));
        if (this.game) this.dessert(i, step, move, act);
        else this.race(i, step, move, act);
      }
      this.lock2 = keys.has('KeyI');
      this.tap2 = false;
      this.queued = false;
      this.pads.tap.fill(false);
      if (this.game) {
        this.refill(step);
        if (this.points >= this.goal) this.finish(true, `合作成功！装满 ${this.points} 颗糖`);
        else if (this.remaining <= 0) this.finish(false, `还差 ${this.goal - this.points} 颗糖`);
      } else {
        const done = this.boats.every((b, j) => j >= this.count || b.finish);
        if (done || this.remaining <= 0 || (this.stepEnd && this.running >= this.stepEnd)) {
          const winner = this.boats.findIndex((_, i) => this.rank(i) === 1);
          const place = this.rank(0);
          this.finish(!this.player || place === 1, this.player ? `竞渡第 ${place} 名` : `${winner + 1} 号船夺冠`, winner);
        }
      }
    }
  }
  private race(i: number, dt: number, axis: number, boost: boolean) {
    const b = this.boats[i];
    if (b.finish) return;
    const next = this.gates[b.gate + 1];
    const bot = this.auto(i);
    let turn = axis;
    let run = boost;
    if (bot) {
      const guess = seed(this.round * 137 + i * 7 + (b.gate + 1) * 11);
      const limit = 192 - 67 * seed(i * 119 + b.gate + 62);
      let target = b.x;
      if (next && next.at - b.distance < limit) {
        if (guess < 0.28) target = 0;
        else if (next.danger) target = next.x === 0 ? (i % 2 ? -49 : 49) : Math.max(-31, Math.min(31, -next.x));
        else target = next.x;
      }
      turn = clamp((target - b.x) * 0.085, -1, 1);
      run =
        b.cooldown < 0.001 &&
        this.running > 1.31 + 0.6 * i &&
        (!next || !next.danger || Math.abs(next.x - b.x) > 34) &&
        guess > 0.37;
    }
    b.hit = Math.max(0, b.hit - dt);
    b.boost = Math.max(0, b.boost - dt);
    b.cooldown = Math.max(0, b.cooldown - dt);
    b.flashes = Math.max(0, b.flashes - dt);
    if (run && !b.cooldown && b.hit < 0.14) {
      b.boost = Math.max(1.5, b.boost + 0.86);
      b.cooldown = 5.4;
      this.effect('boost', i);
    }
    b.vx += (turn * 212 - b.vx) * Math.min(1, 15 * dt);
    b.x = clamp(b.x + b.vx * dt, -66, 66);
    const pace = (bot ? 185 : 198) + b.boost * 69;
    b.speed += ((b.hit ? 79 : pace) - b.speed) * Math.min(1, dt * 5);
    b.distance = Math.min(riverEnd, b.distance + b.speed * dt);
    if (next && next.at <= b.distance) {
      b.gate++;
      if (Math.abs(b.x - next.x) <= (next.danger ? 25 : 31)) {
        if (next.danger) {
          b.hit = 0.853;
          b.boost = 0;
          this.effect('bump', i);
          this.react(i, false);
        } else {
          b.boost = Math.min(2.36, b.boost + 0.92);
          b.flashes = 0.42;
          this.effect('pick', i);
          if (i === 0 && this.rank(i) === 1) this.react(i, true);
        }
      }
    }
    if (b.distance === riverEnd) {
      b.finish = this.running;
      if (!this.stepEnd) this.stepEnd = b.finish + 4.5;
    }
  }
  private chooseCandy(i: number) {
    const p = this.puffs[i];
    let best = Infinity;
    p.target = -1;
    for (let k = 0; k < this.candy.length; k++) {
      const c = this.candy[k];
      if (c.cool > 0 || c.bad) continue;
      const cost = Math.abs(c.x - p.x) + 1.28 * Math.abs(c.y - (p.y - 38)) - (c.ledge === i ? 98 : 0);
      if (cost >= best) continue;
      // Leave candy for the guest already chasing it. For manual players
      // prefer to leave the sweets just ahead of their movement free.
      let claimed = false;
      for (let j = 0; j < this.count; j++) {
        if (j === i) continue;
        const other = this.puffs[j];
        if (
          this.auto(j)
            ? other.target === k
            : Math.abs(other.x + other.vx * 0.38 - c.x) < 81 && Math.abs(other.y - c.y - 38) < 75
        ) {
          claimed = true;
          break;
        }
      }
      if (claimed) continue;
      p.target = k;
      best = cost;
    }
    p.plan = 0.19 + 0.12 * seed(this.round + i * 7 + p.score);
  }
  private dessert(i: number, dt: number, axis: number, jump: boolean) {
    const p = this.puffs[i];
    p.cooldown -= dt;
    p.stun = Math.max(0, p.stun - dt);
    p.sparkle = Math.max(0, p.sparkle - dt);
    let move = axis;
    let leap = jump;
    if (this.auto(i)) {
      p.plan -= dt;
      if (p.plan <= 0 || this.candy[p.target]?.cool > 0) this.chooseCandy(i);
      const candy = this.candy[p.target];
      let target = candy?.x ?? shelves[i].x;
      let height = shelves[candy?.ledge ?? i].y;
      if (height < p.y - 140 && p.ledge === 0) {
        // The top shelf needs a stop on a lower shelf first.
        target = p.x < 400 ? 213 : 587;
        height = shelves[1].y;
      }
      if (height > p.y + 12 && p.ledge !== 0 && p.vy >= 0) {
        const s = shelves[p.ledge];
        target = target > s.x ? s.x + s.half + 45 : s.x - s.half - 45;
      }
      move = clamp((target - p.x) * 0.051, -1, 1) * 0.74;
      leap =
        p.cooldown <= 0 &&
        p.vy === 0 &&
        (height < p.y - 30 ||
          this.candy.some((b) => b.bad && b.cool <= 0 && Math.abs(b.x - p.x) < 76 && Math.abs(b.y - (p.y - 36)) < 34));
    } else p.target = -1;
    if (leap && Math.abs(p.vy) < 0.01 && p.y === shelves[p.ledge].y && p.cooldown <= 0 && !p.stun) {
      p.vy = -555;
      p.cooldown = this.auto(i) ? 1 + 0.41 * seed(i + p.score) : 0.12;
      this.effect('jump', i);
    }
    if (p.stun > 0) move = 0;
    if (move) p.facing = Math.sign(move);
    p.vx += (move * 263 - p.vx) * Math.min(1, 19 * dt);
    p.x = clamp(p.x + p.vx * dt, 33, 767);
    p.vy += 1082 * dt;
    const last = p.y;
    p.y += p.vy * dt;
    if (p.vy > 0) {
      for (let j = shelves.length - 1; j >= 0; j--) {
        const s = shelves[j];
        if (last <= s.y && p.y >= s.y && Math.abs(p.x - s.x) < s.half + 11) {
          p.y = s.y;
          p.ledge = j;
          p.vy = 0;
          break;
        }
      }
    }
    if (p.y < 137) {
      p.y = 137;
      p.vy = Math.max(p.vy, 0);
    }
    if (p.stun > 0) return;
    for (const c of this.candy) {
      if (c.cool > 0 || Math.hypot(c.x - p.x, c.y - (p.y - 26)) > 36) continue;
      c.cool = 4.1 + seed(c.gen + i * 151 + Math.floor(c.x)) * 4.8;
      if (c.bad) {
        p.stun = 0.69;
        this.effect('bump', i);
        this.react(i, false);
      } else {
        p.score++;
        this.points++;
        p.sparkle = 0.36;
        this.effect('pick', i);
        if (this.points % 9 === 0) this.react(i, true);
      }
    }
  }
  private refill(dt: number) {
    for (const c of this.candy) {
      c.age += dt;
      if (c.cool <= 0) continue;
      c.cool = Math.max(0, c.cool - dt);
      if (c.cool > 0) continue;
      c.age = 0;
      c.gen++;
      c.flavor = (c.flavor + c.gen + this.round) % 4;
      c.bad = !c.bad && seed(c.x + c.gen * 5 + this.round) < 0.24;
    }
  }
}
