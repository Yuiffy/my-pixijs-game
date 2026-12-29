import * as T from "three";
import { box, half, label, pi, plane, shadow } from "./art";
import { block } from "./plan";
import type { LaneBatch } from "./laneBatch";
import type { MetroPrint, StationPanel } from "./laneStationPrint";
import type { Play } from "./play";
import { ownResources } from "./firstFrame";

export const base = -7.2;
export const ink = 0x162932;
export const sea = 0x186774;
export const nickel = 0xadbab9;
export const iron = 0x425559;
export const black = 0x101f24;
export const amber = 0xf1b33d;
export const white = 0xe6eddd;
export const green = 0x71efc1;
export const warm = 0xffcb79;

export function panel(
  b: LaneBatch,
  art: StationPanel,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  a: number,
  tilt = 0,
) {
  const f = b.frame(x, z, a);
  f.box(0, y, -0.074, w + 0.116, h + 0.116, 0.117, ink, 1, 0, tilt);
  f.box(0, y, -0.019, w + 0.047, h + 0.047, 0.027, nickel, 1, 0, tilt);
  plane(art, x, y, z, w, h, a, tilt, 0, b.root);
}
export function hang(
  b: LaneBatch,
  art: StationPanel,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  back?: StationPanel,
) {
  for (const s of [-1, 1]) {
    b.rod(x + s * w * 0.368, y + 0.054, z, x + s * w * 0.368, 3.006, z, 0.017, nickel);
    b.box(x + s * w * 0.368, 2.973, z, 0.142, 0.043, 0.137, iron, 1);
  }
  panel(b, art, x, y, z - 0.106, w, h, pi);
  if (back) panel(b, back, x, y, z + 0.106, w, h, 0);
  b.box(x, y, z, w + 0.13, h + 0.127, 0.139, ink, 1);
  b.box(x, y - h * 0.5 - 0.059, z, w * 0.811, 0.024, 0.067, 0x88d9c5, 2);
}

