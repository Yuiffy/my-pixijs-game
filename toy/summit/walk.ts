import { OPEN, peak } from './atlas';
import { skim } from './skim';
import { floats } from './drift';
import { leafBoost } from './leaves';
import {
  Point,
  camp,
  summit,
  shelters,
  shelterNames,
  launchers,
  cables,
  drums,
  cablePoint,
  bells,
  keepsakes,
  lifts,
  legal,
  obstaclesAt,
  inside,
  ground,
  distance,
  clamp,
  mix,
  delta,
  region,
  pt,
  bearing,
  smooth,
} from './island';

import { leafSeat } from './leafride';
import { beginning, centers, wild, springs, campReady } from './routebook';
import { onLanding, wildUse, wildNear, markVisit } from './wildplay';
import { foodCargo } from './supper';
import { pathAt, camps, onIce, dayAt, inRange, lengths } from './range';
import { seat } from './saddle';
import { leavePerch, perched } from './perch';
import { canKick, freshFruit, shoot } from './fruit';
import {
  drinks,
  chimeClock,
  chimeLimit,
  aimPoint,
  inCup,
  itemNames,
  dropAt,
  landing,
  Held,
  held,
  PropKind,
  picnicState,
  nearestProp,
  interact,
  release,
} from './things';

export const capacity = 32;
export const palette = ['#f45e32', '#18aa90', '#ffb726', '#5986e9', '#ef7794', '#9864cc', '#75b740', '#3e4557'];
export const names = ['蜜橘', '青柠', '小麦', '雨燕', '桃子', '紫苏', '嫩芽', '小炭'];
export const callSigns = [
  ...names,
  '奶盖',
  '小芋圆',
  '八只挞',
  '椰椰',
  '小蘑菇',
  '布丁',
  '海盐',
  '泡芙',
  '烧麦',
  '雪球',
  '小满',
  '山竹',
  '秋梨',
  '杏仁',
  '桃酥',
  '麻薯',
  '鲜橙',
  '乌龙',
  '奶冻',
  '蜜桃',
  '果粒',
  '莲藕',
  '白桃',
  '冰沙',
];
export const calls = [
  '这边走！',
  '等一下！',
  '我迷路了',
  '快来集合！',
  '来叠小鸟',
  '收到！',
  '把哨子给我',
  '我来接住',
  '我踩这边！',
  '一起敲钟',
  '我在桥对面',
  '看旗子！',
  '奶茶',
  '鲜橙',
  '椰奶',
  '来吃蛋挞',
  '先去驿站',
  '山顶见！',
];
// Plumage is independent of scarf colour. The light swatches start with
// four actual greys and end with four pale undertones. Tip values remain
// dark enough to preserve the silhouette in sun and in the snow.
export const feathers = ['#fffefa', '#e5e5e5', '#cccccc', '#aeaeae', '#ffe9c6', '#ffdde1', '#d3ecff', '#d4f5e1'];
export const featherNames = ['雪白', '银白', '珠灰', '烟灰', '奶油', '樱粉', '冰蓝', '薄荷'];
export const inktips = ['#363544', '#243f71', '#66358a', '#903c5d', '#814334', '#326457', '#126578', '#765b2f'];
export const inkNames = ['墨黑', '藏青', '葡萄', '莓红', '栗棕', '松绿', '孔雀蓝', '焦糖'];
export const emotes = ['挥挥手', '坐下', '转圈', '比心', '这边走', '等等我', '收到', '找到啦'];
export const outfits = ['团子鸟', '嫩芽鸟', '垂耳鸟', '星星鸟', '鲸尾鸟', '小圆人'];
export const walkerHat = 5;
export const prices = [0, 0, 3, 7, 12, 0];
export const step = 1 / 60;
export const reach = 4.2;
export const fmtTime = (seconds: number) => [Math.floor(seconds / 60), Math.floor(seconds % 60)].map((n) => String(n).padStart(2, '0')).join(':');

