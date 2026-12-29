import { dryingRacks } from './market-drying';
import { counters } from './market-plan';
import { marketMurals } from './market-murals';
import { counterFood } from './market-counter';
import { shuguang } from './shuguang';
import { morningMarket } from './morning-market';
import * as T from 'three';
import type { mall } from './mall';
import { std, paint, sign, basic } from './materials';
import { random, type Solid } from './world';

const pi = Math.PI;
export function market(...[cube, quad, pool, put]: Parameters<typeof mall>) {
  shuguang(cube, quad, pool, put);
  const iron = std('#27413b');
  const rust = std('#843027');
  const pine = std('#bf8552');
  const bottle = std('#206056');
  const rice = std('#ded2ab');
  const brass = std('#daa158');
  const hot = basic('#ff5536');
  const cream = basic('#fff3cb');
  const green = basic('#84eac4');
  const produce = ['#db6c1a', '#94b543', '#8a2334', '#ffbd25', '#4f8b35', '#b84c21'].map(std);
  const rug = paint(512, 256, (c, w, h) => {
    const rng = random(178);
    c.fillStyle = '#37524a';
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 12; j++) for (let i = 0; i < 24; i++) {
        c.fillStyle = rng() > 0.5 ? '#355448' : '#456358';
        c.fillRect((i * w) / 24, (j * h) / 12, w / 24 - 1, h / 12 - 1);
      }
    for (let i = 0; i < 4300; i++) {
      c.fillStyle = i % 2 ? '#f5cfa910' : '#2616201c';
      c.fillRect(rng() * w, rng() * h, rng() * 12, 3);
    }
  });
  rug.wrapS = T.RepeatWrapping;
  rug.wrapT = T.RepeatWrapping;
  const tiles = new T.MeshStandardMaterial({ map: rug, roughness: 0.78 });
  const signboard = basic(
    '#ffe6bd',
    paint(1024, 208, (c, w, h) => {
      c.fillStyle = '#821d20';
      c.fillRect(0, 0, w, h);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#ffebac';
      c.font = 'bold 140px KaiTi,serif';
      c.fillText('青 云 菜 市', w / 2, h * 0.44);
      c.strokeStyle = '#f6bd74';
      c.lineWidth = 4;
      c.strokeRect(8, 8, w - 16, h - 16);
      c.font = 'bold 23px Georgia';
      c.fillText('Q I N G Y U N     M A R K E T', w / 2, h * 0.83);
      for (const x of [95, w - 95]) {
        c.beginPath();
        c.arc(x, h / 2, 39, 0, pi * 2);
        c.stroke();
        c.font = 'bold 61px KaiTi';
        c.fillText('市', x, h / 2);
      }
    }),
  );
  const banner = basic(
    '#fff9ea',
    paint(256, 256, (c, w, h) => {
      c.fillStyle = '#e5c398';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#a5291c';
      for (let i = 0; i < 10; i += 2) c.fillRect((i * w) / 10, 0, w / 10, h);
    }),
  );
  const tint = std('#99543c');
  marketMurals(cube, quad);
  counterFood(cube, put);
  // Shared enamel board. A small seal stays readable up close without
  // adding another bright point to the wet-floor reflection.
  const stallSigns = basic(
    '#ffffff',
    paint(1024, 640, (c) => {
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      for (const [i, { name }] of counters.entries()) {
        c.save();
        c.translate((i % 2) * 512, Math.floor(i / 2) * 128);
        const bg = ['#73271e', '#154b49', '#803c20', '#21394a'][i % 4];
        c.fillStyle = bg;
        c.fillRect(0, 0, 512, 128);
        c.strokeStyle = '#d3a265';
        c.lineWidth = 3;
        c.strokeRect(9, 10, 494, 108);
        c.strokeRect(15, 16, 482, 96);
        c.fillStyle = '#e8b779';
        c.beginPath();
        c.arc(63, 64, 31, 0, pi * 2);
        c.fill();
        c.fillStyle = bg;
        c.font = 'bold 39px Georgia,serif';
        c.fillText(String(i + 1).padStart(2, '0'), 63, 65);
        c.fillStyle = '#f6dfb1';
        c.font = '900 72px KaiTi,STKaiti,"Microsoft YaHei",sans-serif';
        const step = Math.min(97, 375 / name.length);
        for (let j = 0; j < name.length; ++j) c.fillText(name[j], 293 + (j - (name.length - 1) / 2) * step, 66);
        c.restore();
      }
    }),
  );
  const label = (i: number, x: number, y: number, z: number, w: number, h: number, yaw: number) => quad(stallSigns, x, y, z, w, h, yaw, 0.496, 0.194, (i % 2) * 0.5 + 0.002, (4 - Math.floor(i / 2)) * 0.2 + 0.003);
  for (const side of [-1, 1]) {
    const z = 65 + side * 13;
    const rot = side === 1 ? 0 : pi;
    cube(iron, -115, 4.23, z, 18.4, 0.62, 0.32);
    cube(cream, -115, 3.88, z, 17.94, 0.05, 0.12);
    cube(rust, -115, 4.21, z + side * 0.24, 9.8, 1.83, 0.43);
    quad(signboard, -115, 4.21, z + side * 0.47, 9.68, 1.75, rot);
    for (const e of [-1, 1]) for (let j = 0; j < 5; j++) put(new T.SphereGeometry(0.068, 7, 5).translate(-115 + e * (5.4 + 0.7 * j), 4.26, z + side * 0.19), cream);
    for (const x of [-122, -108]) {
      const f = z + side * 0.76;
      put(new T.SphereGeometry(0.44, 12, 8).scale(1, 0.8, 1).translate(x, 3.44, f), hot);
      cube(brass, x, 3.46, f, 0.13, 1.43, 0.13);
      cube(hot, x, 2.93, f, 0.055, 0.49, 0.055);
    }
    pool(-115, 0.027, z, 17, 9, '#ff702c');
  }
  for (const [i, { x, z, side: e }] of counters.entries()) {
    const a = (e * pi) / 2;
    cube(i % 2 ? bottle : rust, x, 0.44, z, 3.1, 0.87, 1.88);
    cube(pine, x, 0.887, z, 3.18, 0.084, 1.96);
    for (const u of [-1.47, 1.47]) for (const v of [-0.89, 0.89]) cube(iron, x + u, 1.59, z + v, 0.073, 1.65, 0.073);
    cube(banner, x, 2.415, z, 3.4, 0.16, 2.32);
    for (const side of [-1, 1]) {
      // Frame the counter ends that are visible on the approach from the stairs.
      const face = z + side * 0.944;
      cube(iron, x, 0.1, face, 3.123, 0.136, 0.05);
      for (const k of [-1, 1]) {
        cube(pine, x + k * 1.42, 0.505, face, 0.094, 0.681, 0.054);
        cube(brass, x, 0.501 + k * 0.266, face, 2.786, 0.028, 0.032);
      }
      for (const k of [-1, 0, 1]) cube(tint, x, 0.492 + k * 0.106, face, 1.32, 0.052, 0.037);
      label(i, x, 2.13, z + side * 1.06, 3.15, 0.57, side < 0 ? pi : 0);
      label(i, x + 1.61 * side, 2.13, z, 2.09, 0.58, (side * pi) / 2);
    }
    cube(cream, x, 2.27, z, 2.43, 0.1, 0.22);
    pool(x + e * 1.5, 0.018, z, 7, 5, i % 2 ? '#ff9142' : '#ffe584');
    // The street-facing edge of the deck is visible from the long central aisle.
    cube(i % 2 ? rust : bottle, x + e * 3.04, 4.24, z, 0.18, 0.43, 4.74);
    label(i, x + e * 3.15, 4.26, z, 3.24, 0.43, a);
  }
  for (const x of [-121, -109]) {
    for (let j = 0; j < 20; j++) cube(iron, x, 4.26, 52.25 + j * 1.32, 5.92, 0.16, 0.096);
    for (let j = 0; j < 5; j++) cube(cream, x, 4.171, 55 + j * 5, 3.58, 0.057, 0.134);
  }
  function mural(x: number) {
    // Screen-printed riverbank under the ceramic work, with the red van
    // and a shell in relief. Only the market-side wall replaces shopfronts.
    const muralMap = basic(
      '#fff3cf',
      paint(1280, 540, (c, w, h) => {
        const r = random(29312);
        c.fillStyle = '#f4d899';
        c.fillRect(0, 0, w, h);
        for (let l = 0; l < 3; l++) {
          c.fillStyle = ['#a3ae83', '#4e887c', '#266066'][l];
          c.beginPath();
          c.moveTo(-5, h);
          for (let j = 0; j <= 18; j++) {
            const left = (j - 1) * 80;
            const a = 315 + l * 59;
            const b = a - 42 - r() * 156;
            c.quadraticCurveTo(left + 12, a, left + 18, b + 50);
            c.bezierCurveTo(left + 19, b, left + 42, b - 31, left + 57, b + 28);
            c.quadraticCurveTo(left + 66, a, left + 80, a);
          }
          c.lineTo(w + 2, h);
          c.closePath();
          c.fill();
        }
        c.fillStyle = '#90c0ac';
        c.fillRect(0, 396, w, 146);
        for (let i = 0; i < 172; i++) {
          c.fillStyle = i % 3 ? '#fff1ce99' : '#27647677';
          c.fillRect(r() * w, 399 + r() * 141, 13 + r() * 53, 2 + r() * 3);
        }
        c.fillStyle = '#b33026';
        c.beginPath();
        c.arc(981, 137, 61, 0, 2 * pi);
        c.fill();
        // Wenhuì bridge and cable stays in a woodcut style.
        c.strokeStyle = '#9f241b';
        c.fillStyle = '#9f241b';
        c.lineWidth = 8;
        c.fillRect(-1, 369, w, 9);
        for (let j = 0; j < 3; j++) {
          const a = 36 + j * 393;
          c.beginPath();
          c.moveTo(a, 400);
          c.quadraticCurveTo(a + 196, 162, a + 392, 400);
          c.stroke();
          for (let k = 2; k < 19; k++) {
            const t = k / 20;
            c.fillRect(a + 392 * t, 400 - 476 * t * (1 - t), 2.8, 476 * t * (1 - t) - 28);
          }
          c.fillRect(a - 18, 392, 38, 27);
        }
        c.fillStyle = '#172821';
        c.font = '900 91px KaiTi,STKaiti,serif';
        c.textAlign = 'center';
        c.fillText('来柳州　嗦碗粉', 646, 161, 653);
        c.fillStyle = '#a7251b';
        c.fillRect(626, 93, 42, 82);
        c.fillStyle = '#ffffe9';
        c.font = '900 32px KaiTi,serif';
        c.fillText('青', 647, 128);
        c.fillText('云', 647, 164);
        for (let i = 0; i < 7026; i++) {
          c.fillStyle = r() < 0.44 ? '#43352922' : '#fffbed30';
          c.fillRect(r() * w, r() * h, r() * 6 + 1, 1 + r() * 3);
        }
        c.strokeStyle = '#5f3a23';
        c.lineWidth = 8;
        c.strokeRect(7, 7, w - 14, h - 14);
      }),
    );
    const enamel = std('#982c1e');
    const tyre = std('#212628');
    const creamBody = std('#ffdd9b');
    const sea = std('#2f8889');
    cube(iron, x, 2.221, 39.115, 10.194, 4.464, 0.222);
    quad(muralMap, x, 2.261, 39.239, 10.143, 4.41);
    cube(iron, x, 0.143, 39.311, 10.16, 0.286, 0.309);
    cube(brass, x, 0.335, 39.357, 10.16, 0.062, 0.314);
    cube(rust, x, 4.48, 39.479, 10.23, 0.119, 0.974);
    cube(cream, x, 4.351, 39.793, 9.956, 0.037, 0.07);
    // Boxy little minivan profile in bas-relief. Glazing is inset.
    const a = x + 2.72;
    cube(enamel, a, 1.04, 39.396, 3.53, 0.69, 0.309);
    cube(creamBody, a - 0.196, 1.638, 39.397, 3.07, 0.708, 0.311);
    cube(creamBody, a - 0.194, 2.035, 39.393, 3.11, 0.091, 0.352);
    cube(iron, a, 0.752, 39.532, 3.641, 0.134, 0.234);
    cube(brass, a, 1.209, 39.578, 3.485, 0.065, 0.063);
    for (const e of [-1, 1]) {
      const k = a + 1.103 * e;
      put(new T.CylinderGeometry(0.34, 0.34, 0.197, 20).rotateX(pi / 2).translate(k, 0.757, 39.663), tyre);
      put(new T.CylinderGeometry(0.196, 0.196, 0.206, 14).rotateX(pi / 2).translate(k, 0.757, 39.678), rice);
      cube(e < 0 ? hot : cream, a + 1.682 * e, 1.047, 39.591, 0.162, 0.162, 0.046);
    }
    for (let j = 0; j < 3; j++) {
      cube(iron, a - 1.185 + j, 1.661, 39.564, 0.925, 0.592, 0.08);
      cube(sea, a - 1.185 + j, 1.668, 39.617, 0.844, 0.526, 0.042);
      cube(creamBody, a - 1.321 + j, 1.867, 39.645, 0.466, 0.035, 0.021);
    }
    // Ridged, tapering whorls of a river snail and its flared lip.
    const sx = x - 3.299;
    const path: T.Vector3[] = [];
    for (let j = 0; j <= 145; j++) {
      const t = j / 145;
      const r = 0.051 + 1.013 * t ** 1.78;
      const k = t * pi * 5.24 + 0.95;
      path.push(new T.Vector3(sx + Math.sin(k) * r, 1.967 + Math.cos(k) * r, 39.924 - 0.126 * t));
    }
    put(new T.SphereGeometry(1, 27, 14).scale(1.061, 1.092, 0.449).translate(sx, 1.947, 39.52), pine);
    put(new T.TubeGeometry(new T.CatmullRomCurve3(path), 142, 0.058, 6, false), rust);
    for (let k = 0; k < 4; k++) {
      put(
        new T.ConeGeometry(0.657 - k * 0.143, 0.564, 19)
          .rotateZ(-0.92)
          .translate(sx + 0.571 + k * 0.228, 2.502 + k * 0.17, 39.578),
        k % 2 ? brass : pine,
      );
    }
    for (const [j, m] of [iron, brass, rust].entries()) put(
        new T.TorusGeometry(0.478 + j * 0.045, 0.063, 6, 28)
          .scale(1.107, 0.89, 1)
          .rotateZ(-0.4)
          .translate(sx - 0.655, 1.467, 39.848),
        m,
      );
    put(
      new T.SphereGeometry(1, 19, 10)
        .scale(0.538, 0.425, 0.086)
        .rotateZ(-0.4)
        .translate(sx - 0.655, 1.467, 39.873),
      iron,
    );
    quad(basic('#fff', sign('螺之琴语', '#feeaac', '#8d271d', 356, 73)), sx + 0.31, 0.658, 39.81, 1.456, 0.293);
  }
  bowl();
  morningMarket(cube, quad, pool, put);
  // A glazed ceramic bowl mounted on the northern facade, with lifted rice
  // noodles, yuba, greens and bamboo shoots. It can also be seen from the roof.
  function bowl() {
    const x = -119.9;
    const z = 40.05;
    const y = 4.74;
    mural(x);
    const porcelain = std('#fff0d8');
    const broth = std('#b53a18');
    const wall = basic('#ffdf9d', sign('螺 之 神 韵', '#ffdb7c', '#7a2218', 640, 166));
    const noodle = std('#ffecac');
    const plaque = std('#5e3930');
    const vertical = (text: string) => basic(
        '#ffeabc',
        paint(128, 384, (c, w, h) => {
          c.fillStyle = '#942016';
          c.fillRect(0, 0, w, h);
          c.strokeStyle = '#ffc46e';
          c.lineWidth = 5;
          c.strokeRect(4, 4, w - 8, h - 8);
          c.fillStyle = '#fff6d8';
          c.font = 'bold 101px KaiTi,serif';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText(text[0], w / 2, h * 0.305);
          c.fillText(text[1], w / 2, h * 0.71);
        }),
      );
    const worn = basic(
      '#fff',
      paint(992, 672, (c, w, h) => {
        const next = random(721);
        c.fillStyle = '#493730';
        c.fillRect(0, 0, w, h);
        for (let j = 0; j < 29; j++) for (let i = -1; i < 18; i++) {
            const xx = (i + (j % 2) * 0.5) * 59;
            const yy = j * 24;
            c.fillStyle = ['#9c7049', '#ad8463', '#905d47', '#bf926e'][Math.floor(next() * 4)];
            c.fillRect(xx, yy, 57, 22);
            for (let k = 0; k < 14; k++) {
              c.fillStyle = next() < 0.5 ? '#20190f32' : '#faecd622';
              c.fillRect(xx + next() * 53, yy + next() * 20, 2 + next() * 6, 1 + next() * 4);
            }
          }
        c.fillStyle = '#e0bd8494';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#7f4623';
        c.lineWidth = 5;
        for (let i = 0; i < 7; i++) c.strokeRect(14 + i * 2, 14 + i * 2, w - 28 - i * 4, h - 28 - i * 4);
        c.fillStyle = '#48332a';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '900 68px KaiTi,STKaiti,serif';
        c.fillText('柳 州', w * 0.5, 84);
      }),
    );
    cube(iron, x, 8.11, 39.26, 10.1, 7.35, 0.32);
    cube(plaque, x, 8.09, 39.46, 9.79, 7.18, 0.13);
    quad(worn, x, 8.09, 39.54, 9.74, 7.11);
    quad(vertical('寻味'), x - 3.81, 8.1, 39.56, 1.44, 5.4);
    quad(vertical('青云'), x + 3.81, 8.1, 39.56, 1.44, 5.4);
    cube(plaque, x, 4.868, 40.74, 3.947, 0.738, 2.526);
    quad(wall, x, 4.877, 42.018, 3.89, 0.749);
    cube(brass, x, 4.463, 41.482, 4.056, 0.062, 1.28);
    for (const side of [-1, 1]) {
      cube(plaque, x + side * 0.76, 5.91, 40.06, 0.287, 1.63, 1.041);
      cube(iron, x + side * 0.76, 6.048, 39.626, 0.58, 1.72, 0.143);
    }
    const path = [
      [0.02, 0.08],
      [0.79, 0.08],
      [0.81, 0.27],
      [1.12, 0.37],
      [1.55, 0.72],
      [1.9, 1.21],
      [2.09, 1.89],
      [2.04, 1.95],
      [1.97, 1.92],
      [1.82, 1.58],
    ];
    const tilt = (g: T.BufferGeometry, m: T.Material) => put(
        g
          .translate(-x, -y - 1.6, -z)
          .rotateX(0.77)
          .translate(x, y + 1.97, z + 0.3),
        m,
      );
    tilt(
      new T.LatheGeometry(
        path.map(([u, v]) => new T.Vector2(u, v)),
        48,
      ).translate(x, y, z),
      porcelain,
    );
    for (const h of [1.65, 1.82]) tilt(new T.TorusGeometry(h === 1.65 ? 2.026 : 2.075, 0.037, 6, 42).rotateX(pi / 2).translate(x, y + h, z), rust);
    tilt(new T.CylinderGeometry(1.96, 1.81, 0.12, 40).translate(x, y + 1.72, z), broth);
    const stick = (arr: number[][], r: number, m: T.Material) => {
      const curve = new T.CatmullRomCurve3(arr.map(([u, v, w]) => new T.Vector3(x + u, y + v, z + w)));
      tilt(new T.TubeGeometry(curve, 16, r, 6, false), m);
    };
    for (const dz of [-0.11, 0.11]) stick(
        [
          [-0.83, 3.79, 0.25 + dz],
          [0.68, 3.91, 0.4 + dz],
          [2.811, 4.161, 0.31 + dz],
        ],
        0.077,
        pine,
      );
    for (let j = 0; j < 16; j++) {
      const u = (j - 7) * 0.069;
      stick(
        [
          [0.25 + 2 * u, 1.77, 1],
          [u - 0.37, 2.29, 0.71],
          [u - 0.49, 3.51, 0.6],
          [u - 0.44, 3.917, 0.4],
          [u - 0.39, 3.63, 0.11],
          [u - 0.43, 1.8, -0.12],
        ],
        0.029,
        noodle,
      );
    }
    for (let i = 0; i < 17; i++) {
      const a = (2 * pi * i) / 17;
      tilt(
        new T.IcosahedronGeometry(0.345, 0)
          .scale(0.92, 1.24, 0.79)
          .rotateZ(a)
          .translate(x + 1.43 * Math.sin(a), y + 1.94, z + 1.44 * Math.cos(a)),
        produce[(i + 1) % 6],
      );
    }
    // Duck foot above the broth. Its long shank and three toes give a
    // different silhouette from the straight pair of chopsticks.
    const duck = std('#ac4821');
    stick(
      [
        [-1.11, 1.76, 0.6],
        [-1.23, 2.46, 0.1],
        [-1.45, 2.85, -0.6],
        [-1.71, 3.37, -1.19],
      ],
      0.162,
      duck,
    );
    for (let j = -1; j <= 1; j++) stick(
        [
          [-1.69, 3.34, -1.13],
          [-1.75 + j * 0.28, 3.64, -1.61],
          [-1.8 + j * 0.58, 3.82, -2.09 + 0.09 * Math.abs(j)],
        ],
        0.106,
        duck,
      );
    for (let j = 0; j < 4; j++) {
      const dx = 0.57 + (j % 2) * 0.58;
      const dz = -0.71 + Math.floor(j / 2) * 0.59;
      tilt(new T.SphereGeometry(0.338, 11, 8).translate(x + dx, y + 2.13, z + dz), iron);
      tilt(new T.ConeGeometry(0.267, 0.464, 11).rotateZ(-0.59).translate(x + dx + 0.118, y + 2.421, z + dz), iron);
    }
    pool(x, 0.015, 43, 12, 8, '#ff7622');
  }
  const racks = dryingRacks(cube, quad, pool, put);
  return (s: Solid) => {
    const { x, z, y, w, h, d, type } = s;
    if (type === 'stall' && (x === -121 || x === -109) && z >= 55 && z <= 75) return true;
    if (type === 'marketWalk') {
      const g = new T.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
      const { uv } = g.attributes;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / 6, (uv.getY(i) * d) / 3);
      put(g, tiles);
    } else if (type === 'marketPost') {
      cube(iron, x, h / 2, z, w, h, d);
      cube(rust, x, 0.7, z, w + 0.04, 1.39, d + 0.04);
      cube(green, x, 1.46, z, w + 0.08, 0.06, d + 0.08);
    } else if (type === 'bazaarRail') {
      cube(iron, x, y + 0.29, z, w, 0.58, d);
      cube(iron, x, y + 0.955, z, w, 0.09, d);
      cube(cream, x, y + 0.62, z, w + 0.012, 0.035, d + 0.012);
      const n = Math.ceil(Math.max(w, d) / 1.36);
      for (let i = 0; i <= n; i++) cube(
          iron,
          x + (w > d ? w : 0) * (i / n - 0.5),
          y + 0.68,
          z + (d > w ? d : 0) * (i / n - 0.5),
          0.071,
          0.58,
          0.071,
        );
    } else if (type === 'baskets') {
      racks(s);
    } else return false;
    return true;
  };
}
