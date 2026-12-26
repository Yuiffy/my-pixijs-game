import { monument } from './plaza';
import * as T from 'three';
import { basic, std, sign, box, blob } from './materials';
import { at, bundle, oval, round, tile, mug, porcelain, bark, rim, cherry, coal, yolk, shape } from './joinery';
import { trim } from './home-trim';

const cream = trim('#f4e1be', 3, true);
const linen = trim('#44836c', 1, true);
const piping = trim('#224b43', 2, true);
const clay = trim('#ae5d44', 1, true);
const shell = trim('#ffe9c8', 3);
const enamel = trim('#467064');
const ink = trim('#27403f', 2);
const oak = trim('#c58c59');
const brass = new T.MeshStandardMaterial({ color: '#e0b36d', roughness: 0.28, metalness: 0.4 });
const shine = basic('#ffdf9e');
const ice = basic('#aff8ee');
const pi = Math.PI;
const glass = new T.MeshStandardMaterial({
  color: '#e4fafa',
  transparent: true,
  opacity: 0.137,
  depthWrite: false,
  roughness: 0.11,
});
function panel(g: T.Group, label: string, y: number, z: number, w: number, h: number, bg: string) {
  const m = basic('#fff', sign(label, '#fff1cd', bg, 512, 154));
  shape(g, new T.PlaneGeometry(w, h), m, 0, y, z, 1, 1, 1);
}
function legs(g: T.Group, x: number, z: number, h: number, w = 0.034) {
  for (const a of [-1, 1]) for (const d of [-1, 1]) {
      const leg = at(g, a * x, h / 2, d * z);
      leg.rotation.set(-d * 0.095, 0, a * 0.095);
      round(leg, bark, 0, 0, 0, w, h, true);
      round(leg, brass, 0, -h * 0.399, 0, w * 0.84, h * 0.173);
    }
}
function stool(g: T.Group) {
  legs(g, 0.215, 0.213, 0.421);
  tile(g, bark, 0, 0.386, 0, 0.584, 0.079, 0.584, 0.027);
  tile(g, clay, 0, 0.482, 0, 0.637, 0.155, 0.637, 0.072);
  tile(g, cream, 0, 0.477, 0, 0.644, 0.013, 0.644, 0.006);
  for (const a of [-1, 1]) for (const b of [-1, 1]) oval(g, cream, 0.127 * a, 0.558, 0.127 * b, 0.021, 0.005, 0.021);
  for (const d of [-1, 1]) box(g, rim, 0.217 * d, 0.17, 0, 0.032, 0.032, 0.439);
}
function table(g: T.Group) {
  legs(g, 0.568, 0.267, 0.431);
  for (let i = -5; i < 6; i++) box(g, rim, 0.114 * i, 0.174, 0, 0.1, 0.041, 0.639);
  tile(g, bark, 0, 0.412, 0, 1.342, 0.071, 0.673);
  tile(g, oak, 0, 0.451, 0, 1.384, 0.072, 0.737, 0.036);
  tile(g, cream, -0.309, 0.494, 0, 0.452, 0.009, 0.729, 0.004);
  for (let i = 0; i < 2; i++) {
    const q = at(g, -0.294 + 0.032 * i, 0.499 + i * 0.046, -0.061, i * 0.143 - 0.09);
    for (const y of [0, 0.041]) box(q, [ink, cherry][i], 0, y, 0, 0.267, 0.006, 0.328);
    box(q, porcelain, 0.006, 0.021, 0, 0.243, 0.036, 0.317);
    box(q, [ink, cherry][i], -0.129, 0.021, 0, 0.012, 0.044, 0.328);
    for (let k = 0; k < 3; k++) box(q, brass, 0, 0.045, -0.084 + k * 0.024, 0.173 - k * 0.024, 0.003, 0.011);
  }
  tile(g, bark, 0.289, 0.501, 0.018, 0.603, 0.028, 0.365);
  mug(g, 0.426, 0.515, 0.021, porcelain, 0.861);
  round(g, porcelain, 0.171, 0.526, 0.015, 0.112, 0.023, true);
  for (let i = 0; i < 4; i++) round(
      g,
      i % 2 ? yolk : rim,
      0.17 + 0.052 * Math.sin(i * 1.57),
      0.557,
      0.018 + 0.051 * Math.cos(i * 1.57),
      0.038,
      0.035,
    );
}
function lamp(g: T.Group) {
  round(g, ink, 0, 0.038, 0, 0.258, 0.071);
  round(g, brass, 0, 0.073, 0, 0.233, 0.012);
  round(g, enamel, 0, 0.165, 0, 0.069, 0.177, true);
  round(g, brass, 0, 0.861, 0, 0.021, 1.574);
  round(g, ink, 0, 1.478, 0, 0.059, 0.167);
  round(g, shine, 0, 1.673, 0, 0.303, 0.399, true).rotation.x = pi;
  for (let i = 0; i < 32; i++) {
    const q = at(g, 0, 1.673, 0, (i * pi) / 16);
    box(q, cream, 0, 0, 0.264, 0.027, 0.413, 0.011).rotation.x = -0.215;
  }
  for (const d of [-1, 1]) round(g, enamel, 0, 1.673 + d * 0.202, 0, 0.268 - d * 0.041, 0.023);
  round(g, brass, 0.162, 1.333, 0, 0.006, 0.277);
  oval(g, brass, 0.162, 1.187, 0, 0.019, 0.043, 0.019);
  blob(g, '#ffe492', 3.44, 3.44, 0.46, true).position.y = 0.042;
}
function fig(g: T.Group) {
  const green = [std('#38633f'), std('#2d5444'), std('#69854b')];
  round(g, ink, 0, 0.038, 0, 0.223, 0.074);
  round(g, shell, 0, 0.257, 0, 0.247, 0.437, true);
  round(g, enamel, 0, 0.352, 0, 0.226, 0.081, true);
  round(g, brass, 0, 0.481, 0, 0.25, 0.017);
  round(g, bark, 0, 0.484, 0, 0.232, 0.017);
  for (let k = 0; k < 3; k++) {
    const b = at(g, 0, 0.461, 0, k * 2.1);
    const h = 1.065 - k * 0.18;
    round(b, bark, 0.067, h / 2, 0, 0.014, h).rotation.z = -0.139;
    for (let i = 0; i < 6; i++) {
      const q = at(b, 0.057 + i * 0.013, h - 0.144 * (5 - i), 0, i * 2.41);
      q.rotation.z = 0.292 + 0.085 * i;
      oval(q, green[(k + i) % 3], 0.105, 0, 0, 0.177, 0.019, 0.109);
      oval(q, green[(k + i) % 3], 0.185, 0.018, 0, 0.087, 0.017, 0.14).rotation.z = 0.242;
      box(q, green[(k + i + 2) % 3], 0.113, 0.021, 0, 0.257, 0.005, 0.004);
    }
  }
}
function cooler(g: T.Group) {
  tile(g, shell, 0, 0.831, -0.032, 0.867, 1.616, 0.682, 0.076);
  tile(g, ink, 0, 0.802, 0.285, 0.79, 1.296, 0.123, 0.031);
  for (let i = 0; i < 4; i++) {
    const base = 0.182 + 0.299 * i;
    box(g, coal, 0, base, 0.334, 0.773, 0.034, 0.103);
    box(g, ice, 0, base + 0.03, 0.362, 0.725, 0.008, 0.017);
    for (let j = 0; j < 5; j++) {
      const x = (j - 2) * 0.134;
      const h = i === 1 || !i ? 0.163 : 0.189;
      round(g, [cherry, oak, porcelain, enamel][(i + j) % 4], x, base + 0.041 + h / 2, 0.327, 0.047, h);
      round(g, brass, x, base + 0.041 + h, 0.327, 0.043, 0.014);
      if (i < 2) round(g, porcelain, x, base + h + 0.067, 0.327, 0.023, 0.048);
      round(g, porcelain, x, base + 0.128, 0.327, 0.048, 0.052);
    }
  }
  for (const d of [-1, 1]) box(g, enamel, d * 0.381, 0.789, 0.363, 0.049, 1.293, 0.044);
  box(g, glass, 0, 0.794, 0.378, 0.714, 1.18, 0.006);
  for (let i = -4; i <= 4; i++) box(g, coal, i * 0.076, 0.112, 0.312, 0.04, 0.067, 0.017);
  box(g, ink, 0, 1.519, 0.316, 0.747, 0.16, 0.042);
  panel(g, '表 莲 华', 1.519, 0.339, 0.493, 0.147, '#1a534d');
  box(g, ice, 0, 1.425, 0.367, 0.717, 0.013, 0.012);
}
function onAir(g: T.Group) {
  tile(g, ink, 0, 0.063, 0, 1.154, 0.124, 0.525, 0.042);
  tile(g, rim, 0, 0.127, 0, 1.061, 0.037, 0.458, 0.018);
  for (const a of [-1, 1]) {
    round(g, enamel, a * 0.477, 0.876, 0, 0.029, 1.502);
    round(g, brass, a * 0.477, 0.197, 0, 0.052, 0.121);
    box(g, shine, a * 0.477, 0.824, 0.023, 0.011, 0.751, 0.017);
  }
  tile(g, ink, 0, 1.571, 0, 1.377, 0.535, 0.153, 0.068);
  tile(g, brass, 0, 1.571, 0.071, 1.311, 0.492, 0.032, 0.015);
  panel(g, '●  开播中', 1.571, 0.091, 1.266, 0.441, '#9c2816');
  for (let i = 0; i < 11; i++) {
    const h = 0.043 + 0.132 * Math.abs(Math.cos(i * 4.24) * Math.sin(i * 0.47));
    box(g, shine, (i - 5) * 0.061, 1.283 - h * 0.5, 0, 0.033, h, 0.049);
  }
}
function sofa(g: T.Group) {
  legs(g, 0.743, 0.305, 0.245, 0.049);
  tile(g, bark, 0, 0.208, 0, 1.682, 0.09, 0.789);
  tile(g, piping, 0, 0.306, -0.015, 1.735, 0.184, 0.827, 0.058);
  tile(g, piping, 0, 0.708, -0.329, 1.641, 0.742, 0.159, 0.072).rotation.x = -0.097;
  for (const a of [-1, 1]) {
    tile(g, linen, a * 0.766, 0.553, -0.011, 0.218, 0.434, 0.85, 0.086);
    tile(g, linen, a * 0.332, 0.436, 0.061, 0.658, 0.149, 0.721, 0.069);
    tile(g, linen, a * 0.332, 0.797, -0.24, 0.665, 0.564, 0.229, 0.091).rotation.x = -0.177;
    tile(g, cream, a * 0.467, 0.708, -0.031, 0.354, 0.403, 0.161, 0.078).rotation.set(-0.271, -a * 0.29, a * 0.168);
    oval(g, clay, a * 0.442, 0.704, 0.051, 0.039, 0.039, 0.018);
    tile(g, cream, a * 0.759, 0.777, 0.06, 0.164, 0.022, 0.428, 0.009);
    for (let i = 0; i < 5; i++) box(g, oak, a * 0.759, 0.789, (i - 2) * 0.039 + 0.056, 0.134, 0.005, 0.017);
  }
}
function showcase(g: T.Group) {
  legs(g, 0.514, 0.212, 0.195);
  tile(g, ink, 0, 1.009, -0.242, 1.282, 1.772, 0.129);
  for (const d of [-1, 1]) box(g, enamel, d * 0.603, 1.014, -0.016, 0.079, 1.782, 0.543);
  for (let i = 0; i <= 3; i++) {
    const y = 0.182 + i * 0.567;
    tile(g, i === 3 ? oak : bark, 0, y, 0, 1.276, 0.083, 0.616, 0.033);
    box(g, brass, 0, y, 0.309, 1.177, 0.011, 0.003);
    if (i === 0) continue;
    box(g, shine, 0, y - 0.05, 0.123, 1.121, 0.013, 0.038);
  }
  const star = monument(g);
  star.position.set(0.008, 1.285, 0.087);
  star.scale.setScalar(0.0643);
  round(g, porcelain, 0, 1.39, 0.076, 0.234, 0.072);
  for (const d of [-1, 1]) {
    round(g, brass, 0.463 * d, 0.957, 0.035, 0.017, 0.349);
    box(g, rim, 0.464 * d, 0.819, 0.034, 0.078, 0.054, 0.063);
    for (let i = 0; i < 3; i++) box(g, brass, 0.477 * d - 0.036 * d * i, 1.089, 0.074, 0.011, 0.102, 0.013);
  }
  panel(g, '五星商业步行街', 1.104, 0.06, 0.828, 0.15, '#992411');
  for (let i = -2; i <= 2; i++) oval(g, shine, 0.091 * i, 1.222 - 0.009 * i * i, 0.068, 0.023);
  tile(g, ink, 0, 0.274, 0, 1.068, 0.073, 0.383, 0.029);
  box(g, porcelain, 0, 0.376, 0, 1.052, 0.046, 0.158);
  for (let i = -7; i <= 7; i++) {
    const x = i * 0.069;
    const y = 0.387 + 0.235 * (1 - (x * x) / 0.24);
    box(g, brass, x, (0.379 + y) / 2, -0.055, 0.006, y - 0.374, 0.006);
    for (const z of [-0.08, 0.08]) box(g, cherry, x, y, z, 0.082, 0.029, 0.029).rotation.z = Math.atan(-1.96 * x);
  }
  for (const d of [-1, 1]) box(g, porcelain, d * 0.389, 0.336, 0, 0.064, 0.069, 0.178);
  box(g, glass, 0, 1.032, 0.297, 1.132, 1.634, 0.005);
}
function single(g: T.Group) {
  legs(g, 0.53, 0.938, 0.245, 0.049);
  tile(g, bark, 0, 0.254, 0, 1.309, 0.263, 2.369);
  tile(g, oak, 0, 0.629, -1.106, 1.327, 0.781, 0.146, 0.073);
  tile(g, cream, 0, 0.756, -1.007, 1.216, 0.421, 0.113, 0.056);
  for (let i = -3; i < 4; i++) oval(g, linen, i * 0.155, 0.836, -0.946, 0.021, 0.02, 0.013);
  tile(g, cream, 0, 0.461, 0, 1.305, 0.221, 2.17, 0.103);
  tile(g, porcelain, -0.071, 0.641, -0.724, 0.821, 0.173, 0.412, 0.082).rotation.y = 0.062;
  tile(g, linen, 0, 0.563, 0.391, 1.322, 0.114, 1.475);
  tile(g, piping, 0, 0.613, -0.279, 1.326, 0.057, 0.188, 0.027);
  tile(g, cream, 0, 0.614, 0.815, 1.318, 0.03, 0.467, 0.014);
  for (let i = 0; i < 5; i++) {
    const z = 0.644 + i * 0.087;
    box(g, clay, 0, 0.631, z, 1.316, 0.004, 0.041);
    for (const d of [-1, 1]) box(g, cream, d * 0.652, 0.632, z, 0.046, 0.008, 0.017);
  }
}
const builds = [stool, table, lamp, fig, cooler, onAir, sofa, showcase, single];
export function classic(g: T.Group, kind: number) {
  builds[kind](g);
  bundle(g);
}