export interface Puff extends Point {
  id: string;
  born: number;
  color: number;
}
export function expedition(seed: number, long: boolean | 'open' = false) {
  return {
    seed,
    trek: long ? beginning(long === 'open' ? 7 : 0, seed) : null,
    ...picnicState(),
    fruit: freshFruit(),
    lit: false,
    finds: 0,
    camps: 1,
    elapsed: 0,
    finish: 0,
    chimes: [-100, -100, -100],
    chimeSeconds: chimeClock,
    festival: -100,
    puffs: [] as Puff[],
    flare: null as (Point & { end: number }) | null,
    horn: null as { end: number; text: string } | null,
    quiet: false,
    locked: false,
  };
}
export type Trip = ReturnType<typeof expedition>;
export function avatar(spawn = camp) {
  return {
    x: spawn.x,
    z: spawn.z,
    rush: 0,
    slide: 0,
    bound: false,
    extra: false,
    ride: 0,
    vehicle: -1,
    timer: 0,
    bank: 0,
    hops: 0,
    safeX: spawn.x,
    safeZ: spawn.z,
    rescue: 0,
    y: ground(spawn.x, spawn.z),
    vy: 0,
    vx: 0,
    vz: 0,
    facing: 0,
    fly: false,
    air: false,
    wind: 0,
    walk: 0,
    run: 0,
    travel: 0,
  };
}
export type Body = ReturnType<typeof avatar>;
export interface Hiker {
  id: string;
  name: string;
  color: number;
  hat: number;
  wing: number;
  down: number;
  body: Body;
  mood: number;
  until: number;
  tally: number;
  job: number;
  hand: Held | null;
  ate: number;
  biting: number;
  flavor: number;
  lastEat: number;
  lastOink: number;
  aim: number;
  here: boolean;
}
export const hiker = (name: string, color: number, hat: number, id = 'self', wing = 0, down = 0): Hiker => ({
  id,
  name,
  color,
  hat,
  wing,
  down,
  here: true,
  tally: 0,
  job: -1,
  hand: null,
  ate: 0,
  biting: -10,
  flavor: -1,
  lastEat: -20,
  lastOink: -20,
  aim: 0,
  mood: -1,
  until: 0,
  body: avatar(),
});
export const count = (bits: number) => {
  let k = 0;
  for (let n = bits; n > 0; n = Math.floor(n / 2)) {
    k += n % 2;
  }
  return k;
};
export const has = (bits: number, i: number) => Math.floor(bits / 2 ** i) % 2 === 1;

export type Kind = 'kick' | 'zip' | 'rocket' | 'chime' | 'light' | 'find' | 'whale';
export interface Target extends Point {
  kind: Kind;
  index: number;
  label: string;
}
const target = (p: Point, kind: Kind, label: string, index = 0): Target => ({ x: p.x, z: p.z, kind, label, index });
export const objects: Target[] = [
  ...launchers.map((p, i) => target(p, 'rocket', '钻进喇叭花', i)),
  ...cables.flatMap(([a, b], i) => [target(a, 'zip', '抓住滑索', i * 2), target(b, 'zip', '抓住滑索', i * 2 + 1)]),
  ...bells.map((p, i) => target(p, 'chime', '拉一下绳子', i)),
  target(summit, 'light', '哼响灯塔，叫醒独角鲸'),
  target(summit, 'whale', '搭上独角鲸'),
  ...keepsakes.map((k, i) => target(k, 'find', '盖个纪念戳', i)),
];
export const visible = (t: Trip, o: Target) => {
  if (o.kind === 'light') {
    return !t.lit;
  }
  if (o.kind === 'whale') {
    return t.lit;
  }
  if (o.kind === 'find') {
    return !has(t.finds, o.index);
  }
  return true;
};
export function near(t: Trip, p: Body): Target | undefined {
  let best: Target | undefined;
  let d = reach;
  if (p.ride || p.y - ground(p.x, p.z) > 3.3) {
    return undefined;
  }
  for (const o of objects) {
    const r = distance(p, o);
    if (r < d && visible(t, o)) {
      best = o;
      d = r;
    }
  }
  return best;
}

export type ResultType =
  | Kind
  | 'perch'
  | 'score'
  | 'hoist'
  | 'brew'
  | 'say'
  | 'oink'
  | 'puff'
  | 'eat'
  | 'take'
  | 'put'
  | 'send'
  | 'pass'
  | 'picnic'
  | 'job'
  | 'prize'
  | 'pair'
  | 'fail'
  | 'camp'
  | 'flare'
  | 'horn'
  | 'mood'
  | 'hint'
  | 'new'
  | 'festival';
export interface Notice {
  kind: ResultType;
  text: string;
  who?: string;
  name?: string;
  i?: number;
  aim?: number;
}
export const fail = (text: string): Notice => ({ kind: 'fail', text });
export const note = (p: Hiker, kind: ResultType, text: string, i = 0): Notice => ({
  kind,
  text,
  who: p.id,
  name: p.name,
  i,
});

