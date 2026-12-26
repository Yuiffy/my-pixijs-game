import * as T from 'three';
import {
  at,
  books,
  bundle,
  coal,
  pot,
  bark,
  loop,
  mug,
  oval,
  pendant,
  pleats,
  porcelain,
  round,
  shadow,
  tile,
  vines,
  wallClock,
  leavesArt,
  cherry,
  yolk,
} from './joinery';
import { basic, blob, box, std } from './materials';
import type { HomeMaterials } from './home-materials';

const pi = Math.PI;
const honey = std('#deaa74');
const fresh = std('#769657');
const maple = std('#bf704b');
const rice = basic('#ffe6b0');

function woodCeiling(g: T.Object3D, m: HomeMaterials, x: number, width: number) {
  for (const z of [-4.48, 4.51]) {
    box(g, m.oak, x, 3.707, z, width, 0.162, 0.231);
    for (const j of [-1, 1]) box(g, m.metal, x, 3.638, z + j * 0.113, width, 0.022, 0.029);
  }
  for (const i of [-1, 1]) {
    const side = x + i * (width * 0.5 - 0.13);
    box(g, m.oak, side, 3.7, 0, 0.205, 0.18, 10.8);
    box(g, m.lamp, side - i * 0.108, 3.661, 0, 0.012, 0.033, 10.7);
    for (const j of [-1, 1]) {
      const t = at(g, side, 0, j * 1.126, i > 0 ? -pi * 0.5 : pi * 0.5);
      box(t, m.oak, 0, 1.86, 0, 0.11, 3.72, 0.171);
      box(t, m.metal, 0, 2.71, 0.094, 0.127, 0.046, 0.018);
    }
    for (const j of [-1, 1]) {
      round(g, coal, x + i * width * 0.27, 3.765, j * 3.384, 0.143, 0.049);
      round(g, m.warm, x + i * width * 0.27, 3.735, j * 3.384, 0.106, 0.017);
    }
  }
  const shade = at(g, x, 3.49, 0);
  round(shade, m.oak, 0, 0.24, 0, 0.39, 0.114);
  round(shade, coal, 0, 0.089, 0, 0.066, 0.25);
  const w = width * 0.056;
  round(shade, m.warm, 0, -0.045, 0, w, 0.24);
  round(shade, m.metal, 0, -0.159, 0, w + 0.04, 0.034);
  round(shade, m.flax, 0, -0.173, 0, w * 0.51, 0.03);
  round(shade, m.oak, 0, 0.064, 0, w + 0.047, 0.042);
  for (let i = 0; i < 54; i++) {
    const a = (pi * i) / 27;
    box(shade, m.oak, (w + 0.015) * Math.sin(a), -0.042, (w + 0.015) * Math.cos(a), 0.017, 0.214, 0.032).rotation.y = a;
  }
  for (let i = 0; i < 4; i++) round(shade, m.metal, 0, -0.11 + i * 0.04, 0, w + 0.025, 0.007);
  const glow = blob(g, '#ffd792', 4, 4, 0.8, true);
  glow.position.set(x, 3.768, 0);
  glow.rotation.x = pi / 2;
  m.tick((a) => {
    glow.material.opacity = 0.63 * a.lamp;
  });
}
function bedding(g: T.Object3D, m: HomeMaterials) {
  // Channel-tufted panel, shelf and brass sconces surround the original twin pillows.
  const p = at(g, 5.37, 0, 2.58, -pi / 2);
  pleats(p, m, 0.34, 1.875, 0, 3.09, 3.27);
  tile(p, m.trim, 0, 1.8, 0.066, 2.26, 3.03, 0.087, 0.043);
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 0.229;
    tile(p, m.fabric, x, 1.06, 0.232, 0.222, 1.22, 0.24, 0.099);
  }
  box(p, m.metal, 0, 1.754, 0.172, 2.13, 0.037, 0.113);
  for (let j = 0; j < 2; j++) {
    const z = 2.13 + 0.94 * j;
    tile(g, m.flax, 4.86, 1.011, z, 0.313, 0.57, 0.838, 0.126).rotation.z = -0.248;
  }
  for (let j = 0; j < 16; j++) box(g, m.flax, 3.923, 0.809, 1.56 + j * 0.136, 0.327, 0.009, 0.027);
  tile(g, m.accent, 2.57, 0.747, 2.58, 0.793, 0.068, 2.174, 0.031);
  for (let k = 0; k < 12; k++) {
    const x = 2.192 + 0.069 * k;
    tile(g, k % 3 === 0 ? m.flax : m.accent, x, 0.759, 2.58, 0.06, 0.069, 2.196, 0.027);
    for (const side of [-1, 1]) {
      tile(g, m.accent, x, 0.595, 2.58 + side * 1.102, 0.066, 0.341, 0.034, 0.016);
      box(g, m.flax, x, 0.41, 2.58 + side * 1.102, 0.024, 0.082, 0.019);
    }
  }
  pendant(p, m, -0.849, 2.084, 0.38, 0.125);
  pendant(p, m, 0.849, 2.31, 0.38, 0.125);
  const wreath = at(p, 0, 2.51, 0.178);
  loop(wreath, m.metal, 0, 0, 0, 0.524);
  loop(wreath, m.metal, 0, 0, 0.013, 0.476);
  for (let i = 0; i < 12; i++) {
    const a = (pi * i) / 6;
    const o = oval(
      wreath,
      i % 2 ? m.metal : m.warm,
      0.257 * Math.sin(a),
      0.257 * Math.cos(a),
      0.067,
      0.031,
      0.129,
      0.022,
    );
    o.rotation.z = -a;
  }
  oval(wreath, m.warm, 0, 0, 0.069, 0.105, 0.105, 0.038);
  shadow(g, 3.58, 0.022, 2.58, 4.62, 3.29, 0.79);
}
function terminal(g: T.Object3D, m: HomeMaterials) {
  // Put a slatted surround on the original machine without shifting the work position.
  const p = at(g, -2.72, 0, -4.57);
  for (const dir of [-1, 1]) {
    box(p, m.oak, dir * 1.39, 1.16, 0.02, 0.101, 2.32, 1.41);
    for (let j = -2; j <= 2; j++) box(p, m.trim, dir * 1.443, 1.31, 0.26 * j, 0.029, 1.87, 0.094);
    box(p, m.metal, dir * 1.34, 1.11, 0.725, 0.037, 2.076, 0.03);
    for (let j = 0; j < 3; j++) box(p, dir === 1 ? rice : m.accent, dir * (1.133 + j * 0.061), 1.833, 0.685, 0.023, 0.114, 0.018);
  }
  const pane = new T.MeshPhysicalMaterial({
    color: '#adc2cd',
    transparent: true,
    opacity: 0.17,
    roughness: 0.07,
    depthWrite: false,
  });
  box(p, pane, 0, 1.1, 0.71, 2.1, 1.19, 0.014);
  box(p, m.oak, 0, 2.308, 0, 2.907, 0.094, 1.51);
  box(p, m.metal, 0, 2.352, 0.755, 2.91, 0.019, 0.012);
  books(p, -0.864, 2.357, 0.31, 8, 1.33);
  pot(p, 1.115, 2.357, 0.363, 1.13);
  vines(p, 1.004, 2.348, 0.792, 0.33);
  tile(p, m.trim, 0.42, 2.439, 0.16, 0.69, 0.153, 0.477, 0.015);
  tile(p, m.flax, 0.42, 2.554, 0.16, 0.702, 0.088, 0.48, 0.024);
  const table = at(g, 3.49, 0.859, -4.49);
  tile(table, m.trim, 0.026, 0.008, 0.236, 2.14, 0.016, 0.629, 0.007);
  for (const dir of [-1, 1]) {
    box(table, m.oak, dir * 1.303, -0.407, 0, 0.529, 0.776, 1);
    for (let k = 0; k < 3; k++) {
      box(table, m.trim, dir * 1.303, -0.195 - k * 0.21, 0.511, 0.5, 0.201, 0.048);
      box(table, m.metal, dir * 1.303, -0.162 - k * 0.21, 0.547, 0.122, 0.017, 0.034);
    }
  }
  mug(table, -1.031, 0.028, 0.372, m.flax, 1.045);
  books(table, 1.35, 0, -0.22, 4, 1.37);
  pot(table, -1.37, 0, -0.25, 1.12, true);
  for (let i = 0; i < 3; i++) box(table, i === 1 ? m.flax : m.accent, 1.32, 0.027 + 0.056 * i, 0.24, 0.342, 0.05, 0.329).rotation.y = 0.143 * i;
  box(table, m.lamp, 0, 0.078, 0.592, 2.97, 0.022, 0.022);
  box(table, coal, 0, 1.064, -0.196, 1.058, 0.085, 0.216);
  box(table, m.warm, 0, 1.023, -0.141, 0.994, 0.013, 0.11);
  shadow(g, 3.427, 0.019, -4.355, 5.1, 2.6, 0.74);
}

