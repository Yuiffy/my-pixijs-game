import { doors, inLobby } from "./plan";

// Work with the whole width of a doorway. A room is left in the scene if
// even one edge could be visible, including while a sliding door is moving.
// Local camera sway, door jambs and the near plane fit inside the margins.
// The lift lobby has its own opening, independent of the 203 slider.
function liftLobby(z: number, x?: number) {
  return x !== undefined && inLobby(x, z);
}
export function outside203(z: number, x?: number) {
  return z > 3.83 || liftLobby(z, x) || doors[0].progress > 0;
}
export function inside203(z: number, x?: number) {
  if (z < 3.61 && liftLobby(z, x)) return false;
  if (z < 4.3) return true;
  if (z > 41.8 || doors[0].progress === 0) return false;
  if (x === undefined) return true;
  // Project the opening of 203 onto each washing-room partition. Both
  // ends of the partitions have open bypasses as well as the middle door.
  for (let i = 1; i <= 2; i++) {
    const d = doors[i];
    if (z < d.z + 0.16) continue;
    const t = (d.z - 4.04) / (z - 4.04);
    const centre = Math.abs(x) * t;
    const spread = 0.89 * (1 - t) + 0.18;
    if (
      centre + spread < 7.91 &&
      (d.progress === 0 || centre - spread > 1.18)
    ) {
      return false;
    }
  }
  return true;
}
function opening(x: number, z: number, a: number, b: number) {
  // A sightline must cross every intervening partition. Only reject panes
  // that are completely inside one slab. Slits at the ends stay visible.
  for (const wallX of [-8, -4, 4, 8]) {
    if (x < wallX + 0.15) break;
    const t = (x - wallX) / (x + 12);
    const lo = z + (a - z) * t - 0.17;
    const hi = z + (b - z) * t + 0.17;
    if ((lo > 7 && hi < 8.94) || (lo > 11.06 && hi < 13)) return false;
  }
  for (let i = 0; i <= 2; i++) {
    const d = doors[i];
    const dz = d.z - z;
    const crosses = (dz >= 0.18 && d.z <= a) || (dz <= -0.18 && d.z >= b);
    if (!crosses) continue;
    const near = x - ((12 + x) * dz) / (a - z);
    const far = x - ((12 + x) * dz) / (b - z);
    const lo = Math.min(near, far) - 0.25;
    const hi = Math.max(near, far) + 0.25;
    if (
      (i === 0 || (lo > -7.92 && hi < 7.92)) &&
      (d.progress === 0 || hi < -d.width * 0.5 || lo > d.width * 0.5)
    ) {
      return false;
    }
  }
  return true;
}
export function tailorVisible(z: number, x?: number) {
  if (!outside203(z, x) || z > 19.31) return false;
  if (x === undefined || x < -8.15 || liftLobby(z, x)) return true;
  return opening(x, z, 4.89, 7.06) || opening(x, z, 12.99, 15.16);
}
export function laundryVisible(z: number, x?: number) {
  if (!outside203(z, x) || z > 41.8) return false;
  return x === undefined || x > -12.4 || z < 7.17 || z > 12.88;
}