// Sit down or hold the map out for as long as the group wants to look.
// Moving or repeating the gesture folds it. A wave is still a short wave.
export const showingPaper = (p: Hiker) => p.mood === 7 && p.hand?.item === 'map';
export const restingPose = (p: Hiker) => p.mood === 1 || showingPaper(p);
export function setPose(p: Hiker, mood: number, time: number, aim: number) {
  p.mood = mood;
  p.aim = aim;
  p.until = mood < 0 ? 0 : time + (restingPose(p) ? 3600 : mood === 9 ? 1.32 : 3.1);
}
export function gesture(p: Hiker, i: number, time: number, aim: number) {
  const stop = i < 0 || (p.mood === i && restingPose(p) && p.until > time);
  const label = stop ? (showingPaper(p) ? '收起地图' : '起身') : emotes[i];
  setPose(p, stop ? -1 : i, time, aim);
  return { ...note(p, 'mood', label, p.mood), aim };
}

// The squeaker stays in your single hand. Sound variants come from the
// prize itself, never a client-supplied pitch or a microphone stream.
export function squeak(t: Trip, p: Hiker, aim: number): Notice | undefined {
  if (p.hand?.item !== 'snout') {
    return fail('手里没有猪鼻哨');
  }
  if (p.body.ride || t.elapsed < p.lastOink + 1.5) {
    return;
  }
  p.lastOink = t.elapsed;
  setPose(p, 9, t.elapsed, Number.isFinite(aim) ? aim : p.body.facing);
  return { ...note(p, 'oink', '哼哼！', p.hand.n), aim: p.aim };
}
export function visit(t: Trip, p: Hiker) {
  if (wild(t.trek)) return markVisit(t, p);
  for (let i = 1; i < shelters.length; i++) {
    if (!has(t.camps, i) && distance(p.body, shelters[i]) < 8 && !p.body.air) {
      t.camps += 2 ** i;
      return note(p, 'camp', `解锁路标 · ${shelterNames[i]}`, i);
    }
  }
  return undefined;
}

export function closest(t: Trip, p: Hiker, pressing = false) {
  const item = nearestProp(t, p, pressing);
  if (wild(t.trek)) {
    const found = wildNear(t, p, pressing);
    if (!item || (found && distance(found, p.body) < distance(item, p.body) - 0.33)) return found;
    return item;
  }
  const place = near(t, p.body);
  if (
    item &&
    (!place || item.kind === 'carry' || item.kind === 'socket' || distance(p.body, item) <= distance(p.body, place))
  ) {
    return item;
  }
  if (canKick(t, p)) {
    return target(t.fruit, 'kick', '朝前踢一脚');
  }
  return place;
}

export function use(t: Trip, p: Hiker, leader: boolean, kind?: string, index?: number, angle?: number, players = 1): Notice {
  const b = p.body;
  if (kind === 'kick') {
    return shoot(t, p, angle);
  }
  const o = closest(t, p, true);
  if (!o || (kind && (o.kind !== kind || index !== o.index))) {
    return fail('再靠近一点');
  }
  const i = o.index;
  switch (o.kind) {
    case 'wild':
      if (o.icon === 'flag' && !leader) return fail('请领队点灯');
      return wildUse(t, p, i);
    case 'kick':
      return shoot(t, p, angle);
    case 'zip':
    case 'rocket':
    case 'whale':
      b.ride = o.kind === 'zip' ? 1 : o.kind === 'rocket' ? 2 : 3;
      b.vehicle = i;
      b.timer = 0;
      b.air = true;
      b.fly = false;
      b.vx = 0;
      b.vy = 0;
      b.vz = 0;
      p.mood = -1;
      return note(p, o.kind, o.kind === 'zip' ? '搭上了滑索' : o.kind === 'rocket' ? '起飞！' : '坐上了独角鲸', i);
    case 'chime': {
      if (t.elapsed - t.chimes[i] < 0.85) {
        return fail('余音未落');
      }
      const limit = chimeLimit(t, players);
      // Retire old notes before switching to a longer solo window.
      if (t.chimeSeconds !== limit) t.chimes.fill(-100);
      t.chimeSeconds = limit;
      t.chimes[i] = t.elapsed;
      if (t.chimes.every((at) => t.elapsed - at < limit) && t.elapsed - t.festival > 25) {
        t.festival = t.elapsed;
        release(t, 4);
        return note(p, 'festival', '枫谷的灯都飞起来了', i);
      }
      return note(p, 'chime', '摇响了风铃', i);
    }
    case 'light':
      if (count(t.sent) < t.need) {
        return fail(
          t.shipped && t.drops.some((d) => d.item === 'snout' && d.z > 585 && d.z < 597)
            ? '雪线驿站还放着寄来的猪鼻哨'
            : `灯座上还空着 ${t.need - count(t.sent)} 个猪鼻形凹槽`,
        );
      }
      if (!leader) {
        return fail('灯塔的钥匙在领队手里');
      }
      t.lit = true;
      t.finish = t.elapsed;
      return note(p, 'light', '山顶见！');
    case 'find':
      t.finds += 2 ** i;
      p.tally++;
      return note(p, 'find', keepsakes[i].name, i);
    default:
      return interact(t, p, { ...o, kind: o.kind as PropKind });
  }
}

