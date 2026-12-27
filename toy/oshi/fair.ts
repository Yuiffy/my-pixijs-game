import * as T from 'three';
import type { Puppet } from './actors';
import type { Game } from './game';
import { gardenKit, type GardenKit } from './garden-kit';
import type { mall } from './mall';
import { basic, paint, std } from './materials';
import { chargeRing, nightCarts, ringFlight, trinkets } from './night-plan';

type V = [number, number, number];
const pi = Math.PI;
// These stalls rotate in the real market. Keep their names descriptive.
const stalls = [
  ['鸭脚煲', '香辣 · 加螺加豆腐泡', '#961e1d', '#ffec95', 0],
  ['柳州炒冰', '芒果 / 西瓜 / 香芋', '#8edfd3', '#152f54', 1],
  ['炭烤肉串', '炭火现烤  鲜切鲜串', '#ffbe31', '#74171c', 2],
  ['酸嘢', '水果鲜切  酸甜微辣', '#106749', '#fff5b4', 1],
  ['脆皮烤肠', '黑椒 · 原味 · 爆辣', '#f5d6a1', '#c4391c', 2],
  ['冰豆浆', '现磨石磨豆浆', '#4a4b93', '#fee6a0', 3],
  ['炒田螺', '紫苏爆炒 · 螺蛳粉', '#ee5930', '#fff7ca', 0],
  ['桂花凉粉', '红糖 · 蜂蜜 · 桂花', '#e6edd9', '#0a6248', 3],
  ['糯米饭', '香肠 · 脆皮 · 酸豆角', '#b72931', '#fff1c3', 0],
  ['文创小铺', '山水龙城  冰箱贴', '#f89fb4', '#5a2545', 4],
  ['柳州螺蛳鸭脚', '田螺 · 豆腐泡 · 芋头', '#ffe1a3', '#a02e21', 0],
  ['冰糖水果串', '草莓 · 山楂 · 葡萄', '#df384a', '#fff3c3', 2],
  ['石膏彩绘', '挑个娃娃  涂个颜色', '#a6d4e2', '#303170', 4],
  ['牛杂', '牛肚 · 牛筋 · 牛肉丸', '#a32918', '#fff2c9', 0],
  ['冰柠茶', '手打香水柠檬', '#bae64f', '#024537', 3],
  ['夜市套圈', '看准了  走你！', '#9c2034', '#fff6b9', 4],
] as const;

function menus() {
  return basic(
    '#fff',
    paint(2048, 1024, (c) => {
      stalls.forEach(([name, note, bg, ink], i) => {
        c.save();
        c.translate((i % 4) * 512, Math.floor(i / 4) * 256);
        c.fillStyle = bg;
        c.fillRect(0, 0, 512, 256);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = ink;
        c.lineWidth = 3;
        c.strokeStyle = ink;
        c.strokeRect(10, 8, 492, 117);
        for (const x of [27, 485]) {
          for (const y of [32, 65, 98]) {
            c.beginPath();
            c.arc(x, y, 6, 0, pi * 2);
            c.fill();
          }
        }
        c.font = '900 92px Microsoft YaHei,SimHei,sans-serif';
        c.shadowBlur = 2;
        c.shadowColor = '#ffc3506b';
        c.fillText(name, 256, 70, 401);
        c.fillStyle = ink;
        c.fillRect(0, 139, 512, 117);
        c.fillStyle = bg;
        c.font = 'bold 52px SimHei,sans-serif';
        c.fillText(note, 256, 198, 451);
        c.restore();
      });
    }),
  );
}

