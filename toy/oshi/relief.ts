import { tiny } from './mini-plan';
import type { Point } from './world';

// Game x,z are compressed map metres. y is the height over the local street
// datum, so a balcony stays on 2F and a lower quay never becomes B1. World
// height, gravity in flight, sight lines and rendering use altitude().
// The centreline follows a smoothed local DEM profile (see 五星街地图参考).
export const bend = 150;
export const bankSkew = 0.72;
export const riverDatum = -5.64;
export const inland = (x: number, z: number) => (tiny(x) ? z : z + Math.max(0, x - bend) * bankSkew);
const delay = (x: number) => 0.18 * Math.min(100, Math.max(0, x - 20));
// A stone terrace below the old gate. Its apron follows the river bend,
// but the gate itself needs a level foundation. Blend by clipping the
// difference between the two linear profiles, not by bending the roof.
const run = (x: number, z: number) => inland(x, z) - 38 - delay(x);
// On the eastern spur the old town is still on the upper terrace. The
// reconstructed ground grid falls much later here than on Jiefang South.
// The low riverside street stays at the same level as the western quay.
export const bridgeStart = 46;
export const bridgeEnd = bridgeStart + 12;
export const bridgeRise = (z: number) => Math.max(0, Math.min(4.5, (z - bridgeStart) * 0.375));
// Keep the wall cap level. Most of the height change is concentrated
// on the approach to the embankment, before the road bends along it.
const bankFall = (r: number) => Math.max(0, Math.min(3.55, (r - 107.5) * (3.55 / 6.5))) + Math.max(0, Math.min(0.95, (r - 114) * (0.95 / 8)));
// On the east flight the old stair ran diagonally across a second slope.
// Give each tread a level cross section and taper back into the quay well
// before the road. Collision, surface triangles and ray tests share this.
const apronDrop = (z: number) => Math.min(3.78, Math.max(0, (z - 64) * 0.315));
const apronWest = (x: number) => (x - 197) * 0.49;
const apronEast = (x: number) => (209.32 - x) * 0.401;
// End before the inside road stripe. The top-right corner of the last
// tread is at r=117.04. It needs 0.131 m of correction there.
const apronFoot = (x: number, r: number) => (117.37 - r - 0.735 * Math.max(x - 207, 0)) * 0.46;
function gateApron(x: number, z: number, r: number) {
  if (x <= 197 || x >= 209.32 || z <= 60 || r >= 117.37) return 0;
  const span = Math.min(apronWest(x), apronEast(x), apronFoot(x, r));
  if (span <= 0) return 0;
  return Math.max(-span, Math.min(span, apronDrop(z) - bankFall(r)));
}
const terrace = (u: number) => Math.max(0, Math.min(9.75, u * (9.75 / 8))) + bankFall(u + 56) / 0.08;
// In local coordinates the abutment rises while the street under it falls.
// Match them exactly so the road surface stays level all the way to the
// bridge. Clipping the difference keeps the two shoulders continuous.
const delta = (r: number, z: number) => bridgeRise(z) - bankFall(r);
const west = (x: number) => 0.2 * (x - 212);
const east = (x: number) => 0.16 * (x - 252);
const lower = (r: number) => 0.28 * (r - 122);
function abutment(x: number, z: number, r: number) {
  return x > 212 && x < 252 ? Math.max(east(x), lower(r), Math.min(west(x), delta(r, z))) : 0;
}
const correction = (u: number) => terrace(u) - Math.min(66, Math.max(0, u));
// Flat crown and eight planar slopes on the wooded rise west of Liu Lake.
// This lives in the datum so changing slope never counts as changing floor.
export const groveX = 165;
export const groveZ = -231;
export const groveSpan = 13.5;
const side = (x:number, z:number) => Math.abs(x - groveX) - Math.abs(z - groveZ);
export const groveRadius = (x:number, z:number) => {
  const dx = Math.abs(x - groveX);
  const dz = Math.abs(z - groveZ);
  return Math.max(dx, dz) + 0.46 * Math.min(dx, dz);
};
export const inGrove = (x0:number, x1:number, z0:number, z1:number) => x1 > groveX - groveSpan && x0 < groveX + groveSpan && z1 > groveZ - groveSpan && z0 < groveZ + groveSpan;
const groveCuts = [
  (x:number) => x - groveX, (_x:number, z:number) => z - groveZ, side,
  (x:number, z:number) => groveRadius(x, z) - groveSpan,
  (x:number, z:number) => groveRadius(x, z) - 3.5,
];
export function datum(x: number, z: number) {
  if (z < -215 && x > 151 && x < 179) return Math.max(0, Math.min(10, groveSpan - groveRadius(x, z))) * 0.34;
  if (tiny(x) || (x <= bend && z <= 20)) return 0;
  const r = inland(x, z);
  if (r <= 20) return 0;
  if (r >= 122) return riverDatum;
  const u = r - 38 - delay(x);
  const limit = Math.max(0, x - 140);
  const change = limit ? Math.min(limit, Math.max(-limit, correction(u))) : 0;
  return -0.02 * Math.min(18, r - 20) - 0.08 * (Math.min(66, Math.max(0, u)) + change) - abutment(x, z, r) - gateApron(x, z, r);
}
export const altitude = (p: Point) => p.y + datum(p.x, p.z);

