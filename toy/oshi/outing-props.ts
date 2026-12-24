import * as T from 'three';
import { basic, blob, box, boxGeo, sign, texture } from './materials';
import { dateSpots } from './outing-plan';

const pi = Math.PI;
const nickel = '#b7d1c9';
const steel = '#1e4146';
const gold = '#f3ac4b';
const timber = '#b96237';
const pink = '#f7a389';

// One static batch per primitive, including repeated foliage and tiny fittings.
export function promenadeFurnishings(scene: T.Scene) {
  const area = new T.Group();
  const surfaces = new T.MeshStandardMaterial({ roughness: 0.68 });
  const lights = basic('#fffafa');
  const frond = new T.PlaneGeometry();
  const canopy = new T.MeshLambertMaterial({
    map: texture('branch.png'),
    side: T.DoubleSide,
    alphaTest: 0.42,
  });
  const sphere = new T.IcosahedronGeometry(1, 1);
  const rod = new T.CylinderGeometry(0.5, 0.5, 1, 10);
  const queues = new Map<T.BufferGeometry, { mat: T.Matrix4; color: T.Color }[]>();
  const glow = boxGeo.clone();
  const local = new T.Object3D();
  const root = new T.Group();
  const add = (
    shape: T.BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    roll = 0,
    pitch = 0,
  ) => {
    if (!queues.has(shape)) queues.set(shape, []);
    local.position.set(x, y, z);
    local.scale.set(w, h, d);
    local.rotation.set(pitch, 0, roll);
    local.updateMatrix();
    queues.get(shape)!.push({ color: new T.Color(color), mat: local.matrix.clone().premultiply(root.matrix) });
  };
  const tube = (color: string, x: number, y: number, z: number, dia: number, h: number, roll = 0, pitch = 0) => add(rod, color, x, y, z, dia, h, dia, roll, pitch);
  const cube = (color: string, x: number, y: number, z: number, w: number, h: number, d: number, pitch = 0) => add(boxGeo, color, x, y, z, w, h, d, 0, pitch);
  const sides = [-1, 1];
  for (const s of dateSpots) {
    root.position.set(s.x, 0, s.z);
    root.rotation.y = pi - s.yaw;
    root.updateMatrix();
    const ground = blob(area, '#142021', 6.2, 2.65, 0.83);
    ground.position.set(s.x, 0.055, s.z);
    ground.rotation.z = -s.yaw;
    if (s.act === 'tree') {
      tube('#7b8880', 0, 0.24, 0, 2.48, 0.48);
      tube('#f3d1a5', 0, 0.48, 0, 2.55, 0.11);
      tube('#406547', 0, 0.54, 0, 2.13, 0.04);
      tube('#604130', 0, 2.34, -0.16, 0.48, 3.65, 0.11);
      tube('#795642', 0.47, 2.86, -0.04, 0.27, 2.5, -0.65);
      tube('#6b4534', 0.28, 1.96, 0.26, 0.23, 1.77, pi / 2);
      for (let i = 0; i < 10; i++) {
        const x = Math.cos(i * 2.41);
        const z = Math.sin(i * 2.41);
        const high = i % 2;
        add(
          sphere,
          ['#296454', '#418762', '#648d4c', '#498b66'][i % 4],
          x * (1.45 - high),
          4.63 + high * 1.1 + z * 0.3,
          z * (1.34 - high),
          1.21,
          0.79,
          1.08,
        );
        for (let k = 0; k < 4; k++) {
          const a = i * 2.41 + k * 1.57;
          add(
            frond,
            high ? '#afd491' : '#76ae89',
            x * (1.45 - high) + Math.cos(a) * 0.98,
            4.61 + high * 1.1 + z * 0.31,
            z * (1.34 - high) + Math.sin(a) * 0.98,
            2.45,
            2.2,
            1,
            a,
            0.23 + k * 0.51,
          );
        }
        add(sphere, '#4d915b', x * 0.75, 0.62, z * 0.65 - 0.3, 0.33, 0.26, 0.31);
        if (high) {
          tube('#734e43', x * 1.81, 3.29, z * 1.81, 0.018, 1.21);
          add(glow, i % 3 ? '#ffe497' : pink, x * 1.81, 2.71, z * 1.81, 0.16, 0.25, 0.16);
          tube(gold, x * 1.81, 2.48, z * 1.81, 0.024, 0.26);
        }
      }
    } else if (s.act === 'snack') {
      const color = s.x > 0 ? '#218573' : s.x < 0 ? '#41679e' : '#bf4837';
      cube(color, 0, 0.57, 0, 3, 0.98, 1.18);
      cube('#fff0c6', 0, 1.065, 0, 3.19, 0.092, 1.35);
      cube(timber, 0, 0.19, 0.61, 3.1, 0.12, 0.1);
      cube('#5f382a', 0, 1.62, -0.54, 2.86, 0.96, 0.09);
      for (const side of sides) {
        for (const edge of sides) tube(timber, side * 1.41, 1.56, edge * 0.49, 0.085, 1.83);
        tube(steel, side * 1.13, 0.24, 0.61, 0.43, 0.09, 0, pi / 2);
        tube(nickel, side * 1.13, 0.24, 0.67, 0.28, 0.06, 0, pi / 2);
        add(glow, '#ffd672', side * 1.21, 1.91, 0.39, 0.18, 0.29, 0.18);
        tube(gold, side * 1.21, 2.18, 0.39, 0.026, 0.26);
      }
      for (let i = -5; i <= 5; i++) {
        const tint = i % 2 ? color : '#fff5d0';
        cube(tint, i * 0.32, 2.42, 0, 0.321, 0.12, 1.75, 0.13);
        cube(tint, i * 0.32, 2.22, 0.83, 0.321, 0.22, 0.055);
        tube(i % 2 ? '#9b6136' : '#f4c77b', i * 0.24, 1.28, -0.29, 0.19, 0.33);
        tube(nickel, i * 0.24, 1.45, -0.29, 0.2, 0.04);
      }
      for (let i = -3; i <= 3; i++) {
        tube('#ffe5be', i * 0.37, 1.19, 0.27, 0.29, 0.15);
        add(sphere, [gold, pink, '#be5334', '#a8c753'][(i + 3) % 4], i * 0.37, 1.26, 0.27, 0.125, 0.075, 0.125);
      }
      const banner = new T.Group();
      banner.position.copy(root.position);
      banner.rotation.copy(root.rotation);
      area.add(banner);
      box(
        banner,
        basic('#fffaf2', sign(`柳  州   ·   ${s.name.slice(1)}`, '#ffdd98', '#4e3028')),
        0,
        1.89,
        0.55,
        2.02,
        0.416,
        0.061,
      );
      add(glow, '#ffcf82', 0, 0.91, 0.604, 2.96, 0.028, 0.04);
    } else if (s.act === 'pull' || s.act === 'dip') {
      const pull = s.act === 'pull';
      const h = pull ? 2.26 : 1.32;
      cube('#45706a', 0, 0.018, 0, 4.72, 0.036, 3.04);
      for (const x of pull ? [-1.84, 0, 1.84] : [-1.188, -0.452, 0.452, 1.188]) {
        for (const z of pull ? [0] : [-0.89, 0.89]) {
          tube('#237e83', x, h / 2, z, 0.118, h);
          tube(gold, x, h - 0.07, z, 0.15, 0.218);
          tube(steel, x, 0.12, z, 0.22, 0.24);
        }
        if (!pull) tube(nickel, x, h, 0, 0.058, 1.83, 0, pi / 2);
      }
      if (pull) tube(nickel, 0, h, 0, 0.053, 3.7, pi / 2);
    } else {
      for (const signX of sides) {
        for (const signZ of sides) cube(steel, signX * 1.21, 0.228, signZ * 0.249, 0.085, 0.455, 0.085);
        cube(steel, signX * 1.21, 0.652, -0.31, 0.064, 0.66, 0.089, -0.09);
        cube(steel, signX * 1.21, 0.421, 0, 0.089, 0.06, 0.71);
      }
      for (let i = 0; i < 5; i++) cube(i % 2 ? '#df9558' : '#bd7243', 0, 0.476, i * 0.14 - 0.275, 3, 0.06, 0.128);
      for (let i = 0; i < 3; i++) cube('#cd8049', 0, 0.63 + i * 0.15, -0.26 - i * 0.017, 3, 0.125, 0.065, -0.09);
      add(glow, '#ffa857', 0, 0.425, 0.311, 2.31, 0.023, 0.026);
    }
  }
  for (const [geo, items] of queues) {
    const batch = new T.InstancedMesh(geo, geo === glow ? lights : geo === frond ? canopy : surfaces, items.length);
    items.forEach((entry, i) => {
      batch.setMatrixAt(i, entry.mat);
      batch.setColorAt(i, entry.color);
    });
    area.add(batch);
  }
  scene.add(area);
  return area;
}
