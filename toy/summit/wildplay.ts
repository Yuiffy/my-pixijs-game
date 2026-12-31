import { OPEN, closestSite, fires, sites, stopTitles } from './atlas';
import { chases, fruitPhase, gustRadius, gustSeconds, hopSeconds } from './wayside';
import { aboard, returnTime } from './leafride';
import { foodCargo, stations } from './supper';
import { pollSupper, supperHint, supperUse, withinSupper } from './supperPlay';
import { distance, ground, region, type Point } from './island';
import { drinks, dropAt, full, held, itemNames, preferences, type Held, type Item } from './things';
import { dropSpot } from './drift';
import { highSpring, riverAt, spouts } from './brook';
import { weighLeaves } from './leaves';
import {
  addBit,
  hereBit,
  flipBit,
  centers,
  devices,
  mechanics,
  hub,
  campReady,
  wild,
  isSolved,
  type Find,
  type Voyage,
  type Puzzle,
} from './routebook';
import { clearings, lengths, origin, nearbySite, siteMeters } from './range';
import type { Trip, Hiker, Notice } from './walk';

export interface WildTarget extends Point {
  kind: 'wild';
  index: number;
  label: string;
  icon: string;
  offered?: Item;
}
const fail = (text: string): Notice => ({ kind: 'fail', text });
const say = (p: Hiker | undefined, kind: Notice['kind'], text: string, i = 0): Notice => ({
  kind,
  who: p?.id,
  name: p?.name,
  text,
  i,
});
export const wantsOf = (t: Trip, i: number) => preferences(t.seed + 41 * i + (t.trek?.day ?? 0) * 13);
// The server polls every clearing for the whole room. Reject distant
// hikers before sampling terrain even when the entire party is gliding.
function within(a: Point, b: Point, r: number) {
  const dz = a.z - b.z;
  return Math.abs(dz) < r && (a.x - b.x) ** 2 + dz * dz < r * r;
}
export const isWeighted = (t: Trip, players: Hiker[], o: Point) => players.some((p) => p.here && !p.body.air && !p.body.ride && within(o, p.body, 2.49)) ||
  t.drops.some((g) => g.born + g.duration <= t.elapsed && within(o, dropSpot(t, g), 2.49));
