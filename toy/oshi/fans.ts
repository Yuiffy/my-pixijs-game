import { moves } from './combat';
import type { Actor, Role } from './entity';
import type { Game } from './game';
import { clear, floor, mixSeeds, point, random, range, visible } from './world';

// Fandom names are the creative prompt. These street creatures share neither
// a resident ID nor a model with the people in the dorm.
const common = ['shark', 'jelly', 'bunny', 'bonbon'] as const;
export const species = [...common, 'pup', 'sleuth'] as const;
export type Fan = (typeof species)[number];
// Keep the association explicit. The fan never inherits this role's ID,
// capture rules or save slot.
export const supporters = {
  shark: 'nana',
  jelly: 'hazel',
  bunny: 'mizuki',
  bonbon: 'rhea',
  pup: 'mofu',
  sleuth: 'nagisa',
} as const satisfies Record<Fan, Exclude<Role, 'cookie' | 'imp'>>;

export const fans = {
  shark: {
    name: '脆鲨',
    place: '柳江码头',
    color: '#71dcff',
    hp: 52,
    height: 1.55,
    speed: 3.85,
    move: '破浪突咬',
    tip: '背鳍压低时往侧面闪。它甩完尾巴再靠近。',
    flavor: '套着救生圈偷偷溜上岸的巡江员。',
  },
  jelly: {
    name: '绿冻',
    place: '街边小摊',
    color: '#aafc82',
    hp: 49,
    height: 1.6,
    speed: 2.95,
    move: '弹跳震波',
    tip: '落地会震出绿圈。圈边亮金时起跳。',
    flavor: '青柠汽水洒在了最后一碗冰粉上。',
  },
  bunny: {
    name: '小博兔',
    place: '地下街',
    color: '#e0bdff',
    hp: 43,
    height: 1.87,
    speed: 3.08,
    move: '萝卜抛射',
    tip: '看准落点，走出紫圈。贴近后小心它出拳。',
    flavor: '两只长耳朵，刚好用来测风向。',
  },
  bonbon: {
    name: '瑞世糖',
    place: '观江平台',
    color: '#ffbd89',
    hp: 71,
    height: 1.74,
    speed: 3.24,
    move: '糖翼回旋',
    tip: '硬糖壳会挡住正面轻击。绕后或用重击破防。',
    flavor: '把一秒钟藏进了糖纸的褶皱里。',
  },
  pup: {
    name: '绒绒民',
    place: '东门一带',
    color: '#ffadc3',
    hp: 57,
    height: 1.51,
    speed: 4.05,
    move: '叼矿飞扑',
    tip: '扑完就叼着矿石跑。追上击倒，额外获得 32 矿。',
    flavor: '别人捡球，它只捡亮晶晶的矿石。',
  },
  sleuth: {
    name: '旁汀生',
    place: '地下街东区',
    color: '#ffd574',
    hp: 54,
    height: 1.67,
    speed: 3.51,
    move: '现场封锁',
    tip: '警戒带亮起金边时起跳，或提前离开条纹区。',
    flavor: '推理社实习生，连脚印也要放大三遍。',
  },
} as const;

export function asFan(a: Actor, fan: Fan, hp: number = fans[fan].hp) {
  a.fan = fan;
  a.boss = false;
  if (fan === 'pup') a.bag = 32;
  a.breed = fan === 'bonbon' ? 4 : fan === 'bunny' ? 2 : 0;
  a.max = hp;
  a.hp = hp;
  return a;
}

// Separate draw stream: a route code keeps its loot, rival spawns and exits.
// Deal one of each per five eligible sentries. Prefer their natural habitats
// without forcing the same enemy onto a particular chest on every run.
export function distributeFans(g: Game) {
  const rng = random(mixSeeds(g.seed, 0x6f736869));
  const pool = g.actors.filter(
    (a) => a.role === 'imp' && !a.wild && !a.boss && !a.guard && !a.machine && range(g.player, a) > (g.first ? 24 : 15),
  );
  // Reserve one treasure runner and one trapper on the surface, both
  // outside the first contact radius. Do not add actors to the encounter.
  for (const rare of ['pup', 'sleuth'] as const) {
    const safe = pool.filter((a) => range(g.player, a) > 27 && Math.abs(a.y) < 1.5);
    const east = safe.filter((a) => a.x > 83);
    const choices = rare === 'pup' && east.length ? east : safe;
    const a = choices[Math.floor(rng() * choices.length)];
    if (a) asFan(pool.splice(pool.indexOf(a), 1)[0], rare);
  }
  const count = Math.floor((pool.length + 1) / 5);
  const habitat = (a: Actor, fan: Fan) => {
    if (fan === 'shark') return a.z > 102 || (a.x > 154 && a.z > 42);
    if (fan === 'bonbon') return a.y > 1 || a.z < -84;
    if (fan === 'bunny') return a.x > 52 || a.z < -42;
    return Math.abs(a.x) < 80 && Math.abs(a.z) < 80;
  };
  for (let i = 0; i < count; ++i) {
    for (const fan of common) {
      let best = -Infinity;
      let chosen = 0;
      for (let k = 0; k < pool.length; ++k) {
        const a = pool[k];
        const score =
          rng() + (habitat(a, fan) ? 0.45 : 0) - (g.actors.some((b) => b.fan === fan && range(a, b) < 32) ? 0.95 : 0);
        if (score > best) {
          chosen = k;
          best = score;
        }
      }
      asFan(pool.splice(chosen, 1)[0], fan);
    }
  }
  // Leave a few original guards in the tunnels.
  const underground: (Fan | null)[] = ['bunny', 'jelly', 'sleuth', null, 'bonbon', 'bunny', null, 'sleuth'];
  const offset = Math.floor(rng() * underground.length);
  g.actors
    .filter((a) => a.guard === 5)
    .forEach((a, i) => {
      const fan = underground[(i + offset) % underground.length];
      if (fan) asFan(a, fan);
    });
}

