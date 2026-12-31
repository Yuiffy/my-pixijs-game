import { hereBit as hasBit, addBit as lightBit } from './flags';
import {
  Point,
  pt,
  ground,
  distance,
  legal,
  obstaclesAt,
  clamp,
  smooth,
  dice,
  brewer,
  cableSend,
  cableReceive,
  callers,
  stalls,
  picnic,
  supplies,
  prizes,
  baskets,
  parcels,
  summit,
  dinner,
  plates,
  pearlGoal,
} from './island';
import { inRange } from './range';
import type { Hiker, Trip, Notice } from './walk';
import { drifting } from './drift';

export const itemNames = {
  tea: '珍珠奶茶',
  juice: '鲜橙果茶',
  tarts: '蛋挞盒',
  chicken: '铜锅油焖鸡',
  soup: '椰子鸡',
  milk: '冰椰奶',
  flare: '信号枪',
  horn: '扩音器',
  lens: '望远镜',
  cloud: '弹跳云罐',
  pearl: '巨型珍珠',
  snout: '猪鼻哨',
  radio: '对讲机',
  egg: '彩蛋',
  stone: '圆石',
  cone: '松果',
  ember: '萤火',
  broth: '打包的红汤底料',
  filefish: '耗儿鱼',
  oilpot: '火烧云油焖鸡',
  fishpot: '红汤耗儿鱼',
  map: '折页地图',
};
export type Item = keyof typeof itemNames;
export interface Held {
  item: Item;
  n: number;
  made: number;
}
export interface Drop extends Point, Held {
  raft?: true;
  thrownBy?: string;
  uid: number;
  born: number;
  from: Point;
  hi: number;
  duration: number;
}
export const held = (item: Item, n = 1, made = 0): Held => ({ item, n, made });
export const serving: Item[] = ['tea', 'juice', 'tarts', 'chicken', 'soup', 'milk'];
export const tools: Item[] = ['flare', 'horn', 'lens', 'cloud', 'radio'];
export const marker = [
  '第七百杯',
  '零下两度',
  '站出来',
  '还热着呢',
  '山谷合奏',
  '桥边茶座',
  '果茶杯',
  '金盏',
  '青叶',
  '珊瑚',
];
export const namesOfSnacks = [
  ['今年的第 700 杯', '说好了我请客。你们人手一杯，怎么小票全记在我头上了！'],
  ['吸管又掉下去了', '两只翅膀一起使劲，终于把吸管拉长了。杯底的橙肉交给你。'],
  ['风衣里的八个蛋挞', '零下两度，里面一排四个，外面一排四个。谁能想到这件风衣比保温箱还好使。'],
  ['火烧云傣家菜馆', '土司铜锅油焖鸡刚端上桌，最先被抢光的竟是吸饱汤汁的洋芋。'],
  ['到底谁爱吃椰子鸡', '两边又争起来了。喜欢吃的，往锅这边站！'],
  ['椰奶是椰奶', '再喝一口。爱喝椰奶，和喜欢吃椰子鸡，明明就是两件事。'],
];
export { hasBit };
export const full = '手里只能拿一件，先放下或递给朋友';
export const signalOnly = '只有领队能使用，可以替领队拿着';
export const actionNames: Record<Item, string> = {
  egg: '放回',
  stone: '轻放',
  cone: '抛松果',
  ember: '点亮',
  broth: '装上餐篮',
  filefish: '放进锅里',
  oilpot: '端上桌',
  fishpot: '端上桌',
  map: '展开',
  flare: '发信号',
  horn: '喊话',
  lens: '望远',
  cloud: '抛弹跳云',
  radio: '通话',
  pearl: '投珍珠',
  snout: '捏响',
  tarts: '分两个',
  tea: '喝一口',
  juice: '喝一口',
  milk: '喝一口',
  chicken: '吃鸡',
  soup: '喝汤',
};
export const labelOf = (h: Held) => {
  if (h.item === 'filefish') return ['小耗儿鱼', '中号耗儿鱼', '大耗儿鱼'][h.n] ?? itemNames.filefish;
  if (h.item === 'tarts') {
    return `蛋挞 × ${h.n}`;
  }
  if (h.item === 'snout') {
    return `猪鼻哨 · ${h.n >= 7 ? '山野回声' : marker[h.n]}`;
  }
  return itemNames[h.item];
};
export const gear = supplies;
export const pearlSpot = pt(-9.2, 11);
// Keep the first goal within reach of a solo hiker. Extra seats can add
// sockets only before a snout has been earned. Departures can ease a trek.
export function fitTower(t: Trip, seats: number) {
  if (t.lit) {
    return;
  }
  const goal = seats >= 6 ? 4 : seats >= 3 ? 3 : 2;
  t.need = t.drafted ? Math.min(t.need, goal) : goal;
}
export const dishClock = 22;
export const chimeClock = 10;
export const soloChimeClock = 22;
// A lone bird walks 69 m between the three ropes. Allow turns and taps.
// Once any bell sounds, arrivals and departures cannot change the tempo.
export function chimeLimit(t: Trip, players: number) {
  const limit = t.chimeSeconds === soloChimeClock ? soloChimeClock : chimeClock;
  if (t.chimes.some((at) => t.elapsed - at < limit)) return limit;
  return players > 1 ? chimeClock : soloChimeClock;
}
export const potClock = 1.65;
export const heatLeft = (t: Trip, h: Held) => dishClock - (t.elapsed - h.made);
export const inServingRange = (t: Trip, p: Hiker) => !!p.hand &&
  p.hand.item === 'chicken' &&
  heatLeft(t, p.hand) >= 0 &&
  !p.body.ride &&
  distance(dinner, p.body) < 3.38 &&
  p.body.y - ground(p.body.x, p.body.z) <= 3;
