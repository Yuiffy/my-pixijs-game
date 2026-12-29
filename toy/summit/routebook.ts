import { OPEN, fires, stopPoints, xy, boat, paths } from './atlas';
import { camps, clearings, kinds, lengths, pathAt, siteMeters, split, type Mystery } from './range';
import { ports } from './leafride';
import type { Point } from './island';
import type { Item } from './things';

export const wild = (w?: Voyage | null): w is Voyage & { day: 0 | 1 | 2 | 3 | 4 | 5 | 7 } => !!w && (w.day < lengths.length || w.day === OPEN);
export const namesOfSites: Record<Mystery, string> = {
  nest: '把蛋送回巢',
  choir: '让三枚海螺和鸣',
  flight: '穿过风洞',
  herd: '带雏鸟回家',
  sun: '把光送回花心',
  pitch: '松果投篮',
  picnic: '树桩上的招待',
  flow: '引水开花',
  fire: '萤火接力',
};
export const clues: Record<Mystery, string> = {
  nest: '彩蛋散落在巢的两边。把蛋放回同花纹的巢，轻放也可以。',
  choir: '三只螺壳一起亮的时候，听一听。人和放下的东西都有重量。',
  flight: '靠近花心借风飞起。风里有三团发光的种子，一个人飞一圈或分头去。',
  herd: '小不点在树丛边等你。靠近招招手，带它回中央铺着干草的巢。每只鸟只跟一个人。',
  sun: '扳动三面晶石，把每一道金光转向中间的花。可以让同伴站在高处看。',
  pitch: '地上的松果可以抛。瞄准三朵张着嘴的花，站在圆石旁最合适。',
  picnic: '三位客人的口味不同。按他们的心愿送上饮料，摆错了随时可以换。',
  flow: '踩下圆石，水会流向这朵花和相连的一朵花，也会把原有的水截住。让四朵一起开。',
  fire: '在蓝色的大花里捧起萤火，趁它还亮，把三株灯笼草点亮。每株亮一分钟。',
};
export const jobIcons: Record<Mystery, string> = {
  nest: 'food',
  choir: 'sound',
  flight: 'up',
  herd: 'team',
  sun: 'lens',
  pitch: 'target',
  picnic: 'tea',
  flow: 'swap',
  fire: 'flare',
};
export const badgeColors = [0xffbf42, 0x49d0bb, 0xff7352, 0x927dea];
export const hereBit = (mask: number, j: number) => Math.floor(mask / 2 ** j) % 2 === 1;
export const addBit = (mask: number, j: number) => (hereBit(mask, j) ? mask : mask + 2 ** j);
export const flipBit = (mask: number, j: number) => (hereBit(mask, j) ? mask - 2 ** j : mask + 2 ** j);
export const doneCount = (mask: number) => mask.toString(2).split('1').length - 1;
export const campReady = (w: Voyage) => w.docked && doneCount(w.marks) >= 2;
export const nightfall = (day: number) => day === 4;
export const segments = lengths.length;
export function beginning(day = 0, seed = 1, now = 0, previous: number[] = []) {
  return {
    day,
    previous,
    started: now,
    marks: 0,
    docked: false,
    sailAt: -120,
    found: 1, // start, three clearings, three lookouts and camp
    stock: {} as Record<number, number>,
    tasks: (kinds[day] || []).map((kind, i) => ({
      bits: kind === 'flow' ? [3, 9, 10, 12][Math.abs(seed + i) % 4] : 0,
      state:
        kind === 'sun'
          ? [1 + (seed % 5), 2 + (Math.floor(seed / 7) % 4), 1 + (Math.floor(seed / 31) % 5)]
          : [-1, -1, -1],
      since: -100,
      times: [-100, -100, -100],
      people: ['', '', ''],
      win: -100,
    })),
    toss: null as (Point & { from: Point; y: number; at: number }) | null,
  };
}
export type Voyage = ReturnType<typeof beginning>;
export type Puzzle = Voyage['tasks'][number];
export const isSolved = (w: Voyage, i: number) => hereBit(w.marks, i);
export type Device =
  | 'stock'
  | 'nest'
  | 'choir'
  | 'flight'
  | 'herd'
  | 'sun'
  | 'pitch'
  | 'picnic'
  | 'flow'
  | 'fire'
  | 'home'
  | 'reclaim'
  | 'leaf'
  | 'camp';
