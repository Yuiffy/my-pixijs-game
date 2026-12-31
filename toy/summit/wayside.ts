import { boat, coast, fires, islandHeight, paths, sites, start, stopPoints, trailGap, zone } from './atlas';
import { landmarkFeet } from './sightlines';
import type { Point } from './island';
import type { Spring } from './routebook';

export interface Chase {
  id: number;
  points: Point[];
  biome: number;
  treat: 'tea' | 'juice' | 'milk' | 'cloud';
}
export type Orchard = Record<number, [phase: 1 | 2 | 3, at: number]>;

const nearStart = (x: number, z: number) => ({ x: start.x + x, z: start.z + z });
export const chases: Chase[] = [
  { id: 0, points: [nearStart(-3, 15), nearStart(6, 25), nearStart(-6, 34)], biome: 0, treat: 'juice' },
];

type Supply = 'tea' | 'juice' | 'milk' | 'cloud' | 'horn' | 'lens' | 'flare' | 'radio';
type Encounter = Supply | 'fruit' | 'caps' | 'pair' | 'air' | 'echo';
export const trailSupplies: (Point & { item: Supply })[] = [{ ...nearStart(7, 8), item: 'horn' }];
export const trailSprings: Spring[] = [];

// Distances along each trail in metres, negative on the left bank. Each
// stretch has a different rhythm. Leave the short approaches to the ferry
// and the crossing by the eggs open. The longest climbs mix rests and lifts.
const routes: [number, Encounter][][] = [
  // Below the ridge: the first fruit leads towards the nest. Radios on
  // the other fork let a pair call back from the three singing shells.
  [],
  [[76, 'radio']],
  [[-71, 'air']],
  [
    [83, 'air'],
    [-180, 'fruit'],
  ],
  [[-116, 'juice']],
  [
    [-95, 'air'],
    [190, 'lens'],
    [-284, 'fruit'],
    [390, 'pair'],
  ],
  [
    [94, 'cloud'],
    [-186, 'air'],
    [278, 'fruit'],
    [-378, 'air'],
    [434, 'tea'],
    [484, 'caps'],
  ],
  [
    [-103, 'air'],
    [205, 'pair'],
    [-310, 'radio'],
    [425, 'caps'],
  ],
  [
    [105, 'lens'],
    [-211, 'fruit'],
    [316, 'air'],
  ],
  [
    [-105, 'fruit'],
    [217, 'air'],
  ],
  [
    [108, 'air'],
    [-231, 'cloud'],
  ],
  // Water, reeds, two ferry landings.
  [],
  [
    [-105, 'air'],
    [213, 'fruit'],
    [-323, 'horn'],
  ],
  [
    [85, 'air'],
    [-183, 'milk'],
  ],
  [[-96, 'cloud']],
  // Redwood detours. A spare jump can bridge gaps between mushroom runs.
  [
    [-100, 'pair'],
    [195, 'flare'],
  ],
  [
    [90, 'tea'],
    [-184, 'caps'],
    [276, 'fruit'],
  ],
  [
    [86, 'caps'],
    [-177, 'lens'],
  ],
  [[-114, 'fruit']],
  [
    [106, 'air'],
    [-198, 'pair'],
    [299, 'fruit'],
  ],
  [
    [-98, 'radio'],
    [191, 'caps'],
    [-280, 'fruit'],
    [374, 'air'],
  ],
  [
    [102, 'pair'],
    [-209, 'air'],
  ],
  [
    [86, 'caps'],
    [-189, 'air'],
    [290, 'radio'],
    [-386, 'fruit'],
  ],
  // The sunlit ridge, where it is worth looking back over the valley.
  [[127, 'fruit']],
  [[-90, 'air']],
  [
    [-91, 'fruit'],
    [187, 'air'],
    [-287, 'cloud'],
  ],
  [
    [99, 'air'],
    [-205, 'flare'],
    [301, 'air'],
  ],
  [
    [64, 'pair'],
    [-143, 'air'],
  ],
  [
    [102, 'air'],
    [-208, 'tea'],
    [308, 'pair'],
  ],
  [
    [-107, 'fruit'],
    [219, 'air'],
  ],
  // Sounding crystals can be skated either way. On the long crossing
  // above the marsh the last two notes point into the snowy pass.
  [
    [94, 'milk'],
    [-190, 'echo'],
    [291, 'fruit'],
    [-399, 'air'],
  ],
  [
    [-104, 'fruit'],
    [213, 'echo'],
  ],
  [
    [-84, 'cloud'],
    [143, 'air'],
    [297, 'echo'],
  ],
  [
    [101, 'air'],
    [-197, 'fruit'],
    [303, 'echo'],
    [-415, 'radio'],
    [525, 'pair'],
  ],
  [
    [-94, 'echo'],
    [196, 'tea'],
    [-333, 'air'],
  ],
  [
    [-88, 'lens'],
    [190, 'fruit'],
    [-304, 'echo'],
  ],
  [
    [105, 'echo'],
    [-202, 'air'],
    [299, 'pair'],
  ],
  [[-82, 'echo']],
  [
    [112, 'air'],
    [-216, 'echo'],
    [334, 'fruit'],
    [-422, 'pair'],
  ],
  [[-79, 'fruit']],
  // Snow fields. Let the party regroup at the last ascent, then glide
  // back down past the crystal pools once the fire has been lit.
  [
    [103, 'echo'],
    [-265, 'air'],
  ],
  [
    [-92, 'pair'],
    [193, 'fruit'],
    [-291, 'echo'],
  ],
  [
    [90, 'horn'],
    [-190, 'air'],
    [295, 'fruit'],
    [-388, 'pair'],
  ],
  [
    [104, 'air'],
    [-225, 'echo'],
  ],
  [
    [-91, 'flare'],
    [186, 'air'],
  ],
  [
    [-104, 'pair'],
    [212, 'fruit'],
    [294, 'pair'],
    [-348, 'lens'],
    [465, 'air'],
  ],
  [
    [97, 'echo'],
    [-192, 'air'],
    [293, 'tea'],
    [-391, 'caps'],
    [536, 'air'],
  ],
  [
    [104, 'air'],
    [-213, 'fruit'],
    [320, 'caps'],
  ],
];
const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
function bounce(points: Point[]) {
  points.forEach((q, i) => {
    const to = points[i + 1];
    trailSprings.push({ ...q, type: 'cap', power: to ? 17.4 : 23.1, to });
  });
}
// Facing the sea at spawn? Follow a crescent of caps out above the surf,
// ending with a free jump towards the lookout and the first camp.
bounce([nearStart(6, -16), nearStart(-1, -31), nearStart(-17, -39), nearStart(-33, -42)]);

