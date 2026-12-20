import * as T from 'three';
import { basic, std, paint } from './materials';
import { random } from './world';
import {
  bins,
  kiosks,
  promenadeStairs,
  arc,
  archZ,
  columns,
  end,
  gardens,
  landing,
  lip,
  mouth,
  rails,
  turn,
} from './promenade-plan';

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
type XZ = readonly [number, number];
const { PI: pi, sin, cos } = Math;

function entrance() {
  const letters = basic(
    '#fff',
    paint(2048, 512, (c, w, h) => {
      c.translate(w / 2, h / 2);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      c.font = '1000 236px "Microsoft YaHei", sans-serif';
      Array.from('五星商业步行街').forEach((s, i) => {
        const x = (i - 3) * 269;
        c.save();
        c.translate(x, x * x * 0.000167 - 37);
        c.rotate(Math.atan(0.000334 * x));
        c.shadowBlur = 28;
        c.shadowColor = '#fe3708';
        c.strokeStyle = '#710e06';
        c.lineWidth = 23;
        c.strokeText(s, 0, 8);
        c.shadowBlur = 0;
        c.strokeStyle = '#ff3906';
        c.lineWidth = 14;
        c.strokeText(s, 0, 0);
        c.strokeStyle = '#ff8c1b';
        c.lineWidth = 4;
        c.strokeText(s, 0, 0);
        const glow = c.createLinearGradient(0, -118, 0, 118);
        glow.addColorStop(0, '#fff7bf');
        glow.addColorStop(0.64, '#ffac36');
        glow.addColorStop(1, '#ff6716');
        c.fillStyle = glow;
        c.fillText(s, 0, 0);
        c.restore();
      });
    }),
  );
  letters.transparent = true;
  letters.depthWrite = false;
  letters.fog = false;
  return letters;
}

