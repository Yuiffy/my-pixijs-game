import { OPEN, xy } from './atlas';
import { addBit, hereBit } from './flags';
import type { Trip, Hiker } from './walk';
import type { Point } from './island';

// These four rockers sit parallel to the trails on small, naturally level
// shelves. The loose stone sits between the two tips, facing the path.
export const twins = [
  [69, -395, 0.34, -1],
  [-142, -224, 2.54, 1],
  [-444, -227, -2.11, 1],
  [-404, 591, 2.09, -1],
].map(([x, y, angle, side], i) => {
  const along = (d: number, offset = 0) => xy(
      x + Math.sin(angle) * d + Math.cos(angle) * offset * side,
      y + Math.cos(angle) * d - Math.sin(angle) * offset * side,
    );
  return {
    ...along(0),
    i,
    angle,
    stone: along(i % 2 ? -1.54 : 1.54, -2.67),
    leaves: [-1, 1].map((sign, j) => ({ ...along(sign * 4.85), id: 2 * i + j, other: 2 * i + (1 - j) })),
  };
});
export const leafTips = twins.flatMap((p) => p.leaves);
export const onTip = (a: Point, q: Point) => Math.abs(a.z - q.z) < 2.63 && Math.abs(a.x - q.x) < 2.63 && (a.x - q.x) ** 2 + (a.z - q.z) ** 2 < 2.63 ** 2;

// A short release lets a pair take off together even if the room observes
// their jumps a few packets apart. Held pressure never produces more traffic.
const liftedAt = new WeakMap<Trip, number[]>();
export function weighLeaves(t: Trip, hikers: Hiker[]) {
  const w = t.trek;
  if (w?.day !== OPEN) return;
  let times = liftedAt.get(t);
  if (!times) {
    times = leafTips.map(() => -10);
    liftedAt.set(t, times);
  }
  for (const p of hikers) {
    const b = p.body;
    if (!p.here || b.air || b.ride) continue;
    for (const q of leafTips) if (onTip(b, q)) times[q.id] = t.elapsed;
  }
  for (const d of t.drops) {
    if (d.raft || t.elapsed < d.born + d.duration) continue;
    for (const q of leafTips) if (onTip(d, q)) times[q.id] = t.elapsed;
  }
  let bits = 0;
  for (const q of leafTips) if (t.elapsed - times[q.id] < 0.48) bits = addBit(bits, q.id);
  w.pressedLeaves = bits;
}
export function leafBoost(t: Trip, b: Point) {
  const w = t.trek;
  if (w?.day !== OPEN) return 0;
  const pad = leafTips.find((q) => onTip(b, q));
  if (!pad) return 0;
  return hereBit(w.pressedLeaves ?? 0, pad.other) ? 35 : 14.2;
}
