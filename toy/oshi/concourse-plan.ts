import { halls, inside, shafts, shaftHalfWidth, shops, retailLanes, slope } from './tunnel';

type Plate = (typeof halls)[number];

// The service passages keep their concrete and exposed pipework up to
// the threshold. The concourse ceiling is lower than the pavement slab.
const service: Plate[] = [
  [-150, -9, 150, 119],
  [-67, -55, 0, -24],
  [-49, -116, -16, -90],
];

export const concourseHeight = -1.25;
export function hasConcourseCeiling(x: number, z: number) {
  return inside(x, z) && !service.some(([l, n, r, s]) => x >= l && x < r && z >= n && z < s) && slope(x, z) === null;
}

// Carve the same footprint out of the suspended ceiling and the porcelain
// below it. Split on exact bounds, retaining the fractional stair clearances
// even though the outer wall union is quantised to metres.
function subtract(plates: Plate[], [x, z, u, v]: Plate) {
  const keep: Plate[] = [];
  for (const [l, n, r, s] of plates) {
    const a = Math.max(l, x);
    const b = Math.max(n, z);
    const c = Math.min(r, u);
    const d = Math.min(s, v);
    if (c <= a || d <= b) {
      keep.push([l, n, r, s]);
      continue;
    }
    if (n < b) keep.push([l, n, r, b]);
    if (d < s) keep.push([l, d, r, s]);
    if (l < a) keep.push([l, b, a, d]);
    if (c < r) keep.push([c, b, r, d]);
  }
  return keep;
}
export function concoursePlates() {
  let plates: Plate[] = [];
  for (const room of halls) {
    let added = [room];
    for (const occupied of plates) {
      added = subtract(added, occupied);
      if (!added.length) break;
    }
    plates.push(...added);
  }
  for (const rect of service) plates = subtract(plates, rect);
  const cut = (x: number, z: number, w: number, d: number) => {
    plates = subtract(plates, [x - w / 2, z - d / 2, x + w / 2, z + d / 2]);
  };
  // The shop fronts have their own ceiling soffits and merchandising.
  for (const lane of retailLanes) cut(lane.x, lane.z, lane.w, lane.d);
  for (const { x, z, w, yaw, district } of shops) {
    const vertical = district === 'south';
    cut(x + Math.round(Math.sin(yaw)), z + Math.round(Math.cos(yaw)), vertical ? 2 : w, vertical ? w : 2);
  }
  const h = shaftHalfWidth;
  for (const s of shafts) {
    if (s.apron) cut(s.apron.x, s.apron.z, 2 * h, 2 * h);
    for (const f of s.runs) {
      cut((f.x + f.endX) / 2, (f.z + f.endZ) / 2, f.dx ? f.length : 2 * h, f.dz ? f.length : 2 * h);
    }
  }
  return plates.filter(([l, n, r, s]) => r - l > 0.001 && s - n > 0.001);
}
