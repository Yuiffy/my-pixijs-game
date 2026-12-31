// One surveyed centre line for terrain, the foldout, the two springs and
// drifting players. Distances run downhill. Coordinates use north-positive z.
import type { Point } from './island';
import type { Voyage } from './routebook';

export const baseZ = -46000;
const { ceil, floor, min, max, hypot, sin } = Math;
const sat = (n: number) => min(1, max(0, n));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const highSpring = 14;
export const lowSpring = 7;
const junction = 18;
const beachBend = 38;
// x, northing, bed elevation. Both sources lie just below their four petals.
// The last two soundings continue past the safe landing, into the bay.
const course = [
  [334, 604, 49.71],
  [329, 577, 48.8],
  [345, 542, 36.9],
  [392, 525, 25.4],
  [425, 490, 24.91],
  [431, 444, 24.3],
  [462, 387, 22.3],
  [429, 332, 20],
  [387, 304, 18.8],
  [395, 247, 16],
  [450, 196, 14.9],
  [467, 139, 13.35],
  [437, 85, 7.2],
  [463, 32, 3.12],
  [536, 11, 2.86],
  [596, 18, 2.76],
  [606, -14, 2.72],
  [602, -48, 2.69],
  [581, -66, 2.65], // the four stones beside the fishing pools
  [538, -83, 2.48],
  [497, -79, 2.2],
  [452, -93, 1.87],
  [379, -98, 1.55],
  [342, -143, 1.46],
  [292, -174, 1.34],
  [275, -217, 1.22],
  [317, -273, 1.18],
  [316, -331, 1.1],
  [285, -375, 1.04],
  [288, -434, 1.01],
  [229, -459, 0.94],
  [158, -444, 0.89],
  [128, -478, 0.85],
  [141, -550, 0.8],
  [104, -592, 0.71],
  [56, -609, 0.65],
  [59, -650, 0.57],
  [76, -703, 0.5],
  [55, -723, 0.4], // the last bank before the picnic blanket
  [47, -749, 0.13],
  [35, -773, -0.65],
];

type Station = Point & { s: number; h: number; width: number; dx: number; dz: number };
export interface Water extends Station {
  gap: number;
  side: number;
}
export const channel: Station[] = [];
const cells = new Map<number, number[]>();
const bends: number[] = [];
const cell = (v: number) => floor(v / 24);
let length = 0;
for (let j = 0; j < course.length - 1; j++) {
  const a = course[max(0, j - 1)];
  const p = course[j];
  const q = course[j + 1];
  const b = course[min(course.length - 1, j + 2)];
  const count = ceil(hypot(q[0] - p[0], q[1] - p[1]) / 3);
  for (let i = 0; i < count || (j === course.length - 2 && i === count); i++) {
    const t = i / count;
    const u = 1 - t;
    const spline = (k: number) => p[k] * (1 + 2 * t) * u * u + q[k] * (1 + 2 * u) * t * t + 0.5 * t * u * (u * (q[k] - a[k]) - t * (b[k] - p[k]));
    const x = spline(0);
    const z = spline(1) + baseZ;
    const last = channel[channel.length - 1];
    if (last) length += hypot(x - last.x, z - last.z);
    if (!i) bends.push(length);
    // Wider eddies alternate with constrictions. Leave room to pass in pairs.
    const width = 7.65 + 1.12 * sin(length * 0.071) + 0.72 * sin(length * 0.162);
    channel.push({ x, z, h: lerp(p[2], q[2], t), width, s: length, dx: 0, dz: 0 });
  }
}
export const confluence = bends[junction];
export const shoreExit = bends[beachBend];
// A little spring by the giant conch always runs. Birds can discover how
// to launch and climb out close to the trailhead, before solving anything.
export const seaSpring = shoreExit - 192;
export const mouth = length;
const reach = 36;
for (let i = 0; i < channel.length; i++) {
  const p = channel[i];
  const a = channel[max(0, i - 1)];
  const b = channel[min(channel.length - 1, i + 1)];
  const len = hypot(b.x - a.x, b.z - a.z);
  p.dx = (b.x - a.x) / len;
  p.dz = (b.z - a.z) / len;
  if (b === p) continue;
  for (let u = cell(min(p.x, b.x) - reach); u <= cell(max(p.x, b.x) + reach); u++) {
    for (let v = cell(min(p.z, b.z) - reach); v <= cell(max(p.z, b.z) + reach); v++) {
      const key = u * 4096 + v;
      if (!cells.has(key)) cells.set(key, []);
      cells.get(key)!.push(i);
    }
  }
}

