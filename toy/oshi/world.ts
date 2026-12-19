import { level, inside, edges, underground, surfaceTrace, undergroundName } from './tunnel';
import { parts, tiny, origin, bedroomName } from './mini-plan';
import { district, outerBoxes, outerSpawn, outerZones, onLand } from './district';
import { expansion, links } from './elevated';
// Metres. North is -Z, east is +X, heading increases clockwise from north.
export type Point = { x: number; z: number; y: number };
export const point = (x: number, z: number, y = 0): Point => ({ x, z, y });
export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
export const range = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
export const angle = (a: Point, b: Point) => Math.atan2(b.x - a.x, a.z - b.z);
export const delta = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export const clamp = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x));
export function mixSeeds(seed: number, stream: number) {
  // The stream identifier is XORed into the seed so legacy replays stay reproducible.
  // eslint-disable-next-line no-bitwise
  return seed ^ stream;
}
export function random(seed: number) {
  seed = ((seed % 4294967296) + 4294967296) % 4294967296;
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}
export const half = 180;
export type Solid = Point & { w: number; d: number; h: number; type: string };
export const solids: Solid[] = [];
function rect(l: number, t: number, r: number, b: number, h: number, type = 'block', y = 0) {
  solids.push({ ...point((l + r) / 2, (t + b) / 2, y), w: r - l, d: b - t, h, type });
}
// Orthogonalised, compressed street plan. Jiefang runs north/south, Zhongshan across, Wuxing hooks east.
for (const r of district) rect(...r);
rect(-84, -84, -51, -61, 23);
rect(-44, -84, -10, -61, 25);
rect(7, -84, 48, -64, 17);
rect(48, -84, 84, -52, 26);
rect(-84, -52, -65, -26, 15);
rect(-84, -20, -65, -8, 11);
rect(8, -47, 30, -30, 20);
rect(30, -41, 42, -36, 20);
rect(50, -43, 60, -30, 11);
rect(69, -44, 84, -9, 23);
rect(50, -23, 60, -10, 13);
rect(-84, 9, -62, 39, 18);
rect(-53, 9, -34, 24, 11);
rect(-53, 31, -34, 40, 14);
rect(-26, 11, -9, 40, 21);
rect(-84, 49, -55, 84, 20);
rect(-48, 49, -9, 69, 12);
rect(9, 10, 23, 36, 18);
rect(32, 10, 54, 25, 23);
rect(62, 8, 84, 25, 14);
rect(32, 33, 53, 55, 16);
rect(62, 33, 79, 69, 22);
rect(10, 45, 23, 69, 11);
rect(31, 63, 54, 84, 19);
// Skywalk, stairs rise towards x=0 from either side, clear pedestrian underpass.
export const ramps = links;
links.push({ x: -35, z: 0, y: 0, dx: 1, dz: 0, width: 4.8 }, { x: 35, z: 0, y: 0, dx: -1, dz: 0, width: 4.8 });
rect(-23, -2.4, 23, 2.4, 0.48, 'bridge', 4.02);
for (const r of expansion) rect(...r);
for (const r of links) for (let i = 0; i < 30; i++) {
    const x = r.x + (i + 0.5) * 0.4 * r.dx;
    const z = r.z + (i + 0.5) * 0.4 * r.dz;
    const w = r.dx ? 0.2 : r.width / 2;
    const d = r.dz ? 0.2 : r.width / 2;
    rect(x - w, z - d, x + w, z + d, (i + 1) * 0.15, 'stair', r.y);
  }
