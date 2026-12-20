import type { Footprint, links } from './elevated';

// A pair of catwalks look down into the open aisle. The ends meet above
// both entrances. Center gaps in the guard rails are deliberate drop points.
export const marketStairs: typeof links = [
  { x: -125.78, z: 72, dx: 0, dz: -1, width: 3.29, y: 0 },
  { x: -102.5, z: 54, dx: 0, dz: 1, width: 3.84, y: 0 },
];
export const marketPlan: Footprint[] = [];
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
