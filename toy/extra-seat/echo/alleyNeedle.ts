import * as T from "three";
import {
  box,
  bright,
  glow,
  half,
  pi,
  piece,
  plane,
  pool,
  scene,
  tube,
  vec,
} from "./art";
import { block, clamp, machine } from "./plan";
import {
  bone,
  bronze,
  coal,
  cord,
  cream,
  grain,
  metal,
  ring,
  shadowAt,
  soft,
  spindle,
  surface,
  textPlate,
  turned,
  unlit,
  walnut,
} from "./reunionCraft";

const gold = 0xcaa463;
const charcoal = 0x202729;
const ink = 0x28455e;
const stitchRed = 0xb22b22;

function legs(x: number, z: number) {
  for (const side of [-1, 1]) {
    const xx = x + side * 0.722;
    for (const q of [-1, 1]) {
      const zz = z + 0.323 * q;
      box(
        xx,
        0.383,
        zz - q * 0.061,
        0.063,
        0.724,
        0.056,
        coal,
        5,
        0,
        0,
        -q * 0.148,
      );
      box(xx, 0.041, zz, 0.154, 0.059, 0.101, charcoal);
      tube(xx, 0.09, zz, xx, 0.545, z - q * 0.135, 0.017, charcoal);
    }
    box(xx, 0.267, z, 0.052, 0.056, 0.631, charcoal);
    box(xx, 0.683, z, 0.051, 0.07, 0.713, charcoal);
    ring(xx, 0.445, z, 0.144, 0.018, charcoal, half, 0, 18);
    ring(xx, 0.447, z, 0.102, 0.012, bronze, half, 0, 18);
  }
  tube(x - 0.725, 0.241, z + 0.097, x + 0.725, 0.241, z + 0.097, 0.029, coal);
  tube(x - 0.723, 0.13, z, x + 0.723, 0.13, z, 0.017, charcoal);
  box(x, 0.67, z + 0.239, 1.421, 0.113, 0.069, charcoal);
  box(x - 0.606, 0.638, z - 0.118, 0.492, 0.172, 0.57, walnut, 2);
  box(x - 0.606, 0.647, z - 0.407, 0.455, 0.137, 0.037, 0x75472f, 2);
  box(x - 0.602, 0.642, z - 0.439, 0.151, 0.028, 0.058, bronze);
}
function brassWork(x: number, z: number) {
  soft(x, 0.769, z, 1.861, 0.067, 0.886, 0x986845, 0.025, 2);
  box(x, 0.729, z, 1.843, 0.036, 0.865, walnut, 2);
  box(x, 0.739, z, 1.853, 0.012, 0.874, gold);
  soft(x - 0.097, 0.815, z, 0.906, 0.035, 0.461, charcoal, 0.016);
  box(x - 0.029, 0.837, z, 0.685, 0.011, 0.374, bronze);
  box(x - 0.029, 0.842, z, 0.67, 0.011, 0.36, charcoal);
  const base = x - 0.413;
  const head = x + 0.184;
  soft(base, 0.95, z, 0.188, 0.219, 0.253, charcoal, 0.057);
  soft(base, 1.078, z, 0.169, 0.391, 0.207, charcoal, 0.064);
  soft(x - 0.108, 1.273, z, 0.789, 0.158, 0.195, charcoal, 0.067);
  soft(head, 1.19, z, 0.203, 0.332, 0.199, charcoal, 0.069);
  // Rounded cast-iron arch from the base to the hand wheel.
  cord(
    0.071,
    charcoal,
    [
      [base, 0.929, z],
      [base, 1.141, z],
      [base + 0.043, 1.216, z],
      [base + 0.173, 1.258, z],
      [head - 0.039, 1.271, z],
    ],
    15,
  );
  for (const i of [1.231, 1.313]) {
    box(x - 0.111, i, z - 0.099, 0.577, 0.008, 0.009, bronze);
  }
  for (const q of [-1, 1]) {
    ring(base, 0.982 + q * 0.046, z, 0.093, 0.007, bronze, 0, half, 18);
    tube(
      base + 0.044,
      1.273,
      z + q * 0.058,
      base + 0.044,
      1.273,
      z + q * 0.131,
      0.034,
      gold,
    );
  }
  box(head, 1.186, z - 0.101, 0.129, 0.246, 0.017, metal);
  for (let i = 0; i < 6; i++) {
    box(
      head - 0.046 + i * 0.017,
      1.178,
      z - 0.115,
      0.005,
      0.154,
      0.008,
      0x455050,
    );
  }
  textPlate(
    x - 0.147,
    1.273,
    z - 0.106,
    0.296,
    0.062,
    pi,
    "金 雀 牌",
    "#d1af6a",
  );
  tube(base - 0.228, 1.28, z, base + 0.025, 1.28, z, 0.041, metal);
  spindle(x - 0.246, 1.412, z, 0.007, 0.159, metal, 8);
  for (const y of [1.364, 1.449]) {
    spindle(x - 0.246, y, z, 0.047, 0.011, bone, 14);
  }
  spindle(x - 0.246, 1.405, z, 0.041, 0.08, stitchRed, 16);
  tube(head, 1.286, z, head, 1.415, z, 0.012, metal);
  cord(
    0.0023,
    stitchRed,
    [
      [x - 0.222, 1.425, z - 0.039],
      [x - 0.107, 1.374, z - 0.128],
      [head + 0.059, 1.394, z - 0.096],
      [head + 0.021, 1.144, z - 0.114],
      [head, 1.046, z - 0.035],
      [head, 0.919, z - 0.015],
    ],
    11,
  );
  box(head + 0.027, 0.985, z, 0.017, 0.182, 0.013, metal);
  box(head + 0.029, 0.903, z - 0.027, 0.041, 0.012, 0.083, metal);
  // Scissors, tailor chalk, a thimble and two bobbins remain on the table.
  for (const side of [-1, 1]) {
    ring(
      x - 0.732 + side * 0.032,
      0.818,
      z - 0.24,
      0.027,
      0.005,
      gold,
      0,
      half,
      12,
    );
    box(
      x - 0.732 + side * 0.016,
      0.827,
      z - 0.135,
      0.019,
      0.009,
      0.175,
      metal,
      5,
      -side * 0.246,
    );
  }
  spindle(x - 0.73, 0.835, z - 0.177, 0.009, 0.013, bronze, 8);
  spindle(x - 0.789, 0.849, z + 0.101, 0.031, 0.081, metal, 10);
  for (let i = 0; i < 3; i++) {
    const xx = x - 0.791 + i * 0.126;
    spindle(
      xx,
      0.852,
      z + 0.305,
      0.041,
      0.107,
      [0xb9834d, ink, stitchRed][i],
      14,
    );
    for (const y of [0.812, 0.914]) {
      spindle(xx, y, z + 0.305, 0.05, 0.009, bone, 12);
    }
  }
  soft(x - 0.434, 0.823, z - 0.31, 0.078, 0.037, 0.044, cream, 0.013, 5, 0.236);
}
function cloth(x: number, z: number) {
  // The cuff lies under the presser foot and the body of the school jacket
  // spills over the edge. The ivory tape follows the same falling curve.
  const edge = (u: number, v: number, offset = 0) => {
    const x0 = x + 0.289 + 0.53 * u;
    const ease = clamp((v - 0.54) * 4.41);
    const y =
      0.86 -
      0.463 * Math.max(0, v - 0.534) * 1.76 +
      0.019 * Math.cos(16 * u + v * 2.12) * (1 - 0.637 * ease) +
      offset;
    const z0 =
      z +
      0.149 -
      0.591 * Math.min(1, v / 0.584) -
      0.031 * ease -
      0.026 * Math.sin(u * 19 + 0.56 * v) * ease;
    return vec(x0 + 0.034 * Math.cos(v * 6.231) + 0.061 * ease, y, z0);
  };
  surface(18, 19, edge, ink, 5, true);
  surface(18, 19, edge, ink);
  for (const t of [0.096, 0.182, 0.81]) {
    const points = Array.from({ length: 19 }, (_, i) => edge(t, i / 18, 0.009).toArray());
    cord(t > 0.8 ? 0.005 : 0.011, t > 0.8 ? stitchRed : cream, points, 20);
  }
  soft(x + 0.477, 0.859, z - 0.099, 0.668, 0.047, 0.254, ink, 0.021, 5, 0.221);
  soft(
    x + 0.203,
    0.867,
    z - 0.089,
    0.277,
    0.041,
    0.227,
    0x254a69,
    0.018,
    5,
    -0.03,
  );
  for (let i = -1; i <= 1; i++) {
    box(
      x + 0.099 + i * 0.018,
      0.89,
      z - 0.095,
      0.009,
      0.004,
      0.215,
      i === 1 ? stitchRed : cream,
      5,
      -0.037,
    );
  }
  const patch = unlit(272, 122, (c, w, h) => {
    c.fillStyle = "#ddcda9";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#a73a2a";
    c.lineWidth = 4;
    c.setLineDash([9, 5]);
    c.strokeRect(9, 9, w - 18, h - 18);
    c.fillStyle = "#72221e";
    c.font = "bold 68px KaiTi,serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("周 宁", w * 0.5, h * 0.51);
    grain(c, w, h, 6240, 0.138);
  });
  const badge = plane(
    patch,
    x + 0.267,
    0.895,
    z - 0.141,
    0.222,
    0.11,
    pi,
    0,
    -half,
  );
  const stitches = new T.InstancedMesh(
    new T.BoxGeometry(0.008, 0.002, 0.003),
    bright(0xd6be83),
    24,
  );
  const pen = new T.Matrix4();
  for (let i = 0; i < 24; i++) {
    pen.makeTranslation(
      x + 0.164 + i * 0.009,
      0.898,
      z - 0.207 + 0.002 * Math.sin(i * pi * 0.49),
    );
    stitches.setMatrixAt(i, pen);
  }
  stitches.count = 0;
  scene.add(stitches);
  return (progress: number) => {
    const v = clamp((progress - 0.126) * 1.216);
    badge.visible = v > 0;
    badge.scale.x = v;
    badge.position.x = x + 0.17 + 0.111 * v;
    stitches.count = Math.min(24, Math.floor(26 * v));
  };
}
function treadle(x: number, z: number) {
  const pedal = new T.Group();
  pedal.position.set(x, 0.136, z);
  const material = bright(0x2a3031);
  piece(pedal, material, 0, 0, 0, 0.561, 0.031, 0.339);
  for (let i = -4; i <= 4; i++) {
    piece(pedal, bright(0x5d6260), i * 0.054, 0.021, 0, 0.022, 0.014, 0.316);
  }
  const wheel = new T.Group();
  wheel.position.set(x - 0.589, 1.276, z);
  const rim = new T.Mesh(
    new T.TorusGeometry(0.161, 0.018, 6, 24).rotateY(half),
    bright(0x867853),
  );
  wheel.add(rim);
  for (let j = 0; j < 4; j++) {
    const bar = piece(wheel, bright(0x565346), 0, 0, 0, 0.025, 0.318, 0.013);
    bar.rotation.x = j * pi * 0.25;
  }
  piece(wheel, bright(0x9b8c63), 0, 0.108, 0, 0.065, 0.033, 0.033);
  const needle = piece(
    scene,
    bright(0xbec6bb),
    x + 0.184,
    0.975,
    z - 0.019,
    0.007,
    0.15,
    0.007,
    2,
  );
  const stem = piece(
    scene,
    bright(0x776c57),
    x + 0.184,
    1.011,
    z - 0.019,
    0.021,
    0.133,
    0.021,
    2,
  );
  scene.add(wheel, pedal);
  // Flat pulley belt linking the treadle shaft to the balance wheel.
  for (const q of [-1, 1]) {
    tube(
      x - 0.588,
      0.177,
      z + q * 0.041,
      x - 0.588,
      1.294,
      z + q * 0.164,
      0.006,
      0x784329,
    );
  }
  return (progress: number) => {
    const phase = 2 * pi * progress;
    wheel.rotation.x = -phase * 11;
    pedal.rotation.x = 0.234 * Math.sin(phase * 6);
    const drop = 0.023 * (1 - Math.cos(phase * 17));
    needle.position.y = 0.977 + drop;
    stem.position.y = 1.021 + drop;
  };
}
function workLight(x: number, z: number) {
  const xx = x + 0.745;
  const zz = z + 0.271;
  spindle(xx, 0.826, zz, 0.107, 0.041, 0x354444, 18);
  cord(
    0.014,
    metal,
    [
      [xx, 0.839, zz],
      [xx, 1.269, zz],
      [xx - 0.078, 1.53, zz],
      [xx - 0.222, 1.55, zz],
      [xx - 0.274, 1.508, zz],
    ],
    13,
  );
  turned(
    xx - 0.274,
    1.391,
    zz,
    [
      [0.114, 0],
      [0.106, 0.053],
      [0.043, 0.119],
      [0.012, 0.126],
      [0, 0.139],
    ],
    0x37645a,
    17,
  );
  spindle(xx - 0.274, 1.395, zz, 0.106, 0.018, 0xd8ab7d, 16);
  plane(bright(0xffdfaf), xx - 0.274, 1.384, zz, 0.134, 0.126, 0, 0, half);
  pool(xx - 0.274, 1.329, zz - 0.058, 0xffc786, 2.017, 2.396);
  const blush = glow(
    xx - 0.274,
    1.341,
    zz - 0.044,
    0xffbf63,
    0.943,
    0.541,
    0.246,
  );
  return (progress: number) => {
    blush.material.opacity =
      0.26 +
      (progress > 0 && progress < 1
        ? 0.129 * Math.sin(progress * pi * 24) + 0.071
        : 0.015);
  };
}
export function sewing() {
  const { x, z } = machine;
  block(x - 0.944, x + 0.944, z - 0.441, z + 0.459, 1.354, "atelier");
  shadowAt(x, z, 2.804, 1.573, 0, 0.023);
  legs(x, z);
  brassWork(x, z);
  const name = cloth(x, z);
  const run = treadle(x, z);
  const light = workLight(x, z);
  return (progress: number) => {
    const p = clamp(progress);
    name(p);
    run(p);
    light(p);
  };
}
