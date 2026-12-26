import type { Point } from './world';

type Spot = Point & { label: string; act?: string };
type Rect = [number, number, number, number];

// A player can pass through any gap wider than their collision diameter.
// Split the floor at the expanded edges instead of rounding narrow gaps to a grid.
function reach(room: number, spots: Spot[], walls: number[][], decor: number[][], loft = false) {
  const left = loft ? 20.43 : (room >= 1 ? -14.34 : -5.34) + 0.31;
  const right = loft ? 30.55 : (room >= 2 ? 14.34 : 5.34) - 0.31;
  const end = loft ? 6.57 : 5.28 - 0.31;
  const blocked: Rect[] = [];
  const add = ([x, z, w, d]: number[], pad: number) => {
    const l = Math.max(left, x - w - pad);
    const r = Math.min(right, x + w + pad);
    const a = Math.max(-end, z - d - pad);
    const b = Math.min(end, z + d + pad);
    if (l < r && a < b) blocked.push([l, r, a, b]);
  };
  // Same floor-level clearance as House.tick, including the expansion doorways.
  if (loft) add([26, -6.27, 1.25, 0.65], 0.31);
  for (const w of walls) add(w, 0.31);
  for (const w of decor) add(w, 0.3);
  for (const x of [-5.5, 5.5]) for (const z of [-3.14, 3.14]) add([x, z, 0.11, 2], 0.31);
  const cuts = (lo: number, hi: number, k: number) => Array.from(new Set([lo, hi, ...blocked.flatMap((b) => [b[k], b[k + 1]])])).sort((a, b) => a - b);
  const xs = cuts(left, right, 0);
  const zs = cuts(-end, end, 2);
  const width = xs.length - 1;
  const cells = new Uint8Array(width * (zs.length - 1));
  for (const [l, r, a, b] of blocked) {
    const i = xs.indexOf(l);
    const j = xs.indexOf(r);
    const stop = zs.indexOf(b);
    for (let k = zs.indexOf(a); k < stop; k++) cells.fill(1, k * width + i, k * width + j);
  }
  const todo: number[] = [];
  const visit = (i: number) => {
    if (cells[i] === 0) {
      cells[i] = 1;
      todo.push(i);
    }
  };
  visit(xs.findIndex((x) => x > (loft ? 25 : 0)) - 1 + width * (zs.findIndex((z) => z > (loft ? 0 : 2.28)) - 1));
  const found = new Set<Spot>();
  while (todo.length && found.size < spots.length) {
    const i = todo.pop()!;
    const x = i % width;
    const z = Math.floor(i / width);
    // The station itself can be inside furniture. E works anywhere within 2.1 m.
    for (const s of spots) {
      if (found.has(s)) continue;
      const dx = Math.max(xs[x] - s.x, 0, s.x - xs[x + 1]);
      const dz = Math.max(zs[z] - s.z, 0, s.z - zs[z + 1]);
      // A visitor must be able to reach the chair's exact approach point.
      if (dx * dx + dz * dz < (s.act ? 0.026 : 2.1) ** 2) found.add(s);
    }
    if (x > 0) visit(i - 1);
    if (x + 1 < width) visit(i + 1);
    visit(i - width);
    visit(i + width);
  }
  return found;
}

// The preview asks twice per frame. Recheck only after moving the footprint,
// changing rooms or rebuilding the layout. Leave old placements removable.
export function roomAccess(walls: number[][]) {
  let previous: number[][] | undefined;
  let roomKey = '';
  let last = '';
  let error = '';
  let open: Spot[] = [];
  return (
    room: number,
    spots: Spot[],
    layout: number[][],
    footprint: number[],
    seats: Spot[] = [],
    added: Spot[] = [],
  ) => {
    const loft = footprint[0] > 17;
    const key = [room, spots.length, loft, seats.length].join('/');
    if (previous !== layout || roomKey !== key) {
      previous = layout;
      roomKey = key;
      const all = seats.filter((q) => (loft ? q.x > 20 && q.x < 31 : q.x < 17));
      if (!loft) all.push(...spots);
      open = Array.from(reach(room, all, walls, layout, loft));
      last = '';
    }
    const cell = footprint.join('/') + added.map((q) => `${q.x}_${q.z}`).join('/');
    if (last !== cell) {
      last = cell;
      const destinations = [...open, ...added];
      const after = reach(room, destinations, walls, [...layout, footprint], loft);
      const lost = destinations.find((s) => !after.has(s));
      error = lost ? `会堵住通道 · ${lost.label}` : '';
    }
    return error;
  };
}
