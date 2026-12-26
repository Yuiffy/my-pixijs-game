import { cubes } from "./afterHours";
import { cloth, oak, on, shell, steel, velvet, type Room } from "./hoursKit";

const jade = 0x1f4941;
const brass = 0xc99a55;
const pale = 0xe8d7b8;
const dark = 0x432a24;
const gold = 0xffdc95;

// A pair of staged, open models. From the aisle they seem identical;
// in the smaller room the desk has already been replaced by a cot.
function flats(k: Room, s: number) {
  const q = cubes[0];
  const x = q.x * s;
  const { z } = q;
  const inlay = s > 0 ? 0xc0a78c : 0xa5b9ac;
  k.light(x, z, s > 0 ? 0xffcd89 : 0xaee6d9, 3.15, 0.8);
  k.shade(x, z, 4.61, 3.31, 0.96);
  k.box(x, 0.399, z, 3.236, 0.795, 2.087, jade, shell);
  for (const y of [0.063, 0.16, 0.71, 0.793]) {
    k.box(x, y, z, 3.297, 0.024, 2.119, brass, steel);
  }
  for (const t of [-1, 1]) {
    for (let i = -6; i <= 6; i++) {
      k.box(x + t * 1.621, 0.433, z + i * 0.136, 0.019, 0.474, 0.029, brass, steel);
    }
    for (let i = -10; i <= 10; i++) {
      k.box(x + i * 0.148, 0.433, z + t * 1.046, 0.036, 0.467, 0.021, 0x795734, steel);
    }
  }
  k.box(x, 0.749, z, 3.303, 0.017, 2.136, 0xffbd65, on);
  k.box(x, 0.833, z, 3.464, 0.069, 2.256, 0x43372e, shell);
  k.box(x, 0.873, z, 3.396, 0.017, 2.208, brass, steel);
  k.box(x, 0.885, z, 3.17, 0.021, 1.996, inlay, oak);
  const bx = x + 0.915 * s;
  const cx = x + 0.878 * s;
  const lounge = x - 0.718 * s;
  // Low edges on the model, leaving sightlines to the other displays.
  k.box(x + s * 1.568, 1.042, z, 0.045, 0.299, 1.992, pale, shell);
  k.box(x - s * 1.568, 0.941, z, 0.045, 0.096, 1.992, pale, shell);
  k.box(x - s * 1.568, 0.993, z, 0.053, 0.009, 1.605, brass, steel);
  for (const t of [-1, 1]) {
    k.box(x - s * 1.568, 1.091, z + 0.89 * t, 0.045, 0.205, 0.211, pale, shell);
  }
  k.box(x, 1.058, z + 0.97, 3.122, 0.328, 0.048, pale, shell);
  k.box(x + 0.249 * s, 1.05, z + 0.48, 0.052, 0.314, 0.973, pale, shell);
  k.box(x + 0.251 * s, 1.025, z - 0.722, 0.056, 0.259, 0.459, pale, shell);
  k.box(x + 1.039 * s, 1.04, z - 0.151, 1.01, 0.298, 0.046, pale, shell);
  k.box(bx, 0.917, z + 0.427, 1.099, 0.041, 0.944, 0xaf8b65, cloth);
  k.box(bx, 1.006, z + 0.462, 0.689, 0.152, 0.806, dark, oak);
  k.box(bx, 1.118, z + 0.452, 0.703, 0.079, 0.805, 0xfff3d1, cloth);
  k.box(bx, 1.136, z + 0.883, 0.735, 0.389, 0.083, 0x764531, velvet);
  k.box(bx, 1.163, z + 0.257, 0.721, 0.044, 0.189, jade, cloth);
  for (const j of [-1, 1]) {
    k.orb(bx + 0.163 * j, 1.205, z + 0.757, 0.324, 0.101, 0.176, pale, cloth, 0.029 * j, -0.15);
    k.box(bx + 0.471 * j, 1.023, z + 0.747, 0.181, 0.231, 0.23, dark, oak);
    k.cyl(bx + 0.471 * j, 1.215, z + 0.747, 0.013, 0.161, brass, steel);
    k.vase(bx + 0.471 * j, 1.298, z + 0.747, 0.062, 0.109, gold, on);
  }
  if (s > 0) {
    k.box(cx, 0.982, z - 0.565, 0.711, 0.135, 0.384, dark, oak);
    k.box(cx, 1.081, z - 0.565, 0.692, 0.073, 0.371, pale, cloth);
    k.orb(cx + 0.185, 1.139, z - 0.565, 0.203, 0.086, 0.254, 0xf5e0ce, cloth);
    for (const t of [-1, 1]) {
      k.box(cx + t * 0.342, 1.147, z - 0.565, 0.028, 0.323, 0.429, 0xae7c4f, oak);
      k.box(cx, 1.263, z - 0.565 + t * 0.195, 0.717, 0.027, 0.027, 0xae7c4f, oak);
      for (let i = -4; i <= 4; i++) {
        k.box(cx + i * 0.068, 1.141, z - 0.565 + t * 0.195, 0.013, 0.239, 0.014, 0xe6b888, oak);
      }
    }
    for (const i of [0, 1, 2]) {
      k.box(
        cx + 0.467,
        1.044 + i * 0.072,
        z - 0.34,
        0.093,
        0.072,
        0.094,
        [0xa74d3a, jade, brass][i],
        oak,
        i * 0.076,
      );
    }
  } else {
    k.box(cx, 1.157, z - 0.42, 0.883, 0.032, 0.364, dark, oak);
    for (const j of [-1, 1]) k.box(cx + j * 0.367, 1.027, z - 0.42, 0.074, 0.26, 0.35, 0x804b2f, oak);
    k.box(cx, 1.312, z - 0.36, 0.367, 0.228, 0.023, 0x1b2d2b, shell);
    k.box(cx, 1.213, z - 0.36, 0.023, 0.08, 0.03, 0x3f4d51, steel);
    k.box(cx, 1.179, z - 0.504, 0.309, 0.01, 0.09, pale, shell);
    k.cyl(cx, 0.983, z - 0.804, 0.029, 0.156, brass, steel);
    k.cyl(cx, 1.07, z - 0.804, 0.127, 0.053, jade, cloth);
    k.box(cx, 1.138, z - 0.924, 0.255, 0.214, 0.034, jade, velvet);
  }
  k.box(lounge, 0.907, z + 0.343, 1.335, 0.021, 1.117, jade, cloth);
  k.box(lounge, 1.044, z + 0.619, 0.995, 0.223, 0.411, 0xc59874, velvet);
  k.box(lounge, 1.161, z + 0.801, 1.036, 0.339, 0.125, 0x905d3a, cloth);
  for (const j of [-1, 0, 1]) {
    k.box(lounge + 0.329 * j, 1.143, z + 0.558, 0.317, 0.084, 0.295, pale, velvet);
    k.orb(lounge + 0.322 * j, 1.243, z + 0.686, 0.31, 0.237, 0.136, inlay, cloth, 0, -0.146);
  }
  k.cyl(lounge, 0.981, z + 0.048, 0.115, 0.139, brass, steel);
  k.cyl(lounge, 1.056, z + 0.048, 0.223, 0.032, 0x452e27, shell);
  k.orb(lounge, 1.086, z + 0.048, 0.135, 0.045, 0.124, 0xdfbb86, shell);
  for (const i of [-1, 0, 1]) {
    k.orb(lounge + i * 0.036, 1.121, z + 0.059, 0.039, 0.039, 0.039, 0xd8622e, shell);
  }
  // Miniature kitchen cabinets and an empty illuminated worktop.
  k.box(lounge, 1.029, z - 0.806, 1.319, 0.25, 0.309, dark, oak);
  k.box(lounge, 1.169, z - 0.806, 1.344, 0.045, 0.329, pale, shell);
  for (let i = -3; i <= 3; i++) {
    k.box(lounge + i * 0.182, 1.021, z - 0.648, 0.176, 0.217, 0.018, inlay, oak);
    k.box(lounge + i * 0.182, 1.079, z - 0.637, 0.085, 0.009, 0.009, brass, steel);
  }
  k.box(lounge - 0.273, 1.196, z - 0.797, 0.288, 0.009, 0.186, 0x172329, shell);
  for (const t of [-1, 1]) {
    k.cyl(lounge - 0.273 + t * 0.067, 1.208, z - 0.797, 0.05, 0.012, 0x354446, steel);
  }
  k.box(lounge + 0.244, 1.199, z - 0.802, 0.294, 0.026, 0.194, 0x596b67, steel);
  k.line(lounge + 0.25, 1.206, z - 0.927, lounge + 0.25, 1.308, z - 0.927, 0.008, brass);
  k.line(lounge + 0.25, 1.308, z - 0.927, lounge + 0.25, 1.308, z - 0.864, 0.008, brass);
  for (const t of [-1, 1]) {
    k.cyl(x + 1.607 * t, 1.206, z + 0.982, 0.028, 0.713, brass, steel);
    k.cyl(x + t * 1.607, 1.516, z + 0.982, 0.054, 0.071, brass, steel);
  }
  k.box(x, 1.528, z + 0.97, 3.271, 0.082, 0.148, 0x5b4025, steel);
  k.box(x, 1.49, z + 0.91, 3.156, 0.019, 0.079, gold, on);
}

