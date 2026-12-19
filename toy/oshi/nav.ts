import { slope, inside, depth } from './tunnel';
import { tiny, origin } from './mini-plan';
import { clear, dist, point, Point, range, trace, eye, candidates, walkable, half, floor } from './world';
// Quantize walkable surfaces instead of projecting every target onto the street.
// Each cell can have multiple nodes, one for each floor.
const size = half * 2 + 1;
const nodes: Point[] = [];
const adj: number[][] = [];
const cells: number[][] = [];
const idx = (x: number, z: number) => (tiny(x) ? x - origin + half + (z + half + size) * size : x + half + (z + half) * size);
for (const [cx, h] of [
  [0, half],
  [origin, 58],
]) for (let z = 1 - h; z < h; z++) for (let x = cx + 1 - h; x < cx + h; x++) {
      const cell: number[] = [];
      cells[idx(x, z)] = cell;
      const add = (y: number) => {
        const p = point(x, z, y);
        if (clear(p, 0.43) && !cell.some((n) => Math.abs(nodes[n].y - y) < 0.3)) {
          cell.push(nodes.length);
          nodes.push(p);
          adj.push([]);
        }
      };
      const ramp = slope(x, z);
      add(ramp ?? 0);
      if (ramp === null && inside(x, z)) add(depth);
      for (const s of candidates(x, z)) {
        if (!walkable(s) || Math.abs(s.x - x) > s.w / 2 + 0.001 || Math.abs(s.z - z) > s.d / 2 + 0.001) continue;
        add(floor(x, z, s.y + s.h));
      }
    }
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
  adj[i].push(j);
  adj[j].push(i);
};
nodes.forEach((p, i) => {
  const k = idx(p.x, p.z);
  for (const d of [1, size]) for (const j of cells[k + d] || []) link(i, j);
});
nodes.forEach((p, i) => {
  const k = idx(p.x, p.z);
  for (const d of [1, -1]) for (const j of cells[k + d + size] || []) {
      if (adj[i].filter((n) => adj[j].includes(n)).length >= 2) link(i, j);
    }
});
export const navCount = nodes.length;
function closest(p: Point) {
  const i = idx(Math.round(p.x), Math.round(p.z));
  let best = Infinity;
  let j = -1;
  const check = (k: number) => {
    for (const n of cells[k] || []) {
      const q = nodes[n];
      const d = range(p, q) + Math.abs(p.y - q.y) * 0.8;
      if (d < best) {
        best = d;
        j = n;
      }
    }
  };
  check(i);
  if (best < 0.78) return j;
  for (let z = -3; z <= 3; z++) for (let x = -3; x <= 3; x++) check(i + x + size * z);
  return j;
}
// A* with a reused binary heap. No frame-time allocation for the closed set.
const cost = new Float64Array(nodes.length);
const from = new Int32Array(nodes.length);
const ids = new Int32Array(nodes.length * 4);
const weight = new Float64Array(ids.length);
const closed = new Uint32Array(nodes.length);
let run = 0;
export function route(a: Point, b: Point) {
  const first = closest(a);
  const last = closest(b);
  if (first < 0 || last < 0 || first === last) return [];
  const t = nodes[last];
  let n = 1;
  ids[1] = first;
  weight[1] = 0;
  cost.fill(Infinity);
  cost[first] = 0;
  run++;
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
    if (closed[q] === run) continue;
    closed[q] = run;
    if (q === last) break;
    const current = nodes[q];
    for (const j of adj[q]) {
      if (closed[j] === run) continue;
      const p = nodes[j];
      const next = cost[q] + (p.x !== current.x && p.z !== current.z ? 1.41421 : 1);
      if (next >= cost[j]) continue;
      from[j] = q;
      cost[j] = next;
      const dx = Math.abs(t.x - p.x);
      const dz = Math.abs(t.z - p.z);
      const f = next + Math.max(dx, dz) + 0.41421 * Math.min(dx, dz);
      let h = ++n;
      while (h > 1 && weight[Math.floor(h / 2)] > f) {
        ids[h] = ids[Math.floor(h / 2)];
        weight[h] = weight[Math.floor(h / 2)];
        h = Math.floor(h / 2);
      }
      ids[h] = j;
      weight[h] = f;
    }
  }
  if (closed[last] !== run) return [];
  const path: Point[] = [];
  for (let i = last; i !== first; i = from[i]) path.push(nodes[i]);
  return path.reverse();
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
  return choice;
}
export function shortcut(a: Point, b: Point) {
  if (Math.abs(a.y - b.y) > 0.18) return false;
  if (trace(eye(a, 0.58), eye(b, 0.58), 0.39) < 1) return false;
  // Cutting diagonally across a rooftop corner can step into a gap
  // between two samples. Keep both axis steps on the same surface.
  const elevated = a.y > 0.31 && a.x !== b.x && a.z !== b.z;
  const n = elevated ? Math.max(8, Math.ceil(dist(a, b) * 3)) : 8;
  const dx = (b.x - a.x) / n;
  const dz = (b.z - a.z) / n;
  for (let i = 1; i <= n; i++) {
    const x = a.x + dx * i;
    const z = a.z + dz * i;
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
