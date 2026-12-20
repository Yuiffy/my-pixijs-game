import * as T from 'three';
import type { mall } from './mall';
import { std, paint, sign, basic } from './materials';
import { random, type Solid } from './world';

const pi = Math.PI;
export function market(...[cube, quad, pool, put]: Parameters<typeof mall>) {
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
  const tiles = new T.MeshStandardMaterial({ map: rug, roughness: 0.66 });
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
  const names = [
    '五色糯米饭',
    '熟食烧卤',
    '酸嘢',
    '桂花豆花',
    '水油堆',
    '鸭脚煲',
    '豆粉馍',
    '马蹄糕',
    '凉拌牛杂',
    '粉饺',
  ];
  const stallSigns = names.map((t, i) => basic('#fff', sign(t, '#ffefbb', ['#8e2a16', '#056357', '#934724', '#273c56'][i % 4], 512, 128)),);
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
  for (const x of [-121, -109]) {
    for (let z = 55; z <= 75; z += 5) {
      const i = (z - 55) / 5 + (x === -109 ? 5 : 0);
      const a = x === -121 ? pi / 2 : -pi / 2;
      const e = x === -121 ? 1 : -1;
      cube(i % 2 ? bottle : rust, x, 0.44, z, 3.1, 0.87, 1.88);
      cube(pine, x, 0.887, z, 3.18, 0.084, 1.96);
      for (const u of [-1.47, 1.47]) for (const v of [-0.89, 0.89]) cube(iron, x + u, 1.59, z + v, 0.073, 1.65, 0.073);
      cube(banner, x, 2.415, z, 3.4, 0.16, 2.32);
      for (const side of [-1, 1]) {
        quad(stallSigns[i], x, 2.13, z + side * 1.06, 3.15, 0.57, side < 0 ? pi : 0);
        quad(stallSigns[i], x + 1.61 * side, 2.13, z, 2.09, 0.58, (side * pi) / 2);
      }
      cube(cream, x, 2.27, z, 2.43, 0.1, 0.22);
      for (let j = -1; j <= 1; j++) {
        const cx = x + j * 0.93;
        cube(rice, cx, 0.993, z, 0.87, 0.15, 1.6);
        cube(pine, cx, 1.082, z, 0.8, 0.07, 1.47);
        for (let k = 0; k < 10; k++) put(
            new T.IcosahedronGeometry(0.182, 0)
              .scale(1, 1 + (i % 2) * 0.38, 0.89)
              .translate(cx + ((k % 2) - 0.5) * 0.37, 1.207, z + (Math.floor(k / 2) - 2) * 0.289),
            produce[(i + j + 6) % 6],
          );
      }
      pool(x + e * 1.5, 0.018, z, 7, 5, i % 2 ? '#ff9142' : '#ffe584');
      // The street-facing edge of the deck is visible from the long central aisle.
      cube(i % 2 ? rust : bottle, x + e * 3.04, 4.24, z, 0.18, 0.43, 4.74);
      quad(stallSigns[i], x + e * 3.15, 4.26, z, 3.24, 0.43, a);
    }
    for (let j = 0; j < 20; j++) cube(iron, x, 4.26, 52.25 + j * 1.32, 5.92, 0.16, 0.096);
    for (let j = 0; j < 5; j++) cube(cream, x, 4.171, 55 + j * 5, 3.58, 0.057, 0.134);
  }
  bowl();
  // A glazed ceramic bowl mounted on the northern facade, with lifted rice
  // noodles, yuba, greens and bamboo shoots. It can also be seen from the roof.
  function bowl() {
    const x = -114;
    const z = 40.9;
    const y = 5.18;
    const porcelain = std('#fff0d8');
    const broth = std('#b53a18');
    const wall = basic('#ffdf9d', sign('螺 蛳 粉', '#ffdb7c', '#7a2218', 640, 166));
    const noodle = std('#ffecac');
    const plaque = std('#84251d');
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
    cube(iron, x, 8.11, 39.26, 10.1, 7.35, 0.32);
    cube(plaque, x, 8.09, 39.46, 9.79, 7.18, 0.13);
    quad(vertical('寻味'), x - 3.81, 8.1, 39.56, 1.44, 5.4);
    quad(vertical('青云'), x + 3.81, 8.1, 39.56, 1.44, 5.4);
    quad(wall, x, 4.98, z + 1.16, 4.05, 1.06);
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
    for (const h of [1.65, 1.82]) tilt(
        new T.TorusGeometry(h === 1.65 ? 2.026 : 2.075, 0.037, 6, 42).rotateX(pi / 2).translate(x, y + h, z),
        rust,
      );
    tilt(new T.CylinderGeometry(1.96, 1.81, 0.12, 40).translate(x, y + 1.72, z), broth);
    const stick = (arr: number[][], r: number, m: T.Material) => {
      const curve = new T.CatmullRomCurve3(arr.map(([u, v, w]) => new T.Vector3(x + u, y + v, z + w)));
      tilt(new T.TubeGeometry(curve, 16, r, 6, false), m);
    };
    for (const dz of [-0.11, 0.11]) stick(
        [
          [-0.83, 3.79, 0.25 + dz],
          [0.78, 4.08, 0.39 + dz],
          [3.98, 4.6, 0.21 + dz],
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
          [u - 0.44, 3.96, 0.4],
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
    pool(x, 0.015, 43, 12, 8, '#ff7622');
  }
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
      cube(pine, x, y + h * 0.5, z, w, h, d);
      for (let i = 0; i < 5; i++) cube(i % 2 ? bottle : rust, x, y + ((i + 0.5) * h) / 5, z, w + 0.032, h / 5 - 0.03, d + 0.032);
      for (const m of [-1, 1]) {
        cube(tint, x + m * w * 0.38, y + h * 0.5, z, 0.08, h + 0.023, d + 0.052);
        cube(tint, x, y + h * 0.5, z + m * d * 0.38, w + 0.053, h + 0.033, 0.08);
      }
      for (let i = 0; i < 7; i++) cube(pine, x - w / 2 + (w * (i + 0.5)) / 7, y + h + 0.025, z, w / 7 - 0.026, 0.044, d + 0.03);
    } else return false;
    return true;
  };
}
