import type { Solid } from './world';
import type { links } from './elevated';

// A quarter of a circle, tangent to the spine running down to Zhongshan Road.
// The inside edge of the balcony has occasional openings to drop to the shops.
export const radius = 42;
export const lip = 37.7;
export const mouth = Math.asin(25 / radius);
export const turn = Math.asin(33 / radius);
export const end = Math.acos(4 / radius);
export const arc = (a: number, r = radius) => [14 + r * Math.sin(a), -26 - r * Math.cos(a)] as const;
export const rails = [
  [0.118, 0.275],
  [0.37, 0.62],
  [0.718, 0.875],
  [1.005, 1.18],
  [1.254, 1.371],
];
export const gardens: [number, number, 'palm' | 'basket' | 'bed'][] = [
  [12.2, -57.32, 'palm'],
  [20.5, -51.4, 'basket'],
  [22.5, -60.8, 'palm'],
  [35.7, -48, 'palm'],
  [43.5, -47.3, 'basket'],
  [48.8, -35.6, 'palm'],
  [42.4, -30.6, 'basket'],
  [-5, -24, 'bed'],
  [5, -35, 'bed'],
];
export const columns = [0.21, 0.53, 0.74, 1.09, 1.35].map((a) => arc(a, 38.3));
// Between the parking ramp and the east gallery stair, facing the street to the south.
export const foodGate = { x: 43.5, z: -26.9, half: 5.18, name: '五星美食街' };
export const landing = { x: 45.1, z: -58, width: 3.4 };

export const promenadeStairs: typeof links = [
  { x: 6, z: -65.7, dx: 1, dz: 0, width: 3.55, y: 0 },
  { x: 63.85, z: -27.8, dx: -1, dz: 0, width: 3.45, y: 0 },
  { x: landing.x, z: landing.z - 12, dx: 0, dz: 1, width: landing.width, y: 0 },
];
export const kiosks = [0.258, 1.045];
export const bins = [
  [39.81, -79.2],
  [46.19, -74.4],
];
export function promenadePlan(solids: Solid[], stairs: typeof links) {
  for (let i = solids.length - 1; i >= 0; i--) {
    const { type, x, z } = solids[i];
    if (type === 'block' && ((x === 27.5 && z === -74) || (x === 66 && z === -68) || (x === 55 && z === -36.5))) solids.splice(i, 1);
  }
  function rect(l: number, t: number, r: number, b: number, h: number, type = 'fixture', y = 0) {
    solids.push({ type, x: (l + r) / 2, y, z: (t + b) / 2, w: r - l, d: b - t, h });
  }
  function deck(l: number, t: number, r: number, b: number) {
    rect(l, t, r, b, 0.38, 'arcWalk', 4.12);
  }
  rect(61, -84, 84, -52, 26, 'block');
  // Slice the facade along its shallow axis. The 8 m break is a through alley
  // to the northern back street, with room to pass beside the third stair.
  rect(7, -84, 14, -68, 17);
  for (let x = 14; x < 39; x += 0.5) rect(x, -84, x + 0.5, arc(Math.asin((x + 0.25 - 14) / radius))[1], 17);
  rect(47, -84, 61, -52, 14);
  for (let z = -52; z < -30; z += 0.5) rect(arc(Math.acos(-(z + 0.25 + 26) / radius))[0], z, 61, z + 0.5, 14);
  for (let x = 39; x < 47; x += 1) rect(x, -62, x + 1, arc(Math.asin((x + 0.5 - 14) / radius))[1], 9, 'fixture', 8);
  for (let x = 18; x < 40; x += 0.5) {
    const dx = x + 0.25 - 14;
    deck(x, -26 - Math.sqrt(radius ** 2 - dx ** 2), x + 0.5, -26 - Math.sqrt(lip ** 2 - dx ** 2));
  }
  for (let z = -54; z < -30; z += 0.5) {
    const dz = z + 0.25 + 26;
    deck(Math.max(40, 14 + Math.sqrt(lip ** 2 - dz ** 2)), z, 14 + Math.sqrt(radius ** 2 - dz ** 2), z + 0.5);
  }
  // Fill the corner between the x and z cuts and both stair landings.
  for (let z = -59; z < -54; z += 0.5) deck(40, z, 14 + Math.sqrt(radius ** 2 - (z + 0.25 + 26) ** 2), z + 0.5);
  deck(43.4, landing.z, 46.8, -52);
  // Terminate at the last riser. Overlapping the stairs would leave the
  // player wedged under the landing once their head reached its underside.
  deck(49.2, -33.2, 51.85, -25.8);
  rect(49.2, -33.2, 49.34, -25.8, 1, 'fixture', 4.5);
  rect(49.34, -25.94, 51.85, -25.8, 1, 'fixture', 4.5);
  stairs.push(...promenadeStairs);
  // Cold-drink machines on the gallery and staggered crates in the back lane.
  for (const a of kiosks) {
    const [x, z] = arc(a, 41.28);
    rect(x - 0.66, z - 0.66, x + 0.66, z + 0.66, 2.12, 'fixture', 4.5);
  }
  for (const [x, z] of bins) rect(x - 0.77, z - 1, x + 0.77, z + 1, 1.35);
  for (const [start, stop] of rails) {
    const count = Math.ceil(((stop - start) * lip) / 0.57);
    for (let i = 0; i < count; i++) {
      const [x, z] = arc(start + ((stop - start) * i) / count, lip + 0.12);
      const [u, v] = arc(start + ((stop - start) * (i + 1)) / count, lip + 0.12);
      rect(x - 0.065, z - 0.065, u + 0.065, v + 0.065, 1, 'fixture', 4.5);
    }
  }
  for (const [x, z, kind] of gardens) {
    rect(x - 1, z - 1, x + 1, z + 1, 0.82);
    if (kind === 'bed') continue;
    const r = kind === 'basket' ? 0.73 : 0.19;
    rect(x - r, z - r, x + r, z + r, kind === 'basket' ? 1.83 : 4.1, 'fixture', 0.82);
  }
  for (const [x, z] of columns) rect(x - 0.38, z - 0.38, x + 0.38, z + 0.38, 4.12);
  for (const side of [-1, 1]) {
    const x = foodGate.x + side * foodGate.half;
    rect(x - 0.39, foodGate.z - 0.39, x + 0.39, foodGate.z + 0.39, 5.95);
  }
}
