import * as T from 'three';
import { basic, paint, std } from './materials';
import type { GardenKit } from './garden-kit';
import { pavilion, westWalls } from './garden-plan';

const pi = Math.PI;
const sides = [-1, 1];

export function gardenBuildings(kit: GardenKit) {
  const {
    cube,
    quad,
    pool,
    put,
    pole,
    rod,
    board,
    lattice,
    canopy,
    lamp,
    red,
    rim,
    ash,
    stone,
    pale,
    brick,
    wood,
    gold,
    teal,
    dark,
    glow,
    rail,
    rib,
    tile,
  } = kit;
  // Model the walkable nine-tread approach and landing from exactly the
  // same footprint as the solid slab, including the threshold on top.
  const ink = std('#283335');
  const plaster = std('#e7dfc8');
  for (let i = 0; i < 9; i++) {
    const h = 0.15 * (i + 1);
    const z = -118.4 - i * 0.4;
    cube(i % 2 ? ash : stone, 185, h / 2, z, 6.4, h, 0.4);
    cube(pale, 185, h - 0.02, z + 0.188, 6.4, 0.042, 0.039);
    for (const sign of sides) cube(pale, 185 + sign * 3.06, h + 0.073, z, 0.32, 0.145, 0.41);
  }
  cube(brick, 185, 0.645, -127.6, 14.6, 1.29, 11.6);
  cube(stone, 185, 1.316, -127.6, 14.76, 0.068, 11.6);
  for (let j = 0; j < 7; j++) cube(ash, 185, 1.351, -122 - j * 1.58, 14.76, 0.004, 0.043);
  for (const sign of sides) {
    const x = 185 + sign * 4.89;
    cube(brick, x, 2.91, -122.22, 4.82, 3.21, 0.72);
    cube(wood, x, 4.51, -122.22, 4.82, 0.6, 0.72);
    cube(plaster, 185 + sign * 7.11, 2.7, -127.7, 0.38, 4.08, 11.83);
    cube(brick, 185 + sign * 7.11, 4.68, -127.7, 0.63, 0.31, 11.91);
    cube(plaster, 185 + sign * 7.11, 2.84, -122.29, 0.48, 4.61, 1.02);
    for (const j of sides) {
      const a = 185 + sign * 5.25 + j * 0.83;
      cube(plaster, a, 3.21, -121.79, 1.63, 2.01, 0.14);
      lattice(a, 3.21, -121.69, 1.53, 1.84);
      lattice(a, 3.21, -122.69, 1.53, 1.84, pi);
      cube(ash, a, 3.21, -121.52, 0.53, 0.58, 0.06);
      cube(red, a, 3.21, -121.48, 0.38, 0.39, 0.04, 0.18);
    }
    for (let j = 0; j < 3; j++) cube(ash, x, 1.52 + j * 0.22, -121.84, 4.73, 0.023, 0.13);
    const u = 185 + sign * 2.78;
    cube(wood, u, 3.02, -122.18, 0.74, 3.44, 0.99);
    cube(red, u, 3.02, -121.65, 0.15, 3.52, 0.073);
    cube(plaster, u + sign * 0.58, 3.12, -122.22, 0.31, 3.68, 1.14);
    cube(ink, u + sign * 0.58, 3.07, -121.618, 0.285, 2.88, 0.107);
    for (let j = 0; j < 5; j++) cube(gold, u + sign * 0.58, 2 + j * 0.51, -121.55, 0.13, 0.13, 0.026, 0.13);
    canopy(x, 5.22, -122.19, 5.37, 2.18, 0.6);
    lamp(185 + sign * 5.26, 4.19, -121.02, 0.95);
    for (let j = 0; j < 3; j++) {
      const z = -124.73 - 3.17 * j;
      lattice(185 + sign * 6.82, 3.09, z, 2.36, 2.01, (-sign * pi) / 2);
      cube(ash, 185 + sign * 6.74, 1.72, z, 0.44, 0.22, 2.91);
    }
    for (const v of [-130.6, -127.92, -124.5]) {
      pole(wood, x, 1.35, v, 3.22, 0.168);
      pole(pale, x, 1.35, v, 0.31, 0.25);
    }
    canopy(185 + sign * 5.96, 4.84, -127.6, 11.3, 3.36, 0.83, tile, pi / 2);
  }
  cube(ink, 185, 5.13, -122.29, 5.4, 0.81, 0.98);
  cube(wood, 185, 4.71, -122.15, 5.58, 0.25, 1.12);
  for (let i = 0; i < 3; i++) cube(wood, 185, 4.19 + i * 0.173, -122.12, 4.9, 0.045, 0.11);
  for (let j = -8; j <= 8; j++) cube(wood, 185 + j * 0.281, 4.36, -122.12, 0.048, 0.39, 0.106);
  canopy(185, 5.93, -122.21, 6.92, 2.95, 0.82);
  board('柳侯祠', 185, 5.06, -121.47, 3.95, 1.01);
  board('柳侯祠', 185, 5.06, -123, 3.95, 1.01, pi);
  cube(wood, 185, 3.59, -136.7, 14.6, 7.18, 6.6);
  for (let i = -3; i <= 3; i++) {
    const x = 185 + i * 1.76;
    cube(red, x, 3.41, -133.32, 1.69, 3.87, 0.22);
    lattice(x, 3.91, -133.11, 1.36, 2.24);
    cube(rail, x, 2.08, -133.18, 1.31, 0.81, 0.14);
    cube(pale, x, 2.24, -133.098, 0.74, 0.2, 0.056);
    if (i % 2 === 0) lamp(x, 4.9, -132.65, 0.83);
  }
  cube(ash, 185, 1.05, -136.7, 14.78, 1.65, 6.79);
  canopy(185, 6.72, -136.7, 16.42, 9.14, 2.28);
  for (let i = -2; i <= 2; i++) lattice(185 + i * 2.51, 4.1, -140.06, 2.08, 2.97, pi);
  board('罗池庙', 185, 5.82, -133.09, 3.35, 0.82);
  for (const i of sides) {
    for (let j = 0; j < 2; j++) lattice(185 + i * 7.39, 3.32, -135.1 - j * 3.1, 2.33, 2.85, (i * pi) / 2);
  }
  pool(185, 1.381, -129, 9, 11, '#fdb651');
  // Hexagonal waterside pavilion. The pitched clay roof is tessellated
  // by sector. Each ridge terminates in a high finial above its column.
  const { x, z, r } = pavilion;
  const pos = (a: number, d: number, h: number): [number, number, number] => [
    x + d * Math.cos(a),
    h,
    z + d * Math.sin(a),
  ];
  for (let i = 0; i < 6; i++) {
    const a = (i * pi) / 3;
    const b = a + pi / 3;
    const [u, , v] = pos(a, r, 0);
    pole(stone, u, 0, v, 0.26, 0.28, 0.22);
    pole(red, u, 0.26, v, 3.74, 0.159);
    for (const h of [0.36, 3.18, 3.41]) pole(gold, u, h, v, 0.062, 0.175);
    for (const h of [3.6, 3.84]) rod(h === 3.6 ? teal : wood, pos(a, r, h), pos(b, r, h), 0.14);
    for (const q of [a, b]) {
      rod(wood, pos(q, r, 3.06), pos((q * 3 + (q === b ? a : b)) / 4, r * 0.91, 3.63), 0.099);
    }
    if (i % 2 === 1) lamp(u, 3.01, v, 0.61);
    // Arc up from a curved eave to the cap in three segments.
    const section = (f: number, t: number): [number, number, number] => {
      const aa = pos(a, 4.32, 0);
      const bb = pos(b, 4.32, 0);
      const d = 1 - t;
      return [
        x * t + (aa[0] * (1 - f) + bb[0] * f) * d,
        4 + 0.54 * (2 * f - 1) ** 4 * d + 0.91 * t + 1.41 * t * t,
        z * t + (aa[2] * (1 - f) + bb[2] * f) * d,
      ];
    };
    const vtx: number[] = [];
    for (let j = 0; j < 10; j++) {
      const s = j / 10;
      const e = (j + 1) / 10;
      for (let k = 0; k < 4; k++) {
        const p = k / 4;
        const t = (k + 1) / 4;
        const aa = section(s, p);
        const bb = section(s, t);
        const cc = section(e, t);
        const dd = section(e, p);
        vtx.push(...aa, ...bb, ...cc, ...aa, ...cc, ...dd);
        rod(j === 0 ? rib : teal, aa, bb, j === 0 ? 0.108 : 0.042);
      }
      rod(rib, section(s, 0), section(e, 0), 0.11);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(vtx, 3));
    g.setAttribute('uv', new T.BufferAttribute(new Float32Array((vtx.length * 2) / 3), 2));
    g.computeVertexNormals();
    put(g, teal);
    rod(rib, section(0, 0), pos(a, 4.74, 4.99), 0.15, 0.052);
  }
  pole(wood, x, 3.89, z, 0.19, 3.95, 3.97);
  pole(teal, x, 6.14, z, 0.55, 0.33, 0.14);
  pole(gold, x, 6.66, z, 0.39, 0.16, 0.026);
  board('柑香亭', 217.51, 3.39, -129.55, 1.86, 0.57, -pi / 3);
  pool(x, 0.03, z, 8, 8, '#ffa542');
  const rock = new T.IcosahedronGeometry(1, 1).scale(0.53, 1.32, 0.45).translate(194.68, 0.79, -123.92);
  put(rock, ash);
  board('罗池', 194.56, 1.09, -123.49, 0.51, 0.98, 0, '#716b5e', '#ffda87');

  // Look through the arch to the south without giving the player a way
  // around Wuyi. The outer gate opens onto the street beyond the rail.
  const saffron = std('#e3a443');
  const arch = (u: number, radius: number, h: number, d: number) => {
    const s = new T.Shape();
    s.moveTo(-radius - 0.94, 0);
    s.lineTo(-radius, 0);
    s.lineTo(-radius, h);
    s.absarc(0, h, radius, pi, 0, true);
    s.lineTo(radius, 0);
    s.lineTo(radius + 0.94, 0);
    s.lineTo(radius + 0.94, h + radius + 0.96);
    s.lineTo(-radius - 0.94, h + radius + 0.96);
    s.closePath();
    put(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(u, 0, -97.42 - d / 2), saffron);
    for (const sign of sides) cube(pale, u + sign * (radius + 0.09), h / 2, -97.45 - d / 2, 0.18, h + 0.08, 0.11);
    for (let j = 0; j < 22; j++) {
      const pt = (i: number): [number, number, number] => [
        u + (radius + 0.085) * Math.cos((pi * i) / 22),
        h + (radius + 0.085) * Math.sin((pi * i) / 22),
        -97.48 - d / 2,
      ];
      rod(pale, pt(j), pt(j + 1), 0.102);
    }
    for (const k of sides) {
      pole(ink, u + k * (radius + 0.63), 0, -97.6 - d / 2, h + radius + 0.8, 0.159);
      pole(pale, u + k * (radius + 0.63), 0, -97.6 - d / 2, 0.43, 0.26);
    }
  };
  arch(206, 2.2, 3.11, 2.06);
  canopy(206, 7.23, -97.42, 9.34, 4.93, 1.18, teal);
  cube(saffron, 206, 7.47, -97.42, 5.67, 2.59, 2.14);
  for (let j = -3; j <= 3; j++) cube(ink, 206 + j * 0.71, 7.71, -98.53, 0.34, 0.76, 0.124);
  canopy(206, 8.99, -97.42, 7.57, 4.53, 1.41, tile);
  board('柳侯公园', 206, 6.11, -98.57, 4.2, 0.93, pi);
  for (const k of sides) {
    const u = 206 + k * 5.31;
    arch(u, 1.3, 1.92, 1.53);
    canopy(u, 4.57, -97.42, 5.67, 3.6, 1.04, teal);
    cube(saffron, u, 4.72, -97.42, 3.26, 2.39, 1.7);
    canopy(u, 6.27, -97.42, 5.06, 3.27, 0.95);
    cube(saffron, 206 + k * 11.76, 1.36, -97.42, 8.73, 2.72, 0.75);
    for (const j of [9.18, 13.24]) lattice(206 + k * j, 1.53, -97.931, 3.07, 1.29, pi);
    cube(brick, 206 + k * 11.76, 2.87, -97.42, 8.73, 0.37, 1.24);
    lamp(206 + k * 2.11, 4.85, -99.17, 0.98);
    lamp(u, 4.74, -98.41, 0.68);
  }
  for (const y of [0.43, 0.81]) cube(dark, 206, y, -97.6, 16.1, 0.11, 0.126);
  for (let j = -10; j <= 10; j++) cube(rail, 206 + j * 0.73, 0.5, -97.6, 0.09, 0.96, 0.13);
  pool(206, 0.031, -102.31, 15, 12, '#ffc47a');

  const sign = basic(
    '#fff',
    paint(992, 184, (c, w, h) => {
      c.fillStyle = '#cdbd9d';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#453727';
      c.font = 'bold 135px KaiTi,SimSun,serif';
      c.textBaseline = 'middle';
      c.textAlign = 'center';
      c.fillText('柳 侯 公 园', w / 2, 94, w * 0.88);
      c.fillStyle = '#8f3223';
      c.fillRect(w - 110, 89, 51, 47);
      c.font = 'bold 19px SimSun,serif';
      c.fillStyle = '#ffe8a9';
      c.fillText('柳州', w - 85, 114);
    }),
  );
  // Modest stone markers at the west paths. The three-bay yellow gate
  // belongs on the Wenhui (south) side only.
  for (const [a, b] of westWalls) {
    if (a === -213) continue;
    cube(brick, 128.39, 0.47, (a + b) / 2, 0.68, 0.96, b - a);
    for (const h of [1, 2.15]) cube(ink, 128.39, h, (a + b) / 2, 0.24, 0.13, b - a);
    const n = Math.ceil((b - a) / 3.5);
    for (let j = 0; j <= n; j++) {
      const v = a + ((b - a) * j) / n;
      cube(stone, 128.37, 1.24, v, 0.69, 2.48, 0.53);
      cube(tile, 128.37, 2.51, v, 0.78, 0.15, 0.62);
      cube(rim, 128.37, 2.27, v, 0.711, 0.056, 0.55);
      if (j < n) for (let t = 1; t < 10; t++) cube(ink, 128.37, 1.58, v + (((b - a) / n) * t) / 10, 0.081, 1.1, 0.078);
    }
  }
  cube(stone, 128.45, 0.82, -210.18, 1.3, 1.64, 6.25);
  quad(sign, 127.78, 1.04, -210.18, 5.95, 1.22, -pi / 2);
  cube(ash, 128.44, 1.71, -210.18, 1.35, 0.11, 6.3);
  cube(rim, 127.72, 1.72, -210.18, 0.08, 0.052, 5.96);
  pool(125.78, 0.038, -210.2, 5.6, 10, '#ffb567');
  for (const [zz, t] of [
    [-218, '柳侯公园'],
    [-166.5, '柳侯祠'],
  ] as const) {
    for (const side of sides) {
      const a = zz + side * 4.06;
      cube(brick, 128.6, 1.49, a, 0.89, 2.97, 0.99);
      cube(stone, 128.6, 3.05, a, 1.2, 0.21, 1.22);
      cube(glow, 128.6, 2.71, a, 0.92, 0.26, 1.02);
      if (side === 1) board(t, 128.09, 1.53, a, 0.65, 1.84, -pi / 2);
    }
    pool(129.97, 0.036, zz, 8, 10, '#ffd88c');
  }
  // The museum looks across to the hospital campus. The park wraps
  // around it, and the eastern way through the forecourt stays open.
  // Horizontal bands and a glazed stairwell distinguish the medical
  // campus from the residential blocks along the outer wall.
  const clinic = basic(
    '#ecede6',
    paint(768, 192, (c, w, h) => {
      c.fillStyle = '#a7aaa0';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#556560';
      c.fillRect(0, 0, w, 9);
      c.fillStyle = '#839289';
      for (let j = 0; j < 8; j++) c.fillRect(j * 96, 0, 1, h);
      for (let i = 0; i < 5; i++) {
        const u = i * 154 + 11;
        c.fillStyle = '#404e55';
        c.fillRect(u, 25, 132, 107);
        c.fillStyle = '#d9d5be';
        c.fillRect(u + 2, 27, 128, 103);
        for (let a = 0; a < 3; a++) {
          const t = u + 6 + 41 * a;
          const g = c.createLinearGradient(0, 21, 0, 129);
          g.addColorStop(0, i === 2 ? '#c19661' : '#29404c');
          g.addColorStop(0.27, i === 2 ? '#fae6b0' : '#456278');
          g.addColorStop(1, i === 2 ? '#c7a468' : '#21333c');
          c.fillStyle = g;
          c.fillRect(t, 31, 38, 22);
          c.fillRect(t, 57, 38, 70);
          c.fillStyle = '#d7ecdf33';
          if ((a + i) % 2 === 0) for (let n = 0; n < 9; n++) c.fillRect(t, 58 + n * 6, 38, 2);
        }
        c.fillStyle = '#555e57';
        c.fillRect(u - 3, 131, 138, 7);
        c.fillStyle = '#d0cfc6';
        c.fillRect(u - 4, 130, 140, 3);
      }
      c.fillStyle = '#326763';
      c.fillRect(0, 169, w, 14);
      c.fillStyle = '#c6b378';
      c.fillRect(0, 184, w, 2);
    }),
  );
  if (clinic.map) {
    clinic.map.wrapS = T.RepeatWrapping;
    clinic.map.wrapT = T.RepeatWrapping;
  }
  const hospital = (xx: number, zz: number, w: number, d: number, h: number) => {
    cube(plaster, xx, h / 2, zz, w, h, d);
    const floors = Math.round(h / 3.58);
    for (const j of sides) {
      quad(clinic, xx, h / 2, zz + j * (d / 2 + 0.04), w - 0.22, h - 0.13, j < 0 ? pi : 0, w / 13, floors);
      quad(clinic, xx + j * (w / 2 + 0.04), h / 2, zz, d - 0.22, h - 0.14, (j * pi) / 2, d / 13, floors);
      for (const v of sides) cube(stone, xx + (j * w) / 2, h / 2, zz + (v * d) / 2, 0.42, h, 0.42);
    }
    for (let i = 0; i <= floors; i++) cube(stone, xx, (i * h) / floors, zz, w + 0.52, 0.24, d + 0.52);
    cube(teal, xx, h + 0.22, zz, w + 0.98, 0.31, d + 0.98);
    cube(plaster, xx, h + 0.97, zz, w * 0.69, 1.35, d * 0.55);
  };
  hospital(144, -192, 24, 28, 18);
  hospital(159, -185, 6, 14, 10);
  const glass = std('#31515f');
  cube(glass, 131.83, 9, -192, 0.52, 17.94, 9.63);
  for (const v of sides) cube(plaster, 131.4, 9, -192 + v * 4.95, 1.21, 18.77, 0.84);
  cube(teal, 130.68, 3.48, -192, 3.3, 0.64, 12);
  cube(glow, 130.67, 3.13, -192, 3.26, 0.088, 11.5);
  board('柳州市中医医院', 129, 3.58, -192, 11.86, 1.14, -pi / 2, '#155954', '#eff4dc');
  board('柳侯院区', 131.39, 11.4, -192, 2.47, 9.77, -pi / 2, '#f5ead4', '#274f51');
  for (let i = -3; i <= 3; i++) cube(pale, 131.46, 1.55, -192 + i * 1.13, 0.13, 3.1, 0.09);
  pool(129.4, 0.04, -192, 6.25, 17, '#ffe0aa');
  cube(rib, 145.6, 0.88, -157.3, 35.16, 1.76, 0.54);
  cube(rib, 163.4, 0.88, -132.5, 0.7, 1.76, 49);
  cube(stone, 145.6, 1.8, -157.3, 35.19, 0.16, 0.66);
  cube(stone, 163.4, 1.8, -132.5, 0.8, 0.16, 49);
}
