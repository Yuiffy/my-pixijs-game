import { grove, blockSize, stands } from './stands';
import * as T from 'three';
import { devices, springs } from './routebook';
import { local } from './range';
import type { Point } from './island';
import type { Weather } from './paint';

// Ground contact and canopy shade follow the actual tree and puzzle
// locations. Repaint a small world-space tile only after a substantial walk.
// No shadow camera, extra WebGL render pass, readback or network data.
export function shadeMap(u: Weather, small: boolean) {
  const canvas = document.createElement('canvas');
  const edge = small ? 512 : 1024;
  const width = small ? 234 : 304;
  canvas.width = edge;
  canvas.height = edge;
  const ctx = canvas.getContext('2d', { alpha: false })!;
  const map = new T.CanvasTexture(canvas);
  map.flipY = false;
  map.generateMipmaps = false;
  map.minFilter = T.LinearFilter;
  let area = -1;
  let x0 = 0;
  let z0 = 0;
  const blob = (x: number, z: number, r: number, d: number, a: number, tilt = 0) => {
    if (Math.abs(x - x0) > width * 0.52 + r || Math.abs(z - z0) > width * 0.52 + d) return;
    ctx.fillStyle = `rgba(0,0,0,${a})`;
    ctx.beginPath();
    ctx.ellipse(x, z, r, d, tilt, 0, 2 * Math.PI);
    ctx.fill();
  };
  const update = (day: number, b: Point) => {
    if (day === area && Math.max(Math.abs(b.x - x0), Math.abs(b.z - z0)) < width * 0.166) return;
    x0 = (Math.round((b.x * edge) / width) * width) / edge;
    z0 = (Math.round((b.z * edge) / width) * width) / edge;
    area = day;
    u.shadeFrame.value.set(x0, z0, 1 / width);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, edge, edge);
    const k = edge / width;
    ctx.setTransform(k, 0, 0, k, edge * 0.5 - x0 * k, edge * 0.5 - z0 * k);
    const column = Math.floor(x0 / blockSize);
    const row = Math.floor((day === 7 ? z0 : local(z0)) / blockSize);
    for (let j = row - 3; j <= row + 3; j++) {
      const standsHere = day === 7 ? [-2, -1, 0, 1, 2].flatMap((i) => grove(column + i, j)) : stands(day, j);
      for (const g of standsHere) {
        const { x, z, radius: r, size: h, type } = g;
        blob(x, z, r * 1.72, r * 1.61, 0.32);
        blob(x, z, r * 1.31, r * 1.28, 0.59);
        if (!type) {
          blob(x + r * 0.553, z + r * 0.29, r * 1.01, r * 0.87, 0.41, 0.47);
          continue;
        }
        const pine = type === 1 || type === 6;
        const large = type === 2 || type === 4 || type === 7;
        const len = h * (type === 5 ? 0.12 : day === 3 ? 0.453 : large ? 0.347 : 0.302);
        const diameter = h * (type === 2 ? 0.208 : type === 4 ? 0.211 : pine ? 0.257 : type === 7 ? 0.482 : 0.189);
        blob(x + len * 0.712, z + len * 0.356, len * 0.96, r * 0.926, 0.376, 0.461);
        for (let l = 0; l < 3; l++) {
          const offset = l * 0.11 + 0.763;
          blob(
            x + len * offset,
            z + len * 0.529 * offset,
            diameter * (1.28 - l * 0.11),
            diameter * (1.019 - l * 0.088),
            l ? 0.263 : 0.161,
            0.453,
          );
        }
      }
    }
    for (const q of devices[day]) {
      const d = q.device;
      const size =
        d === 'stock' ? 0.8 : d === 'camp' ? 2.16 : d === 'herd' ? 0.46 : d === 'choir' || d === 'flow' ? 2.41 : 1.91;
      blob(q.x, q.z, size * 1.33, size * 1.26, 0.28);
      blob(q.x + 0.11, q.z, size * 1.12, size * 1.08, 0.39);
      if (d === 'camp') for (const side of [-1, 1]) blob(q.x + side * 6, q.z + 6.37, 4.378, 3.861, 0.523);
    }
    for (const q of springs[day]) blob(q.x, q.z, 2.517, 2.28, 0.384);
    map.needsUpdate = true;
  };
  return { map, update };
}