export const inCup = (p: Point, goal: Point, power: number) => power > 0 && distance(goal, pearlGoal) < 2.28 && distance(p, pearlGoal) < 14;
export const flavors = ['奶茶', '鲜橙果茶', '椰奶'];
export const drinks: Item[] = ['tea', 'juice', 'milk'];
export const transit = 3.6;
export const refill = 5;
export function preferences(seed: number) {
  const roll = dice(113 + seed * 13);
  const cups = [0, 1, 2];
  for (let i = cups.length - 1; i > 0; i--) {
    const j = Math.floor(roll() * (i + 1));
    [cups[i], cups[j]] = [cups[j], cups[i]];
  }
  return cups;
}
export function picnicState() {
  return {
    cups: 699,
    toolsAt: gear.map(() => -1000),
    // Each value belongs to a physical table, never a sequence of inputs.
    tables: [-1, -1, -1],
    rack: [-100, -100, -100],
    rails: [-1, -1, -1],
    depart: [-100, -100, -100],
    flag: -1,
    flagAt: -10,
    dishes: 0,
    toasts: 0,
    shared: 0,
    diners: [] as string[],
    plates: 0,
    sunset: -100,
    drafted: 0,
    need: 2,
    sent: 0,
    shipped: 0,
    drops: [] as Drop[],
    uid: 0,
    soupSince: -1,
    crowd: [0, 0],
    delivery: -1,
    lastBox: -1,
    shot: null as (Point & { born: number; y: number }) | null,
    lastPrize: -1,
    surprise: -60,
    sip: -100,
  };
}
export type PropKind =
  | 'cup'
  | 'load'
  | 'unload'
  | 'guest'
  | 'serve'
  | 'socket'
  | 'tool'
  | 'carry'
  | 'table'
  | 'basket'
  | 'bead'
  | 'deliver'
  | 'plate';
export interface Prop extends Point {
  kind: PropKind;
  label: string;
  index: number;
}
const prop = (p: Point, kind: PropKind, label: string, index = 0): Prop => ({ x: p.x, z: p.z, kind, label, index });
export const fixtures: Prop[] = [
  ...brewer.map((p, i) => prop(p, 'cup', `捡起${flavors[i]}`, i)),
  ...cableSend.map((p, i) => prop(p, 'load', '放进吊篮', i)),
  ...cableReceive.map((p, i) => prop(p, 'unload', '取出饮料', i)),
  ...callers.map((p, i) => prop(p, 'guest', '摆上桌', i)),
  ...stalls.map((p, i) => prop(p, 'serve', ['接一杯奶茶', '接一杯果茶', '翻开风衣口袋', '打包油焖鸡', '盛椰子鸡', '倒杯椰奶'][i], i),),
  ...gear.map((p, i) => prop(p, 'tool', `拿${itemNames[p.item]}`, i)),
  ...baskets.map((p, i) => prop(p, 'basket', '托运到雪线驿站', i)),
  prop(summit, 'socket', '把猪鼻哨嵌进灯座'),
  ...plates.map((p, i) => prop(p, 'plate', '摆两个蛋挞', i)),
  prop(dinner, 'deliver', '给朋友上菜'),
  prop(picnic, 'table', '野餐开席'),
  prop(pearlSpot, 'bead', '拿一颗巨型珍珠'),
];
const notice = (p: Hiker, kind: Notice['kind'], text: string, i = 0): Notice => ({
  who: p.id,
  name: p.name,
  kind,
  text,
  i,
});
const fail = (text: string): Notice => ({ kind: 'fail', text });

