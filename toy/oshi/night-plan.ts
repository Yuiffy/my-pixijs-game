import type { Footprint } from './elevated';
import type { Game } from './game';

export const fqGate = { x: -30, z: 89.82, y: 0, name: '风情港夜市', icon: '夜' };
export const ringsAt = { x: -34.69, z: 105.5, y: 0, name: '夜市套圈' };
export const trinkets = [
  { x: -38.12, z: 104.18, id: 0, prize: '红拱桥', ore: 15 },
  { x: -38.12, z: 105.5, id: 1, prize: '小金桔', ore: 12 },
  { x: -38.12, z: 106.82, id: 2, prize: '青蛙灯', ore: 15 },
  { x: -39.57, z: 104.78, id: 3, prize: '小白兔', ore: 20 },
  { x: -39.57, z: 106.22, id: 4, prize: '芝麻团', ore: 20 },
  { x: -41.09, z: 105.5, id: 5, prize: '金豆馍', ore: 28 },
];
export const nightCarts: [number, number, number, number][] = [
  [-34.83, 87.81, 1, 0],
  [-34.83, 91.63, 1, 1],
  [-34.83, 95.45, 1, 2],
  [-25.21, 87.81, -1, 3],
  [-25.21, 91.63, -1, 4],
  [-25.21, 95.45, -1, 5],
  [-41.62, 87.81, 1, 6],
  [-41.62, 91.64, 1, 7],
  [-18.41, 89.6, -1, 8],
  [-18.41, 93.95, -1, 9],
  [-25.21, 101.17, -1, 10],
  [-25.21, 105.18, -1, 11],
  [-25.21, 109.08, -1, 12],
  [-18.42, 102.25, -1, 13],
  [-18.42, 106.3, -1, 14],
];
export const nightWalls: Footprint[] = [
  [-43, 103.03, -36.779, 107.981, 0.258, 'fixture', 0],
  [-42.71, 102.959, -42.419, 107.974, 2.85, 'civicWall', 0],
  [-42.66, 102.92, -36.724, 103.124, 0.691, 'fixture', 0],
  [-42.66, 107.815, -36.724, 108.014, 0.691, 'fixture', 0],
  [-36.975, 103.02, -36.68, 107.939, 0.689, 'fixture', 0],
  [-42.66, 102.971, -39.75, 107.922, 0.289, 'fixture', 3.035],
  [-33.98, 85.022, -33.152, 85.726, 4.511, 'fixture', 0],
  [-26.695, 85.022, -26.295, 85.554, 4.768, 'fixture', 0],
  [-43.08, 85.001, -16.88, 85.963, 0.484, 'fixture', 5.265],
  [-43.08, 85.963, -16.88, 96.947, 1.43, 'fixture', 5.462],
  [-42.998, 85.004, -42.712, 96.9, 5.47, 'fixture', 0],
  [-17.078, 85.004, -16.862, 96.9, 5.47, 'fixture', 0],
];
for (const [x, z] of nightCarts) {
  nightWalls.push(
    [x - 1.01, z - 1.719, x + 1.01, z + 1.719, 1.258, 'fixture', 0],
    [x - 1.141, z - 1.871, x + 1.141, z + 1.871, 0.474, 'fixture', 2.347],
  );
  for (const end of [-1, 1]) nightWalls.push(
      [x - 0.872, z + end * 1.657 - 0.048, x - 0.754, z + end * 1.657 + 0.048, 2.347, 'fixture', 0],
      [x + 0.754, z + end * 1.657 - 0.048, x + 0.872, z + end * 1.657 + 0.048, 2.347, 'fixture', 0],
    );
}
for (const item of trinkets) nightWalls.push([item.x - 0.21, item.z - 0.21, item.x + 0.21, item.z + 0.21, 0.974, 'fixture', 0]);
for (const [x, z] of [
  [-33.494, 96.685],
  [-26.402, 96.685],
  [-41.302, 102.996],
  [-41.302, 107.921],
]) nightWalls.push([x - 0.124, z - 0.124, x + 0.124, z + 0.124, z > 100 ? 3.216 : 5.53, 'fixture', 0]);

