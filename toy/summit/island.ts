import { barriers } from './stands';
import { inRange, groundInRange, landable, regionName, wear } from './range';
// Distances are metres. +x is east, +z north. The renderer maps north to -Z.
export interface Point {
  x: number;
  z: number;
}
export const pt = (x: number, z: number): Point => ({ x, z });
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
export const clamp = (n: number, l = 0, h = 1) => Math.min(h, Math.max(l, n));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (l: number, r: number, n: number) => {
  const t = clamp((n - l) / (r - l));
  return t * t * (3 - 2 * t);
};
export const delta = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export const bearing = (a: Point, b: Point) => Math.atan2(b.x - a.x, b.z - a.z);
export function dice(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

export const camp = pt(0, 0);
export const court = { x: 27.4, z: 53.5, length: 14.1, width: 9.3, height: 12.48, goal: 3.57 };
export const mill = pt(-16, 130);
export const gate = pt(-26, 151);
export const farGate = pt(-26, 208);
export const hut = pt(7, 307);
export const altar = pt(5, 484);
export const summit = pt(0, 680);
export const bridge = { x: -26, a: 154, b: 205, width: 2.65 };
export const knolls = [pt(-35, 62), pt(32, 75), pt(-5, 101)];
export const glades = [pt(-48, 279), pt(48, 315), pt(-12, 354)];
export const bells = [pt(-22, 499), pt(7, 517), pt(33, 497)];
export const tones = ['#ffac39', '#7acffa', '#fd7c9e'];
export const launchers = [
  { ...pt(9, 25), to: knolls[1] },
  { ...pt(-50, 143), to: pt(-49, 224) },
  { ...pt(33, 148), to: pt(39, 222) },
  { ...pt(50, 349), to: pt(39, 421) },
  { ...pt(-51, 481), to: pt(-46, 541) },
  { ...pt(-17, 603), to: pt(2, 661) },
];
export const cables = [
  [pt(-5, 145), pt(27, 215)],
  [pt(38, 280), pt(-36, 326)],
  [pt(-29, 411), pt(39, 459)],
  [pt(34, 574), pt(-29, 616)],
];
export const drums = [
  pt(-2.7, 17),
  knolls[0],
  knolls[1],
  pt(15, 132),
  pt(-34, 236),
  pt(6, 283),
  pt(1, 365),
  pt(33, 431),
  pt(-14, 486),
  pt(11, 538),
  pt(-28, 610),
  pt(-5, 635),
];
export function cablePoint(i: number, f: number) {
  const [a, b] = cables[i];
  const j = clamp(f);
  const x = mix(a.x, b.x, j);
  const z = mix(a.z, b.z, j);
  const high = Math.max(ground(a.x, a.z), ground(b.x, b.z));
  const h = mix(high + 12, ground(b.x, b.z) + 4.7, j) + 3.5 * Math.sin(j * Math.PI);
  return { x, z, y: h };
}
export const shelters = [camp, mill, farGate, hut, altar, pt(13, 591), summit];
export const shelterNames = ['潮汐营地', '大橡树', '云索桥北', '林间汤锅', '三钟庭', '雪线驿站', '望鲸灯塔'];
export const lifts = [pt(-48, 108), pt(53, 257), pt(-47, 440), pt(-49, 552), pt(51, 615)];
export const keepsakes = [
  ['浪花螺', -39, 12, '营地西面的海崖'],
  ['风筝扣', 56, 50, '越过东侧花坡'],
  ['蜂蜜罐', -53, 115, '大橡树以西的上升气流'],
  ['云中羽', -26, 179, '两岸之间'],
  ['松脂糖', -56, 234, '过桥向西'],
  ['鹿角枝', 63, 264, '林中东坡'],
  ['蓝蘑菇', -54, 324, '幽蓝的林间小径'],
  ['橡果灯', 41, 372, '林子北口的树下'],
  ['琥珀叶', -59, 412, '枫谷西侧'],
  ['赤陶杯', 60, 449, '枫谷的朝阳坡'],
  ['青铜铃', -46, 511, '日钟背后'],
  ['冰晶花', -55, 562, '雪线前的风眼'],
  ['白绒球', 59, 622, '山腰东面的风眼'],
  ['信号旗', -38, 643, '灯塔下的大弯路'],
  ['鲸之泪', 23, 685, '灯塔东面的尽头'],
].map(([name, x, z, hint]) => ({ name: String(name), hint: String(hint), x: Number(x), z: Number(z) }));

export const region = (z: number) => {
  if (inRange(z)) return regionName(z);
  if (z < 30) {
    return '潮汐营地';
  }
  if (z < 153) {
    return '海风牧场';
  }
  if (z <= 206) {
    return '云索桥';
  }
  if (z < 384) {
    return '雾松林';
  }
  if (z < 535) {
    return '红枫谷';
  }
  if (z < 664) {
    return '雪雀岭';
  }
  return '望鲸灯塔';
};

const main = [
  camp,
  pt(0, 15),
  pt(6, 31),
  pt(3, 43),
  pt(-7, 57),
  pt(-11, 71),
  pt(-4, 88),
  knolls[2],
  pt(-9, 116),
  mill,
  pt(-23, 142),
  gate,
  pt(-26, 179),
  farGate,
  pt(-23, 221),
  pt(-12, 235),
  pt(4, 245),
  pt(12, 261),
  pt(9, 277),
  pt(0, 294),
  hut,
  pt(11, 319),
  pt(4, 337),
  glades[2],
  pt(-16, 369),
  pt(-9, 382),
  pt(-12, 397),
  pt(-25, 412),
  pt(-28, 429),
  pt(-21, 441),
  pt(0, 454),
  pt(7, 467),
  altar,
  pt(-5, 503),
  pt(-9, 523),
  pt(-3, 535),
  pt(15, 550),
  pt(31, 562),
  pt(36, 574),
  pt(30, 584),
  shelters[5],
  pt(-13, 598),
  pt(-32, 609),
  pt(-34, 622),
  pt(-24, 631),
  pt(7, 639),
  pt(25, 649),
  pt(24, 656),
  pt(9, 664),
  pt(0, 671),
  summit,
];
export const trails: Point[][] = [
  main,
  [knolls[1], pt(43, 99), pt(31, 126), launchers[2]],
  [mill, pt(-39, 138), launchers[1]],
  [mill, cables[0][0], pt(15, 132), launchers[2]],
  [main[16], pt(20, 236), cables[0][1], launchers[2].to],
  [main[1], pt(-20, 14), keepsakes[0]],
  [main[2], pt(-12, 38), pt(-29, 45), knolls[0], pt(-31, 79), pt(-18, 89), main[6]],
  [main[3], pt(14, 40), pt(27, 41), pt(41, 40), pt(46, 52), pt(42, 65), knolls[1], pt(29, 86), pt(16, 98), knolls[2]],
  [pt(46, 52), keepsakes[1]],
  [pt(27.4, 66), knolls[1]],
  [pt(-31, 79), pt(-41, 92), lifts[0], keepsakes[2], pt(-40, 125), mill],
  [main[14], pt(-39, 226), keepsakes[4], pt(-55, 251), glades[0]],
  [main[15], pt(-30, 248), pt(-38, 264), glades[0], pt(-38, 295), pt(-17, 301), hut],
  [
    main[17],
    pt(27, 254),
    pt(41, 254),
    lifts[1],
    keepsakes[5],
    pt(59, 281),
    pt(47, 293),
    glades[1],
    pt(31, 320),
    main[21],
  ],
  [main[19], pt(16, 292), pt(32, 302), glades[1]],
  [pt(-38, 295), pt(-48, 310), keepsakes[6], pt(-37, 344), glades[2]],
  [glades[1], pt(42, 335), pt(29, 349), keepsakes[7], pt(17, 379), main[25]],
  [main[26], pt(-34, 393), pt(-51, 400), keepsakes[8], pt(-51, 429), lifts[2], main[29]],
  [main[25], pt(9, 393), pt(28, 403), pt(39, 421), pt(33, 439), pt(21, 453), main[31]],
  [pt(39, 421), pt(53, 430), keepsakes[9], pt(42, 467), bells[2]],
  [altar, pt(-12, 484), bells[0], pt(-13, 512), main[34]],
  [bells[0], pt(-36, 500), keepsakes[10], pt(-39, 527), pt(-46, 541), lifts[3], keepsakes[11], pt(-38, 583), main[41]],
  [altar, pt(22, 484), bells[2], pt(25, 510), bells[1], main[34]],
  [pt(3, 441), pt(13, 443), pt(18, 449), pt(29, 454), pt(38, 461), pt(45, 468)],
  [main[33], bells[1], pt(18, 530), main[36]],
  [main[38], pt(50, 589), lifts[4], keepsakes[12], pt(45, 642), main[46]],
  [main[43], pt(-42, 634), keepsakes[13], pt(-22, 657), main[49]],
  [main[48], pt(18, 675), keepsakes[14], summit],
];
export interface Section {
  a: Point;
  b: Point;
  dx: number;
  dz: number;
  length: number;
  width: number;
}
export const sections: Section[] = [];
export const pathsByZ: Section[][] = Array.from({ length: 800 }, () => []);
trails.forEach((path, route) => path.slice(1).forEach((b, i) => {
    const a = path[i];
    const d = { a, b, dx: b.x - a.x, dz: b.z - a.z, length: distance(a, b), width: route ? 1.45 : 2.65 };
    sections.push(d);
    for (let z = Math.floor(Math.min(a.z, b.z)) - 12; z <= Math.max(a.z, b.z) + 12; z++) {
      pathsByZ[z + 50].push(d);
    }
  }),);
export const along = (s: Section, x: number, z: number) => clamp(((x - s.a.x) * s.dx + (z - s.a.z) * s.dz) / (s.length * s.length));
export const toPath = (s: Section, x: number, z: number) => {
  const t = along(s, x, z);
  const dx = s.a.x + s.dx * t - x;
  const dz = s.a.z + s.dz * t - z;
  return Math.sqrt(dx * dx + dz * dz);
};
export function trailDistance(x: number, z: number) {
  if (inRange(z)) return wear(x, z);
  let best = 100;
  const list = pathsByZ[Math.floor(z) + 50];
  if (list) {
    for (const s of list) {
      best = Math.min(best, toPath(s, x, z) - s.width);
    }
  }
  return best;
}
export const spine = (z: number) => 4 * Math.sin(z * 0.081) + 6 * Math.sin(z * 0.035);
export const half = (z: number) => (91 + 6 * Math.sin(z * 0.045) + 5 * Math.cos(z * 0.11)) *
  (0.54 + 0.46 * smooth(-33, 28, z)) *
  (1 - 0.46 * smooth(623, 707, z));
export const base = (z: number) => 7 + 21 * smooth(4, 144, z) + 27 * smooth(208, 380, z) + 19 * smooth(391, 484, z) + 68 * smooth(514, 676, z);
const { sin, cos, abs, min, max } = Math;
export const ravine = (z: number) => Math.min(smooth(154, 166, z), smooth(205, 193, z));
export function land(x: number, z: number) {
  if (inRange(z)) return groundInRange(x, z);
  const slope = smooth(0, 24, Math.hypot(x, z));
  const j = Math.min(half(z) - abs(x - spine(z)), z + 27, 713 - z);
  const rock = (sin(z * 0.17 + x * 0.11) + 0.61 * cos(z * 0.06 - x * 0.25)) * 1.3;
  const edge = smooth(17, 4, j + rock);
  const hills =
    3.5 * sin(x * 0.086 + 0.3) * cos(z * 0.062) +
    2.25 * cos(z * 0.098 - x * 0.032) +
    sin(0.13 * x + 0.16 * z) * 0.7 +
    0.55 * sin(0.24 * x - 0.097 * z);
  const tall = 15 * smooth(29, 81, abs(x)) * (0.72 + 0.28 * cos(z * 0.14 - x * 0.028)) * smooth(48, 86, z);
  const flat =
    1 -
    max(
      1 - slope,
      1 - smooth(4, 27, abs(z - 179.5) - 25.5),
      1 - smooth(12, 35, Math.hypot(x, z - 682)),
      (1 - smooth(3, 24, Math.hypot(x + 16, z - 130))) * 0.86,
      (1 - smooth(6, 30, Math.hypot(x - 5, z - 495))) * 0.8,
    );
  let surface = base(z) + (hills + tall) * flat;
  // Solid foundations keep walkable counters, seats and weighing pads level.
  const level = (cx: number, cz: number, r: number, alt: number) => {
    const d = Math.hypot(x - cx, z - cz);
    if (d < r + 9) {
      surface = mix(alt, surface, smooth(r, r + 9, d));
    }
  };
  if (z < 29) {
    level(-1, 6, 14, 7);
  }
  if (z > 28 && z < 79 && x > 0) {
    const edgeOfPitch = max(abs(x - court.x) - court.length, abs(z - court.z) - court.width);
    surface = mix(court.height, surface, smooth(2.7, 12.5, edgeOfPitch));
  }
  if (z > 96 && z < 149) {
    level(-14, 125, 11, 26.75);
  }
  if (z > 123 && z < 163) level(-37, 145, 8.92, 28);
  if (z > 200 && z < 241) level(-37, 216.5, 10.6, 28);
  if (z > 279 && z < 327) {
    level(6, 303, 11, 43.35);
  }
  if (z > 424 && z < 473) {
    level(6, 448, 9, base(448));
  }
  if (z > 447 && z < 484) {
    level(45, 468, 5.1, base(468) + 6);
  }
  if (z > 474 && z < 524) {
    level(5, 493, 7, 74);
  }
  const cut = max(ravine(z), edge);
  return mix(surface, -5 + rock, cut);
}
export const onBridge = (x: number, z: number) => z >= bridge.a && z <= bridge.b && abs(x - bridge.x) <= bridge.width;
export function ground(x: number, z: number) {
  if (onBridge(x, z)) {
    return 28 - 3.25 * sin(Math.PI * ((z - bridge.a) / (bridge.b - bridge.a)));
  }
  return land(x, z);
}
export const inside = (x: number, z: number) => (inRange(z) ? landable(x, z) : min(half(z) - abs(x - spine(z)), z + 27, 713 - z) > 18.5);
export function legal(x: number, z: number) {
  if (z >= bridge.a && z <= bridge.b) {
    return abs(x - bridge.x) < bridge.width - 0.27;
  }
  return inside(x, z);
}
// Interactions are approached on foot. A stand's taller decoration sits behind its counter.
export const stalls = [pt(-4.65, 7.62), pt(-2.69, 11.9), pt(-10.4, 123), pt(4.48, 444.37), pt(1.8, 301), pt(10.2, 301)];
export const picnic = pt(-7.5, 678);
export const plates = [pt(-19, 116.52), pt(-15, 115.52), pt(-19, 121.52), pt(-15, 120.52)];
export const dinner = pt(45, 468);
export const pearlGoal = pt(-8, 20);
export const prizes = [
  pt(-6.14, 17.6),
  pt(-16.9, 125.8),
  pt(6, 298.3),
  pt(46, 465),
  pt(4, 504),
  pt(-36.45, 214.46),
  pt(court.x, court.z + 11.61),
];
// Three open baskets can shuttle any drink independently across the gorge.
export const brewer = [-41, -37, -33].map((x) => pt(x, 142.6));
export const cableSend = brewer.map(({ x }) => pt(x, 148.7));
export const cableReceive = brewer.map(({ x }) => pt(x, 211.3));
export const callers = [-42.2, -37, -31.8].map((x) => pt(x, 217.4));
export const baskets = [pt(-4, 83), pt(-20, 141), pt(12, 319), pt(12, 480)];
// The high-altitude wind keeps freight balloons below the snow line.
// Each parcel lands on its own pad and has to be carried the last stretch.
export const parcels = prizes.map((_, i) => (i === 6 ? pt(23.2, 590.29) : pt(16.9 + (i % 3) * 2.1, 589.24 + Math.floor(i / 3) * 2.1)),);
// Position the find before the decision it supports, not at every stop.
export const supplies = [
  { ...pt(-25.7, 143.2), item: 'flare' },
  { ...pt(4.5, 9), item: 'horn' },
  { ...pt(-43.4, 146.6), item: 'lens' },
  { ...pt(16.7, 468.7), item: 'cloud' },
  { ...pt(-13, 133.3), item: 'radio' },
  { ...pt(-15.6, 133.3), item: 'radio' },
  { ...pt(-7.5, 267.4), item: 'lens' },
  { ...pt(-12.7, 493), item: 'flare' },
  { ...pt(13.5, 584.1), item: 'horn' },
] as const;
export const special = [
  ...plates,
  dinner,
  pearlGoal,
  ...prizes,
  ...brewer,
  ...cableSend,
  ...cableReceive,
  ...callers,
  ...baskets,
  ...parcels,
  ...supplies,
  ...stalls,
  picnic,
  ...launchers,
  ...launchers.map((q) => q.to),
  ...cables.flat(),
  ...drums,
  ...shelters,
  ...knolls,
  ...glades,
  ...bells,
  ...lifts,
  ...keepsakes,
  pt(-22, 134),
  pt(7, 686),
  pt(13, 309),
  gate,
  pt(-8, 0),
  pt(7, 3),
];

export interface Obstacle extends Point {
  radius: number;
  height: number;
}
export interface Growth extends Point {
  kind: 'fir' | 'maple' | 'stone' | 'shrub' | 'pine';
  scale: number;
  tint: number;
}
const obstacles: Obstacle[][] = Array.from({ length: 800 }, () => []);
export function block(x: number, z: number, radius: number, height: number) {
  const ob = { x, z, radius, height };
  for (let k = Math.floor(z - radius - 1); k <= z + radius + 1; k++) {
    obstacles[k + 50]?.push(ob);
  }
}
export const obstaclesAt = (z: number, x = 0) => (inRange(z) ? barriers(z, x) : obstacles[Math.floor(z) + 50] || []);
export const grove: Growth[] = [];
function grow() {
  const rand = dice(19372);
  for (let i = 0; i < 3930; i++) {
    const z = -16 + rand() * 715;
    const x = (rand() - 0.5) * 2 * (half(z) - 7) + spine(z);
    const forest = z >= 214 && z < 379;
    const maple = z >= 379 && z < 532;
    const snowy = z > 532;
    const meadow = z < 150;
    if (z > 149 && z < 209) {
      continue;
    }
    const draw = rand();
    if (meadow && abs(x) < 32 && draw < 0.86) {
      continue;
    }
    if (abs(x - court.x) < court.length + 4.7 && abs(z - court.z) < court.width + 5.2) {
      continue;
    }
    if (
      z > 662 ||
      Math.hypot(x, z) < 19 ||
      Math.hypot(x - 6, z - 448) < 16 ||
      Math.hypot(x - 42, z - 462) < 9 ||
      Math.hypot(x - 6, z - 303) < 15 ||
      special.some((p) => Math.hypot(p.x - x, p.z - z) < 6)
    ) {
      continue;
    }
    const kind = draw < 0.2 ? 'stone' : draw < 0.36 ? 'shrub' : maple ? 'maple' : forest || snowy ? 'fir' : 'pine';
    const scale = 0.68 + rand() * 0.87;
    const radius = kind === 'stone' ? scale * 1.1 : 0.32 * scale;
    if (
      trailDistance(x, z) < radius + (maple ? 3.3 : 1.49) ||
      obstaclesAt(z).some((p) => Math.hypot(p.x - x, p.z - z) < p.radius + radius + 1.25)
    ) {
      continue;
    }
    if ((meadow || snowy) && abs(x) < 45 && rand() < 0.63) {
      continue;
    }
    if (kind !== 'shrub') {
      block(x, z, radius, kind === 'stone' ? scale * 1.2 : scale * 6);
    }
    grove.push({ x, z, kind, scale, tint: rand() });
  }
  // Thin the sightlines to the waiting table and snowy parcel pads after
  // growth. The seeded forest and the rest of its collisions stay unchanged.
  for (const tree of grove) {
    const { x, z, kind } = tree;
    if (kind === 'shrub' || kind === 'stone') continue;
    if ((z > 573 && z < 594 && abs(x - 19) < 5) || (x > 12 && x < 42 && abs(z - (443 + (x - 4) * 0.6)) < 7)) {
      for (const row of obstacles) {
        const i = row.findIndex(q => q.x === x && q.z === z);
        if (i >= 0)row.splice(i, 1);
      }
      tree.kind = 'shrub';
      tree.scale *= 0.7;
    }
  }
  // Pine glades conceal the play field until the second bend. Leave
  // open sight lines along the path, from the hut and through the pass.
  for (const [x, z, scale] of [
    [-15.2, 15.8, 1.15],
    [-18, 19, 2.11],
    [-23, 14, 1.51],
    [-17, 26, 1.27],
    [13.7, 18.4, 1.43],
    [17, 23, 1.62],
    [21.4, 26, 1.41],
    [12.4, 31, 1.25],
    [8.49, 34.46, 1.04],
    [12.5, 36.01, 1.13],
    [41, 21, 1.4],
    [-4.6, 55.1, 1.29],
    [-8.31, 65, 1.51],
    [52, 42, 1.57],
  ]) {
    if (distance(pt(x, z), camp) < 12 || obstaclesAt(z).some((p) => Math.hypot(p.x - x, p.z - z) < p.radius + 0.8)) continue;
    block(x, z, scale * 0.314, scale * 6);
    grove.push({ x, z, scale, tint: rand() * 0.614, kind: 'pine' });
    for (let j = 0; j < 4; j++) {
      const px = x + Math.sin(j * 2.41) * 2.38;
      const pz = z + Math.cos(j * 2.41) * 2.14;
      if (trailDistance(px, pz) > 1.84) grove.push({ x: px, z: pz, scale: 0.68 + rand() * 0.725, tint: rand(), kind: 'shrub' });
    }
  }
  for (const { x, z } of plates) {
    block(x, z + 1.48, 0.824, 0.99);
    block(x, z + 2.29, 0.54, 1.38);
  }
  for (const { x, z } of baskets) {
    block(x, z + 1.36, 0.78, 2.68);
  }
  for (const { x, z } of callers) {
    block(x, z + 1.36, 0.87, 1.028);
    block(x, z + 2.58, 0.725, 1.922);
  }
  for (const z of [150.6, 209.4]) for (const x of [-43.66, -30.34]) block(x, z, 0.23, 10);
  block(-10.47, 11, 0.61, 1.71);
  block(-8, 20, 1.54, 3.2);
  block(45, 470, 1.1, 1.4);
  block(-5.7, 10.9, 2.1, 4.8);
  block(-8.3, 124.7, 1.29, 3.6);
  block(5.8, 447.5, 2.57, 4);
  block(6, 303.7, 2.68, 2.4);
  block(-9, 680.2, 1.65, 1.3);
  block(-22, 134, 1.28, 12);
  block(7, 686, 4.4, 30);
  block(0, 681.87, 1.165, 2.84);

  block(-8, 0, 2.2, 3.3);
  block(7, 3, 2.2, 3.3);
}
grow();
