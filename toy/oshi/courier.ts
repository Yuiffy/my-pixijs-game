import type { Game } from './game';
import { reserves } from './lineup';
import { armament } from './crew';
import { Actor, actor, Role, live } from './entity';
import { point, Point, range, move, dist, visible, random, zone, spawns, outposts, angle, mixSeeds } from './world';
import { noise, signal } from './intent';
import { points } from './stamps';

export const pads = [...spawns, ...outposts, point(-41, -31, 9)];
export type Status = 'waiting' | 'flight' | 'landed' | 'stolen' | 'claimed' | 'lost';
export const manifest = () => ({
  at: 32,
  stage: 'waiting' as Status,
  landing: 0,
  expires: 0,
  drop: point(0, 0),
  site: -1,
  reserve: [] as Role[],
  carrier: -1,
  count: 0,
  opened: 0,
  escorts: [] as number[],
  grace: 0,
});
export function inTransit(g: Game) {
  const s = g.parcel.stage;
  return s === 'flight' || s === 'landed';
}
export function beacon(g: Game): Point | null {
  const d = g.parcel;
  if (inTransit(g)) return d.drop;
  if (d.stage === 'stolen') {
    const a = g.actors[d.carrier];
    return point(a.x, a.z, a.y);
  }
  return null;
}
export function label(g: Game) {
  const d = g.parcel;
  return d.stage === 'flight'
    ? `空投 ${Math.max(1, Math.ceil(d.landing - g.time))} s`
    : d.stage === 'stolen'
      ? `拦截 ${g.name(g.actors[d.carrier])}`
      : '夜运补给';
}
export function ready(g: Game) {
  const d = g.parcel;
  return d.stage === 'landed' && range(d.drop, g.player) < 2.86 && visible(d.drop, g.player);
}
export function claim(g: Game) {
  if (!ready(g)) return false;
  const d = g.parcel;
  const p = g.player;
  d.stage = 'claimed';
  d.carrier = -1;
  d.opened++;
  g.bonus += 2;
  p.bag += 65;
  p.med++;
  g.empower(100);
  points(g, 45);
  noise(g, p, 42, 0);
  g.fx(p, 'pick', '空投 +65', '#a5fcff');
  g.say('夜运补给 · 2 合金、1 份补给和满战技', 3);
  return true;
}
function arrive(g: Game) {
  const d = g.parcel;
  const p = g.player;
  const rng = random(mixSeeds(g.seed, Math.imul(0x75b53253, d.count + 1)));
  const old = d.site;
  let sites = pads.filter((q) => q !== pads[old] && range(p, q) > 22 && range(p, q) < (d.count === 0 ? 72 : 108));
  if (!sites.length) sites = pads.filter((q) => q !== pads[old]);
  const t = sites[Math.floor(rng() * sites.length)];
  d.site = pads.indexOf(t);
  d.drop = point(t.x, t.z, t.y);
  d.stage = 'flight';
  d.carrier = -1;
  d.count++;
  d.landing = g.time + 14;
  d.expires = g.time + 76;
  d.at = g.time + 88;
  d.grace = 0;
  signal(g, `夜运无人机 · ${zone(t)} · 14 秒后降落`);
  g.fx(t, 'alarm');
  const spawnPads = pads.filter(
    (q, i) => i !== d.site &&
      range(t, q) > 25 &&
      range(t, q) < 86 &&
      range(q, p) > 18 &&
      g.actors.every((a) => !live(a) || range(a, q) > 4),
  );
  if (!spawnPads.length) return;
  const role = d.reserve.shift();
  const total = role ? 1 : d.count < 5 ? 2 : 3;
  for (let i = 0; i < total && spawnPads.length; i++) {
    const pos = spawnPads.splice(Math.floor(rng() * spawnPads.length), 1)[0];
    const o = actor(role || 'imp', pos, g.actors.length);
    if (role) {
      o.weapon = armament(role);
      o.med = 1;
      o.depart = g.time + 115;
      signal(g, `${g.name(o)} 从 ${zone(pos)} 入场`);
    } else {
      o.guard = 3 + (i % 2);
      o.home = d.drop;
      o.max = 72 + Math.min(45, d.count * 4);
      o.hp = o.max;
      o.weapon = i % 2 ? 3 : 1;
      o.depart = d.expires + 24;
    }
    o.yaw = angle(o, d.drop);
    g.actors.push(o);
  }
  d.escorts = g.actors
    .filter((a) => a.id && a.role !== 'imp' && live(a) && a.cargo < 0 && a.deal <= 0 && range(a, t) < 114)
    .sort((a, b) => range(a, t) - range(b, t))
    .slice(0, 3)
    .map((a) => a.id);
}
export function dropped(g: Game, a: Actor) {
  const d = g.parcel;
  if (a.id !== d.carrier) return;
  d.stage = 'landed';
  d.drop = point(a.x, a.z, a.y);
  d.grace = g.time + 2.4;
  d.expires = Math.max(d.expires, g.time + 23);
  d.at = Math.max(d.at, d.expires + 8);
  d.carrier = -1;
  signal(g, `补给箱掉落 · ${zone(a)}`);
}
export function courier(g: Game) {
  const d = g.parcel;
  if (g.time >= d.at && g.remaining > 55 && d.stage !== 'stolen') arrive(g);
  if (d.stage === 'flight' && g.time >= d.landing) {
    d.stage = 'landed';
    d.grace = g.time + 2.4;
    noise(g, d.drop, 33);
    signal(g, `补给落地 · ${zone(d.drop)} · 65 矿石与 2 合金`);
  }
  if (d.stage === 'stolen') {
    const a = g.actors[d.carrier];
    if (a.act === 'out' || g.time > d.expires + 34) {
      d.stage = 'lost';
      d.carrier = -1;
      return;
    }
    if (a.act === 'down') dropped(g, a);
  }
  if (d.stage === 'landed') {
    if (g.time >= d.expires) {
      d.stage = 'lost';
      signal(g, '夜运补给已回收');
      return;
    }
    // The supply box becomes solid only when the cable has detached.
    for (const a of g.actors) {
      if (!live(a) || Math.abs(a.y - d.drop.y) > 1.2) continue;
      const r = dist(a, d.drop);
      const step = Math.min(0.15, 1.21 - r);
      if (step > 0) move(a, r ? ((a.x - d.drop.x) / r) * step : 0, r ? ((a.z - d.drop.z) / r) * step : step);
    }
    if (d.grace > g.time) return;
    for (const a of g.actors) {
      if (
        !a.id ||
        a.role === 'imp' ||
        a.cargo >= 0 ||
        a.act !== 'idle' ||
        range(a, d.drop) > 1.96 ||
        !visible(a, d.drop)
      ) continue;
      d.carrier = a.id;
      d.stage = 'stolen';
      a.escaping = 2.5;
      a.repath = 0;
      signal(g, `${g.name(a)} 抢走了空投 · M 查看行踪`);
      break;
    }
  }
}
export function incoming(g: Game) {
  return reserves(
    g.seed,
    g.actors.map((a) => a.role),
    g.expanded,
    g.legacy27,
  );
}