function shelter(k: GardenKit) {
  const { cube, rod, put, quad, dark, gold, rib, glow, light, board, lamp } = k;
  const high = (x: number) => 6.921 - 1.52 * ((x + 30) / 13) ** 2;
  const panels = ['#3e555e', '#384557', '#526373', '#7e6454', '#4c3c49', '#3e5165', '#405053', '#34565d'].map((c) => basic(c),);
  const lights = [basic('#38e7d8'), basic('#ff6379'), light, basic('#ac97ff')];
  // Bent glass, transverse trusses and the diamond-shaped reflections in the roof.
  for (let j = 0; j < 12; j++) {
    const a = -43 + (j * 26) / 12;
      const b = a + 26 / 12;
      const h = high(a);
      const t = high(b);
    for (let i = 0; i < 6; i++) {
      const z = 85 + i * 2;
      const material = panels[(i * 23 + j * 97 + ((j * i) % 5)) % 8];
      put(
        new T.BoxGeometry(Math.hypot(b - a, t - h) + 0.03, 0.046, 2.013)
          .rotateZ(Math.atan2(t - h, b - a))
          .translate((a + b) / 2, (t + h) / 2, z + 1),
        material,
      );
      rod(dark, [a, h - 0.02, z], [b, t - 0.02, z], 0.054);
      rod(dark, [a, h - 0.04, z], [a, h - 0.04, z + 2], 0.048);
      if ((j + i) % 2) {
        const m = lights[(j * 5 + i * 3 + Math.floor(j / 3)) % 4];
        const mid = (a + b) * 0.5;
          const y = (h + t) * 0.5 - 0.092;
        for (const dz of [0, 2]) {
          rod(m, [mid, y, z + dz], [a, h - 0.092, z + 1], 0.016);
          rod(m, [mid, y, z + dz], [b, t - 0.092, z + 1], 0.016);
        }
      }
    }
    for (const z of [85, 89, 93, 97]) {
      rod(dark, [a, h - 0.388, z], [b, t - 0.388, z], 0.084);
      rod(dark, [a, h - 0.04, z], [a, h - 0.388, z], 0.041);
      rod(rib, [a, h - 0.34, z], [b, t - 0.018, z], 0.035);
      rod(glow, [a, h - 0.446, z], [b, t - 0.446, z], 0.038);
    }
  }
  for (const x of [-42.853, -16.975]) {
    cube(dark, x, 0.46, 90.97, 0.248, 0.92, 12.05);
    for (let z = 85; z <= 97; z += 2) cube(rib, x, 2.72, z, 0.203, 5.44, 0.191);
    for (const y of [1.12, 3.206, 5.17]) cube(dark, x, y, 91, 0.209, 0.109, 12.13);
    for (const y of [2.182, 4.173]) cube(panels[0], x, y, 91, 0.082, 2, 11.982);
  }
  const ink = basic(
    '#fff',
    paint(192, 1024, (c) => {
      c.fillStyle = '#283154';
      c.fillRect(0, 0, 192, 1024);
      c.fillStyle = '#f6f7ff';
      c.shadowColor = '#8baaff';
      c.shadowBlur = 11;
      c.font = '900 85px Microsoft YaHei,sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      Array.from('城中区风情港便民夜市').forEach((v, i) => c.fillText(v, 96, 93 + i * 93));
    }),
  );
  cube(gold, -33.565, 2.247, 85.306, 0.818, 4.494, 0.573);
  for (const sign of [-1, 1]) quad(ink, -33.565, 2.3, 85.306 + sign * 0.29, 0.728, 4.214, sign > 0 ? 0 : pi);
  for (const z of [85.454, 96.685]) {
    for (const x of [-33.494, -26.402]) {
      cube(dark, x, 3.137, z, 0.222, 6.274, 0.224);
      for (const d of [-1, 1]) rod(rib, [x, 4.635, z], [x + d * 1.34, high(x + d * 1.34) - 0.341, z], 0.08);
      cube(light, x, 4.931, z, 0.226, 0.113, 0.23);
    }
  }
  cube(dark, -30, 5.47, 85.464, 26.169, 0.416, 0.973);
  for (const y of [5.32, 5.601]) cube(light, -30, y, 84.969, 26.13, 0.041, 0.037);
  for (let j = 0; j < 13; j++) {
    if (j === 4) continue;
    const x = -42 + j * 2;
    const y = 4.258 + (j % 2) * 0.467;
    rod(dark, [x, y, 85.371], [x, 5.36, 85.371], 0.023);
    lamp(x, y, 85.371, j % 2 ? 0.561 : 0.791);
  }
  board('风 情 港', -30.011, 5.529, 84.79, 4.652, 0.819, pi, '#1a3142', '#ffdfa2');
  // The southern half is open to the river. Strings of lights hang
  // between the rear of the pavilion and the two awnings.
  for (let j = 0; j < 4; j++) {
    const z = 97.017 + j * 3.923;
    const anchor = (i: number): V => [-41.302 + i * 1.144, 4.78 - 0.688 * Math.sin((i * pi) / 20), z];
    for (let i = 0; i <= 20; i++) {
      const [x, h, t] = anchor(i);
      if (i > 0) rod(dark, anchor(i - 1), [x, h, t], 0.021);
      rod(dark, [x, h, t], [x, h - 0.137, t], 0.015);
      put(new T.SphereGeometry(0.091, 7, 4).translate(x, h - 0.151, t), i % 4 ? glow : lights[j]);
    }
    if (j === 0) continue;
    const [x, h] = anchor(20);
    rod(dark, [x, h, z], [x, 2.683, z], 0.044);
    if (j === 1 || j === 3) {
      rod(dark, anchor(0), [-41.302, 3.14, j === 1 ? 103.008 : 107.921], 0.037);
    } else {
      rod(dark, anchor(0), [-41.302, 3.148, 105.42], 0.037);
    }
  }
  for (const i of [0, 20]) rod(dark, [-41.302 + i * 1.144, 4.78, 97], [-41.302 + i * 1.144, 4.78, 108.786], 0.028);
}

