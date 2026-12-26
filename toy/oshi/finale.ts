import { asFan } from './fans';
import { attackRange, initiate, moves } from './combat';
import { armament, profile } from './crew';
import { actor, Actor, live, names, Role, roster } from './entity';
import type { Game } from './game';
import { potential } from './industry';
import { route, shortcut, steer } from './nav';
import { points } from './stamps';
import { angle, clear, floor, point, Point, range, visible } from './world';

const fronts = [
  { name: '铜鼓开阵', wait: 12, guards: [0, 0, 3, 4], ore: 180, alloy: 2 },
  { name: '双曜夹击', wait: 8, guards: [4, 1, 2, 0, 3], ore: 300, alloy: 4 },
  { name: '龙城破晓', wait: 8, guards: [4, 2, 1, 3, 4, 2, 0, 1], ore: 720, alloy: 10 },
];

export const finaleState = () => ({
  active: false,
  wave: 0,
  name: '',
  wait: 0,
  left: 0,
  joined: [] as Role[],
  won: false,
  elapsed: 0,
  overtime: 0,
  pulse: 0,
  rallied: false,
  reward: 0,
});

// Check the floor too. A jump on the F stairs must not start combat through the ceiling.
function onSquare(p: Point) {
  return p.z <= -135 && p.y >= -0.2 && floor(p.x, p.z, p.y) >= -0.2;
}

// A seated guest may start inside a bench. Find a free patch beside it, including
// separation for passengers leaving through the same van door in quick succession.
function footing(g: Game, p: Point) {
  for (let i = 0; i < 96; i++) {
    const d = Math.sqrt(i) * 0.67;
    const q = point(p.x + Math.sin(2.4 * i) * d, p.z + Math.cos(2.4 * i) * d);
    if (clear(q, 0.53) && onSquare(q) && !g.actors.some((a) => live(a) && range(a, q) < 1.25)) return q;
  }
  return point(0, -174);
}

export function joinFinale(g: Game, role: Role, at: Point) {
  const f = g.finale;
  if (!f.active || f.won || !roster.includes(role) || !g.save.owned.includes(role) || f.joined.includes(role)) return false;
  f.joined.push(role);
  if (!g.called.includes(role)) g.called.push(role);
  const a = actor(role, footing(g, at), g.actors.length);
  a.ally = true;
  a.weapon = armament(role);
  a.potential = potential(g.save, role);
  a.max = Math.round((a.max + 65) * (1 + a.potential / 100));
  a.hp = a.max;
  a.yaw = angle(a, g.player);
  a.immune = 1.5;
  a.med = role === 'mizuki' || profile(role)?.tendency === '搜救' ? 1 : 0;
  g.actors.push(a);
  g.fx(a, 'pick', `${names[role]} · 参战`, '#7affda');
  return true;
}

export function finaleKO(g: Game, a: Actor) {
  if (!a.wave && !a.ally) return false;
  if (a.id === g.lock) g.lock = -1;
  a.act = 'out';
  if (a.ally) g.fx(a, 'guard', `${names[a.role]} · 暂时退场`, '#8ee7ff');
  else {
    points(g, a.boss ? 64 : 10);
    g.fx(a, 'burst', a.chief && `${a.chief} · 击破`, '#ffc768');
  }
  return true;
}

function muster(g: Game) {
  const f = g.finale;
  const next = fronts[f.wave++];
  f.name = next.name;
  f.wait = next.wait;
  f.left = 0;
  f.pulse = f.wave === 2 ? 10 : 5;
  f.rallied = false;
  g.player.stamina = 100;
  g.player.charge = 100;
  if (f.wave === 1) {
    f.active = true;
    g.focus = null;
    f.overtime = Math.max(0, 240 - g.remaining);
    g.say('人民广场 · 铜鼓将正在集结守卫', 5);
    return;
  }
  g.player.hp = Math.min(g.player.max, g.player.hp + 30);
  if (f.wave === 3) g.player.med++;
  for (const a of g.actors) {
    if (!a.ally) continue;
    if (!live(a)) {
      Object.assign(a, footing(g, g.player));
      g.act(a, 'idle', 0);
    }
    a.hp = Math.min(a.max, a.hp + Math.ceil(a.max / 2));
    a.posture = 0;
    a.med = a.role === 'mizuki' || profile(a.role)?.tendency === '搜救' ? 1 : 0;
  }
  g.say(`全队恢复${f.wave === 3 ? ' · 急救包 +1' : ''} · 下一轮「${next.name}」`, 3.5);
}