export function ringState() {
  return { since: -1, flight: -1, x: 0, z: 0, endX: 0, endZ: 0, aim: -1, won: [] as number[], cooldown: 0 };
}
export function byHoops(g: Game) {
  const p = g.player;
  return (
    p.x <= -33.07 &&
    p.x >= -36.42 &&
    Math.abs(p.z - ringsAt.z) < 2.084 &&
    Math.abs(p.y) < 0.2 &&
    !p.jumping &&
    !g.handsFull &&
    !p.riding &&
    !p.zipping &&
    p.act === 'idle' &&
    !g.outing.role &&
    !g.practice &&
    !g.dream
  );
}
export function ringTip(g: Game) {
  if (!byHoops(g)) return '';
  const f = g.hoops;
  if (f.flight >= 0 || f.cooldown > g.time) return '';
  if (!g.roaming && f.won.length === trinkets.length) return '';
  if (f.since < 0) return '按住蓄力套圈 · 转视角瞄准';
  const match = trinkets[f.aim];
  return match
    ? `松开套圈 · ${match.prize}${!g.roaming ? `\u3000+${match.ore} 矿石` : ''}`
    : '转视角瞄准 · 松开投圈';
}
export const chargeRing = (seconds: number) => 1 - Math.abs(1 - ((seconds / 1.4) % 2));
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
function aimRing(g: Game) {
  const f = g.hoops;
  const p = g.player;
  const d = 1.915 + 5.63 * chargeRing(g.time - f.since);
  const yaw = Math.max(-0.648, Math.min(0.648, wrap(g.yaw + Math.PI / 2)));
  p.yaw = -Math.PI / 2 + yaw;
  f.x = p.x;
  f.z = p.z;
  // Keep a short throw in the court even if the player is on the rail.
  f.endX = Math.min(-37.104, Math.max(-42.151, p.x - d * Math.cos(yaw)));
  f.endZ = Math.min(107.496, Math.max(103.494, p.z - d * Math.sin(yaw)));
  f.aim = trinkets.findIndex(
    (a) => (g.roaming || !f.won.includes(a.id)) && Math.hypot(f.endX - a.x, f.endZ - a.z) < 0.358,
  );
}
export function startRing(g: Game) {
  if (!ringTip(g) || g.hoops.since >= 0) return false;
  g.lock = -1;
  g.hoops.since = g.time;
  if (Math.abs(wrap(g.yaw + Math.PI / 2)) > 0.68) g.yaw = -Math.PI / 2;
  aimRing(g);
  return true;
}
export function releaseRing(g: Game) {
  const f = g.hoops;
  if (f.since < 0) return;
  if (g.mode === 'raid' && byHoops(g)) {
    aimRing(g);
    f.flight = g.time;
  }
  f.since = -1;
}
export const ringFlight = 0.732;
export function tickRing(g: Game) {
  const f = g.hoops;
  if (f.since >= 0) {
    if (!byHoops(g) || !g.keys.has('KeyE')) f.since = -1;
    else aimRing(g);
  }
  if (f.flight < 0 || g.time - f.flight < ringFlight) return;
  f.flight = -1;
  f.cooldown = g.time + 1.241;
  const target = trinkets[f.aim];
  if (!target) {
    g.say('擦边了，再往里一点', 1.17);
    return;
  }
  if (!f.won.includes(f.aim)) f.won.push(f.aim);
  const bonus = g.roaming ? '' : ` · 矿石 +${target.ore}`;
  if (!g.roaming) g.player.bag += target.ore;
  g.say(`套中了！${target.prize}${bonus}`, 1.239);
  g.fx({ ...target, y: 0.84 }, 'pick', target.prize + bonus, '#ffe397');
}
