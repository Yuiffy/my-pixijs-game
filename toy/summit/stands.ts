import { riverNear, spouts } from './brook';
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
import { wide, zone, nodes, trailGap, start, beach } from './atlas';
import { jug, launch, nests, packet, seats, spuds, springPot, standee, wok, ladles, presses } from './supper';
import { landmarkFeet } from './sightlines';
import { leafTips } from './leaves';
import { chases } from './wayside';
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
for (const q of landmarkFeet) rangeBlock(q.x, q.z, q.radius, q.height);
for (const q of spouts) rangeBlock(q.x, q.z, q.size * 2.25, q.size * 3.8);
for (const q of [jug, packet, launch, ...nests]) rangeBlock(q.x, q.z, 1.39, 1.31);
for (const q of seats) {
  rangeBlock(q.x, q.z, 1.19, 0.92);
  rangeBlock(q.x, q.z - 1.97, 1.09, 2.42);
}
rangeBlock(standee.x, standee.z - 0.64, 0.94, 1.42);
rangeBlock(beach.x, beach.z, 0.22, 6);
rangeBlock(spuds.x, spuds.z - 3.34, 1.52, 1.24);
rangeBlock(wok.x, wok.z, 2.45, 2.28);
rangeBlock(springPot.x, springPot.z, 1.93, 1.42);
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
const props = [...devices[7], ...springs[7], ...ports[7], ...chases.flatMap((c) => c.points), ...ladles, ...presses, wok, spuds];
export function fieldProps(i: number, j: number) {
  return props.filter((q) => abs(q.x - (i + 0.5) * blockSize) < 60 && abs(q.z - (j + 0.5) * blockSize) < 60);
}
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
  const count = [16, 30, 14, 11, 12, 18][zone((i + 0.5) * blockSize, (j + 0.5) * blockSize)];
  const special = fieldProps(i, j);
  for (let k = 0; k < count; k++) {
    const x = (i + rand()) * blockSize;
    const z = (j + rand()) * blockSize;
    const day = zone(x, z);
    const variant = rand();
    // A clearing grades from scree and saplings to groups of mature trees.
    const glade = sin(x * 0.045 + z * 0.019) * 0.6 + sin(z * 0.074 - x * 0.032) * 0.4;
    const rock = rand() < (day === 3 ? 0.39 : 0.18) - 0.18 * glade;
    const leafy = (day === 0 && glade > 0.38) || (day === 1 && glade < -0.25);
    const type = rock ? 0 : leafy ? 7 : day === 1 && variant < 0.21 ? 1 : day + 1;
    const gap = trailGap(x, z);
    let growth = (0.59 + rand() * 0.59 + 0.22 * glade) * (gap < 10 ? 0.76 : 1);
    if (type === 6) growth *= 0.41 + 0.64 * variant;
    // Wind strips the flanks down to low shelves. Only the crests
    // retain a few tall pillars of sandstone.
    if (type === 4) growth *= 0.28 + Math.max(0, glade + 0.25) * 0.62;
    const size = [2.7, 11, 28, 10, 16, 10, 12, 9][type] * growth;
    const radius = type === 4
      ? Math.min(0.46 * size, 1.45 + size * 0.104 + variant * 1.41)
      : size * [0.932, 0.052, 0.043, 0.025, 0, 0.164, 0.052, 0.064][type];
    const spread = type === 4 ? radius * 1.54 : size * [1, 0.3, 0.18, 0.63, 0, 0.52, 0.3, 0.56][type];
    const north = z - start.z;
    if (
      gap < 5 + radius ||
      riverNear(x, z, 11 + spread) ||
      spouts.some((q) => hypot(q.x - x, q.z - z) < q.size * 3 + spread) ||
      leafTips.some((q) => hypot(q.x - x, q.z - z) < 3.6 + spread) ||
      (abs(z - beach.z) < 23 && abs(x - beach.x) < 22 + spread) ||
      (north < 0 && north > -52 && abs(x - (7 - north * 0.12)) < spread + 5) ||
      (glade < -0.48 && variant < 0.77) ||
      // Frame both coastal destinations from the spawn, including the tree crowns.
      (north > -6 && north < 175 && abs(x - start.x) < 0.73 * north + spread + 6) ||
      nodes.some((q) => hypot(q.x - x, q.z - z) < (q === start ? 14 : 43)) ||
      landmarkFeet.some((q) => hypot(q.x - x, q.z - z) < q.radius + spread + 2) ||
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
