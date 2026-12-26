import { asFan, type Fan } from './fans';
import type { Game } from './game';
import { actor, live } from './entity';
import { mines, lowerCrates, landings } from './tunnel';
import { point, visible, range, random, angle, mixSeeds } from './world';
import { points } from './stamps';
import { signal } from './intent';

export const lifts = [
  { ...point(-54, -34, -6), name: '百货货梯 · 上行' },
  { ...point(-54, -36, 9), name: '百货货梯 · 下行' },
];
export const drilling = () => ({
  site: -1,
  cycles: [0, 0, 0],
  used: [false, false, false],
  seconds: 0,
  elapsed: 0,
  stopped: false,
  completed: 0,
  ride: 0,
  gate: -1,
  trip: 0,
  shifts: 0,
});
export const payouts = [0, 24, 62, 120];
const waves = [
  [
    [-40, -41],
    [-46, -48],
    [-56, -36],
    [-52, -32],
    [-56, -48],
    [-46, -32],
  ],
  [
    [-23, -104],
    [-29, -95],
    [-41, -109],
    [-36, -112],
    [-38, -101],
    [-27, -97],
  ],
  [
    [-37, 67],
    [-49, 58],
    [-43, 76],
    [-53, 62],
    [-39, 72],
    [-43, 58],
  ],
];
export function fill(g: Game) {
  const rng = random(mixSeeds(g.seed, 0x0b23d71c));
  const list = lowerCrates.slice();
  for (let i = 0; i < 20; i++) {
    const pos = list.splice(Math.floor(rng() * list.length), 1)[0];
    g.loot.push({
      ...pos,
      kind: i % 4 === 1 ? 3 : i % 5 === 0 ? 1 : i % 3 === 0 ? 2 : 0,
      value: 15 + Math.floor(rng() * 13),
      taken: false,
      gun: 1 + Math.floor(rng() * 5),
    });
  }
  for (const p of list) {
    const b = actor('imp', p, g.actors.length);
    b.breed = 1 + Math.floor(rng() * 4);
    b.max = b.breed === 4 ? 76 : 54;
    b.hp = b.max;
    b.brain = rng() * 0.35;
    b.guard = 5;
    g.actors.push(b);
  }
  if (g.first) return;
  const scout = g.actors
    .slice(3, 7)
    .sort(
      (a, b) => Math.min(...landings.map((k) => range(a, k))) - Math.min(...landings.map((k) => range(b, k))),
    )[0];
  if (!scout) return;
  const goal = g.loot.filter((l) => l.x < 150 && l.z < 119 && l.y < -4).sort((a, b) => range(a, scout) - range(b, scout))[0];
  scout.goal = goal;
  scout.hunt = null;
  scout.repath = 0;
}
function spawn(g: Game) {
  const d = g.dig;
  const k = d.site;
  const t = mines[k];
  const n = d.cycles[k];
  for (const [x, z] of waves[k].slice(n * 2, n * 2 + 2)) {
    const p = point(x, z, -6);
    const b = actor('imp', p, g.actors.length);
    b.guard = 5;
    b.max = [50, 63, 75][n];
    b.hp = b.max;
    b.home = t;
    b.goal = t;
    b.breed = [0, 3, 4, 2, 1, 4][n * 2 + (b.id % 2)];
    const miners: Fan[] = ['sleuth', 'jelly', 'bonbon', 'bunny'];
    if (b.breed !== 1) asFan(b, miners[(k + n + b.id) % miners.length], b.max);
    b.alert = 9;
    b.target = 0;
    b.lastSeen = t;
    b.yaw = angle(p, t);
    g.actors.push(b);
    g.fx(b, 'warning');
  }
  for (const a of g.actors) {
    if (!a.id || a.role === 'imp' || !live(a) || a.cargo >= 0 || range(a, t) > 44) continue;
    a.investigate = point(t.x, t.z, t.y);
    a.heard = 20;
  }
}
export function nearLift(g: Game) {
  return !g.dream && g.save.deep ? lifts.findIndex((q) => range(q, g.player) < 2.27 && visible(q, g.player)) : -1;
}
function mineIndex(g: Game) {
  if (g.player.y > -4.5) return -1;
  return mines.findIndex((m, i) => !g.dig.used[i] && range(g.player, m) < 2.99 && visible(m, g.player));
}
export function drillTip(g: Game) {
  const d = g.dig;
  if (d.ride > 0) return `留在货梯 · ${d.ride.toFixed(1)} s`;
  const lift = nearLift(g);
  if (lift >= 0) return `${lifts[lift].name} · 等待 4 秒`;
  const i = mineIndex(g);
  if (i < 0) return '';
  if (d.site < 0) return `启动${mines[i].name} · 共三轮`;
  if (d.site !== i) return `先回收${mines[d.site].name}`;
  const n = d.cycles[i];
  if (!n) return `守住钻机 · 首轮 ${Math.max(0, 7 - d.seconds).toFixed(1)} s`;
  return `收矿 +${payouts[n]} · 合金 +${n}${n < 3 ? '\u3000或再守一轮' : '\u3000满载'}`;
}
export function interactDrill(g: Game) {
  const d = g.dig;
  const p = g.player;
  const k = nearLift(g);
  if (k >= 0) {
    if (!d.ride) {
      d.gate = k;
      d.ride = 4;
      g.fx(p, 'alarm');
      g.alertStreet(p, 27);
    }
    return true;
  }
  const i = mineIndex(g);
  if (i < 0) return false;
  if (d.site < 0) {
    d.site = i;
    d.seconds = 0;
    spawn(g);
    g.fx(p, 'alarm');
    signal(g, `${mines[i].name} 启动 · 留在黄圈内`);
    return true;
  }
  if (i !== d.site) return true;
  const n = d.cycles[i];
  if (!n) return true;
  p.bag += payouts[n];
  g.bonus += n;
  points(g, 18 * n);
  d.used[i] = true;
  d.shifts += n;
  d.site = -1;
  d.stopped = false;
  if (n === 3) {
    d.completed++;
    g.say(g.save.deep ? '钻机满载 · 前往货梯' : '满载撤离后永久开通百货货梯', 4);
  }
  g.fx(p, 'pick', `矿石 +${payouts[n]}`, '#ffc46b');
  return true;
}
export function pumping(g: Game, dt: number) {
  const d = g.dig;
  const p = g.player;
  if (d.ride > 0) {
    d.ride -= dt;
    if (range(p, lifts[d.gate]) > 2.69) {
      d.ride = 0;
      g.say('离开货梯 · 行程取消');
    } else if (d.ride <= 0) {
      const target = lifts[1 - d.gate];
      Object.assign(p, point(target.x, target.z, target.y));
      p.vy = 0;
      p.immune = 1;
      p.yaw = Math.PI / 2;
      g.yaw = p.yaw;
      d.ride = 0;
      g.lock = -1;
      g.focus = null;
      d.trip++;
      g.fx(p, 'ready', d.gate === 0 ? '百货天台' : '冷库后巷');
    }
  }
  if (d.site < 0) return;
  const q = mines[d.site];
  const n = d.cycles[d.site];
  if (n === 3) return;
  if (range(p, q) > 9.6) {
    if (!d.stopped) {
      d.stopped = true;
      g.say('钻机暂停 · 回黄圈内继续');
    }
    return;
  }
  d.stopped = false;
  d.seconds += dt;
  d.elapsed += dt;
  if (d.seconds < 7) return;
  d.seconds = 0;
  d.cycles[d.site]++;
  const count = n + 1;
  g.fx(q, 'ready', `第 ${count} 轮 · ${payouts[count]} 矿石`);
  if (count < 3) spawn(g);
  else signal(g, '钻机满载 · 靠近按 E 收矿');
}
