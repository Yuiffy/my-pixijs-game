import { actor, type Actor } from './entity';
import { type Game } from './game';
import { armament } from './crew';
import { type Point, point, visible, angle, floor, range, clear, mixSeeds, random, dist } from './world';
import { shore } from './river-ground';
import { shortcut } from './nav';

export const wildlife = {
  otter: {
    name: '逐浪 · 獭獭栞',
    color: '#7df6ff',
    shade: 0x053d4a,
    height: 2.06,
    hp: 104,
    ore: 32,
    alloy: 1,
    range: 14.5,
    leash: 24,
    speed: 3.13,
  },
  manqu: {
    name: '巷猎 · 满区',
    color: '#ffd176',
    shade: 0x472308,
    height: 1.63,
    hp: 87,
    ore: 23,
    alloy: 0,
    range: 11.8,
    leash: 22,
    speed: 4.42,
  },
  sui: {
    name: '镜花 · 岁己',
    color: '#ff95cb',
    shade: 0x4e1037,
    height: 2.31,
    hp: 148,
    ore: 46,
    alloy: 1,
    range: 14.2,
    leash: 22,
    speed: 4.66,
  },
  xingsha: {
    name: '守时巨像 · 时守星沙',
    color: '#f9d887',
    shade: 0x302050,
    height: 4.94,
    hp: 520,
    ore: 185,
    alloy: 5,
    range: 19.8,
    leash: 23,
    speed: 3.12,
  },
};
export type Wild = keyof typeof wildlife;
export const appearance = (a: Actor) => a.wild ?? a.role;

// Choose one perch per habitat using an independent stream. Keep the
// original player, extraction and operator draws reproducible.
type Habitat = [Wild, ...[number, number][]];
const regions: Habitat[] = [
  // Stand on the upper apron, with clear space for both clock rings.
  ['xingsha', [187, 72], [193, 72.5], [177, 80]],
  ['otter', [-32, 141], [28, 150], [1, 168]],
  ['otter', [214, 102], [205, 110], [177, 120]],
  ['manqu', [-112, 61], [-117, 69], [-113, 76], [-122, 48]],
  ['manqu', [122, 81], [143, 84], [117, 53]],
  ['manqu', [160, 30], [193, 28], [224, 41], [165, 14]],
  ['sui', [44, -35], [31, -57], [43, -24]],
  ['sui', [180, -25], [119, -21], [184, -25]],
  ['otter', [180, -201], [184, -212], [206, -232]],
  ['manqu', [174, -153], [184, -158], [218, -151]],
];
export function wildActor(form: Wild, q: Point, id: number) {
  const a = actor('imp', q, id);
  a.wild = form;
  a.boss = false;
  a.weapon = armament(form);
  a.hp = wildlife[form].hp;
  a.max = a.hp;
  a.cooldown = 0.39;
  return a;
}
export function populate(g: Game) {
  const rng = random(mixSeeds(g.seed, 0x67d359));
  for (const [form, ...list] of regions) {
    const d = wildlife[form];
    const choices = list.map(([x, z]) => point(x, z, shore(z, x))).filter((q) => clear(q, 0.83, d.height));
    const center = choices[Math.floor(rng() * choices.length)];
    const usable = (q: Point) => range(q, g.player) > (g.first ? 22 : d.range + 1) && !g.actors.some((a) => a.role !== 'imp' && range(a, q) < 6.4);
    const q = center && (usable(center) ? center : choices.find(usable));
    if (!q) continue;
    // Don't stack a cookie guard on the same supply box.
    const old = g.actors.find(
      (a) => a.role === 'imp' && !a.wild && !a.boss && range(a, q) < (form === 'xingsha' ? 12 : 6.8),
    );
    const a = wildActor(form, q, old?.id ?? g.actors.length);
    a.yaw = form === 'xingsha' ? Math.PI : angle(q, point(0, 0));
    if (old) g.actors[a.id] = a;
    else g.actors.push(a);
  }
}
// Keep the sentry on its apron. The other residents have a short,
// seeded round with pauses. Search and fighting can interrupt it at
// any time. A return via home avoids cutting a corner between two bays.
const rounds = new WeakMap<Actor, { stops: Point[]; index: number; leave: number; facing: number }>();
function makeRound(a: Actor, now: number) {
  const h = a.home;
  const seed = random(mixSeeds(a.id + 1, Math.round(h.x * 1193 + h.z * 211)));
  const east = h.x > 150;
  const water = a.wild === 'otter';
  const main = water ? Math.PI / 2 - (east ? Math.atan(0.72) : 0) : seed() * Math.PI;
  const stops: Point[] = [];
  if (a.wild !== 'xingsha') for (const side of [-1, 1]) {
      const length = water ? 5.9 : a.wild === 'manqu' ? 4.26 : 3.75;
      let found = false;
      for (const r of [length, length * 0.69, length * 0.46]) {
        for (const off of [0, 0.33, -0.33, 0.81, -0.81, 1.53, -1.53]) {
          const dir = main + off;
          const q = point(h.x + side * r * Math.sin(dir), h.z - side * r * Math.cos(dir), h.y);
          if (!clear(q, 0.65, 2.67) || !shortcut(h, q) || !shortcut(q, h)) continue;
          if (stops.length && range(q, stops[1]) < 1.88) continue;
          stops.push(h, q);
          found = true;
          break;
        }
        if (found) break;
      }
    }
  return { stops: stops.length ? stops : [h], index: 0, leave: now + 2.5 + seed() * 2.8, facing: a.yaw };
}
export function patrolPoint(a: Actor, now: number) {
  let loop = rounds.get(a);
  if (!loop) {
    loop = makeRound(a, now);
    rounds.set(a, loop);
  }
  const dest = loop.stops[loop.index];
  // A fight may have pulled a guard away from the axis of its round.
  if (range(a, a.home) > 7.1 || (a.goal !== dest && range(a, a.home) > 1.1)) {
    loop.index = 0;
    loop.leave = 0;
    return a.home;
  }
  if (range(a, dest) > 0.6) {
    loop.leave = 0;
    return dest;
  }
  if (loop.leave === 0) {
    loop.facing = a.yaw;
    loop.leave = now + (a.wild === 'manqu' ? 1.28 : 2.68) + 0.41 * (a.id % 4);
  }
  if (now < loop.leave || loop.stops.length === 1) {
    const watch = a.wild === 'xingsha' ? 0.14 : a.wild === 'manqu' ? 0.78 : 0.48;
    a.yaw = loop.facing + watch * Math.sin((now + a.id) * 1.07);
    return dest;
  }
  loop.index = (loop.index + 1) % loop.stops.length;
  loop.leave = 0;
  return loop.stops[loop.index];
}

