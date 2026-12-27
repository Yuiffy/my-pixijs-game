import { bankZ, eastBackdrop } from './east-plan';
import { drape } from './relief-mesh';
import { glazed, riverPanels, freight } from './underground-finishes';
import { staircases } from './underground-stairs';
import { retail } from './underground-retail';
import { guideSigns } from './underground-signs';
import * as T from 'three';
import { basic, sign, std, texture, paint } from './materials';
import { shafts, underground, edges, inside, b1Bounds, retailLanes } from './tunnel';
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
  shape.moveTo(-155, -108);
  shape.lineTo(150, -108);
  shape.lineTo(eastBackdrop, 15 - bankZ(eastBackdrop, 123));
  shape.lineTo(eastBackdrop, 101);
  // Continue the rain reflector under the whole park, across both lakes.
  shape.lineTo(272, 101);
  shape.lineTo(272, 304);
  shape.lineTo(-155, 304);
  shape.closePath();
  for (const s of shafts) {
    const hole = new T.Path();
    for (const [i, [x, z]] of Array.from(s.outline.entries())) {
      if (i === 0) hole.moveTo(x, 15 - z);
      else hole.lineTo(x, 15 - z);
    }
    hole.closePath();
    shape.holes.push(hole);
  }
  const flat = new T.ShapeGeometry(shape).rotateX(-pi / 2).translate(0, 0, 15);
  return drape(flat)
    .translate(0, 0, -15)
    .rotateX(pi / 2);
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
  const wood = freight();
  const film = basic('#ff7949');
  const stained = glazed();
  const concrete = texture('concrete_floor_02_diff_1k.jpg');
  const ceiling = new T.Mesh(
    streetPlane(),
    new T.MeshStandardMaterial({ map: concrete, side: T.BackSide, color: '#7c9296', emissive: '#151f29' }),
  );
  concrete.repeat.set(0.23, 0.23);
  ceiling.position.set(0, -0.165, 15);
  ceiling.rotation.x = -pi / 2;
  scene.add(ceiling);
  const tiles = texture('concrete_floor_02_diff_1k.jpg');
  const grit = texture('concrete_floor_02_nor_gl_1k.jpg', false);
  tiles.repeat.set(33, 45);
  grit.repeat.copy(tiles.repeat);
  const { left, right, top, base } = b1Bounds;
  const flooring = new T.Mesh(
    drape(
      new T.PlaneGeometry(right - left + 2, base - top + 2)
        .rotateX(-pi / 2)
        .translate((left + right) / 2, -6, (top + base) / 2),
    ),
    new T.MeshStandardMaterial({ map: tiles, normalMap: grit, roughness: 0.63, color: '#738089' }),
  );
  scene.add(flooring);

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
  retail(cube, quad, pool, put);
  const lights = staircases(cube, quad, pool, put, black, steel, white, stained);
  guideSigns(cube, quad, pool, black, steel, white, lights);
  const murals = riverPanels();
  function mural(x: number, z: number, rot: number, w: number, blossom: boolean) {
    const dx = Math.sin(rot);
    const dz = Math.cos(rot);
    cube(black, x, -2.91, z, w + 0.14, w / 4 + 0.16, 0.12, rot);
    quad(murals, x + dx * 0.072, -2.91, z + dz * 0.072, w, w / 4, rot, 1, 0.494, 0, blossom ? 0.003 : 0.503);
    cube(steel, x + dx * 0.133, -2.78 + w / 8, z + dz * 0.133, w + 0.23, 0.15, 0.56, rot);
    cube(white, x + dx * 0.362, -2.863 + w / 8, z + dz * 0.362, w - 0.18, 0.035, 0.089, rot);
    pool(x + dx * 1.61, -5.99, z + dz * 1.61, 7, 7, blossom ? '#e67f89' : '#59b2d9');
  }
  mural(-74.5, 73.752, pi, 14.8, false);
  mural(-53.756, 86.46, pi / 2, 13.4, true);
  mural(-25.6, -93.25, pi, 12.3, false);

  for (const s of edges) cube(steel, s.x, s.y + s.h * 0.5, s.z, s.w, s.h, s.d);
  for (const s of underground) {
    const { x, z, w, d, h, type } = s;
    if (type === 'divider') {
      cube(cream, x, -6 + h * 0.5, z, w, h, d);
    } else if (type === 'wall') {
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
        const service = z > 0 || (x >= -66 && z >= -54 && z < -25) || (x >= -49 && x < -16 && z >= -115 && z < -91);
        const retailWall = retailLanes.some(
          (lane) => Math.abs(x - lane.x) <= lane.w / 2 + 2.1 && Math.abs(z - lane.z) <= lane.d / 2 + 2.1,
        );
        if (!service && retailWall) continue;
        quad(stained, a, -3.1, b, l, 5.8, normal, l / 5.8, 1);
        if (service) {
          quad(stripes, a + dx * 0.021, -5.53, b + dz * 0.021, l, 0.21, normal, l / 3.2);
          cube(steel, a, -4.29, b, l, 0.63, 0.086, rot);
        } else {
          cube(trim, a, -5.77, b, l, 0.38, 0.09, rot);
          cube(cream, a, -1.03, b, l, 1.63, 0.09, rot);
          if (l > 3.4) cube(white, a + dx * 0.06, -1.84, b + dz * 0.06, l - 0.26, 0.083, 0.16, rot);
        }
      }
    } else if (type === 'stack') {
      cube(wood, x, -6 + h / 2, z, w, h, d);
      const wrap = Math.max(1, Math.round((Math.max(w, d) / h) * 0.74));
      for (const side of [-1, 1]) {
        if (w > d) quad(wood, x, -6 + h / 2, z + side * (d / 2 + 0.011), w, h, side > 0 ? 0 : pi, wrap);
        else quad(wood, x + side * (w / 2 + 0.011), -6 + h / 2, z, d, h, (side * pi) / 2, wrap);
      }
      for (const side of [-1, 1]) cube(steel, x + w * 0.36 * side, -6 + h / 2, z, 0.11, h + 0.06, d + 0.074);
      cube(black, x, -5.9, z, w + 0.15, 0.165, d + 0.11);
      for (const side of [-1, 1]) quad(stripes, x, -6 + h - 0.22, z + (d / 2 + 0.019) * side, w, 0.21, side === 1 ? 0 : pi, w / 3);
    } else if (type === 'pillar') {
      cube(trim, x, -3.1, z, w, h, d);
      cube(cream, x, -4.71, z, w + 0.042, 2.58, d + 0.042);
      cube(black, x, -3.71, z, w + 0.08, 0.72, d + 0.08);
      cube(z === 82 ? lights[3] : amber, x, -3.29, z, w + 0.08, 0.12, d + 0.08);
      cube(black, x, -0.61, z, w + 0.36, 0.78, d + 0.36);
      for (const k of [-1, 1]) cube(white, x + 0.24 * k, -2, z, 0.09, 1.32, d + 0.06);
    } else if (type === 'booth') {
      cube(steel, x, -5.44, z, w, 1.12, d);
      cube(cream, x, -4.83, z, w + 0.22, 0.16, d + 0.13);
      cube(red, x, -3.14, z, w, 0.61, d);
      cube(black, x, -2.84, z, w + 0.2, 0.091, d + 0.18);
      cube(white, x, -3.457, z, w - 0.47, 0.024, d - 0.43);
      cube(amber, x, -4.92, z, w + 0.057, 0.046, d + 0.075);
      const m = brands[Math.floor(rnd() * brands.length)];
      for (const side of [-1, 1]) {
        quad(m, x + side * (w * 0.5 + 0.017), -3.14, z, d - 0.07, 0.552, pi * 0.5 * side);
        quad(stained, x + side * (w * 0.5 + 0.009), -5.43, z, d - 0.23, 0.91, pi * 0.5 * side, 0.4, 0.16, 0, 0.36);
        for (let j = 0; j < 3; j++) quad(
            stained,
            x - 1.9 + 1.9 * j,
            -5.43,
            z + side * (d * 0.5 + 0.009),
            1.85,
            0.91,
            side > 0 ? 0 : pi,
            0.36,
            0.16,
            0,
            0.36,
          );
        quad(m, x, -3.14, z + side * (d * 0.5 + 0.02), w - 0.2, 0.61, side === 1 ? 0 : pi);
        for (const k of [-1, 1]) cube(trim, x + side * 2.86, -4.53, z + 1.26 * k, 0.096, 2.92, 0.079);
      }
      for (let i = 0; i < 15; i++) {
        const u = x + rnd() * 5 - 2.5;
        const v = z + rnd() * 1.5 - 0.75;
        const tall = i % 3 === 0;
        const height = tall ? 0.65 : 0.42;
        put(
          new T.CylinderGeometry(0.113, 0.148, height, 8).translate(u, -4.75 + height / 2, v),
          [red, cream, steel][i % 3],
        );
        put(
          new T.CylinderGeometry(0.125, 0.136, height * 0.36, 8).translate(u, -4.75 + height * 0.5, v),
          tall ? cream : red,
        );
        put(new T.CylinderGeometry(0.125, 0.125, 0.052, 8).translate(u, -4.75 + height, v), trim);
      }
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
  path(-86.6, 2, 0, 1, 34);
  path(-84, 38, 1, 0, 33);
  path(-84, 68, 1, 0, 30);
  path(-47, 40, 0, 1, 49);
  path(-62, -39, 1, 0, 32);
  path(-44, -104, 1, 0, 26);
}
