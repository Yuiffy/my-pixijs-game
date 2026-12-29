// The long traverse occupies six separate north-facing valleys. Keeping
// their coordinates disjoint lets the server validate the same continuous
// ground function as the client without transmitting a terrain mesh.
import {
  OPEN,
  wide,
  start as entrance,
  peak,
  sites as meadows,
  islandHeight,
  coast as edgeDistance,
  trailGap,
} from './atlas';
import type { Point, Obstacle } from './island';

const { min, max, abs, sin, cos, floor, PI, hypot } = Math;
export const stride = 5120;
const first = -32768;
export const origin = (stage: number) => first + stride * stage;
export const inRange = (z: number) => z < -1100;
export const clamp01 = (v: number) => min(1, max(0, v));
const fade = (v: number) => v * v * (3 - 2 * v);
export const ease = (a: number, b: number, n: number) => fade(clamp01((n - a) / (b - a)));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const dayAt = (z: number) => (wide(z) ? OPEN : min(5, max(0, floor((z - first + 432) / stride))));
export const local = (z: number) => z - origin(dayAt(z));
export const sectionNames = ['追潮岬', '雨落巨杉', '睡莲泽', '丹霞天门', '星河地窟', '极光雪脊'];
export const stopNames = ['贝壳湾', '树梢营地', '萤火洲', '落日台', '月石池', '雪海渡口'];
export const leafRoutes = [[822, 1182], [], [2354, 2772], [], [], [2453, 2823]];
export const lengths = [3776, 3856, 3720, 3816, 3656, 3816];
const originalKinds = [
  ['nest', 'choir', 'flight'],
  ['herd', 'sun', 'pitch'],
  ['picnic', 'flow', 'herd'],
  ['pitch', 'flight', 'sun'],
  ['choir', 'fire', 'flow'],
  ['nest', 'picnic', 'fire'],
] as const;
export type Mystery = (typeof originalKinds)[number][number];
export const kinds: Mystery[][] = originalKinds.map((a) => [...a]);
export const siteMeters = [
  [207, 1540, 2924],
  [356, 1760, 3118],
  [493, 1482, 2960],
  [364, 1596, 3004],
  [322, 1396, 2740],
  [466, 1950, 3110],
];
export const landscapeNames = [
  ['白浪滩', '燕窝礁', '迎风花坡', '回声海螺', '高草风口', '穿云礁', '贝壳湾'],
  ['落叶径', '小鸟谷', '千根坡', '林隙天光', '蘑菇塘', '蜂蜜林', '树梢营地'],
  ['浅滩', '椰林小宴', '芦苇汊', '莲花渡', '蓝湾', '蒲绒岛', '萤火洲'],
  ['彩石河床', '石碗坡', '骆驼背', '回旋风口', '石窗', '镜石阵', '落日台'],
  ['萤石入口', '低音岩厅', '水晶泉', '提灯谷', '钟乳石林', '落星瀑布', '月石池'],
  ['冰封海湾', '雏鸟坡', '雪松坳', '最后一桌', '银色冰川', '守夜台', '雪海渡口'],
];
// Hand-placed ridgelines and elevation profiles, in metres. The three
// clearings sit among the turns instead of in a regular world grid.
const turns = [
  [
    0, 4, -38, -152, -131, -23, 54, 12, -117, -92, 1, 132, 153, 69, -85, -156, -97, -20, -56, 67, 185, 151, 56, -102,
    -132, -64, 27,
  ],
  [
    0, -62, -151, -119, 8, 112, 80, -48, -16, -95, -186, -112, 45, 121, 72, -25, -142, -134, -17, 122, 196, 115, -46,
    -7, 83, 107, 40,
  ],
  [
    0, 33, 155, 198, 58, -45, -85, 32, 97, -20, -169, -159, -27, 70, 53, -87, -17, 122, 184, 135, 2, -107, -14, -32,
    -173, -124, -25,
  ],
  [
    0, 0, 74, 169, 52, -51, 39, -38, -102, -16, -81, -155, -42, 74, 161, 7, 78, 142, -7, -182, -95, 66, 29, -116, -171,
    -57, 63,
  ],
  [
    0, -69, -116, -10, 53, -39, 20, 164, 96, -48, -153, -109, -37, 85, 164, 57, -38, -99, 8, 124, 185, 127, -21, -118,
    -65, 87, 36,
  ],
  [
    0, 36, -84, -135, -14, 96, 162, 77, -47, 85, 21, -112, -165, -41, 104, 108, 3, -104, -24, 123, 202, 160, 42, -114,
    -42, 56, 13,
  ],
];
const heights = [
  [5.5, 23, 39, 28, 73, 45, 13, 21, 36, 88, 63, 36, 22, 13],
  [21, 19, 39, 68, 109, 80, 50, 22, 65, 107, 153, 92, 113, 137],
  [1.52, 2, 1.91, 13, 7, 1.27, 8, 19, 5, 2.1, 1.62, 12, 7, 2.3],
  [25, 53, 113, 74, 26, 62, 115, 149, 86, 41, 23, 52, 116, 142],
  [94, 43, 24, 21, 42, 13, 44, 61, 32, 18, 76, 48, 21, 12],
  [13, 59, 94, 58, 113, 152, 199, 144, 115, 164, 238, 208, 248, 283],
];
function curve(list: number[], progress: number) {
  const index = clamp01(progress) * (list.length - 1);
  const j = min(list.length - 2, floor(index));
  const f = index - j;
  const a = list[j];
  const b = list[j + 1];
  const s = j ? (b - list[j - 1]) * 0.444 : 0;
  const t = j + 2 < list.length ? (list[j + 2] - a) * 0.444 : 0;
  return a + f * (s + f * (3 * (b - a) - s * 2 - t + f * (s + t - 2 * (b - a))));
}
export function center(day: number, d: number) {
  const drift = sin(d * 0.093) * 1.25 + 3.21 * sin(d * 0.048 + day * 1.87) + 7.13 * sin(d * 0.026);
  return curve(turns[day], d / lengths[day]) + drift * ease(0, 73, d) * ease(lengths[day], lengths[day] - 72, d);
}
export const pathAt = (day: number, d: number, dx = 0): Point => (day === OPEN ? entrance : { x: center(day, d) + dx, z: origin(day) + d });
export const camps = lengths.map((end, day) => pathAt(day, end));
export const clearings = siteMeters.map((sites, day) => sites.map((d, i) => ({ ...pathAt(day, d), day, i, d, kind: kinds[day][i] })),);
export type Clearing = (typeof clearings)[number][number];
// Keep the legacy six trails intact for existing saves.
kinds[OPEN] = kinds.flat();
clearings[OPEN] = meadows.map((q, i) => ({ ...q, day: OPEN, i, d: q.z, kind: kinds[OPEN][i] }));
camps[OPEN] = peak;
export function regionName(z: number) {
  if (wide(z)) return '环山原野';
  const day = dayAt(z);
  const d = z - origin(day);
  const a = siteMeters[day];
  const j =
    d < a[0] - 90
      ? 0
      : d < a[0] + 175
        ? 1
        : d < a[1] - 120
          ? 2
          : d < a[1] + 192
            ? 3
            : d < a[2] - 140
              ? 4
              : d < lengths[day] - 110
                ? 5
                : 6;
  return landscapeNames[day][j];
}
export function nearbySite(day: number, d: number) {
  const a = siteMeters[day];
  return d < (a[0] + a[1]) * 0.5 ? 0 : d < (a[1] + a[2]) * 0.5 ? 1 : 2;
}
export const spanWidth = (day: number, d: number) => 167 + 27 * sin(d * 0.0093 + day * 1.63) + 15 * sin(d * 0.0238);
export function landable(x: number, z: number) {
  if (wide(z)) return edgeDistance(x, z) > 23;
  const j = dayAt(z);
  const d = z - origin(j);
  return d > -37.5 && d < lengths[j] + 54 && abs(x - center(j, d)) < spanWidth(j, d) - 7;
}
const highSide = [-1, 1, -1, -1, 1, -1];
// Detours fork at an inviting patch of flowers and rejoin the trail. One
// side hugs a sheltered slope, the other leads to a launch ledge.
export function split(day: number, d: number) {
  const f = clamp01(d / lengths[day]);
  const wave = sin(PI * ((f * 6.9 + day * 0.22) % 1));
  const width = ease(0.22, 0.94, wave);
  const side = highSide[day] * (floor(f * 6.9 + day * 0.22) % 2 ? 1 : -1);
  return side * width * (64 + 14 * sin(d * 0.0117)) * ease(61, 214, d) * ease(lengths[day] - 61, lengths[day] - 248, d);
}
export const slopeHeight = (day: number, d: number) => {
  const wave = 1.5 * sin(d * 0.027 + day) + 0.69 * sin(d * 0.063);
  return curve(heights[day], d / lengths[day]) + (day === 2 ? 0.269 : 1) * wave;
};
export function groundInRange(x: number, z: number) {
  if (wide(z)) return islandHeight(x, z);
  const day = dayAt(z);
  const d = z - origin(day);
  const length = lengths[day];
  const mid = center(day, d);
  const dx = x - mid;
  const r = abs(dx);
  const site = clearings[day][nearbySite(day, d)];
  const ds = abs(d - site.d);
  let y = slopeHeight(day, d);
  const wind =
    2.74 * sin(d * 0.064 + x * 0.039) + 1.56 * cos(d * 0.088 - x * 0.079) + sin(d * 0.19 + x * 0.161) * 0.528;
  const hill = 0.6 + 0.28 * sin(d * 0.016 + day) + 0.12 * cos(x * 0.044 - d * 0.013);
  const inner = ease(4, 31, r);
  const rim = ease(22, 139, r);
  const shelf = sin(d * 0.0061 + day) + cos(d * 0.011 + 1.782 * day) * 0.475;
  const rise = ease(-0.41, 0.41, (shelf + 0.11) * Math.sign(dx) * highSide[day]);
  const range = day === 0 ? 46 : day === 2 ? 28 : day === 4 ? 92 : day === 5 ? 142 : 97;
  const outside = rise * range * hill - (1 - rise) * min(y - 3, range * 0.47);
  y += inner * wind * (1.04 + rim * 0.97) + outside * rim;
  if (day === 2 || day === 0) {
    const drop = ease(9, 89, r) * ease(-0.6, 0.35, -shelf * Math.sign(dx) * highSide[day]);
    const pool = (day === 2 ? -0.54 : 0.45) + 1.36 * sin(d * 0.049 + x * 0.039) + 1.14 * cos(x * 0.042 - d * 0.081);
    y = lerp(y, pool, drop);
    // Leave a raised rib of ground under the second path even when
    // it heads into the shallows. The player can wade at the waterline.
    if (drop > 0.15) y = max(y, 1.52 - ease(3.5, 14, abs(dx - split(day, d))) * 2.57);
  }
  // Blend a gently rolling saddle into the wild terrain around each puzzle.
  // All props and pickups sample this same field.
  if (ds < 149 && abs(x - site.x) < 146) {
    const rr = hypot(x - site.x, d - site.d);
    const bank = 1 - ease(47, 121, rr);
    const dome = slopeHeight(day, site.d) + ease(10, 59, rr) * (2.31 + 0.96 * sin(d * 0.13 - x * 0.1));
    y = lerp(y, dome, bank);
  }
  for (const v of [0, length]) {
    const dist = abs(d - v);
    if (dist > 93) continue;
    const blend = 1 - ease(16, 76, hypot(x - center(day, v), dist));
    y = lerp(y, slopeHeight(day, v), blend);
  }
  if (day === 2 || day === 0) {
    // The tide comes in beside the track. No submerged puzzles, awkward
    // forced swim or island-wide sheet of water hovering over the valley.
    const progress = day === 2 ? ease(27, 2.1, slopeHeight(day, d)) : ease(20, 3.3, slopeHeight(day, d));
    const beach = day === 0 ? (dx > 0 ? 1 : 0.17) : 1;
    const away = min(r, abs(dx - split(day, d)));
    const shore = day === 2 ? 6.6 + 5.84 * cos(d * 0.048 + 0.65 * Math.sign(dx)) : 11 + 5.97 * cos(d * 0.036);
    const coast = ease(shore + 2.1, shore + 12.3, away);
    const protect = ease(41, 63, hypot(x - site.x, d - site.d)) * ease(12, 26, hypot(x - camps[day].x, d - length));
    const wave = sin(d * 0.043 + x * 0.165) + 0.45 * sin(d * 0.089 - 0.07 * x);
    if (progress > 0.01 && away > 3) {
      y = lerp(y, max(-0.63, min(y, -0.55 + 0.693 * wave)), progress * beach * coast * protect);
    }
  }
  for (let k = 0; k < leafRoutes[day].length; k++) {
    const h = leafRoutes[day][k];
    if (abs(h - d) < 36) {
      const dist = hypot(x - center(day, h) - (k ? -4.84 : 4.84), d - h);
      y = lerp(y, slopeHeight(day, h), 1 - ease(9, 26, dist));
    }
  }
  const edge = min(spanWidth(day, d) - r, d + 45, length + 61 - d);
  return lerp(-9, max(day === 2 || day === 0 ? -0.38 : 1.06, y), ease(-9, 6, edge));
}
// Natural channels in three downhill faces. The line pinches towards the
// track at its ends so walkers can join or leave without crossing a ridge.
export const iceFaces = [
  [627, 886, 1],
  [2054, 2306, -1],
  [2890, 3008, 1],
];
export function iceLine(d: number) {
  for (const [a, b, side] of iceFaces) if (d >= a && d <= b) {
      return center(5, d) + side * (4.81 + 2.43 * ease(a, a + 19, d) * ease(b, b - 25, d) + 0.87 * sin(d * 0.062));
    }
  return Infinity;
}
export const onIce = (x: number, z: number) => Math.abs(x - iceLine(z - origin(5))) < 3.3;
// Path width in world metres, including the shoulder of the trail.
export function wear(x: number, z: number) {
  if (wide(z)) return trailGap(x, z) - 2.6;
  const day = dayAt(z);
  const d = z - origin(day);
  const dx = x - center(day, d);
  const gradient = (center(day, d + 1) - center(day, d - 1)) * 0.5;
  const branch = split(day, d);
  const worn = min(abs(dx) / hypot(1, gradient) - 2.26, abs(dx - branch) / hypot(1, gradient) - 1.47);
  return day === 5 ? min(worn, abs(x - iceLine(d)) / hypot(1, gradient) - 3.87) : worn;
}

