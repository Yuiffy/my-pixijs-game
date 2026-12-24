import { shore } from './river-ground';
import { riverTrace } from './river-trace';
import type { Point, Solid } from './world';

export const shafts = [
  { name: '百货北巷', x: -47, z: -83, dx: 0, dz: 1, letter: 'A', color: '#ffc56a' },
  { name: '市场西口', x: -116, z: -1, dx: 1, dz: 0, letter: 'B', color: '#6effc8' },
  { name: '东街口', x: 73, z: 0, dx: -1, dz: 0, letter: 'C', color: '#77caff' },
  { name: '曙光中路', x: -47, z: 108, dx: 0, dz: -1, letter: 'D', color: '#ff9baf' },
  { name: '龙城路桥头', x: -88, z: 86, dx: 0, dz: -1, letter: 'E', color: '#9ad9ff' },
  { name: '人民广场', x: -26, z: -155, dx: 0, dz: 1, letter: 'F', color: '#fa89cf' },
];
export const shaftHalfWidth = 2.18;
export const depth = -6;
export const entries = shafts.map((s) => ({ x: s.x - s.dx, z: s.z - s.dz, y: 0, name: `${s.letter} · ${s.name}` }));
export const landings = shafts.map((s) => ({
  x: s.x + 18 * s.dx,
  z: s.z + 18 * s.dz,
  y: depth,
  name: `${s.letter} · ${s.name}`,
}));
export const halls = [
  [-52, -85, -42, -40],
  [-64, -49, -27, -29],
  [-46, -32, -34, -7],
  [-118, -6, -60, 5],
  [-98, -15, -75, 9],
  [-71, -13, 14, 12],
  [9, -5, 75, 6],
  [21, -13, 48, 12],
  [-45, 10, -35, 27],
  [-61, 22, -32, 46],
  [-54, 43, -40, 110],
  [-65, 56, -32, 79],
  [-93, 63, -62, 74],
  [-92, 64, -84, 88],
  [-39, 29, 4, 39],
  [-7, 9, 4, 34],
  [-18, 22, 13, 45],
  [-46, -66, -22, -58],
  [-31, -157, -21, -58],
];
const spaces = new Set<number>();
const id = (x: number, z: number) => x + z * 480;
for (const [x1, z1, x2, z2] of halls) for (let x = x1; x < x2; x++) for (let z = z1; z < z2; z++) spaces.add(id(x, z));
export const inside = (x: number, z: number) => spaces.has(id(Math.floor(x), Math.floor(z)));
export const underground: Solid[] = [];
export const edges: Solid[] = [];
function piece(x: number, z: number, w: number, d: number, h: number, type: string, y = depth) {
  const solid = { x, z, w, d, h, type, y };
  if (y + h > 0) edges.push(solid);
  else underground.push(solid);
}
for (const s of shafts) {
  const { x, z, dx, dz } = s;
  for (const k of [-1, 1]) {
    const cx = x + 8 * dx + dz * k * shaftHalfWidth;
    const cz = z + 8 * dz - dx * k * shaftHalfWidth;
    piece(cx, cz, dx ? 16 : 0.27, dz ? 16 : 0.27, 7.06, 'rim');
  }
  piece(x + dx * 16.11, z + dz * 16.11, dx ? 0.24 : 4.62, dz ? 0.24 : 4.62, 2.67, 'cap', -1.61);
}
// Emit just the outside perimeter of a union of floor plates. No interior seams.
for (let z = -157; z <= 110; z++) {
  let start = 0;
  let building = false;
  for (let x = -118; x <= 75; x++) {
    const boundary = inside(x, z) !== inside(x, z - 1);
    if (boundary && !building) {
      start = x;
      building = true;
    }
    if (!boundary && building) {
      piece((x + start) / 2, z, x - start + 0.22, 0.25, 5.84, 'wall');
      building = false;
    }
  }
}
for (let x = -118; x <= 75; x++) {
  let start = 0;
  let building = false;
  for (let z = -157; z <= 110; z++) {
    const boundary = inside(x, z) !== inside(x - 1, z);
    if (boundary && !building) {
      start = z;
      building = true;
    }
    if (!boundary && building) {
      piece(x, (z + start) / 2, 0.25, z - start + 0.22, 5.84, 'wall');
      building = false;
    }
  }
}
// Sightline baffles, retail islands and load-bearing piers.
for (const x of [-65, -53, -27, -15, 9, 25, 43]) for (const z of [-6.7, 6.74]) piece(x, z, 1.04, 1.04, 5.79, 'pillar');
for (const z of [-58, -29, -18, 18, 51, 82]) for (const s of [-1, 1]) {
    const x = z === -58 ? -47 : z > 38 ? -47 : -40;
    piece(x + 3.53 * s, z, 0.83, 0.83, 5.8, 'pillar');
  }