const panels = {
  stairs: ['↑   2F    五星环廊', '#0c393b', '#9dffe7'],
  gongyuan: ['↑    公 园 路', '#173660', '#fffbe7'],
  wuxing: ['↑    五 星 街', '#173660', '#fffbe7'],
  supply: ['柳江记忆供销社', '#12352f', '#ff6133'],
  rice: ['云   片   糕', '#7c2111', '#fbeac8'],
  osmanthus: ['小 桂 花', '#663022', '#ffe699'],
  photo: ['青   山   影   社', '#23323f', '#ffefc3'],
  pickles: ['阿 姐 酸 嘢', '#045c4d', '#efff99'],
  grill: ['百 味 烧 烤', '#6b2b18', '#ffc775'],
  club: ['夜   舞   台', '#311137', '#ff8bdb'],
  soda: ['冷 饮', '#8b1614', '#fffbdd'],
  second: ['↑    2F', '#0c393b', '#9dffe7'],
  busWest: ['← 北 口 车 站', '#173660', '#fffbe7'],
  jinyu: ['↖ 金 鱼 巷', '#173660', '#fffbe7'],
  herbal: ['百 草 药 房', '#042e32', '#92f8da'],
  citrus: ['柳 城 蜜 橘', '#396630', '#ffe891'],
  fashion: ['云  裳  衣  坊', '#292022', '#ffe3ac'],
  bbq: ['公 园 烧 烤', '#5c2114', '#ffb759'],
  sweets: ['桂  花  糖  铺', '#4d2f19', '#ffe199'],
  galleryEast: ['五星环廊  →', '#0c393b', '#9dffe7'],
  bus: ['↑  北口车站', '#173660', '#fffbe7'],
  galleryWest: ['←  五星环廊', '#0c393b', '#9dffe7'],
  plaza: ['↑  五星广场', '#173660', '#fffbe7'],
} as const;
type Panel = keyof typeof panels;
const marquees = Object.values(panels);
function marqueeAtlas() {
  return basic(
    '#fff',
    paint(768, 128 * marquees.length, (c, w) => {
      marquees.forEach(([s, bg, fg], i) => {
        c.save();
        c.translate(0, i * 128);
        c.fillStyle = bg;
        c.fillRect(0, 0, w, 128);
        c.lineWidth = 2;
        c.strokeStyle = fg;
        c.strokeRect(10, 7, w - 20, 114);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = `${s === '柳江记忆供销社' ? '900 94px "KaiTi"' : '900 82px "Microsoft YaHei"'}, sans-serif`;
        c.fillStyle = fg;
        c.shadowColor = fg;
        c.shadowBlur = 7;
        c.fillText(s, w / 2, 68, w - 58);
        c.restore();
      });
    }),
  );
}
export function promenade(cube: Cube, quad: Quad, pool: Pool, put: Put, lane: M, retail: M, balcony: M) {
  const rnd = random(4168);
  const dark = std('#142c39');
  const glass = std('#35888f');
  const cream = std('#fce9c9');
  const brass = std('#ba864d');
  const amber = basic('#ffb03c');
  const pearl = basic('#fff1c4');
  const red = basic('#ff5a31');
  const mint = basic('#7df3de');
  const pine = std('#378855');
  const stone = std('#81909a');
  function cylinder(m: M, x: number, y: number, z: number, rt: number, rb: number, h: number, n = 12) {
    put(new T.CylinderGeometry(rt, rb, h, n).translate(x, y, z), m);
  }
  function beam(m: M, a: T.Vector3, b: T.Vector3, d: number) {
    const axis = b.clone().sub(a);
    const g = new T.BoxGeometry(d, axis.length(), d);
    const p = a.clone().lerp(b, 0.5);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize()));
    put(g.translate(p.x, p.y, p.z), m);
  }
  function prism(m: M, path: XZ[], base: number, height: number) {
    const shape = new T.Shape(path.map(([x, z]) => new T.Vector2(x, -z)));
    put(
      new T.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false }).rotateX(-pi / 2).translate(0, base, 0),
      m,
    );
  }
  function chord(a: XZ, b: XZ) {
    const [x, z] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const rot = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    const X = (u: number, v = 0) => x + cos(rot) * u + sin(rot) * v;
    const Z = (u: number, v = 0) => z - sin(rot) * u + cos(rot) * v;
    return { w, rot, X, Z };
  }
  const marqueesMaterial = marqueeAtlas();
  const ad = (label: Panel, x: number, y: number, z: number, w: number, h: number, rot: number) => {
    const id = marquees.indexOf(panels[label]);
    quad(
      marqueesMaterial,
      x,
      y,
      z,
      w,
      h,
      rot,
      0.998,
      0.989 / marquees.length,
      0.001,
      (marquees.length - 1 - id + 0.006) / marquees.length,
    );
  };
  // The lettering follows a shallow steel truss, with clear space for the night patrol below.
  const crown = entrance();
  for (const dx of [-7, 7]) {
    cylinder(dark, dx, 0.47, archZ, 0.72, 0.85, 0.94);
    cylinder(cream, dx, 0.5, archZ, 0.75, 0.8, 0.65);
    cylinder(amber, dx, 0.87, archZ, 0.74, 0.74, 0.07);
    cylinder(brass, dx, 3.74, archZ, 0.22, 0.38, 5.65);
    for (let j = 0; j < 10; j++) {
      const a = (j * pi) / 5;
      cylinder(j % 2 ? dark : cream, dx + 0.32 * sin(a), 3.77, archZ + 0.32 * cos(a), 0.056, 0.056, 5.65, 6);
    }
    for (const h of [1.17, 5.47, 5.65, 6.31]) cylinder(amber, dx, h, archZ, 0.44, 0.44, 0.08);
    pool(dx, 0.024, archZ, 6, 6, '#fa8429');
  }
  const truss = (i: number, y: number, z: number) => {
    const x = ((i - 12) * 7) / 12;
    return new T.Vector3(x, 7.9 - x * x * 0.029 + y, archZ + z);
  };
  for (let i = 0; i < 24; i++) {
    for (const h of [-0.37, 0.37]) {
      beam(dark, truss(i, h, 0.08), truss(i + 1, h, 0.08), 0.086);
      beam(brass, truss(i, h, -0.31), truss(i + 1, h, -0.31), 0.075);
      beam(dark, truss(i, h, 0.08), truss(i, -h, -0.31), 0.06);
    }
    beam(dark, truss(i, -0.37, 0.08), truss(i + 1, 0.37, 0.08), 0.055);
  }
  for (const side of [-1, 1]) quad(crown, 0, 7.49, archZ + 0.54 * side, 13.71, 3.43, side > 0 ? 0 : pi);
  const star = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i * pi) / 5;
    const r = i % 2 ? 0.457 : 1;
    if (i) star.lineTo(r * sin(a), r * cos(a));
    else star.moveTo(0, 1);
  }
  for (let j = -2; j <= 2; j++) {
    const s = 0.99 - Math.abs(j) * 0.19;
    const y = 9.87 - 0.222 * j * j;
    cylinder(dark, j * 2, 8.55 - 0.16 * j * j, archZ, 0.055, 0.055, 1.94, 6);
    put(
      new T.ExtrudeGeometry(star, { depth: 0.31, bevelSegments: 1, bevelSize: 0.034, bevelThickness: 0.036 })
        .scale(s, s, 1)
        .translate(j * 2, y, archZ - 0.15),
      amber,
    );
    for (const side of [-1, 1]) put(
        new T.ShapeGeometry(star)
          .scale(s * 0.86, s * 0.86, 1)
          .rotateY(side > 0 ? 0 : pi)
          .translate(j * 2, y, archZ + 0.21 * side),
        pearl,
      );
  }
  for (const side of [-1, 1]) {
    cube(brass, side * 3.45, 6.394, archZ, 0.063, 2, 0.066);
    cube(dark, side * 2.07, 5.45, archZ, 4.13, 0.965, 0.23);
    ad(side > 0 ? 'galleryEast' : 'bus', side * 2.07, 5.45, archZ + 0.132, 3.99, 0.826, 0);
    ad(side > 0 ? 'galleryWest' : 'plaza', side * 2.07, 5.45, archZ - 0.132, 3.99, 0.826, pi);
  }
  pool(0, 0.02, archZ, 17, 8, '#ff7028');

  // Three stepped facades share one arc. The middle bay bridges a real through lane.
  const curve = (a: number, b: number, n: number, r = 42) => Array.from({ length: n + 1 }, (_, i) => arc(a + ((b - a) * i) / n, r));
  const west = curve(0, mouth, 5);
  const east = curve(turn, end, 5);
  const bridge = curve(mouth, turn, 2);
  const westFoot: XZ[] = [[7, -68], ...west, [39, -84], [7, -84]];
  const eastFoot: XZ[] = [...east, [61, -30], [61, -84], [47, -84]];
  prism(dark, westFoot, 0, 17);
  prism(dark, eastFoot, 0, 14);
  prism(glass, [...bridge, [47, -62], [39, -62]], 8, 9);
  prism(cream, westFoot, 16.94, 0.23);
  prism(cream, eastFoot, 13.94, 0.23);
  // Rear and side elevations are also visible from the northern flanking route.
  function rear(a: XZ, b: XZ, h: number, base = 0) {
    const { w, rot, X, Z } = chord(a, b);
    quad(
      balcony,
      X(0, 0.028),
      base + (h - base) / 2,
      Z(0, 0.028),
      w,
      h - base,
      rot,
      Math.ceil(w / 4) * 0.25,
      Math.ceil((h - base) / 3.6) * 0.25,
    );
    for (let y = 4 + base; y < h; y += 6.6) cube(stone, X(0, 0.08), y, Z(0, 0.08), w, 0.22, 0.42, rot);
    for (let u = 1; u < w; u += 5) cube(dark, X(u - w / 2, 0.06), base + (h - base) / 2, Z(u - w / 2, 0.06), 0.12, h - base, 0.14, rot);
  }
  rear([7, -84], [7, -68], 17);
  rear([39, -84], [7, -84], 17);
  rear([39, west[west.length - 1][1]], [39, -84], 17);
  rear([47, -84], east[0], 14);
  rear([61, -84], [47, -84], 14);
  rear([61, -30], [61, -52], 14);
  rear([47, -62], [39, -62], 17, 8);

  // Gongyuan Road's clothing shops. The window display meets the curb just
  // across from the lane to Jinyu. Keep its shallow relief inside the wall margin.
  const garments = [std('#833145'), std('#354e80'), std('#164349')];
  const curtain = basic(
    '#ffe5bd',
    paint(192, 384, (c, w, h) => {
      c.fillStyle = '#867871';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < w; i++) {
        const k = sin(i * 0.63 + sin(i * 0.36)) * 0.24;
        c.fillStyle = k > 0 ? `rgba(255,248,177,${k})` : `rgba(30,13,1,${-k})`;
        c.fillRect(i, 0, 1, h);
      }
      const light = c.createRadialGradient(w * 0.5, 24, 10, w * 0.5, 72, h);
      light.addColorStop(0, '#ffe9afec');
      light.addColorStop(0.43, '#ffcd742d');
      light.addColorStop(1, '#291b1df1');
      c.fillStyle = light;
      c.fillRect(0, 0, w, h);
    }),
  );
  {
    const z = -84;
    const x = 34.1;
    const w = 8.15;
    cube(dark, x, 1.89, z - 0.094, w, 3.78, 0.117);
    cube(glass, x, 1.68, z - 0.154, w - 0.21, 3.07, 0.03);
    cube(dark, x, 3.46, z - 0.22, w, 0.936, 0.135);
    ad('fashion', x, 3.46, z - 0.303, w - 0.19, 0.86, pi);
    for (const h of [0.21, 2.94, 3.928]) {
      cube(brass, x, h, z - 0.24, w, 0.108, 0.133);
      cube(pearl, x, h - 0.063, z - 0.282, w - 0.14, 0.03, 0.043);
    }
    for (let i = 0; i < 5; i++) {
      const p = x + (i - 2) * 1.53;
      cube(garments[(i + 1) % 3], p, 1.52, z - 0.178, 1.475, 2.65, 0.029);
      quad(curtain, p, 1.56, z - 0.203, 1.35, 2.557, pi);
      cube(cream, p, 0.347, z - 0.241, 1.22, 0.161, 0.104);
      cube(brass, p, 1.16, z - 0.239, 0.031, 1.5, 0.037);
      const shoulder = 1.963;
      const line = [
        [0.35, i % 2 ? 0.91 : 0.53],
        [0.265, 1.294],
        [0.153, 1.55],
        [0.19, 1.717],
        [0.241, shoulder],
        [0.064, 2.018],
        [0.055, 2.102],
        [0, 2.102],
      ];
      const fabric = new T.LatheGeometry(
        line.map(([r, h]) => new T.Vector2(r, h)),
        36,
      );
      const vertices = fabric.getAttribute('position');
      for (let k = 0; k < vertices.count; k++) {
        const f = Math.floor(k / line.length);
        const y = vertices.getY(k);
        const fold = cos(f * pi) * (y < 1.54 ? 0.123 : 0.019);
        vertices.setX(k, vertices.getX(k) * (1 + fold * 0.28));
        vertices.setZ(k, vertices.getZ(k) * (1 + fold));
      }
      fabric.computeVertexNormals();
      put(fabric.scale(1.325, 1, 0.207).translate(p, 0, z - 0.248), garments[i % 3]);
      cube(brass, p, 1.57, z - 0.289, 0.42, 0.045, 0.017);
      cylinder(brass, p, 2.11, z - 0.245, 0.038, 0.043, 0.093, 8);
      cylinder(cream, p, 2.175, z - 0.245, 0.046, 0.043, 0.048, 8);
      for (const dir of [-1, 1]) {
        beam(
          garments[i % 3],
          new T.Vector3(p + 0.246 * dir, 1.895, z - 0.248),
          new T.Vector3(p + 0.365 * dir, i % 2 ? 1.686 : 1.37, z - 0.248),
          0.117,
        );
        beam(brass, new T.Vector3(p + 0.074 * dir, 2.01, z - 0.294), new T.Vector3(p, 1.82, z - 0.303), 0.017);
      }
      for (let j = 0; j < 3; j++) cube(cream, p, 1.65 + j * 0.068, z - 0.302, 0.021, 0.021, 0.014);
      for (const d of [-1, 1]) cube(brass, p + 0.72 * d, 1.594, z - 0.224, 0.032, 2.722, 0.058);
      cube(pearl, p, 2.79, z - 0.248, 0.98, 0.035, 0.071);
    }
    pool(x, 0.029, z - 1, 10, 6, '#ffb871');
  }
  for (const [x, k, id] of [
    [17.8, 1, 'sweets'],
    [52.75, 7, 'bbq'],
  ] as const) {
    cube(dark, x, 1.94, -84.127, 6.16, 3.88, 0.18);
    quad(
      lane,
      x,
      1.965,
      -84.23,
      5.98,
      3.856,
      pi,
      0.326,
      0.323,
      (k % 3) / 3 + 0.003,
      (2 - Math.floor(k / 3)) / 3 + 0.005,
    );
    ad(id, x, 3.436, -84.257, 6.025, 0.93, pi);
    cube(cream, x, 3.01, -84.304, 6.2, 0.12, 0.283);
    cube(pearl, x, 2.923, -84.379, 5.96, 0.042, 0.081);
    pool(x, 0.025, -85, 9, 6, '#ffa949');
  }
  // Small enamel advert on the service panels behind the stairs.
  const poster = basic(
    '#fff',
    paint(384, 512, (c, w, h) => {
      c.fillStyle = '#0c3642';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#e3b67b';
      c.lineWidth = 4;
      c.strokeRect(12, 12, w - 24, h - 24);
      c.beginPath();
      c.arc(192, 227, 151, 0, pi * 2);
      c.fillStyle = '#eac88c';
      c.fill();
      c.save();
      c.clip();
      c.fillStyle = '#da653e';
      c.beginPath();
      c.arc(136, 161, 53, 0, 2 * pi);
      c.fill();
      for (let j = 0; j < 4; j++) {
        c.beginPath();
        c.moveTo(0, 350);
        for (let i = 0; i < 8; i++) {
          const l = i * 53;
          const y = 256 - rnd() ** 1.2 * (119 - 20 * j);
          c.bezierCurveTo(l + 17, y, l + 28, y, l + 53, 266);
        }
        c.lineTo(w, 360);
        c.closePath();
        c.fillStyle = ['#9c9458', '#577a66', '#1a5351', '#123e48'][j];
        c.fill();
      }
      c.fillStyle = '#497b74';
      c.fillRect(0, 262, w, 150);
      c.strokeStyle = '#ffe0a2';
      for (let i = 0; i < 33; i++) {
        c.lineWidth = rnd() * 3;
        c.beginPath();
        const x = rnd() * w;
        const y = rnd() * 110 + 264;
        c.moveTo(x, y);
        c.lineTo(x + rnd() * 60, y);
        c.stroke();
      }
      c.fillStyle = '#122f36';
      c.fillRect(0, 235, w, 11);
      for (let i = 0; i < 6; i++) c.fillRect(i * 71 + 21, 245, 8, 39);
      c.restore();
      c.fillStyle = '#ffdda0';
      c.textAlign = 'center';
      c.font = '900 56px "KaiTi","Microsoft YaHei",sans-serif';
      c.fillText('柳 江 夜 游', w / 2, 452, w - 60);
    }),
  );
  // Side cladding stays below sight lines while the player is climbing the steps.
  for (const { x, z, dx, dz, width } of promenadeStairs) {
    const endRot = Math.atan2(dx, dz);
    const tailX = x + dx * 12.04;
    const tailZ = z + dz * 12.04;
    cube(glass, tailX, 2, tailZ, width - 0.06, 4, 0.061, endRot);
    cube(dark, tailX + dx * 0.048, 2, tailZ + dz * 0.048, 2.3, 3, 0.07, endRot);
    quad(poster, tailX + dx * 0.1, 2, tailZ + dz * 0.1, 2.18, 2.86, endRot);
    cube(pearl, tailX + dx * 0.16, 3.64, tailZ + dz * 0.16, 2.43, 0.094, 0.27, endRot);
    pool(tailX + dx, 0.022, tailZ + dz, 5, 5, '#ffdfa2');
    const u = x + dx * 8.68;
    const v = z + dz * 8.68;
    const rot = Math.atan2(-dz, dx);
    for (const side of [-1, 1]) {
      const ox = -dz * side;
      const oz = dx * side;
      const edge = width * 0.5 + 0.03;
      const A = new T.Vector3(x + ox * edge, 0.07, z + oz * edge);
      const B = new T.Vector3(x + dx * 12 + ox * edge, 4.57, z + dz * 12 + oz * edge);
      beam(brass, A, B, 0.109);
      beam(mint, A.setY(0.13), B.setY(4.63), 0.046);
      cube(glass, u + ox * edge, 1.23, v + oz * edge, 6.44, 2.29, 0.09, rot);
      if (!dz) ad('stairs', u + ox * (edge + 0.06), 1.52, v + oz * (edge + 0.06), 5.5, 1.13, rot + (side < 0 ? pi : 0));
      for (let i = 0; i < 8; i++) {
        const t = 6 + i * 0.76;
        cube(dark, x + dx * t + ox * (edge + 0.06), 0.46, z + dz * t + oz * (edge + 0.06), 0.6, 0.48, 0.058, rot);
      }
    }
    for (let i = 0; i < 30; i += 3) cube(
        i % 2 ? amber : pearl,
        x + dx * (0.026 + i * 0.4),
        0.104 + i * 0.15,
        z + dz * (0.026 + i * 0.4),
        0.067,
        0.027,
        width - 0.24,
        rot,
      );
    const signX = x + dx * 1.1 + dz * (width * 0.5 - 0.19);
    const signZ = z + dz * 1.1 - dx * (width * 0.5 - 0.19);
    cube(brass, signX, 1.44, signZ, 0.08, 2.05, 0.09, rot);
    cube(dark, signX, 2.3, signZ, 0.14, 0.56, 1.14, rot);
    ad('second', signX - dx * 0.074, 2.3, signZ - dz * 0.074, 1.09, 0.45, Math.atan2(-dx, -dz));
  }
  // From below this is a public crossing; only the east half goes up the steps.
  cube(dark, 41.42, 3.67, -55.3, 3.79, 0.805, 0.16);
  ad('gongyuan', 41.42, 3.67, -55.205, 3.72, 0.74, 0);
  ad('wuxing', 41.42, 3.67, -55.395, 3.72, 0.74, pi);
  for (const x of [39.84, 42.92]) cube(brass, x, 4.05, -55.3, 0.052, 0.17, 0.052);
  // The road name on the north face is supplied by northLane. Frame it with a
  // sign pointing back into the arcade, with the two westward options on its rear.
  cube(dark, 43, 5.18, -84.28, 8.68, 0.26, 0.38);
  for (const x of [38.85, 47.15]) {
    cube(dark, x, 5.38, -84, 0.26, 0.76, 0.86);
    cube(brass, x, 4.74, -84.19, 0.15, 0.73, 0.27);
  }
  cube(dark, 40.46, 4.53, -84.28, 3.34, 1, 0.18);
  ad('wuxing', 40.46, 4.53, -84.39, 3.25, 0.9, pi);
  ad('busWest', 40.46, 4.53, -84.17, 3.25, 0.9, 0);
  ad('jinyu', 44, 4.53, -84.17, 3.6, 0.9, 0);
  for (const x of [40.46, 44]) cube(amber, x, 4.02, -84.28, 3.05, 0.048, 0.19);
  // A strip of tactile paving turns towards the crosswalk at the lane opposite.
  for (const x of [41.16, 41.26, 41.36]) {
    cube(brass, x, 0.012, -70.44, 0.048, 0.022, 27.94);
    cube(brass, 38.45, 0.012, -84.68 + (x - 41.26), 5.34, 0.022, 0.048);
  }
  for (const [x, z] of [
    [35.62, -84.68],
    [41.26, -84.68],
    [41.26, -56.22],
  ]) {
    cube(brass, x, 0.008, z, 0.38, 0.012, 0.38);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) cylinder(cream, x + i * 0.11 - 0.11, 0.024, z + j * 0.11 - 0.11, 0.027, 0.036, 0.024, 6);
  }
  for (let i = 0; i < 8; i++) cube(stone, 35.62, 0.014, -89.48 + i * 0.58, 3.68, 0.018, 0.299);
  for (const side of [1, -1]) {
    const x = side === 1 ? 33.5 : 53;
    cube(stone, x, 0.016, -85.02, 11, 0.019, 0.062);
  }
  for (const [x, z] of bins) {
    cube(glass, x, 0.64, z, 1.47, 1.24, 1.94);
    cube(dark, x, 1.28, z, 1.55, 0.16, 2.02);
    for (const side of [-1, 1]) {
      cube(stone, x + 0.74 * side, 0.65, z, 0.048, 0.088, 1.91);
      for (let i = 0; i < 5; i++) cube(dark, x, 0.65 - i * 0.095, z + 0.98 * side, 0.89, 0.033, 0.041);
      cube(stone, x, 0.905, z + 0.982 * side, 0.87, 0.168, 0.035);
      cube(dark, x, 0.91, z + 1.003 * side, 0.78, 0.083, 0.036);
      for (const dx of [-0.45, 0.45]) cube(dark, x + dx, 0.1, z + 0.98 * side, 0.192, 0.2, 0.069);
      cube(amber, x, 1.08, z + 0.976 * side, 1.22, 0.1, 0.04);
    }
  }
  for (let i = 0; i < 5; i++) {
    const z = -81 + i * 4;
    const x = i % 2 ? 46.74 : 39.26;
    cube(stone, x, 3.79, z, 0.41, 0.56, 1.27);
    cube(pearl, x, 3.47, z, 0.35, 0.088, 1.14);
    pool(x, 0.019, z, 8, 8, '#ffc984');
  }
  for (const z of [-68.3, -63.3]) {
    cube(brass, 39.09, 2, z, 0.17, 4, 0.15);
    for (const y of [0.85, 1.53, 3.67]) cube(dark, 39.13, y, z, 0.25, 0.09, 0.23);
  }
  // Material and tile index on the ground floor, followed by the upstairs
  // window's shop index and optional replacement fascia on each level.
  const shops: [M, number, number, Panel?, Panel?][] = [
    [lane, 2, 9, undefined, 'supply'],
    [retail, 3, 10, undefined, 'rice'],
    [lane, 3, 8],
    [lane, 0, 7],
    [retail, 4, 10],
    [lane, 8, 11],
    [retail, 5, 2, 'club', 'pickles'],
    [lane, 7, 1, 'grill', 'herbal'],
    [lane, 4, 0, 'photo'],
    [retail, 1, 3, 'citrus'],
    [lane, 1, 4, 'osmanthus'],
    [lane, 6, 5],
  ];
  function frontage(a: XZ, b: XZ, h: number, id: number) {
    const { w, rot, X, Z } = chord(a, b);
    const band = (m: M, y: number, depth: number, bh: number, d: number) => cube(m, X(0, depth), y, Z(0, depth), w + 0.06, bh, d, rot);
    const display = (index: number, y: number, height: number) => {
      const [m, k] = shops[index];
      const rows = m === lane ? 3 : 2;
      quad(
        m,
        X(0, 0.042),
        y,
        Z(0, 0.042),
        w - 0.12,
        height,
        rot,
        0.325,
        1 / rows - 0.01,
        (k % 3) / 3 + 0.004,
        1 - (1 + Math.floor(k / 3)) / rows + 0.005,
      );
    };
    display(id, 2.04, 4.08);
    const [, , upstairs, lower, upper] = shops[id];
    display(upstairs, 6.24, 3.48);
    if (lower) {
      band(dark, 3.55, 0.12, 1.04, 0.21);
      ad(lower, X(0, 0.244), 3.56, Z(0, 0.244), w - 0.15, 0.97, rot);
    }
    if (upper) {
      band(dark, 7.55, 0.12, 0.85, 0.21);
      ad(upper, X(0, 0.237), 7.56, Z(0, 0.237), w - 0.15, 0.808, rot);
    }
    for (const y of [0.13, 4.57, 7.96]) band(dark, y, 0.13, 0.16, 0.33);
    band(cream, 8.25, 0.29, 0.45, 0.92);
    band(mint, 8.22, 0.77, 0.068, 0.05);
    band(amber, 8.02, 0.71, 0.06, 0.05);
    band(cream, h - 0.24, 0.15, 0.42, 0.44);
    band(amber, h - 0.5, 0.33, 0.054, 0.13);
    const top = h - 8.92;
    quad(balcony, X(0, 0.026), 8.48 + top / 2, Z(0, 0.026), w, top, rot, 0.25, h > 14 ? 0.75 : 0.5, (id % 4) / 4);
    for (const u of [-w / 2, w / 2]) {
      cube(glass, X(u, 0.11), h / 2, Z(u, 0.11), 0.31, h, 0.41, rot);
      cube(brass, X(u, 0.34), h / 2, Z(u, 0.34), 0.077, h, 0.09, rot);
    }
    for (const y of [3.04, 7.17]) {
      band(brass, y, 0.18, 0.085, 0.46);
      band(pearl, y - 0.05, 0.35, 0.045, 0.08);
    }
    pool(X(0, 1.45), 0.021, Z(0, 1.45), 8.7, 7.45, id % 2 ? '#ff9e40' : '#ffd38f');
    if (id > 1 && id < 11) pool(X(0, 1.5), 4.515, Z(0, 1.5), 7, 5.5, id % 2 ? '#ff924a' : '#3ccfc5');
  }
  frontage([7, -68], west[0], 17, 0);
  for (let i = 0; i < 5; i++) {
    frontage(west[i], west[i + 1], 17, 1 + i);
    frontage(east[i], east[i + 1], 14, 6 + i);
  }
  frontage(east[5], [61, -30], 14, 11);

  // The landing, clock and illuminated crown share an axis and
  // identify the middle of the high route from both ends of the shopping street.
  {
    const { w, rot, X, Z } = chord(bridge[0], bridge[2]);
    cube(glass, X(0, 0.05), 12.5, Z(0, 0.05), w, 9, 0.26, rot);
    for (const y of [8.08, 10.63, 16.94]) {
      cube(cream, X(0, 0.33), y, Z(0, 0.33), w + 0.55, 0.3, 0.84, rot);
      cube(y > 16 ? amber : mint, X(0, 0.78), y, Z(0, 0.78), w + 0.49, 0.08, 0.06, rot);
    }
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
        const u = (w * 0.5 - i * 0.24) * side;
        cube(i === 1 ? amber : brass, X(u, 0.24), 12.8, Z(u, 0.24), 0.118, 9.7 - i * 0.39, 0.54, rot);
      }
    const plaque = basic(
      '#fff',
      paint(1024, 256, (c, W, H) => {
        c.fillStyle = '#043b43';
        c.fillRect(0, 0, W, H);
        c.fillStyle = '#f7a048';
        for (let i = 0; i < 32; i++) {
          c.beginPath();
          c.arc(i * 32 + 16, 16, 4.2, 0, pi * 2);
          c.arc(i * 32 + 16, H - 16, 4.2, 0, pi * 2);
          c.fill();
        }
        c.font = '900 161px "KaiTi", "Microsoft YaHei", sans-serif';
        c.textBaseline = 'middle';
        c.textAlign = 'center';
        c.shadowBlur = 18;
        c.shadowColor = '#ff5923';
        c.fillStyle = '#ffeeb8';
        Array.from('五星环廊').forEach((s, i) => c.fillText(s, 214 + i * 199, H / 2 + 4));
      }),
    );
    quad(plaque, X(0, 0.23), 9.35, Z(0, 0.23), w - 1.2, 2.22, rot);
    const place = (geo: T.BufferGeometry, m: M, u: number, y: number, v: number) => {
      put(geo.rotateY(rot).translate(X(u, v), y, Z(u, v)), m);
    };
    // A gilded clock and stepped crown pick out the bend even above the palms.
    for (let i = 0; i < 3; i++) {
      cube(i === 1 ? cream : glass, X(0, -1.34), 17.57 + 1.07 * i, Z(0, -1.34), w - 2.4 - i * 2.28, 1.1, 3.21, rot);
      cube(dark, X(0, -1.35), 18.09 + 1.07 * i, Z(0, -1.35), w - 2.05 - i * 2.28, 0.2, 3.48, rot);
      cube(amber, X(0, 0.419), 18.16 + 1.07 * i, Z(0, 0.419), w - 2.2 - i * 2.28, 0.064, 0.064, rot);
    }
    for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {
        const u = (3.03 + 0.4 * i) * side;
        cube(cream, X(u, 0.39), 14.44 - 0.16 * i, Z(u, 0.39), 0.23, 7.47 - 0.34 * i, 0.34, rot);
        cube(brass, X(u, 0.58), 14.44 - 0.16 * i, Z(u, 0.58), 0.12, 7.45 - 0.34 * i, 0.063, rot);
      }
    place(
      new T.ExtrudeGeometry(star, { depth: 0.235, bevelEnabled: false }).scale(1.86, 1.86, 1),
      amber,
      0,
      19.41,
      0.51,
    );
    place(new T.ShapeGeometry(star).scale(1.6, 1.6, 1), pearl, 0, 19.41, 0.75);
    place(new T.CylinderGeometry(2.85, 2.85, 0.57, 48).rotateX(pi / 2), brass, 0, 13.8, 0.55);
    place(new T.CircleGeometry(2.58, 48), pearl, 0, 13.8, 0.84);
    for (let k = 0; k < 3; k++) place(new T.TorusGeometry(2.8 - k * 0.155, 0.048, 5, 56), k === 2 ? dark : amber, 0, 13.8, 0.858);
    for (let i = 0; i < 12; i++) {
      const a = (i * pi) / 6;
      place(
        new T.BoxGeometry(i % 3 ? 0.105 : 0.185, 0.374, 0.069).rotateZ(-a),
        dark,
        2.18 * sin(a),
        13.8 + 2.18 * cos(a),
        0.89,
      );
    }
    for (const [a, d] of [
      [-pi * 0.305, 1.28],
      [pi / 3, 1.86],
    ]) {
      place(new T.BoxGeometry(0.174, d, 0.112).rotateZ(-a), dark, d * 0.5 * sin(a), 13.8 + d * 0.5 * cos(a), 0.98);
    }
    place(new T.SphereGeometry(0.176, 10, 8), red, 0, 13.8, 1.12);
    pool(39, 0.024, -52, 13, 13, '#ff802f');
  }

  for (const a of kiosks) {
    const [x, z] = arc(a, 41.28);
    const X = (u: number, v: number) => x + cos(a) * u - sin(a) * v;
    const Z = (u: number, v: number) => z + sin(a) * u + cos(a) * v;
    const face = (m: M, u: number, h: number, d: number, w: number, t: number, b: number) => cube(m, X(u, d), 4.5 + h, Z(u, d), w, t, b, -a);
    face(dark, 0, 1.06, 0, 1.31, 2.12, 1);
    face(glass, 0, 1.065, 0.51, 1.23, 2.03, 0.033);
    face(dark, -0.13, 1.3, 0.54, 0.9, 0.9, 0.03);
    face(dark, 0, 0.4, 0.55, 0.9, 0.27, 0.04);
    face(pearl, 0.46, 1.42, 0.56, 0.15, 0.19, 0.024);
    for (let i = 0; i < 3; i++) {
      face(pearl, -0.13, 0.88 + 0.29 * i, 0.566, 0.92, 0.03, 0.05);
      for (let j = 0; j < 6; j++) face([red, amber, mint][(i + j) % 3], -0.49 + 0.141 * j, 1.004 + 0.29 * i, 0.557, 0.1, 0.179, 0.03);
    }
    ad('soda', X(0, 0.57), 6.41, Z(0, 0.57), 1.19, 0.28, -a);
    pool(x, 4.521, z, 3, 3, '#66c6c5');
  }
  const tiles = paint(512, 512, (c, W, H) => {
    const noise = random(701);
    c.fillStyle = '#374044';
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
        const pale = Math.floor(50 + noise() * 13);
        const x = i * 64;
        const y = j * 64;
        c.fillStyle = `hsl(204, 9%, ${pale}%)`;
        c.fillRect(x + 1, y + 1, 63, 63);
        c.fillStyle = '#ffffff41';
        c.fillRect(x + 1, y + 1, 63, 1);
        c.fillRect(x + 1, y + 1, 1, 63);
      }
    for (let i = 0; i < 37000; i++) {
      c.fillStyle = noise() > 0.5 ? '#ffffff22' : '#12090b1e';
      c.fillRect(noise() * W, noise() * H, 1.35, 1.35);
    }
  });
  tiles.wrapS = T.RepeatWrapping;
  tiles.wrapT = T.RepeatWrapping;
  tiles.repeat.set(0.21, 0.21);
  const terrazzo = new T.MeshStandardMaterial({ map: tiles, roughness: 0.43 });
  const start = Math.asin(4 / lip);
  function strip(m: M, a: number, b: number, r: number, d: number, y: number, h: number) {
    const n = Math.ceil(((b - a) * r) / 1.5);
    prism(m, [...curve(a, b, n, r), ...curve(b, a, n, r + d)], y, h);
  }
  strip(terrazzo, start, end, lip, 4.37, 4.12, 0.38);
  strip(glass, start, end, lip - 0.075, 0.13, 4.12, 0.33);
  strip(mint, start, end, lip - 0.105, 0.05, 4.17, 0.07);
  strip(amber, start, end, lip + 0.12, 0.08, 4.5, 0.008);
  const corner = arc(start);
  prism(terrazzo, [[18, -67.79], corner, arc(start, lip)], 4.12, 0.38);
  prism(
    terrazzo,
    [
      [43.4, landing.z],
      [46.8, landing.z],
      [46.8, -52],
      [43.4, -55.95],
    ],
    4.12,
    0.378,
  );
  const join = Math.acos(7.2 / lip);
  prism(
    terrazzo,
    [[49.2, -33.2], ...curve(join, end, 5, lip + 0.026), [51.85, -29.59], [51.85, -25.8], [49.2, -25.8]],
    4.119,
    0.38,
  );
  cube(glass, 49.2, 4.28, -29.5, 0.12, 0.32, 7.4);
  cube(mint, 49.135, 4.2, -29.5, 0.04, 0.071, 7.4);
  for (const [x, z, dx, dz, count] of [
    [49.27, -33.2, 0, 7.33, 6],
    [49.27, -25.87, 2.56, 0, 2],
  ]) {
    for (let i = 0; i <= count; i++) cube(dark, x + (dx * i) / count, 5, z + (dz * i) / count, 0.093, 1, 0.093);
    cube(dark, x + dx / 2, 4.68, z + dz / 2, dx || 0.146, 0.284, dz || 0.146);
    cube(amber, x + dx / 2, 5.49, z + dz / 2, dx || 0.153, 0.066, dz || 0.153);
  }
  for (const [from, to] of rails) {
    strip(dark, from, to, lip + 0.045, 0.16, 4.53, 0.29);
    strip(brass, from, to, lip + 0.045, 0.16, 5.41, 0.098);
    strip(amber, from, to, lip + 0.03, 0.19, 5.49, 0.045);
    const count = Math.ceil(((to - from) * lip) / 1.32);
    for (let i = 0; i <= count; i++) {
      const [x, z] = arc(from + ((to - from) * i) / count, lip + 0.12);
      cube(dark, x, 5, z, 0.093, 1, 0.093);
    }
  }
  for (const [x, z] of columns) {
    cylinder(glass, x, 2.07, z, 0.37, 0.37, 4.14);
    cylinder(stone, x, 0.33, z, 0.48, 0.5, 0.66);
    cylinder(brass, x, 3.88, z, 0.66, 0.36, 0.48);
    for (const h of [0.58, 3.16, 3.29]) cylinder(h < 1 ? amber : pearl, x, h, z, 0.402, 0.402, 0.062);
    pool(x, 0.027, z, 6, 6, '#4ef5c5');
  }

  // Recessed paving inlays follow the turn. They continue under the arcade
  // without covering the wet pavement's reflections.
  for (const r of [32.4, 32.77, 35.36, 35.73]) strip(r === 32.77 || r === 35.36 ? brass : stone, 0, end, r, 0.1, 0.005, 0.013);
  for (let i = 0; i < 30; i++) {
    const a = ((i + 0.5) * end) / 30;
    const [x, z] = arc(a, 34);
    cube(brass, x, 0.011, z, 0.06, 0.013, 2.51, -a);
    if (i % 3 === 1) {
      put(
        new T.ShapeGeometry(star)
          .scale(0.53, 0.53, 1)
          .rotateX(-pi / 2)
          .rotateY(-a)
          .translate(x, 0.022, z),
        cream,
      );
      put(new T.TorusGeometry(0.679, 0.045, 4, 24).rotateX(-pi / 2).translate(x, 0.018, z), brass);
    }
  }
  for (const z of [-58.4, -58.77, -61.36, -61.73]) cube(z === -58.77 || z === -61.36 ? brass : stone, 7, 0.011, z, 14, 0.013, 0.1);

  // Individual drooping palm fronds silhouette against the shop windows.
  const frond = basic(
    '#fff',
    paint(256, 512, (c, w, h) => {
      c.translate(w * 0.5, 0);
      c.fillStyle = '#899345';
      c.beginPath();
      c.moveTo(-3, 0);
      c.lineTo(3, 0);
      c.lineTo(0, h);
      c.fill();
      for (let i = 0; i < 37; i++) {
        const y = 8 + i * 12;
        for (const s of [-1, 1]) {
          const l = s * (16 + (93 + rnd() * 16) * Math.sin(((i + 1) * pi) / 38) ** 0.65);
          const t = 22 + rnd() * 24 + i * 0.45;
          c.fillStyle = ['#346757', '#113d38', '#649353', '#275a3f', '#49803c'][Math.floor(rnd() * 5)];
          c.beginPath();
          c.moveTo(0, y + 2);
          c.quadraticCurveTo(l * 0.86, y + 4, l, y + t);
          c.quadraticCurveTo(l * 0.81, y + t * 0.57, 0, y + 19);
          c.fill();
        }
      }
    }),
  );
  frond.alphaTest = 0.44;
  frond.side = T.DoubleSide;
  // Fibrous bark and a cutout flower bed avoid modeling each leaflet individually.
  const bark = std('#ffffff');
  bark.map = paint(256, 512, (c, w, h) => {
    c.fillStyle = '#67554a';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i++) {
      c.fillStyle = rnd() > 0.5 ? '#dbbd9560' : '#34251a60';
      c.fillRect(rnd() * w, rnd() * h, rnd() * 3, 6 + rnd() * 39);
    }
    for (let y = 0; y < h; y += 21) {
      c.strokeStyle = '#352218b5';
      c.lineWidth = 3;
      c.beginPath();
      for (let i = 0; i <= 8; i++) c.lineTo((i * w) / 8, y + rnd() * 8);
      c.stroke();
    }
  });
  const bouquet = basic(
    '#fff',
    paint(384, 192, (c, w, h) => {
      for (let i = 0; i < 1400; i++) {
        const a = rnd() * pi * 2;
        const r = Math.sqrt(rnd());
        const x = w * 0.5 + cos(a) * r * 157;
        const y = h * 0.74 + sin(a) * r * 73;
        if (i > 1300) {
          c.fillStyle = i % 3 === 0 ? '#ff8c9f' : i % 2 ? '#eed8cd' : '#c93a60';
          for (let j = 0; j < 5; j++) {
            c.beginPath();
            c.ellipse(x + sin(j * 1.257) * 6, y + cos(j * 1.257) * 6, 6, 4, rnd() * pi, 0, 2 * pi);
            c.fill();
          }
        } else {
          c.fillStyle = ['#1b4830', '#2e6938', '#758a2f', '#57973c'][i % 4];
          c.beginPath();
          c.ellipse(x, y, 5, 10 + rnd() * 21, rnd() * pi, 0, 2 * pi);
          c.fill();
        }
      }
    }),
  );
  bouquet.alphaTest = 0.32;
  bouquet.side = T.DoubleSide;
  function flowers(x: number, y: number, z: number, r: number, n: number) {
    cylinder(pine, x, y + 0.029, z, r * 0.865, r, 0.14);
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * pi) / n;
      const size = Math.min(r * 1.46, 1.14);
      const g = new T.PlaneGeometry(size, size * 0.5);
      g.rotateX(-0.55)
        .rotateY(a)
        .translate(x + r * 0.76 * sin(a), y + 0.13, z + r * 0.76 * cos(a));
      put(g, bouquet);
    }
  }
  for (const [x, z, kind] of gardens) {
    cylinder(stone, x, 0.105, z, 1.16, 1.22, 0.21, 24);
    cylinder(cream, x, 0.424, z, 1.28, 1.09, 0.5, 24);
    cylinder(pearl, x, 0.67, z, 1.28, 1.28, 0.044, 24);
    cylinder(cream, x, 0.743, z, 1.3, 1.3, 0.105, 24);
    flowers(x, 0.823, z, 1.15, 11);
    pool(x, 0.029, z, 5, 5, '#abdda1');
    if (kind === 'bed') continue;
    if (kind === 'basket') {
      // Tiered white street planters, as on the approach from Jiefang Road.
      for (let j = 0; j < 3; j++) {
        const a = (j * 2 * pi) / 3 + 0.51;
        const h = 1.46 + j * 0.55;
        const px = x + 0.63 * sin(a);
        const pz = z + 0.63 * cos(a);
        const arm = new T.QuadraticBezierCurve3(
          new T.Vector3(x, 0.79, z),
          new T.Vector3(x, h - 0.26, z),
          new T.Vector3(px, h - 0.26, pz),
        );
        put(new T.TubeGeometry(arm, 7, 0.052, 6, false), cream);
        cylinder(cream, px, h - 0.121, pz, 0.49, 0.302, 0.33);
        cylinder(pearl, px, h - 0.056, pz, 0.47, 0.47, 0.034);
        flowers(px, h + 0.083, pz, 0.45, 5);
      }
      continue;
    }
    const h = 4.68 + rnd() * 2.3;
    cylinder(bark, x, (h + 0.82) / 2, z, 0.123, 0.202, h - 0.82);
    cylinder(bark, x, h - 0.15, z, 0.31, 0.143, 0.48);
    for (let j = 0; j < 13; j++) {
      const a = j * 2.399;
      const l = 2.14 + rnd() * 0.79 - j * 0.063;
      const g = new T.PlaneGeometry(0.72 + rnd() * 0.32, 1, 2, 7);
      const v = g.getAttribute('position');
      for (let k = 0; k < v.count; k++) {
        const t = 0.5 - v.getY(k);
        const ridge = 1 - Math.abs(v.getX(k)) * 2;
        v.setXYZ(k, v.getX(k), (0.91 + j * 0.184) * t - 2.24 * t * t + 0.14 * ridge, t * l);
      }
      g.computeVertexNormals();
      put(g.rotateY(a).translate(x, h, z), frond);
    }
  }
}
