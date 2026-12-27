import { asFan, type Fan, fanJumpLead, fans } from './fans';
import type { Encounter } from './wild-stages';
import { wildActor, wildlife } from './wildlife';
import { spaceJumps } from './jump';
import { armament } from './crew';
import type { Game } from './game';
import { actor, Actor, Role, names } from './entity';
import { angle, dist, point, Point } from './world';
import { moves } from './combat';
import { opening } from './counter';

export const circle = point(0, 41);
export const exercises = ['对练', '不还手', '精英对练'];
const create = (role: Role, site: Encounter | null, fan: Fan | null) => ({
  fan,
  role,
  site,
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
  const { site } = c;
  const f = site ? wildActor(site.role, site.perch, 1) : actor(c.role, point(circle.x, circle.z - 3.2), 1);
  if (c.fan) asFan(f, c.fan);
  g.actors[1] = f;
  const source = site ? site.start : point(circle.x, circle.z + 3.2);
  Object.assign(p, actor('cookie', source, 0));
  p.yaw = angle(p, f);
  p.weapon = c.weapon;
  p.charge = 100;
  f.weapon = armament(c.role);
  f.elite = c.style === 2 ? 1 : 0;
  f.yaw = angle(f, p);
  f.cooldown = 1.43;
  f.max = c.style === 1 ? 999 : site || c.fan ? f.max : c.style === 2 ? 225 : 155;
  f.hp = f.max;
  f.med = 0;
  g.player.ration = g.save.ration;
  g.slot = 1;
  g.spare = c.weapon === 1 ? 0 : 1;
  g.lock = 1;
  g.pitch = site?.pitch ?? 0.155;
  g.yaw = p.yaw;
  g.shake = 0;
  g.freeze = 0;
  g.buffer = '';
  g.keys.clear();
  g.events = [];
  g.bursts = [];
  g.album.streak = 0;
  c.rest = 0;
}
export function practice(g: Game, role: Role, site: Encounter | null = null, fan: Fan | null = null) {
  g.reset();
  g.practice = create(role, site, fan);
  g.practice.weapon = g.save.gear;
  g.raidName = fan ? '应援怪演练' : site ? '异兽演练' : '街头陪练';
  g.mode = 'raid';
  g.doors = [];
  g.mob.rides = [];
  g.actors = [g.player];
  prepare(g);
  if (fan) {
    g.say(fans[fan].tip, 1.96);
    return;
  }
  if (site) {
    g.say(site.tip, 1.2);
    return;
  }
  g.say(`蓝光按 F 弹反，破势后按 E 追击。红光用${spaceJumps(g) ? 'Z' : '空格'}翻滚。`, 4);
}
export function lesson(g: Game, code: string) {
  const c = g.practice!;
  if (code === 'KeyT' || code === 'KeyG' || /^Digit[1-9]$/.test(code)) {
    if (code === 'KeyG') c.style = (c.style + 1) % (c.site || c.fan ? 2 : exercises.length);
    if (code.startsWith('Digit')) c.weapon = Number(code.slice(-1)) - 1;
    prepare(g);
    g.say(`${exercises[c.style]} · ${c.fan ? fans[c.fan].name : c.site ? wildlife[c.site.role].name : names[c.role]}`, 1);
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
  if (c.site && dist(p, c.site.perch) > wildlife[c.site.role].leash) {
    prepare(g);
    g.say('离开了演练区，已回到起点。', 1.8);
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
  if (c.site && dist(g.player, c.site.perch) > wildlife[c.site.role].leash - 4.5) return '再走远会重置演练';
  if (opening(g)) return '现在按 E 追击';
  if (c.fan && c.style !== 1) {
    const [impact] = g.bursts;
    if (impact) {
      if (impact.field?.style === 'carrot') return '走出紫圈';
      if (g.player.jumping || impact.remaining < 0.11) return '';
      if (impact.remaining > fanJumpLead) return '等边缘亮金';
      return `按 ${spaceJumps(g) ? '空格' : 'Z'} 起跳`;
    }
    if ((a.act === 'light' || a.act === 'heavy') && !a.landed) {
      if (a.tech === 'cordon') return '等警戒带亮金边';
      if (a.tech === 'pudding') return '等落地、圈边亮金';
      if (a.tech === 'lob') return '萝卜出手后横移';
      if (moves[a.tech].wind - a.elapsed < 0.25) return '现在按 F';
      return moves[a.tech].label;
    }
    if (c.fan === 'pup' && a.escaping > 0) return '冲刺追上绒绒民';
    return a.landed && (a.act === 'heavy' || a.act === 'light') ? '趁现在反击' : '';
  }
  if (c.site && c.style !== 1) {
    if (g.bursts.length) {
      if (a.wild === 'sui') return '花要开了 · 离开花心';
      if (a.wild === 'otter') return '浪来了 · 横移或起跳';
      const next = g.bursts.reduce((u, v) => (u.remaining < v.remaining ? u : v));
      return next.field?.inner ? '外圈 · 靠近巨像或起跳' : '内圈 · 拉开距离或起跳';
    }
    if ((a.act === 'light' || a.act === 'heavy') && !a.landed) return c.site.tip;
    return '';
  }
  if ((a.act === 'light' || a.act === 'heavy') && !a.landed) {
    const move = moves[a.tech];
    if (move.red) return `红光 · ${spaceJumps(g) ? 'Z' : '空格'}翻滚`;
    if (move.wind - a.elapsed < 0.25) return '现在按 F';
    return '准备弹反 · 等蓝光';
  }
  if (c.style === 1) return '试试蓄力重击或 C 战技';
  return '注意对手的起手动作';
}