export function discard(t: Trip, p: Hiker, angle: number, power: number) {
  const h = p.hand;
  if (!h) {
    return fail('手里没有东西');
  }
  const b = p.body;
  const q = landing(p, angle, power);
  const bead = h.item === 'pearl';
  const goal = aimPoint(b, angle, power);
  const scored = bead && inCup(b, goal, power);
  if (showingPaper(p)) setPose(p, -1, t.elapsed, p.aim);
  p.hand = null;
  if (t.trek && (h.item === 'cone' || h.item === 'egg' || drinks.includes(h.item) || foodCargo(h.item))) {
    // The pot rim is solid. Test a gentle handoff at the wing tip before
    // the collision solver moves an ordinary dropped item away from it.
    const tip = foodCargo(h.item) ? pt(b.x + Math.sin(angle) * 0.82, b.z + Math.cos(angle) * 0.82) : q;
    const result = onLanding(t, p, h, power > 0 ? goal : tip, power);
    if (result) return result;
  }
  if (scored) {
    t.shot = { born: t.elapsed, x: b.x, z: b.z, y: b.y + 1.32 };
    t.cups = Math.max(700, t.cups);
    if (release(t, 0)) {
      return note(p, 'prize', '七百杯！珍珠掉进去了', 0);
    }
    return note(p, 'pair', '空心入杯！');
  }
  const drop = dropAt(t, h, q, b, b.y + 1.35, power ? 0.79 + power * 0.36 : 0.28, power ? p.id : undefined);
  if (t.trek?.day === OPEN && floats(h.item, q)) drop.raft = true;
  return note(p, 'put', itemNames[h.item]);
}
export function toss(t: Trip, p: Hiker, angle: number): Notice {
  if (p.hand?.item !== 'cloud') {
    return fail('要先拿上弹跳云罐');
  }
  if (p.body.ride || !Number.isFinite(angle)) {
    return fail('先下来再扔');
  }
  const old = t.puffs.find((v) => v.id === p.id);
  if (old && t.elapsed - old.born < 5) {
    return fail('云团还在蓄力');
  }
  for (let d = 5.1; d >= 1.6; d -= 0.55) {
    const x = p.body.x + Math.sin(angle) * d;
    const z = p.body.z + Math.cos(angle) * d;
    if (free(x, z) && Math.abs(ground(x, z) - ground(p.body.x, p.body.z)) < 4.8) {
      t.puffs = t.puffs.filter((v) => v.id !== p.id && t.elapsed - v.born < 17);
      t.puffs.push({ x, z, id: p.id, born: t.elapsed, color: p.color });
      return note(p, 'puff', '扔出一团弹跳云');
    }
  }
  return fail('这里放不下，换个方向试试');
}