export function travelRoute(from: Point, to: Point) {
  const day = dayAt(from.z);
  if (!inRange(to.z) || day !== dayAt(to.z) || !landable(to.x, to.z)) return [];
  if (day === OPEN) return [{ x: to.x, z: to.z }];
  const north = Math.sign(to.z - from.z);
  const plan: Point[] = [];
  if (abs(to.z - from.z) > 73 || hypot(to.x - from.x, to.z - from.z) > 154) {
    const n = Math.ceil(abs(to.z - from.z) / 13);
    for (let i = 0; i < n; i++) {
      const z = lerp(from.z, to.z, i / n);
      const x = center(day, z - origin(day));
      const start = ease(0, 72, abs(z - from.z));
      const end = ease(0, 62, abs(z - to.z));
      const dx = lerp(
        lerp(to.x - center(day, to.z - origin(day)), 0, end),
        from.x - center(day, from.z - origin(day)),
        1 - start,
      );
      plan.push({ x: x + dx, z: z + north * 0.01 });
    }
    plan.shift();
  }
  plan.push({ x: to.x, z: to.z });
  return plan;
}

export const stoneLimits = new Map<number, Obstacle[]>();
export function rangeBlock(x: number, z: number, radius: number, height: number) {
  const ob = { x, z, radius, height };
  for (let k = floor(z - radius - 1); k <= floor(z + radius + 1); k++) {
    const list = stoneLimits.get(k);
    if (list) list.push(ob);
    else stoneLimits.set(k, [ob]);
  }
}