function deploy(g: Game, flank = false) {
  const f = g.finale;
  const { guards } = fronts[f.wave - 1];
  // More companions bring reinforcements on the other side too, but always
  // less than a match for the extra friendly damage and area control.
  const strength = Math.max(0, (f.joined.length - 2) * 0.13);
  const spawn = (x: number, z: number, breed: number, chief = '', hp = 0) => {
    const a = actor('imp', footing(g, point(x, z)), g.actors.length);
    a.wave = f.wave;
    a.chief = chief;
    a.boss = !!chief;
    a.breed = breed;
    a.max = Math.round(chief ? hp * (1 + strength * 0.36) : [48, 36, 44, 48, 70][breed] * (1 + strength * 0.14));
    a.hp = a.max;
    // Keep the plaza's marksmen and short-step front line. Stacking
    // multiple carpet attacks with the commanders' starfall boxes in solos.
    if (!chief && (breed === 3 || breed === 4)) asFan(a, breed === 4 ? 'bonbon' : 'jelly', a.max);
    a.yaw = angle(a, g.player);
    a.cooldown = 1.2 + (a.id % 4) * 0.23;
    a.immune = 0.35;
    g.actors.push(a);
    g.fx(a, 'boom', chief, '#ffae70');
    f.left++;
  };
  if (flank) {
    const sign = g.player.x < 0 ? -1 : 1;
    spawn(19 * sign, -163, 1);
    spawn(-19 * sign, -183, 2);
    if (f.wave === 3) spawn(0, -193, 4);
    g.say('侧翼来敌 · 小心远射', 2);
    return;
  }
  if (f.wave === 1) spawn(0, -185, 0, '铜鼓将', 380);
  else if (f.wave === 2) {
    spawn(-19, -178, 2, '曜星 · 逐光', 340);
    spawn(19, -178, 0, '曜星 · 破阵', 395);
  } else spawn(0, -191, 0, '龙城守夜人', 950);
  const total = guards.length + Math.min(10, Math.floor(strength * 1.9));
  for (let i = 0; i < total; i++) {
    const t = (i / total + f.wave * 0.27) * Math.PI * 2;
    spawn(Math.cos(t) * 21, -176 + Math.sin(t) * 16, guards[i % guards.length]);
  }
  g.say(['铜鼓开阵 · 盾卫正面用重击', '双曜夹击 · 西侧远射，东侧冲锋', '龙城破晓 · 远离同伴脚下的红圈'][f.wave - 1], 3.2);
}

// The last boss tracks the player's position and up to four separated allies.
// The circles are fixed at cast time. Stacking them cannot multiply damage.
function starfall(g: Game, boss: Actor) {
  const marked: Point[] = [];
  for (const a of g.actors) {
    if ((a !== g.player && !a.ally) || !live(a) || marked.some((p) => range(a, p) < 5.6)) continue;
    const q = point(a.x, a.z, floor(a.x, a.z, a.y));
    const delay = 1.42 + marked.length * 0.12;
    g.bursts.push({ ...q, delay, remaining: delay, owner: boss.id, radius: 2.7 });
    marked.push(q);
    if (marked.length >= 5) break;
  }
  g.fx(boss, 'warning', '落星', '#ff704e');
}

export function finaleTick(g: Game, dt: number) {
  const f = g.finale;
  if (g.roaming || g.practice || g.dream || f.won || !onSquare(g.player)) return false;
  // The north-west underpass now also serves Bayi Road. Reaching
  // that pavement alone must not start a fight across the block.
  // A walker emerging on the north pavement has already solved the crossing,
  // even when leaving by the west stairs and staying outside the arena.
  g.save.foundPassage = true;
  if (!f.active && (Math.abs(g.player.x) > 53 || g.player.z < -216)) return false;
  if (!f.active) muster(g);
  f.elapsed += dt;
  if (f.wait > 0) {
    f.wait = Math.max(0, f.wait - dt);
    if (!f.wait) deploy(g);
    return false;
  }
  f.left = 0;
  let flank = false;
  for (const a of g.actors) {
    if (a.wave !== f.wave || !live(a)) continue;
    f.left++;
    if (a.boss && f.wave >= 2 && !f.rallied && a.phase === 2) {
      f.rallied = true;
      flank = true;
    }
    if (a.boss && (f.wave === 3 || (f.wave === 2 && a.breed === 2))) {
      f.pulse -= dt;
      if (f.pulse <= 0) {
        starfall(g, a);
        f.pulse = f.wave === 2 ? 9 : a.phase === 1 ? 6.5 : 4.6;
      }
    }
  }
  if (flank) deploy(g, true);
  if (f.left) return false;
  const prize = fronts[f.wave - 1];
  g.player.bag += prize.ore;
  f.reward += prize.ore;
  g.bonus += prize.alloy;
  g.fx(g.player, 'pick', `+${prize.ore} 矿 · +${prize.alloy} 合金`, '#ffdc78');
  if (f.wave < fronts.length) {
    muster(g);
    return false;
  }
  f.won = true;
  g.finish(true, '人民广场 · 天亮了');
  return true;
}

