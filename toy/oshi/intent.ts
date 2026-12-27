import { npcLoot } from './finds';
import { fans } from './fans';
import { wildlife, inHabitat, foretell, patrolPoint } from './wildlife';
import { isBasement } from './river-ground';
import { finaleThink } from './finale';
import { guestField, profile } from './crew';
import type { Actor, Game, Loot, Role } from './game';
import { point, Point, angle, delta, range, visible, eye, trace, zone } from './world';
import { attackRange, initiate, moves } from './combat';
import { padDistance } from './district';
import { quickExit, route, shortcut, steer } from './nav';

export const agendas: Record<Role, string> = {
  cookie: '自由行动',
  sui: '追声猎手',
  nana: '重装清场',
  shiori: '撑伞防反',
  mizuki: '药品搜集',
  otter: '偷运矿石',
  mofu: '守箱反击',
  nagisa: '绕侧追踪',
  imp: '区域巡逻',
  ...guestField((guest) => guest.agenda),
};
export type Intel = { life: number; text: string };
export function signal(g: Game, text: string) {
  if (g.intel[0]?.text === text) return;
  g.intel.unshift({ text, life: 5.4 });
  g.intel.length = Math.min(g.intel.length, 4);
}
export function noise(g: Game, p: Point, r: number, source = -1) {
  for (const a of g.actors) {
    if (
      !a.id ||
      a.ally ||
      a.wave ||
      a.id === source ||
      a.act === 'down' ||
      a.act === 'out' ||
      a.cargo >= 0 ||
      a.alert > 0 ||
      a.escaping > 0
    ) continue;
    const d = range(a, p);
    if (!inHabitat(a, p)) continue;
    const reach =
      r *
      (g.weather === 1 ? 0.62 : 1) *
      (a.role === 'sui' || profile(a.role)?.tendency === '突进' ? 1.5 : a.role === 'imp' ? 0.67 : 1);
    if (d > reach || (!visible(a, p) && d > reach * 0.5)) continue;
    a.investigate = point(p.x, p.z, p.y);
    a.heard = clampSeconds(d);
    a.repath = 0;
  }
}
const clampSeconds = (d: number) => Math.min(10, 2.2 + d * 0.37);
function nearExit(g: Game, a: Actor) {
  if (g.practice) return { ...a.home, name: '陪练起点' };
  // Commit to one path while extracting. On the bookstore balcony the closest
  // door by air can alternate every few steps, pulling the actor off both stairs.
  return g.doors.find((d) => d === a.goal) || quickExit(a, g.doors);
}
function looseLoot(g: Game, a: Actor) {
  const ai = profile(a.role)?.tendency;
  const wanted =
    a.role === 'shiori' || ai === '防反'
      ? 2
      : a.role === 'mizuki' || ai === '搜救'
        ? 1
        : a.role === 'otter' || ai === '寻宝'
          ? 0
          : 3;
  const score = (l: Loot) => range(a, l) * (l.kind === wanted ? 0.52 : 1) + Math.abs(l.y - a.y) * 2.2;
  const items = g.loot
    .filter((l) => !l.taken && npcLoot(a, l) && isBasement(a) === isBasement(l))
    .sort((x, y) => score(x) - score(y));
  return items[Math.floor(g.rng() * Math.min(3, items.length))] || nearExit(g, a);
}
function living(a: Actor) {
  return a.act !== 'out' && a.act !== 'down';
}
function changeGoal(a: Actor, p: Point) {
  if (!a.goal || range(a.goal, p) > 2.25) a.repath = 0;
  a.goal = p;
}
function findFoe(g: Game, a: Actor, guard: boolean) {
  // Only the pup needs a threat direction while fleeing. Rivals head for an exit.
  if (a.escaping > 0 && a.fan !== 'pup') return;
  const r = (a.wild ? wildlife[a.wild].range : a.elite ? 22 : a.boss ? 21 : guard ? 10 : 16) * (g.weather === 2 ? 0.72 : 1);
  let best = Infinity;
  let foe: Actor | undefined;
  for (const b of g.actors) {
    if (a === b || !living(b) || (guard && b.role === 'imp')) continue;
    const d = range(a, b);
    if (d > r || !inHabitat(a, b)) continue;
    if (
      d > 7 &&
      a.target !== b.id &&
      g.time > 2 &&
      Math.abs(delta(a.yaw, angle(a, b))) > 2.22 &&
      b.pace < 6 &&
      // A remembered sighting grants no extra hearing behind the pursuer.
      (a.heard <= 0 || a.investigate === a.lastSeen)
    ) continue;
    if (a.cargo >= 0 && d > 5 && b.id !== a.target) continue;
    // The turn of a basement stair exposes the sentinel across the void.
    // On the way out, don't turn back for that same distant guard on every
    // pass. Nearby fights, existing attackers and player ambushes still count.
    if (
      !guard && b.role === 'imp' && b.id !== a.target && d > 7 &&
      Math.abs(a.y - b.y) > 1.9 && a.goal && g.doors.some((door) => door === a.goal)
    ) continue;
    const score =
      d *
      (a.elite && b === g.player ? 0.48 : 1) *
      (a.target === b.id ? 0.75 : 1) *
      ((a.role === 'otter' || profile(a.role)?.tendency === '寻宝') && b.bag > 20 ? 0.67 : 1);
    if (score >= best || !visible(a, b)) continue;
    best = score;
    foe = b;
  }
  return foe;
}
// Stairs can briefly take the pursuer out of sight of a nearby balcony.
// Investigate the last sighting once, without tracking a player who left it.
const searchAfter = new WeakMap<Actor, number>();
function observe(g: Game, a: Actor) {
  if (a.deal > 0 && range(a, nearExit(g, a)) < 2.35) {
    a.target = -1;
    changeGoal(a, nearExit(g, a));
    return;
  }
  const guard = a.role === 'imp';
  const foe = findFoe(g, a, guard);
  if (a.escaping > 0) {
    a.target = -1;
    if (a.fan === 'pup') {
      // A short route along the ground, never an escape across an exit,
      // a wall or the northbound traffic. Stop at the end of the run.
      if (a.retreat) {
        changeGoal(a, a.retreat);
        return;
      }
      const turn = angle(foe ?? g.player, a);
      for (const length of [g.practice ? 3.6 : 8.4, 3.1]) {
        for (const offset of [0.59, -0.59, 1.35, -1.35, 2.05, -2.05]) {
          const yaw = turn + offset;
          const q = point(a.x + Math.sin(yaw) * length, a.z - Math.cos(yaw) * length, a.y);
          if (q.z < -119 || range(q, a.home) > (g.practice ? 6.4 : 16) || !shortcut(a, q) || !shortcut(q, a)) continue;
          a.retreat = q;
          changeGoal(a, q);
          return;
        }
      }
      a.escaping = 0;
    } else {
      changeGoal(a, nearExit(g, a));
      return;
    }
  }
  if (foe) {
    a.target = foe.id;
    a.alert = 3;
    a.heard = 0;
    a.lastSeen = point(foe.x, foe.z, foe.y);
    changeGoal(a, a.lastSeen);
    return;
  }
  if (a.alert > 0 && g.actors[a.target] && living(g.actors[a.target]) && inHabitat(a, a.lastSeen)) {
    // A hit updates lastSeen immediately, even if the old goal was a crate.
    if (range(a, a.lastSeen) >= 0.59) {
      changeGoal(a, a.lastSeen);
      return;
    }
    a.alert = 0;
  }
  if (
    a.target === 0 &&
    !guard &&
    a.cargo < 0 &&
    g.parcel.carrier !== a.id &&
    a.bag <= 95 &&
    a.hp >= a.max * 0.26 &&
    g.time < a.depart &&
    a.heard <= 0 &&
    a.path.length > 0 &&
    a.path.length <= 38 &&
    Math.abs(a.y - a.lastSeen.y) > 1.9 &&
    g.time >= (searchAfter.get(a) ?? 0)
  ) {
    a.investigate = a.lastSeen;
    a.heard = 10;
    searchAfter.set(a, g.time + 24);
  }
  a.target = -1;
  if (a.cargo >= 0 || g.parcel.carrier === a.id) {
    changeGoal(a, nearExit(g, a));
    return;
  }
  if (!guard) {
    const down = g.actors.find((o) => o.act === 'down' && o.down < 22.5 && range(o, a) < 10 && visible(a, o));
    if (down) {
      changeGoal(a, point(down.x, down.z, down.y));
      return;
    }
    if (a.hp < a.max * 0.44 && a.med > 0 && a.act === 'idle') {
      g.act(a, 'heal', 1.52);
      return;
    }
  }
  if (g.parcel.escorts.includes(a.id) && (g.parcel.stage === 'flight' || g.parcel.stage === 'landed')) {
    changeGoal(a, g.parcel.drop);
    return;
  }
  if (a.elite && g.time > a.depart) {
    changeGoal(a, nearExit(g, a));
    return;
  }
  if (a.heard > 0 && a.investigate && inHabitat(a, a.investigate) && range(a, a.investigate) > 0.8) {
    changeGoal(a, a.investigate);
    return;
  }
  a.heard = 0;
  if (guard) {
    if (a.wild) {
      changeGoal(a, patrolPoint(a, g.time));
    } else {
      if (range(a, a.home) < 1 && a.id !== 1 && a.guard === 0) a.yaw += 0.36;
      changeGoal(a, a.home);
    }
  } else if (g.time > a.depart || a.bag > 95 || a.hp < a.max * 0.26) changeGoal(a, nearExit(g, a));
  else if (a.hunt && g.time < 18 && range(a, a.hunt) > 1.2) changeGoal(a, a.hunt);
  else if (!a.goal || !('kind' in a.goal) || !('taken' in a.goal) || a.goal.taken || !npcLoot(a, a.goal as Loot)) {
    a.hunt = null;
    changeGoal(a, looseLoot(g, a));
  }
}
function collect(g: Game, a: Actor) {
  if (a.cargo === -1) {
    const down = g.actors.find((o) => o.act === 'down' && o.down < 22.4 && range(o, a) < 1.8 && visible(a, o));
    if (down) {
      a.cargo = down.id;
      down.act = 'out';
      a.escaping = 3.1;
      a.alert = 0;
      signal(g, `${g.name(a)} 带走了 ${g.name(down)} · ${zone(a)}`);
      a.goal = nearExit(g, a);
      a.repath = 0;
      return;
    }
  }
  const item = g.loot.find((l) => !l.taken && npcLoot(a, l) && range(a, l) < 1.41 && visible(a, l));
  if (item) g.take(a, item);
}
function extract(g: Game, a: Actor, dt: number) {
  a.deal += dt;
  if (a.deal === dt) signal(g, `${g.name(a)} 正在 ${nearExit(g, a).name} 撤离`);
  if (a.deal > 5.5) {
    a.act = 'out';
    signal(g, `${g.name(a) + (a.cargo >= 0 ? ` 携 ${g.name(g.actors[a.cargo])}` : '')} 已撤离`);
  }
}
export function think(g: Game, a: Actor, dt: number) {
  if (a.wave || a.ally) {
    finaleThink(g, a, dt);
    return;
  }
  const p = g.player;
  const guard = a.role === 'imp';
  a.brain -= dt;
  a.repath -= dt;
  a.heard -= dt;
  if (a.brain <= 0) {
    a.brain = a.guard === 5 ? 0.307 : 0.23 + g.rng() * 0.12;
    observe(g, a);
  }
  const f = g.actors[a.target];
  if (!a.goal || a.act !== 'idle') return;
  if ((a.guard === 3 || a.guard === 4) && a.depart < g.time && range(p, a) > 35) {
    a.act = 'out';
    return;
  }
  if (!guard && !f) {
    if (g.doors.includes(a.goal as (typeof g.doors)[number]) && padDistance(a, a.goal) < 2.2) {
      extract(g, a, dt);
      return;
    }
    if (a.deal > 0) a.deal = 0;
    if (a.brain > 0.22) collect(g, a);
  } else a.deal = 0;
  // Picking up a rival switches the destination to an exit before this step.
  const { goal } = a;
  const engaged = f && living(f) && visible(a, f);
  const distance = engaged ? range(a, f) : range(a, goal);
  // A lunge can slide back behind a narrow trunk after first glimpsing a target.
  // Keep steering until the wind-up has room. Sight and damage use the original ray.
  if (
    engaged &&
    a.escaping <= 0 &&
    distance < attackRange(a) &&
    Math.abs(f.y - a.y) < 1.9 &&
    trace(eye(a), eye(f), 0.18) >= 1
  ) {
    a.yaw = angle(a, f);
    if (a.cooldown <= 0) {
      const count =
        f === p
          ? g.actors.filter(
              (o) => o.target === 0 && o !== a && (o.act === 'light' || o.act === 'heavy') && !o.landed,
            ).length
          : 0;
      if (count < 2) {
        g.fx(a, 'warning');
        initiate(a, distance);
        if (a.wild) foretell(g, a, f);
        if (moves[a.tech].red) g.fx(a, 'warning', '避开', '#ff8150');
      }
    } else if (a.fan === 'bunny' && distance < 4 && a.cooldown > 0.37) {
      const facing = a.yaw;
      g.travel(a, facing + (a.id % 2 ? 2.45 : -2.45), 2.35, dt);
      a.yaw = facing;
    } else if (
      (a.wild === 'manqu' || a.wild === 'sui' || a.role === 'nagisa' || a.role === 'shiori' || profile(a.role)?.tendency === '侧击') &&
      distance > 1.5
    ) {
      const facing = a.yaw;
      g.travel(a, facing + (Math.PI / 2) * (a.id % 2 ? 1 : -1), 2.3, dt);
      a.yaw = facing;
    }
    return;
  }
  if (range(a, goal) < 0.59) return;
  if (a.wild && !engaged && a.target < 0 && a.heard <= 0 && range(a, goal) <= 7.15 && shortcut(a, goal)) {
    a.yaw = angle(a, goal);
    g.travel(a, a.yaw, a.wild === 'manqu' ? 2.16 : a.wild === 'sui' ? 1.52 : 1.28, dt);
    return;
  }
  // The solid supply case pushes bodies out to 1.21 m until pickup opens.
  if (!engaged && g.parcel.stage === 'landed' && range(goal, g.parcel.drop) < 0.6 && range(a, goal) < 1.5) return;
  if (a.repath <= 0) {
    a.path = route(a, goal);
    a.repath = a.guard === 5 ? 0.74 : 0.59 + g.rng() * 0.3;
  }
  // A waist-high planter can obstruct travel even with a clear attack line.
  const next = engaged && distance < 4 && shortcut(a, f) ? f : steer(a, goal, a.path);
  a.yaw = angle(a, next);
  const speed =
    a.elite && a.escaping <= 0 && a.cargo < 0
      ? engaged
        ? 5.42
        : 4.08
      : a.escaping > 0
        ? 6.2
        : a.cargo >= 0
          ? 3.87
          : engaged
            ? a.boss
              ? 4.4
              : guard
                ? 3.35
                : 4.65
            : a.guard === 3 || a.guard === 4
              ? 3.86
              : guard
                ? 2
                : g.parcel.escorts.includes(a.id) && g.parcel.stage === 'flight'
                  ? 4.72
                  : a.hunt && g.time < 18
                    ? 3.55
                    : 2.76;
  g.travel(a, a.yaw, a.fan && engaged ? fans[a.fan].speed : a.wild && engaged ? wildlife[a.wild].speed : speed, dt);
}
