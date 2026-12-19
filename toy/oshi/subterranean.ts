import * as T from 'three';
import { basic, sign, std, texture, paint } from './materials';
import { shafts, underground, edges, inside } from './tunnel';
import { random } from './world';

type M = T.Material;
type Cube = (m: M, x: number, y: number, z: number, w: number, h: number, d: number, rot?: number) => void;
type Quad = (
  m: M,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  rot?: number,
  rx?: number,
  ry?: number,
  ox?: number,
  oy?: number,
) => void;
type Pool = (x: number, y: number, z: number, w: number, d: number, c: string) => void;
type Put = (g: T.BufferGeometry, m: M) => void;
const pi = Math.PI;
// The pavement, reflection plane and concrete ceiling have matching holes.
export function streetPlane() {
  const shape = new T.Shape();
  shape.moveTo(-155, -138);
  shape.lineTo(155, -138);
  shape.lineTo(155, 138);
  shape.lineTo(-155, 138);
  shape.closePath();
  for (const s of shafts) {
    const x = s.x + 8 * s.dx;
    const y = 15 - s.z - 8 * s.dz;
    const w = s.dx ? 8 : 2.18;
    const h = s.dz ? 8 : 2.18;
    const hole = new T.Path();
    hole.moveTo(x - w, y - h);
    hole.lineTo(x - w, y + h);
    hole.lineTo(x + w, y + h);
    hole.lineTo(x + w, y - h);
    hole.closePath();
    shape.holes.push(hole);
  }
  return new T.ShapeGeometry(shape);
}
export function basement(scene: T.Scene, cube: Cube, quad: Quad, pool: Pool, put: Put) {
  const rnd = random(3172);
  const black = std('#14222a');
  const trim = std('#7c8891');
  const steel = std('#3b4858');
  const cream = std('#c8c2ad');
  const pale = std('#7c919c');
  const amber = basic('#ffc347');
  const white = basic('#e2ffff');
  const red = std('#af4029');
  const ice = basic('#8bfcf6');
  const wood = std('#916744');
  const film = basic('#ff7949');
  const plaster = texture('rough_plaster_03_diff_1k.jpg');
  const stained = new T.MeshStandardMaterial({ map: plaster, color: '#ada795', roughness: 0.94 });
  const concrete = texture('concrete_floor_02_diff_1k.jpg');
  const ceiling = new T.Mesh(
    streetPlane(),
    new T.MeshStandardMaterial({ map: concrete, side: T.BackSide, color: '#414d51' }),
  );
  concrete.repeat.set(0.23, 0.23);
  ceiling.position.set(0, -0.165, 15);
  ceiling.rotation.x = -pi / 2;
  scene.add(ceiling);
  const tiles = texture('concrete_floor_02_diff_1k.jpg');
  const grit = texture('concrete_floor_02_nor_gl_1k.jpg', false);
  tiles.repeat.set(33, 34);
  grit.repeat.copy(tiles.repeat);
  const flooring = new T.Mesh(
    new T.PlaneGeometry(211, 210),
    new T.MeshStandardMaterial({ map: tiles, normalMap: grit, roughness: 0.63, color: '#738089' }),
  );
  flooring.position.set(-22, -6, 13);
  flooring.rotation.x = -pi / 2;
  scene.add(flooring);
  const ads = basic('#ced8e0', texture('retail.png'));
  const lane = basic('#e3e6e9', texture('lane.png'));
  let next = 7;
  const brands = ['阿桂凉茶', '和记米粉', '江边小馆', '三姐卷粉', '老街酸嘢', '五角电玩', '马蹄糕'].map((s, i) => basic('#fff', sign(s, '#fff5bd', ['#80342a', '#154257', '#163d35'][i % 3])),);
  const stripes = basic(
    '#ffffff',
    paint(512, 64, (c) => {
      c.fillStyle = '#2f3031';
      c.fillRect(0, 0, 512, 64);
      c.fillStyle = '#e3a63e';
      for (let i = -1; i < 9; i++) {
        c.beginPath();
        c.moveTo(64 * i, 64);
        c.lineTo(64 * i + 32, 64);
        c.lineTo(64 * i + 74, 0);
        c.lineTo(64 * i + 42, 0);
        c.fill();
      }
    }),
  );
  const letters = shafts.map((s) => basic('#fff', sign(`${s.letter}\u3000${s.name}`, '#081d26', s.color, 768, 184)),);
  const portal = basic('#fff', sign('地下金街\u3000 B1\u3000↓', '#ffdb72', '#1b282f', 768, 176));
  for (const [i, s] of Array.from(shafts.entries())) {
    const { x, z, dx, dz, color } = s;
    const yaw = Math.atan2(dx, dz);
    const neon = basic(color);
    for (let j = 0; j < 40; j++) {
      const f = (j + 0.5) * 0.4;
      const u = x + dx * f;
      const v = z + dz * f;
      const t = -0.15 * j;
      cube(pale, u, t - 0.33, v, 4.32, 0.65, 0.404, yaw);
      cube(trim, u, t - 0.007, v, 4.34, 0.026, 0.055, yaw);
      if (j % 5 === 0) cube(neon, u, t + 0.008, v, 4.16, 0.012, 0.046, yaw);
    }
    for (const k of [-1, 1]) {
      const u = x + dz * 2.18 * k;
      const v = z - dx * 2.18 * k;
      cube(black, u + dx * 8, 1.04, v + dz * 8, 0.29, 0.104, 16.04, yaw);
      cube(neon, u + dx * 8, 0.82, v + dz * 8, 0.296, 0.064, 16, yaw);
      cube(black, u + dx * 0.12, 1.84, v + dz * 0.12, 0.28, 3.69, 0.36, yaw);
      cube(neon, u + dx * 0.12, 2.18, v + dz * 0.12, 0.29, 1.96, 0.21, yaw);
      const rail = new T.BoxGeometry(0.14, 0.13, 17.02)
        .rotateX(Math.atan2(6, 16))
        .rotateY(yaw)
        .translate(u + dx * 8 - dz * k * 0.22, -2.08, v + dz * 8 + dx * k * 0.22);
      put(rail, trim);
    }
    cube(black, x, 3.41, z, 4.9, 1.04, 0.36, yaw);
    quad(portal, x - dx * 0.19, 3.41, z - dz * 0.19, 4.64, 0.87, yaw + pi);
    quad(letters[i], x + dx * 0.19, 3.41, z + dz * 0.19, 4.64, 0.87, yaw);
    cube(steel, x + dx * 16.11, -0.65, z + dz * 16.11, 4.6, 1.77, 0.32, yaw);
    quad(letters[i], x + dx * 16.31, -1.02, z + dz * 16.31, 4.26, 0.83, yaw);
    quad(letters[i], x + dx * 15.91, -1.02, z + dz * 15.91, 4.26, 0.83, yaw + pi);
    pool(x + dx * 18, -5.98, z + dz * 18, 7, 7, color);
  }
  for (const s of edges) cube(steel, s.x, s.y + s.h * 0.5, s.z, s.w, s.h, s.d);
  for (const s of underground) {
    const { x, z, w, d, h, type } = s;
    if (type === 'wall') {
      const rot = w > d ? 0 : pi / 2;
      const l = Math.max(w, d);
      cube(black, x, -3.1, z, w, h, d);
      for (const k of [-1, 1]) {
        const normal = rot + (k < 0 ? pi : 0);
        const dx = Math.round(Math.sin(normal));
        const dz = Math.round(Math.cos(normal));
        if (!inside(x + dx * 0.6, z + dz * 0.6)) continue;
        const a = x + dx * 0.136;
        const b = z + dz * 0.136;
        quad(stained, a, -3.1, b, l, 5.8, normal, l / 3.7, 1.76);
        quad(stripes, a + dx * 0.021, -5.53, b + dz * 0.021, l, 0.21, normal, l / 3.2);
        cube(steel, a, -4.29, b, l, 0.63, 0.086, rot);
        if (l > 6 && (Math.abs(z) < 17 || (z > 22 && z < 45 && x > -38))) {
          const count = Math.max(1, Math.floor(l / 7));
          for (let j = 0; j < count; j++) {
            const n = next % 15;
            const step = l / count;
            const t = -l * 0.5 + (j + 0.5) * step;
            next += 11;
            const u = a + dz * t + dx * 0.06;
            const v = b - dx * t + dz * 0.06;
            if (n > 5) quad(
                lane,
                u,
                -3.85,
                v,
                step - 0.34,
                4.05,
                normal,
                0.326,
                0.324,
                (n % 3) / 3 + 0.003,
                (4 - Math.floor(n / 3)) / 3 + 0.005,
              );
            else quad(
                ads,
                u,
                -3.85,
                v,
                step - 0.34,
                4.05,
                normal,
                0.323,
                0.49,
                (n % 3) / 3 + 0.004,
                n < 3 ? 0.506 : 0.005,
              );
            cube(black, u, -1.76, v, step - 0.13, 0.19, 0.79, rot);
            cube(white, u + dx * 0.4, -1.869, v + dz * 0.4, step - 0.7, 0.054, 0.066, rot);
            pool(u + dx, -5.984, v + dz, 7.2, 7.2, n % 2 ? '#f78339' : '#62cbea');
          }
        } else if (l > 9) {
          const n = z < -20 ? 0 : z > 18 ? 3 : x < -51 ? 1 : 2;
          quad(letters[n], a + dx * 0.071, -3, b + dz * 0.071, 4.2, 1.05, normal);
        }
      }
    } else if (type === 'stack') {
      cube(wood, x, -6 + h / 2, z, w, h, d);
      for (const side of [-1, 1]) cube(steel, x + w * 0.36 * side, -6 + h / 2, z, 0.11, h + 0.06, d + 0.074);
      cube(black, x, -5.9, z, w + 0.15, 0.165, d + 0.11);
      for (const side of [-1, 1]) quad(stripes, x, -6 + h - 0.22, z + (d / 2 + 0.019) * side, w, 0.21, side === 1 ? 0 : pi, w / 3);
    } else if (type === 'pillar') {
      cube(trim, x, -3.1, z, w, h, d);
      cube(cream, x, -4.71, z, w + 0.042, 2.58, d + 0.042);
      cube(black, x, -3.71, z, w + 0.08, 0.72, d + 0.08);
      cube(amber, x, -3.29, z, w + 0.08, 0.12, d + 0.08);
      cube(black, x, -0.61, z, w + 0.36, 0.78, d + 0.36);
      for (const k of [-1, 1]) cube(white, x + 0.24 * k, -2, z, 0.09, 1.32, d + 0.06);
    } else if (type === 'booth') {
      cube(steel, x, -5.44, z, w, 1.12, d);
      cube(cream, x, -4.83, z, w + 0.22, 0.16, d + 0.13);
      cube(red, x, -3.08, z, w, 0.4, d);
      const m = brands[Math.floor(rnd() * brands.length)];
      for (const side of [-1, 1]) {
        quad(m, x, -3.17, z + side * (d * 0.5 + 0.02), w - 0.2, 0.61, side === 1 ? 0 : pi);
        for (const k of [-1, 1]) cube(trim, x + side * 2.86, -4.53, z + 1.26 * k, 0.096, 2.92, 0.079);
      }
      for (let i = 0; i < 15; i++) cube([wood, cream, red][i % 3], x + rnd() * 5 - 2.5, -4.37, z + rnd() * 1.5 - 0.75, 0.29, 0.73, 0.23);
      pool(x, -5.987, z, 9, 9, '#ffc471');
    }
  }
  // Cable ducts trace the main corridors. Pools of light lead to the cross passages.
  const path = (x: number, z: number, dx: number, dz: number, len: number) => {
    const r = Math.atan2(dx, dz);
    for (const k of [-1, 1]) {
      cube(
        k === 1 ? red : steel,
        x + (dx * len) / 2 + dz * 3.4 * k,
        -0.676,
        z + (dz * len) / 2 - dx * 3.4 * k,
        0.35,
        0.345,
        len,
        r,
      );
      cube(pale, x + (dx * len) / 2 + dz * 3.4 * k, -5.99, z + (dz * len) / 2 - dx * 3.4 * k, 0.106, 0.013, len, r);
    }
    for (let j = 0; j < len; j += 9) {
      const u = x + j * dx;
      const v = z + j * dz;
      cube(black, u, -0.7, v, 5.26, 0.17, 0.948, r);
      cube((j / 9) % 5 === 2 ? film : ice, u, -0.81, v, 4.93, 0.067, 0.515, r);
      pool(u, -5.988, v, 10, 10, '#a1e6ff');
    }
  };
  path(-98, 0, 1, 0, 150);
  path(-40, -39, 0, 1, 69);
  path(-47, 35, 0, 1, 54);
  path(-47, -64, 0, 1, 22);
  path(-37, 34, 1, 0, 42);
  path(-2, 9, 0, 1, 21);
}
