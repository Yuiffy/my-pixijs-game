import { box, half, pi, pool, tube } from "./art";
import { block } from "./plan";
import {
  bronze,
  coal,
  cord,
  cream,
  dusk,
  ellipse,
  metal,
  oak,
  potted,
  range,
  soft,
  walnut,
  wine,
} from "./reunionCraft";
import type { FacadePress } from "./alleyPress";

const mortar = 0x9eafaa;
const green = 0x335653;
const soot = 0x262d2f;
const darkWood = 0x634535;
const enamel = 0x94a7a0;

function slippers(x: number, z: number, s: number, c: number) {
  for (const q of [-1, 1]) {
    const turn = q * 0.09 + 0.16;
    const a = x + 0.071 * q;
    const b = z + 0.014 * q * s;
    ellipse(a, 0.029, b, 0.124, 0.049, 0.291, 0x3d3530, turn, 0, 0, 9);
    ellipse(a, 0.046, b, 0.115, 0.043, 0.277, c, turn, 0, 0, 9);
    ellipse(
      a + 0.014 * s,
      0.069,
      b + 0.065 * s,
      0.126,
      0.086,
      0.142,
      c,
      turn,
      0,
      0,
      9,
    );
    box(
      a + 0.016 * s,
      0.111,
      b + 0.068 * s,
      0.067,
      0.004,
      0.015,
      cream,
      5,
      turn,
    );
  }
}
function doorway(
  put: FacadePress,
  x: number,
  z: number,
  s: number,
  id: number,
) {
  const a = s > 0 ? 0 : pi;
  const wood = [
    0x754c37, 0x456160, 0x624633, 0x6b3a2d, 0x495052, 0x794939, 0x563624,
    0x30504e,
  ][id];
  const depth = (n: number) => z + s * n;
  const rail = id % 3 === 2 ? bronze : metal;
  // The side lights behind the old steel doors are intentionally uneven.
  block(
    x - 0.692,
    x + 0.692,
    Math.min(z, depth(0.189)),
    Math.max(z, depth(0.189)),
  );
  box(x, 1.144, depth(0.068), 1.372, 2.288, 0.122, soot);
  box(x, 1.123, depth(0.136), 1.174, 2.206, 0.061, wood, 2);
  for (const q of [-1, 1]) {
    box(x + 0.639 * q, 1.142, depth(0.137), 0.073, 2.285, 0.057, rail);
    box(x + 0.542 * q, 1.134, depth(0.177), 0.062, 2.171, 0.023, darkWood, 2);
    box(x, 1.126 + 1.058 * q, depth(0.176), 1.073, 0.06, 0.025, darkWood, 2);
    tube(
      x - 0.597 * s,
      0.946 + 0.671 * q,
      depth(0.197),
      x - 0.597 * s,
      1.13 + 0.671 * q,
      depth(0.197),
      0.019,
      metal,
    );
  }
  box(x, 2.29, depth(0.146), 1.36, 0.061, 0.053, rail);
  const inset = id % 2 === 0 ? 2 : 3;
  const h = 1.966 / inset;
  for (let i = 0; i < inset; i++) {
    const y = 1.128 + (i - inset * 0.5 + 0.5) * h;
    box(x, y, depth(0.175), 0.953, h - 0.041, 0.022, darkWood);
    box(x, y, depth(0.191), 0.892, h - 0.109, 0.021, wood, 2);
  }
  const knob = x + s * 0.448;
  box(knob, 1.023, depth(0.219), 0.104, 0.288, 0.044, soot);
  tube(knob, 1.059, depth(0.22), knob, 1.059, depth(0.274), 0.026, rail);
  soft(knob - s * 0.082, 1.059, depth(0.282), 0.186, 0.039, 0.042, rail, 0.015);
  tube(x, 1.514, depth(0.205), x, 1.514, depth(0.22), 0.022, bronze);
  tube(x, 1.514, depth(0.22), x, 1.514, depth(0.223), 0.013, coal);
  box(x, 1.792, depth(0.216), 0.351, 0.149, 0.028, soot);
  put(id, x, 1.792, depth(0.233), 0.333, 0.131, a);
  if ([0, 2, 5, 7].includes(id)) {
    put("横批", x, 2.447, depth(0.031), 0.716, 0.174, a, -0.021);
    for (const q of [-1, 1]) {
      put(
        q > 0 ? "上联" : "下联",
        x + q * s * 0.777,
        1.37,
        depth(0.038),
        0.156,
        1.508,
        a,
        q * 0.013,
      );
    }
    if (id !== 5) put("福", x, 1.135, depth(0.206), 0.31, 0.31, a, pi * 0.25);
  } else if (id !== 1) {
    put("开锁", x - s * 0.836, 1.193, depth(0.047), 0.154, 0.238, a, 0.068);
  }
  const mat = id % 2 === 0 ? 0x724432 : 0x44635b;
  const b = depth(0.47);
  box(x, 0.011, b, 1.057, 0.021, 0.521, soot);
  box(x, 0.024, b, 0.975, 0.006, 0.45, mat, 1);
  for (const q of [-1, 1]) {
    box(x, 0.0279, b + 0.174 * q, 0.873, 0.003, 0.008, oak);
  }
  if (id !== 4) {
    slippers(x - s * 0.273, b, s, id % 3 === 0 ? 0x9e422b : 0x485569);
  }
  if (id === 0 || id === 7) slippers(x + s * 0.112, b, -s, 0x976335);
  if ([1, 3, 5].includes(id)) {
    box(x, 0.073, depth(0.197), 0.996, 0.012, 0.03, bronze);
    pool(x, 0.12, depth(0.292), 0xff985c, 0.623, 1.416);
  }
  if (id === 1 || id === 6) {
    const pot = id === 1 ? -4.319 : x - 1.265;
    const radius = id === 1 ? 0.095 : 0.194;
    potted(pot, 0, depth(0.326), id === 1 ? 0.204 : 0.433, 11, 0x67402f);
    block(
      pot - radius,
      pot + radius,
      Math.min(z, depth(0.558)),
      Math.max(z, depth(0.558)),
      0.682,
    );
  }
}