// Spread attackers across nearby opponents. Bodyguards intercept attackers
// approaching the player, whereas flankers preferentially close on marksmen.
function chooseTarget(g: Game, a: Actor) {
  const style = profile(a.role)?.tendency;
  const defend = a.role === 'mofu' || style === '盾卫';
  const flank = a.role === 'nagisa' || style === '侧击';
  let best = Infinity;
  let choice = -1;
  for (const b of g.actors) {
    if ((a.ally ? !b.wave : b !== g.player && !b.ally) || !live(b)) continue;
    const d = range(a, b);
    if (d > best + 12) continue;
    let score = d - (a.target === b.id ? 2 : 0);
    if (a.ally) {
      if (defend && b.target === 0) score -= 7;
      if (flank && b.breed === 2) score -= 6;
      if (!defend && b.id === g.lock) score -= 2;
    }
    if (b === g.player && a.boss) score -= 3;
    for (const o of g.actors) {
      if (o !== a && o.target === b.id && live(o)) score += b.boss ? 1.4 : 3;
    }
    if (score >= best) continue;
    best = score;
    choice = b.id;
  }
  if (a.target !== choice) a.repath = 0;
  a.target = choice;
}

function tend(g: Game, a: Actor) {
  const patient = g.actors.find((b) => (b === g.player || b.ally) && live(b) && b.hp < b.max * 0.5 &&
    range(a, b) < 9 && visible(a, b));
  if (!patient) return false;
  a.med--;
  a.yaw = angle(a, patient);
  g.act(a, 'heal', 0.8);
  const gain = Math.min(patient.max - patient.hp, 45);
  patient.hp += gain;
  g.fx(patient, 'pick', `${names[a.role]} +${gain}`, '#88ffd5');
  return true;
}

export function finaleThink(g: Game, a: Actor, dt: number) {
  if (a.act !== 'idle' || !onSquare(g.player)) return;
  a.brain -= dt;
  a.repath -= dt;
  if (a.brain <= 0) {
    a.brain = 0.22 + (a.id % 7) * 0.023;
    if (a.ally && a.med && tend(g, a)) return;
    chooseTarget(g, a);
  }
  // Clear the door and assemble on the plaza instead of stacking on a single spawn.
  if (a.ally && g.finale.wait > 0) {
    const index = g.finale.joined.indexOf(a.role);
    const col = ((index + 4) % 9) - 4;
    const target = point(col * 1.85, -165 - 2.05 * Math.floor(index / 9));
    if (range(a, target) > 0.5 && shortcut(a, target)) {
      a.yaw = angle(a, target);
      g.travel(a, a.yaw, 4.15, dt);
    } else a.yaw = angle(a, point(0, -184));
    return;
  }
  const b = g.actors[a.target];
  if (!b || !live(b)) return;
  const d = range(a, b);
  const facing = angle(a, b);
  // Bots have a short reaction window. Winding up an attack commits them
  // to it, so a group surrounding the last boss can still be punished.
  if (a.ally && a.cover <= 0 && g.bursts.some((h) => h.remaining < 0.42 && range(a, h) < h.radius)) {
    a.cover = 8;
    a.immune = 0.33;
    a.yaw = facing + (a.id % 2 ? 1 : -1) * 1.57;
    g.act(a, 'roll', 0.46);
    return;
  }
  if (d <= attackRange(a) && Math.abs(a.y - b.y) < 1.9 && visible(a, b)) {
    a.yaw = facing;
    if (a.cooldown > 0) return;
    if (b === g.player) {
      let windups = 0;
      for (const o of g.actors) {
        if (o.target === 0 && (o.act === 'light' || o.act === 'heavy') && !o.landed) windups++;
      }
      if (windups >= 2) return;
    }
    initiate(a, d);
    if (!a.ally && moves[a.tech].red) g.fx(a, 'warning', '避开', '#ff8150');
    return;
  }
  if (a.repath <= 0) {
    a.path = shortcut(a, b) ? [] : route(a, b);
    a.repath = 0.5 + (a.id % 4) * 0.095;
  }
  const dest = steer(a, b, a.path);
  a.yaw = angle(a, dest);
  g.travel(a, a.yaw, a.ally ? 5.65 : a.boss ? 4.65 : 3.95 + a.wave * 0.16, dt);
}