// Split first at the changes of east/west section. In each remaining
// section all the following cuts are straight, including the bent riverfront.
const mainCuts = [
  (x: number) => x - 20,
  (x: number) => x - 120,
  (x: number) => x - 140,
  (x: number) => x - bend,
  (x: number, z: number) => inland(x, z) - 20,
  (x: number, z: number) => inland(x, z) - 38,
  (x: number, z: number) => inland(x, z) - 38 - delay(x),
  (x: number, z: number) => inland(x, z) - 104 - delay(x),
  (x: number, z: number) => run(x, z) - 8,
  (x: number, z: number) => run(x, z) - 51.5,
  (x: number, z: number) => run(x, z) - 58,
  (x: number, z: number) => x - 140 + correction(run(x, z)),
  (x: number, z: number) => x - 140 - correction(run(x, z)),
];

const allCuts = [
  ...mainCuts,
  (x: number) => x - 212,
  (x: number) => x - 252,
  (_: number, z: number) => z - bridgeStart,
  (_: number, z: number) => z - bridgeEnd,
  (x: number, z: number) => delta(inland(x, z), z) - west(x),
  (x: number, z: number) => delta(inland(x, z), z) - east(x),
  (x: number, z: number) => delta(inland(x, z), z) - lower(inland(x, z)),
  (x: number, z: number) => east(x) - lower(inland(x, z)),
];
const apronPlanes = [
  (x: number) => apronWest(x),
  (x: number) => apronEast(x),
  (x: number, z: number) => apronFoot(x, inland(x, z)),
];
const apronCuts = [
  (x: number) => x - 207,
  ...apronPlanes,
  (_: number, z: number) => z - 64,
  (_: number, z: number) => z - 76,
  (x: number) => apronWest(x) - apronEast(x),
  (x: number, z: number) => apronWest(x) - apronFoot(x, inland(x, z)),
  (x: number, z: number) => apronEast(x) - apronFoot(x, inland(x, z)),
  ...apronPlanes.flatMap(plane => [-1, 1].map(s => (x: number, z: number) => apronDrop(z) - bankFall(inland(x, z)) + s * plane(x, z))),
];
const eastAndApron = [...allCuts, ...apronCuts];
const mainAndGrove = [...groveCuts, ...mainCuts];
const allAndGrove = [...groveCuts, ...eastAndApron];
export function reliefCuts(x0: number, x1: number, z0: number, z1: number) {
  const bridge = x1 > 212 && x0 < 252 && z1 > 25 && z0 < 78;
  if (inGrove(x0, x1, z0, z1)) {
    if (inland(x1, z1) <= 20) return groveCuts;
    return bridge || (x1 > 197 && z1 > 60) ? allAndGrove : mainAndGrove;
  }
  if (x1 > 197 && x0 < 209.32 && z1 > 60 && z0 < 86) return eastAndApron;
  return bridge ? allCuts : mainCuts;
}

// Cast a straight world-space ray in the piecewise-linear planning frame.
// Most short casts stay on one plane, including all casts on the square.
export function reliefTrace(
  a: Point,
  b: Point,
  pad: number,
  test: (a: Point, b: Point, pad: number) => number,
  from = 0,
  planes?: ReturnType<typeof reliefCuts>,
): number {
  if ((a.z <= 20 && b.z <= 20 && Math.max(a.x, b.x) <= bend) || tiny(a.x) || Math.min(a.z, b.z) >= 122) return test(a, b, pad);
  const cuts = planes || reliefCuts(Math.min(a.x, b.x), Math.max(a.x, b.x), Math.min(a.z, b.z), Math.max(a.z, b.z));
  for (let i = from; i < cuts.length; i++) {
    const cut = cuts[i];
    const v = cut(a.x, a.z);
    const u = cut(b.x, b.z);
    if (v * u >= 0 || Math.abs(v) < 1e-7 || Math.abs(u) < 1e-7) continue;
    const k = v / (v - u);
    const x = a.x + (b.x - a.x) * k;
    const z = a.z + (b.z - a.z) * k;
    // Crossing a construction line alone need not change the local plane.
    const mid = { x, z, y: altitude(a) * (1 - k) + altitude(b) * k - datum(x, z) };
    const first = reliefTrace(a, mid, pad, test, i + 1, cuts);
    if (first < 1) return k * first;
    const second = reliefTrace(mid, b, pad, test, i + 1, cuts);
    return second === 1 ? 1 : k + (1 - k) * second;
  }
  return test(a, b, pad);
}
