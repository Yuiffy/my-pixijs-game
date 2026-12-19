import * as T from "three";
import { half, label, pi, shadow } from "./art";
import { block } from "./plan";
import type { LaneBatch } from "./laneBatch";

const chrome = 0xb5c5c4;
const rubber = 0x1b1e1d;
const lock = 0x313a3c;
const black = 0x192427;
const tail = 0xe46038;
const tire = new T.TorusGeometry(0.419, 0.086, 8, 24);
const enamel = new T.SphereGeometry(0.5, 18, 12);
const guard = new T.TorusGeometry(0.498, 0.044, 6, 15, pi * 0.752);

export function scooter(b: LaneBatch, x: number, z: number) {
  block(x - 0.92, x + 0.92, z - 0.35, z + 0.35, 1);
  shadow(x, z, 2.8, 1.49);
  const body = x > 0 ? (z < 37 ? 0xb63629 : 0xb5b09f) : z < 37 ? 0x365b68 : 0x576351;
  for (const s of [-1, 1]) {
    const u = x + s * 0.639;
    b.shape(tire, u, 0.281, z, 0.558, 0.558, 1.021, rubber, 0);
    b.shape(guard, u, 0.281, z, 0.628, 0.624, 1.66, body, 1, b.turn(0, 0, 0.39));
    b.cyl(u, 0.281, z, 0.076, 0.193, chrome, 1, 0, half);
    for (const side of [-1, 1]) {
      b.ring(u, 0.281, z + side * 0.018, 0.394, 0.394, chrome, 0, 0, 0.231);
      b.cyl(u, 0.281, z + side * 0.071, 0.051, 0.069, black, 1, 0, half);
      for (let j = 0; j < 7; j++) {
        const a = (j * pi * 2) / 7;
        b.rod(
          u,
          0.281,
          z + side * 0.072,
          u + 0.198 * Math.sin(a),
          0.281 + 0.198 * Math.cos(a),
          z + side * 0.019,
          0.008,
          chrome,
        );
      }
      b.rod(u, 0.283, z + side * 0.107, u - s * 0.226, 0.695, z + side * 0.111, 0.029, black);
      b.rod(
        u - s * 0.029,
        0.336,
        z + side * 0.113,
        u - s * 0.181,
        0.612,
        z + side * 0.116,
        0.016,
        chrome,
      );
    }
  }
  b.shape(enamel, x - 0.431, 0.621, z, 1.024, 0.455, 0.53, body, 1);
  b.shape(enamel, x - 0.447, 0.84, z, 0.896, 0.177, 0.54, rubber);
  b.box(x - 0.255, 0.439, z, 0.944, 0.146, 0.464, black, 1);
  b.box(x + 0.071, 0.474, z, 0.693, 0.064, 0.467, body, 1);
  b.box(x + 0.127, 0.514, z, 0.54, 0.025, 0.421, rubber);
  for (let j = 0; j < 8; j++) b.box(x - 0.108 + j * 0.061, 0.53, z, 0.019, 0.012, 0.406, lock);
  for (const s of [-1, 1]) {
    const belt = (a: number) => z + s * 0.266 * Math.sqrt(Math.max(0.01, 1 - ((a + 0.431) / 0.512) ** 2));
    for (let j = 0; j < 6; j++) {
      const a = -0.889 + j * 0.124;
      b.rod(x + a, 0.656, belt(a), x + a + 0.124, 0.656, belt(a + 0.124), 0.008, chrome);
    }
    b.rod(x - 0.91, 0.919, z + s * 0.225, x - 0.769, 0.652, z + s * 0.19, 0.019, steel);
    b.rod(x - 0.529, 0.924, z + s * 0.215, x - 0.566, 0.682, z + s * 0.221, 0.016, steel);
    b.box(x - 0.411, 0.018, z + s * 0.231, 0.087, 0.018, 0.053, rubber);
    b.box(x - 0.731, 0.932, z + s * 0.204, 0.61, 0.033, 0.091, black, 1);
    b.rod(x - 0.256, 0.379, z + s * 0.102, x - 0.414, 0.012, z + s * 0.238, 0.018, black);
    b.rod(x - 0.994, 0.936, z + s * 0.229, x - 0.517, 0.936, z + s * 0.229, 0.026, chrome);
    b.rod(x - 0.663, 0.821, z + s * 0.228, x - 0.922, 0.537, z + s * 0.103, 0.019, black);
  }
  b.rod(x + 0.631, 0.267, z, x + 0.407, 1.236, z, 0.071, chrome);
  b.shape(enamel, x + 0.517, 0.801, z, 0.301, 0.828, 0.552, body, 1, b.turn(0, 0, 0.231));
  b.ball(x + 0.613, 0.739, z, 0.11, 0.411, 0.319, black, 1, 0, 0, 0.252);
  b.rod(x + 0.393, 1.243, z - 0.411, x + 0.393, 1.243, z + 0.411, 0.022, chrome);
  b.ball(x + 0.443, 1.219, z, 0.297, 0.252, 0.427, body, 1);
  b.cyl(x + 0.589, 1.229, z, 0.11, 0.071, black, 1, half, half);
  b.cyl(x + 0.617, 1.229, z, 0.091, 0.037, 0xc5d6d6, 1, half, half);
  b.ball(x + 0.643, 1.243, z - 0.018, 0.031, 0.066, 0.089, 0xf0edce, 2);
  for (const s of [-1, 1]) {
    b.rod(x + 0.416, 1.232, z + s * 0.285, x + 0.394, 1.236, z + s * 0.449, 0.029, rubber);
    b.rod(x + 0.439, 1.196, z + s * 0.24, x + 0.512, 1.533, z + s * 0.41, 0.012, steel);
    b.ball(x + 0.515, 1.531, z + s * 0.408, 0.059, 0.129, 0.206, black, 1);
    b.ball(x + 0.492, 1.534, z + s * 0.41, 0.023, 0.106, 0.163, 0x6a858a, 1);
    b.cyl(x + 0.554, 1.099, z + s * 0.217, 0.037, 0.048, 0xe99c4e, 1, half, half);
    b.rod(x + 0.444, 1.169, z + s * 0.228, x + 0.512, 1.159, z + s * 0.41, 0.014, chrome);
  }
  b.box(x - 0.928, 0.657, z, 0.074, 0.127, 0.334, black, 1);
  b.box(x - 0.969, 0.663, z, 0.012, 0.091, 0.257, tail, 1);
  b.box(x - 0.939, 0.463, z, 0.032, 0.143, 0.224, black, 1);
  const code = x < 0 ? (z < 37 ? "1804" : "1823") : z < 37 ? "2904" : "2923";
  label(x - 0.957, 0.462, z, 0.216, 0.131, -half, `广州  ${code}`, "", "#226156", "#e9e9d7", 0, b.root);
  for (const side of [-1, 1]) {
    b.rod(x - 0.922, 0.621, z + side * 0.083, x - 0.933, 0.474, z + side * 0.083, 0.014, steel);
    b.cyl(x - 0.963, 0.509, z + side * 0.086, 0.008, 0.016, chrome, 1, half, half);
  }
  // A courier has left a rain helmet on the footboard.
  if (x > 0 && z > 37) {
    const shell = new T.SphereGeometry(0.5, 20, 14, 0, 2 * pi, 0, 2.407);
    const visor = new T.SphereGeometry(0.5, 18, 10, pi - 1.125, 2.25, 0.946, 1.17);
    b.shape(shell, x + 0.151, 0.684, z + 0.04, 0.326, 0.389, 0.298, 0xf0b42d, 1);
    b.ring(x + 0.151, 0.541, z + 0.04, 0.236, 0.221, black, 0, half, 0.28);
    b.shape(visor, x + 0.151, 0.684, z + 0.04, 0.356, 0.411, 0.322, 0x283c46, 1);
    for (const side of [-1, 1]) b.cyl(x + 0.222, 0.704, z + 0.04 + side * 0.146, 0.018, 0.018, chrome, 1, 0, half);
  }
  // The audible decoy is the reflective case, with its indicator on the
  // street-facing side. Do not cover the indicator with a strap or sticker.
  const bx = x - 0.79;
  const toward = z < 37 ? 1 : -1;
  const tint = x < 0 ? 0xcf6b33 : 0xdc983b;
  b.box(bx, 1.174, z, 0.584, 0.459, 0.615, tint);
  b.box(bx, 1.392, z, 0.611, 0.063, 0.633, rubber);
  b.box(bx, 1.428, z, 0.594, 0.026, 0.616, tint);
  b.box(bx, 1.043, z, 0.594, 0.058, 0.629, cream);
  for (const s of [-1, 1]) {
    b.box(bx + s * 0.209, 1.182, z, 0.034, 0.521, 0.642, lock);
    b.box(bx, 1.137, z + s * 0.313, 0.59, 0.019, 0.017, black);
    b.box(bx, 1.193, z + s * 0.316, 0.16, 0.103, 0.013, black);
    b.box(bx, 1.242, z + s * 0.327, 0.138, 0.028, 0.012, chrome, 1);
  }
  b.box(bx - 0.292, 1.229, z, 0.017, 0.059, 0.477, black);
  b.box(bx - 0.306, 1.292, z, 0.033, 0.187, 0.337, black, 1);
  label(bx - 0.326, 1.288, z, 0.302, 0.141, -half, "夜班配送", "", "#1c2b2f", "#ffc46c", 0, b.root);
  for (const edge of [-1, 1]) {
    b.box(bx + edge * 0.213, 1.43, z, 0.039, 0.025, 0.622, black, 4);
    b.box(bx + edge * 0.217, 1.249, z + toward * 0.329, 0.054, 0.082, 0.018, black, 1);
    b.box(bx + edge * 0.217, 1.249, z + toward * 0.34, 0.034, 0.041, 0.01, steel, 1);
  }
  b.box(bx, 0.977, z + toward * 0.317, 0.341, 0.021, 0.016, chrome, 1);
}
const steel = 0x617879;
const cream = 0xf2d9a1;
