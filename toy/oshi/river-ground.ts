import { gardenHeight } from './garden-plan';
import { inland } from './relief';
import type { Point } from './world';

// Three changes of grade, split by flat promenades. Keep all users of the
// river profile on exactly the same elevations as the walkable mesh.
export const terraces = [123, 129, 134, 140, 144, 148, 153];
export const waterline = -6;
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