// Fly low across the eastern wetlands, climb above the western crowns,
// then skirt the tall tree beyond the peak. Interpolate between surveyed
// clearances to keep both riders and spectators on the same smooth curve.
const tourHeights = [247, 223, 178, 148, 125, 88, 61, 55, 55, 59, 54, 57, 71, 75, 90, 110, 103, 107, 126, 145, 159, 188, 216, 249];
function islandWhale(a: number) {
  const f = smooth(0, 10, a);
  const turn = smooth(0.05, 0.95, ((Math.max(0, a - 10)) % 150) / 150);
  const u = 2 * Math.PI * turn;
  const x = peak.x - 33 + 540 * Math.sin(u) - 107 * (1 - f);
  const z = peak.z + 6 - 874 * (1 - Math.cos(u)) + 64 * (1 - f);
  const n = turn * tourHeights.length;
  const i = Math.floor(n);
  const s = n - i;
  const get = (k: number) => tourHeights[(k + tourHeights.length) % tourHeights.length];
  const left = get(i);
  const right = get(i + 1);
  const y = left + (right - left) * s * s * (3 - 2 * s) + 0.5 * s * (1 - s) * ((1 - s) * (right - get(i - 1)) - s * (get(i + 2) - left));
  const facing = Math.atan2(540 * Math.cos(u), -874 * Math.sin(u)) + 0.54 * (1 - smooth(0.002, 0.056, Math.min(turn, 1 - turn)));
  return { x, z, y: y + 55 * (1 - f), facing };
}
// A shared flight, driven by room time. The whale brushes past the lighthouse,
// then makes a low loop over both shores so riders can jump off wherever they like.
export function whaleAt(t: Trip) {
  const a = Math.max(0, t.elapsed - t.finish);
  if (t.trek?.day === 7) return islandWhale(a);
  if (a < 13) {
    const f = smooth(0, 13, a);
    return { x: mix(-117, -5, f), y: mix(187, 146, f) + 5 * Math.sin(f * Math.PI), z: mix(731, 692, f), facing: 1.86 };
  }
  const a1 = ((a - 13) % 104) / 104;
  const u = smooth(0.067, 0.976, a1) * Math.PI * 2;
  const x = 62 * Math.sin(u) - 5;
  const z = 365 + Math.cos(u) * 327;
  const y = 146 + 3.1 * Math.sin(a * 0.38) * smooth(13, 16, a) + 21 * Math.sin(u) ** 2 - 81 * smooth(450, 37, z);
  const facing = Math.atan2(62 * Math.cos(u), -327 * Math.sin(u));
  return { x, z, y, facing };
}
export const zipDuration = (i: number) => 1.1 + distance(cables[i][0], cables[i][1]) / 14;
export function ridePosition(ride: number, id: number, sec: number, t: Trip) {
  if (ride === 5 && wild(t.trek)) return leafSeat(t.trek.day, t.elapsed - t.trek.sailAt, id);
  if (ride === 3) {
    const w = whaleAt(t);
    // Keep feet on the rounded hood as the narwhal turns.
    const { x, z, height } = seat(id);
    return {
      x: w.x + x * Math.cos(w.facing) + z * Math.sin(w.facing),
      z: w.z - x * Math.sin(w.facing) + z * Math.cos(w.facing),
      y: w.y + height,
      facing: w.facing,
      done: false,
    };
  }
  if (ride === 1) {
    const i = Math.floor(id / 2);
    const [a, b] = cables[i];
    const reverse = id % 2;
    const duration = zipDuration(i);
    const f = smooth(0.55, duration, sec);
    const q = cablePoint(i, reverse ? 1 - f : f);
    const floor = ground(q.x, q.z);
    const rise = smooth(0, 0.55, sec) * smooth(duration + 0.36, duration, sec);
    return {
      ...q,
      y: mix(floor, q.y - 2.34, rise),
      facing: bearing(a, b) + reverse * Math.PI,
      done: sec >= duration + 0.36,
    };
  }
  const a = launchers[id];
  const b = a.to;
  const duration = distance(a, b) / 22;
  const f = clamp((sec - 0.42) / duration);
  const h = mix(ground(a.x, a.z) + 1.7, ground(b.x, b.z), f);
  return {
    x: mix(a.x, b.x, f),
    z: mix(a.z, b.z, f),
    y: h + f * (1 - f) * (46 + duration * 16),
    facing: bearing(a, b),
    done: f >= 1,
  };
}
export const rides = ['', '滑索', '喇叭花', '独角鲸', '叠小鸟', '风叶舟'];

// A stick sample in world coordinates, plus jump-edge and continuous glide.
export type Input = [number, number, boolean, boolean];
export type Packet = [number, number, boolean, boolean, number];
export const idle = (): Input => [0, 0, false, false];
export function free(x: number, z: number, height = 0) {
  if (!legal(x, z)) {
    return false;
  }
  for (const o of obstaclesAt(z, x)) {
    if (height > o.height + 0.12) {
      continue;
    }
    if ((x - o.x) ** 2 + (z - o.z) ** 2 < (o.radius + 0.35) ** 2) {
      return false;
    }
  }
  return true;
}

// Find the nearest free patch beside a solid prop, preferring the side
// facing the viewer. Only used for initial placement, never per frame.
export function footing(at: Point, toward: number) {
  if (free(at.x, at.z)) return pt(at.x, at.z);
  for (let i = 1; i <= 20; i++) {
    const r = i * 0.25;
    for (let k = 0; k < 16; k++) {
      const a = toward + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 8);
      const x = at.x + r * Math.sin(a);
      const z = at.z + r * Math.cos(a);
      if (free(x, z)) return pt(x, z);
    }
  }
  return undefined;
}

