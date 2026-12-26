import * as T from 'three';
import { exhibition } from './exhibition';
import type { mall } from './mall';
import { lettering, type Kit } from './north-finish';
import { basic, paint } from './materials';

const pi = Math.PI;
function show() {
  return basic(
    '#fff',
    paint(1536, 512, (c, w, h) => {
      const bg = c.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#111126');
      bg.addColorStop(0.75, '#9b3f29');
      bg.addColorStop(1, '#1f1428');
      c.fillStyle = bg;
      c.fillRect(0, 0, w, h);
      const disk = (x: number, y: number, r: number, color: string) => {
        c.beginPath();
        c.arc(x, y, r, 0, 2 * pi);
        c.fillStyle = color;
        c.fill();
      };
      disk(337, 234, 163, '#d67a3d');
      disk(337, 234, 141, '#ffda9a');
      for (let layer = 0; layer < 3; layer++) {
        c.fillStyle = ['#9c6451', '#553440', '#131d2e'][layer];
        c.beginPath();
        c.moveTo(0, 420);
        for (let i = 0; i < 16; i++) {
          const x = i * 104;
          const y = 88 + layer * 67 + 122 * (1 + Math.sin(i * 6.91 + layer * 1.92)) * 0.5;
          c.bezierCurveTo(x + 37, 415, x + 14, y, x + 66, y);
          c.bezierCurveTo(x + 88, y, x + 92, 355, x + 104, 360 + layer * 16);
        }
        c.lineTo(w, h);
        c.lineTo(0, h);
        c.fill();
      }
      for (let i = 0; i < 180; i++) {
        c.fillStyle = i % 3 ? '#ecbb7775' : '#f7ae5766';
        c.fillRect(
          15 + 1500 * (0.5 + 0.5 * Math.sin(i * 4.1)),
          397 + ((i * 395) % 92),
          18 + ((i * 790) % 65),
          1 + (i % 3),
        );
      }
      c.fillStyle = '#ffebbe';
      c.textAlign = 'center';
      c.font = '900 116px KaiTi,STKaiti,serif';
      c.fillText('柳 江 花 月', 968, 219);
      c.font = '600 33px Microsoft YaHei';
      c.fillText('舞  台  艺  术  季     /     今  夜  开  演', 973, 302);
    }),
  );
}
export function artsCentre(k: Kit, ...[cube, quad, pool, put]: Parameters<typeof mall>) {
  const { ivory, black, porcelain, glass, gold, red, slate, sand, white, steel } = k;
  const east = pi / 2;
  const az = -195;
  const banner = show();
  const fx = (u: number) => -94 + 23 * Math.cos(u);
  const fz = (u: number) => az - 23 * Math.sin(u);
  // The west façade seen from the square: rounded white drum, fanlights,
  // individual roof letters, wedge-shaped side walls and red steel arches.
  cube(ivory, -93.6, 9.4, az, 11.2, 18.8, 20);
  cube(slate, -80.7, 7.1, az, 17.4, 0.22, 20);
  cube(ivory, -83, 13, az, 13, 11.54, 26);
  const light = basic(
    '#fff',
    paint(384, 384, (c, w, h) => {
      c.fillStyle = '#f1f1e2';
      c.fillRect(0, 0, w, h);
      c.beginPath();
      c.arc(192, 316, 142, Math.PI, 0);
      c.lineTo(334, 357);
      c.lineTo(50, 357);
      c.clip();
      const gradient = c.createLinearGradient(0, 172, 0, 357);
      gradient.addColorStop(0, '#16192c');
      gradient.addColorStop(1, '#e3a860');
      c.fillStyle = gradient;
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#283345';
      for (const x of [110, 189, 268]) c.fillRect(x, 164, 8, 215);
      c.fillRect(0, 289, w, 8);
      c.fillRect(0, 341, w, 11);
    }),
  );
  const radius = 23;
  const divisions = 24;
  const arc = 1.5 / divisions;
  for (let i = 0; i < divisions; i++) {
    const u = (i + 0.5 - divisions * 0.5) * arc;
    const x = fx(u);
    const z = fz(u);
    const a = east + u;
    cube(ivory, x - 0.32 * Math.cos(u), 12.24, z + 0.32 * Math.sin(u), radius * arc + 0.084, 10.32, 0.69, a);
    quad(porcelain, x + 0.04 * Math.cos(u), 12.23, z - 0.04 * Math.sin(u), radius * arc + 0.016, 10.25, a, 0.126, 1.08);
    cube(sand, x + 0.05 * Math.cos(u), 17.46, z - 0.05 * Math.sin(u), 1.49, 0.16, 0.24, a);
    for (const y of [7.09, 7.44, 17.33]) cube(y === 7.09 ? gold : ivory, x + 0.05 * Math.cos(u), y, z - 0.05 * Math.sin(u), 1.49, 0.086, 0.23, a);
  }
  for (let i = -4; i <= 4; i++) {
    const u = i * 0.143;
    const x = fx(u);
    const z = fz(u);
    const a = east + u;
    quad(light, x + 0.14 * Math.cos(u), 12.07, z - 0.14 * Math.sin(u), 2.42, 3.24, a);
    cube(sand, x + 0.21 * Math.cos(u), 10.46, z - 0.21 * Math.sin(u), 2.62, 0.14, 0.51, a);
  }
  const title = '柳州文化艺术中心';
  const glyphs = lettering(title, '#ffda83', '#995221');
  for (let i = 0; i < title.length; i++) {
    const u = (i - 3.5) * 0.154;
    const x = fx(u);
    const z = fz(u);
    cube(steel, x - 0.34, 18.21, z, 0.078, 1.69, 0.071);
    quad(glyphs, x, 18.99, z, 3.21, 2.76, east + u, 1 / title.length, 1, i / title.length, 0);
  }
  for (const s of [-1, 1]) {
    const z = az + 16 * s;
    cube(ivory, -86.5, 6.6, z, 25, 13.2, 12);
    quad(porcelain, -73.99, 7.4, z, 12, 11.6, east, 1, 1);
    quad(glass, -73.97, 3.5, z, 12, 6.28, east);
    cube(slate, -73.78, 6.66, z, 0.49, 0.63, 12.16);
    cube(gold, -73.48, 6.52, z, 0.06, 0.1, 12.21);
    cube(ivory, -75.6, 7.4, az + s * 21.71, 8.85, 14.8, 0.58);
    for (let j = 0; j < 3; j++) {
      const x = -83 - 3.2 * j;
      const edge = az + 22.03 * s;
      quad(glass, x, 8.4, edge, 1.53, 6.83, s < 0 ? pi : 0, 0.275, 1);
      put(new T.CylinderGeometry(0.774, 0.774, 0.13, 16).rotateX(pi / 2).translate(x, 11.86, edge), steel);
    }
    cube(slate, -85.81, 2.12, az + 22.12 * s, 21.91, 4.24, 0.37);
    quad(banner, -85.81, 2.24, az + 22.33 * s, 9.66, 3.23, s < 0 ? pi : 0);
    for (const x of [-93.83, -77.83]) quad(glass, x, 2.06, az + 22.34 * s, 5.6, 4.03, s < 0 ? pi : 0, 0.44, 0.62);
    cube(gold, -85.81, 4.24, az + 22.22 * s, 21.97, 0.091, 0.36);
    pool(-85.81, 0.027, az + 23.67 * s, 14.34, 4.04, '#ffd096');
    for (let i = -2; i <= 2; i++) cube(steel, -73.84, 3.4, z + 2 * i, 0.14, 6.4, 0.107);
    const pillar = az + 6.9 * s;
    cube(sand, -79, 4.03, pillar, 1.28, 5.85, 1.28);
    for (const y of [1.5, 6.62]) cube(gold, -79, y, pillar, 1.36, 0.092, 1.36);
    for (let j = 0; j < 5; j++) {
      const depth = -76.1 - j * 2.18;
      cube(white, depth, 6.93, az, 0.079, 0.09, 19.4);
      cube(gold, depth, 2.04, az + 9.88 * s, 0.11, 1.42, 0.08);
      for (const v of [-1, 1]) {
        const zz = az + (6.2 + j * 0.55) * s + 0.2 * v;
        put(new T.CylinderGeometry(0.36, 0.36, 5.51, 8).translate(-87.16 + j * 0.09, 3.92, zz), j % 2 ? red : slate);
      }
    }
  }
  // Red steel barrel vault across all three openings, repeated into depth.
  for (const x of [-72.5, -74, -75.5]) {
    for (let i = -1; i <= 1; i++) {
      const z = az + i * 5.6;
      const points = Array.from(
        { length: 17 },
        (_, j) => new T.Vector3(x, 4.47 + 2.37 * Math.sin((j * pi) / 16), z + 2.8 * Math.cos((j * pi) / 16)),
      );
      put(new T.TubeGeometry(new T.CatmullRomCurve3(points), 22, 0.117, 7, false), red);
    }
  }
  for (const offset of [-8.4, -2.8, 2.8, 8.4]) {
    const z = az + offset;
    cube(red, -72.5, 4.5, z, 0.32, 6.6, 0.32);
    cube(red, -74, 4.54, z, 3.27, 0.19, 0.21);
    cube(red, -73.2, 6.81, z, 2.54, 0.2, 0.2);
    cube(gold, -72.5, 7.85, z, 0.34, 0.137, 0.34);
  }
  cube(black, -87.92, 4.07, az, 0.12, 5.84, 20);
  quad(banner, -87.83, 4.01, az, 13.48, 4.54, east);
  cube(red, -84, 1.227, az, 7.88, 0.046, 12.14);
  for (const s of [-1, 1]) cube(gold, -84, 1.257, az + s * 5.96, 7.88, 0.017, 0.072);
  pool(-80, 1.25, az, 16, 22, '#b9473d');
  pool(-69, 0.025, az, 12, 29, '#ffd6a4');
  for (let i = -4; i <= 4; i++) {
    const z = az + 2 * i;
    cube(steel, -64.35, 0.018, z, 6.89, 0.017, 0.056);
  }
}

