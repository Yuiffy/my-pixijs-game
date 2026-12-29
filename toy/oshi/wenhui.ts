import { terraceFlowers } from './terrace-flowers';
import * as T from 'three';
import type { mall } from './mall';
import { basic, std, sign as lettering, texture } from './materials';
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
    const xFoot = 232 + side * 4.5;
    const bed = shore(74, xFoot);
    cube(gold, xFoot, 3.15, 74, 2.99, 0.07, 2.45);
    // Both abutments meet the sloping riverwalk. Sink the plinth past
    // the downhill side of the crossfall, keeping its top level.
    cube(iron, xFoot, bed - 0.12, 74, 1.573, 1.648, 1.956);
    cube(gold, xFoot, bed + 0.706, 74, 1.583, 0.054, 1.97);
    for (const sign of [-1, 1]) {
      const u = xFoot + sign * 0.73;
      cube(iron, u, (3.11 + bed) / 2, 74, 0.091, 3.11 - bed, 0.639);
      cube(pearl, u + sign * 0.053, (3.196 + bed) / 2, 74, 0.027, 2.376 - bed, 0.11);
    }
  }
  // Longitudinal girders and warm cross-beams over the lower paths.
  for (const x of [226.63, 230.48, 233.52, 237.37]) {
    cube(iron, x, 3.819, 76.314, 0.407, 0.417, 30.67);
    cube(concrete, x, 3.63, 76.314, 0.634, 0.104, 30.68);
  }
  for (let z = 63; z < 92; z += 5.5) {
    cube(iron, 232, 3.763, z, 11.62, 0.296, 0.322);
    for (const x of [228.54, 235.46]) cube(pearl, x, 3.612, z, 2.221, 0.053, 0.113);
    cube(gold, 232, 3.612, z, 1.452, 0.045, 0.117);
  }
  // A low overlook at the limit of the playable approach. The deck and
  // guard rails continue in perspective, with a clear line to the red ribs.
  const lilac = terraceFlowers(put);
  const base = std('#515257');
  const stone = std('#a4967d');
  const trim = basic('#f6c475');
  const soil = std('#2c4238');
  const glass = new T.MeshBasicMaterial({
    color: '#71e4ef', transparent: true, opacity: 0.092, depthWrite: false, side: T.DoubleSide,
  });
  cube(base, 232, 4.642, 90.505, 11.702, 0.284, 0.875);
  cube(stone, 232, 4.82, 90.505, 11.746, 0.077, 0.903);
  cube(trim, 232, 4.751, 90.056, 11.682, 0.052, 0.037);
  for (const side of [-1, 1]) {
    const x = 232 + side * 4.146;
    cube(base, x, 5.012, 90.492, 3.394, 0.382, 0.92);
    cube(stone, x, 5.246, 90.492, 3.467, 0.109, 0.979);
    cube(soil, x, 5.294, 90.49, 3.36, 0.052, 0.871);
    for (let i = 0; i < 11; i++) {
      const u = x + (i - 5) * 0.291;
      lilac(u, 5.271, 90.413, 0.523 + 0.057 * Math.sin(i), i % 2);
      lilac(u, 5.298, 90.012, 0.356, 2, true);
    }
  }
  for (let i = 0; i <= 8; i++) {
    const x = 232 + (i - 4) * 1.447;
    cube(iron, x, 5.487, 90.901, 0.069, 1.301, 0.094);
    cube(iron, x, 4.916, 90.869, 0.143, 0.137, 0.189);
    if (i < 8) quad(glass, x + 0.7235, 5.477, 90.903, 1.37, 1.207, pi);
  }
  cube(red, 232, 6.157, 90.901, 11.692, 0.084, 0.093);
  cube(trim, 232, 6.122, 90.849, 11.679, 0.023, 0.025);
  const name = basic('#fff', lettering('文 惠 桥', '#ffe9c6', '#872d27', 512, 128));
  cube(iron, 232, 5.212, 90.414, 2.814, 0.737, 0.649);
  cube(stone, 232, 5.607, 90.392, 2.914, 0.08, 0.716);
  quad(name, 232, 5.22, 90.06, 2.67, 0.647, pi);
  for (const x of [230.175, 233.825]) {
    cube(iron, x, 4.997, 90.475, 0.18, 0.425, 0.192);
    cube(pearl, x, 5.195, 90.475, 0.219, 0.149, 0.218);
    pool(x, 4.521, 89.852, 3.179, 3.386, '#ffbf75');
  }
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
  // The north-west corner of the first footing would cut across
  // the oblique bank. Clip that end of the foundation to the water
  // side of the guardrail, including the wider cap and lighting trim.
  function footing(m: T.Material, x: number, y: number, z: number, w: number, h: number, d: number) {
    const g = new T.BoxGeometry(w, h, d).translate(x, y, z);
    if (z === 98) {
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        p.setZ(i, Math.max(p.getZ(i), bankZ(p.getX(i), 153.42)));
      }
      g.computeVertexNormals();
    }
    put(g, m);
  }
  for (const z of [98, 144, 206, 252, 277]) {
    for (const side of [-1, 1]) {
      const x = xAt(z) + side * 3.18;
      footing(concrete, x, -5.58, z, 6.05, 4.9, 4.42);
      footing(iron, x, -3.52, z, 6.38, 0.65, 4.63);
      footing(gold, x, -3.17, z, 6.34, 0.075, 4.67);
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
    // Continue the lane markings beyond the public lookout.
    beam(site(3.05 * s, 4.129, 91), site(3.05 * s, 4.129, 94), 5.966, 0.532, road);
    beam(site(5.317 * s, 4.444, 92), site(5.317 * s, 4.444, 279), 0.084, 0.024, pearl);
    for (let z = 93; z <= 253; z += 7) {
      beam(site(2.878 * s, 4.444, z), site(2.878 * s, 4.444, z + 2.673), 0.091, 0.026, concrete);
    }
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

export function eastBank(
  { pavement, slate }: { pavement: T.Material; slate: T.Material },
  ...[cube, , pool, put]: Parameters<typeof mall>
) {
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
      // Match the quay at the 150 m seam, then let each course follow
      // the diagonal river. Use a level tread even on steep flights.
      const run = (xx - 150) * Math.hypot(1, bankSkew);
      uv.setXY(i, run / 5, ((b - a) * (1 - v)) / 5);
    }
    g.computeVertexNormals();
    put(g, m);
  }
  for (let i = 1; i < terraces.length; i++) {
    const a = terraces[i - 1];
    const b = terraces[i];
    const h = shore(a);
    const k = shore(b);
    strip(h === k ? pavement : slate, a, b, h, k);
    if (h === k) {
      for (const r of [a + 0.25, b - 0.25]) {
        strip(bronze, r - 0.065, r + 0.065, h + 0.018, h + 0.018);
        strip(cream, r + 0.085, r + 0.175, h + 0.017, h + 0.017);
      }
      continue;
    }
    for (const x of [157, 187, 207]) for (let j = 0; j < Math.round((b - a) / 0.4); j++) {
        const v = a + j * 0.4;
        const y = shore(v) + 0.006;
        strip(pavement, v, v + 0.4, y, y, x, 7);
        strip(cream, v + 0.29, v + 0.39, y + 0.009, y + 0.009, x, 7);
        if (j % 3 === 0) for (const u of [0.322, 6.098]) {
          strip(amber, v + 0.402, v + 0.403, y - 0.041, y - 0.095, x + u, 0.58);
        }
        strip(bronze, v + 0.4, v + 0.401, y, y - 0.17, x, 7);
        for (const side of [0.05, 6.88]) strip(j % 3 ? bronze : amber, v, v + 0.4, y + 0.01, y + 0.01, x + side, 0.085);
      }
  }
  function line(x: number, u: number, r: number, y: number, width: number, h: number, m: T.Material) {
    const mid = (x + u) / 2;
    cube(m, mid, y, bankZ(mid, r), Math.hypot(u - x, bankSkew * (u - x)), h, width, Math.atan(bankSkew));
  }
  // Slope each rail between the actual landings instead of a stack of
  // one-metre boxes. Keep this view through the last bend unobstructed.
  const xEnd = eastLimit + 0.034;
  const stops = [106, 113, 118, 122, ...terraces];
  for (let j = 1; j < stops.length; j++) {
    const a = stops[j - 1];
    const b = stops[j];
    const slope = shore(b) - shore(a);
    const run = Math.hypot(slope, b - a);
    const mid = (shore(a) + shore(b)) / 2;
    const z = bankZ(eastLimit, (a + b) / 2);
    const rail = (m: T.Material, y: number, w: number, h: number) => put(new T.BoxGeometry(w, h, run + 0.031).rotateX(-Math.atan2(slope, b - a)).translate(xEnd, mid + y, z), m);
    rail(bronze, 0.183, 0.206, 0.641);
    rail(cream, 0.482, 0.276, 0.085);
    rail(bronze, 0.906, 0.109, 0.086);
    rail(amber, 0.849, 0.068, 0.033);
    const n = Math.ceil(run / 1.29);
    for (let k = 0; k < n; k++) {
      const at = a + ((b - a) * k) / n;
      const center = bankZ(eastLimit, at);
      if (!k) {
        cube(cream, xEnd, shore(at) + 0.484, center, 0.301, 1.038, 0.336);
        cube(amber, xEnd, shore(at) + 1.058, center, 0.237, 0.146, 0.248);
        cube(bronze, xEnd, shore(at) + 1.147, center, 0.314, 0.046, 0.297);
      } else cube(bronze, xEnd, shore(at) + 0.688, center, 0.092, 0.434, 0.086);
    }
  }
  // Interrupted flower strips on the sloping margins of the stairs.
  // Roots follow the same shear as the paving, never the central walking line.
  const blooms = terraceFlowers(put);
  const leaves = std('#3e563e');
  for (const x of [157, 187, 207]) for (const dx of [-0.85, 7.85]) {
    const edge = x + dx;
    for (const [a, b] of [[123, 129], [134, 140], [144, 148]]) {
      const top = a + 0.19;
      const bottom = b - 0.19;
      strip(leaves, top, bottom, shore(top) + 0.027, shore(bottom) + 0.027, edge - 0.47, 0.94);
      for (const sign of [-1, 1]) strip(cream, top, bottom, shore(top) + 0.043, shore(bottom) + 0.043, edge + sign * 0.485, 0.079);
      for (let j = 0; j < b - a - 0.5; j += 0.417) {
        const xAt = edge + Math.sin(j * 7.19) * 0.093;
        const r = top + 0.182 + j;
        blooms(xAt, shore(r) + 0.025, bankZ(xAt, r), 0.521, j % 2 < 0.8 ? 2 : x < 180 ? 1 : 0);
      }
    }
  }
  for (const h of [0.25, 0.89]) line(150, eastBackdrop, 152.7, -6 + h, 0.106, 0.11, bronze);
  line(150, eastBackdrop, 152.77, -6.58, 0.32, 1.18, cream);
  line(150, eastBackdrop, 152.7, -5.05, 0.115, 0.025, mint);
  for (let x = 150; x <= eastBackdrop; x += 2) cube(bronze, x, -5.52, bankZ(x, 152.7), 0.092, 0.98, 0.092);
  for (const x of [153, 170, 185, 200, 216, 223, 245, 259, 276, 293]) {
    const z = bankZ(x, 152.68);
    cube(bronze, x, -3.86, z, 0.13, 4.3, 0.13);
    cube(amber, x, -1.96, z, 0.33, 0.8, 0.33);
    cube(bronze, x, -1.48, z, 0.43, 0.13, 0.43);
    pool(x, -5.97, z - 0.82, 6.3, 5.8, '#ffc977');
  }
}