function palm(k: Room, x: number, y: number, z: number, scale: number) {
  k.vase(x, y + 0.164 * scale, z, 0.192 * scale, 0.329 * scale, jade);
  k.cyl(x, y + 0.308 * scale, z, 0.196 * scale, 0.032 * scale, brass, steel);
  k.cyl(x, y + 0.332 * scale, z, 0.165 * scale, 0.019 * scale, dark);
  for (let i = 0; i < 11; i++) {
    const a = i * 2.41;
    const b = 0.25 + 0.611 * k.rnd();
    const r = (1 - b) * 0.211 * scale;
    const X = x + Math.cos(a) * r;
    const Z = z - Math.sin(a) * r;
    const height = y + (0.477 + b * 0.468) * scale;
    k.line(x, y + 0.32 * scale, z, X, height, Z, 0.005 * scale, 0x4d5927, oak);
    k.orb(
      X,
      height,
      Z,
      0.318 * scale,
      0.038 * scale,
      0.117 * scale,
      k.pick([0x30543e, 0x416744, 0x627542]),
      shell,
      a,
      0,
      b,
    );
  }
}

function negotiation(k: Room, s: number) {
  const q = cubes[1];
  const x = q.x * s;
  const { z } = q;
  const leather = s > 0 ? 0x8c5235 : jade;
  k.light(x, z, s > 0 ? 0xf9b374 : 0x9edbcc, 2.65, 0.63);
  k.shade(x, z, 4.79, 3.44, 0.61);
  k.box(x, 0.013, z, 3.345, 0.021, 2.277, 0x624636, cloth);
  k.box(x, 0.026, z, 3.204, 0.01, 2.173, 0xb38c5b, cloth);
  k.box(x, 0.033, z, 3.137, 0.009, 2.105, 0x5f5943, velvet);
  for (const j of [-1, 1]) {
    const X = x + j * 1.05;
    k.shade(X, z, 1.508, 2.281, 0.88);
    k.box(X, 0.258, z, 0.813, 0.208, 1.396, dark, oak);
    k.box(X, 0.343, z, 0.842, 0.034, 1.408, brass, steel);
    k.box(X + j * 0.343, 0.66, z, 0.23, 0.694, 1.402, leather, velvet, 0, 0, -j * 0.149);
    for (const m of [-1, 1]) {
      k.box(X - j * 0.069, 0.429, z + m * 0.287, 0.693, 0.174, 0.559, leather, velvet);
      k.orb(X + j * 0.212, 0.728, z + m * 0.281, 0.237, 0.614, 0.689, leather, velvet, 0, 0, -j * 0.148);
      k.box(X, 0.504, z + m * 0.64, 0.802, 0.307, 0.152, leather, velvet);
      k.box(X, 0.657, z + m * 0.64, 0.815, 0.046, 0.152, dark, oak);
      for (const t of [-1, 1]) {
        k.line(X + t * 0.302, 0.202, z + m * 0.571, X + t * 0.351, 0.045, z + m * 0.614, 0.022, brass);
      }
    }
    k.orb(
      X - j * 0.005,
      0.696,
      z + j * 0.395,
      0.198,
      0.387,
      0.407,
      s === j ? pale : 0xc49159,
      cloth,
      -j * 0.232,
      0.24,
      -j * 0.401,
    );
  }
  k.shade(x, z, 1.481, 1.346, 0.94);
  k.cyl(x, 0.071, z, 0.366, 0.058, brass, steel);
  k.vase(x, 0.291, z, 0.218, 0.395, dark, oak);
  k.cyl(x, 0.504, z, 0.508, 0.052, brass, steel);
  k.cyl(x, 0.547, z, 0.499, 0.041, 0xdbc6a2, shell);
  for (const t of [-1, 1]) {
    k.cyl(x + t * 0.279, 0.579, z - 0.044, 0.095, 0.018, jade, shell);
    k.vase(x + t * 0.279, 0.622, z - 0.044, 0.058, 0.081, pale);
    k.cyl(x + t * 0.279, 0.662, z - 0.044, 0.049, 0.006, 0x7b4b26, shell);
  }
  k.box(x, 0.584, z - 0.258, 0.486, 0.026, 0.28, 0x7e3823, cloth, 0.16);
  k.box(x, 0.607, z - 0.264, 0.323, 0.021, 0.235, 0xe9dfc1, 0, 0.077);
  k.line(x + 0.171, 0.625, z - 0.188, x + 0.111, 0.625, z - 0.359, 0.009, brass);
  palm(k, x, 0.569, z + 0.139, 0.492);
  const lamp = x + 1.411 * s;
  const Z = z - 0.882;
  k.cyl(lamp, 0.076, Z, 0.201, 0.07, dark, oak);
  k.cyl(lamp, 0.111, Z, 0.13, 0.039, brass, steel);
  k.cyl(lamp, 0.819, Z, 0.023, 1.39, brass, steel);
  k.cyl(lamp, 1.552, Z, 0.191, 0.33, 0xffde9b, on);
  for (const y of [1.38, 1.731]) {
    k.cyl(lamp, y, Z, 0.203, 0.035, brass, steel);
  }
  for (let i = 0; i < 14; i++) {
    k.cyl(
      lamp + Math.sin(i * 0.449) * 0.195,
      1.556,
      Z + Math.cos(i * 0.449) * 0.195,
      0.005,
      0.339,
      brass,
      steel,
    );
  }
  k.light(lamp, Z, 0xffb475, 1.24, 0.57);
}

