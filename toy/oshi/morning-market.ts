import * as T from 'three';
import { segment } from './street';
import { std, basic, sign, paint } from './materials';
import { random } from './world';
import { barrows, waypost } from './market-plan';
import type { mall } from './mall';

const pi = Math.PI;
export function morningMarket(...[cube, quad, pool, put]: Parameters<typeof mall>) {
  const zinc = std('#aaa99b');
  const oak = std('#795023');
  const woven = std('#d19849');
  const red = std('#bc3221');
  const ice = std('#f3e4cf');
  const iron = std('#2d3431');
  const lamp = basic('#fff0a3');
  const r = random(32217);
  // A white signpost and interleaved arrows like the local snack route.
  const { x: x0, z: z0 } = waypost;
  put(new T.CylinderGeometry(0.081, 0.102, 5.224, 10).translate(x0, 2.612, z0), ice);
  put(new T.CylinderGeometry(0.129, 0.157, 0.618, 12).translate(x0, 0.309, z0), iron);
  put(new T.CylinderGeometry(0.51, 0.137, 0.29, 4).rotateY(pi / 4).translate(x0, 4.659, z0), red);
  const badge = basic(
    '#fff3cc',
    paint(416, 297, (c, w, h) => {
      c.fillStyle = '#c21513';
      c.fillRect(0, 0, w, h);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#fff3e4';
      c.font = 'bold 84px Microsoft YaHei,sans-serif';
      c.fillText('寻味青云', w / 2, 88, w - 30);
      c.fillText('小吃市集', w / 2, 207, w - 30);
    }),
  );
  cube(red, x0, 5.17, z0, 1.406, 0.905, 0.913);
  for (let j = 0; j < 4; j++) {
    const a = (j * pi) / 2;
    quad(
      badge,
      x0 + Math.sin(a) * (j % 2 ? 0.711 : 0.467),
      5.17,
      z0 + Math.cos(a) * (j % 2 ? 0.711 : 0.467),
      j % 2 ? 0.912 : 1.4,
      0.919,
      a,
    );
  }
  const flags: [string, string, number][] = [
    ['露水汤圆', '#037175', -0.11],
    ['黑子米粉', '#db4366', 0.49],
    ['冰豆花', '#116999', -0.5],
    ['螺之神韵', '#bb2416', pi * 0.592],
    ['豆粉馍', '#cf6916', -pi * 0.61],
  ];
  flags.forEach(([text, background, a], i) => {
    const y = 4.177 - i * 0.439;
    const color = basic(background);
    const tag = basic('#fff8e5', sign(text, '#fff7e4', background, 443, 112));
    const at = (side: number, depth: number) => [
      x0 + Math.cos(a) * side + Math.sin(a) * depth,
      z0 - Math.sin(a) * side + Math.cos(a) * depth,
    ];
    const [x, z] = at(0.99, 0);
    cube(color, x, y, z, 1.769, 0.393, 0.092, a);
    const [tx, tz] = at(1.866, 0);
    put(
      new T.CylinderGeometry(0.291, 0.291, 0.091, 3)
        .rotateX(pi / 2)
        .rotateZ(-pi / 2)
        .rotateY(a)
        .translate(tx, y, tz),
      color,
    );
    for (const e of [-1, 1]) {
      const [bx, bz] = at(1.013, 0.052 * e);
      quad(tag, bx, y, bz, 1.482, 0.368, a + (e === 1 ? 0 : pi));
    }
    put(new T.CylinderGeometry(0.109, 0.109, 0.135, 8).translate(x0, y, z0), zinc);
  });
  const colours = ['#214c80', '#b13d29', '#2a8275', '#e7962d'].map(std);
  for (const fabric of [...colours, ice]) fabric.side = T.DoubleSide;
  const produce = ['#b2ba34', '#ec7b14', '#8f2822', '#f5c249', '#2b7133', '#e3b16e', '#80b54e'].map(std);
  const menus = ['沙糖桔', '沙田柚', '杨梅', '小芒果', '油麦菜', '荔浦芋头', '小青菜'].map((label, i) => basic('#fff', sign(label, '#290f0b', i % 2 ? '#ffe977' : '#f1d19c', 224, 92)),);
  // Ribbed rain umbrellas, rough wooden trays, baskets and hanging
  // market lights. Wheelbarrows supply low cover on the secondary lane.
  for (const [i, [x, z, axis]] of barrows.entries()) {
    const a = (axis * pi) / 2;
    const pos = (u: number, v: number, d: number): [number, number, number] => [
      x + Math.cos(a) * u + Math.sin(a) * d,
      v,
      z - Math.sin(a) * u + Math.cos(a) * d,
    ];
    const box = (m: T.Material, u: number, y: number, d: number, w: number, h: number, t: number) => cube(m, ...pos(u, y, d), w, h, t, a);
    const fabric = colours[i % 4];
    const brim = 2.56 + (i % 4) * 0.063;
    const spokes = 10;
    for (let j = 0; j < spokes; j++) {
      const ang = (j * 2 * pi) / spokes + 0.09;
      const cloth = i % 3 === 0 && j % 2 === 0 ? ice : fabric;
      put(
        new T.CylinderGeometry(0.188, 1.795, 0.462, 1, 1, true, ang, (2 * pi) / spokes).translate(x, brim + 0.231, z),
        cloth,
      );
      put(
        new T.CylinderGeometry(1.795, 1.761, 0.137, 1, 1, true, ang, (2 * pi) / spokes).translate(x, brim - 0.059, z),
        cloth,
      );
      put(
        segment(x, brim + 0.433, z, x + Math.sin(ang) * 1.781, brim - 0.013, z + Math.cos(ang) * 1.781, 0.016),
        zinc,
      );
    }
    put(new T.CylinderGeometry(0.026, 0.231, 0.154, 10).translate(x, brim + 0.536, z), fabric);
    put(new T.CylinderGeometry(0.041, 0.049, brim + 0.51, 9).translate(x, (brim + 0.51) * 0.5, z), zinc);
    put(new T.SphereGeometry(0.146, 10, 6).translate(x, brim - 0.12, z), lamp);
    box(oak, 0, 0.767, 0, 3.062, 0.1, 1.364);
    box(fabric, 0, 0.425, 0.604, 2.921, 0.715, 0.046);
    for (const side of [-1, 1]) {
      for (const end of [-1, 1]) {
        box(oak, 1.353 * side, 0.385, 0.591 * end, 0.117, 0.77, 0.117);
        put(
          new T.CylinderGeometry(0.163, 0.163, 0.083, 10)
            .rotateX(pi / 2)
            .rotateY(a)
            .translate(...pos(1.281 * side, 0.169, 0.633 * end)),
          iron,
        );
      }
      box(woven, side * 1.522, 0.879, 0, 0.071, 0.251, 1.361);
      box(woven, 0, 0.888, 0.674 * side, 3.092, 0.197, 0.063);
      for (let j = 0; j < 10; j++) box(ice, (j - 4.5) * 0.291, 0.71, 0.635 * side, 0.252, 0.146, 0.032);
    }
    for (let j = -1; j <= 1; j++) {
      const k = (i * 2 + j + 7) % 7;
      box(oak, j * 1.013 - 0.489, 0.895, 0, 0.052, 0.181, 1.321);
      for (let n = 0; n < 17; n++) {
        const u = j * 1.009 + ((n % 4) - 1.5) * 0.219 + (r() - 0.5) * 0.076;
        const d = (Math.floor(n / 4) - 1.5) * 0.262 + (r() - 0.5) * 0.042;
        const size = r() * 0.064 + 0.101;
        const h = 0.941 + r() * 0.032 + (n === 16 ? 0.119 : 0);
        put(
          new T.IcosahedronGeometry(size, 0)
            .scale(0.985, k === 4 || k === 6 ? 1.65 : 1, 1.19)
            .rotateZ(r() * 0.651)
            .translate(...pos(n === 16 ? j * 1.01 : u, h, n === 16 ? 0 : d)),
          produce[k],
        );
      }
      box(iron, j * 1.007, 1.018, 0.599, 0.029, 0.441, 0.024);
      quad(menus[k], ...pos(j * 1.007, 1.242, 0.621), 0.559, 0.217, a);
    }
    pool(x, 0.026, z, 4, 4, i % 2 ? '#ffc145' : '#e88a36');
  }
  // Follow the alternating spans of the tarps without placing a ceiling
  // above player height. Cable slack avoids the silhouette of a ruler.
  for (const [x1, z1, x2, z2, height] of [
    [-117.41, 11.211, -108.49, 11.322, 7.53],
    [-117.409, 18.531, -108.591, 20.29, 6.32],
    [-117.41, 22.128, -108.4, 22.537, 7.46],
    [-138.43, 19.992, -137.8, 28.54, 6.801],
    [-125, 13.6, -131, 16.15, 6.381],
    [-114.81, 31.58, -105.11, 32.241, 7.206],
    [-114.9, 38.773, -105.14, 38.879, 6.141],
  ]) {
    const at = (t: number): [number, number, number] => [
      x1 + t * (x2 - x1),
      height - 3.81 * t * (1 - t),
      z1 + t * (z2 - z1),
    ];
    const cable = new T.CatmullRomCurve3([0, 0.25, 0.5, 0.75, 1].map((k) => new T.Vector3(...at(k))));
    put(new T.TubeGeometry(cable, 12, 0.025, 4, false), iron);
    for (let j = 1; j < 9; j++) {
      const [x, y, z] = at(j * 0.111);
      put(new T.CylinderGeometry(0.055, 0.063, 0.146, 6).translate(x, y - 0.059, z), iron);
      put(new T.IcosahedronGeometry(0.089, 1).scale(0.91, 1.267, 0.91).translate(x, y - 0.192, z), lamp);
    }
  }
}
