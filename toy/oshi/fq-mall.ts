import * as T from 'three';
import { counterIslands, fqMall, tvWalls, pillars } from './fq-plan';
import type { mall } from './mall';
import { basic, paint, sign, std, texture } from './materials';
import type { Kit } from './north-finish';

const pi = Math.PI;
export function fengqinggang(kit: Kit, ...[cube, quad, pool, put]: Parameters<typeof mall>) {
  const { slate, steel, glass, ivory, black, red, white, blue, gold } = kit;
  const light = basic('#f4ffff');
  const brand = basic('#f02628');
  const oak = std('#b57c4a');
  const label = (text: string, bg = '#23374b', ink = '#ffefcb', w = 832) => basic('#fff', sign(text, ink, bg, w, 168));
  const jd = label('京 东 电 器', '#da2026', '#fff');
  const mallName = label('风 情 港 购 物 中 心', '#292731', '#ffdda6', 1280);
  const hotelName = label('凯 尔 特 酒 店', '#3f312c', '#ffd185');
  const street = label('2F   风情港天街', '#154448', '#c5f9fa');
  const service = label('南出口    ·    前往江边', '#da2026', '#fff');
  const exhibit = label('影音体验区', '#111a24', '#f5fff8');
  const floorSign = label('2F    影音家电    ↑', '#192532', '#d4f3ff');
  const exit = label('出口    ·    中山中路', '#124f49', '#e0ffff');
  const corner = label('风情港内街    →', '#73361e');
  const board = (m: T.Material, x: number, y: number, z: number, w: number, h: number, a = 0) => {
    cube(black, x, y, z, w + 0.096, h + 0.1, 0.109, a);
    quad(m, x + 0.059 * Math.sin(a), y, z + 0.059 * Math.cos(a), w, h, a);
  };

  // Aluminium jambs and dark glazing follow the solid parts of the shell.
  // The east exit upstairs opens directly onto the open-air sky street.
  for (const [x, z, u, v, h, type, y] of fqMall) {
    if (type !== 'civicWall') continue;
    const w = u - x;
      const d = v - z;
    const X = (x + u) / 2;
      const Z = (v + z) / 2;
    cube(y > 8 ? slate : ivory, X, y + h / 2, Z, w, h, d);
    if (y > 8) continue;
    const side = w < d;
    const dw = side ? d : w;
    if (dw < 1) continue;
    for (const f of [-1, 1]) {
      const yaw = side ? (f * pi) / 2 : f === 1 ? 0 : pi;
      const x1 = X + (side ? f * (w / 2 + 0.011) : 0);
      const z1 = Z + (side ? 0 : f * (d / 2 + 0.011));
      const outside = side ? (X < -73 ? f === -1 : f === 1) : Z < 24 ? f === -1 : f === 1;
      for (const base of [0, 4.5]) {
        if (base < y || base >= h + y - 0.4) continue;
        const mat = outside ? glass : steel;
        quad(mat, x1, base + 1.96, z1, dw - 0.11, 3.42, yaw, dw * 0.073, 0.47);
        cube(steel, x1, base + 3.88, z1, dw, 0.26, 0.09, yaw);
        cube(base ? blue : brand, x1, base + 3.71, z1, dw, 0.057, 0.116, yaw);
        const n = Math.ceil(dw / 2.23);
        for (let i = 0; i <= n; i++) {
          const diff = (i / n - 0.5) * dw;
          cube(ivory, x1 + (side ? 0 : diff), base + 1.97, z1 + (side ? diff : 0), 0.071, 3.52, 0.081);
        }
      }
    }
  }
  // The hotel crowns the retail podium. Paired room bays alternate with
  // metal ribs, keeping it distinct from the circular restaurant to the north.
  for (const side of [-1, 1]) {
    for (const [x, z, a, w] of [
      [-73, 24 + side * 15.021, side === 1 ? 0 : pi, 22],
      [-73 + side * 11.021, 24, (side * pi) / 2, 30],
    ]) {
      quad(glass, x, 12.696, z, w, 8.01, a, w * 0.078, 1.05);
      const n = Math.round(w / 2.9);
      for (let i = 0; i <= n; i++) {
        const u = w * (i / n - 0.5);
        cube(ivory, x + Math.cos(a) * u, 13.21, z - Math.sin(a) * u, 0.235, 9.13, 0.46, a);
        if (i % 2 === 0) cube(
            gold,
            x + Math.cos(a) * u + 0.244 * Math.sin(a),
            12.2,
            z - Math.sin(a) * u + 0.244 * Math.cos(a),
            0.066,
            7.99,
            0.063,
            a,
          );
      }
      quad(kit.flats, x, 19.8, z, w, 5.66, a, w * 0.062, 0.46);
      for (const y of [8.6, 16.94, 22.48]) {
        cube(ivory, x, y, z, w + 0.24, 0.42, 0.574, a);
        cube(white, x, y - 0.186, z, w + 0.295, 0.06, 0.614, a);
      }
    }
  }
  cube(slate, -73, 23.24, 24, 14.67, 1.38, 19.6);
  cube(steel, -73, 24.04, 24, 14.8, 0.24, 19.85);
  board(hotelName, -73, 22.67, 8.578, 11.658, 1.745, pi);
  board(mallName, -73, 10.677, 8.58, 17.91, 2.24, pi);
  board(mallName, -84.38, 10.681, 21.3, 17.91, 2.24, -pi / 2);
  board(mallName, -73, 9.86, 39.422, 15.36, 2.07);
  // Backlit corner facing the Longcheng Rd intersection.
  for (const d of [1, -1]) {
    cube(red, -73, 5.55, 24 + d * 15.255, 22.35, 2.596, 0.57);
    cube(brand, -73, 6.83, 24 + d * 15.535, 22.33, 0.073, 0.068);
    cube(white, -73, 4.27, 24 + d * 15.51, 22.33, 0.076, 0.11);
    board(jd, -73, 5.517, 24 + d * 15.57, 11.39, 2.286, d === 1 ? 0 : pi);
  }
  for (const [x, z, a, w] of [
    [-73, 9.06, pi, 8.19],
    [-73, 38.97, 0, 5.62],
    [-83.785, 32, -pi / 2, 5.22],
    [-62.13, 27.5, pi / 2, 5.673],
  ]) {
    const dx = Math.sin(a);
      const dz = Math.cos(a);
    cube(steel, x + dx * 0.81, 3.59, z + dz * 0.81, w + 0.21, 0.211, 2.32, a);
    for (const offset of [0.14, 1.03, 1.903]) cube(light, x + dx * offset, 3.455, z + dz * offset, w, 0.06, 0.052, a);
    cube(brand, x + dx * 1.958, 3.567, z + dz * 1.958, w + 0.2, 0.167, 0.072, a);
    pool(x + 1.144 * dx, 0.045, z + 1.144 * dz, 6.5, 6.5, '#ffccb2');
    if (a === pi / 2 || a === -pi / 2) board(jd, x + 0.42 * dx, 5.01, z, 6.67, 1.343, a);
  }
  // Aisle markers are suspended over the actual exits.
  board(exit, -73, 3.625, 9.562, 6.34, 0.75);
  board(corner, -62.55, 3.673, 27.51, 4.845, 0.688, -pi / 2);
  board(street, -62.386, 7.683, 35.743, 4.52, 0.698, -pi / 2);
  for (const z of [33.682, 37.84]) cube(steel, -62.33, 8.17, z, 0.076, 1.021, 0.072);
  board(street, -62.068, 7.684, 35.743, 4.52, 0.698, pi / 2);
  board(floorSign, -80, 3.512, 13.63, 3.844, 0.613, pi);
  board(street, -50.7, 3.168, 59.66, 3.654, 0.642);
  board(street, -57.41, 4.135, 33.915, 6.69, 0.461, pi);
  board(street, -57.41, 4.135, 37.617, 6.69, 0.461);
  for (const x of [-52.51, -48.89]) {
    cube(steel, x, 1.561, 59.61, 0.093, 3.15, 0.114);
    cube(blue, x, 1.57, 59.679, 0.038, 3.02, 0.051);
  }
  for (const x of [-81.76, -78.24]) cube(steel, x, 3.805, 13.63, 0.056, 0.72, 0.066);
  for (const z of [34, 37.52]) cube(white, -57.5, 5.501, z, 9, 0.043, 0.13);
  for (const y of [0, 4.5]) {
    const ceiling = y === 0 ? 4.16 : 4.15;
    if (y > 0) cube(steel, -73, y + ceiling - 0.03, 24, 21.5, 0.04, 29.3);
    for (let i = 0; i < 11; i++) {
      const x = -83 + i * 2;
      if (y || i > 2) cube(light, x, y + ceiling - 0.096, 24, 0.082, 0.063, 27.698);
      else cube(light, x, y + ceiling - 0.096, 32.031, 0.082, 0.063, 10.528);
    }
    for (const [x, z] of pillars) {
      cube(slate, x, y + 2.065, z, 0.444, 4.134, 0.457);
      cube(ivory, x, y + 1.918, z, 0.466, 3.755, 0.479);
      cube(red, x, y + 2.256, z, 0.491, 0.786, 0.5);
      cube(light, x, y + 2.816, z, 0.481, 0.111, 0.489);
    }
    for (const k of [-1, 1]) {
      for (const z of [14.993, 24.708, 32.31]) {
        if (k > 0 && z > 20) continue;
        pool(-73 + 6 * k, y + 0.036, z, 9, 8, '#b6dcfb');
      }
    }
  }
  board(service, -73, 3.673, 38.41, 5.62, 0.72, pi);
  board(exhibit, -73, 8.064, 38.41, 6.68, 0.945, pi);

  // A lit bank of televisions is visible down the central aisle, with
  // handheld devices and washing machines at cover height on either side.
  const video = basic('#ecfbff', texture('river.png'));
  const flag = label('家用空调     /     舒适生活', '#393329', '#ffe5b7');
  const smart = label('智慧屏     ·     超高清', '#104052', '#9aeaef');
  const tiles = paint(512, 512, (c, w, h) => {
    const bg = c.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#9fa9af');
    bg.addColorStop(0.42, '#d4d7d6');
    bg.addColorStop(0.56, '#c5cbcc');
    bg.addColorStop(1, '#9fa9af');
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 128) for (let j = 0; j < h; j += 128) {
        c.strokeStyle = '#6e757e';
        c.lineWidth = 1.7;
        c.strokeRect(x, j, 128, 128);
        c.strokeStyle = '#f6f7ff92';
        c.lineWidth = 0.8;
        c.strokeRect(x + 2, j + 2, 124, 124);
      }
  });
  tiles.wrapS = T.RepeatWrapping;
  tiles.wrapT = T.RepeatWrapping;
  const tileFinish = new T.MeshStandardMaterial({ map: tiles, roughness: 0.42, color: '#c5c7c4' });
  function floorTile(x: number, z: number, w: number, d: number, y: number) {
    const panel = new T.PlaneGeometry(w, d).rotateX(-pi / 2).translate(x, y + 0.018, z);
    const uv = panel.getAttribute('uv');
    for (let i = 0; i < 4; i++) uv.setXY(i, (x + w * (uv.getX(i) - 0.5)) / 5.24, (-z + d * (uv.getY(i) - 0.5)) / 5.24);
    put(panel, tileFinish);
  }
  floorTile(-73, 24, 21.26, 29.24, 0);
  for (const [x, z, u, v, , , y] of fqMall) {
    if (y !== 4.16 || x >= -62) continue;
    floorTile((x + u) / 2, (z + v) / 2, u - x, v - z, 4.5);
  }
  for (const y of [0, 4.5]) {
    for (const f of [-1, 1]) {
      const a = (pi * f) / 2;
      const x = -73 - 10.49 * f;
      for (let i = 0; i < 2; i++) {
        const z = i === 0 ? 13.25 : 20.79;
        cube(i ? black : oak, x, y + 1.985, z, 7.293, 3.351, 0.147, a);
        board(i ? smart : flag, x + f * 0.132, y + 3.256, z, 6.18, 0.625, a);
        cube(light, x + f * 0.187, y + 0.321, z, 7.18, 0.044, 0.061, a);
        for (let j = -1; j <= 1; j++) {
          const Z = z + 2.326 * j;
          if (i) {
            cube(steel, x + f * 0.123, y + 1.819, Z, 2.14, 1.28, 0.104, a);
            quad(video, x + f * 0.191, y + 1.819, Z, 2.048, 1.183, a);
            cube(ivory, x + f * 0.127, y + 0.923, Z, 0.38, 0.19, 0.039, a);
          } else {
            for (const h of [1.124, 2.249]) {
              cube(ivory, x + f * 0.145, y + h, Z, 1.808, 0.58, 0.191, a);
              cube(black, x + f * 0.246, y + h - 0.185, Z, 1.664, 0.074, 0.03, a);
              cube(blue, x + f * 0.25, y + h + 0.063, Z + j * 0.26, 0.095, 0.048, 0.03, a);
            }
          }
        }
      }
    }
    // Warm strips lead to the stairs, blue strips to the bridge exit.
    for (const x of [-74.615, -71.385]) {
      cube(slate, x, y + 0.027, 24, 0.125, 0.01, 29.111);
      cube(white, x, y + 0.034, 24, 0.028, 0.005, 29.111);
    }
    if (y) for (const z of [34.544, 36.974]) cube(blue, -67.953, y + 0.028, z, 10.965, 0.011, 0.088);
  }

  const gradient = basic(
    '#ffffff',
    paint(256, 416, (c, w, h) => {
      const bg = c.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#242772');
      bg.addColorStop(0.33, '#e94c43');
      bg.addColorStop(0.8, '#ffb948');
      bg.addColorStop(1, '#e3435d');
      c.fillStyle = bg;
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#fff';
      c.font = 'bold 65px Arial';
      c.fillText('19:50', 40, 121);
      for (let i = 0; i < 4; i++) c.fillRect(24 + i * 56, 344, 39, 39);
    }),
  );
  for (const [x, z, y] of tvWalls) {
    cube(slate, x, y + 1.21, z, 4.783, 2.381, 0.62);
    cube(steel, x, y + 0.35, z, 4.88, 0.7, 0.934);
    for (const f of [-1, 1]) {
      const a = f < 0 ? pi : 0;
      for (const i of [-1, 1]) {
        const X = x + i * 1.119;
        cube(black, X, y + 1.592, z + f * 0.358, 2.161, 1.266, 0.154);
        quad(video, X, y + 1.592, z + f * 0.441, 2.117, 1.216, a);
        cube(steel, X, y + 0.78, z + f * 0.362, 0.188, 0.35, 0.097);
        cube(black, X, y + 0.722, z + f * 0.386, 1.197, 0.034, 0.142);
      }
      cube(blue, x, y + 0.588, z + f * 0.471, 4.78, 0.045, 0.044);
      pool(x, y + 0.042, z + 1.092 * f, 5.3, 4.43, '#86c6e2');
    }
  }
  const face = std('#cfdbda');
  const inner = std('#0f273a');
  const dial = basic('#8ad6ef');
  counterIslands.forEach(([x, z, y], index) => {
    if (index !== 1 && index !== 3) {
      cube(ivory, x, y + 0.471, z, 3.62, 0.9, 1.52);
      cube(oak, x, y + 0.946, z, 3.707, 0.122, 1.64);
      cube(red, x, y + 0.53, z, 3.633, 0.291, 1.551);
      for (const f of [-1, 1]) for (let col = 0; col < 6; col++) {
          const X = x - 1.359 + 0.543 * col;
          const Z = z + f * 0.319;
          cube(steel, X, y + 1.115, Z, 0.047, 0.214, 0.083);
          cube(black, X, y + 1.24, Z, 0.183, 0.317, 0.033);
          quad(gradient, X, y + 1.24, Z + f * 0.019, 0.166, 0.291, f > 0 ? 0 : pi);
          cube(white, X, y + 1.02, Z + f * 0.263, 0.212, 0.019, 0.111);
        }
    } else {
      cube(slate, x, y + 0.524, z, 3.621, 1.044, 1.486);
      for (const f of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          const X = x - 1.336 + 0.891 * i;
          const panel = i % 2 ? face : steel;
          cube(panel, X, y + 0.563, z + f * 0.676, 0.856, 1.046, 0.232);
          cube(slate, X + 0.17 * f, y + 0.977, z + f * 0.802, 0.415, 0.115, 0.025);
          cube(dial, X + 0.114 * f, y + 0.978, z + f * 0.82, 0.149, 0.031, 0.02);
          for (const [r, k, m] of [
            [0.328, 0.812, black],
            [0.285, 0.827, face],
            [0.254, 0.842, inner],
          ] as const) {
            put(new T.CylinderGeometry(r, r, 0.026, 16).rotateX(pi / 2).translate(X, y + 0.476, z + f * k), m);
          }
        }
      }
    }
  });
}
