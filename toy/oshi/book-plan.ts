import type { Footprint } from './elevated';
import type { Point } from './world';

// Two corners of Wuxing Square. North is negative z. The archive goes behind
// the old shopfront, so neither free supply counter moves along Jiefang Road.
export const bookWalls: Footprint[] = [];
export const bookRamps = [
  { x: 11.4, z: 17, dx: 0, dz: 1, width: 3.6, y: 0 },
  { x: 20.6, z: 29, dx: 0, dz: -1, width: 3.6, y: 0 },
];
export const inBook = (x: number, z: number) => x >= 9 && x <= 23 && z >= 10 && z <= 36;
export function bookName(p: Point) {
  if (p.y < 0) return '';
  if (inBook(p.x, p.z)) return p.y > 2.7 ? '新华书店 · 二楼环廊' : '新华书店';
  if (p.x < -8.9 && p.x > -26.1 && p.z >= 8 && p.z <= 11) return '五星商业大厦';
  return '';
}
function wall(x0: number, z0: number, x1: number, z1: number, y0 = 0, y1 = 9, type = 'booksWall') {
  bookWalls.push([x0, z0, x1, z1, y1 - y0, type, y0]);
}
wall(-26, 11, -9, 40, 0, 25.4, 'trade');
wall(9, 10, 23, 36, 8.66, 26.2, 'bookRoof');
// The double-height corner shelf and a balcony over the main doors.
for (const z of [10, 35.51]) {
  wall(9, z, 13.28, z + 0.49);
  wall(18.72, z, 23, z + 0.49);
  wall(13.28, z, 18.72, z + 0.49, 3.64, z === 10 ? 4.54 : 8.66);
  // The rounded light tunnel has low shoulders and a clear, jumpable centre.
  wall(13.28, z, 13.98, z + 0.49, 2.26, 3.64, 'bookArch');
  wall(18.02, z, 18.72, z + 0.49, 2.26, 3.64, 'bookArch');
  wall(13.98, z, 18.02, z + 0.49, 3.1, 3.64, 'bookArch');
  if (z === 10) {
    wall(13.28, z, 18.72, z + 0.49, 7.98, 8.66);
    wall(13.28, z + 0.18, 18.72, z + 0.32, 4.5, 5.38, 'bookRail');
  }
}
wall(9, 10.49, 9.49, 29.98, 0, 4.52);
wall(9, 34.24, 9.49, 35.51);
wall(9, 29.98, 9.49, 34.24, 3.37, 4.52);
wall(9, 10.49, 9.49, 12, 4.52, 8.66);
wall(9, 16.4, 9.49, 29.98, 4.52, 8.66);
for (const [a, b] of [
  [12, 16.4],
  [29.98, 34.24],
]) {
  wall(9, a, 9.49, b, 7.98, 8.66);
  wall(9.18, a, 9.32, b, 4.5, 5.38, 'bookRail');
}
wall(22.51, 10.49, 23, 11.76);
wall(22.51, 16, 23, 35.51);
wall(22.51, 11.76, 23, 16, 3.37, 8.66);
// Opposed staircases give a fast diagonal through the mezzanine as well as
// two ways up to the reading gallery. The gaps on the atrium side are drops.
for (const [x, z, u, v] of [
  [9.49, 10.49, 22.51, 17],
  [9.49, 29, 22.51, 35.51],
  [15.62, 17, 18.74, 29],
]) {
  wall(x, z, u, v, 4.16, 4.5, 'slab');
}
wall(13.3, 16.8, 15.62, 16.96, 4.5, 5.45, 'bookRail');
wall(15.62, 17, 15.78, 21.8, 4.5, 5.45, 'bookRail');
wall(15.62, 24.22, 15.78, 29, 4.5, 5.45, 'bookRail');
wall(18.56, 17.05, 18.72, 28.95, 4.5, 5.45, 'bookRail');
// Low cases interrupt the straight line of fire. Tall shelving flanks the stairs.
wall(13.32, 18.65, 13.82, 22.45, 0, 2.28, 'bookStacks');
wall(18.18, 23.55, 18.68, 27.35, 0, 2.28, 'bookStacks');
wall(15.12, 21.74, 16.88, 24.26, 0, 1.02, 'bookTable');
wall(9.5, 11.75, 10.18, 15.7, 0, 3.58, 'bookStacks');
wall(21.82, 30.3, 22.5, 34.25, 0, 3.58, 'bookStacks');
wall(12.78, 13.7, 15.38, 14.62, 4.5, 5.52, 'bookTable');
wall(16.62, 31.38, 19.22, 32.3, 4.5, 5.52, 'bookTable');
wall(21.82, 11.19, 22.5, 15.8, 4.5, 7.9, 'bookStacks');
wall(9.52, 35, 13.22, 35.49, 4.5, 7.9, 'bookStacks');
wall(18.78, 35, 22.46, 35.49, 4.5, 7.9, 'bookStacks');
