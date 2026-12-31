import type { Drop, Item } from './things';
import type { Trip } from './walk';
import type { Voyage } from './routebook';
import type { Point } from './island';
import { OPEN } from './atlas';
import {
  type Water,
  confluence,
  riverAt,
  riverNear,
  highSpring,
  lowSpring,
  shoreExit,
  seaSpring,
  floodSpeed,
  inChannel,
} from './brook';
import { hereBit } from './flags';

const { max, min, sin } = Math;
export const driftSpeed = 8.6;
const launch = new WeakMap<Drop, Water>();

export function floats(item: Item, dest: Point) {
  if (item === 'stone' || item === 'oilpot' || item === 'fishpot' || item === 'chicken' || item === 'soup') return false;
  const p = riverNear(dest.x, dest.z, 10);
  return !!p && inChannel(p);
}
const released = (w: Voyage, upper: boolean) => {
  const id = upper ? highSpring : lowSpring;
  return hereBit(w.marks, id) ? w.tasks[id].win : Infinity;
};
// The drop remains at its original splash point in the save and on the wire.
// Both mouths can hold a little flotilla. Opening the second spring later
// releases any leaves waiting at the first bend, including after a reload.
export function drifting(t: Trip, d: Drop) {
  const w = t.trek;
  if (!d.raft || w?.day !== OPEN || t.elapsed < d.born + d.duration) return;
  let p = launch.get(d);
  if (!p) {
    p = riverNear(d.x, d.z, 10);
    if (!p || !floats(d.item, d)) return;
    launch.set(d, p);
  }
  const upper = p.s < confluence;
  const wave = p.s >= seaSpring ? 0 : released(w, upper) + max(0, (p.s - (upper ? 0 : confluence) - 6) / floodSpeed);
  const start = max(wave, d.born + d.duration);
  const age = t.elapsed - start;
  if (age < 0) return;
  const row = 1.35 + 1.66 * (d.uid % 5);
  const stop = max(p.s, confluence - row);
  let s = p.s + age * driftSpeed;
  if (upper && s >= stop) {
    const resume = max(start + (stop - p.s) / driftSpeed, released(w, false));
    s = stop + max(0, t.elapsed - resume) * driftSpeed;
  }
  s = min(s, max(p.s, shoreExit - row));
  const f = min(1, age / 2.5);
  const lateral = p.side * (1 - f) + f * (0.91 * sin(s * 0.041) + 1.64 * ((d.uid % 3) - 1));
  const q = riverAt(s, lateral);
  return { x: q.x, z: q.z, y: q.h + 0.69 + sin(t.elapsed * 2.67 + d.uid) * 0.041 };
}

// Keep static items allocation-free in the interaction and visibility tests.
export const dropSpot = (t: Trip, d: Drop) => (d.raft ? (drifting(t, d) ?? d) : d);