function service(k: Room, s: number) {
  const q = cubes[2];
  const x = q.x * s;
  const { z } = q;
  k.shade(x, z, 3.11, 3.21, 0.95);
  k.box(x, 0.444, z, 1.997, 0.882, 2.197, dark, oak);
  for (const y of [0.079, 0.788, 0.886]) k.box(x, y, z, 2.044, 0.037, 2.22, brass, steel);
  k.box(x, 0.934, z, 2.097, 0.067, 2.291, 0xc1a78a, shell);
  k.box(x, 0.838, z, 2.031, 0.018, 2.209, gold, on);
  for (const j of [-1, 0, 1]) {
    k.box(x + j * 0.631, 0.447, z - 1.103, 0.61, 0.597, 0.022, jade, oak);
    k.box(x + j * 0.631, 0.646, z - 1.123, 0.185, 0.019, 0.022, brass, steel);
  }
  palm(k, x + 0.57 * s, 0.969, z - 0.586, 1.371);
  for (const j of [-1, 1]) {
    k.box(x + 0.89 * j, 1.358, z + 0.73, 0.057, 0.82, 0.627, dark, oak);
  }
  for (let n = 0; n < 2; n++) {
    const y = 0.969 + n * 0.399;
    k.box(x, y + 0.369, z + 0.72, 1.854, 0.048, 0.642, dark, oak);
    k.box(x, y + 0.339, z + 0.451, 1.781, 0.016, 0.039, gold, on);
    for (let i = -6; i <= 6; i++) {
      const X = x + i * 0.128;
      if (s < 0) {
        if ((n * 3 + i) % 5 === 0) continue;
        const count = 2 + Math.floor(4 * k.rnd());
        for (let m = 0; m < count; m++) {
          k.vase(X, y + 0.075 + m * 0.028, z + 0.516, 0.056, 0.15, pale);
        }
        k.cyl(X, y + 0.153 + (count - 1) * 0.028, z + 0.516, 0.049, 0.009, 0x896845);
      } else {
        k.box(X, y + 0.167, z + 0.619, 0.121, 0.328, 0.334, k.pick([0x804739, 0x215149, dark]), cloth);
        k.box(X, y + 0.219, z + 0.448, 0.093, 0.134, 0.011, 0xe2c89b);
        k.cyl(X, y + 0.069, z + 0.448, 0.018, 0.015, brass, steel, 1.571);
        k.box(X, y + 0.234, z + 0.441, 0.071, 0.006, 0.003, dark);
      }
    }
  }
  if (s < 0) {
    for (const j of [-1, 1]) {
      k.cyl(x + 0.419 + j * 0.219, 1.264, z - 0.209, 0.174, 0.569, j === 1 ? jade : 0x694130, shell);
      k.cyl(x + 0.419 + j * 0.219, 1.579, z - 0.209, 0.188, 0.06, brass, steel);
      k.cyl(x + 0.419 + j * 0.219, 1.632, z - 0.209, 0.065, 0.064, dark, oak);
      k.line(
        x + 0.419 + j * 0.219,
        1.159,
        z - 0.375,
        x + 0.419 + j * 0.219,
        1.159,
        z - 0.473,
        0.024,
        brass,
      );
      k.cyl(x + 0.419 + j * 0.219, 1.132, z - 0.473, 0.029, 0.065, brass, steel);
      k.vase(x + 0.419 + j * 0.219, 1.029, z - 0.462, 0.058, 0.118, pale);
    }
  } else {
    for (let n = 0; n < 5; n++) {
      k.box(
        x - 0.533,
        0.996 + n * 0.067,
        z - 0.571,
        0.542,
        0.062,
        0.565,
        n === 4 ? jade : dark,
        cloth,
        n * 0.018,
      );
      k.box(x - 0.533, 0.997 + n * 0.067, z - 0.571, 0.534, 0.052, 0.568, 0xdac9a1, 0, n * 0.018);
    }
    k.box(x - 0.539, 1.339, z - 0.575, 0.361, 0.086, 0.26, dark, shell);
    for (let r = -1; r <= 1; r++) {
      for (let j = -2; j <= 2; j++) {
        k.box(
          x - 0.554 + j * 0.056,
          1.389,
          z - 0.602 + r * 0.056,
          0.049,
          0.016,
          0.046,
          j === 2 ? 0xb74a28 : pale,
          shell,
        );
      }
    }
  }
  k.light(x, z, 0xffcd93, 2.61, 0.51);
}

export function displays(k: Room) {
  for (const side of [-1, 1]) {
    flats(k, side);
    negotiation(k, side);
    service(k, side);
  }
}