function trolleys(k: GardenKit, signs: T.Material) {
  const { cube, quad, rod, put, pole, pool, dark, glow, pale, rail, ash, brick, wood, gold, light, amber, teal } = k;
  const cherry = std('#e9422f');
    const mint = std('#7fbd54');
    const peach = std('#ff8b8d');
  const ice = basic('#b0fdfc');
  const fruit = [cherry, mint, gold, peach, pale, rail];
  const swatches = [wood, teal, brick, cherry, rail];
  for (const [x, z, s, i] of nightCarts) {
    const [, , bg, ink, type] = stalls[i];
      const yaw = (s * pi) / 2;
    const cloth = swatches[(i * 3 + 3) % swatches.length];
    const white = i % 3 === 2 ? ice : glow;
    const to = (u: number, h: number, d: number): V => [x + s * d, h, z - u * s];
    const box = (m: T.Material, u: number, h: number, d: number, w: number, a: number, l: number) => {
      cube(m, ...to(u, h, d), w, a, l, yaw);
    };
    const oval = (m: T.Material, u: number, h: number, d: number, r: number, b = r) => {
      put(new T.SphereGeometry(r, 7, 5).scale(1, b / r, 1).translate(...to(u, h, d)), m);
    };
    for (const u of [-1, 1]) {
      for (const d of [-1, 1]) {
        put(
          new T.CylinderGeometry(0.181, 0.181, 0.096, 10)
            .rotateZ(pi / 2)
            .translate(...to(1.385 * u, 0.179, 0.786 * d)),
          dark,
        );
        box(ash, u * 1.365, 0.267, d * 0.772, 0.103, 0.204, 0.161);
        box(dark, u * 1.656, 1.68, d * 0.807, 0.089, 2.121, 0.097);
      }
      box(pale, u * 1.684, 0.642, 0, 0.083, 0.768, 1.83);
      box(white, u * 0.728, 2.31, 0.667, 1.349, 0.048, 0.079);
      box(cloth, u * 1.805, 2.581, 0, 0.097, 0.464, 2.24);
      quad(
        signs,
        x,
        2.58,
        z - u * s * 1.859,
        2.183,
        0.406,
        u * s > 0 ? pi : 0,
        0.244,
        0.124,
        (i % 4) * 0.25 + 0.003,
        1 - Math.floor(i / 4) * 0.25 - 0.128,
      );
      for (let j = 0; j < 3; j++) {
        const h = 1.326 + j * 0.263;
        box(ash, 1.24 * u, h, -0.564, 0.742, 0.04, 0.535);
        for (let b = 0; b < 3; b++) {
          const [a, y, c] = to(1.24 * u + (b - 1) * 0.216, h, -0.46);
          pole([peach, cherry, mint, pale, rail][(j + b + i) % 5], a, y, c, 0.207, 0.083);
          pole(pale, a, y + 0.205, c, 0.025, 0.086);
        }
      }
    }
    box(cloth, 0, 0.658, 0, 3.362, 0.827, 1.933);
    box(ash, 0, 1.105, 0, 3.493, 0.084, 2.026);
    box(white, 0, 0.891, 1.01, 3.293, 0.038, 0.059);
    box(ash, 0, 2.417, 0, 3.7, 0.126, 2.139);
    box(cloth, 0, 2.581, 0.97, 3.722, 0.478, 0.235);
    box(dark, 0, 2.581, -0.986, 3.728, 0.475, 0.233);
    for (const d of [-1, 1]) {
      quad(
        signs,
        ...to(0, 2.58, d * 1.118),
        3.649,
        0.451,
        yaw * d,
        0.247,
        0.121,
        (i % 4) * 0.25 + 0.001,
        1 - Math.floor(i / 4) * 0.25 - 0.127,
      );
      quad(
        signs,
        ...to(0, 0.602, d * 0.973),
        2.213,
        0.442,
        yaw * d,
        0.245,
        0.104,
        (i % 4) * 0.25 + 0.002,
        1 - Math.floor(i / 4) * 0.25 - 0.242,
      );
      for (let j = 0; j < 23; j++) box(j % 2 ? light : white, (j - 11) * 0.159, 2.344, d * 1.101, 0.032, 0.044, 0.034);
    }
    for (const u of [-1.202, 0, 1.202]) box(gold, u, 2.644, 0.884, 0.044, 0.398, 0.079);
    for (let j = 0; j < 3; j++) {
      const mid = (j - 1) * 1.063;
      const [middle, y, c] = to(mid, 1.155, 0.552);
      if (type === 0) {
        pole(brick, middle, y, c, 0.082, 0.394);
        pole(amber, middle, y + 0.08, c, 0.03, 0.313);
        pole(dark, middle, y + 0.095, c, 0.236, 0.243, 0.465);
        pole(i === 6 ? rail : cherry, middle, y + 0.313, c, 0.012, 0.428);
        rod(dark, [middle, y + 0.247, c], to(mid + 0.421, 1.723, 0.552), 0.031);
        for (let n = 0; n < 6; n++) oval(
            fruit[(n + i + j) % 6],
            mid + 0.248 * Math.sin(n * 1.047),
            y + 0.32,
            0.552 + 0.248 * Math.cos(n * 1.047),
            0.088,
            0.046,
          );
      } else if (type === 2) {
        box(dark, mid, 1.24, 0.513, 0.979, 0.186, 0.761);
        for (let a = 0; a < 7; a++) {
          const u = mid + (a - 3) * 0.135;
          rod(rail, to(u, 1.41, 0.079), to(u, 1.35, 0.99), 0.019);
          if (i === 4) rod(cherry, to(u, 1.416, 0.148), to(u, 1.37, 0.677), 0.058);
          else for (let b = 0; b < 4; b++) oval(i === 11 ? cherry : fruit[(a + b + j) % 2 ? 5 : 2], u, 1.398 - b * 0.011, 0.146 + b * 0.139, 0.061);
        }
      } else {
        box(type === 4 ? rail : ash, mid, 1.194, 0.551, 0.953, 0.098, 0.698);
        for (let a = 0; a < 4; a++) {
          for (let b = 0; b < 2; b++) {
            const u = mid + (a - 1.5) * 0.216;
            const d = 0.385 + b * 0.303;
            const mat = fruit[(j + b + i) % 6];
            if (type === 1) oval(mat, u, 1.336, d, 0.101, 0.128);
            else if (type === 3) {
              const p = to(u, 1.243, d);
              pole(mat, ...p, 0.253, 0.068, 0.096);
              pole(pale, p[0], 1.498, p[2], 0.024, 0.107);
              rod(cherry, to(u, 1.522, d), to(u - 0.038, 1.649, d), 0.013);
            } else {
              oval(pale, u, 1.349, d, 0.079, 0.122);
              oval(i === 12 ? pale : mat, u, 1.492, d, 0.101, 0.093);
              for (const side of [-1, 1]) {
                oval(mat, u + side * 0.046, 1.584, d, 0.027, 0.071);
                oval(dark, u + side * 0.039, 1.507, d + 0.091, 0.014);
              }
            }
          }
        }
      }
    }
    pool(x + s * 1.18, 0.031, z, 5.43, 4.37, i % 2 ? ink : bg);
  }
}

