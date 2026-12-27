import { shore } from './river-ground';
import type { Game } from './game';
import { angle, clear, dist, floor, point, Point, range, visible } from './world';
import { noise } from './intent';

function lane(name: string, x: number, z: number, y: number, u: number, v: number) {
  const start = point(x, z, y);
  const end = point(u, v, shore(v, u));
  return { ...start, name, end, heading: angle(start, end), duration: dist(start, end) / 17.4 };
}
export const zips = [
  lane('北广场', -46, -50, 9, -44.85, -104),
  lane('风情港内街', -55, -28, 9, -58, 42),
  lane('解放南路', -10.25, 1.68, 4.5, 6.7, 44.5),
  lane('东街口', 39, -13, 4.5, 72, 6),
  lane('江边骑楼', 115.5, 60.5, 4.5, 112.32, 107.35),
  lane('滨江步道', -6, 142, 4.5, -55, 145),
  lane('浮码头', 15, 142, 4.5, 17, 168),
  lane('西栈桥', -85.65, 146.8, 4.5, -26, 142),
];
export const zipState = () => ({ index: -1, t: 0 });
export function track(i: number, t: number) {
  const s = zips[i];
  const l = s.end;
  return point(
    s.x + (l.x - s.x) * t,
    s.z + (l.z - s.z) * t,
    (1 - t) * (s.y + 2.04) + t * (t * l.y + 0.37) - Math.sin(t * Math.PI) * 0.32,
  );
}
export function dock(g: Game) {
  if (g.dream || g.practice || g.player.riding || g.player.zipping) return -1;
  return zips.findIndex((q) => range(q, g.player) < 2.23 && visible(q, g.player));
}
function release(g: Game, end = false) {
  const p = g.player;
  const i = g.zip.index;
  p.zipping = false;
  g.zip.index = -1;
  p.vy = 0;
  if (end) {
    if (!g.roaming && !g.save.routes.includes(i)) g.save.routes.push(i);
    g.say(`抵达${zips[i].name}`, 1.75);
  }
  noise(g, p, 25, 0);
  g.fx(p, 'brake');
}
export function jumpOff(g: Game) {
  const p = g.player;
  const y = floor(p.x, p.z, p.y);
  if (g.zip.t < 0.25 || p.y - y > 6.2 || (y < 0 && p.z < 119) || !clear(point(p.x, p.z, y), 0.48)) {
    g.say('下方有障碍或高度过高', 0.9);
    return;
  }
  for (let h = p.y; h > y; h -= 0.25) if (!clear(point(p.x, p.z, h), 0.39)) {
      g.say('下方有障碍', 0.8);
      return;
    }
  release(g);
  g.say('中途离索', 1);
}
export function grab(g: Game, i: number) {
  const p = g.player;
  const s = zips[i];
  if (p.act !== 'idle' || p.riding || p.zipping || g.dig.ride > 0 || g.extractAt >= 0) return;
  g.zip = { index: i, t: 0 };
  p.x = s.x;
  p.z = s.z;
  p.y = s.y;
  p.yaw = s.heading;
  p.vy = 0;
  p.zipping = true;
  g.lock = -1;
  g.buffer = '';
  g.yaw = s.heading;
  g.pitch = 0.15;
  if (!g.roaming) g.focus = null;
  noise(g, p, 24, 0);
  g.fx(p, 'ignition');
  g.say(`滑向${s.name} · 空格中途离索`, 2.1);
}
export function zipStep(g: Game, dt: number) {
  const { zip } = g;
  const p = g.player;
  const s = zips[zip.index];
  zip.t += dt;
  const t = Math.min(1, Math.max(0, (zip.t - 0.22) / s.duration));
  const q = track(zip.index, t * (0.66 + 0.34 * t));
  if (zip.t < 0.22) q.y = s.y + 2.04 * Math.sin((zip.t / 0.22) * Math.PI * 0.5);
  Object.assign(p, q);
  p.yaw = s.heading;
  p.vy = 0;
  p.stamina = Math.min(100, p.stamina + dt * 18);
  if (t >= 1) release(g, true);
}
export function routeHint(g: Game) {
  if (g.player.zipping) {
    const l = zips[g.zip.index];
    return `滑往 ${l.name} · ${Math.round(dist(g.player, l.end))} m · 空格离索`;
  }
  const i = dock(g);
  return i < 0 ? '' : `H 搭滑索前往 ${zips[i].name}`;
}
export function routesFrom(p: Point) {
  return zips
    .slice()
    .sort((a, b) => range(a, p) - range(b, p))
    .map((l) => ({ ...l, name: `至${l.name}`, type: '滑索' }));
}
