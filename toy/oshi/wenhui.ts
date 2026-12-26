import * as T from 'three';
import type { mall } from './mall';
import { basic, std, sign, texture } from './materials';
import { bankZ, eastBackdrop, eastLimit, wenhui } from './east-plan';
import { bridgeFinish } from './bridge-finish';
import { shore, terraces } from './river-ground';
import { bankSkew, bridgeStart, bridgeEnd } from './relief';

// The two parallel carriageways turn slightly east as they leave the bank.
// The three red arch spans and their shadows are repeated in shoreline.ts.
export const spans = [
  [98, 144, 9.2],
  [144, 206, 12.4],
  [206, 252, 9.2],
];
export const bridgeSkew = 0.23;
const pi = Math.PI;
export function wenhuiBridge(...[cube, quad, pool, put]: Parameters<typeof mall>) {
  const red = bridgeFinish(std('#cd2d22'));
  const vermilion = bridgeFinish(basic('#ff542d'));
  const cable = bridgeFinish(std('#bf8276'));
  const pearl = bridgeFinish(basic('#ffe0af'));
  const concrete = bridgeFinish(std('#8c8d8b'));
  const iron = bridgeFinish(std('#344451'));
  const road = bridgeFinish(std('#47505a'));
  const gold = bridgeFinish(basic('#ffb94a'));
  const xAt = (z: number) => wenhui.x + Math.max(0, z - 92) * bridgeSkew;
  const site = (u: number, h: number, z: number) => new T.Vector3(xAt(z) + u, h, z);
  const beam = (a: T.Vector3, b: T.Vector3, w: number, h: number, m: T.Material) => {
    const dir = b.clone().sub(a);
    const p = a.clone().lerp(b, 0.5);
    put(new T.BoxGeometry(w, h, dir.length() + 0.035).lookAt(dir).translate(p.x, p.y, p.z), m);
  };
  // A continuous concrete abutment over the stepped collision approximation.
  // Continue below the sloping riverside apron as it falls away to the east.
  const approach = new T.BoxGeometry(11.8, 1, 12);
  const p0 = approach.attributes.position;
  for (let i = 0; i < p0.count; i++) p0.setY(i, p0.getY(i) < 0 ? -2.4 : 0.028 + (p0.getZ(i) + 6) * 0.375);
  approach.computeVertexNormals();
  put(approach.translate(232, 0, bridgeStart + 6), concrete);
  // The upper roadway is part of the wet ground mesh in city.ts.
  // Retaining panels step down on both sides of the opening, with their
  // seams following the deck rather than the embankment.
  const facing = new T.MeshStandardMaterial({
    color: '#829297',
    map: texture('concrete_floor_02_diff_1k.jpg'),
    normalMap: texture('concrete_floor_02_nor_gl_1k.jpg', false),
    roughness: 0.79,
  });
  for (const d of [-1, 1]) {
    const x = 232 + d * 5.916;
    const panel = new T.PlaneGeometry(0.5, 0.5);
    const p = panel.attributes.position;
    const { uv } = panel.attributes;
    for (let i = 0; i < 4; i++) {
      const far = d === 1 ? uv.getX(i) === 0 : uv.getX(i) === 1;
      const a = far ? 4.5 : 0;
      const h = uv.getY(i) > 0 ? a : -0.39;
      p.setXYZ(i, x, h, far ? bridgeEnd : bridgeStart);
      uv.setXY(i, uv.getX(i) * 2.87, 1 + (h - a) * 0.26);
    }
    panel.computeVertexNormals();
    put(panel, facing);
    for (const v of [0.71, 1.47, 2.23, 2.99, 3.75]) {
      beam(site(d * 5.924, -0.012, bridgeStart + v / 0.375), site(d * 5.924, 4.5 - v, bridgeEnd), 0.029, 0.019, iron);
    }
    for (let j = 1; j <= 6; j++) {
      cube(iron, 232 + d * 5.928, j * 0.375, bridgeStart + 2 * j - 0.04, 0.026, j * 0.75, 0.029);
    }
    beam(site(d * 5.965, 0.021, bridgeStart), site(d * 5.965, 4.521, bridgeEnd), 0.16, 0.283, concrete);
    beam(site(d * 6.058, -0.11, bridgeStart), site(d * 6.058, 4.39, bridgeEnd), 0.055, 0.053, pearl);
    for (const z of [60.1, 66.25]) {
      cube(iron, 232 + d * 2.5, 3.909, z, 2.16, 0.141, 0.48);
      cube(pearl, 232 + d * 2.5, 3.816, z, 1.98, 0.064, 0.39);
      pool(232 + d * 2.5, 0.021, z, 7, 6.3, '#ffecbd');
    }
  }
  for (const dx of [-5.04, -0.11, 0.11, 5.04]) {
    const m = Math.abs(dx) > 1 ? pearl : gold;
    beam(site(dx, 0.072, bridgeStart), site(dx, 4.572, bridgeEnd), 0.092, 0.016, m);
    cube(m, 232 + dx, 4.572, 74, 0.092, 0.014, 32);
  }
  const endWall = new T.PlaneGeometry(11.89, 4.55).translate(232, 2.248, bridgeEnd + 0.024);
  for (let j = 0; j < 4; j++) endWall.attributes.uv.setX(j, endWall.attributes.uv.getX(j) * 2.76);
  put(endWall, facing);
  for (const y of [0.75, 1.5, 2.25, 3, 3.75]) cube(iron, 232, y, bridgeEnd + 0.044, 11.87, 0.02, 0.038);
  for (const x of [226.17, 232, 237.83]) cube(iron, x, 2.22, bridgeEnd + 0.043, 0.034, 4.43, 0.046);
  for (const x of [228, 236]) {
    cube(concrete, x, 2.14, bridgeEnd + 0.076, 0.69, 4.28, 0.25);
    cube(gold, x, 2.29, bridgeEnd + 0.209, 0.105, 2.41, 0.047);
  }
  for (const side of [-1, 1]) {
    const x = 232 + side * 5.7;
    for (let j = 0; j < 7; j++) {
      cube(iron, x, 0.48 + j * 0.75, bridgeStart + j * 2, 0.13, 1.1, 0.13);
    }
    beam(site(side * 5.7, 1.09, bridgeStart), site(side * 5.7, 5.59, bridgeEnd), 0.13, 0.1, concrete);
    beam(site(side * 5.7, 0.9, bridgeStart), site(side * 5.7, 5.4, bridgeEnd), 0.045, 0.055, gold);
    cube(concrete, 232 + side * 4.5, 0.13, 74, 1.44, 7.84, 1.8);
    cube(concrete, 232 + side * 4.5, 3.54, 74, 2.96, 0.91, 2.42);
    cube(gold, 232 + side * 4.5, 3.15, 74, 2.99, 0.07, 2.45);
  }
  cube(red, 232, 5.16, 90.48, 12, 1.31, 0.94);
  cube(concrete, 232, 5.84, 90.48, 12.1, 0.16, 1.05);
  const name = basic('#fff', sign('文 惠 桥', '#ffecc1', '#902d27', 512, 128));
  quad(name, 232, 5.21, 89.99, 4.36, 1.09, pi);
  for (let i = -5; i <= 5; i++) if (Math.abs(i) > 2) cube(pearl, 232 + i, 5.22, 89.99, 0.3, 0.12, 0.06);
  for (const s of [-1, 1]) {
    const x = 232 + s * 4.9;
    for (const z of [68.9, 87.7]) {
      cube(iron, x, 7.27, z, 0.13, 5.48, 0.13);
      cube(gold, x, 9.62, z, 0.35, 0.94, 0.35);
      cube(iron, x, 10.15, z, 0.44, 0.13, 0.44);
      pool(x, 4.53, z, 5, 5, '#ffbf74');
    }
  }
  // Ribs from the piers through the deck, with suspended middle spans
  // and shorter struts towards the ends. Four ribs belong to two bridges.
  for (const [start, end, crown] of spans) {
    const top = (u: number) => -3.92 + (8.42 + crown) * 4 * u * (1 - u);
    const zAt = (u: number) => start + (end - start) * u;
    for (const x of [-5.91, -0.47, 0.47, 5.91]) {
      const rail = (up: number, dx: number, r: number, material: T.Material) => {
        const path = new T.CatmullRomCurve3(
          Array.from({ length: 21 }, (_, i) => site(x + dx, top(i / 20) + up, zAt(i / 20))),
        );
        put(new T.TubeGeometry(path, 40, r, 7, false), material);
      };
      rail(0, 0, 0.3, red);
      rail(-0.67, 0, 0.22, red);
      rail(0.085, -0.23, 0.096, vermilion);
      rail(0.085, 0.23, 0.096, vermilion);
      for (let i = 1; i < 24; i++) {
        const u = i / 24;
        const z = zAt(u);
        const y = top(u);
        const height = Math.abs(y - 4.06);
        if (height > 0.2) cube(cable, xAt(z) + x, (y + 4.06) / 2, z, 0.061, height, 0.061);
        beam(site(x, y - 0.07, z), site(x, top(u + 1 / 24) - 0.64, zAt(u + 1 / 24)), 0.122, 0.1, red);
        if (i % 3 === 0) cube(pearl, xAt(z) + x, y + 0.31, z, 0.17, 0.18, 0.19);
      }
    }
    for (const s of [-1, 1]) for (const i of [8, 10, 12, 14, 16]) {
        const u = i / 24;
        beam(site(0.47 * s, top(u) - 0.3, zAt(u)), site(5.91 * s, top(u) - 0.3, zAt(u)), 0.28, 0.17, red);
      }
  }
  for (const z of [98, 144, 206, 252, 277]) {
    for (const side of [-1, 1]) {
      const x = xAt(z) + side * 3.18;
      cube(concrete, x, -5.58, z, 6.05, 4.9, 4.42);
      cube(iron, x, -3.52, z, 6.38, 0.65, 4.63);
      cube(gold, x, -3.17, z, 6.34, 0.075, 4.67);
      cube(concrete, x, 0.06, z, 1.37, 6.7, 1.95);
    }
    beam(site(-6, 3.49, z), site(6, 3.49, z), 1.8, 0.77, concrete);
  }
  for (const s of [-1, 1]) {
    for (const [dx, y, w, h, m] of [
      [3.13, 4.19, 5.8, 0.47, road],
      [3.13, 3.69, 5.53, 0.58, concrete],
      [6.04, 4.36, 0.12, 0.21, vermilion],
      [6.04, 5.36, 0.11, 0.1, pearl],
      [0.13, 4.75, 0.15, 0.77, iron],
      [6.1, 3.79, 0.1, 0.079, gold],
    ] as const) beam(site(dx * s, y, 92), site(dx * s, y, 300), w, h, m);
    for (let z = 94; z < 289; z += 3.4) {
      cube(iron, xAt(z) + s * 6.04, 4.9, z, 0.064, 0.94, 0.064);
      cube(pearl, xAt(z) + s * 6.09, 4.91, z, 0.17, 0.2, 0.22);
    }
  }
  // The south approach passes over Fuzilu before meeting Rongjun Road.
  // The abutment disappears behind the lower riverside tree line.
  const abutment = new T.BoxGeometry(11.52, 9.35, 21).translate(0, -0.98, 289.5);
  const end = abutment.attributes.position;
  for (let i = 0; i < end.count; i++) end.setX(i, end.getX(i) + xAt(end.getZ(i)));
  abutment.computeVertexNormals();
  put(abutment, iron);
  for (const side of [-1, 1]) {
    beam(site(6.01 * side, 2.98, 276), site(6.01 * side, 2.98, 300), 0.21, 0.85, concrete);
    for (let z = 258; z < 299; z += 9.4) {
      cube(iron, xAt(z) + side * 5.71, 6.37, z, 0.13, 4.08, 0.13);
      cube(pearl, xAt(z) + side * 5.48, 8.45, z, 0.71, 0.22, 0.21);
    }
  }
}

