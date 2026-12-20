import type { Footprint } from './elevated';

// Recess the ground floor into each of the original lots. The three shaded
// walks open directly onto the street, including around both western bends.
const arcadeLots = [
  { west: 32, north: 33, east: 53, south: 55, porches: [1, 2] },
  { west: 62, north: 33, east: 79, south: 69, porches: [3] },
  { west: 31, north: 63, east: 54, south: 84, porches: [0, 1] },
];
export const inArcade = (x: number, z: number) => arcadeLots.some((l) => x >= l.west && x <= l.east && z >= l.north && z <= l.south);
export const arcadeWalls: Footprint[] = [];
export const eaves = 4.23;
const porch = 3.58;

type Rect = { west: number; north: number; east: number; south: number };
// Clockwise from north. u follows a reader's right. d is measured inwards.
export function fascia({ west, north, east, south }: Rect, side: number) {
  const x = [(west + east) / 2, east, (west + east) / 2, west][side];
  const z = [north, (north + south) / 2, south, (north + south) / 2][side];
  const dx = [0, 1, 0, -1][side];
  const dz = [-1, 0, 1, 0][side];
  const w = side % 2 ? south - north : east - west;
  const n = Math.round(w / 5.3);
  return {
    w,
    n,
    step: (w - 0.9) / n,
    angle: [Math.PI, Math.PI / 2, 0, -Math.PI / 2][side],
    X: (u: number, d: number) => x + u * dz - d * dx,
    Z: (u: number, d: number) => z - u * dx - d * dz,
  };
}

export const arcades = arcadeLots.map((lot, id) => {
  const { west, east, north, south, porches } = lot;
  const inset = (s: number) => (porches.includes(s) ? porch : 0.183);
  const core = { west: west + inset(3), east: east - inset(1), north: north + inset(0), south: south - inset(2) };
  const roof = [10.86, 10.43, 10.72][id];
  // The edge of the shop hoods sits below the upper storey's plasterwork.
  const soffit = 3.828;
  arcadeWalls.push([core.west, core.north, core.east, core.south, eaves, 'arcadeShop', 0]);
  arcadeWalls.push([west, north, east, south, roof - soffit, 'arcadeHouse', soffit]);
  const posts: { x: number; z: number }[] = [];
  for (const side of porches) {
    const { X, Z, step, n } = fascia(lot, side);
    for (let i = 0; i <= n; i++) {
      const u = (i - n / 2) * step;
      const x = X(u, 0.45);
      const z = Z(u, 0.45);
      if (posts.some((p) => Math.hypot(p.x - x, p.z - z) < 0.01)) continue;
      posts.push({ x, z });
      arcadeWalls.push([x - 0.361, z - 0.361, x + 0.361, z + 0.361, eaves, 'arcadePost', 0]);
    }
    // The 3.14 m soffit clears a running jump. Camera rays still stop on the
    // curved masonry, even as the camera swings across the colonnade.
    const a = X((-n * step) / 2, 0.061);
    const b = Z((-n * step) / 2, 0.061);
    const c = X((n * step) / 2, 2.026);
    const d = Z((n * step) / 2, 2.026);
    arcadeWalls.push([
      Math.min(a, c),
      Math.min(b, d),
      Math.max(a, c),
      Math.max(b, d),
      eaves - 3.14,
      'arcadeArch',
      3.14,
    ]);
  }
  return { ...lot, id, core, roof, posts };
});
