import * as T from 'three';
import type { mall } from './mall';
import { basic, paint, std } from './materials';
import { random, type Solid } from './world';

// A fictional tenant in an old brick corner building. The stepped pediment,
// white reveals and red shutters are neighbourhood details, not an attempt
// to identify an archival building at a guessed street number.
export function printHouse(...[cube, quad, pool, put]: Parameters<typeof mall>) {
  const rng = random(205661091);
  const brick = paint(768, 768, (c, w, h) => {
    c.fillStyle = '#777878';
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 72; j++) {
      for (let i = -1; i < 30; i++) {
        const b = Math.floor(48 + rng() * 48);
          const u = ((j % 2) * 0.5 + i) * 25.6;
          const v = (j * h) / 72;
        c.fillStyle = `rgb(${b},${b + 7},${b + 15})`;
        c.fillRect(u + 0.55, v + 0.55, 24.65, 9.95);
        c.fillStyle = '#1d1a2526';
        c.fillRect(u + 1, v + 8, 24, 2);
        if (rng() < 0.11) {
          c.fillStyle = '#c4ac8041';
          c.fillRect(u + 3, v + 3, 5 + rng() * 15, 2);
        }
      }
    }
    for (let i = 0; i < 12000; i++) {
      c.fillStyle = i % 3 ? '#5446342e' : '#c4c6cc2e';
      c.fillRect(rng() * w, rng() * h, 1 + rng() * 4, 1 + rng() * 2);
    }
  });
  const facade = new T.MeshStandardMaterial({ map: brick, bumpMap: brick, bumpScale: 0.039, roughness: 0.87 });
  const chalk = std('#e0d6be');
    const charcoal = std('#26323a');
    const maroon = std('#6d2923');
    const coral = std('#ac5c48');
  const verdigris = std('#2a534d');
    const amber = basic('#ffe39f');
  const transom = basic(
    '#fff',
    paint(256, 512, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, 512);
      g.addColorStop(0, '#3a2620');
      g.addColorStop(0.68, '#efad62');
      g.addColorStop(1, '#905f36');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 18; i++) {
        c.fillStyle = i % 2 ? '#411c1418' : '#ffb56d16';
        c.fillRect((i * w) / 18, 108, w / 18, h);
      }
      c.fillStyle = '#422721';
      for (let i = 1; i < 4; i++) c.fillRect((i * w) / 4 - 4, 0, 8, h);
      for (let j = 1; j < 6; j++) c.fillRect(0, Math.floor((j * h) / 6) - 4, w, 8);
      for (let i = 0; i < 8; i++) {
        c.fillStyle = '#281d1a60';
        c.fillRect(i * 32 + 2, 2, 3, h - 4);
      }
    }),
  );
  const signs = basic(
    '#fff',
    paint(1024, 416, (c, w, h) => {
      c.fillStyle = '#17453e';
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
      c.shadowBlur = 3;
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
      c.fillStyle = '#ded0a6';
      c.fillRect(0, 279, w, 137);
      c.fillStyle = '#6b3023';
      c.font = 'bold 57px SimSun,serif';
      c.fillText('排 版   ·   活 字 印 刷   ·   装 订', 512, 353);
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
        c.fillText('柳江桥南春渡山影风雪东西岸城门月老街灯青石印书纸墨声雨晴钟楼花光书香云河'.charAt(i), x + 42, y + 45);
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
      bar(charcoal, 0, 0.23, 0.035, width, 0.46, 0.16);
      for (const level of [4.18, 9.16, 10.04]) bar(chalk, 0, level, 0.058, width + 0.23, 0.146, 0.23);
      const step = width / 3;
      for (const i of [-1, 0, 1]) {
        const u = i * step;
          const win = step * 0.45;
        const top = 6.92;
        bar(chalk, u, 5, 0.09, win + 0.42, 0.15, 0.37);
        bar(charcoal, u, 6.46, 0.042, win + 0.15, 2.87, 0.147);
        panel(transom, u, 6.44, 0.126, win, 2.64);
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
          for (const f of [-1, 1]) {
            panel(transom, u + f * step * 0.17, 1.99, 0.196, step * 0.31, 2.06);
            bar(maroon, u + f * step * 0.17, 0.572, 0.18, step * 0.303, 0.62, 0.08);
          }
        }
      }
      for (let k = 0; k <= 3; k++) {
        const u = (k - 1.5) * step;
        bar(facade, u, 5.46, 0.07, 0.43, 10.91, 0.335);
        for (const level of [0.5, 4.12, 8.93, 10.91]) bar(chalk, u, level, 0.102, 0.57, 0.27, 0.42);
      }
      if (!front) continue;
      for (let i = 0; i < 3; i++) {
        bar(facade, 0, 10.45 + i * 0.37, 0.041, step * 1.54 - i * 0.92, 0.56, 0.29);
        bar(chalk, 0, 10.785 + i * 0.37, 0.059, step * 1.54 - i * 0.92 + 0.16, 0.092, 0.39);
      }
      bar(charcoal, 0, 3.61, 0.39, step * 1.39, step * 0.57, 0.327);
      panel(signs, 0, 3.61, 0.567, step * 1.36, step * 0.548);
      for (const i of [-1, 1]) {
        bar(verdigris, step * i, 3.27, 0.48, step * 0.95, 0.16, 1.018);
        bar(amber, step * i, 3.15, 0.82, step * 0.89, 0.061, 0.051);
        pool(X(step * i, 1.34), 0.026, Z(step * i, 1.34), 4.7, 4.7, '#f6b865');
      }
    }
    return true;
  };
}