function transom(
  put: FacadePress,
  x: number,
  y: number,
  z: number,
  s: number,
  warm: boolean,
) {
  const a = s * half;
  const offset = (u: number) => x + s * u;
  box(offset(0.108), y, z, 0.061, 1.26, 1.204, soot);
  put(warm ? "夜光" : "日光", offset(0.143), y, z, 1.137, 1.168, a);
  for (const q of [-1, 1]) {
    box(offset(0.167), y, z + q * 0.579, 0.083, 1.24, 0.049, enamel);
    box(offset(0.165), y + 0.595 * q, z, 0.086, 0.055, 1.166, mortar);
    box(offset(0.156), y, z + q * 0.194, 0.033, 1.147, 0.029, green);
  }
  box(offset(0.226), y - 0.646, z, 0.314, 0.061, 1.326, mortar, 1);
  box(offset(0.174), y + 0.24, z, 0.068, 0.054, 1.131, green);
  box(offset(0.174), y - 0.32, z, 0.062, 0.027, 1.128, green);
  pool(offset(0.345), y + 0.06, z, warm ? 0xffb273 : 0x88d1df, 0.926, 2.318);
}
function fuseBox(put: FacadePress, x: number, z: number, s: number) {
  const a = s === 1 ? 0 : pi;
  const face = (n: number) => z + s * n;
  box(x, 1.519, face(0.096), 1.073, 0.948, 0.164, green);
  box(x, 1.519, face(0.192), 1.03, 0.911, 0.037, enamel);
  for (const i of [-1, 0, 1]) {
    const u = x + 0.322 * i;
    tube(u, 1.903, face(0.108), u, 2.92, face(0.108), 0.015, soot);
    for (const j of [-1, 1]) {
      const y = 1.509 + j * 0.216;
      box(u, y, face(0.222), 0.286, 0.387, 0.041, mortar);
      put("电表", u, y + 0.037, face(0.245), 0.203, 0.215, a);
      box(u, y - 0.109, face(0.253), 0.133, 0.047, 0.033, soot);
    }
  }
  for (const q of [-1, 1]) {
    box(x, 2.423 + q * 0.303, face(0.122), 0.716, 0.061, 0.042, metal);
  }
  if (s === 1) {
    put("危险", x, 2.284, face(0.164), 0.221, 0.22, a, 0.018);
  } else {
    put("危险", x + 0.748, 1.601, face(0.028), 0.223, 0.261, a, 0.029);
  }
}

