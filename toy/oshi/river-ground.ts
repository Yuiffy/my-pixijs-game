import { gardenHeight } from './garden-plan';
import { inland } from './relief';
import type { Point } from './world';

// Three changes of grade, split by flat promenades. Keep all users of the
// river profile on exactly the same elevations as the walkable mesh.
export const terraces = [123, 129, 134, 140, 144, 148, 153];
export const waterline = -6;
// Normalised coordinates along both cambered waiting roofs. The eastern
// sail is shorter to keep the descending zip clear. Rain uses the exact
// triangulated surface, including at the two outer corners.
export const sailStart = 152.995;
export const sailSpan = 4.305;
export const sailEnd = (x: number) => (x < 0 ? 161.46 : 157.59);
export const sailHeight = (u: number, v: number) => waterline + 4.826 - 1.104 * u * u - 0.311 * v + 0.053 * Math.sin(v * Math.PI * 2);
export const sailAcross = 16;
export const sailAlong = 6;
export function underSail(x: number, z: number, y: number) {
  if (z < sailStart || z > sailEnd(x)) return false;
  const dx = Math.abs(x) - 16;
  if (Math.abs(dx) > sailSpan) return false;
  if (y < waterline + 3.32) return true;
  if (y > waterline + 4.83) return false;
  // The profile is separable, so both triangles in each cell lie on a
  // single plane. Reconstruct its height, not the smooth idealisation.
  const i = (1 + dx / sailSpan) * (sailAcross / 2);
  const j = ((z - sailStart) * sailAlong) / (sailEnd(x) - sailStart);
  const baseI = Math.floor(i);
  const baseJ = Math.floor(j);
  const u = (baseI * 2) / sailAcross - 1;
  const v = baseJ / sailAlong;
  const h = sailHeight(u, v);
  return y < h + (i - baseI) * (sailHeight(u + 2 / sailAcross, v) - h)
    + (j - baseJ) * (sailHeight(u, v + 1 / sailAlong) - h);
}
export function shore(z: number, x = 0):number {
  if (x > 178 && z < -152) return gardenHeight(x, z);
  if (x > 150) return shore(inland(x, z));
  if (z <= 123) return 0;
  if (z < 129) return (123 - z) * 0.375;
  if (z <= 134) return -2.25;
  if (z < 140) return -2.25 + (134 - z) * 0.375;
  if (z <= 144) return -4.5;
  if (z < 148) return -4.5 + (144 - z) * 0.375;
  return waterline;
}
export function isBasement(p:Point) {
  return p.x < 150 && p.z < 119 && p.y < -0.42;
}
