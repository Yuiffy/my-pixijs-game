import { Point, distance, pt, mix, legal, obstaclesAt, trailDistance, ground } from './island';
import { free } from './walk';
import { inRange, travelRoute } from './range';

// A lazy one-metre grid and a weighted search. Prefer trails but allow free
// walking to a real player or a marker placed anywhere on the hillside.
const width = 241;
const cells = width * 770;
const grid = new Float32Array(cells);
const cost = new Float32Array(cells);
const via = new Int32Array(cells);
const seen = new Uint32Array(cells);
let stamp = 0;
const key = (x: number, z: number) => (z + 37) * width + x + 120;
const decode = (i: number) => pt((i % width) - 120, Math.floor(i / width) - 37);
const offsets = [1, -1, width, -width, width + 1, width - 1, 1 - width, -width - 1];
function weight(i: number) {
  if (grid[i]) {
    return grid[i];
  }
  const { x, z } = decode(i);
  if (!legal(x, z) || obstaclesAt(z, x).some((o) => (x - o.x) ** 2 + (z - o.z) ** 2 < (o.radius + 0.78) ** 2)) {
    grid[i] = -1;
  } else {
    const slope = Math.hypot(ground(x + 0.1, z) - ground(x - 0.1, z), ground(x, z + 0.1) - ground(x, z - 0.1)) * 5;
    grid[i] = 1 + Math.min(1.2, Math.max(0, trailDistance(x, z) + 0.3) * 0.34) + Math.max(0, slope - 0.32);
  }
  return grid[i];
}
function clear(a: Point, b: Point, pad: number) {
  const ds = Math.ceil(distance(a, b) * 3);
  for (let k = 1; k <= ds; k++) {
    const x = mix(a.x, b.x, k / ds);
    const z = mix(a.z, b.z, k / ds);
    if (!free(x, z)) {
      return false;
    }
    if (pad && obstaclesAt(z, x).some((o) => (o.x - x) ** 2 + (o.z - z) ** 2 < (o.radius + pad) ** 2)) {
      return false;
    }
  }
  return true;
}
function anchor(p: Point, upper: number) {
  let choice = 0;
  let low = 1e6;
  for (let d = 0; d <= 7; d++) {
    for (let dz = -d; dz <= d; dz++) {
      for (let dx = -d; dx <= d; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== d) {
          continue;
        }
        const i = key(Math.round(p.x) + dx, Math.round(p.z) + dz);
        if (i > upper || weight(i) < 0) {
          continue;
        }
        const q = decode(i);
        const dist = distance(p, q);
        if (dist < low && clear(p, q, 0)) {
          low = dist;
          choice = i;
        }
      }
    }
    if (choice) {
      break;
    }
  }
  return choice;
}
interface Link {
  id: number;
  f: number;
}
function push(heap: Link[], node: Link) {
  let i = heap.length;
  while (i) {
    const u = Math.floor((i - 1) / 2);
    if (heap[u].f < node.f) {
      break;
    }
    heap[i] = heap[u];
    i = u;
  }
  heap[i] = node;
}
function pop(heap: Link[]) {
  const n = heap[0];
  const last = heap.pop() as Link;
  let i = 0;
  while (i * 2 + 1 < heap.length) {
    let j = i * 2 + 1;
    if (j + 1 < heap.length && heap[j + 1].f < heap[j].f) {
      j++;
    }
    if (last.f <= heap[j].f) {
      break;
    }
    heap[i] = heap[j];
    i = j;
  }
  if (heap.length) {
    heap[i] = last;
  }
  return n.id;
}
// The long trail is far larger than the island grid. Search only the
// obstructed part of a follower's path, using the same colliders as walking.
// A new search is needed only on getting stuck or choosing a different turn.
function bypass(start: Point, end: Point): Point[] {
  const radius = 16;
  const edge = radius * 2 + 1;
  const cellsHere = edge * edge;
  const origin = radius * edge + radius;
  const length = distance(start, end);
  if (length < 0.11) return [];
  const locate = (i: number) => pt(start.x + (i % edge) - radius, start.z + Math.floor(i / edge) - radius);
  const g = new Float32Array(cellsHere).fill(Infinity);
  const back = new Int16Array(cellsHere);
  const blocked = new Uint8Array(cellsHere);
  const open: Link[] = [{ id: origin, f: length }];
  g[origin] = 0;
  const offsetsHere = [1, -1, edge, -edge, edge + 1, edge - 1, -edge + 1, -edge - 1];
  let best = origin;
  let low = length;
  while (open.length) {
    const i = pop(open);
    if (blocked[i]) continue;
    blocked[i] = 1;
    const a = locate(i);
    const dist = distance(a, end);
    if (dist < low) {
      best = i;
      low = dist;
    }
    if (dist < 0.56 || (dist < 10 && clear(a, end, 0.42)) || dist < length - 11) {
      best = i;
      break;
    }
    if (i % edge === 0 || i % edge === edge - 1 || i < edge || i >= cellsHere - edge) continue;
    for (let k = 0; k < offsetsHere.length; k++) {
      const j = i + offsetsHere[k];
      const weight0 = g[i] + (k < 4 ? 1 : Math.SQRT2);
      if (blocked[j] || g[j] <= weight0 + 0.0001) continue;
      const b = locate(j);
      if (!free(b.x, b.z)) {
        blocked[j] = 1;
        continue;
      }
      if (!clear(a, b, 0)) continue;
      // Keep to open ground where possible, while still fitting into a
      // narrow gap if that is where the leader stopped.
      const margin = obstaclesAt(b.z, b.x).some((o) => (b.x - o.x) ** 2 + (b.z - o.z) ** 2 < (o.radius + 0.87) ** 2);
      const newCost = weight0 + (margin ? 1.62 : 0);
      if (g[j] <= newCost + 0.0001) continue;
      g[j] = newCost;
      back[j] = i;
      push(open, { id: j, f: newCost + distance(b, end) });
    }
  }
  const path: Point[] = [];
  for (let k = best; k !== origin; k = back[k]) path.push(locate(k));
  const result: Point[] = [];
  let p = start;
  for (let i = path.length - 1; i >= 0; i--) {
    while (i > 0 && clear(p, path[i - 1], 0.49)) i--;
    p = path[i];
    result.push(p);
  }
  return result;
}
export function route(start: Point, goal: Point) {
  if (inRange(start.z)) return travelRoute(start, goal);
  if (!legal(goal.x, goal.z)) {
    return [];
  }
  if (distance(start, goal) < 13 && clear(start, goal, 0.52)) {
    return [pt(goal.x, goal.z)];
  }
  const upper = cells - width;
  const first = anchor(start, upper);
  const last = anchor(goal, upper);
  if (!first || !last) {
    return [];
  }
  const end = decode(last);
  const heap: Link[] = [{ id: first, f: 0 }];
  stamp += 2;
  const search = stamp;
  seen[first] = stamp;
  cost[first] = 0;
  via[first] = 0;
  while (heap.length) {
    const i = pop(heap);
    if (seen[i] === stamp + 1) {
      continue;
    }
    seen[i] = stamp + 1;
    if (i === last) {
      const path = [pt(goal.x, goal.z)];
      for (let k = last; k; k = via[k]) {
        path.push(decode(k));
      }
      path.reverse();
      const line: Point[] = [];
      let prev = start;
      for (let a = 0; a < path.length; a++) {
        let b = Math.min(path.length - 1, a + 6);
        while (b > a && !clear(prev, path[b], 0.6)) {
          b--;
        }
        line.push(path[b]);
        prev = path[b];
        a = b;
      }
      return line;
    }
    offsets.forEach((off, j) => {
      const n = i + off;
      if (n > upper || seen[n] === search + 1 || weight(n) < 0) {
        return;
      }
      if (j >= 4) {
        const h = off > 0 ? width : -width;
        if (weight(i + h) < 0 || weight(i + off - h) < 0) {
          return;
        }
      }
      const g = cost[i] + weight(n) * (j < 4 ? 1 : Math.SQRT2);
      if (seen[n] !== search || g + 0.001 < cost[n]) {
        seen[n] = search;
        via[n] = i;
        cost[n] = g;
        const p = decode(n);
        push(heap, { id: n, f: g + distance(end, p) * 1.3 });
      }
    });
  }
  return [];
}