export function nearestProp(t: Trip, actor: Hiker, pressing = false): Prop | undefined {
  const b = actor.body;
  if (b.ride || b.y - ground(b.x, b.z) > 3) {
    return undefined;
  }
  let best: Prop | undefined;
  let d = 5;
  const hand = actor.hand?.item;
  // The client estimates the server clock between sparse packets. Let a
  // basket settle for three server ticks before advertising the pickup.
  const settled = t.elapsed - (pressing ? 0 : 0.15);
  for (const o of inRange(b.z) ? [] : fixtures) {
    if (o.kind === 'cup' && (hand || settled - t.rack[o.index] < refill)) continue;
    if (o.kind === 'load' && (!hand || !drinks.includes(hand) || t.rails[o.index] !== -1)) continue;
    if (o.kind === 'unload' && (hand || t.rails[o.index] < 0 || settled - t.depart[o.index] < transit)) continue;
    if (o.kind === 'guest') {
      if (hand && !drinks.includes(hand)) continue;
      if (t.tables[o.index] === preferences(t.seed)[o.index]) continue;
    }
    if (o.kind === 'tool' && t.toolsAt[o.index] > settled) continue;
    if (o.kind === 'plate' && (hand !== 'tarts' || hasBit(t.plates, o.index))) {
      continue;
    }
    if (o.kind === 'basket' && (hand !== 'snout' || hasBit(t.shipped, actor.hand!.n))) {
      continue;
    }
    if (o.kind === 'socket' && hand !== 'snout') {
      continue;
    }
    if (o.kind === 'deliver' && !inServingRange(t, actor)) {
      continue;
    }
    const r = distance(b, o);
    if (r < d && r < (o.kind === 'tool' ? 2.28 : o.kind === 'plate' ? 2.41 : 3.38)) {
      best = o;
      if (o.kind === 'guest') {
        const want = preferences(t.seed)[o.index];
        const onTable = t.tables[o.index];
        const label = hand
          ? onTable === -1
            ? '摆上桌'
            : '换一杯'
          : onTable === -1
            ? `告诉对岸 · ${flavors[want]}`
            : `拿回${flavors[onTable]}`;
        best = { ...o, label };
      }
      d = r;
    }
  }
  if (!hand) {
    // Put-downs can sit beside the shelf. A closer tool wins over your own dropped one.
    let closest = Math.min(3.14, d + 0.28);
    for (const g of t.drops) {
      const flying = t.elapsed < g.born + g.duration;
      const leaf = g.raft && drifting(t, g);
      const dist = distance(b, leaf || g);
      // A nearby empty-handed receiver can reach for a lob before it lands.
      // In-flight cargo, rewards and items just put down cannot be caught.
      if (flying && g.thrownBy && g.thrownBy !== actor.id && dist < 2.34 && Math.abs(b.y - ground(g.x, g.z)) < 2.94) {
        return prop(g, 'carry', `接住${labelOf(g)}！`, g.uid);
      }
      if (t.elapsed < g.born + g.duration * 0.8) {
        continue;
      }
      // Allow a few ticks of network delay when catching a moving item.
      if (dist < closest + (leaf && pressing && !best ? 1.41 : 0)) {
        best = prop(leaf || g, 'carry', `拾起${labelOf(g)}`, g.uid);
        closest = dist;
      }
    }
  }
  return best;
}
export function dropAt(t: Trip, h: Held, dest: Point, from: Point, hi: number, duration: number, thrownBy?: string) {
  if (t.drops.length >= 48) {
    const remove = t.drops.findIndex((v) => v.item !== 'snout');
    if (remove >= 0) {
      t.drops.splice(remove, 1);
    }
  }
  const drop: Drop = {
    x: dest.x,
    z: dest.z,
    item: h.item,
    n: h.n,
    made: h.made,
    uid: ++t.uid,
    thrownBy,
    born: t.elapsed,
    from: pt(from.x, from.z),
    hi,
    duration,
  };
  t.drops.push(drop);
  return drop;
}
export function release(t: Trip, i: number) {
  if (hasBit(t.drafted, i)) {
    return false;
  }
  t.drafted += 2 ** i;
  t.lastPrize = i;
  t.surprise = t.elapsed;
  const q = prizes[i];
  dropAt(t, held('snout', i, t.elapsed), q, q, ground(q.x, q.z) + 1.2, 0.79);
  return true;
}
export const sideOfPot = (p: Point) => {
  if (distance(p, stalls[4]) < 3.45) {
    return 0;
  }
  return distance(p, stalls[5]) < 3.45 ? 1 : -1;
};
export function pollPot(t: Trip, players: Hiker[]): Notice | undefined {
  const counts = [0, 0];
  for (const p of players) {
    if (!p.here || p.body.air) {
      continue;
    }
    const i = sideOfPot(p.body);
    if (i !== -1) {
      counts[i]++;
    }
  }
  t.crowd = counts;
  if (hasBit(t.drafted, 2)) {
    return undefined;
  }
  const weights = counts.slice();
  for (const g of t.drops) {
    if (g.born + g.duration > t.elapsed) {
      continue;
    }
    const i = sideOfPot(g);
    if (i !== -1) {
      weights[i]++;
    }
  }
  if (weights[0] && weights[1] && counts[0] + counts[1] > 0) {
    if (t.soupSince < 0) {
      t.soupSince = t.elapsed;
    }
    if (t.elapsed - t.soupSince > potClock && release(t, 2)) {
      return { kind: 'prize', text: '锅盖飞了！', i: 2 };
    }
  } else {
    t.soupSince = -1;
  }
  return undefined;
}
export function markTaste(t: Trip, p: Hiker, i: number) {
  p.ate = lightBit(p.ate, i);
  p.biting = t.elapsed;
  p.flavor = i;
  t.dishes = lightBit(t.dishes, i);
}
function give(p: Hiker, g: Held): Notice {
  if (p.hand) {
    return fail(full);
  }
  p.hand = held(g.item, g.n, g.made);
  return notice(p, 'take', labelOf(g));
}
function servePair(t: Trip, p: Hiker, seat: number) {
  if (!p.hand || p.hand.item !== 'tarts') {
    return fail('空盘子');
  }
  if (hasBit(t.plates, seat)) {
    return fail('这份已经摆好了');
  }
  t.plates += 2 ** seat;
  p.hand.n -= 2;
  if (p.hand.n <= 0) {
    p.hand = null;
  }
  t.dishes = lightBit(t.dishes, 2);
  if (t.plates === 15 && release(t, 1)) {
    return notice(p, 'prize', '四个人，一人两个，正好！', 1);
  }
  return notice(p, 'pair', '给这位留两个', seat);
}
export function interact(t: Trip, p: Hiker, o: Prop) {
  const i = o.index;
  switch (o.kind) {
    case 'cup': {
      if (p.hand) return fail(full);
      if (t.elapsed - t.rack[i] < refill) return fail('正在补货');
      t.rack[i] = t.elapsed;
      t.cups++;
      return give(p, held(drinks[i], t.cups, t.elapsed));
    }
    case 'load': {
      const drink = p.hand ? drinks.indexOf(p.hand.item) : -1;
      if (drink < 0 || t.rails[i] !== -1) return fail('吊篮里只放一杯饮料');
      t.rails[i] = drink;
      t.depart[i] = t.elapsed;
      p.hand = null;
      return notice(p, 'hoist', `${flavors[drink]}出发啦`, i);
    }
    case 'unload': {
      if (p.hand) return fail(full);
      if (t.rails[i] === -1 || t.elapsed - t.depart[i] < transit) return fail('还没到');
      const drink = drinks[t.rails[i]];
      t.rails[i] = -1;
      return give(p, held(drink, 1, t.elapsed));
    }
    case 'guest': {
      const wants = preferences(t.seed);
      const previous = t.tables[i];
      if (previous === wants[i]) return fail('这桌已经喝上啦');
      if (!p.hand && previous < 0) {
        if (t.elapsed - t.flagAt < 0.7) return fail('等一下');
        t.flag = wants[i];
        t.flagAt = t.elapsed;
        return notice(p, 'hoist', `客人想喝${flavors[t.flag]}`, i);
      }
      const drink = p.hand ? drinks.indexOf(p.hand.item) : -1;
      if (p.hand && drink < 0) return fail('这桌点的是饮料');
      // Swapping an incorrect cup returns it to the same hand atomically.
      t.tables[i] = drink;
      p.hand = previous < 0 ? null : held(drinks[previous], 1, t.elapsed);
      if (drink < 0) return notice(p, 'take', flavors[previous]);
      if (drink !== wants[i]) return notice(p, 'pair', `我想喝的是${flavors[wants[i]]}`, i);
      if (wants.every((flavor, seat) => t.tables[seat] === flavor) && release(t, 5)) {
        return notice(p, 'prize', '三位客人一起干杯！', 5);
      }
      return notice(p, 'brew', `${flavors[drink]}，谢谢！`, i);
    }
    case 'bead':
      return give(p, held('pearl'));
    case 'tool':
      if (p.hand) return fail(full);
      if (t.toolsAt[i] > t.elapsed) return fail('被拿走了');
      t.toolsAt[i] = t.elapsed + (gear[i].item === 'radio' ? 9 : gear[i].item === 'cloud' ? 24 : 75);
      return give(p, held(gear[i].item));
    case 'serve':
      if (p.hand) {
        return fail(full);
      }
      if (i < 2) {
        t.cups++;
      }
      return give(p, held(serving[i], i === 2 ? 8 : i < 2 ? t.cups : 1, t.elapsed));
    case 'carry': {
      if (p.hand) {
        return fail(full);
      }
      const index = t.drops.findIndex((d) => d.uid === i);
      if (index === -1) {
        return fail('已经被拿走了');
      }
      const [item] = t.drops.splice(index, 1);
      const taken = give(p, item);
      if (item.thrownBy && item.thrownBy !== p.id && t.elapsed < item.born + item.duration) {
        return notice(p, 'pass', `半空接住了${itemNames[item.item]}！`);
      }
      return taken;
    }
    case 'basket': {
      if (p.hand?.item !== 'snout' || hasBit(t.shipped, p.hand.n) || hasBit(t.sent, p.hand.n)) {
        return fail('得放一只猪鼻哨进去');
      }
      const pad = parcels[p.hand.n];
      dropAt(t, p.hand, pad, pad, ground(pad.x, pad.z) + 36, 5.1);
      t.shipped += 2 ** p.hand.n;
      p.hand = null;
      t.delivery = t.elapsed;
      t.lastBox = i;
      return notice(p, 'send', '把猪鼻哨寄到了雪线驿站', i);
    }
    case 'socket': {
      if (p.hand?.item !== 'snout' || hasBit(t.sent, p.hand.n)) {
        return fail('灯座上有一个猪鼻形凹槽');
      }
      t.sent += 2 ** p.hand.n;
      p.hand = null;
      return notice(p, 'send', '把猪鼻哨安在了灯塔上', -1);
    }
    case 'table':
      p.mood = 1;
      p.until = t.elapsed + 3600;
      t.toasts++;
      return notice(p, 'picnic', t.dishes ? '野餐开席，沿途尝过的都摆上桌啦' : '人到齐就开席，饼干管够');
    case 'deliver':
      if (p.hand?.item !== 'chicken') {
        return fail('等一份油焖鸡');
      }
      if (heatLeft(t, p.hand) < 0) {
        return fail('油焖鸡凉了，先自己吃吧');
      }
      markTaste(t, p, 3);
      p.hand = null;
      t.sunset = t.elapsed;
      if (release(t, 3)) {
        return notice(p, 'prize', '好烫！土豆拌饭也给我留一口！', 3);
      }
      return notice(p, 'eat', '今天也是油焖鸡配两碗饭', 3);
    case 'plate':
      return servePair(t, p, i);
    default:
      return fail('离得太远了');
  }
}