const taken = [...trailSprings, ...trailSupplies, ...chases[0].points, ...boat];
const patterns: Partial<Record<Encounter, [number, number][]>> = {
  fruit: [
    [-11, 2.4],
    [0, -4.2],
    [12, 3.9],
  ],
  radio: [
    [-3.6, 4.7],
    [3.6, 4.7],
  ],
  caps: [
    [-16, 5.4],
    [0, 9.2],
    [17, 5.7],
  ],
  pair: [
    [-8, 5.8],
    [8, 7.4],
  ],
  echo: [
    [-17, 5.3],
    [0, 6.5],
    [18, 5.1],
  ],
};
function shape(id: number, kind: Encounter, at: Point): [number, number][] {
  if (kind === 'fruit') {
    // Skirt the trunks or reeds before crossing back to the trail. On
    // exposed ledges, take a longer first leap and a short hop back across.
    const biome = zone(at.x, at.z);
    if (biome === 1 || biome === 2) return [
        [-11, 2.4],
        [0, 7.4],
        [11, -3.8],
      ];
    if (biome === 3 || biome === 5) return [
        [-11, 2.4],
        [2, -5.7],
        [10, 2.3],
      ];
  }
  if (kind === 'echo' && id % 2) return [
      [-17, 5.3],
      [-3, 8.1],
      [16, 5.8],
    ];
  return patterns[kind] ?? [[0, kind === 'air' ? 6.4 : 4.8]];
}
// Keep paths walkable in both directions. A cluster that overlaps another
// trail may cross to the other bank, but never crowd out a nearby clearing.
function suitable(p: Point, kind: Encounter) {
  return (
    (kind === 'fruit' || trailGap(p.x, p.z) > 3.8) &&
    coast(p.x, p.z) > 32 &&
    islandHeight(p.x, p.z) > 0.7 &&
    !landmarkFeet.some((q) => dist(p, q) < q.radius + 6) &&
    !sites.some((q) => dist(p, q) < 41) &&
    !fires.some((q) => dist(p, q) < 21) &&
    !stopPoints.some((q) => dist(p, q) < 8) &&
    !taken.some((q) => dist(p, q) < 34)
  );
}