export function terminal(b: LaneBatch, cards: MetroPrint, x: number, z: number) {
  block(x - 1.13, x + 1.13, z - 0.43, z + 0.43, 2);
  shadow(x, z, 3, 1.79);
  const kiosk = x > 0 ? 3 : 1;
  b.box(x, 0.077, z, 2.216, 0.153, 0.797, black, 1);
  b.box(x, 2.149, z, 2.271, 0.072, 0.907, iron, 1);
  b.box(x, 2.183, z + 0.413, 2.139, 0.031, 0.079, 0xb9fff3, 2);
  for (const s of [-1, 1]) {
    const u = x + s * 0.564;
    b.box(u, 1.121, z - 0.063, 1.094, 1.996, 0.604, nickel, 1);
    b.box(u, 1.375, z + 0.278, 1.002, 1.061, 0.116, iron, 1);
    b.box(u, 0.47, z + 0.284, 1.038, 0.697, 0.186, 0x758586, 1);
    b.box(u, 0.834, z + 0.315, 1.067, 0.08, 0.21, ink, 1);
    b.box(u, 0.848, z + 0.422, 1.047, 0.036, 0.071, nickel, 1);
    b.box(u, 1.284, z + 0.34, 0.971, 0.844, 0.066, ink);
    panel(b, cards.machine[s < 0 ? 0 : 1], u, 1.339, z + 0.412, 0.713, 0.504, 0);
    b.box(u, 0.593, z + 0.389, 0.749, 0.212, 0.047, black, 1);
    b.box(u, 0.624, z + 0.419, 0.612, 0.061, 0.011, 0x091219);
    b.box(u, 0.538, z + 0.431, 0.619, 0.012, 0.023, nickel, 1);
    b.box(u - 0.269, 0.72, z + 0.413, 0.102, 0.014, 0.021, s < 0 ? 0x9cf6bf : 0xe67833, 2);
    label(
      u,
      1.982,
      z + 0.309,
      0.973,
      0.163,
      0,
      `自 动 售 票  0${kiosk + (s > 0 ? 1 : 0)}`,
      "",
      "#145663",
      "#cbfff3",
      0,
      b.root,
    );
    b.box(u, 1.982, z + 0.271, 0.989, 0.183, 0.071, sea);
    b.box(u, 1.76, z + 0.328, 0.928, 0.054, 0.086, sea, 1);
    b.box(u, 1.734, z + 0.372, 0.883, 0.017, 0.045, 0xb2ecdc, 2);
    b.box(u, 0.951, z + 0.397, 0.93, 0.113, 0.048, 0x516465, 1);
    for (let i = 0; i < 4; i++) {
      const q = u - 0.293 + i * 0.195;
      b.box(q, 0.952, z + 0.426, 0.144, 0.085, 0.016, ink, 1);
      b.box(q, 0.97, z + 0.439, 0.113, 0.017, 0.012, i === 3 ? amber : nickel);
    }
    b.cyl(u - 0.453, 1.602, z + 0.391, 0.03, 0.012, 0x168764, 2, 0, half);
    b.cyl(u + 0.443, 1.602, z + 0.391, 0.03, 0.012, 0x983e2e, 2, 0, half);
    for (const side of [-1, 1]) {
      b.box(u + side * 0.51, 1.116, z + 0.264, 0.027, 1.957, 0.137, steel, 1);
      b.box(u + side * 0.431, 0.318, z + 0.381, 0.054, 0.051, 0.039, iron, 1);
    }
    for (let j = 0; j < 6; j++) b.box(u, 0.216 + j * 0.036, z + 0.387, 0.603, 0.011, 0.018, iron);
  }
  // Coin exchange panel between both spines.
  b.box(x, 1.346, z + 0.386, 0.132, 0.526, 0.094, nickel, 1);
  b.box(x, 1.421, z + 0.439, 0.031, 0.112, 0.022, black);
  b.box(x, 1.538, z + 0.445, 0.062, 0.012, 0.022, amber, 2);
  b.cyl(x, 1.225, z + 0.446, 0.042, 0.018, sea, 1, 0, half);
}
const steel = 0x779093;
function foldedUmbrella(b: LaneBatch, x: number, z: number, angle: number) {
  const f = b.frame(x, z, angle);
  f.rod(-0.344, 0.966, 0, 0.271, 0.968, 0, 0.008, iron);
  f.rod(-0.283, 0.973, 0, 0.194, 0.975, 0, 0.041, 0x365679, 0);
  for (let i = 0; i < 4; i++) {
    const v = (i - 1.5) * 0.019;
    f.rod(-0.287, 0.964, v, 0.214, 0.962, v * 1.42, 0.019, i % 2 ? 0x273647 : 0x36516a, 0);
  }
  f.box(-0.102, 0.967, 0, 0.047, 0.091, 0.098, 0x8f6651);
  f.rod(0.201, 0.968, 0, 0.323, 0.968, 0, 0.026, black);
}
function wallWindow(b: LaneBatch, x: number, away: number, id: number) {
  const edge = id === 3 ? 51 : 83;
  const a = away > 0 ? 0 : pi;
  const z = edge + 0.131 * away;
  const f = b.frame(x, z, a);
  const color = id === 3 ? sea : 0x854934;
  f.box(0, 1.527, 0, 2.992, 2.566, 0.161, iron, 1);
  f.box(0, 1.613, 0.101, 2.774, 1.514, 0.071, 0x6f8287, 1);
  for (let i = 0; i < 19; i++) f.box(0, 0.916 + i * 0.078, 0.144, 2.757, 0.023, 0.046, nickel, 1);
  f.box(0, 0.814, 0.148, 2.855, 0.087, 0.218, ink, 1);
  f.box(0, 0.749, 0.1, 2.761, 0.164, 0.101, color);
  f.box(0, 2.554, 0.13, 2.926, 0.497, 0.13, color, 1);
  label(
    x,
    2.552,
    z + 0.21 * away,
    2.813,
    0.413,
    a,
    id === 3 ? "失 物 招 领" : "信 件 代 收",
    id === 3 ? "Lost and Found" : "Station Mail",
    id === 3 ? "#114452" : "#783027",
    "#ffe9b7",
    0,
    b.root,
  );
  f.box(0, 2.273, 0.234, 2.894, 0.033, 0.049, id === 3 ? 0x8deeef : warm, 2);
  for (const side of [-1, 1]) {
    f.box(side * 1.37, 1.549, 0.166, 0.047, 1.49, 0.041, black);
    f.box(side * 1.426, 0.406, 0.104, 0.113, 0.813, 0.179, ink, 1);
  }
}
export function claim(b: LaneBatch, cards: MetroPrint, x: number, z: number, id: number) {
  const front = id === 3 ? 1 : -1;
  const a = id === 3 ? 0 : pi;
  const color = id === 3 ? sea : 0x8b5840;
  block(x - 0.85, x + 0.85, z - 0.51, z + 0.51, 0.89);
  box(x, base + 0.434, z, 1.692, 0.819, 0.966, 0xb4c7c3, 1);
  box(x, base + 0.889, z, 1.734, 0.045, 1.038, 0xdbd8c4, 1);
  shadow(x, z, 2.611, 1.734);
  wallWindow(b, x, front, id);
  const f = b.frame(x, z, a);
  f.box(0, 0.066, 0, 1.734, 0.128, 0.934, iron, 1);
  f.box(0, 0.851, 0, 1.751, 0.046, 1.04, nickel, 1);
  for (const s of [-1, 1]) {
    const p = s * 0.407;
    f.box(p, 0.549, 0.488, 0.781, 0.477, 0.038, color, 1);
    f.box(p, 0.682, 0.521, 0.222, 0.023, 0.035, nickel, 1);
    f.box(p, 0.375, 0.514, 0.717, 0.027, 0.019, iron, 1);
    f.box(p, 0.256, 0.497, 0.781, 0.086, 0.022, ink);
    f.box(s * 0.852, 0.479, 0.013, 0.051, 0.767, 0.964, color, 1);
    for (const t of [-1, 1]) {
      f.box(s * 0.826, 0.429, t * 0.482, 0.049, 0.846, 0.044, nickel, 1);
      f.box(s * 0.836, 0.101, t * 0.477, 0.066, 0.169, 0.067, iron, 1);
    }
  }
  const [u, v] = f.point(-0.535, -0.261);
  f.box(-0.535, 0.947, -0.261, 0.402, 0.076, 0.168, black, 1);
  f.box(-0.535, 1.083, -0.269, 0.398, 0.161, 0.041, iron, 1);
  const group = new T.Group();
  b.root.add(group);
  const readout = plane(cards.claim[0], u, 1.083, v + front * 0.022, 0.371, 0.124, a, 0, 0, group);
  ownResources(readout, ...cards.claim.map(m => m.map!));
  for (let i = 0; i < 4; i++) f.box(-0.612, 0.921 + i * 0.008, 0.143, 0.269, 0.007, 0.344, i === 3 ? white : 0x95725a);
  for (let i = 0; i < 7; i++) f.box(-0.61, 0.954, 0.084 + i * 0.019, 0.201, 0.008, 0.002, iron);
  f.rod(-0.363, 0.932, 0.081, -0.401, 0.93, 0.259, 0.012, black);
  if (id === 3) {
    foldedUmbrella(b, x + 0.405, z - 0.237, 0.062);
    f.box(0.557, 0.961, 0.149, 0.221, 0.107, 0.242, 0x7d5137, 0, 0, 0.092);
    f.box(0.557, 0.973, 0.15, 0.228, 0.039, 0.249, 0x4d3028);
  } else {
    // Keep the avenue-facing edge clear so the upright letter is visible
    // from the far end of the platform, even at crouching height.
    for (let i = 0; i < 2; i++) {
      const q = i * 0.024;
      const h = 0.963 + i * 0.101;
      f.box(0.581, h, -0.251, 0.41 - q, 0.097, 0.315 - q, 0xb57c4a);
      f.box(0.581, h, -0.251, 0.061, 0.101, 0.323 - q, 0xd0a668);
      f.box(0.581, h, -0.251, 0.419 - q, 0.103, 0.044, 0xcc9451);
      f.box(0.568, h + 0.054, -0.261, 0.229, 0.008, 0.128, white);
      for (let k = 0; k < 7; k++) f.box(0.492 + k * 0.019, h + 0.061, -0.26, 0.009, 0.007, 0.073, ink);
      f.box(0.581, h, -0.087 - q * 0.5, 0.021, 0.047, 0.008, 0xaf632f);
    }
  }
  return (p: Play) => {
    readout.material = cards.claim[p.items.has(id) ? 1 : 0];
  };
}
