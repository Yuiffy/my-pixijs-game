import { gardenEast, gardenNorth, gardenSouth, gardenWest, inGarden, gardenLand } from './garden-plan';
import { cityLimit } from './north-plan';
import { isBasement, shore } from './river-ground';
import { slope, inside, depth } from './tunnel';
import { tiny, origin } from './mini-plan';
import {
  clear,
  dist,
  point,
  Point,
  range,
  trace,
  eye,
  candidates,
  walkable,
  half,
  floor,
  within,
  footRadius,
} from './world';
// Quantize walkable surfaces instead of projecting every target onto the street.
// Each cell can have multiple nodes, one for each floor.
const size = half * 2 + 1;
const nodes: Point[] = [];
// Levels in one cell have contiguous node ids. Keep them in floor insertion
// order: equal-cost paths affect seeded encounters.
const dreamHalf = 58;
const cells = new Int32Array(size * (size + half + dreamHalf));
const levels = new Uint8Array(cells.length);
const idx = (x: number, z: number) => (tiny(x)
  ? x - origin + half + (z + half + size) * size
  : x + half + (z + half) * size);
for (const [cx, h] of [
  [0, half],
  [origin, dreamHalf],
]) for (let z = 1 - h; z < Math.min(h, 177); z++) {
    const width = cx ? h : z < -120 ? cityLimit(z) + 1 : z < -85 ? 151 : 245;
    const end = !cx && z > gardenNorth && z < gardenSouth ? gardenEast : cx + width;
    for (let x = cx + 1 - width; x < end; x++) {
      // Polygon shores have no wall boxes. Keep navigation nodes a stride
      // inside the dry bank so steering can round a point on either axis.
      if (inGarden(x, z) && !dryBank(x, z, 0.61)) continue;
      const cell = idx(x, z);
      cells[cell] = nodes.length;
      const add = (y: number) => {
        const p = point(x, z, y);
        if (!clear(p, 0.43)) return;
        for (let id = cells[cell]; id < nodes.length; id++) if (Math.abs(nodes[id].y - y) < 0.3) return;
        nodes.push(p);
        levels[cell]++;
      };
      const ramp = slope(x, z);
      // Surface traffic sweeps the road. Both AI and walking routes must
      // enter the concourse; the F ramp and basement remain connected.
      if (x >= gardenWest || z > -125 || z < -135) add(ramp ?? shore(z, x));
      if (ramp === null && inside(x, z)) add(depth);
      for (const s of candidates(x, z)) {
        if (!walkable(s) || Math.abs(s.x - x) > s.w / 2 + 0.001 || Math.abs(s.z - z) > s.d / 2 + 0.001) continue;
        add(floor(x, z, s.y + s.h));
      }
    }
  }