export function inHabitat(a: Actor, p: Point) {
  if (!a.wild) return true;
  if (dist(p, a.home) > wildlife[a.wild].leash) return false;
  // Keep the giant out of the low vault. An observer on the battlements
  // needs to come down before she can be hit by a ground pulse.
  if (a.wild === 'xingsha') return p.z >= 66 && p.y >= -0.42 && p.y < 3.1;
  return Math.abs(a.home.y - p.y) < 4.31;
}
export function dealWildReward(g: Game, a: Actor) {
  if (!a.wild || a.spent) return;
  const d = wildlife[a.wild];
  g.bonus += d.alloy;
  if (d.alloy) g.fx(a, 'pick', `+${d.alloy} 合金`, d.color);
  if (a.wild === 'xingsha') g.say(`东门重归寂静 · 带回 ${d.ore} 矿、${d.alloy} 合金`, 3.5);
}
export function awaken(g: Game, a: Actor) {
  if (a.wild !== 'xingsha' || a.phase !== 1 || a.hp > a.max * 0.5) return;
  // The second chime from phase one must not survive the reversal.
  g.bursts = g.bursts.filter((b) => b.owner !== a.id || b.field?.style !== 'clock');
  a.phase = 2;
  a.sequence = 0;
  a.cooldown = 0.25;
  a.immune = 0.23;
  a.stun = 0;
  a.posture = 0;
  g.act(a, 'idle', 0);
  g.fx(a, 'boom', '逆时', wildlife.xingsha.color);
  if (range(a, g.player) < 25) g.say('逆时 · 钟声先落在外圈，再回到近身', 3.2);
}
export interface Field {
  style: 'tide' | 'clock' | 'petal' | 'lime' | 'carrot' | 'tape';
  tape?: { dx: number; dz: number; width: number };
  from?: Point;
  inner: number;
  damage: number;
  low: boolean;
}
export function foretell(g: Game, a: Actor, victim: Actor) {
  if (!a.wild) return;
  a.wildAim = point(victim.x, victim.z, floor(victim.x, victim.z, victim.y));
  if (a.target !== 0 || a.explained || g.practice) return;
  a.explained = true;
  const tip = {
    xingsha: '钟面逐圈敲响 · 换圈或起跳避开',
    otter: '浪头沿直线推进 · 横向避开',
    manqu: '满区会接着再扑一次 · 留一次闪避',
    sui: '镜花突进后会在原处绽放 · 别停在花中',
  }[a.wild];
  g.say(tip, 3);
}

// All delayed hazards use the same saved position, ground check and radius
// in the simulation and on screen. No tracking after the wind-up.
export function wildStrike(g: Game, a: Actor) {
  if (!a.wild) return false;
  const field = (
    style: Field['style'],
    origin: Point,
    delay: number,
    inner: number,
    radius: number,
    damage: number,
    low: boolean,
  ) => {
    g.bursts.push({
      x: origin.x,
      y: origin.y,
      z: origin.z,
      owner: a.id,
      delay,
      remaining: delay,
      radius,
      field: { style, inner, damage, low },
    });
  };
  const aim = a.wildAim;
  if (a.tech === 'toll') {
    const early = a.phase === 1;
    field('clock', a, early ? 0.64 : 1.52, 0, 3.91, 31, true);
    field('clock', a, early ? 1.46 : 0.65, 3.91, 8.18, 29, true);
    return true;
  }
  if (a.tech === 'tide') {
    if (!aim) return true;
    const yaw = angle(a, aim);
    const d = Math.max(2, Math.min(12, dist(a, aim)));
    for (let i = -2; i <= 2; i++) {
      const off = d + i * 2.24;
      if (off < 0.55) continue;
      const x = a.x + Math.sin(yaw) * off;
      const z = a.z - Math.cos(yaw) * off;
      const y = shore(z, x);
      const q = point(x, z, y);
      if (Math.abs(y - aim.y) > 2.35 || !clear(q, 0.17) || !visible(a, q)) continue;
      field('tide', q, 0.54 + (i + 2) * 0.26, 0, 1.68, 16, true);
    }
    return true;
  }
  if (a.tech === 'mirror' && aim && clear(aim, 0.31) && visible(a, aim)) field('petal', aim, 0.92, 0, 2.59, 18, false);
  return false;
}