function court(k: GardenKit, signs: T.Material) {
  const { put, cube, quad, pole, rod, glow, amber, light, gold, pale, teal, wood, brick, dark, lamp, pool } = k;
  const grass = std('#284f53');
    const ruby = std('#97343c');
    const jade = std('#77c653');
    const pink = std('#e58787');
  const blue = basic('#7ae4fc');
    const lemon = std('#ffaf32');
  cube(wood, -39.836, 0.118, 105.506, 6.106, 0.236, 4.978);
  cube(grass, -39.836, 0.242, 105.506, 6.106, 0.041, 4.963);
  cube(teal, -42.576, 1.399, 105.472, 0.248, 2.818, 5.007);
  cube(ruby, -41.23, 3.163, 105.472, 2.943, 0.257, 5.036);
  cube(wood, -36.823, 0.338, 105.482, 0.268, 0.676, 4.903);
  cube(light, -36.823, 0.683, 105.482, 0.227, 0.025, 4.972);
  quad(signs, -39.74, 2.879, 105.47, 4.965, 0.621, pi / 2, 0.247, 0.124, 0.751, 0.121);
  cube(ruby, -39.837, 2.88, 105.46, 0.182, 0.66, 4.991);
  for (const side of [-1, 1]) {
    const z = 105.464 + side * 2.454;
    cube(wood, -39.621, 0.416, z, 5.75, 0.539, 0.182);
    cube(light, -39.62, 0.706, z, 5.83, 0.05, 0.168);
    cube(ruby, -41.302, 1.518, z, 0.219, 3.035, 0.198);
    lamp(-39.933, 2.284, z, 0.623);
    rod(glow, [-42.423, 0.354, z - side * 0.171], [-42.423, 2.796, z - side * 0.171], 0.048);

    for (let n = 0; n < 4; n++) put(
        new T.TorusGeometry(0.232, 0.028, 6, 22)
          .rotateY(pi / 2)
          .translate(-42.37, 1.103 + (n % 2) * 0.385, z - side * (0.539 + n * 0.462)),
        [amber, light, glow, blue][n],
      );
  }
  const sphere = (m: T.Material, x: number, y: number, z: number, w: number, h = w, d = w) => {
    put(new T.SphereGeometry(1, 14, 9).scale(w, h, d).translate(x, y, z), m);
  };
  for (const { x, z, id } of trinkets) {
    pole(gold, x, 0.263, z, 0.045, 0.214);
    pole(id % 2 ? teal : ruby, x, 0.308, z, 0.094, 0.181, 0.216);
    pole(glow, x, 0.398, z, 0.019, 0.213);
    put(new T.TorusGeometry(0.419, 0.012, 5, 32).rotateX(-pi / 2).translate(x, 0.276, z), id === 5 ? light : blue);
    if (!id) {
      cube(pale, x, 0.504, z, 0.169, 0.044, 0.543);
      for (const side of [-1, 1]) {
        const u = x + side * 0.106;
        put(new T.TorusGeometry(0.254, 0.029, 6, 18, pi).rotateY(-pi / 2).translate(u, 0.476, z), amber);
        for (const sign of [-1, 1]) cube(teal, u, 0.442, z + sign * 0.22, 0.074, 0.113, 0.071);
        for (let j = -3; j <= 3; j++) rod(gold, [u, 0.499, z + j * 0.054], [u, 0.722 - j * j * 0.006, z + j * 0.054], 0.01);
      }
      continue;
    }
    const head = id === 1 || id === 5 ? lemon : id === 4 ? brick : id === 2 ? jade : pale;
    sphere(head, x, 0.606, z, 0.193, 0.207, 0.201);
    for (const d of [-1, 1]) {
      if (id === 2 || id === 4) sphere(head, x + 0.023, 0.784, z + d * 0.13, 0.074, 0.081);
      if (id === 3) {
        sphere(pale, x, 0.854, z + d * 0.077, 0.059, 0.134, 0.058);
        sphere(pink, x + 0.039, 0.864, z + d * 0.077, 0.023, 0.098, 0.03);
      }
      const u = x + (id === 2 ? 0.09 : 0.182);
        const v = id === 2 ? 0.798 : 0.624;
      sphere(id === 4 ? glow : dark, u, v, z + d * (id === 2 ? 0.132 : 0.071), 0.022, 0.03, 0.024);
      sphere(pink, x + 0.149, 0.565, z + d * 0.109, 0.021, 0.019, 0.038);
    }
    sphere(dark, x + 0.191, 0.561, z, 0.009, 0.017, 0.047);
    if (id === 1) sphere(jade, x, 0.819, z + 0.064, 0.053, 0.026, 0.094);
    if (id === 5) {
      pole(gold, x, 0.775, z, 0.113, 0.105, 0.13);
      for (let j = 0; j < 5; j++) pole(
          light,
          x + 0.106 * Math.sin(j * pi * 0.4),
          0.872,
          z + 0.106 * Math.cos(j * pi * 0.4),
          0.093,
          0.049,
          0.002,
        );
    }
  }
  cube(glow, -40.087, 3.005, 105.473, 0.039, 0.048, 4.512);
  // A stack of hoops on the counter and a throwing line.
  for (let j = 0; j < 6; j++) put(
      new T.TorusGeometry(0.321, 0.024, 5, 25).rotateX(-pi / 2).translate(-36.909, 0.722 + j * 0.051, 107.461),
      j % 2 ? amber : blue,
    );
  cube(glow, -34.813, 0.024, 105.501, 0.036, 0.024, 3.916);
  for (const z of [103.566, 107.421]) cube(glow, -35.011, 0.025, z, 0.402, 0.025, 0.036);
  pool(-38.813, 0.045, 105.5, 9, 6, '#ff7648');
}