for (const [x, z, w, d] of [
  [-89, -2, 6.1, 2.1],
  [-67, 2, 1.81, 7],
  [-56, -3, 3, 2],
  [-39, -5, 6, 2],
  [-23, 3, 8, 3],
  [-9, -2, 3, 6],
  [19, 2, 3, 3],
  [37, -3, 4, 4],
  [52, 3, 6, 2],
  [-43, -37, 11, 2],
  [-37, -24, 2, 6],
  [-50, 23, 6, 1.2],
  [-14, 34, 5, 2],
  [-42, 37, 3, 6],
  [-46, 54, 7, 1.7],
  [-55, 72, 8, 2],
  [-73, 69, 3, 2],
  [-35, 64, 4, 3],
  [-7, 29, 2, 6],
  [1, 20, 4, 3],
]) {
  piece(x, z, w, d, w > 4 ? 1.31 : 2.2, 'stack');
}
for (const [x, z] of [
  [-58, -44],
  [-84, -11],
  [-24, -8],
  [32, 7],
  [-58, 40],
  [-58, 61],
  [-79, 65],
  [7, 40],
]) piece(x, z, 6, 2.6, 3.08, 'booth');
export function slope(x: number, z: number) {
  for (const s of shafts) {
    const u = x - s.x;
    const v = z - s.z;
    const forward = u * s.dx + v * s.dz;
    if (forward < 0 || forward > 16 || Math.abs(u * s.dz - v * s.dx) > 2.18) continue;
    return (depth * forward) / 16;
  }
  return null;
}
export function level(x: number, z: number, y: number) {
  if (z >= 119) return shore(z);
  const ramp = slope(x, z);
  if (ramp !== null) return ramp;
  return y < -0.09 ? depth : 0;
}
export function undergroundName(x: number, z: number) {
  if (x > -42 && z < -57) return '龙城地下商业街';
  if (z < -15) return z < -56 ? '百货地下通道' : '冷库后巷';
  if (z >= 63 && x < -65) return '桥头地下街';
  if (z >= 49) return z >= 81 ? '曙光地道' : '旧防空洞';
  if (z > 14) return x > -27 ? '地下小吃街' : '仓储区';
  if (x > 15) return '东侧机房';
  if (x < -71) return '市场仓库';
  return '地下金街';
}
export const mines = [
  { x: -49, z: -41, y: depth, name: '冷库钻机' },
  { x: 32, z: 2, y: depth, name: '机房钻机' },
  { x: -46, z: 67, y: depth, name: '防空洞钻机' },
];
for (const q of mines) piece(q.x + 1.97, q.z, 1.82, 1.81, 3.63, 'machine');
export const lowerCrates = [
  [-45, -54],
  [-55, -40],
  [-60, -31],
  [-34, -44],
  [-42, -17],
  [-93, -9],
  [-81, 6],
  [-67, -7],
  [-57, 7],
  [-31, 0],
  [-18, 7],
  [-4, -8],
  [6, 8],
  [22, -2],
  [27, -8],
  [42, 5],
  [50, -2],
  [-42, 15],
  [-55, 33],
  [-39, 26],
  [-36, 43],
  [-59, 68],
  [-46, 75],
  [-41, 59],
  [-33, 35],
  [-11, 26],
  [8, 29],
  [-15, 42],
  [0, 14],
].map(([x, z]) => ({ x, z, y: depth }));
export function inPit(a: Point) {
  return a.z < 119 && a.y < -0.37;
}
export function surfaceTrace(a: Point, b: Point) {
  if (a.z > 123 || b.z > 123) return riverTrace(a, b);
  if (a.y >= 0 === b.y >= 0) return 1;
  const k = a.y / (a.y - b.y);
  return slope(a.x + (b.x - a.x) * k, a.z + (b.z - a.z) * k) === null ? Math.max(0.001, k) : 1;
}