// The same cue drives the training prompt and the gold rim on the street.
// A jump on the first frame of the barrier would end before the hit.
export const fanJumpLead = 0.48;

export function fanStrike(g: Game, a: Actor) {
  if (a.tech === 'cordon') {
    layTape(g, a);
    return true;
  }
  if (a.tech === 'pudding') {
    const delay = 0.55;
    g.bursts.push({
      ...point(a.x, a.z, a.y),
      delay,
      remaining: delay,
      owner: a.id,
      radius: 3.16,
      field: { style: 'lime', damage: 16, inner: 0, low: true },
    });
    return true;
  }
  if (a.tech !== 'lob') return false;
  // Only take a snapshot on release. The player can walk clear of the
  // landing circle. A target breaking line of sight cancels the throw.
  const b = g.actors[a.target];
  if (!b || b.act === 'out' || b.act === 'down' || range(a, b) > 11.5 || !visible(a, b)) return true;
  const end = point(b.x, b.z, floor(b.x, b.z, b.y));
  if (!clear(end, 0.18) || !visible(a, end) || Math.abs(end.y - a.y) > 1.9) return true;
  const delay = 0.79;
  g.bursts.push({
    ...end,
    delay,
    remaining: delay,
    owner: a.id,
    radius: 1.68,
    field: {
      style: 'carrot',
      damage: 15,
      inner: 0,
      low: false,
      from: point(a.x - Math.cos(a.yaw) * 0.31, a.z - Math.sin(a.yaw) * 0.31, a.y),
    },
  });
  return true;
}

export function jellyLeap(beat: number) {
  const t = Math.max(0, Math.min(1, (beat - 0.32) / 0.68));
  return Math.sin(Math.PI * t * t * (3 - 2 * t));
}

export function fanLabel(a: Actor) {
  const rest = fans[a.fan!].height + 0.3;
  if (a.act !== 'heavy' || a.tech !== 'pudding') return rest;
  return rest + jellyLeap(a.elapsed / moves.pudding.wind) * 0.91;
}

// One short-lived strip of detective's warning tape. Crop at corners, ledges
// and stairs before sharing the exact rectangle with the renderer.
function layTape(g: Game, a: Actor) {
  const target = g.actors[a.target];
  if (!target || target.act === 'out' || target.act === 'down' || range(a, target) > 9.5 || !visible(a, target)) return;
  const origin = point(target.x, target.z, floor(target.x, target.z, target.y));
  if (!visible(a, origin) || Math.abs(origin.y - a.y) > 1.45 || !clear(origin, 0.13)) return;
  const dx = Math.cos(a.yaw);
  const dz = Math.sin(a.yaw);
  const end = (s: number) => {
    let r = 0;
    for (let k = 1; k <= 17; k++) {
      const t = s * k * 0.21;
      const q = point(origin.x + dx * t, origin.z + dz * t, origin.y);
      if (!clear(q, 0.17, 0.65) || Math.abs(floor(q.x, q.z, q.y) - origin.y) > 0.37 || !visible(origin, q)) break;
      r = t;
    }
    return r;
  };
  const l = end(-1);
  const r = end(1);
  if (r - l < 0.84) return;
  const mid = (r + l) / 2;
  const delay = 0.71;
  g.bursts.push({
    ...point(origin.x + dx * mid, origin.z + dz * mid, origin.y),
    owner: a.id,
    radius: (r - l) / 2,
    delay,
    remaining: delay,
    field: { style: 'tape', tape: { dx, dz, width: 0.84 }, damage: 11, inner: 0, low: true },
  });
}
