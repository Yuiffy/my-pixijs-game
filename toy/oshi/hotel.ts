import * as T from 'three';
import { basic, paint, sign, std } from './materials';
import { random, type Solid } from './world';
import type { mall } from './mall';
import { hotelLobby } from './hotel-lobby';
import { hotelGarden } from './hotel-garden';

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
  const lobby = hotelLobby();
  const steel = std('#20232e');
  const brass = std('#ca9351');
  const wick = basic('#ffc578');
  const direction = basic('#ffffff', sign('露台楼梯', '#ffdc9c', '#12393b', 480, 119));
  const arrow = basic('#ffffff', sign('观景天台', '#ffdc9c', '#12393b', 480, 119));
  const glow = basic('#fff', sign('空 中 花 园', '#ffefbd', '#174844', 512, 118));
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
      } else {
        // Lobby panes continue a single view. On long elevations a screen
        // and a pair of lounge windows bookend the central reception.
        const screen = !main && (units || (n > 3 && (i === 0 || i === n - 1)));
        const pane = !main && n > 3 ? n - 2 : n;
        const clip = !main && n > 3 ? i - 1 : i;
        const size = screen ? 0.24 : 0.748 / pane;
        const offset = screen ? 0.755 : 0.001 + (size * clip);
        quad(lobby, X(u, 0.061), 1.97, Z(u, 0.061), w / n - 0.012, 3.89, rot, size, 1, offset, 0);
        if (!main) {
          const m = w / n;
          cube(steel, X(u, 0.104), 3.54, Z(u, 0.104), m, 0.118, 0.09, rot);
          for (const dir of [-0.25, 0.25]) {
            const p = u + m * dir;
            cube(bronze, X(p, 0.111), 1.82, Z(p, 0.111), 0.065, 3.62, 0.08, rot);
          }
        }
      }
    }
    for (let i = 0; i <= n; i++) {
      const u = (i * w) / n - w / 2;
      if (main && Math.abs(u) < 1.42) continue;
      cube(steel, X(u, 0.12), 2, Z(u, 0.12), 0.245, 4, 0.175, rot);
      cube(bronze, X(u, 0.21), 2, Z(u, 0.21), 0.154, 4, 0.038, rot);
      cube(wick, X(u, 0.234), 2.06, Z(u, 0.234), 0.034, 1.13, 0.026, rot);
    }
    cube(stone, X(0, 0.17), 4.19, Z(0, 0.17), w, 0.56, 0.43, rot);
    cube(steel, X(0, 0.17), 0.117, Z(0, 0.17), w, 0.218, 0.18, rot);
    for (const height of [0.219, 4.23]) {
      const out = height < 1 ? 0.268 : 0.41;
      cube(wick, X(0, out), height, Z(0, out), w, 0.032, 0.035, rot);
    }
    if (main) {
      // Pair of brass-framed doors under a canopy. The roof garden is
      // accessed outside, so there is no walk-through gap in the glass.
      for (const dir of [-1, 1]) {
        for (const u of [dir * 1.37, dir * 0.034]) {
          cube(brass, X(u, 0.198), 1.43, Z(u, 0.198), 0.068, 2.829, 0.188, rot);
        }
        const u = dir * 0.239;
        cube(brass, X(u, 0.324), 1.319, Z(u, 0.324), 0.049, 1.125, 0.072, rot);
        for (const height of [0.95, 1.69]) cube(bronze, X(u, 0.226), height, Z(u, 0.226), 0.065, 0.042, 0.237, rot);
        const p = dir * 1.702;
        cube(steel, X(p, 0.168), 1.57, Z(p, 0.168), 0.38, 3.14, 0.295, rot);
        cube(brass, X(p, 0.323), 1.62, Z(p, 0.323), 0.201, 1.69, 0.069, rot);
        cube(pearl, X(p, 0.361), 1.72, Z(p, 0.361), 0.116, 0.944, 0.025, rot);
      }
      cube(steel, X(0, 0.16), 2.76, Z(0, 0.16), 3.45, 0.16, 0.22, rot);
      cube(bronze, X(0, 0.43), 3.54, Z(0, 0.43), 5.51, 1.26, 0.26, rot);
      quad(logo, X(0, 0.566), 3.54, Z(0, 0.566), 5.397, 1.149, rot);
      cube(steel, X(0, 0.99), 2.913, Z(0, 0.99), 6.98, 0.157, 1.875, rot);
      cube(brass, X(0, 1.938), 2.924, Z(0, 1.938), 6.98, 0.114, 0.04, rot);
      cube(pearl, X(0, 1.952), 2.882, Z(0, 1.952), 6.9, 0.034, 0.033, rot);
      for (let k = -3; k <= 3; k++) {
        cube(pearl, X(k, 1.614), 2.819, Z(k, 1.614), 0.108, 0.032, 0.108, rot);
        cube(bronze, X(k, 0.929), 2.823, Z(k, 0.929), 0.022, 0.021, 1.034, rot);
      }
      pool(X(0, 1.67), 0.027, Z(0, 1.67), 8.6, 8.6, '#ffb94d');
    }
  }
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
  front(150, 58.5, 36.92, pi / 2);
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

  // On the side wall the chevron points towards the foot of the flight.
  // Above the first tread it points up. No glowing sign over the walk line.
  function chevron(x: number, y: number, z: number, yaw: number, turn: number) {
    for (const side of [-1, 1]) {
      const bar = new T.BoxGeometry(0.257, 0.071, 0.04).rotateZ((-side * pi) / 4);
      put(bar.translate(-0.04, side * 0.082, 0).rotateZ(turn).rotateY(yaw).translate(x, y, z), wick);
    }
  }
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
        cube(k % 6 === 0 ? clay : steel, along(t), y + h / 2, depth(t), 0.406, h, 0.064, facing);
        cube(bronze, along(t), y + h * 0.5, depth(t), 0.061, h * 0.97, 0.088, facing);
      }
      const u = (t: number, f: number) => along(t) + side * dz * f;
      const v = (t: number, f: number) => depth(t) - side * dx * f;
      cube(bronze, u(8.55, 0.078), y + 1.43, v(8.55, 0.078), 4.163, 0.92, 0.088, facing);
      cube(steel, u(8.55, 0.119), y + 1.43, v(8.55, 0.119), 4.119, 0.849, 0.038, facing);
      quad(y > 1 ? arrow : direction, u(8.92, 0.142), y + 1.43, v(8.92, 0.142), 3.18, 0.81, facing);
      for (const t of [6.79, 7.052]) chevron(u(t, 0.151), y + 1.43, v(t, 0.151), facing, side > 0 ? 0 : pi);
      // Run a narrow base trim along the skirt.
      cube(bronze, along(6), y + 0.098, depth(6), 11.93, 0.094, 0.119, facing);
      if (side === -1) {
        // Narrow, lit newel on the stair edge.
        cube(steel, along(0.56), y + 1.031, depth(0.56), 0.238, 1.713, 0.181, rot);
        cube(bronze, along(0.56), y + 1.713, depth(0.56), 0.451, 0.49, 0.192, rot);
        cube(steel, along(0.56), y + 1.713, depth(0.56), 0.399, 0.425, 0.201, rot);
        chevron(along(0.444), y + 1.713, depth(0.444), rot, pi / 2);
      }
    }
    for (let i = 0; i < 30; i += 3) cube(wick, x + 0.4 * i * dx - dx * 0.019, y + 0.089 + 0.15 * i, z + 0.4 * i * dz - dz * 0.019, width - 0.17, 0.035, 0.034, rot);
  }
  const terrace = hotelGarden(cube, pool, put);
  for (const z of [58.24, 64.79]) cube(sun, 102.8, 8.74, z === 58.24 ? 57.96 : 65.045, 17.64, 0.063, 0.057);
  cube(bronze, 105.61, 8.61, 57.87, 4.1, 0.94, 0.15);
  quad(glow, 105.61, 8.59, 57.78, 4.02, 0.89, pi);
  cube(steel, 102.85, 8.594, 61.5, 17.63, 0.063, 6.92);
  for (const x of [95.7, 98.33, 100.96, 103.59, 106.22, 108.85]) {
    cube(bronze, x, 8.56, 61.5, 0.1, 0.12, 6.96);
    cube(pearl, x, 8.49, 61.5, 0.058, 0.031, 6.76);
  }
  return (s: Solid) => {
    const { x, z, w, d, y, h, type } = s;
    if (type === 'hotelTower' || terrace(s)) return true;
    if (type === 'hotelPost') {
      cube(bronze, x, y + h / 2, z, w, h, d);
      for (const t of [0.14, 0.77, 3.78]) cube(sun, x, y + t, z, w + 0.04, 0.056, d + 0.04);
      return true;
    }
    return false;
  };
}
