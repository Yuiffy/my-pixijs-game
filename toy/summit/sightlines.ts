import { coast, islandHeight, nodes, trailGap } from './atlas';
import type { Obstacle } from './island';

const { PI, sin, cos, abs, hypot } = Math;
export interface Landmark extends Obstacle {
  id: number;
  y: number;
  angle: number;
  span: number;
}

// Preferred view from each approach, root radius, crown height, arch half-span.
// The order is sites, then camps, matching nodes. Leave the centre of the
// clearing to the puzzle. The two arches have solid feet and walkable centres.
const profiles = [
  [-3, 5.9, 40, 20],
  [24, 5.4, 25],
  [-48, 2, 29],
  [-62, 4.7, 63],
  [42, 2.3, 45],
  [-21, 3.3, 48],
  [36, 2.2, 24],
  [75, 3.8, 24],
  [-39, 2.3, 28],
  [-80, 5, 32],
  [-23, 5.3, 36, 16],
  [-42, 5.1, 35],
  [22, 4.4, 32],
  [83, 3.5, 30],
  [-33, 4.6, 32],
  [-62, 4.3, 40],
  [58, 3, 34],
  [49, 4.6, 38],
  [-130, 4.6, 23],
  [-63, 4.5, 55],
  [52, 2.5, 25],
  [-65, 5.4, 35],
  [27, 4.1, 30],
  [0, 5.4, 50],
];

export const landmarkFeet: Obstacle[] = [];
export const landmarks: Landmark[] = profiles.map(([bearing, radius, height, span = 0], id) => {
  const site = nodes[id];
  const y0 = islandHeight(site.x, site.z);
  let pick: Landmark | undefined;
  let best = -Infinity;
  const feet = span ? [-span, span] : [0];
  // Scan a short fan first. A bend in a trail should never leave a trunk
  // in the way. Prefer the high side of the clearing, close to its edge.
  for (let k = 0; k < 72; k++) {
    const angle = ((bearing + Math.ceil(k / 2) * (k % 2 ? 5 : -5)) * PI) / 180;
    for (const distance of [45, 51, 58]) {
      const x = site.x + sin(angle) * distance;
      const z = site.z + cos(angle) * distance;
      let score = -k - (distance - 45) * 0.34;
      for (const offset of feet) {
        const u = x + offset * cos(angle);
        const v = z - offset * sin(angle);
        const y = islandHeight(u, v);
        if (trailGap(u, v) < radius + 5 || coast(u, v) < 38) score -= 300;
        if (nodes.some((n) => n !== site && hypot(u - n.x, v - n.z) < 49)) score -= 200;
        if (landmarkFeet.some((n) => hypot(u - n.x, v - n.z) < 38)) score -= 160;
        score -= abs(y0 + 2 - y) * 0.67;
      }
      if (score > best) {
        best = score;
        pick = { id, x, z, y: islandHeight(x, z), angle, radius, height, span };
      }
    }
    if (best > -k - 1) break;
  }
  const q = pick!;
  for (const offset of feet) {
    landmarkFeet.push({
      x: q.x + offset * cos(q.angle),
      z: q.z - offset * sin(q.angle),
      radius,
      height: span ? height * 0.6 : height,
    });
  }
  return q;
});