function along(i: number, t: number): Station {
  const a = channel[i];
  const b = channel[i + 1];
  return {
    s: lerp(a.s, b.s, t),
    x: lerp(a.x, b.x, t),
    z: lerp(a.z, b.z, t),
    dx: lerp(a.dx, b.dx, t),
    dz: lerp(a.dz, b.dz, t),
    h: lerp(a.h, b.h, t),
    width: lerp(a.width, b.width, t),
  };
}
export function riverAt(s: number, side = 0) {
  let lo = 0;
  let hi = channel.length - 1;
  while (hi > lo + 1) {
    const i = floor((lo + hi) * 0.5);
    if (channel[i].s <= s) lo = i;
    else hi = i;
  }
  const p = along(lo, sat((s - channel[lo].s) / (channel[hi].s - channel[lo].s)));
  p.x += side * p.dz;
  p.z -= side * p.dx;
  return p;
}
export function riverNear(x: number, z: number, radius = reach): Water | undefined {
  const indices = cells.get(cell(x) * 4096 + cell(z));
  if (!indices) return;
  let smallest = radius * radius;
  let id = -1;
  let f = 0;
  for (const i of indices) {
    const a = channel[i];
    const b = channel[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const rx = x - a.x;
    const rz = z - a.z;
    let t = sat((rx * dx + rz * dz) / (dx * dx + dz * dz));
    // Invert the same cross sections drawn on screen. Projection on the
    // nearest chord alone would stall a bird on the inside of a tight bend.
    if (radius <= 10) {
      const left = rx * a.dx + rz * a.dz;
      const right = (rx - dx) * b.dx + (rz - dz) * b.dz;
      if ((left < 0 && i) || (right > 0 && i + 2 < channel.length)) continue;
      t = sat(left / (left - right || 1));
      const tx = lerp(a.dx, b.dx, t);
      const tz = lerp(a.dz, b.dz, t);
      t = sat(t + ((rx - t * dx) * tx + (rz - t * dz) * tz) / (left - right || 1));
    }
    const d = (rx - dx * t) ** 2 + (rz - dz * t) ** 2;
    if (d >= smallest) continue;
    smallest = d;
    id = i;
    f = t;
  }
  if (id < 0) return;
  const p = along(id, f);
  return { ...p, gap: Math.sqrt(smallest), side: ((x - p.x) * p.dz - (z - p.z) * p.dx) / (p.dx * p.dx + p.dz * p.dz) };
}
export function bed(x: number, z: number, h: number) {
  const p = riverNear(x, z);
  if (!p) return h;
  const bank = p.gap - p.width;
  // Shoulder the last steep bend gently, maintaining a walkable ford across
  // every trail. Even when the spring is shut the same gravel bed is there.
  const width = 13 + 10 * sat((p.s - shoreExit + 175) / 60);
  const t = sat((bank - 2.4) / width);
  const lip = sat((bank + 1.55) / 4.2);
  const base = lerp(p.h + 0.42 * lip * lip, h, t * t * (3 - 2 * t));
  // Cut all the way through the sandbar. Ease only downwards into the surf.
  return lerp(base, min(base, h), sat((p.s - shoreExit - 13) / 24));
}
export const floodSpeed = 32;
// The narrow streak of bubbles meanders from bank to bank. Following it
// gives a faster line than coasting down the centre of the stream.
export const whitewater = (s: number) => 3.72 * sin(0.048 * s) + 0.83 * sin(0.092 * s);
// A shell faces its own spring. The largest one beside the bay is visible
// on the way to the first conch. The two upstream ones unfold after a solve.
export const spouts = [0, confluence + 3, seaSpring].map((s, i) => ({
  ...riverAt(s, i === 2 ? -13 : -11.8),
  size: [0.73, 0.83, 1.24][i],
  source: [highSpring, lowSpring, -1][i],
}));
// The solved timestamps already travel in the normal puzzle patch and save.
// A late joiner sees the same advancing head of water without tick messages.
export function waterFront(w: Voyage, time: number, upper: boolean) {
  const area = upper ? highSpring : lowSpring;
  const start = upper ? 0 : confluence;
  const end = upper ? confluence : mouth;
  if (!(Math.floor(w.marks / 2 ** area) % 2)) return start - 100;
  return min(end + 24, start + 9 + max(0, time - w.tasks[area].win) * floodSpeed);
}
// The upper source has a rounded lip. Clamping points behind the source
// to s=0 would otherwise pull a bird several metres forward on a jump.
export const lipCurve = 0.068;
export const inChannel = (p: Water) => p.s > lipCurve * p.side * p.side && p.s < shoreExit && p.gap <= p.width - 0.25;
export const running = (w: Voyage, time: number, s: number) => s >= seaSpring || s <= waterFront(w, time, s < confluence) - 1;
export function currentAt(w: Voyage, time: number, x: number, z: number) {
  const p = riverNear(x, z, 10);
  return p && inChannel(p) && running(w, time, p.s) ? p : undefined;
}