function hydrant(put: FacadePress, x: number, z: number, s: number) {
  const a = -s * half;
  const offset = (u: number) => x - s * u;
  tube(
    offset(0.153),
    0,
    z - 0.588,
    offset(0.153),
    2.62,
    z - 0.588,
    0.044,
    wine,
  );
  tube(
    offset(0.153),
    1.592,
    z - 0.588,
    offset(0.153),
    1.592,
    z - 0.246,
    0.042,
    wine,
  );
  for (const y of [0.164, 1.407, 1.761, 2.48]) {
    tube(
      offset(0.153),
      y - 0.042,
      z - 0.588,
      offset(0.153),
      y + 0.042,
      z - 0.588,
      0.056,
      soot,
    );
  }
  box(offset(0.11), 1.186, z, 0.207, 1.246, 0.879, wine);
  box(offset(0.218), 1.184, z, 0.028, 1.14, 0.774, soot);
  for (const q of [-1, 1]) {
    box(offset(0.234), 1.196, z + q * 0.366, 0.037, 1.122, 0.036, wine);
    box(offset(0.234), 1.197 + q * 0.527, z, 0.039, 0.045, 0.747, wine);
  }
  put("消防", offset(0.238), 1.251, z, 0.669, 0.313, a);
  put("透气", offset(0.239), 0.821, z, 0.507, 0.112, a);
  box(offset(0.265), 1.181, z + 0.336, 0.064, 0.193, 0.037, metal);
}

function foldTable(put: FacadePress, s: number) {
  const x = s * 5.56;
  const z = 12.53;
  block(x - 0.87, x + 0.87, 12.15, 12.91, 0.93);
  box(x, 0.446, z, 1.74, 0.892, 0.72, walnut, 2);
  box(x, 0.917, z, 1.804, 0.049, 0.857, cream);
  box(x, 0.106, z - 0.363, 1.741, 0.131, 0.031, soot);
  for (const i of [-1, 0, 1]) {
    const xx = x + i * 0.563;
    box(xx, 0.516, z - 0.377, 0.538, 0.699, 0.023, oak, 2);
    tube(
      xx - 0.088,
      0.757,
      z - 0.418,
      xx + 0.088,
      0.757,
      z - 0.418,
      0.012,
      metal,
    );
  }
  for (let i = 0; i < 3; i++) {
    const tilt = range(-0.047, 0.059);
    soft(
      x - 0.302,
      0.993 + i * 0.103,
      z,
      0.572,
      0.106,
      0.397,
      [enamel, 0x854633, 0xbeab8a][i],
      0.031,
      5,
      tilt,
    );
    box(
      x - 0.302,
      1.003 + i * 0.103,
      z - 0.198,
      0.516,
      0.011,
      0.009,
      cream,
      5,
      tilt,
    );
  }
  const q = x + 0.431;
  box(q, 1.11, z, 0.47, 0.324, 0.379, dusk);
  for (let i = 0; i < 7; i++) {
    box(q - 0.196 + 0.065 * i, 1.113, z - 0.19, 0.026, 0.268, 0.014, mortar);
  }
  box(q, 1.271, z, 0.497, 0.051, 0.41, green);
  for (let i = 0; i < 3; i++) {
    ellipse(
      q + range(-0.092, 0.092),
      1.28 + i * 0.032,
      z,
      0.339,
      0.089,
      0.255,
      [enamel, wine, cream][i],
    );
  }
  put("干洗", x, 1.721, 12.889, 0.431, 0.584, pi, -0.017);
  tube(x - 1.42, 2.481, 12.43, x + 1.42, 2.481, 12.43, 0.024, metal);
  for (const sign of [-1, 1]) {
    tube(
      x + sign * 1.331,
      2.481,
      12.43,
      x + sign * 1.331,
      2.97,
      12.43,
      0.017,
      metal,
    );
  }
  for (const sign of [-1, 1]) {
    const xx = x + sign * 0.739;
    cord(
      0.011,
      bronze,
      [
        [xx - 0.031, 2.493, 12.43],
        [xx, 2.517, 12.43],
        [xx + 0.037, 2.478, 12.43],
        [xx, 2.389, 12.43],
      ],
      6,
    );
    cord(
      0.016,
      walnut,
      [
        [xx, 2.389, 12.43],
        [xx + 0.236, 2.277, 12.43],
        [xx, 2.259, 12.43],
        [xx - 0.236, 2.277, 12.43],
        [xx, 2.389, 12.43],
      ],
      8,
    );
    if (sign === s) {
      const c = sign < 0 ? 0x9b8d78 : 0x526a67;
      soft(xx, 1.929, 12.43, 0.414, 0.692, 0.057, c, 0.018, 1);
      box(xx, 1.69, 12.43, 0.407, 0.036, 0.066, cream);
    }
  }
}

