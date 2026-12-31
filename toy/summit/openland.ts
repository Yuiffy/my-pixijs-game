import * as T from 'three';
import type { Point } from './island';
import { zone, trailGap, islandHeight } from './atlas';
import { Batch, type V } from './paint';
import { specimen } from './habitat';
import { blockSize as size, grove } from './stands';
import { disposeObject } from './hikers';
import { drawVistas } from './vistas';
import { fieldInk, drawFieldPatch } from './fieldflora';
import { riverBanks } from './banks';

const { floor, abs, max, min, hypot } = Math;
type Tile = { i: number; j: number; mesh: T.Group; lod: number };
type Request = { i: number; j: number; k: number; d: number; lod: number };

// All neighbouring tiles sample the same world-space grid. In particular,
// don't resample the paths or trans-basin colour blends per triangle.
function terrain(i: number, j: number, far: boolean, colors: number[][], soil: T.Material, mesh: T.Group) {
  const b = new Batch();
  const n = far ? 7 : 28;
  const span = n + 1;
  const pitch = size / n;
  const points: V[] = [];
  const gaps: number[] = [];
  const inks: number[] = [];
  const uv: number[] = [];
  for (let k = 0; k <= n; k++) for (let l = 0; l <= n; l++) {
      const x = i * size + l * pitch;
      const z = j * size + k * pitch;
      const h = islandHeight(x, z);
      points.push([x, h, z]);
      gaps.push(far ? 12 : trailGap(x, z));
    }
  for (let a = 0; a < points.length; a++) {
    const [x, h, z] = points[a];
    const east = a % span === n ? islandHeight(x + pitch, z) : points[a + 1][1];
    const north = a >= n * span ? islandHeight(x, z + pitch) : points[a + span][1];
    const steep = max(abs(h - east), abs(h - north)) / pitch;
    inks.push(fieldInk(zone(x, z), x, z, h, colors, steep, gaps[a]));
  }
  const face = (a: number, c: number, d: number) => {
    b.tri(points[a], points[c], points[d], inks[a], undefined, inks[d]);
    const ink = inks[c];
    const k = b.colors.length - 6;
    b.colors[k] = floor(ink / 65536);
    b.colors[k + 1] = floor(ink / 256) % 256;
    b.colors[k + 2] = ink % 256;
    uv.push(gaps[a] * 0.63, 100, gaps[c] * 0.63, 100, gaps[d] * 0.63, 100);
  };
  for (let k = 0; k < n; k++) for (let l = 0; l < n; l++) {
      const a = k * span + l;
      face(a, a + 1, a + span);
      face(a + span, a + span + 1, a + 1);
    }
  // Short skirts on both resolutions hide cracks over the marsh.
  const skirt = (a: number, c: number) => {
    const pa = points[a];
    const pc = points[c];
    const depth = far ? 9 : 5;
    const d: V = [pa[0], pa[1] - depth, pa[2]];
    const e: V = [pc[0], pc[1] - depth, pc[2]];
    b.tri(pa, pc, d, inks[a]);
    b.tri(pc, d, e, inks[c]);
    uv.push(12, 100, 12, 100, 12, 100, 12, 100, 12, 100, 12, 100);
  };
  for (let k = 0; k < n; k++) {
    skirt(k, k + 1);
    skirt(n * span + k, n * span + k + 1);
    skirt(k * span, (k + 1) * span);
    skirt(k * span + n, (k + 1) * span + n);
  }
  const geo = b.mesh(soil, mesh).geometry;
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setAttribute('channel', new T.Uint8BufferAttribute(new Uint8Array(uv.length / 2).fill(96), 1));
  // Flowers are rooted in the actual rendered triangle, even on a slope.
  return (x: number, z: number) => {
    const u = x / pitch - i * n;
    const v = z / pitch - j * n;
    if (u < 0 || v < 0 || u > n || v > n) return islandHeight(x, z);
    const col = min(n - 1, floor(u));
    const row = min(n - 1, floor(v));
    const f = u - col;
    const t = v - row;
    const a = row * span + col;
    const se = points[a + 1][1];
    const nw = points[a + span][1];
    return f + t <= 1
      ? (1 - f - t) * points[a][1] + f * se + t * nw
      : (f + t - 1) * points[a + span + 1][1] + (1 - t) * se + (1 - f) * nw;
  };
}

