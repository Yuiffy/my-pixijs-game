import { point, Point, range } from './world';

// Rebuild only after furniture changes. Walk in the same connected floor area
// as the player, then remove unnecessary grid corners before animating.
export function indoorPaths(free: (x: number, z: number) => boolean, expanded = false) {
  const nodes: Point[] = [];
  const lanes: number[][] = [];
  const [left, right, depth] = expanded ? [-48, 220, 24] : [-48, 48, 17];
  const width = right - left + 1;
  for (let z = -depth; z <= depth; z++) for (let x = left; x <= right; x++) {
      const p = point(x * 0.3, z * 0.3);
      const i = nodes.push(p) - 1;
      lanes.push([]);
      if (!free(p.x, p.z)) continue;
      for (const k of [i - width, i - 1]) {
        const q = nodes[k];
        if (q && range(p, q) < 0.31 && free(q.x, q.z)) {
          lanes[i].push(k);
          lanes[k].push(i);
        }
      }
    }
  function line(a: Point, b: Point) {
    const n = Math.ceil(range(a, b) / 0.07);
    for (let i = 1; i < n; i++) if (!free(a.x + (b.x - a.x) * (i / n), a.z + (b.z - a.z) * (i / n))) return false;
    return true;
  }
  function nearest(p: Point) {
    let best = Infinity;
    let k = -1;
    nodes.forEach((q, i) => {
      if (!lanes[i].length) return;
      const d = range(p, q);
      if (d < best) {
        best = d;
        k = i;
      }
    });
    return k;
  }
  return (start: Point, end: Point) => {
    if (free(end.x, end.z) && line(start, end)) return [end];
    const a = nearest(start);
    const b = nearest(end);
    if (a < 0 || b < 0) return [];
    const parent = new Int32Array(nodes.length).fill(-1);
    parent[a] = a;
    const queue = [a];
    for (let i = 0; i < queue.length && parent[b] < 0; i++) {
      const u = queue[i];
      for (const v of lanes[u]) if (parent[v] < 0) {
          parent[v] = u;
          queue.push(v);
        }
    }
    if (parent[b] < 0) return [];
    const path: Point[] = [];
    if (free(end.x, end.z) && line(nodes[b], end)) path.push(end);
    for (let i = b; i !== a; i = parent[i]) path.push(nodes[i]);
    path.push(nodes[a]);
    const route: Point[] = [];
    let here = start;
    while (path.length) {
      const from = here;
      const index = path.findIndex((q) => line(from, q));
      if (index < 0) break;
      here = path[index];
      route.push(here);
      path.length = index;
    }
    return route;
  };
}