// Leave the west lift opening clear between x=-7.35 and -4.65. The
// vertical pipe risers and their corresponding door frames stay aligned.
export function hallRooms(side: number) {
  return [-9.7, side === 1 ? -3.423 : -4.92, 4.88, 9.7];
}
export function hallDetails(put: FacadePress) {
  for (const s of [-1, 1]) {
    const z = s === 1 ? 4.12 : 16;
    hallRooms(s).forEach((x, i) => {
      doorway(put, x, z, s, i + (s === 1 ? 0 : 4));
    });
    foldTable(put, s);
    fuseBox(put, s === 1 ? -8.032 : 7.36, z, s);
    hydrant(put, s * 12, s === 1 ? 7.822 : 11.951, s);
    for (const q of [-1, 1]) {
      transom(put, s * 8, 1.855, 7.981, q, s < 0);
      transom(put, s * 4, 1.856, 12.052, q, s > 0);
    }
    put("禁烟", s * 8.122, 1.793, 12.105, 0.799, 0.341, s * half);
    put("干洗", s * 3.882, 1.729, 7.941, 0.426, 0.572, -s * half, -0.016);
    for (const q of [-1, 1]) {
      const edge = q === 1 ? 6.92 : 13.08;
      for (const d of [-1, 1]) {
        const x = s * 6.222 + d * 0.982;
        box(x, 1.741, edge - q * 0.053, 0.044, 1.438, 0.065, soot);
      }
      box(s * 6.222, 1.736, edge - q * 0.029, 1.987, 1.421, 0.041, green);
      put(
        q * s > 0 ? "日光" : "夜光",
        s * 6.222,
        1.753,
        edge - q * 0.056,
        1.907,
        1.358,
        q > 0 ? pi : 0,
      );
      for (let i = -3; i < 4; i++) {
        box(
          s * 6.222 + i * 0.248,
          1.741,
          edge - q * 0.081,
          0.023,
          1.352,
          0.048,
          soot,
        );
      }
      box(s * 6.222, 1.936, edge - q * 0.081, 1.99, 0.061, 0.041, enamel);
      box(s * 6.222, 1.011, edge - q * 0.114, 2.113, 0.073, 0.208, mortar, 1);
      pool(
        s * 6.222,
        1.943,
        edge - q * 0.275,
        q * s > 0 ? 0x8bc7bd : 0xfa9a5c,
        1.174,
        2.541,
      );
    }
  }
  put("雨伞", 1.48, 1.422, 4.17, 0.284, 0.366, 0, 0.019);
  pool(-10.63, 1.934, 5.69, 0xda9461, 1.116, 2.767);
  pool(10.511, 1.569, 11.576, 0x6fc9de, 1.717, 3.726);
}
