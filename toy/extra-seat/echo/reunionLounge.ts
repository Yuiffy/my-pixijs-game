import * as T from "three";
import {
  box,
  bright,
  glow,
  half,
  pi,
  plane,
  pool,
  scene,
  tube,
  withBatchTag,
} from "./art";
import {
  bone,
  bottle,
  bronze,
  coal,
  cord,
  cream,
  dusk,
  ellipse,
  gradient,
  grain,
  lacquer,
  metal,
  oak,
  orange,
  pick,
  potted,
  range,
  ring,
  shadowAt,
  silk,
  soft,
  solid,
  spindle,
  teacup,
  textPlate,
  turned,
  unlit,
  walnut,
  wine,
} from "./reunionCraft";
import { giftWrap } from "./reunionInk";
import { cushion } from "./reunionTextiles";

function teapot(x: number, y: number, z: number, s = 1) {
  const clay = 0x8d3f24;
  turned(
    x,
    y,
    z,
    [
      [0, 0],
      [0.084 * s, 0],
      [0.122 * s, 0.047 * s],
      [0.11 * s, 0.122 * s],
      [0.073 * s, 0.136 * s],
      [0.077 * s, 0.15 * s],
      [0.041 * s, 0.165 * s],
      [0, 0.165 * s],
    ],
    clay,
    20,
  );
  spindle(x, y + 0.177 * s, z, 0.019 * s, 0.029 * s, bronze, 10);
  ring(x, y + 0.141 * s, z, 0.078 * s, 0.004 * s, bronze, 0, half, 16);
  ring(
    x,
    y + 0.092 * s,
    z - 0.123 * s,
    0.044 * s,
    0.012 * s,
    clay,
    half,
    0,
    15,
  );
  cord(
    0.019 * s,
    clay,
    [
      [x, y + 0.047 * s, z + 0.091 * s],
      [x, y + 0.079 * s, z + 0.151 * s],
      [x, y + 0.151 * s, z + 0.176 * s],
      [x, y + 0.162 * s, z + 0.193 * s],
    ],
    7,
  );
}
function teaService(x: number, y: number, z: number) {
  soft(x, y + 0.031, z, 0.486, 0.063, 0.858, lacquer, 0.026, 2);
  box(x, y + 0.056, z, 0.436, 0.016, 0.804, coal);
  for (let j = -6; j <= 6; j++) {
    box(x, y + 0.064, z + j * 0.058, 0.404, 0.016, 0.048, walnut, 2);
  }
  teapot(x, y + 0.074, z - 0.129);
  for (let i = -1; i <= 1; i++) {
    for (let j = 0; j < 2; j++) {
      teacup(
        x + i * 0.118,
        y + 0.074,
        z + 0.146 + j * 0.139,
        0.042,
        0.053,
        cream,
        0xbd6a22,
      );
    }
  }
}
function standLamp(x: number, z: number) {
  solid(x, z, 0.501, 0.502, 1.67);
  spindle(x, 0.043, z, 0.229, 0.071, lacquer, 24);
  spindle(x, 0.702, z, 0.031, 1.369, bronze, 12);
  for (const y of [0.127, 0.871, 1.267]) {
    spindle(x, y, z, 0.05, 0.041, bronze, 16);
  }
  spindle(x, 1.506, z, 0.037, 0.563, bronze, 14);
  for (const y of [1.264, 1.744]) {
    ring(x, y, z, 0.223, 0.02, bronze, 0, half, 24);
  }
  const paper = unlit(192, 256, (c, w, h) => {
    gradient(
      c,
      0,
      0,
      w,
      h,
      ["#b97234", "#f1b061", "#fddba2", "#f6b45f", "#be7133"],
      true,
    );
    for (let i = 0; i < w; i += 12) {
      c.fillStyle = "#80502364";
      c.fillRect(i, 0, 2, h);
    }
    grain(c, w, h, 6100, 0.133);
  });
  const globe = new T.Mesh(
    new T.CylinderGeometry(0.222, 0.222, 0.477, 24),
    paper,
  );
  globe.position.set(x, 1.501, z);
  scene.add(globe);
  pool(x, 1.439, z, 0xffb069, 2.091, 3.103);
  glow(x, 1.552, z, 0xff9c33, 1.012, 1.552, 0.29);
}
function lounge() {
  const x = 107.978;
  const z = 58.66;
  const couch = 0x935e42;
  solid(x, z, 0.871, 3.976, 1.191);
  box(x, 0.25, z, 0.83, 0.311, 3.875, lacquer, 2);
  soft(x + 0.286, 0.727, z, 0.21, 0.769, 3.862, couch, 0.046);
  box(x + 0.297, 1.155, z, 0.217, 0.099, 3.871, walnut, 2);
  for (const s of [-1, 1]) {
    soft(x, 0.534, z + s * 1.889, 0.817, 0.426, 0.167, couch, 0.061);
    box(x, 0.372, z + s * 1.881, 0.864, 0.044, 0.176, bronze);
    for (const q of [-1, 1]) {
      box(x + q * 0.331, 0.107, z + s * 1.786, 0.063, 0.186, 0.071, bronze);
    }
    standLamp(x - 0.113, z + s * 2.499);
    cushion(
      x - 0.131,
      0.725,
      z + s * 1.303,
      0.535,
      0.479,
      0.19,
      s < 0 ? 0xab5735 : 0x3d5b55,
      -half + 0.329 * s,
      -0.241,
      0.15 * s,
      0xbda87a,
    );
  }
  for (let i = -1; i <= 1; i++) {
    soft(x - 0.091, 0.463, z + i * 1.165, 0.726, 0.201, 1.137, 0xdaa775, 0.09);
    soft(
      x + 0.174,
      0.806,
      z + i * 1.165,
      1.139,
      0.593,
      0.223,
      0xd4a073,
      0.081,
      5,
      -half,
      -0.123,
    );
  }
  shadowAt(x, z, 1.927, 5.063);
  const table = 106.224;
  solid(table, z, 0.911, 2.461, 0.562);
  box(table, 0.479, z, 0.833, 0.112, 2.406, lacquer, 2);
  box(table, 0.558, z, 0.83, 0.046, 2.396, oak, 2);
  box(table, 0.586, z, 0.764, 0.011, 2.325, 0x8e5633, 2);
  for (const q of [-1, 1]) {
    for (const t of [-1, 1]) {
      const x0 = table + q * 0.331;
      const z0 = z + t * 1.069;
      box(x0, 0.232, z0, 0.087, 0.445, 0.087, lacquer, 2);
      box(x0, 0.051, z0, 0.094, 0.09, 0.094, bronze);
    }
  }
  shadowAt(table, z, 1.734, 3.625);
  teaService(table, 0.593, z + 0.15);
  turned(
    table,
    0.6,
    z - 0.731,
    [
      [0, 0],
      [0.147, 0],
      [0.207, 0.05],
      [0.201, 0.068],
      [0, 0.036],
    ],
    dusk,
    18,
  );
  for (let i = -1; i <= 1; i++) {
    for (let j = 0; j < 2; j++) {
      orange(table + i * 0.085, 0.689, z - 0.764 + j * 0.089, 0.044);
    }
  }
  box(table, 0.608, z + 0.884, 0.351, 0.028, 0.269, 0xa03027, 5, 0.181);
  box(table, 0.631, z + 0.884, 0.337, 0.017, 0.255, cream, 5, 0.181);
  box(table, 0.649, z + 0.884, 0.349, 0.022, 0.262, wine, 5, 0.181);
  box(table, 0.664, z + 0.894, 0.217, 0.006, 0.052, bronze, 5, 0.181);
}
function fortuneTree(x: number, z: number) {
  solid(x, z, 0.837, 0.825, 1.621);
  shadowAt(x, z, 1.795, 1.676);
  turned(
    x,
    0.02,
    z,
    [
      [0, 0],
      [0.258, 0],
      [0.314, 0.114],
      [0.359, 0.49],
      [0.386, 0.513],
      [0.382, 0.588],
      [0.347, 0.587],
      [0.343, 0.489],
      [0, 0.487],
    ],
    wine,
    24,
  );
  for (const y of [0.121, 0.534, 0.589]) {
    ring(x, y, z, y === 0.121 ? 0.321 : 0.383, 0.013, bronze, 0, half, 23);
  }
  spindle(x, 0.517, z, 0.341, 0.015, 0x301914, 24);
  tube(x, 0.514, z, x - 0.061, 1.463, z - 0.039, 0.049, walnut);
  for (let j = 0; j < 28; j++) {
    const angle = j * 2.399;
    const dx = Math.sin(angle);
    const dz = Math.cos(angle);
    const r = 0.42 * Math.cos((j - 10) * 0.064) + range(-0.037, 0.093);
    const y = 0.857 + j * 0.035 + range(-0.053, 0.053);
    const xx = x + r * dx;
    const zz = z + r * dz;
    tube(
      x - 0.022,
      Math.max(0.637, y * 0.73),
      z - 0.017,
      xx,
      y,
      zz,
      0.012,
      0x4e3820,
    );
    for (let i = -1; i <= 1; i++) {
      const a = angle + 0.87 * i;
      ellipse(
        xx + 0.063 * Math.sin(a),
        y + 0.074,
        zz + 0.063 * Math.cos(a),
        0.107,
        0.045,
        0.287,
        pick([0x3c622f, 0x39632c, 0x53662b, 0x4d7934]),
        a,
        0.371,
        0.238 * i,
        6,
      );
    }
    if (j % 3 !== 0) {
      orange(xx + 0.072 * dx, y - 0.013, zz + 0.072 * dz, 0.037);
    }
    if (j % 7 === 1) {
      const a = angle - 0.14;
      tube(xx, y, zz, xx, y - 0.164, zz, 0.004, bronze);
      box(xx, y - 0.211, zz, 0.096, 0.143, 0.016, wine, 5, a, -0.091);
      box(xx, y - 0.19, zz, 0.052, 0.047, 0.021, bronze, 5, a, 0.741);
    }
  }
}
function gift(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  ry: number,
  tone: number,
) {
  box(x, y + h * 0.478, z, w, h * 0.956, d, tone, 5, ry);
  box(x, y + h * 0.865, z, w + 0.009, h * 0.269, d + 0.013, tone, 5, ry);
  box(x, y + h * 0.754, z, w + 0.012, 0.019, d + 0.017, bronze, 5, ry);
  box(x, y + h * 0.511, z, 0.037, h + 0.004, d + 0.022, 0xc58a48, 5, ry);
  box(x, y + h * 0.508, z, w + 0.018, h + 0.006, 0.036, 0xba773c, 5, ry);
  for (const side of [-1, 1]) {
    ellipse(
      x + side * 0.052,
      y + h + 0.04,
      z,
      0.112,
      0.041,
      0.04,
      0xdb9757,
      ry,
      0,
      side * 0.228,
      9,
    );
  }
}
const prints = new Map<number, T.MeshBasicMaterial>();
function giftBag(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: number,
) {
  box(x, y + h * 0.5, z, w, h, d, color);
  box(x, y + h + 0.003, z, w - 0.028, 0.004, d - 0.027, 0x431914);
  for (const side of [-1, 1]) {
    const v = z + side * (d * 0.5 + 0.008);
    cord(
      0.008,
      bronze,
      [
        [x - w * 0.218, y + h * 0.898, v - side * 0.005],
        [x - w * 0.203, y + h + 0.079, v],
        [x, y + h + 0.117, v],
        [x + w * 0.203, y + h + 0.084, v],
        [x + w * 0.218, y + h * 0.898, v - side * 0.005],
      ],
      11,
    );
  }
  if (!prints.has(color)) {
    prints.set(
      color,
      unlit(256, 352, (c) => giftWrap(c, color === 0x892823)),
    );
  }
  plane(prints.get(color)!, x, y + h * 0.5, z - d * 0.5 - 0.002, w, h, pi);
}
// Someone has set the next generation's shoes out before there is a child.
// The pair is small enough to be missed while taking the direct exit.
function tigerShoes(x: number, z: number) {
  const red = 0xbb2419;
  const gold = 0xdfac52;
  const base = 0.949;
  box(x, base + 0.023, z, 0.441, 0.049, 0.346, wine);
  for (const s of [-1, 1]) {
    box(x + s * 0.214, base + 0.065, z, 0.017, 0.127, 0.347, red);
    box(x, base + 0.066, z + s * 0.164, 0.424, 0.129, 0.018, wine);
    box(x, base + 0.121, z + s * 0.166, 0.436, 0.009, 0.019, gold);
  }
  box(x, base + 0.084, z, 0.409, 0.069, 0.314, silk);
  box(x, base + 0.245, z + 0.175, 0.443, 0.338, 0.046, wine, 5, 0, 0, 0.194);
  box(x, base + 0.245, z + 0.149, 0.408, 0.304, 0.01, 0xb57945, 5, 0, 0, 0.194);
  for (const s of [-1, 1]) {
    const px = x + s * 0.096;
    const py = base + 0.137;
    ellipse(px, py, z, 0.149, 0.042, 0.214, cream, 0, 0, 0, 11);
    ellipse(px, py + 0.044, z, 0.136, 0.098, 0.214, red, 0, 0, 0, 12);
    ellipse(
      px,
      py + 0.074,
      z + 0.05,
      0.125,
      0.063,
      0.113,
      0xc53821,
      0,
      0,
      0,
      11,
    );
    ellipse(
      px,
      py + 0.102,
      z + 0.04,
      0.094,
      0.022,
      0.084,
      0x4e1919,
      0,
      0,
      0,
      9,
    );
    const toe = z - 0.061;
    ellipse(px, py + 0.08, toe, 0.149, 0.114, 0.114, red, 0, 0, 0, 12);
    for (const q of [-1, 1]) {
      const eye = px + q * 0.032;
      ellipse(
        px + 0.047 * q,
        py + 0.127,
        toe,
        0.043,
        0.044,
        0.028,
        gold,
        0,
        0,
        0,
        8,
      );
      ellipse(
        eye,
        py + 0.092,
        toe - 0.048,
        0.047,
        0.049,
        0.018,
        cream,
        0,
        0,
        0,
        9,
      );
      ellipse(
        eye,
        py + 0.095,
        toe - 0.057,
        0.025,
        0.031,
        0.014,
        coal,
        0,
        0,
        0,
        8,
      );
      ellipse(
        px + q * 0.016,
        py + 0.057,
        toe - 0.054,
        0.042,
        0.031,
        0.016,
        gold,
        0,
        0,
        0,
        8,
      );
    }
    ellipse(px, py + 0.067, toe - 0.063, 0.023, 0.017, 0.008, coal, 0, 0, 0, 8);
    // 王 embroidery and whiskers on the tiger's face.
    box(px, py + 0.119, toe - 0.043, 0.005, 0.027, 0.011, gold);
    for (let j = -1; j <= 1; j++) {
      box(
        px,
        py + 0.119 + j * 0.012,
        toe - 0.045 + j * 0.002,
        j === 0 ? 0.022 : 0.032,
        0.004,
        0.009,
        gold,
      );
    }
    for (const q of [-1, 1]) {
      ellipse(
        px + 0.047 * q,
        py + 0.127,
        toe - 0.012,
        0.024,
        0.025,
        0.008,
        wine,
        0,
        0,
        0,
        7,
      );
      ellipse(
        px + 0.032 * q + 0.004,
        py + 0.101,
        toe - 0.063,
        0.008,
        0.009,
        0.004,
        cream,
        0,
        0,
        0,
        6,
      );
      for (let k = -1; k <= 1; k += 2) {
        tube(
          px + q * 0.026,
          py + 0.061,
          toe - 0.059,
          px + q * 0.066,
          py + 0.064 + k * 0.008,
          toe - 0.039,
          0.0021,
          cream,
        );
      }
    }
  }
}
function gifts(x: number, z: number) {
  const w = 3.251;
  solid(x, z, w, 0.749, 1.249);
  shadowAt(x, z, 4.73, 1.543);
  box(x, 0.486, z, w - 0.074, 0.823, 0.59, lacquer, 2);
  box(x, 0.913, z, w, 0.061, 0.647, walnut, 2);
  box(x, 0.889, z, w + 0.014, 0.026, 0.655, bronze);
  for (let i = -2; i <= 2; i++) {
    const pos = x + 0.622 * i;
    box(pos, 0.489, z - 0.302, 0.592, 0.696, 0.045, 0x793e24, 2);
    box(pos, 0.637, z - 0.341, 0.227, 0.039, 0.05, bronze);
  }
  if (x < 100) {
    giftBag(x - 0.926, 0.949, z, 0.508, 0.717, 0.239, 0x892823);
    giftBag(x - 0.365, 0.949, z, 0.427, 0.591, 0.227, 0xc5a26c);
    gift(x + 0.194, 0.949, z, 0.454, 0.204, 0.421, -0.183, 0xba3629);
    gift(x + 0.201, 1.165, z, 0.398, 0.151, 0.347, 0.214, 0x96522c);
    gift(x + 0.736, 0.949, z, 0.492, 0.307, 0.386, 0.054, 0xb63a23);
    potted(x + 1.313, 0.948, z, 0.362, 10, 0xb8936d);
  } else {
    potted(x - 1.12, 0.948, z, 0.389, 11, 0x8c5444);
    gift(x - 0.531, 0.949, z, 0.46, 0.317, 0.394, 0.047, 0x802b19);
    gift(x - 0.509, 1.291, z, 0.403, 0.123, 0.326, -0.065, 0xbb723b);
    tigerShoes(x + 0.024, z - 0.055);
    giftBag(x + 0.692, 0.949, z, 0.488, 0.629, 0.249, 0x892823);
    giftBag(x + 1.18, 0.949, z, 0.364, 0.493, 0.23, 0x845538);
  }
  gift(x - 1.984, 0.011, z, 0.498, 0.293, 0.44, 0.19, 0x932b25);
  gift(x - 2.042, 0.32, z, 0.411, 0.204, 0.373, 0.167, 0xb87a52);
  solid(x - 2.036, z, 0.495, 0.554, 0.519);
}
function coatRail(x: number, z: number) {
  solid(x, z, 1.831, 0.582, 1.81);
  for (const s of [-1, 1]) {
    const x0 = x + s * 0.81;
    box(x0, 0.031, z, 0.187, 0.034, 0.567, bronze);
    tube(x0, 0.04, z, x0, 1.905, z, 0.026, bronze);
    spindle(x0, 1.91, z, 0.043, 0.047, lacquer, 12);
  }
  tube(x - 0.81, 1.894, z, x + 0.81, 1.894, z, 0.023, bronze);
  for (let j = -1; j <= 1; j++) {
    const x0 = x + j * 0.471;
    cord(
      0.007,
      bronze,
      [
        [x0 - 0.044, 1.879, z],
        [x0 - 0.01, 1.941, z],
        [x0 + 0.05, 1.921, z],
        [x0, 1.813, z],
        [x0, 1.754, z],
      ],
      8,
    );
    const tone = pick([0x1f3345, 0x7e443c, 0x3a4537, 0x453e33]);
    const y = 1.241 + j * 0.043;
    soft(x0, y, z, 0.431, 0.953, 0.243, tone, 0.086, 5, 0.186);
    soft(x0, 1.679, z + 0.034, 0.303, 0.196, 0.187, 0x392c24, 0.061, 5, 0.186);
    for (const s of [-1, 1]) {
      soft(
        x0 + s * 0.226,
        y + 0.036,
        z - 0.021,
        0.107,
        0.743,
        0.185,
        tone,
        0.043,
        5,
        0.186,
        0.034,
        s * 0.081,
      );
    }
    for (let n = 0; n < 4; n++) {
      ellipse(
        x0,
        1.47 - n * 0.123,
        z - 0.122,
        0.024,
        0.027,
        0.021,
        bronze,
        0,
        0,
        0,
        6,
      );
    }
  }
}
function counterBar() {
  const x = 91.446;
  const z = 58.691;
  solid(x, z, 0.746, 5.763, 1.763);
  box(x, 0.466, z, 0.676, 0.863, 5.719, 0x9b6743, 2);
  box(x, 0.948, z, 0.748, 0.089, 5.773, 0xd5bc91, 1);
  for (let i = -4; i <= 4; i++) {
    box(x + 0.355, 0.491, z + i * 0.618, 0.049, 0.756, 0.58, 0x7a3e2c, 2);
    box(x + 0.389, 0.682, z + i * 0.618, 0.043, 0.031, 0.264, bronze);
  }
  // Staggered service racks, wine cooler, biscuit tins and spare tea sets.
  for (const y of [1.42, 1.816, 2.212, 2.611]) {
    box(x - 0.122, y, z + 0.114, 0.371, 0.034, 2.484, oak, 2);
    box(x + 0.071, y, z + 0.114, 0.017, 0.058, 2.487, bronze);
  }
  for (const s of [-1, 1]) {
    box(
      x - 0.128,
      2.024,
      z + 0.114 + s * 1.233,
      0.352,
      1.211,
      0.042,
      lacquer,
      2,
    );
  }
  for (let j = -1; j <= 1; j++) {
    const y = 1.446 + (j + 1) * 0.394;
    const count = j === 0 ? 8 : 11;
    for (let i = 0; i < count; i++) {
      const z0 = z - 0.973 + i * (2.237 / count);
      if (j === 0) {
        spindle(
          x - 0.068,
          y + 0.112,
          z0,
          0.093,
          0.225,
          i % 2 ? wine : dusk,
          12,
        );
        spindle(x - 0.068, y + 0.242, z0, 0.096, 0.037, bronze, 14);
      } else {
        const shade = pick([0x4f2b1b, 0x295044, 0x693323, 0x5a311e]);
        bottle(x - 0.063, y, z0, 0.288, 0.051, shade, bronze);
        spindle(x - 0.063, y + 0.118, z0, 0.053, 0.08, i % 3 ? bone : wine, 12);
      }
    }
  }
  soft(x, 0.989 + 1.266 * 0.5, z + 2.023, 0.603, 1.266, 1.187, coal, 0.051);
  const cooler = unlit(288, 384, (c, w, h) => {
    gradient(c, 0, 0, w, h, ["#131815", "#354549", "#293135"]);
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 7; i++) {
        const xx = 11 + 39 * i;
        const yy = 24 + j * 91;
        const color = pick(["#76422e", "#638783", "#6b6b45"]);
        c.fillStyle = color;
        c.fillRect(xx, yy + 11, 27, 47);
        c.fillRect(xx + 7, yy, 12, 14);
        c.fillStyle = "#c4a874";
        c.fillRect(xx + 5, yy - 2, 16, 7);
        c.fillStyle = pick(["#963334", "#a38d56", "#8a7852"]);
        c.fillRect(xx, yy + 26, 27, 19);
      }
      c.fillStyle = "#1d2326";
      c.fillRect(0, 85 + j * 91, w, 9);
    }
    gradient(c, 0, 0, w, h, [
      "#b5dce557",
      "#92babc05",
      "#12304067",
      "#a0bbcc50",
    ]);
  });
  plane(cooler, x + 0.304, 1.667, z + 2.021, 1.07, 0.997, half);
  for (const t of [-1, 1]) {
    box(x + 0.318, 1.672, z + 2.029 + t * 0.038, 0.037, 0.997, 0.038, metal);
    box(x + 0.351, 1.674, z + 2.029 + t * 0.078, 0.067, 0.367, 0.027, silk);
  }
  // Stainless wash-up sink with a hooked mixer and a row of stacked plates.
  const q = z - 1.943;
  box(x, 0.999, q, 0.543, 0.018, 0.873, metal);
  box(x, 1.013, q, 0.456, 0.016, 0.763, coal);
  box(x, 1.023, q, 0.388, 0.012, 0.684, 0x566161);
  cord(
    0.019,
    metal,
    [
      [x - 0.274, 1.013, q],
      [x - 0.265, 1.293, q],
      [x - 0.181, 1.357, q],
      [x - 0.092, 1.319, q],
      [x - 0.091, 1.255, q],
    ],
    9,
  );
  bottle(x - 0.131, 1, q - 0.55, 0.224, 0.049, 0x477257, coal);
  for (let j = -1; j <= 1; j++) {
    const stack = 58.516 + j * 0.457;
    for (let k = 0; k < 4 + j; k++) {
      spindle(x, 1.021 + k * 0.036, stack, 0.149, 0.032, bone, 16);
      ring(x, 1.039 + k * 0.036, stack, 0.149, 0.005, bronze, 0, half, 16);
    }
  }
  const station = 93.702;
  solid(station, z, 0.617, 3.711, 1.181);
  box(station, 0.489, z, 0.561, 0.829, 3.64, lacquer, 2);
  box(station, 0.922, z, 0.624, 0.071, 3.723, oak, 2);
  for (let i = -2; i <= 2; i++) {
    box(station - 0.295, 0.702, z + i * 0.657, 0.049, 0.28, 0.63, walnut, 2);
    box(station - 0.319, 0.746, z + i * 0.657, 0.042, 0.026, 0.296, bronze);
  }
  teaService(station, 0.961, z - 0.721);
  for (const s of [-1, 1]) {
    const p = z + 0.842 + s * 0.346;
    turned(
      station,
      0.961,
      p,
      [
        [0, 0],
        [0.25, 0],
        [0.283, 0.035],
        [0.283, 0.057],
        [0.238, 0.137],
        [0.055, 0.186],
        [0, 0.186],
      ],
      metal,
      20,
    );
    ring(station, 1.141, p, 0.049, 0.011, bronze, half, 0, 14);
  }
  for (const p of [56.159, 58.644, 61.124]) {
    pool(92.313, 2.599, p, 0xffdaa3, 1.941, 3.449);
    box(92.519, 3.332, p, 0.813, 0.083, 0.316, bronze);
    for (const t of [-1, 1]) {
      tube(
        92.518 + t * 0.281,
        3.342,
        p,
        92.518 + t * 0.281,
        4.092,
        p,
        0.011,
        bronze,
      );
    }
    plane(bright(0xffe0ad), 92.519, 3.283, p, 0.758, 0.257, 0, 0, half);
  }
}
function trolley(x: number, z: number) {
  solid(x, z, 0.644, 1.394, 1.048);
  shadowAt(x, z, 1.36, 2.383);
  for (const s of [-1, 1]) {
    for (const q of [-1, 1]) {
      const xx = x + s * 0.284;
      const zz = z + q * 0.569;
      tube(xx, 0.16, zz, xx, 0.946, zz, 0.017, metal);
      ring(xx, 0.094, zz, 0.049, 0.024, coal, half, 0, 12);
    }
  }
  for (const y of [0.185, 0.532, 0.876]) {
    box(x, y, z, 0.612, 0.034, 1.189, oak, 2);
    for (const a of [-1, 1]) {
      box(x + 0.302 * a, y + 0.043, z, 0.022, 0.067, 1.201, bronze);
    }
  }
  tube(x - 0.297, 0.941, z + 0.573, x + 0.297, 0.941, z + 0.573, 0.023, metal);
  for (let i = -1; i <= 1; i++) teapot(x, 0.903, z + i * 0.373, 0.826);
  for (let i = -1; i <= 1; i++) {
    box(x, 0.653, z + i * 0.361, 0.48, 0.211, 0.317, cream, 5, 0.051 * i);
  }
}
export function loungeAndPantry() {
  withBatchTag("reunion-lounge", lounge);
  withBatchTag("reunion-pantry", counterBar);
  fortuneTree(107.087, 53.542);
  fortuneTree(107.056, 63.755);
  withBatchTag("reunion-gifts", () => {
    gifts(95.227, 65.947);
    gifts(104.648, 65.951);
  });
  coatRail(95.324, 51.316);
  withBatchTag("reunion-pantry", () => {
    trolley(92.198, 53.732);
    trolley(92.126, 63.121);
  });
  // Red-paper receipts mark the seating assignment in the side bay.
  textPlate(
    91.191,
    1.873,
    53.517,
    1.143,
    0.361,
    half,
    "春 茗 阁",
    "#ebcb9c",
    "#46271d",
  );
  textPlate(
    91.191,
    1.557,
    53.517,
    0.861,
    0.133,
    half,
    "备 餐 间",
    "#bf9767",
    "#30221b",
  );
  pool(92.025, 2.124, 53.441, 0xe7c185, 1.221, 3.133);
  pool(92.142, 2.397, 63.957, 0xf3cbad, 1.531, 3.482);
}
