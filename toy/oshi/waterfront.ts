import * as T from 'three';
import { basic, sign, std, texture, paint } from './materials';
import { shore, terraces, waterline } from './river-ground';
import { gardens } from './district';
import { random } from './world';
import { liujiang } from './liujiang';
import { riverTerrace } from './river-terrace';

type M = T.Material;
type Cube = (m: M, x: number, y: number, z: number, w: number, h: number, d: number, rot?: number) => void;
type Quad = (m: M, x: number, y: number, z: number, w: number, h: number, rot?: number) => void;
type Pool = (x: number, y: number, z: number, w: number, d: number, c: string) => void;
type Put = (g: T.BufferGeometry, m: M) => void;
const pi = Math.PI;

// A separate, sloping surface starts at the end of the street reflection plane.
// All pieces merge into the same static batches as the blocks and shops.
export function waterfront(cube: Cube, quad: Quad, pool: Pool, put: Put) {
  const rnd = random(1588);
  const cream = std('#cabca8');
  const graphite = std('#202937');
  const steel = std('#77838d');
  const bark = std('#653e30');
  const jade = std('#2b5949');
  const moss = std('#3c7853');
  const crimson = std('#aa3934');
  const warm = basic('#ffc779');
  const pearl = basic('#f7ead4');
  const cyan = basic('#6ee8ff');
  const slate = new T.MeshStandardMaterial({
    map: texture('concrete_floor_02_diff_1k.jpg'),
    normalMap: texture('concrete_floor_02_nor_gl_1k.jpg', false),
    color: '#788598',
    roughness: 0.56,
  });
  const tile = paint(512, 512, (c) => {
    c.fillStyle = '#474e58';
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 16; i++) {
      for (let j = -1; j < 8; j++) {
        const x = j * 64 + (i % 2) * 32;
        const y = i * 32;
        c.fillStyle = ['#9a9994', '#8d908f', '#959798', '#a4a7a7'][Math.floor(rnd() * 4)];
        c.fillRect(x, y, 62.9, 30.8);
        c.fillStyle = '#c8c6ba';
        c.fillRect(x + 1, y, 62, 0.8);
      }
    }
    for (let i = 0; i < 4000; i++) {
      c.fillStyle = i % 2 ? '#35333026' : '#ffffff16';
      c.fillRect(rnd() * 512, rnd() * 512, 4, 1.5);
    }
  });
  tile.wrapS = T.RepeatWrapping;
  tile.wrapT = T.RepeatWrapping;
  const pavement = new T.MeshStandardMaterial({
    color: '#bbcde0', map: tile, normalMap: slate.normalMap, roughness: 0.45,
  });
  function strip(m: M, x: number, w: number, a: number, b: number, h: number, k: number) {
    const len = Math.hypot(k - h, b - a);
    const g = new T.PlaneGeometry(w, len).rotateX(-pi / 2 - Math.atan2(k - h, b - a));
    const { uv } = g.attributes;
    for (let i = 0; i < 4; i++) uv.setXY(i, (uv.getX(i) * w) / 5, (uv.getY(i) * len) / 5);
    put(g.translate(x, (h + k) / 2, (a + b) / 2), m);
  }
  for (let i = 1; i < terraces.length; i++) {
    const a = terraces[i - 1];
    const b = terraces[i];
    const h = shore(a);
    const k = shore(b);
    strip(h === k ? pavement : slate, 0, 300, a, b, h, k);
    if (h === k) {
      for (const z of [a + 0.25, b - 0.25]) {
        cube(steel, 0, h + 0.009, z, 300, 0.017, 0.13);
        cube(cream, 0, h + 0.007, z + 0.13, 300, 0.013, 0.09);
      }
      continue;
    }
    // Wide flights break up the ramps. A 0.4 m tread follows the collision
    // grade with the same 0.15 m rise as the underground entrances.
    for (const [x, w] of [[-115, 5], [-97, 6], [-54, 7], [-14, 6], [16, 7], [44, 8], [81, 7], [114, 7]]) {
      for (let j = 0; j < Math.round((b - a) / 0.4); j++) {
        const z = a + (j + 0.5) * 0.4;
        const y = shore(z) + 0.079;
        cube(cream, x, y - 0.095, z, w, 0.19, 0.401);
        cube(steel, x, y + 0.003, z + 0.15, w, 0.007, 0.05);
        if (j % 3 === 0) {
          for (const side of [-1, 1]) cube(warm, x + (w / 2 - 0.39) * side, y - 0.06, z + 0.204, 0.66, 0.05, 0.012);
        }
      }
    }
  }
  const stone = new T.MeshStandardMaterial({
    map: pavement.map, normalMap: slate.normalMap, color: '#9a9d9c', roughness: 0.74,
  });
  for (const [left, z, right] of gardens) {
    const x = (left + right) / 2;
    const w = right - left;
    const y = shore(z);
    cube(stone, x, y - 0.84, z + 3, w, 2.82, 6);
    cube(graphite, x, y - 1.94, z + 3.012, w, 0.62, 6.02);
    cube(cream, x, y - 1.63, z + 3.026, w + 0.06, 0.08, 6.02);
    cube(cream, x, y + 0.57, z + 3, w + 0.09, 0.14, 6.09);
    cube(jade, x, y + 0.65, z + 3, w - 0.52, 0.12, 5.48);
    for (const s of [-1, 1]) {
      cube(warm, x, y + 0.42, z + 3.01 * s + 3, w - 0.3, 0.065, 0.04);
      cube(cream, x + s * (w / 2 - 0.32), y - 0.51, z + 5.91, 0.27, 2.18, 0.24);
    }
    for (let i = 0; i < 2 * w; i++) {
      const u = left + 0.9 + rnd() * (w - 1.8);
      const v = z + 1 + rnd() * 4;
      put(new T.DodecahedronGeometry(0.6 + rnd() * 0.4)
        .rotateY(i).scale(1.2, 0.35, 1).translate(u, y + 0.69, v), i % 3 ? jade : moss);
    }
    if (z === 123 && w >= 8) {
      const legend = x < -88 ? '柳江大桥  →' : x < -65 ? '←  柳江大桥' : x < 0 ? '水上巴士  →' : x < 49 ? '←  水上巴士' : '滨江东路  →';
      const way = basic('#fff', sign(legend, '#ffe4a8', '#263139', 640, 150));
      quad(way, x, y - 0.72, z + 6.02, 4.6, 1.08);
      pool(x, y - 2.22, z + 7, 5.6, 3, '#ffc16f');
    }
  }
  const atlas = quayArt();
  // Return the stone embankment around the west limit. The last landing
  // uses the karst and truss panel from the adjacent bridge stairs.
  cube(graphite, -157.5, -1.24, 138.37, 15, 11.68, 31.64);
  for (let i = 0; i < 10; i++) {
    const z = 124.18 + 3.16 * i;
    cube(stone, -150, -3.44, z, 0.09, 6.75, 3.12);
    if (i < 7 && i % 2) {
      cube(steel, -149.93, -1.19, z, 0.09, 1.6, 0.34);
      cube(warm, -149.87, -1.19, z, 0.034, 1.34, 0.23);
    }
  }
  cube(cream, -149.94, -0.06, 138.37, 0.2, 0.23, 31.63);
  cube(warm, -149.91, -0.2, 138.37, 0.1, 0.05, 31.63);
  const panel = new T.PlaneGeometry(7.3, 4.87).rotateY(pi / 2).translate(-149.84, -2.97, 149.92);
  const { uv } = panel.attributes;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (0.05 + uv.getX(i) * 11.91) / 25.5, (0.14 + uv.getY(i) * 7.94) / 18);
  cube(graphite, -149.91, -2.97, 149.92, 0.11, 5.07, 7.5);
  put(panel, atlas);
  const title = basic('#ffffff', sign('柳 江 夜 色', '#f4cf86', '#0b1826', 672, 180));
  quad(title, -149.824, -4.19, 149.92, 3.19, 0.836, pi / 2);
  pool(-149, -5.973, 150.44, 2, 4.88, '#ffb264');
  const works = { cube, quad, pool, put, strip, cream, graphite, steel, bark, crimson, warm, pearl, cyan, slate };
  // Retaining walls under the upper runs. The lower runs meet the river walk.
  for (const x of [-98, 24]) {
    cube(steel, x, -2.25, 142, 12, 4.5, 3.9);
    cube(graphite, x + Math.sign(x) * 6.75, -2.44, 142, 1.5, 4.12, 3.9);
    for (const side of [-1, 1]) {
      for (const z of [140.1, 143.9]) {
        cube(steel, x + Math.sign(x) * 6.75, 0.98, z, 1.63, 0.056, 0.072);
        cube(steel, x + Math.sign(x) * 6.75 + side * 0.68, 0.47, z, 0.071, 0.94, 0.071);
      }
    }
    const m = basic('#fff', sign(x < 0 ? '柳江大桥' : '观江平台', '#ffe9b0', '#343741', 768, 192));
    for (const side of [-1, 1]) {
      quayWall(x, side, atlas, works);
      cube(cream, x, -1, 142 + 2.015 * side, 12, 0.18, 0.09);
      cube(warm, x, -1.11, 142 + 2.018 * side, 12, 0.048, 0.063);
      quad(m, x, -2.39, 142 + 1.992 * side, 5, 1.25, side > 0 ? 0 : pi);
    }
  }
  const nonslip = std('#24606a');
  const lane = std('#deab54');
  for (const x of [-16, 16]) {
    strip(nonslip, x, 4.6, 148.01, 152.99, waterline + 0.012, waterline + 0.012);
    for (let i = 0; i < 12; i++) cube(graphite, x, waterline + 0.016, 148.187 + i * 0.414, 4.47, 0.007, 0.025);
    for (const s of [-1, 1]) cube(lane, x + s * 2.11, waterline + 0.022, 150.5, 0.087, 0.009, 4.971);
    for (const s of [-1, 1]) cube(cream, x + s * 2.28, waterline + 0.018, 150.5, 0.12, 0.02, 5);
  }
  riverTerrace(works, pavement);
  liujiang(works);
  return { pavement, slate };
}
export type Works = {
  cube: Cube;
  quad: Quad;
  pool: Pool;
  put: Put;
  strip: (m: M, x: number, w: number, a: number, b: number, h: number, k: number) => void;
  cream: M;
  graphite: M;
  steel: M;
  bark: M;
  crimson: M;
  warm: M;
  pearl: M;
  cyan: M;
  slate: M;
};

