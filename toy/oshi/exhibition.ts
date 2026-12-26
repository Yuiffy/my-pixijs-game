import * as T from 'three';
import type { mall } from './mall';
import { type Kit } from './north-finish';
import { galleryPanels, patina } from './gallery-art';
import { std } from './materials';

const pi = Math.PI;
// A playable miniature foyer. Exhibits here are designed for the game.
// The three bases, the door and the lintel share their bounds with
// north-plan. Keep the centre aisle open for a player and a companion.
export function exhibition(k: Kit, ...[cube, quad, pool, put]: Parameters<typeof mall>) {
  const { sand, black, slate, steel, gold, white, glass, red } = k;
  const az = -195;
  const walnut = std('#6f4031');
  const teal = std('#1f4549');
  const aged = std('#947042');
  const silver = new T.MeshStandardMaterial({
    color: '#e3f5ed',
    roughness: 0.33,
    metalness: 0.28,
    emissive: '#3a4e5a',
  });
  const port = galleryPanels();
  const west = -pi / 2;
  // A changing selection of woven designs on the two long side walls.
  for (const side of [-1, 1]) {
    const z = az + side * 22;
    const face = side < 0 ? pi : 0;
    cube(slate, 86.52, 2.3, z, 24.89, 4.6, 0.165);
    cube(steel, 86.52, 4.8, z, 24.97, 0.52, 0.74);
    cube(gold, 86.52, 4.56, z + side * 0.29, 24.9, 0.086, 0.21);
    for (let i = 0; i < 7; i++) {
      const x = 76 + i * 3.5;
      if (i % 2) quad(glass, x, 2.2, z + side * 0.105, 4.73, 4.22, face, 0.31, 0.66);
      else {
        cube(black, x, 2.23, z + side * 0.12, 2.15, 3.68, 0.15);
        quad(port, x, 2.23, z + side * 0.207, 1.91, 3.43, face, 0.198, 0.688, ((i / 2 + (side > 0 ? 1 : 0)) % 5) * 0.2 + 0.001, 0.31);
        pool(x, 0.029, z + side * 1.47, 5.67, 4.1, '#ffc998');
      }
    }
  }
  // Portico with sliding doors, floor mats and a pool of warm light.
  cube(slate, 78.4, 0.019, az, 3.1, 0.032, 11.7);
  cube(red, 79.96, 0.042, az, 3.82, 0.021, 4.4);
  cube(black, 80, 3.89, az, 0.38, 1.02, 14);
  cube(gold, 79.786, 3.82, az, 0.046, 0.06, 13.72);
  cube(gold, 80.214, 3.82, az, 0.046, 0.06, 13.72);
  for (const side of [-1, 1]) {
    const z = az + side * 4.88;
    cube(glass, 80, 1.69, z, 0.282, 3.38, 4.24);
    for (const d of [2.79, 4.92, 6.89]) cube(steel, 80, 1.69, az + side * d, 0.38, 3.38, 0.081);
    cube(aged, 80, 1.24, z, 0.351, 0.08, 4.17);
    for (const f of [-1, 1]) cube(silver, 80 + f * 0.21, 1.27, az + side * 2.93, 0.066, 0.8, 0.062);
    const pz = az + side * 5.17;
    cube(aged, 79.76, 1.78, pz, 0.11, 2.86, 1.62);
    quad(port, 79.69, 1.78, pz, 1.55, 2.79, west, 0.198, 0.688, side > 0 ? 0.801 : 0.601, 0.31);
    cube(walnut, 79.93, 4.05, az + side * 1.2, 0.38, 0.68, 0.18);
  }
  cube(teal, 90.92, 2.2, az, 0.16, 4.4, 13.99);
  cube(black, 85.5, 4.33, az, 11, 0.13, 14);
  cube(sand, 85.5, 0.019, az, 11, 0.036, 14);
  for (let i = 0; i < 7; i++) {
    cube(aged, 80.7 + i * 1.6, 0.041, az, 0.035, 0.008, 13.9);
    cube(walnut, 85.5, 4.192, az + (i - 3) * 2, 10.94, 0.165, 0.136);
  }
  for (let j = -5; j <= 5; j++) cube(aged, 85.5, 0.041, az + j * 1.2, 10.95, 0.008, 0.031);
  for (let j = -14; j <= 14; j++) {
    const z = az + j * 0.459;
    cube(walnut, 90.74, 2.2, z, 0.147, 4.4, 0.204);
    cube(j % 3 ? aged : gold, 90.655, 2.13, z, 0.028, 3.68, 0.018);
  }
  for (const sign of [-1, 1]) {
    const strip = az + sign * 6.91;
    cube(teal, 85.5, 2.2, strip, 11, 4.4, 0.151);
    cube(aged, 85.5, 0.19, strip - sign * 0.076, 11, 0.28, 0.09);
    for (const j of [0, 1, 2]) {
      const x = 82.18 + j * 3.13;
      cube(steel, x, 4.19, az + sign * 3, 2.45, 0.166, 0.317);
      cube(white, x, 4.09, az + sign * 3, 2.21, 0.057, 0.142);
      cube(black, x, 4.029, az + sign * 5.11, 0.149, 0.18, 0.149);
      cube(gold, x, 3.921, az + sign * 5.11, 0.152, 0.059, 0.152);
    }
    cube(gold, 85.5, 4.15, az + sign * 6.79, 10.83, 0.04, 0.059);
    cube(walnut, 85.22, 0.437, az + sign * 5.94, 4.96, 0.84, 1.86);
    cube(black, 85.22, 0.875, az + sign * 5.94, 5.06, 0.094, 1.89);
    cube(gold, 85.22, 0.74, az + sign * 5.94, 4.986, 0.043, 1.88);
    cube(black, 85.22, 3.2, az + sign * 5.94, 4.98, 0.14, 1.852);
    cube(white, 85.22, 3.11, az + sign * 5.67, 4.68, 0.05, 0.068);
    for (const e of [-1, 1]) cube(aged, 85.22 + e * 2.43, 1.99, az + sign * 5.12, 0.069, 2.41, 0.064);
    const facing = sign === 1 ? pi : 0;
    quad(port, 85.22, 0.422, az + sign * 4.99, 0.94, 0.47, facing, 0.317, 0.303, sign > 0 ? 0.641 : 0.321, 0.002);
    pool(85.21, 0.057, az + sign * 4.7, 8.53, 5.34, '#ffd48b');
  }

  // Silk panels hanging at varying heights from brass rods.
  for (let i = 0; i < 3; i++) {
    const x = 85.22 + (i - 1) * 1.44;
    const z = az - 5.83 + 0.28 * (i % 2);
    const y = 2.07 - 0.12 * (i % 2);
    cube(aged, x, y + 0.965, z, 1.36, 0.059, 0.08);
    cube(black, x, y, z, 1.12, 1.93, 0.047);
    quad(port, x, y, z + 0.027, 1.11, 1.89, 0, 0.198, 0.688, i * 0.2 + 0.001, 0.31);
    for (let j = -8; j <= 8; j++) cube(j % 3 ? aged : gold, x + 0.062 * j, y - 1.018, z, 0.03, 0.153, 0.025);
  }

  // Hammered collars on velvet stands, with individual dangling pieces.
  for (const side of [-1, 0, 1]) {
    const x = 85.22 + side * 1.46;
    const z = az + 5.92;
    const y = side ? 1.868 : 2.112;
    cube(black, x, 1.041, z, 1.09, 0.22, 0.83);
    put(new T.CylinderGeometry(0.31, 0.447, y - 0.98, 16).translate(x, (y + 0.98) / 2, z), teal);
    put(new T.SphereGeometry(0.58, 20, 12).scale(1, 0.78, 0.63).translate(x, y, z), teal);
    put(new T.CylinderGeometry(0.213, 0.28, 0.73, 18).translate(x, y + 0.189, z), teal);
    for (let j = 0; j < 3; j++) {
      put(
        new T.TorusGeometry(0.456 - j * 0.04, 0.027, 6, 30)
          .rotateX(pi / 2 - 0.56)
          .translate(x, y + 0.22 + j * 0.069, z),
        silver,
      );
    }
    const drop = side ? 5 : 8;
    for (let j = -drop; j <= drop; j++) {
      const a = (j * 0.987) / drop;
      const px = x + 0.469 * Math.sin(a);
      const py = y + 0.202 - 0.246 * Math.cos(a);
      const pz = z - 0.425 * Math.cos(a);
      const h = 0.23 + (j % 2 === 0 ? 0.08 : 0) - 0.11 * Math.abs(a);
      put(new T.OctahedronGeometry(0.054).scale(0.86, h * 10, 0.57).translate(px, py - h * 0.5, pz), silver);
      put(new T.SphereGeometry(0.029, 6, 4).translate(px, py - h, pz), white);
    }
  }

  // A bronze drum facing the square, tilted back on a two-piece cradle.
  const dx = 88.62;
  cube(walnut, dx, 0.357, az, 2.54, 0.66, 4.68);
  cube(gold, dx, 0.642, az, 2.57, 0.054, 4.71);
  cube(black, dx, 0.714, az, 2.64, 0.097, 4.81);
  quad(port, 87.33, 0.361, az, 1.012, 0.507, west, 0.317, 0.303, 0.001, 0.002);
  for (const s of [-1, 1]) {
    cube(aged, 88.74, 0.919, az + s * 0.669, 1.43, 0.304, 0.18);
    cube(black, 89.57, 1.56, az + s * 0.669, 0.15, 1.46, 0.149);
  }
  const shell = std('#61745c');
  const tilt = 0.192;
  const origin = new T.Vector3(88.7, 2.087, az);
  const points = [
    [1.11, -0.76],
    [1.12, -0.681],
    [0.862, -0.2],
    [0.815, 0.192],
    [0.971, 0.426],
    [1.102, 0.506],
    [1.225, 0.58],
    [1.274, 0.655],
    [1.274, 0.72],
    [0.001, 0.72],
  ];
  const lathe = points.map(([r, y]) => new T.Vector2(r, y));
  const orient = (g: T.BufferGeometry) => g.rotateZ(pi / 2 - tilt).translate(origin.x, origin.y, origin.z);
  put(orient(new T.LatheGeometry(lathe, 56)), shell);
  for (const i of [0, 1, 3, 5, 7, 8]) {
    const [r, y] = points[i];
    put(orient(new T.TorusGeometry(r, 0.028, 6, 66).rotateX(pi / 2).translate(0, y, 0)), aged);
  }
  put(orient(new T.CircleGeometry(1.262, 70).rotateX(-pi / 2).translate(0, 0.726, 0)), patina());
  pool(87.46, 0.052, az, 6, 6, '#ffba6b');
}