function place(kind: Encounter, group: Point[]) {
  const first = group[0];
  const biome = zone(first.x, first.z);
  taken.push(...group);
  switch (kind) {
    case 'fruit': {
      const treat = (['juice', 'tea', 'milk', 'cloud', 'juice', 'tea'] as const)[biome];
      chases.push({ id: chases.length, biome, points: group, treat });
      break;
    }
    case 'caps':
    case 'pair':
      bounce(group);
      break;
    case 'air':
      trailSprings.push({ ...first, type: 'air', power: [26, 24, 20, 28, 23, 26][biome] });
      break;
    case 'echo':
      group.forEach((p, hue) => trailSprings.push({ ...p, type: 'echo', power: 2.9, hue }));
      break;
    default:
      group.forEach((p) => trailSupplies.push({ ...p, item: kind }));
      break;
  }
}
routes.forEach((entries, id) => {
  const path = paths[id];
  const meters = [0];
  for (let i = 1; i < path.length; i++) meters.push(meters[i - 1] + dist(path[i], path[i - 1]));
  function point(d: number, side: number) {
    const i = meters.findIndex((s) => s >= d);
    const a = path[i - 1];
    const b = path[i];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const length = meters[i] - meters[i - 1];
    const t = (d - meters[i - 1]) / length;
    return { x: a.x + dx * t + (side * dz) / length, z: a.z + dz * t - (side * dx) / length };
  }
  for (const [mark, kind] of entries) {
    for (const shift of [0, -10, 10, -19, 19]) {
      const center = Math.abs(mark) + shift;
      if (center < 20 || center + 20 >= meters[meters.length - 1]) continue;
      const steps = shape(id, kind, point(center, 0));
      const group = [Math.sign(mark), -Math.sign(mark)]
        .map((sign) => steps.map(([d, side]) => point(center + d, side * sign)))
        .find((row) => row.every((p) => suitable(p, kind)));
      if (group) {
        place(kind, group);
        break;
      }
    }
  }
});

export const hopSeconds = 0.95;
export const gustRadius = 29;
export const gustSeconds = 18;
export function fruitPhase(state: Orchard[number] | undefined, time: number) {
  if (!state || !Number.isFinite(state[1]) || time - state[1] >= (state[0] === 3 ? 55 : 16)) return 0;
  if (state[0] !== 1 && state[0] !== 2 && state[0] !== 3) return 0;
  return state[0];
}

// Only the last hop is synchronized. Everyone sees the same arc, including
// someone joining the room in the middle of a chase.
export function chasePose(w: { orchard?: Orchard }, q: Chase, time: number) {
  const state = w.orchard?.[q.id];
  const phase = fruitPhase(state, time);
  const age = phase ? Math.max(0, time - state![1]) : 100;
  const end = q.points[Math.min(phase, 2)];
  const bob = Math.sin(time * 2.8 + q.id) * 0.16;
  if ((phase === 1 || phase === 2) && age < hopSeconds) {
    const from = q.points[phase - 1];
    const u = age / hopSeconds;
    const f = u * u * (3 - 2 * u);
    const x = from.x + (end.x - from.x) * f;
    const z = from.z + (end.z - from.z) * f;
    const y = islandHeight(x, z) + 2 + bob + 14 * u * (1 - u);
    return { x, y, z, phase, age };
  }
  return { x: end.x, y: islandHeight(end.x, end.z) + 2 + bob, z: end.z, phase, age };
}