export interface Find extends Point {
  id: number;
  device: Device;
  area: number;
  slot: number;
  item?: Item;
}
export const centers = lengths.map((end, day) => {
  const [a, b, c] = siteMeters[day];
  return [0, a - 25, (a + b) / 2, b - 25, (b + c) / 2, c - 25, (c + end) / 2, end - 12].map((d) => pathAt(day, d));
});
export function anchorFor(day: number, spot: number) {
  return spot % 2 && spot < 7 ? clearings[day][(spot - 1) / 2] : centers[day][spot];
}
export const hub = (day: number, i: number) => ({ x: clearings[day][i].x, z: clearings[day][i].z + 6 });
export const devices = lengths.map((end, day) => {
  const list: Find[] = [];
  const add = (q: Point, device: Device, area = -1, slot = 0, item?: Item) => list.push({ ...q, device, area, slot, item, id: list.length });
  const supply = (item: Item, d: number, dx: number) => add(pathAt(day, d, dx), 'stock', -1, 0, item);
  // Place both receivers within reach of the same group, before it has to
  // choose a branch. At the overlooks the stump sits off the narrower trail.
  const pair = (d: number, edge: number) => {
    supply('radio', d, edge);
    supply('radio', d + 5.95, edge); // Separate 2.85 m interaction radii.
  };
  const overlook = (item: Item, d: number, offset: number) => supply(item, d, split(day, d) + offset);
  switch (day) {
    case 0:
      supply('horn', 8, 4.11);
      overlook('juice', 270, -2.99);
      pair(570, -3.46); // split before the launch flower and the boat
      overlook('lens', 2611, -2.8); // sea lookout beside the second updraft
      break;
    case 1:
      overlook('tea', 1862, -2.8);
      overlook('cloud', 2395, 2.8); // back down from the raised forest track
      supply('flare', 2939, 4); // collect the team before the pitch
      break;
    case 2:
      pair(327, -3.4); // one scout can read orders and call down to the drinks
      overlook('horn', 2255, 2.8); // gather the party before the leaf crossing
      break;
    case 3:
      supply('juice', 477, 3.04);
      overlook('lens', 1011, -2.99);
      supply('flare', 1687, -3.75);
      overlook('cloud', 2650, -2.99);
      break;
    case 4:
      supply('horn', 8, 4.11);
      supply('cloud', 607, -4);
      overlook('tea', 1428, -2.8);
      break;
    case 5:
      pair(1628, 3.6); // fork above the last picnic
      supply('horn', 2384, 3.57); // reassemble for the last crossing
      overlook('flare', 3451, -2.8); // the last lookout before camp
      break;
    default:
      break;
  }
  for (const site of clearings[day]) {
    const { i, kind } = site;
    const loc = (x: number, z: number): Point => ({ x: site.x + x, z: site.z + z });
    const fixture = (x: number, z: number, slot: number) => add(loc(x, z), kind, i, slot);
    const take = (item: Item, x: number, z: number, slot = 0) => add(loc(x, z), 'stock', i, slot, item);
    add(hub(day, i), kind === 'herd' ? 'home' : 'reclaim', i);
    switch (kind) {
      case 'nest':
        fixture(-6.4, -1.4, 0);
        fixture(6.4, -1.4, 1);
        take('egg', 19, 6, 0);
        take('egg', -18, 8, 1);
        break;
      case 'choir':
        fixture(-14, -4, 0);
        fixture(0, 13, 1);
        fixture(14, -4, 2);
        take('stone', -10, -9);
        take('stone', 10, -9);
        take('stone', -6, 11);
        break;
      case 'flight':
        fixture(-27, -8, 0);
        fixture(25, -7, 1);
        fixture(0, 29, 2);
        break;
      case 'herd':
        fixture(-31, 7, 0);
        fixture(15, -29, 1);
        fixture(32, 22, 2);
        break;
      case 'sun':
        fixture(-26, 6, 0);
        fixture(0, -20, 1);
        fixture(26, 6, 2);
        break;
      case 'pitch':
        for (let j = 0; j < 3; j++) {
          const x = (j - 1) * 14;
          fixture(x, 12 - Math.abs(j - 1) * 9, j);
          take('cone', x, 3 - Math.abs(j - 1) * 9, j);
        }
        break;
      case 'picnic':
        for (let j = 0; j < 3; j++) {
          // Leave a lane between the tables where the path cuts diagonally
          // through the glade. The second picnic faces the opposite slope.
          fixture((day === 2 ? [-8.74, 3.52, 11.25] : [-11.25, -3.52, 8.74])[j], 1.1, j);
          take((['tea', 'juice', 'milk'] as const)[j], [-23, 0, 24][j], [-17, -20, -17][j], j);
        }
        break;
      case 'flow':
        for (let j = 0; j < 4; j++) fixture((j - 1.5) * 9, 0, j);
        break;
      case 'fire':
        fixture(-29, 9, 0);
        fixture(-4, 36, 1);
        fixture(31, 0, 2);
        take('ember', 0, -14);
        break;
      default:
        break;
    }
  }
  add(camps[day], 'camp');
  if (ports[day].length) add(ports[day][0], 'leaf');
  return list;
});
centers[OPEN] = stopPoints;
const worldProps: Find[] = [];
function addOpen(q: Point, device: Device, area = -1, slot = 0, item?: Item) {
  worldProps.push({ x: q.x, z: q.z, device, area, slot, item, id: worldProps.length });
}
for (const site of clearings[OPEN]) {
  const home = Math.floor(site.i / 3);
  const slot = site.i % 3;
  const old = clearings[home][slot];
  for (const q of devices[home]) if (q.area === slot) addOpen({ x: site.x + q.x - old.x, z: site.z + q.z - old.z }, q.device, site.i, q.slot, q.item);
}
fires.forEach((q, i) => addOpen(q, 'camp', -1, i));
addOpen(boat[0], 'leaf');
const cache = (q: Point, item: Item, offset = 4) => addOpen({ x: q.x + offset, z: q.z }, 'stock', -1, 0, item);
cache(xy(0, -1442), 'horn');
for (const j of [0, 10, 27]) {
  const points = paths[j];
  const a = points[Math.floor(points.length * 0.78)];
  cache(a, 'radio', -5);
  cache(a, 'radio', -11);
}
for (const [i, item] of [
  [2, 'lens'],
  [3, 'tea'],
  [5, 'cloud'],
  [6, 'horn'],
  [9, 'lens'],
  [11, 'flare'],
  [13, 'cloud'],
  [14, 'tea'],
  [16, 'flare'],
] as const) {
  const q = clearings[OPEN][i];
  const path =
    paths.find((row) => Math.hypot(row[0].x - q.x, row[0].z - q.z) < 1) ??
    paths.find((row) => Math.hypot(row[row.length - 1].x - q.x, row[row.length - 1].z - q.z) < 1)!;
  const k = Math.abs(path[0].z - q.z) < 1 ? 2 : path.length - 3;
  cache(path[k], item, 5);
}
devices[OPEN] = worldProps;
export const mechanics = clearings.map((sites, day) => sites.map((q) => devices[day].filter((o) => o.area === q.i && o.device === q.kind)),);
// The routes are authored in metres. They sit off the walking line so a
// hiker who ignores a shortcut can still walk the entire main trail.
export type Spring = Point & {
  type: 'air' | 'cap' | 'draft' | 'echo';
  power: number;
  to?: Point;
  hue?: number;
};
export const springs = lengths.map((_, day) => {
  const row: Spring[] = [];
  const up = (d: number, dx: number, power: number) => row.push({ ...pathAt(day, d, dx), type: 'air', power });
  const caps = (notes: [number, number][]) => {
    const ps = notes.map(([d, offset]) => pathAt(day, d, offset));
    ps.forEach((p, i) => row.push({ ...p, type: 'cap', power: ps[i + 1] ? 17.4 : 23.1, to: ps[i + 1] }));
  };
  const winds = (d: number, side: number, steps: number[]) => {
    up(d, side * 6.5, 25);
    for (const next of steps) row.push({ ...pathAt(day, next, side * 6.3), type: 'draft', power: 7.6 });
  };
  const cave = (side: number, steps: number[]) => {
    steps.forEach((d, i) => row.push({ ...pathAt(day, d, side * (5.89 + 0.86 * Math.sin(i * 1.71))), type: 'echo', power: 2.76, hue: i }),);
  };
  switch (day) {
    case 0: // Three cliffs where you can soar down to the surf.
      up(617, -5.38, 27);
      up(2606, 5.67, 26);
      up(3350, 5.12, 28);
      break;
    case 1: // Red caps spring in pairs first, then climb in zig-zags.
      caps([
        [78, -5.1],
        [91, -7.2],
      ]);
      caps([
        [709, 5.4],
        [725, 10],
        [741, 8.2],
        [757, 6.48],
        [778, 9.4],
      ]);
      caps([
        [1210, -6.5],
        [1228, -11],
        [1249, -12],
        [1263, -6.35],
      ]);
      caps([
        [2550, 6.31],
        [2563, 10],
        [2579, 7],
        [2594, 5.9],
        [2606, 9],
        [2620, 14],
        [2636, 8.7],
      ]);
      caps([
        [3253, -5.65],
        [3270, -7.69],
        [3288, -7.52],
        [3307, -5.47],
      ]);
      break;
    case 2: // Only two breezes through the reeds, beside the wetlands.
      up(1009, 5.82, 19.3);
      up(2163, 6.3, 18.51);
      break;
    case 3: // Look for petals spiralling above the orange rock.
      winds(682, -1, [709, 740, 772, 799, 825, 852, 882, 917, 949]);
      winds(2098, 1, [2119, 2140, 2163, 2188, 2214, 2242, 2272, 2306, 2332]);
      winds(2442, -1, [2473, 2507, 2533, 2554, 2574, 2598]);
      break;
    case 4: // A detour lit and sounded by the passing party.
      cave(-1, [117, 130, 146, 161, 178]);
      cave(1, [924, 936, 950, 968, 987, 1005, 1022]);
      cave(-1, [1787, 1801, 1816, 1831, 1846, 1860, 1874, 1889, 1903]);
      cave(1, [2255, 2268, 2283, 2300, 2318, 2337, 2358, 2379]);
      cave(-1, [3191, 3205, 3220, 3237, 3254, 3272]);
      break;
    default:
      // The last pass is bare except for the natural ice runs below.
      break;
  }
  for (const [i, s] of clearings[day].entries()) if (s.kind === 'flight') {
      for (const q of mechanics[day][i]) row.push({ x: q.x, z: q.z, type: 'air', power: 20.61 });
    }
  return row;
});

springs[OPEN] = devices[OPEN].filter((q) => q.device === 'flight').map((q) => ({ ...q, type: 'air', power: 20.61 }));
for (const i of [2, 7, 19, 31, 42]) {
  const row = paths[i];
  const at = Math.floor(row.length / 2);
  const q = row[at];
  springs[OPEN].push({ ...q, x: q.x + 6, type: i === 7 ? 'cap' : i === 31 ? 'echo' : 'air', power: i === 31 ? 5 : 24 });
}