export function funfair(scene: T.Scene, ...args: Parameters<typeof mall>) {
  const k = gardenKit(...args);
    const signs = menus();
  shelter(k);
  trolleys(k, signs);
  court(k, signs);
  const ring = new T.TorusGeometry(0.352, 0.027, 7, 38).rotateX(-pi / 2);
  const held = new T.Mesh(ring, basic('#ff7725'));
  const cursor = new T.Mesh(ring, basic('#fffcf1'));
  const marker = basic('#ffd644');
  const awards = trinkets.map(({ x, z }) => {
    const mesh = new T.Mesh(ring, marker);
    mesh.position.set(x, 0.322, z);
    return mesh;
  });
  const dot = new T.SphereGeometry(0.034, 6, 4);
  const path = Array.from({ length: 10 }, () => new T.Mesh(dot, cursor.material));
  const all = [held, cursor, ...path, ...awards];
  all.forEach((o) => {
    o.visible = false;
    scene.add(o);
  });
  const hand = new T.Vector3();
  const origin = new T.Vector3();
  let visible = false;
  let lastThrow = -1;
  return (g: Game, b: Puppet | undefined) => {
    const f = g.hoops;
    if (
      !b ||
      g.mode === 'title' ||
      g.practice ||
      g.outing.role ||
      Math.abs(g.player.x + 39) > 33 ||
      Math.abs(g.player.z - 105) > 31
    ) {
      if (visible) all.forEach((o) => {
          o.visible = false;
        });
      visible = false;
      return;
    }
    visible = true;
    const aim = f.since >= 0;
    const flight = f.flight >= 0;
    const t = flight ? Math.min(1, (g.time - f.flight) / ringFlight) : 0;
    awards.forEach((r, i) => {
      r.visible = f.won.includes(i);
    });
    cursor.visible = aim;
    held.visible = aim || flight;
    path.forEach((o) => {
      o.visible = aim;
    });
    if (!held.visible) {
      lastThrow = -1;
      return;
    }
    const p = g.player;
    const pull = aim ? chargeRing(g.time - f.since) : 0;
    if (p.act === 'idle' && !p.riding && !p.jumping && !g.handsFull && !p.zipping) {
      b.arm.visible = false;
      b.offhand.visible = false;
      const release = flight ? Math.sin(Math.min(1, t * 2.1) * pi) * 0.47 + 0.64 : 0;
      const weight = t < 0.54 ? 1 : (1 - t) / 0.46;
      b.turn('RightArm', -0.358 + 0.792 * pull - release * 1.128, 0.148, 0.259, weight);
      b.turn('RightForeArm', -0.641 + 0.472 * pull + 0.265 * release, 0, -0.111, weight);
      b.turn('RightHand', 0.123, -0.663, 0, weight);
      b.turn('LeftArm', -0.604 + 0.35 * release, 0, 0.055, weight);
      b.turn('LeftForeArm', -0.777, 0, -0.149, weight);
      b.turn('Spine', 0.157 + 0.162 * pull, -0.297 * pull + 0.181 * release, 0, weight);
      b.turn('Head', 0.111 - 0.15 * pull, 0.24 * pull - 0.179 * release, 0, weight);
    }
    if (aim || lastThrow !== f.flight) {
      const bone = b.rig.get('RightHand');
      if (bone) bone.b.getWorldPosition(hand);
      else hand.set(f.x, 1.022, f.z - 0.271);
      origin.set(hand.x + 0.313 * Math.sin(p.yaw), hand.y + 0.018, hand.z - 0.313 * Math.cos(p.yaw));
      lastThrow = f.flight;
    }
    function place(o: T.Object3D, part: number) {
      const h = 4 * part * (1 - part) * 1.578;
      o.position.set(
        origin.x + (f.endX - origin.x) * part,
        origin.y * (1 - part) + 0.319 * part + h,
        origin.z + (f.endZ - origin.z) * part,
      );
    }
    place(held, t);
    held.rotation.z = flight ? Math.sin(t * pi) * 0.31 : 0.123;
    if (aim) {
      cursor.position.set(f.endX, 0.334, f.endZ);
      cursor.material.color.set(f.aim >= 0 ? '#54ffb2' : '#fffcf1');
      path.forEach((o, i) => place(o, 0.046 + ((g.time + i * 0.1) % 1) * 0.901));
    }
  };
}
