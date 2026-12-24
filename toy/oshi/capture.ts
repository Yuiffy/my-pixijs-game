import type { Game } from './game';
import { Actor, names, Role } from './entity';
import { angle, clear, delta, floor, point, range, visible, zone } from './world';

export type Recovery = {
  id: number;
  role: Role;
  place: string;
  at: number;
  award: string;
  story: string;
  first: boolean;
};

function account(g: Game, target: Actor) {
  const name = names[target.role];
  const guard = g.actors[target.carrier];
  const rescuer = g.actors[target.liberator];
  const foe = g.actors[target.downBy];
  if (guard && rescuer) {
    const hero = rescuer === g.player ? '你' : g.name(rescuer);
    return {
      award: rescuer === g.player ? '半路截胡' : '乱中取胜',
      story: `${hero}击倒了${g.name(guard)}，${name}从背包里掉了出来。`,
    };
  }
  if (foe === g.player) return { award: '亲手拿下', story: `你亲手击倒了${name}，一路护送到撤离点。` };
  if (foe?.boss) return { award: '魔王助攻', story: `夜巡魔王击倒了${name}，你趁乱把人带走了。` };
  if (foe) return { award: '渔翁得利', story: `${g.name(foe)}击倒了${name}，你抢先一步把人带走了。` };
  return { award: '满载而归', story: `你带着${name}赶上了五星街的末班车。` };
}

// Return the real actor, preserving her combat record and preventing repeat loot.
// Last aboard leaves first, so the front passenger always frees the player's arms.
export function putDown(g: Game, swap?: Actor) {
  const record = g.secondRecovery ?? g.recovery;
  if (!record) return;
  const a = g.actors[record.id];
  if (swap) Object.assign(a, point(swap.x, swap.z, swap.y));
  else dropBeside(g, g.player, a);
  a.vy = 0;
  a.deal = 0;
  a.escaping = 0;
  a.repath = 0;
  a.path.length = 0;
  a.goal = null;
  a.down = swap ? 14 : 24;
  g.act(a, 'down', a.down);
  if (g.secondRecovery) g.secondRecovery = null;
  else {
    g.recovery = null;
    g.captive = null;
  }
  g.chosenId = a.id;
  return a;
}
export function carry(g: Game, target: Actor, swap: boolean) {
  const previous = swap ? putDown(g, target) : null;
  const record = {
    id: target.id,
    role: target.role,
    place: zone(target),
    at: g.time,
    ...account(g, target),
    first: !g.save.owned.includes(target.role),
  };
  if (g.captive) g.secondRecovery = record;
  else {
    g.recovery = record;
    g.captive = target.role;
  }
  target.spent = true;
  target.act = 'out';
  return previous;
}

// Keep the cycling order stable while the camera moves. Only the initial
// selection follows the contract, then distance and the centre of the view.
export function downed(g: Game) {
  const p = g.player;
  const list =
    g.practice || g.dream
      ? []
      : g.actors.filter(
          (a) => a.act === 'down' && a.id > 0 && a.role !== 'imp' && range(a, p) < 2.9 && visible(p, a),
        );
  const picked = list.find((a) => a.id === g.chosenId);
  const rank = (a: Actor) => range(a, p) + 0.32 * Math.abs(delta(g.yaw, angle(p, a)));
  let best = list.find((a) => a.role === g.hunt?.role);
  if (!best) for (const a of list) if (!best || rank(a) < rank(best)) best = a;
  return { list, down: picked || best };
}
export function selectDown(g: Game, deltaIndex: number) {
  const { list, down } = downed(g);
  if (list.length < 2 || !down) return false;
  g.chosenId = list[(list.indexOf(down) + deltaIndex + list.length) % list.length].id;
  return true;
}

export function nearbyChoice(g: Game) {
  if (g.player.riding || g.player.zipping || (g.player.act === 'riposte' && g.player.elapsed < 0.65)) return '';
  const { list, down } = downed(g);
  if (!down) return '';
  const carried = g.captive ? `现携 ${g.passengers.map((r) => names[r]).join('、')}\u3000→\u3000` : '';
  const choices = list
    .map((a) => {
      const symbol = a.role === g.hunt?.role ? '◎ ' : !g.save.owned.includes(a.role) ? '✦ ' : '';
      return `<span class="${a === down ? 'chosen' : ''}">${symbol}${names[a.role]} <time>${Math.ceil(
        a.down,
      )}s</time></span>`;
    })
    .join('');
  const cycle = list.length > 1 ? '<kbd>T</kbd> 切换\u3000' : '';
  return `<div>${carried}${choices}</div><div>${cycle}${
    g.canCarry ? '<kbd>E</kbd> 俘获' : '<kbd>B</kbd> 换俘'
  }\u3000<kbd>X</kbd> ${down.spent ? '放走' : '搜身放走'}</div>`;
}

// Drop a passenger beside the defeated carrier, never across a wall or over
// a ledge. When the player made the interception, prioritise reachable spots.
export function dropBeside(g: Game, carrier: Actor, freed: Actor) {
  const p = g.player;
  const heading = angle(carrier, p);
  let best = point(carrier.x, carrier.z, carrier.y);
  let bestCost = Infinity;
  for (const radius of [1.37, 0.94, 0.61]) {
    for (const turn of [1, -1, 0.65, -0.65, 1.4, -1.4, 0, 2]) {
      const alpha = heading + turn * Math.PI * 0.5;
      const q = point(carrier.x + Math.sin(alpha) * radius, carrier.z - Math.cos(alpha) * radius, carrier.y);
      q.y = floor(q.x, q.z, carrier.y);
      if (Math.abs(q.y - carrier.y) > 0.31 || !clear(q, 0.42) || !visible(carrier, q)) continue;
      const reach = range(q, p);
      const unsafe = reach >= 2.87 || !visible(p, q);
      const cost = Number(unsafe) * 8 + Math.max(0, 1 - reach) + Math.abs(1 - Math.abs(turn)) * 0.28 - radius;
      if (cost < bestCost) {
        best = q;
        bestCost = cost;
      }
    }
  }
  Object.assign(freed, best);
  freed.vy = 0;
}