function can(p: Body, x: number, z: number) {
  if (!inside(x, z)) {
    // When dismounting above the sea, allow steering back to land.
    if (!p.air || inside(p.x, p.z)) {
      return false;
    }
    return Math.abs(x) < 136 && z > -45 && z < 741;
  }
  if (!legal(x, z)) {
    return p.air && z > 154 && z < 205;
  }
  return free(x, z, p.y - ground(x, z));
}
function rescue(p: Body) {
  const loc = free(p.safeX, p.safeZ) ? pt(p.safeX, p.safeZ) : inRange(p.z) ? pathAt(dayAt(p.z), 0) : camp;
  Object.assign(p, { ...avatar(loc), travel: p.travel, rescue: p.rescue + 1, facing: p.facing });
}
export function move(p: Body, t: Trip, input: Input, dt = step) {
  const [dx, dz, hop, glide] = input;
  const k = Math.hypot(dx, dz);
  const floor = ground(p.x, p.z);
  const oldX = p.x;
  const oldZ = p.z;
  if (perched(p)) {
    if (!hop && k < 0.12) {
      return;
    }
    leavePerch(p, hop);
  }
  if (p.ride) {
    p.timer += dt;
    const q = ridePosition(p.ride, p.vehicle, p.timer, t);
    if (hop && p.timer > 0.3) {
      p.ride = 0;
      p.air = true;
      p.vy = 6;
      p.vx = Math.sin(q.facing) * 11;
      p.vz = Math.cos(q.facing) * 11;
    } else {
      p.x = q.x;
      p.y = q.y;
      p.z = q.z;
      p.facing = q.facing;
      p.run = 0;
      if (!q.done) {
        return;
      }
      p.ride = 0;
      p.air = false;
      p.wind = 0.7;
    }
  }
  if (t.trek?.day === OPEN && skim(p, t, input, floor, dt)) return;
  if (hop && !p.air) {
    p.extra = p.rush > t.elapsed;
    p.air = true;
    const kick = leafBoost(t, p);
    p.vy = kick || 7.9;
    if (kick) p.hops++;
  } else if (hop && p.air && p.extra && p.rush > t.elapsed) {
    p.vy = 9.75;
    p.extra = false;
    p.hops++;
  }
  p.wind = Math.max(0, p.wind - dt);
  const level = p.y - floor;
  const day = t.trek?.day;
  const ice = day === 5 && onIce(p.x, p.z);
  if (ice && !p.air) p.slide = t.elapsed + 0.84;
  if (p.wind === 0 && level < 1.18 && p.vy <= 0) {
    const long = wild(t.trek);
    const spring = long
      ? springs[t.trek!.day].find((q) => Math.abs(q.z - p.z) < 3 && distance(q, p) < (q.type === 'cap' ? 2.15 : 2.9))
      : undefined;
    const fan = long ? spring?.type === 'air' : lifts.some((q) => distance(p, q) < 2.65);
    const pad = long ? spring?.type === 'cap' : drums.some((q) => distance(p, q) < 1.81);
    if (spring?.type === 'echo' && !p.air) p.slide = t.elapsed + spring.power;
    const soft = t.puffs.some((q) => t.elapsed - q.born > 0.38 && t.elapsed - q.born < 17 && distance(p, q) < 1.84);
    if (pad || soft || fan) {
      p.vy = spring?.power ?? (fan ? 24.1 : pad ? 18.8 : 16.72);
      p.air = true;
      p.wind = 2.85;
      p.bound = false;
      if (spring?.to && (k < 0.12 || (day === 7 ? (spring.to.x - p.x) * dx + (spring.to.z - p.z) * dz >= -1.8 : dz >= -0.31))) {
        // Solve the ballistic arc for the next cap on this slope. The
        // half-step compensates for semi-implicit Euler on both peers.
        const tx = spring.to.x - p.x;
        const tz = spring.to.z - p.z;
        const y = ground(spring.to.x, spring.to.z);
        const seconds = clamp(Math.hypot(tx, tz) / 12, 1.42, 1.95);
        p.vy = 9.75 * (seconds + dt) + (y + 0.86 - p.y) / seconds;
        p.vx = tx / seconds;
        p.vz = tz / seconds;
        p.wind = seconds - 0.32;
        p.bound = true;
      }
      p.hops++;
    }
  }
  p.fly = p.air && glide && (p.vy <= 0.01 || (day === 3 && p.fly && p.vy <= 7.61));
  // A held glide or a push away from the arc breaks the mushroom chain.
  if (!p.air || p.fly || hop || dx * p.vx + dz * p.vz < -1.8) p.bound = false;
  const inDraft =
    p.fly &&
    day === 3 &&
    level < 22 &&
    springs[3].some((q) => q.type === 'draft' && Math.abs(q.z - p.z) < 11 && distance(q, p) < 10.45);
  const speed = (p.fly ? 10.95 : p.slide > t.elapsed ? (ice ? 14.5 : 11.65) : 6.15) / Math.max(1, k);
  const blend = p.bound ? 0 : 1 - Math.exp(-(p.air ? 6 : ice ? 4.82 : 15) * dt);
  p.vx = mix(p.vx, dx * speed, blend);
  p.vz = mix(p.vz, dz * speed, blend);
  if (k > 0.05 || p.bound) {
    const angle = delta(p.facing, p.bound ? Math.atan2(p.vx, p.vz) : Math.atan2(dx, dz));
    p.bank = mix(p.bank, clamp(angle, -0.64, 0.64), dt * 6);
    p.facing += angle * Math.min(1, (p.fly ? 5 : 17) * dt);
  } else {
    p.bank *= 0.9;
  }
  let nx = p.x + p.vx * dt;
  let nz = p.z + p.vz * dt;
  // Move along the tangent on glancing contact. Otherwise walking past a
  // tent or tree with one direction held can snag on the curved edge.
  for (const o of obstaclesAt(nz, nx)) {
    const rx = nx - o.x;
    const rz = nz - o.z;
    const rad = o.radius + 0.35;
    if (rx * rx + rz * rz >= rad * rad || p.y - ground(nx, nz) > o.height + 0.12) {
      continue;
    }
    const len = Math.max(0.001, Math.hypot(rx, rz));
    nx = o.x + rx * ((rad + 0.0001) / len);
    nz = o.z + rz * ((rad + 0.0001) / len);
  }
  if (can(p, nx, nz)) {
    p.x = nx;
    p.z = nz;
  } else if (can(p, nx, p.z)) {
    p.x = nx;
  } else if (can(p, p.x, nz)) {
    p.z = nz;
  }
  const y = ground(p.x, p.z);
  if (p.air) {
    p.vy = inDraft
      ? mix(p.vy, clamp((17 - level) * 1.16, -1.67, 7.6), 1 - Math.exp(-dt * 4.17))
      : Math.max(p.fly ? -2.24 : -28, p.vy - 19.5 * dt);
    p.y += p.vy * dt;
    if (!inside(p.x, p.z) || !legal(p.x, p.z)) {
      if (p.y < 1 || (p.y < y && p.vy < 0 && inside(p.x, p.z))) {
        rescue(p);
        return;
      }
    } else if (p.y <= y) {
      if (!free(p.x, p.z)) {
        rescue(p);
        return;
      }
      p.air = false;
      p.bound = false;
      p.fly = false;
      p.vy = 0;
      p.extra = false;
    }
  }
  if (!p.air) {
    p.y = y;
    p.safeX = p.x;
    p.safeZ = p.z;
  }
  const ds = Math.hypot(p.x - oldX, p.z - oldZ);
  if (ds > 0.0001) {
    p.travel += p.air ? ds : Math.hypot(ds, y - floor);
  }
  p.walk += ds * 2.8;
  p.run = mix(p.run, clamp(ds / dt / 4.8), 1 - Math.exp(-12 * dt));
}
export function simulate(p: Body, t: Trip, packet: Packet) {
  const [x, z, jump, hold, n] = packet;
  const input: Input = [x, z, jump, hold];
  for (let j = 0; j < n; j++) {
    move(p, t, input);
    input[2] = false;
  }
}
export function clean(value: unknown, n: number) {
  if (typeof value !== 'string') {
    return '';
  }
  return Array.from(
    value
      .normalize('NFC')
      .replace(/[\p{Cc}\p{Cf}<>]/gu, '')
      .replace(/\s+/g, ' ')
      .trim(),
  )
    .slice(0, n)
    .join('');
}
export function tag(t: Trip, p: Hiker, leader: boolean, kind: 'flare' | 'horn', msg = ''): Notice {
  if (!leader) {
    return fail('只有领队可以用这个道具');
  }
  if (p.hand?.item !== kind) {
    return fail(kind === 'flare' ? '先拿起信号枪' : '先拿扩音器');
  }
  if (kind === 'flare') {
    if (t.flare && t.flare.end - t.elapsed > 19) {
      return fail('信号弹装填中');
    }
    t.flare = { x: p.body.safeX, z: p.body.safeZ, end: t.elapsed + 30 };
    return note(p, 'flare', `领队在${region(p.body.z)}发出集合信号`);
  }
  const text = clean(msg, 48);
  if (!text) {
    return fail('先写下要传达的消息');
  }
  if (t.horn && t.horn.end - t.elapsed > 4) {
    return fail('稍等几秒再喊话');
  }
  t.horn = { text, end: t.elapsed + 8 };
  return note(p, 'horn', text);
}
export function jumpTo(t: Trip, actor: Hiker, ref: number, host: Hiker, team: Hiker[] = []) {
  if (actor.hand) {
    return fail('赶路前先放下手里的东西');
  }
  let pos: Point | undefined;
  if (ref === -1 && actor !== host && host.here) {
    pos = pt(host.body.safeX, host.body.safeZ);
  }
  if (ref === -2 && t.flare && t.flare.end > t.elapsed) {
    pos = t.flare;
  }
  const w = t.trek;
  const stops = wild(w) ? centers[w.day] : shelters;
  if (Number.isInteger(ref) && ref >= 0 && ref < stops.length && has(wild(w) ? w.found : t.camps, ref)) {
    pos = stops[ref];
  }
  if (!pos) {
    return fail('路标尚未解锁或集合信号已结束');
  }
  const here = pt(pos.x, pos.z);
  const occupied = team.filter((q) => q !== actor && q.here && distance(q.body, pos!) < 11);
  // Fill concentric rings on real ground, starting next to the leader. This
  // also keeps an entire arriving party out of the same spot on the bridge.
  if (ref < 0 || occupied.some((p) => distance(p.body, here) < 1.4)) {
    const altitude = ground(here.x, here.z);
    const azimuth = (Number.parseInt(actor.id.slice(-2), 16) || 0) * 2.39;
    let best = -1;
    for (let j = 0; j < 104; j++) {
      const angle = azimuth + j * 2.39996;
      const r = 1.92 + Math.floor(j / 11) * 0.679;
      const q = pt(pos.x + Math.cos(angle) * r, pos.z + Math.sin(angle) * r);
      if (!free(q.x, q.z) || Math.abs(ground(q.x, q.z) - altitude) > 3.9) {
        continue;
      }
      if (
        (wild(w) && springs[w.day].some((o) => distance(o, q) < 3.06)) ||
        drums.some((o) => distance(o, q) < 1.89) ||
        lifts.some((o) => distance(o, q) < 2.82)
      ) {
        continue;
      }
      const gap = occupied.reduce((d, p) => Math.min(d, distance(p.body, q)), 100);
      if (gap > best) {
        Object.assign(here, q);
      }
      best = Math.max(best, gap);
      if (gap > 1.36) {
        break;
      }
    }
  }
  actor.body = {
    ...avatar(here),
    travel: actor.body.travel,
    rush: actor.body.rush,
    facing: ref < 0 ? host.body.facing : 0,
  };
  actor.mood = -1;
  return note(actor, 'hint', ref < 0 ? '已赶到集合点' : `抵达${wild(w) ? region(here.z) : shelterNames[ref]}`);
}