export function openLand(
  root: T.Group,
  soil: T.Material,
  cover: T.Material,
  blade: T.Material,
  small: boolean,
  colors: number[][],
) {
  const tiles = new Map<number, Tile>();
  function build(i: number, j: number, lod: number): Tile {
    const mesh = new T.Group();
    const far = lod === 2;
    const groundAt = terrain(i, j, far, colors, soil, mesh);
    const canopy = new Batch(small);
    for (const q of grove(i, j)) if (!far || q.size > 15) specimen(canopy, q, zone(q.x, q.z));
    drawVistas(canopy, i, j, size, far, small);
    if (!far) riverBanks(canopy, i, j, size, lod === 0, groundAt);
    if (canopy.xyz.length) canopy.mesh(cover, mesh);
    if (lod === 0) {
      const blades = new Batch();
      const flowers = new Batch(small);
      drawFieldPatch(blades, flowers, i, j, small, groundAt);
      if (blades.xyz.length) blades.mesh(blade, mesh);
      if (flowers.xyz.length) flowers.mesh(cover, mesh);
    }
    root.add(mesh);
    return { i, j, mesh, lod };
  }

  let column = Infinity;
  let row = Infinity;
  let level = -1;
  let pending: Request[] = [];
  function schedule(p: Point, quality: number) {
    const near = quality === 0 ? 2.4 : 3.3;
    const limit = quality === 0 ? 405 : 492;
    const radius = Math.ceil(limit / size + 1.35);
    const a = floor(p.x / size);
    const b = floor(p.z / size);
    column = a;
    row = b;
    level = quality;
    pending = [];
    for (const [key, q] of tiles) if (hypot(q.i - a, q.j - b) > radius + 0.35) {
        disposeObject(q.mesh);
        tiles.delete(key);
      }
    for (let i = a - radius; i <= a + radius; i++) for (let j = b - radius; j <= b + radius; j++) {
        const d = hypot(i - a, j - b);
        if (d > radius) continue;
        const k = i * 2048 + j;
        const lod = d <= 1.5 ? 0 : d <= near ? 1 : 2;
        const old = tiles.get(k);
        if (old && (old.lod === lod || (old.lod < lod && d < (old.lod === 0 ? 2.3 : near + 0.87)))) continue;
        const distance = hypot(i + 0.5 - p.x / size, j + 0.5 - p.z / size);
        // Swapping in the next path comes before retiring older fine geometry.
        pending.push({ i, j, k, d: distance + (old && old.lod < lod ? radius : 0), lod });
      }
    pending.sort((l, r) => r.d - l.d);
  }
  return {
    clear() {
      for (const v of tiles.values()) disposeObject(v.mesh);
      tiles.clear();
      pending = [];
      column = Infinity;
      row = Infinity;
    },
    update(p: Point, quality: number) {
      if (column !== floor(p.x / size) || row !== floor(p.z / size) || level !== quality) schedule(p, quality);
      if (!pending.length) return;
      // Keep the ground underfoot and the first vista synchronous after
      // a warp. Stream distant rings rather than rebuilding on one frame.
      const deadline = performance.now() + (small ? 3 : 5);
      do {
        const { i, j, k } = pending[pending.length - 1];
        const { lod } = pending.pop()!;
        const prev = tiles.get(k);
        tiles.set(k, build(i, j, lod));
        if (prev) disposeObject(prev.mesh);
      } while (pending.length && (pending[pending.length - 1].d < 2.15 || performance.now() < deadline));
    },
  };
}