const destinations = [...fires, ...sites];
export function markVisit(t: Trip, p: Hiker) {
  const w = t.trek!;
  if (p.body.air || p.body.ride) return;
  if (w.day === OPEN) {
    // Warp landings sit south of each puzzle, sometimes near a different
    // path. A distant pass along that path shouldn't unlock the puzzle.
    for (let i = 1; i <= destinations.length; i++) {
      if (hereBit(w.found, i)) continue;
      const center = destinations[i - 1];
      const landing = centers[OPEN][i];
      if (Math.abs(center.x - p.body.x) > 30) continue;
      if (distance(center, p.body) > (i > fires.length ? 30 : 28) && distance(landing, p.body) > 5) continue;
      w.found = addBit(w.found, i);
      return say(p, 'camp', stopTitles[i], i);
    }
    return;
  }
  const d = p.body.z - origin(w.day);
  for (const [i, q] of centers[w.day].entries()) {
    if (hereBit(w.found, i)) continue;
    if (Math.abs(q.z - p.body.z) < 18 || (i % 2 === 1 && i < 7 && Math.abs(siteMeters[w.day][(i - 1) / 2] - d) < 84)) {
      w.found = addBit(w.found, i);
      return say(p, 'camp', region(q.z), i);
    }
  }
  return undefined;
}
export const inNest = (t: Trip, w: Voyage, q: Find) => {
  const task = w.tasks[q.area];
  if (q.device === 'nest') return task.state[q.slot] === q.slot;
  if (q.device === 'picnic') return task.state[q.slot] === wantsOf(t, q.area)[q.slot];
  return false;
};
export const readyAt = (w: Voyage, q: Find) => w.stock[q.id] ?? -100;
function label(t: Trip, p: Hiker, w: Voyage, q: Find, pressed: boolean) {
  const { area, device, slot } = q;
  const task = w.tasks[area];
  const h = p.hand;
  if (device === 'chart') return h?.item === 'map' || readyAt(w, q) > t.elapsed - (pressed ? 0 : 0.15) ? undefined : ['map', '拿一张纸地图'];
  if (device === 'supper') return withinSupper(t, q, p.body, pressed) ? supperHint(t, h, q, pressed) : undefined;
  if (device === 'leaf') return aboard(t.elapsed - w.sailAt) ? ['leaf', '搭上风叶舟'] : undefined;
  if (device === 'camp') {
    if (w.day === 7) {
      if (slot !== 5) return ['tent', '歇脚'];
      if (t.lit) return ['whale', '搭上独角鲸'];
      if (campReady(w)) return ['flag', '点灯'];
    }
    if (h?.item === 'snout' && !w.docked) return ['snout', '把猪鼻哨放进石窝'];
    return ['tent', campReady(w) ? '围坐休息' : '看看营地'];
  }
  if (device === 'stock') {
    if (readyAt(w, q) > t.elapsed - (pressed ? 0 : 0.15)) return;
    if (area >= 0 && isSolved(w, area)) return;
    if (q.item === 'egg' && task.state[slot] === slot) return;
    if (q.item === 'cone' && hereBit(task.bits, slot)) return;
    return ['use', `捡起${itemNames[q.item!]}`];
  }
  if (isSolved(w, area)) {
    // A lost whistle can be recalled to its own cradle. This never clones
    // another player's whistle, or pulls it out of their hands.
    if (
      !h &&
      !w.docked &&
      (device === 'reclaim' || device === 'home') &&
      t.drops.some((g) => g.item === 'snout' && g.n === area + 7 && distance(dropSpot(t, g), q) > 4)
    ) return ['snout', '唤回掉在路上的哨子'];
    return;
  }
  if (device === 'herd' && !hereBit(task.bits, slot) && !task.people[slot]) return ['team', '招呼雏鸟'];
  if (device === 'sun' && task.state[slot] !== 0) return ['swap', '转动晶石'];
  if (device === 'flow') return ['swap', '踩动水闸石'];
  if (device === 'fire' && h?.item === 'ember') return ['flare', '点亮灯笼草'];
  if (device === 'nest' || device === 'picnic') {
    const egg = device === 'nest';
    const accepts = egg ? h?.item === 'egg' : h && drinks.includes(h.item);
    if (inNest(t, w, q)) return;
    if (accepts) return [egg ? 'use' : 'tea', task.state[slot] !== -1 ? '换回来' : egg ? '轻轻放回巢' : '放在树桩上'];
    if (!h && task.state[slot] !== -1) return ['use', '拿回来'];
  }
  return undefined;
}
export function wildNear(t: Trip, p: Hiker, pressing = false): WildTarget | undefined {
  const w = t.trek!;
  const b = p.body;
  if (b.ride || b.y - ground(b.x, b.z) > 3.42) return;
  let best: WildTarget | undefined;
  let occupied: WildTarget | undefined;
  let d = 8;
  for (const q of devices[w.day]) {
    if (Math.abs(q.z - b.z) > 8) continue;
    const r = distance(q, b);
    const reach = q.device === 'leaf' ? 7.49 : q.device === 'stock' || q.device === 'chart' ? 2.85 : q.device === 'camp' ? 4.81 : 3.78;
    if (r > d || r > reach) continue;
    const hint = label(t, p, w, q, pressing);
    if (!hint) continue;
    const [icon, text] = hint;
    const target: WildTarget = { kind: 'wild', index: q.id, label: text, icon, x: q.x, z: q.z };
    // A full wing can still point at a find. Never let it displace a nest,
    // passenger seat or other interaction that can be used with an item.
    if (p.hand && (q.device === 'stock' || q.device === 'chart' || (q.device === 'supper' && q.item))) {
      if (!pressing && (!occupied || distance(occupied, b) > r)) occupied = { ...target, offered: q.item };
      continue;
    }
    best = target;
    d = r;
  }
  return best ?? occupied;
}
export const choirHold = 1.32;
export const glowSeconds = 60;
export const allLit = (task: Puzzle, end: number) => task.times.every((start) => end - start < glowSeconds);
export function completed(t: Trip, w: Voyage, i: number) {
  const a = w.tasks[i];
  switch (clearings[w.day][i].kind) {
    case 'nest':
      return a.state[0] === 0 && a.state[1] === 1;
    case 'picnic':
      return wantsOf(t, i).every((n, j) => a.state[j] === n);
    case 'sun':
      return a.state.every((n) => n === 0);
    case 'choir':
      return a.since >= 0 && t.elapsed - a.since >= choirHold;
    case 'flow':
      return a.bits === 15;
    case 'fire':
      return allLit(a, t.elapsed);
    default:
      return a.bits === 7;
  }
}
function award(t: Trip, w: Voyage, i: number, p?: Hiker): Notice {
  if (isSolved(w, i)) return fail('这里已经亮了');
  w.tasks[i].win = t.elapsed;
  w.marks = addBit(w.marks, i);
  w.found = addBit(w.found, w.day === 7 ? i + 7 : i * 2 + 1);
  const q = hub(w.day, i);
  if (!w.docked) dropAt(t, held('snout', 7 + i, t.elapsed), q, q, ground(q.x, q.z) + 1.09, 1.14);
  if (w.day === OPEN && t.drops.length < 48) {
    // Leave the whistle within reach. The first leaf shows how to send a
    // snack to someone downstream without a second inventory slot.
    const spring = spouts.find((v) => v.source === i);
    if (spring) {
      const snack = i === highSpring ? held('tea', ++t.cups, t.elapsed) : held('tarts', 8, t.elapsed);
      const lip = riverAt(spring.s + 4.4, -2.3);
      const from = ground(spring.x, spring.z) + 1.47;
      dropAt(t, snack, lip, spring, from, 2.14).raft = true;
    }
  }
  return say(p, 'prize', campReady(w) ? '山口的风灯亮了！' : w.docked ? '花开了！' : '花开了，听见猪鼻哨了吗？', 7 + i);
}
const cupAt = (t: Trip, egg: boolean, n: number): Held => held(egg ? 'egg' : drinks[n], egg ? n : 1, t.elapsed);
// Keep landing and switch bounce on the authority. Two friends can stomp
// different stones together. Landing together on one stone moves it once.
const overSluice = new WeakMap<Hiker, Find>();
const lastPress = new WeakMap<Puzzle, number[]>();
function trySluice(t: Trip, a: Puzzle, slot: number) {
  const times = lastPress.get(a) ?? [-1, -1, -1, -1];
  if (t.elapsed - times[slot] < 0.31) return false;
  times[slot] = t.elapsed;
  lastPress.set(a, times);
  a.state[0] = slot;
  return true;
}
export function wildUse(t: Trip, p: Hiker, index: number): Notice {
  const w = t.trek!;
  const q = devices[w.day][index];
  const { area, device, slot, item } = q;
  if (!label(t, p, w, q, true)) return fail('再靠近一点');
  const h = p.hand;
  if (device === 'chart') {
    if (h) return fail(full);
    p.hand = held('map', slot, t.elapsed);
    w.stock[q.id] = t.elapsed + 24;
    return say(p, 'take', itemNames.map);
  }
  if (device === 'supper') return supperUse(t, p, q);
  if (device === 'leaf') {
    if (t.elapsed - w.sailAt >= returnTime) w.sailAt = t.elapsed;
    Object.assign(p.body, { ride: 5, vehicle: 0, timer: 0, air: true, fly: false, vx: 0, vy: 0, vz: 0, run: 0 });
    p.mood = -1;
    return say(p, 'hoist', '风要来了，快上来！');
  }
  if (device === 'camp') {
    if (w.day === 7) {
      if (slot !== 5) return say(p, 'hint', '歇歇脚吧');
      if (t.lit) {
        Object.assign(p.body, { ride: 3, vehicle: 0, timer: 0, air: true, fly: false, vx: 0, vy: 0, vz: 0, run: 0 });
        p.mood = -1;
        return say(p, 'whale', '坐上了独角鲸', 0);
      }
      if (campReady(w)) {
        t.lit = true;
        t.finish = t.elapsed;
        return say(p, 'light', '鲸歌响起了');
      }
    }
    if (!w.docked && h?.item === 'snout') {
      p.hand = null;
      w.docked = true;
      w.found = addBit(w.found, w.day === 7 ? 6 : 7);
      return say(p, 'send', campReady(w) ? (w.day === 7 ? '请领队点灯' : '可以安营了') : '哨子留在火塘旁了', -1);
    }
    return say(p, 'hint', '围着火塘坐一会儿');
  }
  if (device === 'stock') {
    if (h || !item) return fail(full);
    const numbered = w.day === OPEN && (item === 'tea' || item === 'juice');
    p.hand = held(item, item === 'egg' ? slot : numbered ? ++t.cups : 1, t.elapsed);
    w.stock[q.id] =
      t.elapsed +
      ((
        { egg: 27, radio: 12, flare: 80, horn: 80, lens: 49, cloud: 26, cone: 1.3, stone: 4, ember: 1.1 } as Partial<
          Record<Item, number>
        >
      )[item] ?? 7);
    return say(p, 'take', itemNames[item]);
  }
  const a = w.tasks[area];
  if (isSolved(w, area)) {
    const ndx = t.drops.findIndex((g) => g.item === 'snout' && g.n === area + 7);
    if (ndx < 0 || p.hand) return fail('哨子不在这里');
    const g = t.drops.splice(ndx, 1)[0];
    p.hand = held(g.item, g.n, g.made);
    return say(p, 'take', '哨子回到手里了');
  }
  switch (device) {
    case 'nest':
    case 'picnic': {
      const egg = device === 'nest';
      const put = h ? (egg ? h.n : drinks.indexOf(h.item)) : -1;
      const last = a.state[slot];
      a.state[slot] = put;
      p.hand = last < 0 ? null : cupAt(t, egg, last);
      if (put < 0) return say(p, 'take', '拿回来了');
      if (!inNest(t, w, q)) return say(p, 'pair', egg ? '花纹不一样' : '这位想喝别的');
      break;
    }
    case 'herd':
      if (a.people.includes(p.id)) return fail('先把身边这只带回巢');
      a.people[slot] = p.id;
      a.times[slot] = t.elapsed;
      return say(p, 'pair', '跟上来啦');
    case 'sun':
      a.state[slot] = (a.state[slot] + 1) % 6;
      break;
    case 'flow':
      if (w.day === OPEN ? !trySluice(t, a, slot) : t.elapsed - a.since < 0.19) return fail('水流正在变向');
      overSluice.delete(p);
      a.bits = flipBit(flipBit(a.bits, slot), (slot + 1) % 4);
      a.since = t.elapsed;
      break;
    case 'fire':
      if (h?.item !== 'ember') return fail('要一捧萤火');
      a.times[slot] = t.elapsed;
      break;
    default:
      return fail('换个角度试试');
  }
  if (completed(t, w, area)) return award(t, w, area, p);
  return say(p, device === 'fire' ? 'hoist' : 'brew', device === 'sun' ? '光转过去了' : '有动静！', slot);
}
export function coneTarget(t: Trip, from: Point, to: Point) {
  const w = t.trek;
  if (!wild(w)) return;
  const i = siteAt(w, from);
  if (clearings[w.day][i].kind !== 'pitch' || isSolved(w, i)) return;
  return mechanics[w.day][i].find(
    (q) => !hereBit(w.tasks[i].bits, q.slot) && distance(q, to) < 2.54 && distance(q, from) < 14.8,
  );
}
export function pitchCone(t: Trip, p: Hiker, to: Point) {
  const w = t.trek!;
  const q = coneTarget(t, p.body, to);
  if (!q) return;
  const { area, slot } = q;
  const a = w.tasks[area];
  a.bits = addBit(a.bits, slot);
  w.toss = { x: q.x, z: q.z, at: t.elapsed, from: { x: p.body.x, z: p.body.z }, y: p.body.y + 1.33 };
  if (completed(t, w, area)) return award(t, w, area, p);
  return say(p, 'brew', '接住了', slot);
}
// A relay, not a race: a second bird waiting by the next flower can make
// the catch. Never change anyone's hand; the reward falls onto the ground.
function pollOrchard(t: Trip, w: Voyage, players: Hiker[]) {
  for (const q of chases) {
    const last = w.orchard?.[q.id];
    const phase = fruitPhase(last, t.elapsed);
    if (phase === 3 || (phase && last && t.elapsed - last[1] < hopSeconds)) continue;
    const target = q.points[phase];
    // The first wingtip just brushes a bird walking straight out of spawn.
    const reach = !q.id && !phase ? 3.25 : 2.8;
    for (const p of players) {
      const b = p.body;
      if (!p.here || b.ride || !within(b, target, reach) || b.y - ground(b.x, b.z) > 3.4) continue;
      // Don't keep kicking off the same chase while resting on the first bud.
      if (!phase && b.run < 0.05 && !b.air) continue;
      w.orchard ??= {};
      // An update sends just the active relays, even on a long-lived save.
      for (const key of Object.keys(w.orchard)) {
        if (!fruitPhase(w.orchard[+key], t.elapsed)) delete w.orchard[+key];
      }
      w.orchard[q.id] = [phase === 0 ? 1 : phase === 1 ? 2 : 3, t.elapsed];
      if (phase !== 2) return say(p, 'brew', '扑棱！', phase);
      for (const { here, body } of players) {
        if (here && !body.ride && distance(body, target) <= gustRadius) {
          body.rush = Math.max(body.rush, t.elapsed + gustSeconds);
        }
      }
      if (!t.drops.some((g) => g.item === q.treat && distance(dropSpot(t, g), target) < 3)) {
        const n = q.treat === 'tea' || q.treat === 'juice' ? ++t.cups : 1;
        dropAt(t, held(q.treat, n, t.elapsed), target, target, ground(target.x, target.z) + 2, 0.82);
      }
      return say(p, 'brew', '追上了！', -1 - q.id);
    }
  }
  return undefined;
}
// No per-frame distances, role banners, bird paths or moving puzzle parts
// are sent over the socket.
function hopOnStone(t: Trip, w: Voyage, players: Hiker[]) {
  for (const p of players) {
    const b = p.body;
    const above = overSluice.get(p);
    if (!p.here || b.ride) {
      overSluice.delete(p);
      continue;
    }
    if (b.air) {
      let target: Find | undefined;
      for (const i of [7, 14]) {
        if (!within(sites[i], b, 17) || isSolved(w, i)) continue;
        target = mechanics[OPEN][i].find((q) => within(q, b, 2.45));
        break;
      }
      if (target) overSluice.set(p, target);
      else if (above) overSluice.delete(p);
    } else if (above) {
      overSluice.delete(p);
      if (isSolved(w, above.area) || !within(above, b, 2.37)) continue;
      const event = wildUse(t, p, above.id);
      if (event.kind !== 'fail') return event;
    }
  }
  return undefined;
}
export function pollWild(t: Trip, players: Hiker[]): Notice | undefined {
  const w = t.trek;
  if (!wild(w)) return;
  weighLeaves(t, players);
  for (const site of clearings[w.day]) {
    const { i, kind } = site;
    if (isSolved(w, i)) continue;
    const a = w.tasks[i];
    const items = mechanics[w.day][i];
    if (kind === 'choir') {
      let bits = 0;
      for (const o of items) if (isWeighted(t, players, o)) bits = addBit(bits, o.slot);
      if (bits !== a.bits) {
        a.since = bits === 7 ? t.elapsed : -1;
        a.bits = bits;
        return { kind: 'brew', text: '海螺在响' };
      }
      if (completed(t, w, i)) return award(t, w, i);
    }
    if (kind === 'flight') {
      for (const q of items) {
        if (hereBit(a.bits, q.slot)) continue;
        const flyer = players.find(
          ({ body: b, here }) => here && !b.ride && b.air && within(b, q, 4.98) && b.y - ground(b.x, b.z) > 3.27,
        );
        if (flyer) {
          a.bits = addBit(a.bits, q.slot);
          if (completed(t, w, i)) return award(t, w, i, flyer);
          return say(flyer, 'brew', '飞过了！', q.slot);
        }
      }
    }
    if (kind === 'herd') {
      for (const q of items) {
        const id = a.people[q.slot];
        if (!id) continue;
        const keeper = players.find((p) => p.id === id && p.here);
        if (!keeper || distance(q, keeper.body) > 148) {
          a.people[q.slot] = '';
          return { kind: 'pair', text: '雏鸟回到草丛里了' };
        }
        if (distance(hub(w.day, i), keeper.body) < 5.2 && !keeper.body.air) {
          a.people[q.slot] = '';
          a.bits = addBit(a.bits, q.slot);
          if (completed(t, w, i)) return award(t, w, i, keeper);
          return say(keeper, 'brew', '到家了！', q.slot);
        }
      }
    }
  }
  return w.day === OPEN ? hopOnStone(t, w, players) ?? pollSupper(t, players) ?? pollOrchard(t, w, players) : undefined;
}
export const siteAt = (w: Voyage, position: Point) => (w.day === 7 ? closestSite(position.x, position.z) : nearbySite(w.day, position.z - origin(w.day)));
export const walkedDay = (w: Voyage, pos: Point) => (w.day === 7
    ? w.tasks.filter((_, i) => isSolved(w, i)).length / 18
    : Math.min(1, Math.max(0, (pos.z - origin(w.day)) / lengths[w.day])));

/** A gentle drop into a nest or onto a stump and an explicit placement
 * use the same swap transaction. A badly aimed throw stays on the ground. */
export function onLanding(t: Trip, p: Hiker, h: Held, land: Point, power: number) {
  const w = t.trek;
  if (!wild(w)) return;
  if (h.item === 'cone') return power > 0 ? pitchCone(t, p, land) : undefined;
  if (power > 0 || p.body.air) return;
  if (foodCargo(h.item)) {
    const q = devices[w.day].find((o) => o.device === 'supper' &&
      ['dispatch', 'guest', 'cook'].includes(stations[o.slot].kind) &&
      distance(o, land) < 2.15 && withinSupper(t, o, p.body, true) && supperHint(t, h, o, true));
    if (!q) return;
    p.hand = h;
    return supperUse(t, p, q);
  }
  const q = devices[w.day].find(
    (o) => o.device === (h.item === 'egg' ? 'nest' : 'picnic') &&
      !isSolved(w, o.area) &&
      !inNest(t, w, o) &&
      distance(o, land) < 1.72,
  );
  if (!q) return;
  p.hand = h;
  return wildUse(t, p, q.id);
}