export function canShareTarts(p: Hiker, q: Hiker) {
  return q.id !== p.id && q.here && !q.body.ride &&
    distance(q.body, p.body) < 4.9 && Math.abs(q.body.y - p.body.y) < 4;
}
export function eat(t: Trip, p: Hiker, others: Hiker[]) {
  const h = p.hand;
  if (!h) {
    return fail('两手空空');
  }
  const i = serving.indexOf(h.item);
  if (i < 0) {
    return fail('这个不能吃');
  }
  if (t.elapsed - p.lastEat < 0.75) {
    return fail('慢点吃');
  }
  p.lastEat = t.elapsed;
  if (i === 2) {
    const seat = plates.findIndex((q, j) => distance(q, p.body) < 2.41 && !hasBit(t.plates, j));
    const friends = others
      .filter((q) => canShareTarts(p, q))
      .sort((a, b) => a.biting - b.biting);
    if (seat >= 0) {
      return servePair(t, p, seat);
    }
    // Pass round two apiece, including the server. No other person's held
    // item changes and eating the same portion twice cannot fill four seats.
    const guest = friends.find((q) => !t.diners.includes(q.id)) || (!t.diners.includes(p.id) ? p : friends[0]) || p;
    markTaste(t, guest, i);
    h.n -= 2;
    if (h.n <= 0) {
      p.hand = null;
    }
    if (guest !== p) {
      t.shared += 2;
    }
    if (t.diners.length < 4 && !t.diners.includes(guest.id)) {
      t.diners.push(guest.id);
      if (!t.trek && t.diners.length === 4 && release(t, 1)) {
        return notice(p, 'prize', '四个人分完了八个蛋挞！', 1);
      }
    }
    return notice(p, 'eat', guest !== p ? `分给 ${guest.name} 两个蛋挞` : '咔嚓！最香的就是这圈焦脆边', i);
  }
  p.hand = null;
  markTaste(t, p, i);
  if (i === 0 || i === 1) {
    p.body.rush = t.elapsed + 55;
    t.sip = t.elapsed;
    return notice(p, 'eat', `第 ${h.n} 杯 · ${itemNames[h.item]}！空中还能再跳一次`, i);
  }
  if (i === 3) {
    t.sunset = t.elapsed;
    return notice(p, 'eat', '火烧云的油焖鸡，土豆拌饭一绝！', i);
  }
  return notice(p, 'eat', i === 4 ? '椰子鸡这边多一票，先喝汤！' : '椰奶是椰奶，鸡是鸡！', i);
}
export function recipient(p: Hiker, players: Hiker[], angle: number, id = '', inView?: (q: Hiker) => boolean) {
  const { body } = p;
  let best: Hiker | undefined;
  let priority = -Infinity;
  for (const q of players) {
    if (!q.here || q.id === p.id || q.hand || q.body.ride || (id && q.id !== id)) {
      continue;
    }
    const d = distance(body, q.body);
    if (d >= 4.3 || Math.abs(q.body.y - body.y) >= 2.65) {
      continue;
    }
    const dot = ((q.body.x - body.x) * Math.sin(angle) + (q.body.z - body.z) * Math.cos(angle)) / Math.max(0.01, d);
    if (inView && (!inView(q) || (dot < -0.82 && d > 1.75))) continue;
    const score = dot - d * 0.087;
    if (score > priority) {
      best = q;
      priority = score;
    }
  }
  return best;
}
export function handOver(p: Hiker, players: Hiker[], angle: number, id = '') {
  if (!p.hand) {
    return fail('手里没有东西');
  }
  const target = recipient(p, players, angle, id);
  if (!target) {
    return fail(id ? '这位朋友走远了，或已经有东西了' : '靠近一个空手的队友');
  }
  const { hand } = p;
  if (hand.item === 'map' && p.mood === 7) {
    p.mood = -1;
    p.until = 0;
  }
  p.hand = null;
  target.hand = hand;
  return notice(p, 'pass', `把${itemNames[hand.item]}递给了 ${target.name}`);
}

