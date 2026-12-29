import type { Footprint, links } from './elevated';

// A pair of catwalks look down into the open aisle. The ends meet above
// both entrances. Center gaps in the guard rails are deliberate drop points.
export const marketStairs: typeof links = [
  { x: -125.78, z: 72, dx: 0, dz: -1, width: 3.29, y: 0 },
  { x: -102.5, z: 54, dx: 0, dz: 1, width: 3.84, y: 0 },
];
// At the north mouth the monument frames a narrow passage. Shuguang
// West itself bends off to the west. Keep the two routes independently open.
export const westArch = { x: -128, z: 9.4, pier: 2.78, clearance: 4.63 };
const { x: ax, z: az, pier, clearance } = westArch;
export const marketPlan: Footprint[] = [
  [ax - 3.34, az - 0.62, ax + 3.34, az + 0.62, 6.41, 'fixture', clearance],
  [-125, 39, -114.8, 39.455, 4.5, 'fixture', 0],
  [-124.6, 39.45, -122, 39.894, 3.51, 'fixture', 0],
  [-119.06, 39.45, -115.4, 39.766, 2.072, 'fixture', 0],
  [-122, 39.45, -117.8, 42.246, 4.72, 'fixture', 4.38],
  [-124.98, 39, -114.89, 39.6, 7.35, 'fixture', 4.48],
];
for (const side of [-1, 1]) {
  const u = ax + side * pier;
  marketPlan.push([u - 0.54, az - 0.67, u + 0.54, az + 0.67, clearance, 'fixture', 0]);
}
for (const [l, t, r, b] of [
  [-124, 52, -118, 78],
  [-112, 52, -106, 78],
  [-118, 52, -112, 57],
  [-118, 73, -112, 78],
  [-127.43, 55, -124, 60],
  [-106, 66, -100.58, 71],
]) marketPlan.push([l, t, r, b, 0.165, 'marketWalk', 4.335]);
for (const [x, z, w, d] of [
  [-115, 52.11, 12, 0.22],
  [-115, 77.89, 12, 0.22],
  [-118.1, 60, 0.21, 6],
  [-118.1, 70, 0.21, 6],
  [-111.9, 60, 0.21, 6],
  [-111.9, 70, 0.21, 6],
  [-123.87, 65, 0.22, 8],
  [-106.13, 60, 0.22, 11],
  [-127.32, 57.5, 0.21, 5],
  [-100.69, 68.5, 0.21, 5],
]) marketPlan.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2, 1, 'bazaarRail', 4.5]);
for (const x of [-123, -107]) for (const z of [53, 64, 77]) marketPlan.push([x - 0.26, z - 0.26, x + 0.26, z + 0.26, 4.335, 'marketPost', 0]);
for (const [x, z, w, d, h] of [
  [-120.4, 60, 2, 2, 1.35],
  [-108.2, 72, 2.3, 1.1, 1.23],
  [-116, 54, 3, 1.23, 1.48],
]) {
  marketPlan.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2, h, 'baskets', 4.5]);
}

// Portable awnings along the outer route. The offsets leave the line of
// the western stair, supply crates and the market's centre aisle free.
export const waypost = { x: -116.4, z: 24.737 };
marketPlan.push([waypost.x - 0.15, waypost.z - 0.15, waypost.x + 0.15, waypost.z + 0.15, 5.58, 'fixture', 0]);
export const barrows: [number, number, number][] = [
  [-133.77, 21.39, 0],
  [-138.335, 21.39, 0],
  [-136.42, 27.24, 2],
  [-142.43, 14.25, -1],
  [-142.43, 32.11, -1],
  [-134.44, 39.81, 0],
  [-132.032, 53.82, 1],
  [-132.032, 59.59, 1],
  [-132.032, 69.86, 1],
  [-105.23, 42.596, 0],
  [-101.037, 42.596, 0],
];
for (const [x, z, axis] of barrows) {
  const u = Math.abs(axis) === 1 ? 0.703 : 1.52;
  const v = Math.abs(axis) === 1 ? 1.52 : 0.703;
  marketPlan.push([x - u, z - v, x + u, z + v, 1.271, 'fixture', 0]);
  marketPlan.push([x - 1.715, z - 1.715, x + 1.715, z + 1.715, 0.726, 'fixture', 2.418]);
}

// Coordinates belong to the carts on the two sides of the through aisle.
// Share the placement with the steam emitter and the four-light night rig.
export const counters = [
  '五色糯米饭', '熟食烧卤', '酸嘢', '五彩木薯羹', '水油堆',
  '鸭脚煲', '鲜肉卷粉', '马蹄糕', '凉拌牛杂', '粉饺',
].map((name, i) => ({
  name,
  x: i < 5 ? -121 : -109,
  z: 55 + (i % 5) * 5,
  side: i < 5 ? 1 : -1,
  hot: [0, 3, 4, 5, 6, 9].includes(i),
}));