// Two views of the river. Each mural occupies one half of an atlas, drawn
// in wall metres from the high end of the stairs towards the landing.
function quayArt() {
  const rnd = random(1968);
  return basic('#ffffff', paint(1536, 1088, (c, width, height) => {
    const rect = (color: string | CanvasGradient, x: number, y: number, w: number, h: number) => {
      c.fillStyle = color;
      c.fillRect(x, y, w, h);
    };
    const disc = (color: string, x: number, y: number, r: number) => {
      c.beginPath();
      c.arc(x, y, r, 0, pi * 2);
      c.fillStyle = color;
      c.fill();
    };
    function bands(y: number, h: number, ...colors: string[]) {
      const g = c.createLinearGradient(0, y, 0, y + h);
      colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
      return g;
    }
    for (const boat of [true, false]) {
      c.save();
      c.translate(0, boat ? height / 2 : height);
      c.scale(width / 25.5, -height / 18);
      c.beginPath();
      c.rect(0, 0, 25.5, 9);
      c.clip();
      const ink = '#0b1826';
      const gold = '#dfb368';
      const bronze = '#795338';
      const ivory = '#edd9b3';
      rect(boat ? bands(0, 9, ink, '#166078', '#113846', '#93aba6') : bands(0, 9, ink, '#163042', '#293746', '#522d29'), 0, 0, 25.5, 9);
      rect(bands(0, 0.61, ink, '#9d3720', '#ce5636'), 0, 0, 25.5, 0.61);
      rect(ink, 0, 0.61, 25.5, 0.13);
      if (boat) {
        // The upper flight forms the roofline of a river bus cabin.
        rect(bands(4.21, 3.6, '#77624d', ivory, '#afacab'), 0, 4.21, 12, 4.79);
        rect('#d34c28', 0, 4.36, 12, 0.18);
        for (let i = 0; i < 6; i++) {
          const x = 0.61 + 1.32 * i;
          const fill = i === 1 || i === 4 ? bands(4.9, 1, '#2d424d', '#81d0cf', '#2c7e91') : bands(4.9, 1, '#975335', '#ffcb76', '#fff0b8');
          rect(ink, x, 4.83, 1.19, 1.19);
          rect(fill, x + 0.065, 4.91, 1.06, 1);
          rect('#1c3546', x + 0.59, 4.88, 0.044, 1.08);
          rect('#163143', x, 5.67, 1.19, 0.05);
          for (let j = 0; j < 7; j++) rect('#1a222989', x + 0.08 + rnd() * 0.89, 4.91, 0.08, 0.03 + rnd() * 0.17);
        }
        for (let i = 0; i < 7; i++) rect(i % 2 ? ivory : '#354354', 0.81, 6.47 + i * 0.09, 1.83, 0.085);
        for (const [x, y] of [[1.69, 2.12], [10.31, 2.12], [16.29, 1.9]]) {
          // Contact shadow, grab line and a short pin behind each buoy.
          c.beginPath();
          c.arc(x + 0.072, y - 0.086, 0.54, 0, pi * 2);
          c.strokeStyle = '#05122199';
          c.lineWidth = 0.32;
          c.stroke();
          c.beginPath();
          for (let i = 0; i <= 48; i++) {
            const a = (i * pi) / 24;
            const r = 0.66 - 0.124 * Math.cos(4 * a);
            c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
          }
          c.closePath();
          c.strokeStyle = '#ffe4af';
          c.lineWidth = 0.029;
          c.stroke();
        }
        // Brass-rimmed portholes and a fluted vent under the lower flight.
        for (const [x, y, r] of [[14.53, 2.13, 0.61], [18.12, 1.83, 0.54], [19.68, 1.51, 0.435]]) {
          disc(ink, x, y - 0.06, r + 0.066);
          disc(gold, x, y, r);
          disc(bronze, x, y, r - 0.035);
          disc(ink, x, y, r - 0.106);
          disc('#62c4c7', x, y + 0.012, r - 0.146);
          const radius = r - 0.159;
          c.save();
          c.beginPath();
          c.arc(x, y, radius, 0, pi * 2);
          c.clip();
          rect(bands(y - radius, 2 * radius, '#073544', '#227283', '#162b43', '#68b8b9'), x - r, y - r, 2 * r, 2 * r);
          for (let i = 0; i < 27; i++) {
            const j = i * 0.019;
            rect(i % 5 ? '#b3e6fb61' : '#ffe4a0', x - 0.24 + rnd() * 0.38, y - j, 0.08 + rnd() * 0.17, 0.015);
          }
          c.translate(x, y);
          c.rotate(-0.59);
          rect('#d6fff732', -0.06, -r, 0.13, 2 * r);
          rect('#d6fff75c', 0.16, -r, 0.024, 2 * r);
          c.restore();
          for (let j = 0; j < 8; j++) disc(ivory, x + (r - 0.065) * Math.sin((j * pi) / 4), y + (r - 0.065) * Math.cos((j * pi) / 4), 0.023);
        }
        for (let i = 0; i < 10; i++) rect(i % 2 ? '#486671' : ink, 12.26, 1.51 + 0.105 * i, 0.98, 0.103);
      } else {
        // Gilded karst skyline over the red steelwork of the old crossing.
        disc('#e7a155', 2.09, 6.61, 0.76);
        for (let j = 0; j < 2; j++) {
          c.beginPath();
          c.moveTo(0, 3.88);
          for (let k = 0; k <= 88; k++) {
            const x = k * 0.15;
            const y = 4.35 + (1.45 - j * 0.62) * (1 - x / 17) * (0.76 + 0.43 * Math.sin(x * 2.25 + j) + 0.26 * Math.cos(x * 4.16 + j)) + rnd() * 0.14;
            c.lineTo(x, y);
          }
          c.lineTo(13.2, 3.88);
          c.fillStyle = j ? '#112938' : '#405460';
          c.fill();
          c.strokeStyle = j ? '#ae7947' : gold;
          c.lineWidth = 0.03;
          c.stroke();
        }
        for (let i = 0; i < 36; i++) {
          const h = 0.15 + rnd() * 0.58;
          rect('#3c2622', i / 3, 3.92, 0.32, h);
          for (let y = 4.04; y < 3.89 + h; y += 0.11) rect(rnd() > 0.6 ? gold : bronze, i / 3 + 0.054, y, 0.17, 0.041);
        }
        rect(gold, 0, 3.92, 12, 0.064);
        for (let i = 0; i < 10; i++) {
          const x = i * 2.39 + 0.61;
          const h = Math.min(3.06, (25.5 - x) * 0.34);
          rect('#163547', x, 0.78, 1.57, h - 0.78);
          for (let j = 0; j < 21; j++) rect(j % 3 ? '#295269' : '#739498', x + rnd() * 1.15, 0.84 + rnd() * (h - 0.95), 0.1 + rnd() * 0.36, 0.024);
        }
        rect(bronze, 0, 3.3, 12, 0.078);
      }
      rect(bands(2.89, 0.52, '#02060e00', '#04070c7d'), 0, 2.89, 12, 0.52);
      // Overlapping plate seams, bolt heads and subtle rain streaks.
      for (let i = 0; i < 22; i++) {
        const x = i * 1.2;
        rect('#030d163d', x, 0, 0.035, 9);
        rect('#ffffe333', x + 0.035, 0, 0.014, 9);
        for (let y = 0.22; y < 9; y += 0.43) {
          if (rnd() < 0.27) rect('#7d492e5c', x + 0.082, y - rnd() * 0.25, 0.03, 0.17);
          disc('#131a23bb', x + 0.1, y, 0.028);
          disc('#f6d8a98c', x + 0.095, y + 0.012, 0.017);
        }
      }
      for (let i = 0; i < 4400; i++) rect(i % 2 ? '#0000000d' : '#fff8de0b', rnd() * 25.5, rnd() * 9, 0.02 + rnd() * 0.05, rnd() * 0.27);
      rect(ink, 3.18, 1.23, 5.64, 1.76);
      rect(bronze, 3.24, 1.29, 5.52, 1.64);
      rect(gold, 3.29, 1.34, 5.42, 1.54);
      rect(ink, 3.33, 1.38, 5.34, 1.46);
      c.restore();
    }
  }));
}

