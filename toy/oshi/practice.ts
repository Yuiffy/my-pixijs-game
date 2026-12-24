import { spaceJumps } from './jump';
import { armament } from './crew';
import type { Game } from './game';
import { actor, Actor, Role, names } from './entity';
import { angle, dist, point, Point } from './world';
import { moves } from './combat';
import { opening } from './counter';

export const circle = point(0, 41);
export const exercises = ['对练', '不还手', '精英对练'];
const create = (role: Role) => ({
  role,
  weapon: 0,
  style: 0,
  wins: 0,
  losses: 0,
  parries: 0,
  ripostes: 0,
  rest: 0,
  damage: 0,
  tip: '',
  combo: 0,
});
export type Practice = ReturnType<typeof create>;
function prepare(g: Game) {
  const c = g.practice!;
  const p = g.player;
  const f = g.actors[1];
  Object.assign(p, actor('cookie', point(circle.x, circle.z + 3.2), 0));
  Object.assign(f, actor(c.role, point(circle.x, circle.z - 3.2), 1));
  p.weapon = c.weapon;
  p.charge = 100;
  f.weapon = armament(c.role);
  f.elite = c.style === 2 ? 1 : 0;
  f.yaw = Math.PI;
  f.cooldown = 1.43;
  f.max = c.style === 1 ? 999 : c.style === 2 ? 225 : 155;
  f.hp = f.max;
  f.med = 0;
  g.slot = 1;
  g.spare = c.weapon === 1 ? 0 : 1;
  g.lock = 1;
  g.pitch = 0.155;
  g.yaw = 0;
  g.shake = 0;
  g.freeze = 0;
  g.buffer = '';
  g.keys.clear();
  g.events = [];
  g.bursts = [];
  g.album.streak = 0;
  c.rest = 0;
}
export function practice(g: Game, role: Role) {
  g.reset();
  g.practice = create(role);
  g.raidName = '街头陪练';
  g.mode = 'raid';
  g.doors = [];
  g.mob.rides = [];
  g.actors = [g.player, actor(role, circle, 1)];
  prepare(g);
  g.say(`蓝光按 F 弹反，破势后按 E 追击。红光用${spaceJumps(g) ? 'Z' : '空格'}翻滚。`, 4);
}
export function lesson(g: Game, code: string) {
  const c = g.practice!;
  if (code === 'KeyT' || code === 'KeyG' || /^Digit[1-6]$/.test(code)) {
    if (code === 'KeyG') c.style = (c.style + 1) % exercises.length;
    if (code.startsWith('Digit')) c.weapon = Number(code.slice(-1)) - 1;
    prepare(g);
    g.say(`${exercises[c.style]} · ${names[c.role]}`, 1);
    return true;
  }
  return c.rest > 0 || ['KeyH', 'KeyX'].includes(code);
}
export function fallen(g: Game, a: Actor) {
  const c = g.practice!;
  if (a === g.player) c.losses++;
  else c.wins++;
  c.rest = 1.25;
  a.act = 'down';
  a.down = 2;
  g.lock = -1;
  g.fx(a, 'break', a === g.player ? '再来一局' : '胜出');
  g.say(`${a === g.player ? '本轮落败' : '本轮胜出'} · 即将重置`, 1.1);
}
export function spar(g: Game, dt: number) {
  const c = g.practice!;
  const p = g.player;
  const f = g.actors[1];
  if (c.rest > 0) {
    c.rest -= dt;
    if (c.rest <= 0) prepare(g);
    return true;
  }
  if (c.style === 1) {
    f.yaw = angle(f, p);
    if (f.hp < f.max && f.act === 'idle' && f.blink < -0.74) f.hp = f.max;
  }
  if (p.act === 'idle') p.charge = Math.min(100, p.charge + dt * 44);
  return false;
}
export function insideRing(a: Point) {
  const r = dist(a, circle);
  if (r < 7.5) return;
  a.x = circle.x + ((a.x - circle.x) * 7.5) / r;
  a.z = circle.z + ((a.z - circle.z) * 7.5) / r;
}
export function coach(g: Game) {
  const c = g.practice!;
  const a = g.actors[1];
  if (c.rest > 0) return `${c.wins} 胜 · ${c.losses} 负`;
  if (opening(g)) return '现在按 E 追击';
  if ((a.act === 'light' || a.act === 'heavy') && !a.landed) {
    const move = moves[a.tech];
    if (move.red) return `红光 · ${spaceJumps(g) ? 'Z' : '空格'}翻滚`;
    if (move.wind - a.elapsed < 0.25) return '现在按 F';
    return '准备弹反 · 等蓝光';
  }
  if (c.style === 1) return '试试蓄力重击或 C 战技';
  return '注意对手的起手动作';
}
