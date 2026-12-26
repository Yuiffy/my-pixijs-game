export type StudioPoint = { x: number; z: number };
export type StudioBlock = { l: number; r: number; n: number; s: number; h: number };

// Metres, +Z into the shop. x>0 is the left side as seen from the street.
export const studioSpawn = { x: 1.4, y: 1.56, z: -10, yaw: -0.14 };
export const studioCounter = { x: -2.24, y: 0.965, z: 3.18 };
export const studioCamera = { x: 0, y: 1.24, z: 8.33 };
export const studioSeat = { x: 0, y: 0.49, z: 12.6 };
export const studioSink = { x: 0, y: 0.91, z: 18.55 };
export const studioWish = { x: 0, y: 1.025, z: 30.552 };
export const studioExit = { x: 0, y: 0, z: 29.6 };
export const studioDoor = { x: 0, z: 22.3 };
export const studioBlocks: StudioBlock[] = [];

function wall(l: number, r: number, n: number, s: number, h = 3.35) {
  studioBlocks.push({ l, r, n, s, h });
}
function footprint(x: number, z: number, w: number, d: number, h = 3.35) {
  wall(x - w / 2, x + w / 2, z - d / 2, z + d / 2, h);
}
wall(-5.65, -5.4, -11.5, 30.8);
wall(5.4, 5.65, -11.5, 30.8);
wall(-5.65, 5.65, -11.5, -11.2);
wall(-5.65, 5.65, 30.5, 30.8);
for (const side of [-1, 1]) {
  // Arcades, street-facing windows, inner door and the two darkroom entrances.
  footprint(4.25 * side, -7.96, 2.3, 6.48);
  footprint(2.84 * side, -2.51, 0.68, 0.68);
  footprint(3.35 * side, 0, 4.1, 0.23);
  footprint(3.37 * side, 6, 4.06, 0.22);
  footprint(5.015 * side, 15.5, 0.77, 0.22);
  footprint(3.33 * side, 22.3, 4.14, 0.21);
  footprint(4.05 * side, 26.4, 2.7, 8.2);
  // Shallow cabinets and the two standing soft boxes.
  footprint(5.05 * side, 10.46, 0.7, 6.83, 1.54);
  footprint(5.05 * side, 18.87, 0.7, 4.88, 1.01);
  footprint(side * 1.864, 10.86, 0.606, 0.606, 2.25);
}
wall(-2.69, 2.69, 15.39, 15.61);
wall(-4.58, -1.37, 2.6, 3.76, 0.96);
wall(-5.4, -4.83, 0.69, 5.32, 1.96);
wall(4.43, 5.4, 1.12, 4.92, 1.06);
footprint(studioCamera.x, studioCamera.z, 0.68, 0.68, 1.34);
footprint(studioSeat.x, studioSeat.z, 0.56, 0.56, 0.51);
wall(-2.224, 2.224, 14.13, 14.51, 2.84);
wall(-1.65, 1.65, 17.94, 19.25, studioSink.y);
wall(-2.61, -1.66, 24.31, 26.14, 1.34);
wall(1.8, 2.7, 26.95, 29.45, 1.6);
wall(4.26, 5.4, -3.81, -0.84, 1.24);
wall(-5.4, -4.17, -3.68, -1.09, 1.22);

export function studioClear(x: number, z: number, radius = 0.28) {
  if (x < -5.4 || x > 5.4 || z < -11.2 || z > 30.5) return false;
  for (const b of studioBlocks) {
    if (x > b.l - radius && x < b.r + radius && z > b.n - radius && z < b.s + radius) return false;
  }
  return true;
}

// The eye ray ignores low tables. Use a non-zero radius to test the entire
// walking corridor, including the bases of stands and chairs.
export function studioSight(a: StudioPoint, b: StudioPoint, radius = 0, height = radius ? 0 : 1.4) {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  for (const obstacle of studioBlocks) {
    if (obstacle.h < height) continue;
    let lo = 0;
    let hi = 1;
    if (Math.abs(dx) < 1e-9) {
      if (a.x < obstacle.l - radius || a.x > obstacle.r + radius) continue;
    } else {
      const l = (obstacle.l - radius - a.x) / dx;
      const r = (obstacle.r + radius - a.x) / dx;
      lo = Math.max(lo, Math.min(l, r));
      hi = Math.min(hi, Math.max(l, r));
      if (lo > hi) continue;
    }
    if (Math.abs(dz) < 1e-9) {
      if (a.z < obstacle.n - radius || a.z > obstacle.s + radius) continue;
    } else {
      const n = (obstacle.n - radius - a.z) / dz;
      const s = (obstacle.s + radius - a.z) / dz;
      lo = Math.max(lo, Math.min(n, s));
      hi = Math.min(hi, Math.max(n, s));
    }
    if (lo <= hi) return false;
  }
  return true;
}
