import { avatar, footing, startOf, type Hiker, type Trip } from './walk';
import { dropAt, itemNames, type Held } from './things';
import { dayAt, inRange, lengths } from './range';
import { devices, wild } from './routebook';
import { ground, pt, type Point } from './island';
import { baseZ, chartVersion, nodes, OPEN, links, paths, mapStacks } from './atlas';
import { newSupper, validSupper } from './supper';
import { weighLeaves } from './leaves';

export interface Checkpoint {
  schema: 1;
  chart?: number;
  time: number;
  t: Trip;
  guide: {
    x: number;
    z: number;
    facing: number;
    travel: number;
    rush: number;
    tally: number;
    ate: number;
    hand: Held | null;
  };
}
export function checkpoint(t: Trip, p: Hiker, others: Hiker[] = []): Checkpoint {
  // A save is a travelogue, not a room backup. Strip names, session IDs,
  // messages, transient effects and guest seats. Keep settled puzzle props.
  const state: Trip = JSON.parse(JSON.stringify(t));
  state.quiet = false;
  state.locked = false;
  state.horn = null;
  state.flare = null;
  state.puffs = [];
  state.fruit.last = '';
  state.diners = state.diners.map((_, i) => `shared-${i}`);
  state.crowd = [0, 0];
  state.soupSince = -1;
  for (const g of state.drops) delete g.thrownBy;
  if (state.trek) {
    state.trek.toss = null;
    state.trek.sailAt = -120;
    for (const task of state.trek.tasks) task.people = ['', '', ''];
  }
  for (const guest of others) {
    if (guest.id === p.id || !guest.hand) continue;
    // Return others' hands to the hillside. Quest tokens are never evicted
    // and can be recalled from the blossom at which they were earned.
    const at = pt(guest.body.safeX, guest.body.safeZ);
    dropAt(state, guest.hand, at, at, ground(at.x, at.z) + 0.62, 0.04);
  }
  weighLeaves(state, []);
  const { safeX: x, safeZ: z, facing, travel, rush } = p.body;
  return {
    schema: 1,
    ...(state.trek?.day === OPEN ? { chart: chartVersion } : {}),
    time: Date.now(),
    t: state,
    guide: { x, z, facing, travel, rush, tally: p.tally, ate: p.ate, hand: p.hand ? { ...p.hand } : null },
  };
}
function valid(h: Held | null) {
  return (
    !h || (Object.prototype.hasOwnProperty.call(itemNames, h.item) && Number.isInteger(h.n) && Number.isFinite(h.made) &&
      (h.item !== 'filefish' || (h.n >= 0 && h.n <= 2)) &&
      (h.item !== 'map' || (h.n >= 0 && h.n < mapStacks.length)))
  );
}
// The first public island had the same numbered places, but the distances
// were much longer. Keep offsets inside each puzzle intact, especially
// weights left on the shells. Shrink only the gaps between clearings.
const oldChart = [
  [-220, -1190],
  [555, -1550],
  [-1040, -1610],
  [-1270, -740],
  [-680, -190],
  [-1480, 410],
  [910, -940],
  [1350, -210],
  [330, -390],
  [-780, 770],
  [-1350, 1420],
  [-440, 1810],
  [735, 340],
  [1400, 900],
  [735, 1440],
  [80, 870],
  [250, 1990],
  [1160, 2140],
  [-515, -1730],
  [-1150, -110],
  [940, -335],
  [-940, 1280],
  [1060, 1020],
  [0, 2490],
  [0, -1450],
];
// Recover along-path progress from version 1. The link order has not
// changed. Only evaluate the old polyline for saves on the open island.
function oldRoad(q: Point) {
  let dist = 15 * 15;
  let target: Point | undefined;
  for (let i = 0; i < links.length; i++) {
    const [a, b, width] = links[i];
    const bend = [48, -94, 64][i] ?? width;
    const [x, y] = oldChart[a];
    const dx = oldChart[b][0] - x;
    const dy = oldChart[b][1] - y;
    const length = Math.hypot(dx, dy);
    const n = Math.ceil(length / 23);
    const z = y + baseZ;
    if (
      Math.abs(q.x - x - dx / 2) > Math.abs(dx) / 2 + Math.abs(bend) + 42 ||
      Math.abs(q.z - z - dy / 2) > Math.abs(dy) / 2 + Math.abs(bend) + 42
    ) continue;
    let ax = x;
    let az = z;
    for (let j = 1; j <= n; j++) {
      const f = j / n;
      const side = Math.sin(Math.PI * f) * (bend + 19 * Math.sin(f * 14 + a) + 7 * Math.sin(f * 29 + b));
      const bx = x + dx * f + (dy * side) / length;
      const bz = z + dy * f - (dx * side) / length;
      const u = bx - ax;
      const v = bz - az;
      const t = Math.max(0, Math.min(1, ((q.x - ax) * u + (q.z - az) * v) / (u * u + v * v)));
      const ox = q.x - ax - u * t;
      const oz = q.z - az - v * t;
      if (ox * ox + oz * oz < dist) {
        dist = ox * ox + oz * oz;
        const road = paths[i];
        const index = ((j - 1 + t) * (road.length - 1)) / n;
        const k = Math.min(road.length - 2, Math.floor(index));
        const r = road[k];
        const s = road[k + 1];
        target = pt(r.x + (s.x - r.x) * (index - k) + ox * 0.5, r.z + (s.z - r.z) * (index - k) + oz * 0.5);
      }
      ax = bx;
      az = bz;
    }
  }
  return target;
}
function relocate(q: Point, traveler = false) {
  let nearest = 0;
  let best = Infinity;
  const y = q.z - baseZ;
  for (let i = 0; i < oldChart.length; i++) {
    const [x, z] = oldChart[i];
    const gap = Math.hypot(x - q.x, z - y);
    if (gap < best) {
      nearest = i;
      best = gap;
    }
  }
  const home = nodes[nearest];
  const [x, z] = oldChart[nearest];
  const scale = best <= 40 ? 1 : Math.max(0.42, 40 / best);
  const local = pt(home.x + (q.x - x) * scale, home.z + (y - z) * scale);
  // Preserve weights on the pedals and players by an actual interaction.
  // A walker passing by the same clearing should stay on their path.
  const overlook = nearest < 18 && Math.hypot(q.x - x, y - z + 33) < 1.5;
  const passing =
    traveler &&
    !overlook &&
    best > 18 &&
    !devices[OPEN].some((d) => d.area === nearest && Math.hypot(local.x - d.x, local.z - d.z) < 4);
  const dest = (best > 40 || passing ? oldRoad(q) : undefined) ?? local;
  const safe = footing(dest, Math.atan2(home.x - dest.x, home.z - dest.z)) || home;
  q.x = safe.x;
  q.z = safe.z;
}
function upgrade(value: Checkpoint) {
  const { t, guide } = value;
  const w = t.trek!;
  relocate(guide, true);
  for (const q of t.drops) {
    relocate(q);
    q.from = pt(q.x, q.z);
    q.hi = ground(q.x, q.z) + 0.62;
    q.born = t.elapsed - 0.1;
    q.duration = 0.04;
  }
  w.stock = {};
  w.orchard = {};
  w.toss = null;
  w.sailAt = -120;
  value.chart = chartVersion;
}
export function parseCheckpoint(s: string): Checkpoint | undefined {
  if (s.length > 150000) return;
  try {
    const value: Checkpoint = JSON.parse(s);
    const { t, guide } = value;
    if (
      value.schema !== 1 ||
      !Number.isSafeInteger(value.time) ||
      !Number.isInteger(t.seed) ||
      !Number.isFinite(t.elapsed) ||
      t.elapsed < 0
    ) return;
    if (![guide.x, guide.z, guide.facing, guide.travel, guide.rush].every(Number.isFinite) || !valid(guide.hand)) return;
    const w = t.trek;
    if (
      w &&
      (!Number.isInteger(w.day) ||
        w.day < 0 ||
        (w.day > lengths.length && w.day !== 7) ||
        w.previous.length !== (w.day === 7 ? 0 : w.day) ||
        w.tasks.length !== (w.day === 7 ? 18 : wild(w) ? 3 : 0))
    ) return;
    if (w?.tasks.some((a) => a.people.length !== 3 || a.times.length !== 3 || a.state.length !== 3)) return;
    if (
      !t.fruit ||
      !t.drops.every((g) => valid(g) && Number.isFinite(g.x) && Number.isFinite(g.z)) ||
      t.drops.length > 48 ||
      !Array.isArray(t.tables)
    ) return;
    if (w?.day === OPEN) {
      if (value.chart === undefined || value.chart === 1) {
        upgrade(value);
        w.supper = newSupper();
      } else if (value.chart === 2) {
        value.chart = chartVersion;
        w.supper = newSupper();
      } else {
        // The river changes elevations but not coordinates, puzzle IDs or stock.
        // restoreBody samples the new ground height at the saved spot.
        if (value.chart === 3) value.chart = chartVersion;
        if (value.chart !== chartVersion || !w.supper || !validSupper(w.supper, t.seed, t.elapsed)) return;
      }
      weighLeaves(t, []);
    }
    return value;
  } catch {
    return undefined;
  }
}
export function restoreBody(t: Trip, p: Hiker, g: Checkpoint['guide']) {
  const { z, travel, rush, facing, hand, tally, ate } = g;
  const onTrail = wild(t.trek) ? inRange(z) && dayAt(z) === t.trek.day : !inRange(z);
  // Older hikes may have stopped on what is now a stump or a nest.
  const q = (onTrail && footing(g, facing + Math.PI)) || startOf(t);
  Object.assign(p, { body: { ...avatar(q), travel, rush, facing }, hand, tally, ate });
}