export function eastBank(...[cube, , pool, put]: Parameters<typeof mall>) {
  const tile = new T.MeshStandardMaterial({
    map: texture('concrete_floor_02_diff_1k.jpg'),
    normalMap: texture('concrete_floor_02_nor_gl_1k.jpg', false),
    color: '#9aafbf',
    roughness: 0.52,
  });
  const cream = std('#ccb9a1');
  const bronze = std('#393d47');
  const amber = basic('#ffc76a');
  const mint = basic('#9fe0e8');
  // Shear the paving ribbons and step nosings onto the very same bend used
  // by movement, sight checks and the clipped street reflector.
  function strip(m: T.Material, a: number, b: number, y: number, h: number, x = 150, w = eastBackdrop - 150) {
    const g = new T.PlaneGeometry(w, b - a).rotateX(-pi / 2);
    const { position: p, uv } = g.attributes;
    for (let i = 0; i < p.count; i++) {
      const u = uv.getX(i);
      const v = 1 - uv.getY(i);
      const xx = x + w * u;
      p.setXYZ(i, xx, y + (h - y) * v, bankZ(xx, a + (b - a) * v));
      uv.setXY(i, xx / 5, (a + (b - a) * v) / 5);
    }
    g.computeVertexNormals();
    put(g, m);
  }
  for (let i = 1; i < terraces.length; i++) {
    const a = terraces[i - 1];
    const b = terraces[i];
    const h = shore(a);
    const k = shore(b);
    strip(tile, a, b, h, k);
    if (h === k) {
      strip(bronze, a + 0.1, a + 0.23, h + 0.009, h + 0.009);
      strip(cream, a + 0.23, a + 0.31, h + 0.01, h + 0.01);
      continue;
    }
    for (const x of [157, 187, 207]) for (let j = 0; j < Math.round((b - a) / 0.4); j++) {
        const v = a + j * 0.4;
        const y = shore(v) + 0.018;
        strip(cream, v, v + 0.4, y, y, x, 7);
        strip(bronze, v + 0.4, v + 0.401, y, y - 0.17, x, 7);
        for (const side of [0.05, 6.88]) strip(j % 3 ? bronze : amber, v, v + 0.4, y + 0.01, y + 0.01, x + side, 0.085);
      }
  }
  function line(x: number, u: number, r: number, y: number, width: number, h: number, m: T.Material) {
    const mid = (x + u) / 2;
    cube(m, mid, y, bankZ(mid, r), Math.hypot(u - x, bankSkew * (u - x)), h, width, Math.atan(bankSkew));
  }
  // Close the path with a low stone return, leaving a view up the river.
  for (let i = 106; i < 153; i++) {
    const z = bankZ(eastLimit, i);
    const h = shore(i);
    cube(bronze, eastLimit + 0.03, h - 0.21, z, 0.32, 1.93, 1.023);
    cube(cream, eastLimit + 0.03, h + 0.78, z, 0.416, 0.138, 1.027);
    if (i % 4 === 0) {
      cube(cream, eastLimit + 0.03, h + 0.59, z, 0.47, 1.07, 0.47);
      cube(amber, eastLimit + 0.03, h + 1.155, z, 0.42, 0.063, 0.42);
    }
  }
  for (const h of [0.25, 0.89]) line(150, eastBackdrop, 152.7, -6 + h, 0.106, 0.11, bronze);
  line(150, eastBackdrop, 152.77, -6.58, 0.32, 1.18, cream);
  line(150, eastBackdrop, 152.7, -5.05, 0.115, 0.025, mint);
  for (let x = 150; x <= eastBackdrop; x += 2) cube(bronze, x, -5.52, bankZ(x, 152.7), 0.092, 0.98, 0.092);
  for (const x of [153, 170, 185, 200, 216, 223, 245, 259, 276, 293]) {
    const z = bankZ(x, 150.9);
    cube(bronze, x, -3.86, z, 0.13, 4.3, 0.13);
    cube(amber, x, -1.96, z, 0.33, 0.8, 0.33);
    cube(bronze, x, -1.48, z, 0.43, 0.13, 0.43);
    pool(x, -5.97, z, 6.3, 5.8, '#ffc977');
  }
}