export function museum(k: Kit, ...[cube, quad, pool, put]: Parameters<typeof mall>) {
  const west = -pi / 2;
  const { slate, sand, glass, gold, red, white, jade, stone } = k;
  const az = -195;
  cube(sand, 95, 8.5, az, 8, 17, 44);
  cube(sand, 82.5, 10.76, az, 17, 12.72, 44);
  for (const side of [-1, 1]) {
    const z = az + side * 14.5;
    cube(sand, 82.5, 2.28, z, 17, 4.56, 15);
    quad(glass, 73.98, 2.38, z, 14.94, 4.31, west);
    for (let i = -3; i <= 3; i++) cube(slate, 73.92, 2.14, z + 2 * i, 0.11, 4.26, 0.106);
    const col = az + side * 6.9;
    cube(stone, 73.15, 2.2, col, 3, 4.4, 1.7);
    for (let j = 0; j < 12; j++) cube(sand, 73.13, 0.186 + 0.37 * j, col, 3.15, 0.34, 1.77);
    const tree = az + side * 8.46;
    cube(stone, 70.9, 0.31, tree, 1.65, 0.62, 1.65);
    for (let j = 0; j < 4; j++) put(new T.ConeGeometry(1.26 - 0.18 * j, 1.95, 10).translate(70.9, 1.43 + 0.62 * j, tree), jade);
    for (const v of [70, 79, 89]) {
      if (v < 74) continue;
      quad(glass, v, 10, az + side * 22.02, 7, 9, side < 0 ? pi : 0);
    }
  }
  exhibition(k, cube, quad, pool, put);
  cube(sand, 80, 17.46, az, 13, 0.83, 44.68);
  cube(sand, 81, 18.44, az, 16, 1.13, 45.1);
  for (let j = -6; j <= 6; j++) {
    const z = az + 3.36 * j;
    quad(glass, 73.97, 10.23, z, 2.96, 8.24, west, 0.29, 1);
    cube(stone, 73.97, 15.72, z, 0.095, 0.87, 0.79);
    for (const d of [-1, 1]) cube(sand, 73.55, 11.32, z + 1.54 * d, 0.93, 11.72, 0.31);
    cube(white, 73.84, 6.3, z, 0.28, 0.062, 2.9);
  }
  cube(sand, 73.44, 5.25, az, 4.74, 1.81, 17.94);
  cube(stone, 73.45, 6.23, az, 5.02, 0.17, 18.32);
  cube(gold, 73.31, 4.32, az, 4.77, 0.085, 17.99);
  quad(lettering('柳州博物馆', '#231c18', '#cdb48e', 'KaiTi'), 71.05, 5.23, az, 10.28, 1.7, west);
  for (const dz of [-4.5, -1.5, 1.5, 4.5]) {
    const z = az + dz;
    put(new T.SphereGeometry(0.42, 14, 9).scale(1, 1, 1.36).translate(72.25, 3.86, z), red);
    cube(gold, 72.25, 3.4, z, 0.37, 0.14, 0.37);
    cube(gold, 72.25, 3.13, z, 0.081, 0.49, 0.08);
    pool(72, 0.025, z, 7, 6, '#ffd492');
  }
  for (const z of [-198, -192]) cube(slate, 68.88, 0.019, z, 16, 0.018, 0.54);
}