function alcove(g: T.Object3D, m: HomeMaterials) {
  const niche = at(g, -5.331, 0, -3.269, pi / 2);
  pleats(niche, m, 0, 1.71, 0, 4.085, 3.375);
  // Clock, greenery and a lit book ledge over the crates.
  wallClock(niche, m, 1.063, 2.23, 0.166, 0.557);
  for (let j = 0; j < 2; j++) {
    const y = 2.134 + j * 0.606;
    box(niche, m.oak, -0.798, y, 0.174, 2.17, 0.062, 0.298);
    box(niche, m.lamp, -0.798, y - 0.039, 0.277, 2.09, 0.016, 0.041);
    books(niche, -0.643 - j * 0.27, y + 0.031, 0.195, 7 + j, 1.43);
    pot(niche, -1.53 + j * 1.471, y + 0.033, 0.234, 0.96, j === 1);
  }
  vines(niche, -1.5, 2.171, 0.354, 0.52);
  box(niche, m.trim, 0, 0.286, 0.053, 4.07, 0.459, 0.036);
  const corner = at(g, -5.371, 0, 3.302, pi / 2);
  box(corner, m.trim, 0, 0.569, 0.03, 4.098, 1.07, 0.065);
  box(corner, m.metal, 0, 1.112, 0.064, 4.101, 0.04, 0.08);
  box(corner, m.oak, -0.687, 2.111, 0.089, 1.116, 0.075, 0.149);
  books(corner, -0.687, 2.148, 0.102, 8);
  box(corner, m.lamp, -0.687, 2.062, 0.09, 1.047, 0.022, 0.067);
  const east = at(g, 5.379, 0, -3.301, -pi / 2);
  box(east, m.trim, 0, 0.568, 0.03, 4.138, 1.091, 0.059);
  box(east, m.metal, 0, 1.123, 0.066, 4.138, 0.041, 0.077);
  for (let i = 0; i < 2; i++) leavesArt(east, m, 0.062 + 1.147 * i, 2.264, 0.081, 1.058, 1.374, i);
  pleats(east, m, -1.385, 1.74, 0.045, 1.233, 3.48);
  pendant(east, m, -1.241, 2.597, 0.35, 0.155);
  for (let i = 0; i < 2; i++) {
    const p = at(g, 4.88, 0, 3.762 + i * 0.256, -pi / 2);
    box(p, m.oak, 0, 0.689, 0.074, 0.242, 1.286, 0.122);
  }
  const door = at(g, 0, 0, 5.258, pi);
  for (const side of [-1, 1]) box(door, m.oak, side * 0.966, 1.358, 0, 0.11, 2.697, 0.17);
  box(door, m.oak, 0, 2.708, 0, 2.021, 0.126, 0.154);
  box(door, m.lamp, 0, 2.642, 0.014, 1.79, 0.022, 0.041);
  box(door, m.metal, 0, 1.235, -0.024, 1.468, 1.629, 0.009);
  box(door, bark, 0, 1.235, -0.018, 1.41, 1.57, 0.008);
  round(door, m.metal, 0, 1.552, 0.018, 0.039, 0.067).rotation.x = pi / 2;
  box(door, m.metal, -0.568, 1.133, 0.083, 0.236, 0.042, 0.06);
}
function stove(g: T.Object3D, m: HomeMaterials) {
  const p = at(g, -3.126, 1.042, 4.94, pi);
  box(p, m.trim, 0, 0.39, -0.382, 3.82, 0.862, 0.046);
  for (let i = 0; i < 21; i++) for (let j = 0; j < 4; j++) box(p, j % 2 ? porcelain : m.flax, (i - 10) * 0.18, 0.104 + j * 0.201, -0.337, 0.177, 0.198, 0.024);
  box(p, coal, -1.015, 0.002, 0.035, 1.132, 0.038, 0.647);
  round(p, coal, -1.031, 0.057, 0.068, 0.256, 0.097);
  round(p, cherry, -1.031, 0.133, 0.068, 0.237, 0.132, true);
  round(p, honey, -1.031, 0.201, 0.068, 0.219, 0.017);
  for (let j = 0; j < 15; j++) {
    const a = j * 2.37;
    oval(
      p,
      [yolk, fresh, cherry, porcelain][j % 4],
      -1.03 + Math.sin(a) * 0.135,
      0.217 + 0.016 * Math.sin(j),
      0.07 + Math.cos(a) * 0.103,
      0.036,
      0.016,
      0.05,
    );
  }
  for (const side of [-1, 1]) box(p, coal, -1.031 + side * 0.249, 0.159, 0.069, 0.132, 0.052, 0.079);
  box(p, m.oak, 0.139, 0.022, 0.158, 0.602, 0.042, 0.368);
  round(p, porcelain, 0.056, 0.062, 0.162, 0.159, 0.051, true);
  for (let i = 0; i < 5; i++) oval(
      p,
      [cherry, fresh, yolk][i % 3],
      0.056 + 0.09 * Math.sin(i * 2.37),
      0.114 + 0.018 * Math.cos(i),
      0.165 + 0.081 * Math.cos(i * 2.37),
      0.047,
    );
  pot(p, 0.923, 0.012, -0.14, 0.795);
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.64;
    box(p, m.trim, x, 1.32, 0.452, 0.591, 0.728, 0.047);
    box(p, m.metal, x, 1.117, 0.489, 0.21, 0.022, 0.024);
    box(p, m.trim, x, -0.558, 0.443, 0.591, 0.737, 0.037);
    box(p, m.metal, x, -0.347, 0.471, 0.21, 0.019, 0.033);
  }
  box(p, m.warm, 0, 0.864, 0.389, 3.72, 0.036, 0.071);
  for (const i of [-1, 1]) pendant(p, m, i * 0.725, 1.778, 1.261, 0.148, 2.723);
  books(p, 1.175, 1.748, 0.055, 7, 1.221);
  pot(p, -1.471, 1.748, 0.187, 1.04);
  vines(p, -1.461, 1.751, 0.484, 0.369);
}
function breakfastBar(g: T.Object3D, m: HomeMaterials) {
  const art = at(g, 14.378, 0, -0.63, -pi / 2);
  pleats(art, m, -0.869, 1.742, 0, 5.82, 3.394);
  box(art, m.trim, 0, 2.18, 0.082, 3.111, 1.726, 0.096);
  box(art, m.metal, 0, 2.18, 0.132, 3.009, 1.625, 0.019);
  box(art, m.trim, 0, 2.18, 0.154, 2.968, 1.575, 0.042);
  // A relief of the moon and a boat crossing the river.
  round(art, m.warm, -0.441, 2.395, 0.196, 0.414, 0.055).rotation.x = pi * 0.5;
  for (let j = 0; j < 18; j++) {
    const y = 2.295 - j * 0.041;
    const w = 0.331 + 0.38 * Math.cos(j * 0.399) ** 2;
    box(art, j % 3 === 0 ? m.metal : honey, -0.415 + 0.181 * Math.sin(j * 5), y, 0.249, w, 0.019, 0.036);
  }
  for (let j = 0; j < 2; j++) {
    const boat = at(art, 0.338 + j * 0.445, 1.914 + j * 0.194, 0.215);
    boat.scale.setScalar(1 - j * 0.35);
    box(boat, m.metal, 0, 0, 0, 0.419, 0.054, 0.029);
    box(boat, m.metal, 0, 0.234, 0, 0.021, 0.457, 0.033);
    for (let i = 0; i < 10; i++) box(boat, porcelain, 0.101 - i * 0.011, 0.069 + 0.036 * i, 0, 0.174 - i * 0.016, 0.033, 0.019);
  }
  for (const dir of [-1, 1]) pendant(art, m, dir * 1.811, 2.016, 0.328, 0.147);
  shadow(g, 12.605, 0.021, 0, 2.624, 5.135);
  for (let n = 0; n < 3; n++) {
    const z = -1.24 + 1.16 * n;
    tile(g, m.oak, 12.69, 0.144, z, 1.115, 0.215, 1.161);
    box(g, m.metal, 12.17, 0.139, z, 0.101, 0.038, 1.161);
    tile(g, m.fabric, 12.665, 0.531, z, 1.084, 0.193, 1.123, 0.091);
    tile(g, m.fabric, 13.183, 0.899, z, 0.287, 0.917, 1.152, 0.136).rotation.z = -0.16;
  }
  for (const end of [-1, 1]) {
    tile(g, m.trim, 12.72, 0.613, -0.08 + end * 1.753, 1.072, 0.625, 0.147, 0.061);
    tile(g, end === 1 ? m.accent : m.flax, 12.63, 0.853, -0.08 + end * 1.521, 0.412, 0.402, 0.26, 0.12).rotation.x =
      -end * 0.287;
  }
  for (const x of [8.13, 12.49]) {
    pot(g, x - 1.213, 1, -4.65, 1.29);
    books(g, x + 1.231, 1, -4.537, 4, 1.376);
    for (let k = -1; k <= 1; k++) box(g, m.trim, x + k * 0.92, 0.522, -4.109, 0.896, 0.827, 0.049);
    shadow(g, x, 0.019, -4.43, 4.113, 2.523);
  }
  const back = at(g, 9.83, 0, 5.305, pi);
  box(back, m.trim, 0, 2.623, 0, 6.07, 0.98, 0.058);
  box(back, m.oak, 0, 2.881, 0.197, 6.024, 0.068, 0.402);
  for (const i of [-1, 1]) {
    vines(back, i * 2.58, 2.89, 0.537, 0.609);
    books(back, i * 1.484, 2.914, 0.137, 12);
  }
  for (let k = 0; k < 9; k++) {
    const x = 7.1 + k * 0.695;
    tile(g, k % 2 ? maple : m.trim, x, 2.258, 4.685, 0.632, 0.38, 0.629);
    box(g, porcelain, x, 2.267, 4.36, 0.196, 0.074, 0.01);
  }
}
export function furnishBelow(m: HomeMaterials, sections: T.Group[], gates: T.Group[], stairway: T.Group) {
  const core = at(sections[0], 0, 0, 0);
  const left = at(sections[1], 0, 0, 0);
  const right = at(sections[2], 0, 0, 0);
  woodCeiling(core, m, 0, 11);
  woodCeiling(left, m, -10, 9);
  woodCeiling(right, m, 10, 9);
  bedding(core, m);
  alcove(core, m);
  terminal(core, m);
  stove(core, m);
  breakfastBar(right, m);
  for (const dir of [-1, 1]) {
    const door = at(gates[dir < 0 ? 0 : 1], dir * 5.283, 0, 0, (dir * -pi) / 2);
    for (const side of [-1, 1]) box(door, m.oak, side * 0.899, 1.338, 0.01, 0.087, 2.676, 0.069);
    box(door, m.oak, 0, 2.668, 0.01, 1.879, 0.094, 0.082);
    box(door, m.metal, 0, 2.596, 0.021, 1.57, 0.032, 0.045);
    const wall = at(stairway, 14.73, 0, 2.72 + dir * 1.146, dir < 0 ? 0 : pi);
    for (let j = 0; j < 3; j++) {
      const pos = at(wall, -dir * (1.083 + 1.514 * j), 3.103 + 1.078 * j, 0.041);
      round(pos, m.oak, 0, 0, 0, 0.196, 0.021).rotation.x = pi / 2;
      round(pos, m.lamp, 0, 0, 0.023, 0.154, 0.025).rotation.x = pi / 2;
      box(pos, m.metal, 0, 0, 0.046, 0.022, 0.423, 0.023);
    }
  }
  const bench = at(left, -11.44, 1.124, 4.69, pi);
  box(bench, m.oak, 0, 1.84, 0, 4.24, 0.085, 0.512);
  for (let i = 0; i < 6; i++) {
    const x = i * 0.651 - 1.622;
    tile(bench, i % 2 ? m.accent : coal, x, 2.067, 0, 0.615, 0.351, 0.457);
    box(bench, porcelain, x, 2.071, 0.231, 0.315, 0.073, 0.015);
  }
  box(bench, m.lamp, 0, 1.773, 0.153, 4.16, 0.044, 0.072);
  const rack = at(left, -7.47, 0, 5.373, pi);
  pleats(rack, m, 0, 1.713, 0, 3.07, 3.382);
  wallClock(rack, m, 0, 2.239, 0.151);
  shadow(left, -11.75, 0.024, -4.28, 4.53, 3.6);
  for (const room of [core, right, left]) bundle(room);
}