// Give each follower a place in the group. Fall back to the leader's
// footprints near a table, cliff or narrow bridge.
export function trailSlot(target: Point, facing: number, rank: number) {
  const depth = Math.floor(Math.sqrt(rank + 1)) - 1;
  const first = (depth + 1) ** 2 - 1;
  const column = rank - first;
  const dx = (column % 2 ? 1 : -1) * Math.ceil(column / 2) * 1.66;
  const dz = 2.52 + depth * 1.86;
  if (target.z > 148 && target.z < 215) {
    const sign = Math.cos(facing) >= 0 ? -1 : 1;
    const x = -26 + [0, -1.52, 1.52][rank % 3];
    const z = target.z + sign * (2.67 + Math.floor(rank / 3) * 1.69);
    if (Math.abs(target.x + 26) < 3 && free(x, z)) {
      return pt(x, z);
    }
  }
  const x = target.x + Math.cos(facing) * dx - Math.sin(facing) * dz;
  const z = target.z - Math.sin(facing) * dx - Math.cos(facing) * dz;
  if (free(x, z) && Math.abs(ground(x, z) - ground(target.x, target.z)) < 4.9) {
    return pt(x, z);
  }
  return target;
}
export class Guide {
  path: Point[] = [];
  private end?: Point;
  private retry = 0;
  private last?: Point;
  private stuck = 0;
  reset() {
    this.end = undefined;
    this.path = [];
    this.last = undefined;
    this.stuck = 0;
  }
  point(p: Point, goal: Point, dt: number) {
    if (distance(p, goal) < 3.3 && clear(p, goal, 0.355)) {
      return goal;
    }
    this.retry -= dt;
    if (this.last && distance(p, this.last) < 0.15) {
      this.stuck += dt;
    } else {
      this.last = pt(p.x, p.z);
      this.stuck = 0;
    }
    if (
      !this.end ||
      (!this.path.length && this.retry <= 0) ||
      (this.retry < 0 && (distance(goal, this.end) > 2.5 || this.stuck > 0.55))
    ) {
      this.path = route(p, goal);
      if (inRange(p.z) && this.path.length) {
        // Intermediate anchors are approximate. Skip one inside a trunk
        // instead of circling it forever for an unreachable waypoint.
        while (this.path.length > 1 && !free(this.path[0].x, this.path[0].z)) this.path.shift();
        const q = this.path[0];
        if (this.stuck > 0.44 || (distance(p, q) < 21 && !clear(p, q, 0.38))) {
          this.path.unshift(...bypass(p, q));
          this.stuck = 0;
        }
      }
      this.end = pt(goal.x, goal.z);
      this.retry = 0.5;
    }
    while (this.path.length > 1 && distance(this.path[0], p) < 0.85 && clear(p, this.path[1], 0.39)) {
      this.path.shift();
    }
    if (this.path.length > 1 && distance(p, this.path[0]) < 0.16) {
      this.path.shift();
    }
    return this.path[0];
  }
}
