import type { PerspectiveCamera } from 'three';
import type { Spot } from './loft';
import { clamp } from './world';

// During interactions focus on the actual pose, not the approach marker.
// Pick a side with a clear sightline. Mouse deltas orbit from there without
// changing the player's facing or the walking camera on entry.
const views: Record<string, number[]> = {
  // initial yaw, aim height, horizontal distance, camera rise
  bed2: [2.18, 0.81, 2.8, 1.65],
  closet: [3.24, 0.9, 2.8, 0.45],
  pc: [0.92, 1.12, 2.75, 0.85],
  pet: [-0.95, 0.65, 2.35, 0.8],
  dry: [1.5, 1.25, 2.6, 0.36],
  look: [-0.74, 1.23, 1.86, 0.42],
  wash: [0.25, 1, 2.7, 0.68],
  sink: [2.4, 1, 2.6, 0.85],
  fridge: [3.96, 1.02, 2.88, 0.76],
  cook: [2.36, 1.09, 2.8, 0.83],
  cat: [-0.49, 1.64, 3.42, 0.59],
  wheel: [-0.3, 1.38, 3.45, 0.59],
  pole: [0.52, 1.84, 3.13, 0.42],
  pull: [3.46, 1.31, 3.18, 0.54],
  dip: [2.48, 1.18, 2.76, 0.47],
  dance: [3.46, 1.05, 3.16, 0.49],
  spar: [1, 1.1, 2.89, 0.47],
  ping: [2.28, 0.98, 3.53, 1.29],
  ping2: [-2.28, 0.98, 3.53, 1.29],
};
export function homeCamera(
  cam: PerspectiveCamera,
  q: Spot,
  orbit: number,
  pitch: number,
  clear: (x: number, z: number, y: number, pad: number) => boolean,
) {
  const { act, seat, id } = q;
  const closed = act === 'wc' || act === 'shower';
  const anchor = closed ? q : seat || q;
  const offset = act === 'pet' || act === 'ping' ? (act === 'pet' ? 0.26 : 0.83) : 0;
  const x = anchor.x + Math.sin(q.yaw) * offset;
  const z = anchor.z - Math.cos(q.yaw) * offset;
  let spec = views[id];
  if (id === 'pc' && Math.abs(orbit) < 0.38) {
    cam.position.set(38.69 - 0.25 * orbit, 1.407, -5.56);
    cam.lookAt(38.69, 1.352, -6.24);
    return;
  }
  if (q.label === '看电视' && Math.abs(orbit) < 0.5) {
    cam.position.set(x, 1.24, 3.54);
    cam.lookAt(35.55, 1.48, 6.46);
    return;
  }
  if (act === 'pool') {
    // Frame the complete felt from either end. Keep both long rails in shot.
    const side = id === 'pool' ? -1 : 1;
    cam.position.set(62 + 2.68 * side, 3.38, -3.75);
    cam.lookAt(62 + 0.49 * side, 0.8, -3.75);
    return;
  }
  if (closed) spec = [0, 1.2, 2.8, 0.42];
  else if (act === 'sit') spec = [q.yaw + Math.PI + (id === 'sofa0' ? 0.59 : -0.59), 0.98, 2.6, 0.68];
  else if (act === 'sleep' && !spec) spec = [q.yaw + Math.PI - 0.65, 0.86, 2.95, 1.56];
  const [az, target, distance, rise] = spec || [q.yaw + 0.7, 1.05, 2.8, 0.77];
  const yaw = az + (closed ? 0 : orbit);
  const lift = clamp(rise + (closed ? 0 : pitch * 2.6), 0.13, 3.52 - target);
  let d = 0;
  for (let step = 0.12; step <= distance; step += 0.06) {
    const y = target + (lift * step) / distance;
    if (!clear(x - Math.sin(yaw) * step, z + Math.cos(yaw) * step, y, 0.1)) {
      // The seat can be inside its own footprint.
      if (d > 0 || step > 1.65) break;
    } else d = step;
  }
  if (d < 1.12) return;
  cam.position.set(x - Math.sin(yaw) * d, target + (lift * d) / distance, z + Math.cos(yaw) * d);
  cam.lookAt(x, target, z);
}
