import type { Actor } from './entity';
import { codes, origin, tea } from './mini-plan';
import { move, dist, clamp, Point } from './world';

export function capBelow(p: Point) {
  if (Math.abs(p.y - codes[0].y) > 0.16) return -1;
  return codes.findIndex((k) => Math.abs(p.x - k.x) <= 0.965 && Math.abs(p.z - k.z) <= 0.99);
}

export function deskWind(p: Actor, dt: number, time: number, rehearsal: boolean) {
  const gust = rehearsal ? 0 : clamp(Math.sin(time * 1.36) * 2.2 + 0.28, 0, 1);
  if (
    gust &&
    p.y > 17.94 &&
    p.z > -39 &&
    p.z < -22 &&
    p.x - origin > -10 &&
    p.x - origin < 21 &&
    p.act !== 'block' &&
    p.act !== 'roll'
  ) move(p, dt * gust * 3.17, dt * gust * 1.65);
  return gust;
}
export const inTea = (p: Point) => p.y >= 17.8 && dist(p, tea) < 4.31;

export function impactY(p: Point) {
  // Key legends sit above the solid tray. Avoid z-fighting across the whole keybed.
  const keys = Math.abs(p.y - 18.23) < 0.02 && Math.abs(p.x - origin - 14.3) < 13.3 && Math.abs(p.z + 32.12) < 4.51;
  return p.y + (keys ? 0.143 : 0.052);
}
