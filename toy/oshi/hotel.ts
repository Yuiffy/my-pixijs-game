import * as T from 'three';
import { basic, paint, sign, std, texture } from './materials';
import { random, type Solid } from './world';
import type { mall } from './mall';

// Fictional hotel. Bronze fins and warm room lights are visible along the
// east approach; a second pair of stairs link the two outdoor terraces.
export function hotel(...[cube, quad, pool, put, lane, retail]: [...Parameters<typeof mall>, T.Material, T.Material]) {
  const bronze = std('#936741');
    const oak = std('#814934');
    const stone = std('#303642');
    const clay = std('#956b4a');
  const sun = basic('#ffb651');
    const pearl = basic('#fff1cc');
    const jade = basic('#a0efd5');
  const pi = Math.PI;
  const logo = basic(
    '#fff',
    paint(1024, 222, (c, w, h) => {
      c.fillStyle = '#13242b';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#ffdc91';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.shadowColor = '#ffc144';
      c.shadowBlur = 10;
      c.font = 'bold 131px SimSun,serif';
      c.fillText('观 景 酒 店', w * 0.5, h * 0.404);
      c.font = 'bold 29px Georgia';
      c.fillText('G U A N J I N G    H O T E L', w * 0.5, h * 0.84);
      for (const a of [78, w - 78]) {
        c.strokeStyle = '#e7b15a';
        c.lineWidth = 5;
        c.beginPath();
        c.arc(a, h / 2, 54, 0, pi * 2);
        c.stroke();
        for (let i = 0; i < 3; i++) {
          c.beginPath();
          c.moveTo(a - 44, h / 2 + 14 * i);
          c.bezierCurveTo(a - 10, h / 2 - 47 + 14 * i, a + 10, h / 2 + 14 * i, a + 44, h / 2 + 14 * i - 23);
          c.stroke();
        }
      }
    }),
  );
  const lobby = basic('#ffead1', texture('boutique.png'));
  const direction = basic('#ffffff', sign('露台楼梯', '#ffe2b1', '#12393b', 480, 119));
  const arrow = basic('#fff', sign('↑   观 景 天 台', '#ffdc93', '#162028', 512, 112));
  const glow = basic('#fff', sign('空 中 花 园', '#fff3ce', '#105349', 512, 124));
  const room = paint(1024, 1024, (c, w, h) => {
    const rng = random(155);
    const ww = w / 8;
      const hh = h / 8;
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
        const lit = rng() < 0.414;
        const x = i * ww;
          const y = j * hh;
        const grad = c.createLinearGradient(x, y, x, y + hh);
        grad.addColorStop(0, lit ? '#c1915b' : '#1b2532');
        grad.addColorStop(0.29, lit ? '#ffdd94' : '#3c4a57');
        grad.addColorStop(0.87, lit ? '#684737' : '#142537');
        grad.addColorStop(1, '#14151b');
        c.fillStyle = grad;
        c.fillRect(x, y, ww, hh);
        if (lit) {
          c.fillStyle = '#f5dda9';
          c.fillRect(x + 27, y + 23, 68, 4);
          c.fillStyle = '#4d3b32';
          c.fillRect(x + 16, y + 89, 78, 24);
          c.fillStyle = '#b6a282';
          c.fillRect(x + 16, y + 88, 53, 4);
          c.fillStyle = '#ffdfb7';
          c.fillRect(x + 90, y + 62, 19, 9);
          c.fillRect(x + 98, y + 69, 2, 18);
        }
        const wide = 4 + Math.floor(rng() * 15);
        for (let k = 0; k < wide; k++) {
          c.fillStyle = k % 2 ? (lit ? '#99745c' : '#243445') : lit ? '#b88b61' : '#2d4152';
          c.fillRect(x + k * 3, y, 3, 111);
          c.fillRect(x + ww - (k + 1) * 3, y, 3, 111);
        }
        c.fillStyle = '#101e2b';
        c.fillRect(x, y, ww, 8);
        c.fillRect(x, y + 111, ww, 17);
        for (let k = 0; k < 3; k++) c.fillRect(x + k * 42, y, 4, 112);
        c.fillStyle = '#6989b020';
        c.beginPath();
        c.moveTo(x, y + 11);
        c.lineTo(x + ww, y + 10);
        c.lineTo(x + ww, y + 50);
        c.lineTo(x, y + 95);
        c.fill();
      }
  });
  room.wrapS = T.RepeatWrapping;
  room.wrapT = T.RepeatWrapping;
  const glass = basic('#fbf2e5', room);
  // Project one bay array on each outside face; u follows the reader's right.
  function front(x: number, z: number, w: number, rot: number, main = false) {
    const dx = Math.sin(rot);
      const dz = Math.cos(rot);
    const X = (u: number, k: number) => x + u * dz + k * dx;
    const Z = (u: number, k: number) => z - u * dx + k * dz;
    const n = Math.round(w / 4.4);
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) * w) / n - w / 2;
      // Independent businesses under the east annex face the hotel
      // entrance across Luochi Road. Break up the repeating lobby windows.
      const units = x === 116 ? [3, 5, 6, 7, 1] : x === 123 ? [8, 4, 2, -1, -1, 0, 12, 11, 9] : null;
      const key = units?.[i] ?? -1;
      if (key >= 0) {
        const id = key % 9;
        const m = key < 9 ? lane : retail;
        const rows = key < 9 ? 3 : 2;
        quad(m, X(u, 0.06), 1.97, Z(u, 0.06), w / n - 0.07, 3.731, rot, 0.326, 1 / rows - 0.01, (id % 3) / 3 + 0.003, 1 - (Math.floor(id / 3) + 1) / rows + 0.005);
        if (i % 2 === 0) {
          cube(i % 4 ? oak : steel, X(u, 0.31), 2.977, Z(u, 0.31), w / n - 0.16, 0.128, 0.585, rot);
          cube(i % 4 ? pearl : jade, X(u, 0.52), 2.867, Z(u, 0.52), w / n - 0.29, 0.048, 0.079, rot);
          pool(X(u, 0.96), 0.025, Z(u, 0.96), 5.37, 5.37, i % 4 ? '#ffc388' : '#96e6df');
        }
      } else quad(lobby, X(u, 0.06), 1.86, Z(u, 0.06), w / n - 0.06, 3.62, rot, 0.482, 0.368, 0.009, 0.513);
    }
    for (let i = 0; i <= n; i++) {
      const u = (i * w) / n - w / 2;
      cube(bronze, X(u, 0.13), 2, Z(u, 0.13), 0.14, 4, 0.19, rot);
      cube(pearl, X(u, 0.241), 1.94, Z(u, 0.241), 0.038, 3.22, 0.026, rot);
    }
    cube(stone, X(0, 0.17), 4.19, Z(0, 0.17), w, 0.56, 0.43, rot);
    cube(bronze, X(0, 0.17), 0.34, Z(0, 0.17), w, 0.66, 0.18, rot);
    for (const h of [0.64, 4.23]) cube(sun, X(0, 0.41), h, Z(0, 0.41), w, 0.038, 0.053, rot);
    if (main) {
      cube(bronze, X(0, 0.43), 3.52, Z(0, 0.43), w - 0.07, 1.26, 0.26, rot);
      quad(logo, X(0, 0.58), 3.54, Z(0, 0.58), w - 0.21, 1.14, rot);
      cube(steel, X(0, 0.92), 2.94, Z(0, 0.92), w - 0.09, 0.12, 1.58, rot);
      cube(pearl, X(0, 1.74), 2.94, Z(0, 1.74), w - 0.12, 0.042, 0.04, rot);
      pool(X(0, 1.67), 0.027, Z(0, 1.67), 9, 9, '#ffb94d');
    }
  }
  const steel = std('#20232e');
  front(93, 45, 11.6, -pi / 2, true);
  front(93, 58.55, 6.2, -pi / 2);
  front(116, 50.5, 22.9, pi / 2);
  front(98.45, 39, 10.68, pi, true);
  front(111, 39, 9.87, pi);
  front(104.5, 62, 22.83, 0);
  front(103.5, 79, 16.9, 0, true);
  front(103.5, 70, 16.9, pi);
  front(112, 74.5, 8.95, pi / 2);
  front(123, 58.5, 36.9, -pi / 2);
  front(136.5, 40, 26.96, pi);
  front(136.5, 77, 26.96, 0);
  cube(stone, 136.5, 18, 58.5, 27, 36, 37);
  quad(glass, 122.969, 20, 58.5, 37, 31, -pi / 2, 1.25, 1);
  // The former map boundary now looks onto the old town.
  quad(glass, 150.031, 20, 58.5, 37, 31, pi / 2, 1.25, 1);
  for (let i = 0; i <= 10; i++) {
    const z = 40 + i * 3.7;
    cube(bronze, 150.085, 19.92, z, 0.173, 31.26, 0.117);
    if (i % 2 === 0) cube(jade, 150.18, 19.92, z, 0.043, 31, 0.046);
  }
  cube(steel, 150.21, 27.75, 58.5, 0.19, 4.17, 18.67);
  quad(logo, 150.32, 27.75, 58.5, 18.62, 4.06, pi / 2);
  // Narrow back-of-house passage. Shallow relief keeps both ways through
  // the western corner open at street level.
  for (let i = 0; i < 9; i++) {
    const z = 42.04 + 4.113 * i;
    quad(lobby, 150.038, 1.932, z, 4.05, 3.77, pi / 2, 0.482, 0.368, 0.009, 0.513);
    cube(oak, 150.11, 2, z - 2, 0.168, 4, 0.164);
    cube(steel, 150.14, 0.32, z, 0.113, 0.64, 4.07);
  }
  cube(sun, 150.169, 3.94, 58.5, 0.037, 0.052, 36.92);
  for (const f of [-1, 1]) quad(glass, 136.5, 20, 58.5 + 18.53 * f, 27, 31, f < 0 ? pi : 0, 0.875, 1);
  for (let i = 0; i <= 10; i++) {
    const z = 40 + i * 3.7;
    cube(bronze, 122.78, 20, z, 0.4, 31.41, 0.226);
    if (i % 2 === 0) cube(sun, 122.54, 20, z, 0.045, 31, 0.057);
  }
  for (const y of [4.52, 8.35, 19.97, 31.52, 35.57]) {
    cube(stone, 136.5, y, 58.5, 28.2, 0.393, 38);
    cube(y === 8.35 ? jade : sun, 136.5, y + 0.142, 58.5, 28.28, 0.068, 38.11);
  }
  cube(steel, 122.38, 28, 58.5, 0.56, 4.29, 20.41);
  quad(logo, 122.06, 28, 58.5, 20, 4.1, -pi / 2);
  cube(stone, 122.21, 6.33, 50, 0.37, 3.32, 9.04);
  quad(logo, 121.98, 6.33, 50, 8.93, 2.18, -pi / 2);
  for (const z of [48.16, 51.84]) {
    for (let i = 0; i <= 7; i++) cube(bronze, 116 + i, 4.98, z, 0.086, 1, 0.086);
    cube(jade, 119.5, 5.48, z, 7.19, 0.051, 0.072);
  }

  // Brass edge lighting marks both street stairs and all climbs above street level.
  for (const [x, z, y, dx, dz, width] of [
    [81, 53, 0, 1, 0, 4],
    [104, 27, 0, 0, 1, 4],
    [83, 74, 0, 1, 0, 3.8],
    [98.6, 46, 4.5, 0, 1, 3.6],
    [109, 77, 4.5, 0, -1, 3.6],
  ]) {
    const rot = Math.atan2(-dx, -dz);
    for (const side of [-1, 1]) {
      const facing = Math.atan2(side * dz, -side * dx);
      const along = (n: number) => x + n * dx + side * dz * (width / 2 + 0.023);
      const depth = (n: number) => z + n * dz - side * dx * (width / 2 + 0.023);
      for (let k = 0; k < 30; k++) {
        const h = 0.15 * (k + 1);
        const t = k * 0.4 + 0.2;
        cube(k % 4 === 0 ? clay : oak, along(t), y + h / 2, depth(t), 0.384, h, 0.064, facing);
        cube(bronze, along(t), y + h * 0.52, depth(t), 0.05, h * 0.94, 0.073, facing);
      }
      const cx = along(8.65);
        const cz = depth(8.65);
      cube(steel, cx + side * dz * 0.071, y + 1.41, cz - side * dx * 0.071, 5.63, 1.18, 0.081, facing);
      quad(y > 1 ? arrow : direction, cx + side * dz * 0.121, y + 1.41, cz - side * dx * 0.121, 5.37, 1.07, facing);
    }
    for (let i = 0; i < 30; i += 2) cube(sun, x + 0.4 * i * dx, y + 0.089 + 0.15 * i, z + 0.4 * i * dz, width - 0.17, 0.052, 0.034, rot);
    for (const e of [-1, 1]) {
      const u = x + dx * 1.83 + dz * e * width * 0.5;
      const v = z + dz * 1.83 + dx * e * width * 0.5;
      cube(bronze, u, y + 1.75, v, 0.095, 2.04, 0.095);
      cube(steel, u, y + 2.496, v, 1.61, 0.476, 0.15, rot);
      quad(y > 1 ? arrow : glow, u - 0.087 * dx, y + 2.496, v - 0.087 * dz, 1.56, 0.44, rot);
    }
  }
  // Decking at the belvedere, and a sheltered bench on the hotel side.
  for (let i = 0; i < 31; i++) cube(i % 4 ? oak : bronze, 94.29 + 0.57 * i, 9.026, 61.5, 0.552, 0.024, 6.92);
  for (const z of [58.24, 64.79]) cube(sun, 102.8, 8.74, z === 58.24 ? 57.96 : 65.045, 17.64, 0.063, 0.057);
  cube(bronze, 105.61, 8.61, 57.87, 8.04, 0.92, 0.15);
  quad(glow, 105.61, 8.59, 57.78, 7.96, 0.85, pi);
  for (const x of [95.7, 98.33, 100.96, 103.59, 106.22, 108.85]) {
    cube(bronze, x, 8.56, 61.5, 0.1, 0.12, 6.96);
    cube(pearl, x, 8.49, 61.5, 0.058, 0.031, 6.76);
  }
  for (const [x, z] of [
    [95, 60],
    [109, 63],
    [100, 59],
  ]) pool(x, 9.057, z, 6, 6, '#ff9f53');
  const shrubs = [std('#285037'), std('#357633'), std('#477c4e')];
  const rng = random(67);
  return ({ x, z, w, d, y, h, type }: Solid) => {
    if (type === 'hotelTower') return true;
    if (type === 'podium' && x >= 93) {
      cube(stone, x, 2.25, z, w, 4.5, d);
      for (let i = 0; i < Math.floor(w); i++) {
        const u = x - w / 2 + 0.5 + i;
        cube(i % 3 ? bronze : clay, u, 4.506, z, 0.976, 0.008, d - 0.055);
      }
      return true;
    }
    if (type === 'hotelPost') {
      cube(bronze, x, y + h / 2, z, w, h, d);
      for (const t of [0.14, 0.77, 3.78]) cube(sun, x, y + t, z, w + 0.04, 0.056, d + 0.04);
      return true;
    }
    if (type === 'hotelBox') {
      cube(steel, x, y + 0.376, z, w, 0.752, d);
      cube(jade, x, y + 0.653, z, w + 0.024, 0.05, d + 0.024);
      for (let i = 0; i < 14; i++) {
        const q = x + (rng() - 0.5) * w * 0.8;
        const v = z + (rng() - 0.5) * d * 0.69;
        put(
          new T.IcosahedronGeometry(0.286, 0).scale(1.27, 1 + rng() * 0.53, 1.05).translate(q, y + h - 0.357, v),
          shrubs[i % 3],
        );
      }
      return true;
    }
    return false;
  };
}
