import { pi } from "./art";
import { ceramic, cloth, lamp, metal, palette as p, plaster, wood, type Kit } from "./dateKit";
import type { Pane } from "./dateSky";

const half = pi / 2;
const walnut = 0x5a3628;
const rib = 0x29413c;
const warm = 0xe2ad73;
const blue = 0x71bfce;

// The brass bays stand on the existing sill. Nothing projects into the
// running lane. Keep a solid return where the second shutter meets the wall.
function glassBay(k: Kit, pane: Pane, x: number, from: number, to: number) {
  const z = (from + to) * 0.5;
  const w = to - from;
  const a = w * 0.5;
  const f = k.frame(x, z, -half);
  pane(x + 0.039, 2.134, z, w, 2.366, -half);
  f.box(0, 3.52, 0, w, 0.519, 0.147, walnut, wood);
  f.box(0, 3.358, 0.091, w, 0.024, 0.085, p.brass, metal);
  f.box(0, 0.974, 0.046, w, 0.062, 0.246, p.wood, wood);
  f.box(0, 2.776, 0.051, w, 0.066, 0.076, p.iron, metal);
  f.box(0, 2.762, 0.094, w, 0.018, 0.021, p.brass, metal);
  for (const sign of [-1, 1]) {
    const edge = sign * (a - 0.058);
    f.box(edge, 2.105, 0.035, 0.126, 2.361, 0.133, rib, metal);
    f.box(sign * a * 0.38, 2.08, 0.041, 0.049, 2.295, 0.08, p.iron, metal);
    f.box(sign * a * 0.38, 2.08, 0.087, 0.018, 2.295, 0.024, p.zinc, metal);
    // Small corner panes and folds at each end catch the wall lights.
    for (let i = 0; i < 4; i++) {
      const u = edge - sign * (0.07 + 0.06 * i);
      f.box(u, 2.136, 0.098 + 0.021 * (i % 2), 0.098, 2.253 - i * 0.063, 0.08, i % 2 ? 0x6a4430 : 0xa76c38, cloth, sign * 0.16);
    }
    f.box(edge - sign * 0.141, 1.671, 0.151, 0.314, 0.047, 0.053, p.brass, metal);
    f.box(sign * a * 0.65, 1.301, 0.039, 0.024, 0.624, 0.032, p.iron, metal);
    // The swept brass fan is confined to the transom: at eye height
    // there is a broad view of the city and the changing weather.
    for (let j = 0; j < 5; j++) {
      const u = (sign * (j + 0.5) * a) / 5;
      f.rod(u * 0.84, 2.79, 0.077, u, 3.27, 0.077, 0.011, p.brass);
    }
  }
  f.box(0, 1.586, 0.041, w, 0.034, 0.052, rib, metal);
  for (let i = 0; i < 10; i++) {
    const u = w * ((i + 0.5) / 10 - 0.5);
    f.box(u, 1.285, 0.028, 0.017, 0.553, 0.029, rib, metal);
  }
  k.light(x - 0.391, z, blue, 4.17, 0.73);
  k.shadow(x - 0.094, z, 0.74, w + 0.2, 0.45);
}

// Deep, alternating shelves at the turns. The warm strip faces down so it
// cannot be confused with the green escape lamps and the shutter buttons.
function teaChest(k: Kit, x: number, z: number, w: number) {
  const f = k.frame(x, z, -half);
  f.box(0, 2.24, -0.278, w, 2.691, 0.08, 0x23312c, wood);
  f.box(0, 3.18, 0, w, 0.631, 0.226, walnut, wood);
  for (const s of [-1, 1]) f.box(s * (w * 0.5 - 0.066), 2.019, -0.08, 0.109, 2.244, 0.463, walnut, wood);
  for (let i = 0; i < 4; i++) {
    const y = 0.971 + i * 0.632;
    f.box(0, y, -0.061, w, 0.062, 0.444, p.rosewood, wood);
    f.box(0, y, 0.161, w, 0.014, 0.015, p.brass, metal);
    if (i) f.box(0, y - 0.054, -0.155, w - 0.171, 0.015, 0.039, warm, lamp);
  }
  for (let j = 0; j < 5; j++) {
    const u = (j - 2) * w * 0.154;
    const [a, b] = f.point(u, -0.039);
    const high = j % 2 === 0;
    // Glazed tea caddies, tiny upturned cups and a line of kraft boxes.
    const h = high ? 0.213 : 0.163;
    k.cyl(a, 1.637 + h * 0.5, b, 0.113, h, high ? 0x376b67 : 0xae5e37, ceramic);
    k.cyl(a, 1.651 + h, b, 0.12, 0.032, p.brass, metal);
    f.box(u, 1.641 + h * 0.5, 0.076, 0.069, 0.104, 0.01, p.linen, cloth);
    f.box(u, 2.394, -0.015, 0.233, 0.249, 0.227, high ? 0xac7947 : 0x8b4b37, wood);
    f.box(u, 2.394, 0.103, 0.035, 0.253, 0.009, p.brass, metal);
    k.pot(a, 1.054, b, 0.072, 0.11, p.ivory);
    k.cyl(a, 1.098, b, 0.074, 0.015, 0x2c5965, ceramic);
  }
  k.light(x - 0.37, z, warm, 2.93, 0.63);
}

function post(k: Kit, x: number, z: number) {
  k.box(x, 2.174, z, 0.193, 2.589, 0.21, walnut, wood);
  k.box(x - 0.117, 2.137, z, 0.062, 0.717, 0.22, p.iron, metal);
  k.box(x - 0.171, 2.137, z, 0.107, 0.561, 0.16, p.cream, lamp);
  for (const y of [1.853, 2.42]) k.box(x - 0.17, y, z, 0.15, 0.043, 0.224, p.brass, metal);
  k.glow(x - 0.301, 2.147, z, p.lantern, 0.883, 1.342, 0.38);
  k.light(x - 0.27, z, p.lantern, 2.59, 0.41);
}

export function teaGallery(k: Kit, pane: Pane, x: number) {
  k.box(x, 0.451, 63.5, 0.211, 0.928, 29, p.rosewood, wood);
  k.box(x, 3.668, 63.5, 0.22, 0.446, 29, walnut, wood);
  for (const y of [0.137, 0.927, 3.477]) k.box(x - 0.113, y, 63.5, 0.091, 0.066, 29, p.brass, metal);
  for (let i = 0; i < 20; i++) {
    const z = 49.725 + i * 1.45;
    k.box(x - 0.113, 0.548, z, 0.014, 0.581, 1.311, walnut, wood);
    k.box(x - 0.131, 0.529, z, 0.028, 0.493, 1.203, p.rosewood, wood);
  }
  for (const [a, b] of [[49.34, 54.57], [55.1, 60.211], [65.14, 69.695], [70.121, 74.827]]) glassBay(k, pane, x, a, b);
  for (const [a, b] of [[49, 49.34], [54.57, 55.1], [60.211, 65.14], [69.695, 70.121], [74.827, 75.23], [77.57, 78]]) {
    k.box(x, 2.212, (a + b) / 2, 0.182, 2.781, b - a, 0x937562, plaster);
  }
  teaChest(k, x, 76.4, 2.34);
  for (const z of [49.2, 54.835, 60.413, 64.832, 69.908, 75.028, 77.8]) post(k, x, z);
}