export const startOf = (t: Trip) => (wild(t.trek) ? pathAt(t.trek.day, 0) : camp);
export function arrive(t: Trip, p: Hiker, party: Hiker[], guide?: Hiker) {
  const base = guide ? pt(guide.body.safeX, guide.body.safeZ) : startOf(t);
  p.body = avatar(base);
  if (!party.length) return;
  const { hand } = p;
  p.hand = null;
  jumpTo(t, p, guide ? -1 : 0, guide ?? p, party);
  p.hand = hand;
}
// Only the leader standing by the fire can commit everyone to the next leg.
// A late arrival joins them at the next trailhead, never between maps.
export function nextLeg(t: Trip, people: Hiker[], leader: Hiker, room: boolean): Notice {
  const w = t.trek;
  if (w?.day === 7) return fail('可以随时离开火塘');
  if (!wild(w) || !campReady(w)) return fail('两朵花和一只哨子才能唤醒火塘');
  if (leader.body.ride || leader.body.air || distance(camps[w.day], leader.body) > 6) return fail('领队要在火塘旁边');
  const fresh = expedition(t.seed);
  fresh.trek = beginning(w.day + 1, t.seed, t.elapsed, [...w.previous, w.marks]);
  fresh.elapsed = t.elapsed;
  fresh.quiet = t.quiet;
  fresh.locked = t.locked;
  // The tea shop's first receipt belongs to the island. Bringing drinks to
  // other picnics never uses up its 700th cup, even on an older save.
  fresh.dishes = t.dishes;
  Object.assign(t, fresh);
  const settled: Hiker[] = [];
  for (const p of [leader, ...people.filter((a) => a !== leader)]) {
    const { travel } = p.body;
    p.job = -1;
    p.hand = room && p === leader ? held('flare') : null;
    arrive(t, p, settled);
    p.body.travel = travel;
    p.mood = -1;
    p.until = 0;
    settled.push(p);
  }
  return note(leader, 'new', w.day + 1 === lengths.length ? '最后一程，去望鲸灯塔！' : '下一段，出发！', w.day + 1);
}