// Instant throws, the charge bar, aim preview and the server must agree.
export const throwPower = (charge: number) => (charge < 0 ? 0.625 : clamp(charge));
export const aimPoint = (p: Point, yaw: number, power: number) => {
  const range = 4 + clamp(power) * 8;
  return pt(p.x + Math.sin(yaw) * range, p.z + Math.cos(yaw) * range);
};
export function landing(p: Hiker, angle: number, power: number) {
  const b = p.body;
  const len = power > 0 ? 4 + clamp(power) * 8 : 0.82;
  for (let r = len; r > 0.4; r -= 0.4) {
    const x = b.x + Math.sin(angle) * r;
    const z = b.z + Math.cos(angle) * r;
    if (legal(x, z) && obstaclesAt(z, x).every((q) => Math.hypot(q.x - x, q.z - z) > q.radius + 0.38)) {
      return pt(x, z);
    }
  }
  return pt(b.safeX, b.safeZ);
}
export function dropPosition(t: Trip, g: Drop): Point & { y: number; afloat?: boolean } {
  const leaf = g.raft && drifting(t, g);
  if (leaf) return { ...leaf, afloat: true };
  const f = clamp((t.elapsed - g.born) / g.duration);
  const w = smooth(0, 1, f);
  return {
    x: g.from.x + (g.x - g.from.x) * f,
    z: g.from.z + (g.z - g.from.z) * f,
    y: g.hi + (ground(g.x, g.z) + 0.57 - g.hi) * w + Math.sin(f * Math.PI) * (g.duration < 0.5 ? 0.16 : 3.9),
  };
}
