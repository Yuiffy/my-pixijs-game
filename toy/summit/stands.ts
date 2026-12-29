// Fixed props, trunks and rocks use the same spatial index on the client
// and the server. A distant party does not have to download this data.
import {
  origin,
  dayAt,
  local,
  center,
  clearings,
  wear,
  spanWidth,
  groundInRange,
  lengths,
  rangeBlock,
  stoneLimits,
} from './range';
import { wide, zone, nodes, trailGap, landmarks } from './atlas';
import type { Obstacle } from './island';
import { ports } from './leafride';
import { devices, springs, centers } from './routebook';

// Only give permanent solid bases a footprint. The stone pads, flowers,
// loose food and things dropped on the trail can be walked over.
for (const row of devices) {
  for (const q of row ?? []) {
    const { x, z } = q;
    if (q.device === 'stock' && q.area < 0) rangeBlock(x, z, 1.18, 0.92);
    if (q.item === 'egg') rangeBlock(x, z, 1.34, 1.19);
    if (q.device === 'nest') rangeBlock(x, z, 1.75, 1.16);
    if (q.device === 'picnic') {
      rangeBlock(x, z, 1.49, 1.26);
      rangeBlock(x, z + 1.61, 1.36, 2.3);
    }
  }
}
for (const q of landmarks) {
  if (q.arch) {
    for (const side of [-1, 1]) rangeBlock(q.x + side * q.arch, q.z, 6.6, 19);
  } else for (const side of [-1, 0, 1]) {
      const h = side ? 40 : 74;
      rangeBlock(q.x + 19 * side, q.z, h * [0, 0, 0.043, 0.025, 0, 0.14, 0.052][q.type], h);
    }
}
export const blockSize = 84;
export type Stand = Obstacle & { y: number; size: number; type: number; variant: number };
const bands = new Map<number, Stand[]>();
const { abs, hypot, floor, sin } = Math;
function clusters(day: number, j: number) {
  const list: Stand[] = [];
  if (j < -1 || j * blockSize > lengths[day] + 63) return list;
  let n = 9581 + day * 30659 + (j + 7) * 5651;
  const rand = () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
  const family = [34, 88, 43, 37, 42, 53][day];
  const avoid = [...devices[day], ...springs[day], ...centers[day]];
  for (let k = 0; k < family; k++) {
    const d = (j + rand()) * blockSize;
    if (d < -31 || d > lengths[day] + 48) continue;
    const z = origin(day) + d;
    const side = rand() < 0.5 ? -1 : 1;
    const dx = side * (6.13 + rand() ** 1.59 * (spanWidth(day, d) - 13));
    const x = center(day, d) + dx;
    if (ports[day].some((p) => hypot(p.x - x, p.z - z) < 18)) continue;
    if (wear(x, z) < 3.01) continue;
    if (d < 27 && hypot(x, d) < 12) continue;
    if (day === 5 && ((d >= 605 && d <= 633) || (d >= 2031 && d <= 2061) || (d >= 2869 && d <= 2898)) && abs(dx) < 11.8) continue;
    if (clearings[day].some((q) => hypot(q.x - x, q.z - z) < 44)) continue;
    if (avoid.some((q) => abs(q.z - z) < 9 && hypot(q.x - x, q.z - z) < 8.5)) continue;
    if (list.some((q) => abs(q.z - z) < 5.7 && hypot(q.x - x, q.z - z) < 5.7)) continue;
    const y = groundInRange(x, z);
    const variant = rand();
    if (y < 0.55) continue;
    const glade = sin(d * 0.0181 + day) * 0.6 + sin(x * 0.055) * 0.4;
    // 0 granite, 1 maritime pines, 2 redwoods, 3 palms, 4 eroded stacks,
    // 5 crystal bouquets, 6 snowy firs, 7 broadleaf trees.
    const type =
      rand() < 0.24 ? 0 : day === 0 ? (glade < -0.35 ? 7 : 1) : day === 1 ? (variant < 0.69 ? 2 : 7) : day + 1;
    const h =
      type === 0
        ? 1.62 + rand() * 3.32
        : type === 2
          ? 20 + rand() * 29
          : type === 4
            ? 6 + rand() * 24
            : type === 5
              ? 4 + rand() * 14
              : 5 + rand() * 9;
    const size = h * (0.89 + glade * 0.3) * (abs(dx) < 20 ? 0.77 : 1);
    const radius = size * [0.932, 0.052, 0.043, 0.025, 0.189, 0.164, 0.052, 0.064][type];
    if (wear(x, z) < radius + 1.63) continue;
    if (list.some((q) => hypot(x - q.x, z - q.z) < radius + q.radius + 1.58)) continue;
    const height = type === 0 ? size * 0.63 : size;
    list.push({ x, z, y, radius, height, size, type, variant });
    rangeBlock(x, z, radius, height);
  }
  return list;
}
export function stands(day: number, j: number) {
  const key = day * 100 + j;
  let data = bands.get(key);
  if (!data) {
    data = clusters(day, j);
    bands.set(key, data);
  }
  return data;
}
const woods = new Map<number, Stand[]>();
export function grove(i: number, j: number) {
  const key = i * 2048 + j;
  const known = woods.get(key);
  if (known) return known;
  const list: Stand[] = [];
  woods.set(key, list);
  let seed = 8746431 + key * 97;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const count = [13, 28, 12, 9, 10, 15][zone((i + 0.5) * blockSize, (j + 0.5) * blockSize)];
  const special = [...devices[7], ...springs[7], ...ports[7]].filter(
    (q) => abs(q.x - (i + 0.5) * blockSize) < 60 && abs(q.z - (j + 0.5) * blockSize) < 60,
  );
  for (let k = 0; k < count; k++) {
    const x = (i + rand()) * blockSize;
    const z = (j + rand()) * blockSize;
    const day = zone(x, z);
    const variant = rand();
    const type = rand() < 0.21 ? 0 : day === 1 && variant > 0.66 ? 7 : day === 0 && variant > 0.78 ? 7 : day + 1;
    const size = [3, 12, 39, 10, 25, 14, 15, 9][type] * (0.48 + rand() * 0.88);
    const radius = size * [0.932, 0.052, 0.043, 0.025, 0.189, 0.164, 0.052, 0.064][type];
    if (
      trailGap(x, z) < 5 + radius ||
      nodes.some((q) => hypot(q.x - x, q.z - z) < (q === nodes[24] ? 13 : 43)) ||
      special.some((q) => hypot(q.x - x, q.z - z) < radius + 6) ||
      list.some((q) => hypot(q.x - x, q.z - z) < radius + q.radius + 2)
    ) continue;
    const y = groundInRange(x, z);
    if (y < 0.55) continue;
    const height = type === 0 ? size * 0.63 : size;
    list.push({ x, y, z, height, size, variant, type, radius });
    rangeBlock(x, z, radius, height);
  }
  return list;
}
const empty: Obstacle[] = [];
export function barriers(z: number, x = 0) {
  if (wide(z)) {
    for (let i = floor((x - 10) / blockSize); i <= floor((x + 10) / blockSize); i++) for (let j = floor((z - 10) / blockSize); j <= floor((z + 10) / blockSize); j++) grove(i, j);
    return stoneLimits.get(floor(z)) || empty;
  }
  const day = dayAt(z);
  const v = local(z) / blockSize;
  const j = floor(v);
  stands(day, j);
  if (v - j < 0.14) stands(day, j - 1);
  if (v - j > 0.86) stands(day, j + 1);
  return stoneLimits.get(floor(z)) || empty;
}