function quayWall(x: number, side: number, atlas: M, { cube, put, cream, cyan, warm, pearl, graphite, steel, crimson }: Works) {
  const boat = x > 0;
  const dir = Math.sign(x);
  const u = (t: number) => x + dir * (t - 6);
  const z = (h: number) => 142 + (1.95 + h) * side;
  const tint = boat ? cyan : warm;
  // Each planar strip covers only the solid side of a stair or landing.
  for (const [a, b, h, k] of [[0, 12, 9, 4.5], [12, 13.5, 4.5, 4.5], [13.5, 25.5, 4.5, 0]]) {
    const points = [[a, 0], [b, 0], [b, k], [a, h]];
    const g = new T.BufferGeometry().setFromPoints(points.map(([t, v]) => new T.Vector3(u(t), v - 4.5, z(0.014))));
    g.setIndex(dir === side ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]);
    const uv = points.flatMap(([t, v]) => [t / 25.5, (boat ? 0.5 : 0) + v / 18]);
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    put(g, atlas);
  }
  for (const [t, h] of [[6, 2.25], [19.5, -2.25]]) {
    for (const [m, y, height] of [[graphite, -0.13, 0.24], [tint, -0.19, 0.048], [cream, -0.02, 0.11]] as const) {
      put(new T.BoxGeometry(12.74, height, 0.072).rotateZ(-dir * Math.atan(0.375)).translate(u(t), h + y, z(m === tint ? 0.091 : 0.048)), m);
    }
  }
  cube(steel, u(11.62), -3.82, z(0.053), 23.24, 0.13, 0.082);
  cube(tint, u(11.62), -3.77, z(0.099), 23.24, 0.034, 0.038);
  if (boat) {
    for (const [t, y] of [[1.69, -2.38], [10.31, -2.38], [16.29, -2.6]]) {
      cube(graphite, u(t), y, z(0.038), 0.16, 1.57, 0.05);
      cube(cream, u(t), y + 0.69, z(0.064), 0.63, 0.078, 0.094);
      put(new T.TorusGeometry(0.52, 0.137, 7, 26).scale(1, 1, 0.65).translate(u(t), y, z(0.102)), crimson);
      for (let i = 0; i < 4; i++) put(new T.TorusGeometry(0.52, 0.145, 7, 4, 0.44)
        .rotateZ((i * pi) / 2 - 0.22).scale(1, 1, 0.65).translate(u(t), y, z(0.102)), pearl);
    }
    cube(graphite, u(4.19), 0.24, z(0.048), 7.86, 0.086, 0.089);
    cube(warm, u(4.19), 0.17, z(0.041), 7.79, 0.056, 0.058);
    return;
  }
  // Recessed bays of the riveted western truss frame the existing plaque.
  for (const t of [0.29, 2.91, 9.09, 11.71, 13.65, 16.06, 18.47, 20.88]) {
    const h = Math.min(3.53, (25.5 - t) * 0.375) - 0.89;
    cube(crimson, u(t), h / 2 - 3.76, z(0.053), 0.27, h, 0.081);
    for (const y of [-3.6, -3.94 + h]) {
      cube(graphite, u(t), y, z(0.1), 0.415, 0.31, 0.04);
      for (const d of [-1, 1]) cube(cream, u(t + d * 0.117), y, z(0.128), 0.06, 0.064, 0.033);
    }
  }
  for (const [t, pitch] of [[1.6, -0.73], [10.4, 0.73], [14.85, -0.69], [17.27, 0.52]]) {
    put(new T.BoxGeometry(3.05, 0.19, 0.065).rotateZ(dir * pitch).translate(u(t), t > 16 ? -2.81 : -2.48, z(0.066)), crimson);
  }
  for (const t of [2.93, 9.07, 12.71]) {
    cube(graphite, u(t), -2.37, z(0.119), 0.31, 1.26, 0.08);
    cube(warm, u(t), -2.37, z(0.152), 0.185, 1.04, 0.039);
  }
}
