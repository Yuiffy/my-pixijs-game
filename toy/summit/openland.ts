import * as T from 'three';
import { dice, type Point } from './island';
import { zone, trailGap, islandHeight, landmarks } from './atlas';
import { Batch, type V, blend } from './paint';
import { specimen, grass, rosette, lily } from './habitat';
import { blockSize as size, grove } from './stands';
import { disposeObject } from './hikers';

const { floor, abs, sin, cos, hypot } = Math;
// Landmarks sit off the trail. Their silhouettes are visible across the forks.
export function openLand(
  root: T.Group,
  soil: T.Material,
  cover: T.Material,
  blade: T.Material,
  small: boolean,
  colors: number[][],
  shade: (day: number, x: number, z: number, y: number, c: number[]) => number,
) {
  const tiles = new Map<number, { i: number; j: number; mesh: T.Group; near: boolean; far: boolean }>();
  function build(i: number, j: number, near: boolean, far: boolean) {
    const mesh = new T.Group();
    const b = new Batch();
    const uv: number[] = [];
    const n = far ? 7 : 28;
    let prev: V[] = [];
    for (let k = 0; k <= n; k++) {
      const north = (j + k / n) * size;
      const row: V[] = [];
      for (let l = 0; l <= n; l++) {
        const x = (i + l / n) * size;
        row.push([x, islandHeight(x, north), north]);
      }
      const draw = (a: V, c: V, d: V) => {
        const x = (a[0] + c[0] + d[0]) / 3;
        const z = (a[2] + c[2] + d[2]) / 3;
        const h = (a[1] + c[1] + d[1]) / 3;
        const day = zone(x, z);
        const pal = colors[day];
        const steep = (abs(a[1] - c[1]) * n) / size;
        let ink = shade(day, x, z, h, pal);
        if (h < 0.65 && day === 2) ink = 0x4bbda6;
        b.tri(a, c, d, blend(ink, pal[2], Math.min(1, Math.max(0, (steep - 0.57) * 1.6))));
        for (const v of [a, c, d]) uv.push(far ? 12 : trailGap(v[0], v[2]) * 0.63, 100);
      };
      if (k) for (let l = 0; l < n; l++) {
          draw(prev[l], prev[l + 1], row[l]);
          draw(row[l], row[l + 1], prev[l + 1]);
        }
      // The outer ring uses a coarser grid. Skirts cover the LOD seam.
      if (far) {
        const skirt = (a: V, c: V) => {
          const d: V = [a[0], a[1] - 7, a[2]];
          const e: V = [c[0], c[1] - 7, c[2]];
          draw(a, c, d);
          draw(c, d, e);
        };
        if (!k || k === n) for (let l = 0; l < n; l++) skirt(row[l], row[l + 1]);
        if (k) for (const l of [0, n]) skirt(prev[l], row[l]);
      }
      prev = row;
    }
    const geo = b.mesh(soil, mesh).geometry;
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.setAttribute('channel', new T.Uint8BufferAttribute(new Uint8Array(uv.length / 2).fill(96), 1));
    const canopy = new Batch(small);
    for (const q of grove(i, j)) if (!far || q.size > 15) specimen(canopy, q, zone(q.x, q.z));
    landmarks.forEach((q, id) => {
      const { x } = q;
      const { z } = q;
      if (floor(x / size) !== i || floor(z / size) !== j) return;
      const y = islandHeight(x, z);
      if (q.arch) {
        const ink = [0x84999c, 0, 0, 0xb86339, 0, 0, 0x91b9d2][id];
        const r = q.arch;
        for (let l = 0; l < 14; l++) {
          const arc = (m: number): V => [
            x + cos((m * Math.PI) / 14) * r,
            y + sin((m * Math.PI) / 14) * r * 1.43 - 5,
            z + 3 * sin(m),
          ];
          canopy.tube(arc(l), arc(l + 1), 7 + sin(l), 7 + sin(l + 1), ink, 7);
        }
      } else for (let l = -1; l <= 1; l++) {
          const u = x + l * 19;
          const h = l ? 40 : 74;
          specimen(
            canopy,
            {
              x: u,
              z,
              y: islandHeight(u, z),
              size: h,
              type: q.type,
              variant: 0.42,
              radius: 3,
              height: h,
            },
            id,
          );
        }
    });
    canopy.mesh(cover, mesh);
    if (near) {
      const blades = new Batch();
      const flowers = new Batch(small);
      const rand = dice(496571 + i * 3107 + j * 397);
      for (let k = 0; k < (small ? 90 : 175); k++) {
        const x = (i + rand()) * size;
        const z = (j + rand()) * size;
        const day = zone(x, z);
        const pal = colors[day];
        if (trailGap(x, z) < 3) continue;
        for (let l = 0; l < 5; l++) {
          const u = x + cos(l * 2.4) * l * 0.46;
          const v = z + sin(l * 2.4) * l * 0.46;
          const h = islandHeight(u, v);
          if (h < 0.12) {
            if (day === 2 && !l && k % 3 === 0) lily(flowers, u, 0.15, v, 1.2, k % 2 === 0, rand());
            continue;
          }
          if (!l && k % 4 === 0) rosette(flowers, u, h, v, 0.54, rand(), 5, pal[5 + (k % 3)], 0xf7cd46);
          else grass(blades, u, h - 0.07, v, 0.29 + rand() * 0.48, rand(), pal[4]);
        }
      }
      blades.mesh(blade, mesh);
      flowers.mesh(cover, mesh);
    }
    root.add(mesh);
    return { i, j, mesh, near, far };
  }
  let last = '';
  return {
    clear() {
      for (const v of tiles.values()) disposeObject(v.mesh);
      tiles.clear();
      last = '';
    },
    update(p: Point, quality: number) {
      const a = floor(p.x / size);
      const b = floor(p.z / size);
      const key = [a, b, quality].join();
      if (key === last) return;
      last = key;
      const radius = quality === 0 ? 4 : 6;
      for (const [k, q] of tiles) if (hypot(q.i - a, q.j - b) > radius) {
          disposeObject(q.mesh);
          tiles.delete(k);
        }
      for (let i = a - radius; i <= a + radius; i++) for (let j = b - radius; j <= b + radius; j++) {
          const d = hypot(i - a, j - b);
          if (d > radius) continue;
          const far = d > (quality === 0 ? 2.4 : 3.3);
          const near = d <= 1.5;
          const k = i * 2048 + j;
          const v = tiles.get(k);
          if (v && v.near === near && v.far === far) continue;
          if (v) disposeObject(v.mesh);
          tiles.set(k, build(i, j, near, far));
        }
    },
  };
}
