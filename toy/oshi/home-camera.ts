import type { RecHall } from './rec-hall';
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
  wash: [0.29, 1.25, 2.06, 0.55],
  soak: [0.86, 0.73, 2.39, 0.72],
  sink: [2.4, 1, 2.6, 0.85],
  fridge: [3.96, 1.02, 2.88, 0.76],
  microwave: [3.94, 1.254, 2.059, 0.609],
  cook: [3.93, 1.179, 2.39, 0.72],
  homeCook: [3.95, 1.174, 2.2, 0.565],
  cat: [-0.49, 1.64, 3.42, 0.59],
  wheel: [-0.3, 1.38, 3.45, 0.59],
  pole: [0.52, 1.84, 3.13, 0.42],
  pull: [3.46, 1.31, 3.18, 0.54],
  dip: [2.48, 1.18, 2.76, 0.47],
  dance: [3.32, 1.02, 4.51, 1.46],
  spar: [1, 1.1, 2.89, 0.47],
};
export function homeCamera(
  cam: PerspectiveCamera,
  q: Spot,
  orbit: number,
  pitch: number,
  clear: (x: number, z: number, y: number, pad: number) => boolean,
  games?: RecHall,
) {
  const { act, seat, id } = q;
  const closed = act === 'wc' || act === 'shower';
  const anchor = closed ? q : seat || q;
  const focus = ['feed', 'garden', 'paint', 'frame'].includes(act);
  const offset = act === 'pet' ? 0.26 : focus ? 0.346 : 0;
  const x = act === 'dance' ? 55.39 : anchor.x + Math.sin(q.yaw) * offset;
  const z = act === 'dance' ? 4.12 : anchor.z - Math.cos(q.yaw) * offset;
  let spec = act === 'dance' ? views.dance : views[id];
  if (act === 'dine') {
    const side = anchor.x < 44 ? -1 : 1;
    const face = anchor.z < 2.5 ? 1 : -1;
    const yaw = Math.atan2(-side, face * 0.37) + orbit;
    const cx = anchor.x - side * 0.422;
    const cz = anchor.z + face * 0.559;
    const d = Math.min(
      2.62,
      (Math.sin(yaw) > 0 ? cx - 40.34 : 47.68 - cx) / Math.abs(Math.sin(yaw)),
      (Math.cos(yaw) > 0 ? 5.52 - cz : cz + 4.02) / Math.abs(Math.cos(yaw)),
    );
    cam.position.set(cx - Math.sin(yaw) * d, clamp(1.61 + pitch * 2.6, 1.02, 3.34), cz + Math.cos(yaw) * d);
    cam.lookAt(cx, 1.04, cz);
    return;
  }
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
  if (act === 'pool' || act === 'ping') {
    // Keep both rails visible, bias framing slightly towards the active end.
    const pool = act === 'pool';
    const side = /[24]$/.test(id) ? 1 : -1;
    const doubles = !pool && games?.doubles;
    const az = (pool ? 0.54 : Math.PI - (doubles ? 0.23 : 0.44)) * side + orbit;
    const height = clamp((pool ? 2.98 : doubles ? 2.34 : 1.96) + pitch * 2.5, 1.05, 3.55);
    const at = pool ? games?.railPoint : undefined;
    const cz = pool ? -3.75 : 3.8;
    const cx = 62 + (at ? at.x * 0.17 : side * 0.46);
    const d = Math.min(
      doubles ? 4.27 : 3.95,
      Math.abs(3.48 / Math.sin(az)),
      Math.abs((Math.cos(az) > 0 ? 6.66 - cz : -6.66 - cz) / Math.cos(az)),
    );
    cam.position.set(62 + d * Math.sin(az), height, cz + d * Math.cos(az));
    cam.lookAt(cx, 0.84, cz + (at?.z || 0) * 0.14);
    return;
  }
  if (focus) spec = [q.yaw + (act === 'frame' ? 0.632 : 1.016), 1.117, 1.82, 0.536];
  else if (act === 'tea' || act === 'swing' || act === 'read') spec = [q.yaw + Math.PI - 0.495, 0.968, act === 'swing' ? 2.586 : 1.899, 0.488];
  else if (closed) spec = [0, 1.2, 2.8, 0.42];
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
