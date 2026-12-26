import * as T from 'three';
import type { mall } from './mall';
import type { Kit } from './north-finish';
import { basic, paint, sign } from './materials';

// The rounded shop building at the fork, above two open floors. The
// diagonal remains visible from both the star and the shopping arcade.
export function starCorner(k: Kit, ...[cube, quad, pool, put]: Parameters<typeof mall>) {
  const { ivory, porcelain, glass, black, slate, steel, gold, white, shops } = k;
  const pi = Math.PI;
  const west = -pi / 2;
  const x = 14.5;
  const z = -17.25;
  const brass = new T.MeshStandardMaterial({ color: '#d5a751', emissive: '#60431a', roughness: 0.41 });
  const screen = basic(
    '#fff',
    paint(1536, 384, (c, w, h) => {
      // A softly illuminated, wraparound shop display of the river at dusk.
      const sky = c.createLinearGradient(0, 0, w, h);
      sky.addColorStop(0, '#2c364d');
      sky.addColorStop(0.43, '#247281');
      sky.addColorStop(1, '#21506e');
      c.fillStyle = sky;
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#f7c470';
      c.beginPath();
      c.arc(1160, 163, 128, 0, 2 * pi);
      c.fill();
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(0, h);
        for (let u = 0; u <= w; u += 2) {
          const d = 24 * Math.sin(u * 0.032 + i) + 39 * Math.sin(u * 0.0066 + i * 0.65);
          c.lineTo(u, 210 + i * 36 + d + (u < 870 ? 61 : 0));
        }
        c.lineTo(w, h);
        c.fillStyle = ['#4c807f', '#21576a', '#142f49'][i];
        c.fill();
      }
      c.fillStyle = '#122e43';
      c.fillRect(0, 316, w, 68);
      c.strokeStyle = '#f5c573';
      c.lineWidth = 6;
      c.beginPath();
      for (let i = 0; i < 3; i++) c.arc(906 + 205 * i, 297, 102.5, pi, 2 * pi);
      c.stroke();
      c.fillStyle = '#fff3cf';
      c.fillRect(791, 289, 690, 6);
      for (let i = 0; i < 30; i++) c.fillRect(1142 + Math.sin(i * 2.53) * 117, 320 + 2 * i, 32 * Math.cos(i * 3.46), 1.8);
      c.font = 'bold 151px "Microsoft YaHei",sans-serif';
      c.fillText('柳 江 夜 游', 80, 208, 670);
      c.font = 'bold 42px Arial';
      c.fillStyle = '#ffda99';
      c.fillText('L I U J I A N G     /     N I G H T    C R U I S E', 90, 281, 639);
      c.fillStyle = '#11162138';
      for (let i = 0; i < h; i += 4) c.fillRect(0, i, w, 1);
    }),
  );
  const radius = 6;
  const band = (mat: T.Material, y: number, h: number, r: number) => {
    const g = new T.CylinderGeometry(r, r, h, 24, 1, true, west, pi / 2).translate(x, y, z);
    put(g, mat);
  };
  // Recessed windows, pale stone piers and a curved stack of yellow belts.
  cube(porcelain, 16.75, 24.2, -23.625, 16.5, 30.4, 12.75);
  cube(ivory, 19.75, 24.2, -14.25, 10.5, 30.4, 6);
  put(new T.CylinderGeometry(radius, radius, 30.38, 24, 1, false, west, pi / 2).translate(x, 24.2, z), ivory);
  for (let i = 0; i < 8; i++) {
    const y = 13.5 + i * 3.2;
    band(glass, y + 1.55, 2.3, 6.02);
    band(brass, y, 1.13, 6.09);
    band(gold, y - 0.45, 0.06, 6.115);
    for (const side of [-1, 1]) {
      const a = side < 0 ? 8.47 : 25.03;
      quad(glass, a, y + 1.5, -23.64, 11.62, 2, (side * pi) / 2, 1.9, 0.49);
      cube(ivory, a, y + 0.38, -23.6, 0.24, 0.2, 12.69);
    }
    quad(glass, 19.745, y + 1.5, -11.215, 9.71, 1.97, 0, 1.6, 0.49);
    cube(ivory, 19.75, y + 0.38, -11.2, 10.51, 0.2, 0.24);
    quad(glass, 25.035, y + 1.5, -14.3, 5.6, 2, pi / 2, 1, 0.49);
  }
  for (let i = 1; i < 8; i++) {
    const a = (west * i) / 8;
    cube(slate, x + 6.05 * Math.sin(a), 25.87, z + 6.05 * Math.cos(a), 0.06, 24.36, 0.065, a);
  }
  for (let i = 0; i < 5; i++) cube(ivory, 14.65 + 2.49 * i, 25.95, -11.13, 0.36, 24.91, 0.39);
  for (let i = 0; i < 6; i++) cube(ivory, 8.35, 25.88, -17.58 - 2.37 * i, 0.4, 25.16, 0.4);
  for (const y of [9.2, 12.95, 38.99]) {
    band(brass, y, 0.53, 6.25);
    band(white, y + 0.08, 0.115, 6.27);
    cube(brass, x + 5.39, y, -11.18, 10.8, 0.53, 0.41);
    cube(brass, 8.4, y, -23.63, 0.41, 0.53, 12.78);
    cube(white, x + 5.39, y + 0.08, -10.96, 10.8, 0.12, 0.04);
    cube(white, 8.17, y + 0.08, -23.63, 0.04, 0.12, 12.78);
  }
  band(screen, 11.07, 3.26, 6.21);
  quad(glass, 19.77, 11.07, -11.09, 10.53, 3.25, 0, 1.7, 0.48);
  quad(glass, 8.33, 11.07, -23.58, 12.73, 3.25, west, 2.4, 0.48);
  quad(glass, 25.06, 11.07, -20.62, 18.64, 3.35, pi / 2, 2.86, 0.48);
  quad(glass, 16.75, 29.5, -30.03, 15.73, 18.22, pi, 2.6, 1.45);
  for (let j = 0; j < 8; j++) cube(ivory, 25.08, 24.1, -11.45 - 2.61 * j, 0.29, 29.42, 0.38);
  for (let j = 0; j <= 6; j++) cube(brass, 8.26, 11.09, -17.42 - 2.055 * j, 0.2, 3.1, 0.16);
  for (let j = 0; j <= 5; j++) cube(brass, 14.67 + 2.02 * j, 11.09, -11, 0.16, 3.1, 0.2);
  for (const q of [12, 23]) for (const a of [-12.9, -21]) {
      cube(steel, q, 8.73, a, 1.8, 0.46, 1.8);
      cube(gold, q, 8.45, a, 1.32, 0.1, 1.32);
      cube(brass, q, 8.22, a, 1.12, 0.39, 1.12);
      cube(slate, q, 6.3, a, 0.855, 3.45, 0.855);
      cube(brass, q, 5.61, a, 0.91, 0.13, 0.91);
    }
  // Guide signs on the blank return wall of the stair to the zipline.
  cube(steel, 36, 2.08, -21.945, 3.56, 4.16, 0.167);
  for (const q of [34.44, 37.56]) {
    cube(brass, q, 2.08, -21.84, 0.125, 4.16, 0.15);
    cube(white, q, 2.26, -21.75, 0.048, 3.28, 0.028);
  }
  const direction = basic('#fff', sign('美食街　→', '#ffdf92', '#183948', 640, 164));
  const opposite = basic('#fff', sign('←　五星广场', '#fcdf98', '#183948', 720, 160));
  const toPlaza = basic('#fff', sign('五星广场　→', '#fcdf98', '#183948', 720, 160));
  quad(direction, 36, 2.56, -21.85, 2.81, 0.72);
  quad(opposite, 36, 1.77, -21.85, 2.81, 0.63);
  cube(black, 36, 0.38, -21.83, 3.6, 0.76, 0.23);
  for (const side of [-1, 1]) {
    const a = 36 + side * 1.779;
    const heading = (side * pi) / 2;
    cube(steel, a, 1.17, -24.32, 0.07, 2.34, 4.62);
    for (const h of [0.16, 2.26]) cube(brass, a + side * 0.04, h, -24.36, 0.055, 0.13, 4.66);
    quad(side === 1 ? direction : toPlaza, a + side * 0.044, 1.31, -24.32, 3.85, 0.84, heading);
  }
  // Strip lights along the covered balcony and warm display windows
  // between the street and the first row of parked cars.
  for (const q of [12.4, 17.5, 22.5]) {
    cube(steel, q, 8.935, -21.1, 0.41, 0.14, 14);
    cube(white, q, 8.847, -21.1, 0.16, 0.04, 13.72);
  }
  cube(slate, 15.45, 2.04, -12.505, 7.7, 4.08, 1.51);
  for (const side of [-1, 1]) {
    const a = -12.505 + side * 0.78;
    quad(shops, 15.45, 1.99, a, 7.57, 3.88, side > 0 ? 0 : pi, 0.323, 0.49, side > 0 ? 0.338 : 0.005, 0.505);
    cube(black, 15.45, 3.97, a, 7.84, 0.21, 0.35);
    cube(gold, 15.45, 3.86, a + side * 0.18, 7.78, 0.06, 0.055);
    for (const b of [11.72, 19.18]) cube(brass, b, 1.96, a, 0.12, 3.82, 0.105);
  }
  quad(glass, 11.58, 1.97, -12.505, 1.42, 3.8, west, 0.3, 0.8);
  quad(glass, 19.32, 1.97, -12.505, 1.42, 3.8, pi / 2, 0.3, 0.8);
  pool(16.4, 0.034, -10.05, 8, 4.65, '#ffbb74');
}
