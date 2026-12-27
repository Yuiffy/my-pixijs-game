import * as T from 'three';
import { signCorners, bladeNames } from './avenues';
import { basic, paint, std } from './materials';
import type { mall } from './mall';

export function streetSigns(...[cube, quad, pool, put]: Parameters<typeof mall>) {
  const post = std('#40565b');
  const stone = std('#a6a59f');
  const satin = std('#d5d6d4');
  const gleam = basic('#f7dfb9');
  const pi = Math.PI;
  // Both faces have their own direction marks. Looking back at the same
  // plate reverses east and west, but never the order of the Chinese text.
  const rows = Math.ceil(bladeNames.length / 2);
  const blades = basic(
    '#fff',
    paint(2048, 256 * rows, (c) => {
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      for (const [id, [name, roman]] of bladeNames.entries()) for (const f of [0, 1]) {
          const ns = [1, 3, 6, 8, 10, 13, 14, 15, 18].includes(id);
          const ends = ns ? ['南', '北'] : ['西', '东'];
          c.save();
          c.translate((id % 2) * 1024 + 512 * f, Math.floor(id / 2) * 256);
          c.fillStyle = '#edf2ed';
          c.fillRect(0, 0, 512, 256);
          c.fillStyle = ns ? '#1e537f' : '#10625c';
          c.fillRect(6, 6, 500, 244);
          c.fillStyle = '#fffef4';
          c.fillRect(6, 172, 500, 78);
          c.font = 'bold 106px Microsoft YaHei, sans-serif';
          c.fillText(name, 256, 93, 351);
          c.font = 'bold 44px Microsoft YaHei, sans-serif';
          c.fillStyle = '#eee7c9';
          for (const side of [0, 1]) {
            const x = side ? 467 : 45;
            c.fillText(ends[side === f ? 0 : 1], x, 68);
            c.font = 'bold 38px Arial';
            c.fillText(side ? '→' : '←', x, 131);
            c.font = 'bold 44px Microsoft YaHei, sans-serif';
          }
          c.fillStyle = '#123e53';
          c.font = 'bold 44px Arial,sans-serif';
          c.fillText(roman, 256, 214, 465);
          c.restore();
        }
    }),
  );
  for (const [x, z, east, north] of signCorners) {
    put(new T.CylinderGeometry(0.062, 0.09, 4.03, 7).translate(x, 2.016, z), post);
    put(new T.CylinderGeometry(0.112, 0.142, 0.38, 8).translate(x, 0.19, z), stone);
    cube(gleam, x, 4.042, z, 0.146, 0.1, 0.146);
    cube(satin, x, 0.44, z, 0.177, 0.062, 0.177);
    for (const ns of [0, 1]) {
      const id = ns ? north : east;
      if (id < 0) continue;
      const yaw = (ns * pi) / 2;
      const h = ns ? 2.965 : 3.713;
      const width = id === 4 ? 3.51 : 2.817;
      cube(post, x, h, z, width + 0.061, 0.749, 0.18, yaw);
      cube(satin, x, h + 0.359, z, width + 0.061, 0.038, 0.224, yaw);
      for (const f of [0, 1]) {
        const a = yaw + f * pi;
        quad(
          blades,
          x + 0.096 * Math.sin(a),
          h,
          z + 0.096 * Math.cos(a),
          width,
          0.68,
          a,
          0.247,
          1 / rows - 0.0036,
          (id % 2) * 0.5 + 0.25 * f + 0.0015,
          (rows - 1 - Math.floor(id / 2)) / rows + 0.0018,
        );
      }
    }
    pool(x, 0.027, z, 3.5, 3.5, '#b3dcdf');
  }
}
