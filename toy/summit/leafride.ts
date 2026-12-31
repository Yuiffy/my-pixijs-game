// The raft is a giant seed leaf carried on a thermal. The room sends
// a single cast-off time and a seat number, never a moving vehicle mesh.
import { boat, islandHeight, OPEN } from './atlas';
import { center, pathAt, origin, ease, lerp, slopeHeight, leafRoutes } from './range';

const { sin, cos, hypot, PI } = Math;
export const boarding = 7.2;
export const crossing = 25.4;
export const returnTime = boarding + crossing + 5;
export const ports = leafRoutes.map((r, j) => r.map((d, i) => pathAt(j, d, i ? -4.84 : 4.84)));
ports[OPEN] = boat;
const dockHeight = boat.map(({ x, z }) => islandHeight(x, z));
export const leafSlope = (day: number) => (day === OPEN ? 0.018 : 0.07);
export const aboard = (age: number) => age < boarding || age >= returnTime;
export const leafSeats = Array.from({ length: 32 }, (_, i) => {
  if (i === 0) return { x: 0, z: 0 };
  const row = i <= 6 ? 0 : i <= 17 ? 1 : 2;
  const offset = i - [1, 7, 18][row];
  const a = (offset / [6, 11, 14][row]) * PI * 2 + row * 0.414;
  const r = [1.994, 3.994, 5.976][row];
  return { x: r * sin(a), z: r * cos(a) };
});
export function leafAt(day: number, age: number) {
  if (day === OPEN) {
    const f = age >= returnTime ? 0 : ease(boarding, boarding + crossing, age);
    const x = lerp(boat[0].x, boat[1].x, f) + 49 * sin(f * PI);
    const z = lerp(boat[0].z, boat[1].z, f);
    // The leaf lies almost flush while waiting. Interpolate between the
    // two docks: riders shouldn't feel the individual pools far below.
    const y = lerp(dockHeight[0], dockHeight[1], f) + 0.045 + 49 * sin(PI * f);
    const facing = Math.atan2(boat[1].x - boat[0].x + 49 * PI * cos(PI * f), boat[1].z - boat[0].z);
    return { x, z, y, facing, done: f >= 1 };
  }
  const [a, b] = leafRoutes[day];
  const f = age >= returnTime ? 0 : ease(boarding, boarding + crossing, age);
  const d = lerp(a, b, f);
  const sides = (x: number) => 0.47 * center(day, x) + 0.265 * (center(day, x - 32) + center(day, x + 32));
  const weight = ease(0.011, 0.187, f) * ease(0.99, 0.821, f);
  const x = lerp(center(day, d) + 4.84 * (1 - f * 2), sides(d) + 8 * sin(f * PI * 2.611), weight);
  const z = origin(day) + d;
  const lift =
    age < returnTime
      ? ease(boarding - 1, boarding + 4.91, age) * ease(boarding + crossing, boarding + crossing - 4.99, age)
      : 0;
  const y =
    slopeHeight(day, d) + 0.894 + lift * (day === 2 ? 21 : 39) + 0.171 * sin((age >= returnTime ? 0 : age) * 2.22);
  const facing = weight * Math.atan2(sides(d + 4.26) - sides(d - 4.26), 8.52);
  return { x, z, y, facing, done: f >= 1 };
}
export function leafSeat(day: number, age: number, slot: number) {
  const q = leafAt(day, age);
  const { x, z } = leafSeats[slot] || leafSeats[0];
  const s = sin(q.facing);
  const c = cos(q.facing);
  return {
    x: q.x + x * c + z * s,
    z: q.z - x * s + z * c,
    y: q.y + 0.078 + leafSlope(day) * hypot(x, z),
    facing: q.facing,
    done: q.done,
  };
}