for (const x of [-21, 21]) for (const z of [-1.9, 1.9]) rect(x - 0.34, z - 0.34, x + 0.34, z + 0.34, 4.02, 'column');
for (const [x, z] of [
  [-5, -35],
  [4, -16],
  [18, -54],
  [37, -48],
  [46, -17],
  [-42, 5],
  [-42, -5],
  [13, 5],
  [46, 5],
  [-5, 26],
  [5, 32],
  [-3, 57],
  [15, 41],
  [57, 44],
  [-36, 44],
  [-59, -37],
  [-63, 44],
  [28, 25],
  [65, -35],
]) rect(x - 1.55, z - 0.94, x + 1.55, z + 0.94, 2.48, 'stall');
for (const [x, z] of [
  [-5, 15],
  [5, 20],
  [-5, -24],
  [5, -35],
  [-15, 5],
  [-11, -5],
  [38, 5],
  [37, -5],
  [-60, 4],
  [63, 4],
  [-5, -53],
  [27, -60],
  [63, -48],
  [4, 61],
  [-59, 17],
  [-29, 59],
  [27, 50],
  [57, -3],
]) rect(x - 1.1, z - 1.1, x + 1.1, z + 1.1, 0.68, 'tree');
export const zones = [
  ...outerZones,
  ['五星街', 0, -55],
  ['解放南路', 0, 24],
  ['中山中路', -44, 0],
  ['中山西路', 53, 0],
  ['夜市', -36, 44],
  ['五星百货', -37, -39],
  ['金鱼巷', 46, -27],
  ['骑楼里', 57, 30],
  ['南口', 0, 76],
  ['五星天桥', 0, 0],
] as const;
export const exits = [
  { ...point(-78, 0), name: '百货后门' },
  { ...point(78, 0), name: '中山西路' },
  { ...point(0, 79), name: '南口车站' },
  { ...point(0, -79), name: '北口车站' },
];
export const spawns = [
  point(0, 48),
  point(-38, 0),
  point(0, -43),
  point(46, 0),
  point(-60, 28),
  point(27, 42),
  point(65, -26),
  point(0, 68),
  point(-31, -56),
  point(-6, -5),
  point(58, 59),
  point(33, -54),
];
export const caches = [
  point(-5, 38),
  point(3, 54),
  point(-4, 66),
  point(6, -44),
  point(9, -52),
  point(-4, -62),
  point(14, 0, 4.5),
  point(-16, 0, 4.5),
  point(-24, 6),
  point(-46, -5),
  point(44, -5),
  point(-57, 27),
  point(-48, 27),
  point(-36, 46),
  point(-17, 43),
  point(-51, 74),
  point(-68, 46),
  point(-65, -3),
  point(-60, -39),
  point(-47, -23),
  point(-31, -55),
  point(-50, -75),
  point(29, -53),
  point(49, -47),
  point(64, -38),
  point(46, -24),
  point(18, -26),
  point(27, 21),
  point(57, 30),
  point(71, 29),
  point(59, 55),
  point(32, 59),
  point(26, 68),
  point(70, 76),
  point(-4, 10),
  point(5, -10),
  point(-28, 19),
  point(14, 38),
  point(21, 6),
  point(-8, -25),
];
export const outerCaches = outerBoxes.map(([x, z, y]) => point(x, z, y));
export const outposts = outerSpawn.map(([x, z]) => point(x, z));
export const within = (p: Point, s: Solid, pad = 0) => Math.abs(p.x - s.x) < s.w / 2 + pad && Math.abs(p.z - s.z) < s.d / 2 + pad;
// Local broadphase for surface and collider queries.
const bins = new Map<number, Solid[]>();
const bin = (x: number, z: number) => Math.floor(x / 5) + Math.floor(z / 5) * 256;
const above = [...solids, ...edges];
const below = [...above, ...underground];
for (const s of [...below, ...parts]) {
  for (let u = Math.floor((s.x - s.w / 2 - 1.5) / 5); u <= Math.floor((s.x + s.w / 2 + 1.5) / 5); u++) {
    for (let v = Math.floor((s.z - s.d / 2 - 1.5) / 5); v <= Math.floor((s.z + s.d / 2 + 1.5) / 5); v++) {
      const k = u + v * 256;
      if (!bins.has(k)) bins.set(k, []);
      bins.get(k)!.push(s);
    }
  }
}
export const candidates = (x: number, z: number) => bins.get(bin(x, z)) || [];
export function walkable(s: Solid) {
  return s.type === 'slab' || s.type === 'bridge' || s.type === 'stair' || s.type === 'podium';
}
// Keep support and collision footprints identical at slab edges. Stair treads
// still use their own narrow run and wider crosswise margin.
export const footRadius = 0.37;
export function floor(x: number, z: number, y: number) {
  let ground = tiny(x) ? 0 : level(x, z, y);
  for (const s of candidates(x, z)) {
    const height = s.y + s.h;
    const margin = s.type === 'stair' ? 0.0001 : footRadius;
    const edge = s.type === 'stair' ? 0.371 : margin;
    if (
      height > ground &&
      height <= y + 0.31 &&
      walkable(s) &&
      Math.abs(x - s.x) <= s.w / 2 + (s.w > 1 ? edge : margin) &&
      Math.abs(z - s.z) <= s.d / 2 + (s.d > 1 ? edge : margin)
    ) ground = height;
  }
  return ground;
}
export function clear(p: Point, r = footRadius, h = 1.65) {
  if (p.y < 0 && (!inside(p.x, p.z) || level(p.x, p.z, p.y) > p.y + 0.31)) return false;
  for (const s of candidates(p.x, p.z)) {
    if (p.y >= s.y + s.h - 0.01 || p.y + h <= s.y) continue;
    if (walkable(s) && p.y + 0.31 >= s.y + s.h) continue;
    if (within(p, s, r)) return false;
  }
  return tiny(p.x) ? Math.abs(p.x - origin) <= 56 && Math.abs(p.z) <= 52 : onLand(p.x, p.z);
}
export function move(p: Point & { jumping?: boolean }, dx: number, dz: number, r = footRadius) {
  const test = point(p.x, p.z, p.y);
  // A basement approach to the back of a ramp also samples the street above.
  // Limit the total rise before changing levels, including a two-axis turn.
  // Applying the walking step to a jump would boost its arc on every tread.
  const top = p.y + (p.jumping ? 0 : 0.31);
  for (const k of ['x', 'z'] as const) {
    test[k] += k === 'x' ? dx : dz;
    const y = floor(test.x, test.z, p.y);
    test.y = Math.max(y, p.y);
    if (y <= top && clear(test, r)) {
      p[k] = test[k];
      p.y = test.y;
    } else test[k] = p[k];
  }
}
// Slab ray intersection shared by camera and combat.
export function trace(a: Point, b: Point, pad = 0) {
  let best = surfaceTrace(a, b);
  for (const s of Math.abs(a.x - b.x) + Math.abs(a.z - b.z) < 1
    ? candidates(a.x, a.z)
    : tiny(a.x)
      ? parts
      : a.y < 0 || b.y < 0
        ? below
        : above) {
    const x = s.x - s.w / 2 - pad;
    const z = s.z - s.d / 2 - pad;
    const u = s.x + s.w / 2 + pad;
    const v = s.z + s.d / 2 + pad;
    if ((a.x < x && b.x < x) || (a.x > u && b.x > u) || (a.z < z && b.z < z) || (a.z > v && b.z > v)) continue;
    const dx = b.x - a.x || 1e-8;
    const dz = b.z - a.z || 1e-8;
    const dy = b.y - a.y || 1e-8;
    const ax = (x - a.x) / dx;
    const bx = (u - a.x) / dx;
    const az = (z - a.z) / dz;
    const bz = (v - a.z) / dz;
    const ay = (s.y - pad - a.y) / dy;
    const by = (s.y + s.h + pad - a.y) / dy;
    const near = Math.max(Math.min(ax, bx), Math.min(az, bz), Math.min(ay, by), 0);
    if (near < best && near <= Math.min(Math.max(ax, bx), Math.max(az, bz), Math.max(ay, by))) best = near;
  }
  return best;
}
export const eye = (p: Point, h = 1.25) => point(p.x, p.z, p.y + h);
export const visible = (a: Point, b: Point) => trace(eye(a), eye(b)) >= 1;
export function zone(p: Point) {
  if (tiny(p.x)) return bedroomName(p.x, p.z, p.y);
  if (p.y < -0.1) return undergroundName(p.x, p.z);
  if (p.x >= -57 && p.x <= -11 && p.z >= -52 && p.z <= -26) return p.y > 7.5 ? '百货天台' : p.y > 2.6 ? '百货二楼' : '百货中庭';
  if (p.z >= -22 && p.z <= -10 && p.x > 11 && p.x < 42) return p.y > 2 ? '东侧停车楼顶' : '地下车库';
  if (p.y > 3 && p.z < -3) return p.x < -14 ? '西侧连廊' : '空中步道';
  let result = '';
  let best = Infinity;
  for (const [name, x, z] of zones) {
    const d = (p.x - x) ** 2 + (p.z - z) ** 2;
    if (d < best) {
      best = d;
      result = name;
    }
  }
  return result;
}