// Reserve an edge slot for every adjacent level, including stairs and
// stacked roofs. No per-node array or fixed limit of eight outgoing edges.
const offsets = new Int32Array(nodes.length + 1);
const degree = new Uint16Array(nodes.length);
const steps = [-size - 1, -size, -size + 1, -1, 1, size - 1, size, size + 1];
nodes.forEach((p, i) => {
  const k = idx(p.x, p.z);
  let end = offsets[i];
  for (const step of steps) end += levels[k + step];
  offsets[i + 1] = end;
});
const links = new Int32Array(offsets[nodes.length]);
const link = (i: number, j: number) => {
  if (Math.abs(nodes[i].y - nodes[j].y) > 0.52) return;
  const a = nodes[i];
  const b = nodes[j];
  const mid = point((a.x + b.x) * 0.5, (a.z + b.z) * 0.5, (a.y + b.y) * 0.5);
  if (!clear(mid, 0.39)) return;
  if (Math.abs(a.y - b.y) > 0.28) {
    const lower = a.y < b.y ? a : b;
    const upper = a.y < b.y ? b : a;
    const m = floor(mid.x, mid.z, lower.y);
    if (upper.y - m > 0.31) return;
  }
  links[offsets[i] + degree[i]++] = j;
  links[offsets[j] + degree[j]++] = i;
};
nodes.forEach((p, i) => {
  const k = idx(p.x, p.z);
  for (const c of [k + 1, k + size]) {
    for (let j = cells[c]; j < cells[c] + levels[c]; j++) link(i, j);
  }
});
// The first pass inserts the axial steps. Every edge added after it is diagonal.
const axial = degree.slice();
nodes.forEach((p, i) => {
  const k = idx(p.x, p.z);
  // Only connect corners when both orthogonal alternatives are open.
  for (const c of [k + 1 + size, k - 1 + size]) {
    for (let j = cells[c]; j < cells[c] + levels[c]; j++) {
      let common = 0;
      for (let a = offsets[i]; a < offsets[i] + degree[i] && common < 2; a++) {
        for (let b = offsets[j]; b < offsets[j] + degree[j]; b++) if (links[a] === links[b]) {
          common++;
          break;
        }
      }
      if (common >= 2) link(i, j);
    }
  }
});
function dryBank(x: number, z: number, margin: number) {
  return gardenLand(x, z) && (x - margin < gardenWest || gardenLand(x - margin, z)) && gardenLand(x + margin, z) &&
    gardenLand(x, z - margin) && gardenLand(x, z + margin);
}
export const navCount = nodes.length;
function closest(p: Point, perched = false) {
  const i = idx(Math.round(p.x), Math.round(p.z));
  let best = Infinity;
  let j = -1;
  const check = (k: number) => {
    for (let n = cells[k]; n < cells[k] + levels[k]; n++) {
      const q = nodes[n];
      if (perched && (q.y > p.y + 0.31 || !clear(point(q.x, q.z, p.y), 0.43))) continue;
      const d = range(p, q) + Math.abs(p.y - q.y) * 0.8;
      if (d < best) {
        best = d;
        j = n;
      }
    }
  };
  check(i);
  if (best < 0.78) return j;
  const r = perched ? 6 : 3;
  for (let z = -r; z <= r; z++) for (let x = -r; x <= r; x++) check(i + x + size * z);
  return j;
}
// A click inside a shop wall should route to reachable pavement, never
// the centre of a solid. Search only this floor; a quay is still street level.
export function streetPin(player: Point, p: Point, layer: number) {
  const candidatesOnLevel: { q: Point; cost: number }[] = [];
  const radius = layer === 0 ? 22 : layer === 3 ? 14 : 24;
  const k = idx(Math.round(p.x), Math.round(p.z));
  for (let z = -radius; z <= radius; z++) for (let x = -radius; x <= radius; x++) {
      if (x * x + z * z > radius * radius) continue;
      const cell = k + x + z * size;
      for (let id = cells[cell]; id < cells[cell] + levels[cell]; id++) {
        const q = nodes[id];
        if (!degree[id] || tiny(q.x) || Math.abs(q.x - p.x) > radius || isBasement(q) !== (layer === 3)) continue;
        const grade = layer === 0 ? shore(q.z, q.x) : layer === 3 ? depth : 4.5 * layer;
        if (Math.abs(q.y - grade) > 0.45) continue;
        candidatesOnLevel.push({ q, cost: dist(q, p) + Math.abs(q.y - grade) });
      }
    }
  candidatesOnLevel.sort((a, b) => a.cost - b.cost);
  for (const { q } of candidatesOnLevel.slice(0, 8)) {
    if (range(player, q) < 1.35 || route(player, q).length) return { ...q, name: dist(p, q) > 1.5 ? '附近可走处' : '自定标记' };
  }
  return null;
}
// A* with a reused binary heap. No frame-time allocation for the closed set.
const cost = new Float64Array(nodes.length);
const from = new Int32Array(nodes.length);
// The heap holds the frontier, not the whole grid. It can grow for
// long diagonal searches and keeps the high-water capacity for later runs.
let ids = new Int32Array(8192);
let weight = new Float64Array(ids.length);
function growFrontier() {
  const nextIds = new Int32Array(ids.length * 2);
  const nextWeight = new Float64Array(nextIds.length);
  nextIds.set(ids);
  nextWeight.set(weight);
  ids = nextIds;
  weight = nextWeight;
}
// The heuristic only reads integer grid coordinates.
const column = Int16Array.from(nodes, (p) => p.x);
const row = Int16Array.from(nodes, (p) => p.z);
// A positive stamp is discovered. A negative stamp is settled.
// Small searches never clear every square in the city.
const state = new Int32Array(nodes.length);
let run = 0;
function startCell(a: Point) {
  // Knockback can strand an agent on a planter just below an elevated path.
  // Start with a clear step off the prop before following the ground route.
  const perched =
    a.y > floor(a.x, a.z, a.y) + 0.31 &&
    candidates(a.x, a.z).some((s) => !walkable(s) && Math.abs(s.y + s.h - a.y) < 0.011 && within(a, s, footRadius));
  return { first: closest(a, perched), perched };
}
// Individual routes use A*. The list in M needs many of the same paths
// at once. Omitting the heuristic gives a single shared shortest-path tree.
function explore(first: number, last: number, below = false) {
  const t = nodes[last];
  let n = 1;
  ids[1] = first;
  weight[1] = 0;
  if (++run === 0x7fffffff) {
    state.fill(0);
    run = 1;
  }
  state[first] = run;
  cost[first] = 0;
  while (n) {
    const q = ids[1];
    const value = weight[n];
    const id = ids[n--];
    let k = 1;
    while (k * 2 <= n) {
      let child = k * 2;
      if (child < n && weight[child + 1] < weight[child]) child++;
      if (weight[child] >= value) break;
      ids[k] = ids[child];
      weight[k] = weight[child];
      k = child;
    }
    ids[k] = id;
    weight[k] = value;
    if (state[q] === -run) continue;
    state[q] = -run;
    if (q === last) break;
    const start = offsets[q];
    const end = start + degree[q];
    const diagonal = start + axial[q];
    for (let i = start; i < end; i++) {
      const j = links[i];
      if (state[j] === -run) continue;
      if (below && nodes[j].y >= -0.42) continue;
      const next = cost[q] + (i < diagonal ? 1 : 1.41421);
      if (state[j] === run && next >= cost[j]) continue;
      state[j] = run;
      from[j] = q;
      cost[j] = next;
      let f = next;
      if (t) {
        const dx = Math.abs(t.x - column[j]);
        const dz = Math.abs(t.z - row[j]);
        f = next + Math.max(dx, dz) + 0.41421 * Math.min(dx, dz);
      }
      let h = ++n;
      if (h >= ids.length) growFrontier();
      while (h > 1 && weight[Math.floor(h / 2)] > f) {
        ids[h] = ids[Math.floor(h / 2)];
        weight[h] = weight[Math.floor(h / 2)];
        h = Math.floor(h / 2);
      }
      ids[h] = j;
      weight[h] = f;
    }
  }
}
function readPath(first: number, last: number, perched: boolean) {
  if (last < 0 || state[last] !== -run) return [];
  const path: Point[] = [];
  for (let i = last; i !== first; i = from[i]) path.push(nodes[i]);
  if (perched) path.push(nodes[first]);
  return path.reverse();
}
// Only the player's trail supplies a cache. AI splices its path while
// steering, so it always gets an independent array.
export class TrailPlan {
  first = -1;
  last = -1;
  perched = false;
  path: Point[] = [];
}
export function route(a: Point, b: Point, plan?: TrailPlan) {
  const { first, perched } = startCell(a);
  const last = closest(b);
  if (!plan) return connect(first, last, perched);
  if (plan.first === first && plan.last === last && plan.perched === perched) return plan.path;
  plan.path = connect(first, last, perched, plan.path);
  plan.first = first;
  plan.last = last;
  plan.perched = perched;
  return plan.path;
}
function connect(first: number, last: number, perched: boolean, previous?: readonly Point[]) {
  if (first < 0 || last < 0) return [];
  if (first === last) return perched ? [nodes[first]] : [];
  // The connected B1 has its own routes. Don't send a walker straight up
  // an exit and back down another for a destination on the same concourse.
  const below = isBasement(nodes[first]) && isBasement(nodes[last]);
  // A suffix of a shortest path is itself shortest. Keep the trail still
  // while walking along it. Match actual graph nodes, never just x/z.
  if (previous?.length && previous[previous.length - 1] === nodes[last] && !perched) {
    const index = previous.indexOf(nodes[first]);
    if (index !== -1) {
      const tail = previous.slice(index + 1);
      if (!below || tail.every((q) => q.y < -0.42)) return tail;
    }
  }
  explore(first, last, below);
  return readPath(first, last, perched);
}
export function streetDistances(a: Point, targets: Point[]) {
  const { first, perched } = startCell(a);
  if (first < 0) return targets.map(() => Infinity);
  const stops = targets.map((q) => closest(q));
  const lower = stops.map((j) => j >= 0 && isBasement(nodes[first]) && isBasement(nodes[j]));
  const result = targets.map(() => Infinity);
  for (const below of [true, false]) {
    if (!lower.includes(below)) continue;
    explore(first, -1, below);
    for (const [i, j] of stops.entries()) {
      if (lower[i] === below) result[i] = walkingDistance(a, readPath(first, j, perched), targets[i]);
    }
  }
  return result;
}
export function walkingDistance(a: Point, path: Point[], b: Point) {
  if (!path.length && range(a, b) > 1.6) return Infinity;
  let n = 0;
  let prev = a;
  for (const q of path) {
    n += range(prev, q);
    prev = q;
  }
  return n + range(prev, b);
}
export function quickExit<T extends Point>(p: Point, doors: T[]) {
  return walkingExit(p, doors).door;
}
export function walkingExit<T extends Point>(p: Point, doors: T[]) {
  const order = doors.slice().sort((a, b) => range(p, a) - range(p, b));
  let best = Infinity;
  let choice = order[0];
  for (const door of order) {
    if (range(p, door) >= best) break;
    const n = walkingDistance(p, route(p, door), door);
    if (n < best) {
      choice = door;
      best = n;
    }
  }
  return { door: choice, meters: best };
}
export function shortcut(a: Point, b: Point) {
  if (a.y >= 0 && Math.min(a.x, b.x) < gardenWest && Math.min(a.z, b.z) < -125 && Math.max(a.z, b.z) > -135) return false;
  if (Math.abs(a.y - b.y) > 0.18) return false;
  if (trace(eye(a, 0.58), eye(b, 0.58), 0.39) < 1) return false;
  // Cutting diagonally across a rooftop corner can step into a gap
  // between two samples. Keep both axis steps on the same surface.
  const elevated = a.y > 0.31 && a.x !== b.x && a.z !== b.z;
  const garden = inGarden(a.x, a.z) || inGarden(b.x, b.z);
  const n = elevated || garden ? Math.max(8, Math.ceil(dist(a, b) * 3)) : 8;
  const dx = (b.x - a.x) / n;
  const dz = (b.z - a.z) / n;
  for (let i = 1; i <= n; i++) {
    const x = a.x + dx * i;
    const z = a.z + dz * i;
    if (garden && inGarden(x, z) && (!dryBank(x, z, 0.32) || !gardenLand(x, z - dz))) return false;
    if (Math.abs(floor(x, z, a.y) - a.y) > 0.2) return false;
    if (elevated && (Math.abs(floor(x - dx, z, a.y) - a.y) > 0.2 || Math.abs(floor(x, z - dz, a.y) - a.y) > 0.2)) {
      return false;
    }
  }
  return true;
}
export function steer(a: Point, b: Point, path: Point[]) {
  while (path.length && dist(a, path[0]) < 0.49) path.shift();
  if (!path.length) return b;
  let i = Math.min(path.length - 1, 6);
  while (i > 0 && !shortcut(a, path[i])) i--;
  if (i > 0) path.splice(0, i);
  return path[0];
}
