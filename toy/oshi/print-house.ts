import * as T from 'three';
import type { mall } from './mall';
import { basic, paint, std } from './materials';
import { streetFinish } from './street-finishes';
import { random, type Solid } from './world';

// A fictional tenant in an old brick corner building. The stepped pediment,
// white reveals and red shutters are neighbourhood details, not an attempt
// to identify an archival building at a guessed street number.
export function printHouse(...[cube, quad, pool, put]: Parameters<typeof mall>) {
  const rng = random(205661091);
  const coat = streetFinish(quad);
  const facade = std('#35383b');
  const chalk = std('#b6aca1');
  const charcoal = std('#222225');
  const maroon = std('#5e2e27');
  const coral = std('#784c38');
  const verdigris = std('#182f2d');
  const oak = std('#412920');
  const brass = std('#b58248');
  const amber = basic('#fff0ab');
  amber.color.setRGB(2.44, 1.55, 0.72);
  const signs = basic(
    '#fff',
    paint(1024, 416, (c, w, h) => {
      c.fillStyle = '#162c2c';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#d9b16a';
      c.lineWidth = 7;
      c.strokeRect(10, 10, w - 20, 253);
      c.lineWidth = 2;
      c.strokeRect(20, 20, w - 40, 233);
      c.font = '900 146px KaiTi, STKaiti, Microsoft YaHei, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#ffe6ab';
      c.shadowColor = '#ffe0a8';
      c.shadowBlur = 0;
      for (const [i, ch] of Array.from('江声印社').entries()) c.fillText(ch, 212 + i * 201, 140);
      for (const x of [71, 953]) {
        c.beginPath();
        c.moveTo(x, 88);
        c.lineTo(x + 34, 141);
        c.lineTo(x, 194);
        c.lineTo(x - 34, 141);
        c.closePath();
        c.fill();
      }
      c.fillStyle = '#c6b59a';
      c.fillRect(0, 279, w, 137);
      c.fillStyle = '#6b3023';
      c.font = 'bold 57px SimSun,serif';
      c.fillText('排 版   ·   活 字 印 刷   ·   装 订', 512, 353);
      const shade = c.createLinearGradient(0, 0, 0, h);
      for (const [off, colour] of [
        [0, '#160e0b9c'],
        [0.21, '#32221300'],
        [0.61, '#2c201329'],
        [0.67, '#281908b8'],
        [0.74, '#28161a09'],
        [0.97, '#160e0b00'],
        [1, '#1b191866'],
      ] as const) shade.addColorStop(off, colour);
      c.fillStyle = shade;
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < 11200; j++) {
        c.fillStyle = j % 4 ? '#38261530' : '#efd5a52e';
        c.fillRect(w * rng(), h * rng(), rng() * 4, rng() * 3);
      }
      for (let j = 0; j < 122; j++) {
        c.fillStyle = '#47291923';
        c.fillRect(w * rng(), j % 3 ? 277 : 0, 1 + rng() * 6, 8 + rng() ** 4 * 108);
      }
    }),
  );
  const poster = basic(
    '#fffbf1',
    paint(512, 512, (c, w, h) => {
      c.fillStyle = '#c0ac82';
      c.fillRect(0, 0, w, h);
      c.textBaseline = 'middle';
      c.textAlign = 'center';
      for (let i = 0; i < 36; i++) {
        const x = (i % 6) * 85.33;
        const y = Math.floor(i / 6) * 85.33;
        c.fillStyle = i % 7 === 0 ? '#863928' : '#363e40';
        c.fillRect(x + 1, y + 2, 82.33, 80.33);
        c.fillStyle = '#dec89b';
        c.font = 'bold 56px SimSun,serif';
        c.fillText(
          '柳江桥南春渡山影风雪东西岸城门月老街灯青石印书纸墨声雨晴钟楼花光书香云河'.charAt(i),
          x + 42,
          y + 45,
        );
      }
    }),
  );
  const pi = Math.PI;
  return ({ x, z, w, h, d, type }: Solid) => {
    if (type !== 'printHouse') return false;
    cube(facade, x, h / 2, z, w, h, d);
    cube(chalk, x, h - 0.05, z, w + 0.42, 0.25, d + 0.42);
    cube(charcoal, x, h + 0.15, z, w + 0.28, 0.16, d + 0.28);
    for (const r of [0, -pi / 2, pi, pi / 2]) {
      const dx = Math.round(Math.sin(r));
      const dz = Math.round(Math.cos(r));
      const width = dx ? d : w;
      const X = (u: number, v: number) => x + u * dz + dx * ((dx ? w : d) / 2 + v);
      const Z = (u: number, v: number) => z - u * dx + dz * ((dx ? w : d) / 2 + v);
      const bar = (m: T.Material, u: number, v: number, k: number, a: number, b: number, t: number) => cube(m, X(u, k), v, Z(u, k), a, b, t, r);
      const panel = (m: T.Material, u: number, v: number, k: number, a: number, b: number) => quad(m, X(u, k), v, Z(u, k), a, b, r);
      const front = r === 0 || r === -pi / 2;
      // Short masonry runs keep the brick courses approximately life size
      // around both faces, even across the narrow corner piers.
      const masonry = (u: number, width0: number, offset: number) => {
        const parts = Math.ceil(width0 / 1.63);
        const size = width0 / parts;
        for (let col = 0; col < parts; col++) {
          const at = u - width0 / 2 + size * (col + 0.5);
          for (let j = 0; j < 8; j++) {
            coat(
              2,
              X(at, offset),
              0.651 + j * 1.302,
              Z(at, offset),
              size,
              1.303,
              r,
              Math.min(1, size / 1.35),
              1,
              size < 1 ? ((col + j) % 2) * 0.36 : 0,
            );
          }
        }
      };
      masonry(0, width, 0.009);
      bar(charcoal, 0, 0.23, 0.035, width, 0.46, 0.16);
      for (const level of [4.18, 9.16, 10.04]) bar(chalk, 0, level, 0.058, width + 0.23, 0.146, 0.23);
      const step = width / 3;
      for (const i of [-1, 0, 1]) {
        const u = i * step;
        const win = step * 0.45;
        const top = 6.92;
        bar(chalk, u, 5, 0.09, win + 0.42, 0.15, 0.37);
        bar(charcoal, u, 6.46, 0.042, win + 0.15, 2.87, 0.147);
        coat(3, X(u, 0.126), 6.44, Z(u, 0.126), win, 2.64, r);
        bar(oak, u, 6.44, 0.14, 0.043, 2.64, 0.038);
        bar(oak, u, 6.91, 0.14, win, 0.051, 0.035);
        for (const f of [-1, 1]) {
          bar(chalk, u + f * (win / 2 + 0.11), 5.95, 0.122, 0.18, 2, 0.19);
          bar(maroon, u + f * (win / 2 + 0.5), 6.41, 0.09, 0.51, 2.78, 0.156);
          if (front) for (let j = 0; j < 11; j++) bar(coral, u + f * (win / 2 + 0.5), 5.27 + 0.21 * j, 0.178, 0.436, 0.116, 0.054);
        }
        const arch = new T.TorusGeometry(win / 2 + 0.11, 0.121, 5, 16, pi);
        put(arch.rotateY(r).translate(X(u, 0.13), top, Z(u, 0.13)), chalk);
        bar(chalk, u, top + win / 2 + 0.108, 0.16, 0.31, 0.413, 0.22);
        bar(verdigris, u, 1.66, 0.04, step * 0.77, 3.21, 0.14);
        bar(charcoal, u, 1.6, 0.133, step * 0.69, 3.07, 0.083);
        if (front && i !== 0) {
          panel(poster, u, 1.87, 0.196, step * 0.52, step * 0.52);
          bar(chalk, u, 0.45, 0.194, step * 0.77, 0.18, 0.39);
        } else {
          const opening = step * 0.677;
          coat(0, X(u, 0.196), 1.957, Z(u, 0.196), opening, 2.128, r);
          coat(1, X(u, 0.198), 0.51, Z(u, 0.198), opening, 0.811, r);
          for (let j = -2; j <= 2; j++) bar(oak, u + (j * opening) / 4, 1.958, 0.221, j % 2 ? 0.034 : 0.058, 2.159, 0.058);
          for (const y of [0.117, 0.908, 1.436, 1.961, 2.494]) bar(oak, u, y, 0.217, opening, 0.041, 0.08);
          for (const f of [-1, 1]) {
            bar(oak, u + (f * opening) / 2, 0.502, 0.22, 0.069, 0.79, 0.081);
            bar(brass, u + f * 0.096, 1.029, 0.249, 0.025, 0.186, 0.063);
            bar(maroon, u + f * 0.05, 0.477, 0.234, 0.086, 0.811, 0.043);
          }
          bar(charcoal, u, 0.072, 0.266, opening + 0.193, 0.146, 0.219);
          bar(oak, u, 0.889, 0.233, opening + 0.073, 0.071, 0.115);
          if (front) pool(X(u, 0.76), 0.023, Z(u, 0.76), 5.43, 6.03, '#ffa345');
        }
      }
      for (let k = 0; k <= 3; k++) {
        const u = (k - 1.5) * step;
        bar(facade, u, 5.46, 0.07, 0.43, 10.91, 0.335);
        masonry(u, 0.431, 0.248);
        coat(5, X(u, 0.319), 0.488, Z(u, 0.319), 0.569, 0.282, r, 0.519, 0.244);
        for (const level of [0.5, 4.12, 8.93, 10.91]) bar(chalk, u, level, 0.102, 0.57, 0.27, 0.42);
      }
      if (!front) continue;
      const downpipe = width / 2 - 0.42;
      put(
        new T.CylinderGeometry(0.052, 0.052, h, 7).translate(X(downpipe, 0.235), h / 2, Z(downpipe, 0.235)),
        charcoal,
      );
      for (const at of [0.35, 2.54, 4.215, 6.112, 8.021, 9.76]) bar(facade, downpipe, at, 0.156, 0.141, 0.052, 0.31);
      for (let i = 0; i < 3; i++) {
        bar(facade, 0, 10.45 + i * 0.37, 0.041, step * 1.54 - i * 0.92, 0.56, 0.29);
        bar(chalk, 0, 10.785 + i * 0.37, 0.059, step * 1.54 - i * 0.92 + 0.16, 0.092, 0.39);
      }
      bar(charcoal, 0, 3.61, 0.39, step * 1.39, step * 0.57, 0.327);
      panel(signs, 0, 3.61, 0.567, step * 1.36, step * 0.548);
      for (const i of [-1, 1]) {
        bar(verdigris, step * i, 3.27, 0.48, step * 0.615, 0.16, 1.018);
        const center = step * i;
        coat(4, X(center, 1.007), 3.274, Z(center, 1.007), step * 0.612, 0.164, r, 1, 0.108);
        bar(charcoal, center, 3.076, 0.8, 0.417, 0.091, 0.386);
        bar(amber, center, 3.009, 0.8, 0.375, 0.038, 0.321);
        bar(oak, center, 3.176, 0.899, step * 0.615, 0.071, 0.137);
        for (const sign of [-1, 1]) bar(oak, center + sign * step * 0.27, 3.106, 0.512, 0.113, 0.121, 0.907);
        pool(X(step * i, 1.34), 0.026, Z(step * i, 1.34), 4.7, 4.7, '#f6b865');
      }
    }
    return true;
  };
}