export const stores = [
  {
    ...point(-7.55, 21.875),
    name: '带哥螺蛳粉',
    bonus: '加辣加蛋 · 生命上限 +35',
    tile: 0,
    face: 1,
    color: '#ff7152',
  },
  { ...point(7.55, 13.25), name: '表莲华', bonus: '应急药箱 · 急救包 +2', tile: 1, face: -1, color: '#6ee9ff' },
  {
    ...point(6.55, -38.5),
    name: '灰柳饼家',
    bonus: '现烤面包 · 体力恢复加快',
    tile: 3,
    face: -1,
    color: '#ffc358',
  },
];

export const circuits = [
  { ...point(-26, -39), name: '百货中庭' },
  { ...point(24, -14), name: '东停车楼' },
  { ...point(-42, -17, 4.5), name: '西侧机房' },
];
export const vault = { ...point(-35, -30, 9), name: '天台金库' };
export const premium = [
  point(-41, -36),
  point(-47, -29),
  point(-31, -47),
  point(-50, -33, 4.5),
  point(-37, -50.7, 4.5),
  point(-15, -42, 4.5),
  point(-54, -30, 9),
  point(-33, -17, 4.5),
  point(-4, -20, 4.5),
  point(13, -17, 4.5),
  point(39, -13, 4.5),
  point(32, -18),
  point(17, -19),
];
