import { dist, type Point } from "./plan";
import { facing } from "./walker";

export const coffeeTables = [-4.6, 0, 4.6].map((x) => ({ x, z: 1.57 }));
export const cafeDoor = { x: -2.3, z: 0 };
export const cafeOrder = { x: 0, z: 5.88 };
export const cafeRack = { x: -3.22, z: 0.43 };
export const cafeSpawn = { x: 11.5, z: -2.84, yaw: -1.32, pitch: -0.078 };
export const linChair = (seat: number) => ({ x: coffeeTables[seat].x, z: 2.43 });
export const myChair = (seat: number) => ({ x: coffeeTables[seat].x + 1.04, z: 1.57 });
export const pane = (seat: number) => ({ x: coffeeTables[seat].x, z: -0.016 });
export function coffeeClear(x: number, z: number, door: number) {
  if (z < -4 || z > 5.43 || x < -10 || x > 12.5) return false;
  if (z < -0.36) return true;
  if (z < 0.36 && (door < 0.86 || Math.abs(x - cafeDoor.x) > 0.556)) return false;
  if (Math.abs(x) > 6.63 || Math.hypot(x - cafeRack.x, z - cafeRack.z) < 0.411) return false;
  for (const table of coffeeTables) {
    if (Math.hypot(x - table.x, z - table.z) < 0.919) return false;
    if (Math.abs(x - table.x) < 0.579 && z > 1.51 && z < 3.019) return false;
  }
  return true;
}
export function coffeeAim(player: Point & { yaw: number }, point: Point, radius: number, cos = 0.53) {
  const gap = dist(player, point);
  return gap < radius && (gap < 0.67 || Math.cos(facing(player, point) - player.yaw) > cos);
}

export function coffeeWaypoint(p: Point, seat: number, stage: number) {
  if (stage === 0) return pane(seat);
  if (p.z < 0.26) return { x: cafeDoor.x, z: p.z < -0.87 ? -0.33 : 1.26 };
  if (stage === 1) return p.z < 2.91 ? { x: cafeDoor.x, z: 3.83 } : cafeOrder;
  const chair = myChair(seat);
  if (p.z < 3.12 && Math.abs(chair.x - p.x) > 1.42) return { x: p.x, z: 3.53 };
  return Math.abs(chair.x - p.x) > 1.32 ? { x: chair.x + 0.18, z: 3.53 } : chair;
}
