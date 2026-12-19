import { belongings } from "./laneBelongings";
import * as T from "three";
import { half, label, pi, pool, shadow } from "./art";
import { block, walls } from "./plan";
import { LaneBatch } from "./laneBatch";
import { fuseCards } from "./laneCards";
import { base, ink, sea, nickel, iron, black, green, warm, panel, claim } from "./laneMetro";
import { stationTrims } from "./laneStation";
import type { ScreenGlass } from "./lanePlatformGlass";
import type { MetroPrint } from "./laneStationPrint";

const steel = 0x8a9ea1;

// A folded steel platform seat with a rolled leading edge, curved lumbar
// section and a perforated finish. The armrests double as luggage supports.
function seatShell() {
  const frame = new T.Shape();
  frame.moveTo(-0.357, 1.093);
  frame.quadraticCurveTo(-0.364, 0.992, -0.287, 0.675);
  frame.quadraticCurveTo(-0.25, 0.439, -0.079, 0.438);
  frame.lineTo(0.241, 0.436);
  frame.quadraticCurveTo(0.311, 0.436, 0.329, 0.392);
  frame.lineTo(0.362, 0.4);
  frame.quadraticCurveTo(0.35, 0.483, 0.237, 0.483);
  frame.lineTo(-0.052, 0.481);
  frame.quadraticCurveTo(-0.226, 0.49, -0.249, 0.691);
  frame.quadraticCurveTo(-0.309, 1.002, -0.306, 1.091);
  frame.closePath();
  const shape = new T.ExtrudeGeometry(frame, {
    depth: 1,
    bevelSegments: 1,
    bevelThickness: 0.017,
    bevelSize: 0.01,
    curveSegments: 5,
  });
  shape.translate(0, 0, -0.5);
  shape.rotateY(-half);
  return shape;
}
const seat = seatShell();
function bench(b: LaneBatch, x: number, z: number, front: number) {
  block(x - 1.94, x + 1.94, z - 0.43, z + 0.43, 1.05);
  shadow(x, z, 5.1, 1.36);
  b.rod(x - 1.849, 0.391, z, x + 1.85, 0.391, z, 0.053, iron);
  b.box(x, 0.349, z - 0.154 * front, 3.813, 0.086, 0.11, black, 1);
  for (let i = 0; i < 5; i++) {
    const u = x + (i - 2) * 0.764;
    const reserve = i === (x > 0 ? 4 : 0);
    const color = reserve ? 0xd2943e : 0x97abad;
    b.shape(seat, u, 0, z, 0.683, 1, 1, color, 3, b.turn(front < 0 ? pi : 0));
    b.box(u, 1.094, z - 0.333 * front, 0.702, 0.038, 0.081, reserve ? warm : steel, 1);
    b.box(u, 0.417, z + 0.343 * front, 0.712, 0.041, 0.045, nickel, 1);
    if (i % 2 === 0) {
      b.box(u, 0.191, z, 0.068, 0.384, 0.109, iron, 1);
      b.box(u, 0.041, z, 0.087, 0.076, 0.616, steel, 1);
      for (const s of [-1, 1]) {
        b.box(u, 0.019, z + s * 0.293, 0.119, 0.034, 0.094, black);
        b.rod(u, 0.111, z, u, 0.381, z + s * 0.211, 0.026, nickel);
      }
    }
  }
  for (let i = 0; i < 6; i++) {
    const u = x + (i - 2.5) * 0.747;
    b.rod(u, 0.395, z, u, 0.674, z + 0.218 * front, 0.023, nickel);
    b.rod(u, 0.403, z, u, 0.692, z - 0.155 * front, 0.025, steel);
    b.rod(u, 0.673, z + 0.219 * front, u, 0.69, z - 0.176 * front, 0.036, nickel);
    b.box(u, 0.708, z, 0.068, 0.031, 0.321, black, 1);
  }
  if (x < 0 && front < 0) belongings(b, x, z);
}

function wallDoors(b: LaneBatch, glass: ScreenGlass, s: number, c: MetroPrint) {
  const entrance = s > 0;
  const angle = entrance ? pi : 0;
  const edge = entrance ? 72.836 : 77.178;
  const opening = 14 * s;
  const wallsHere = walls.filter((w) => w.kind === "car" && (entrance ? w.s < 75 : w.n > 75));
  for (const wall of wallsHere) {
    const x = (wall.l + wall.r) * 0.5;
    const w = wall.r - wall.l;
    const f = b.frame(x, edge, angle);
    const count = Math.round(w / 2.116);
    const spacing = w / count;
    f.box(0, 0.468, 0.01, w, 0.761, 0.049, 0x7b9092, 1);
    f.box(0, 0.123, 0.047, w, 0.237, 0.094, ink, 1);
    f.box(0, 0.746, 0.059, w, 0.162, 0.061, sea, 1);
    f.box(0, 0.815, 0.061, w, 0.027, 0.081, nickel, 1);
    f.box(0, 2.494, 0.034, w, 0.647, 0.079, 0x5c7476, 1);
    f.box(0, 2.723, 0.074, w, 0.291, 0.081, iron, 1);
    f.box(0, 2.837, 0.102, w, 0.119, 0.126, ink, 1);
    f.box(0, 2.568, 0.073, w, 0.087, 0.053, entrance ? sea : 0xb1794b, 1);
    f.box(0, 2.182, 0.076, w, 0.096, 0.061, ink, 1);
    glass.bay(b, x, edge - s * 0.023, w, angle);
    for (let i = 0; i <= count; i++) {
      const u = -w / 2 + i * spacing;
      f.box(u, 1.418, 0.076, 0.082, 2.814, 0.092, iron, 1);
      f.box(u - 0.009, 1.394, 0.122, 0.024, 2.691, 0.021, nickel, 1);
      f.box(u, 2.508, 0.146, 0.073, 0.057, 0.028, 0x58706b, 1);
      if (i === count) continue;
      const m = u + spacing * 0.5;
      for (const sign of [-1, 1]) {
        f.box(m + sign * 0.032, 1.417, 0.084, 0.027, 2.794, 0.079, steel, 1);
        f.box(m + sign * 0.197, 0.473, 0.082, 0.326, 0.084, 0.076, 0x526469, 1);
        f.box(m + sign * 0.324, 1.186, 0.067, 0.547, 0.042, 0.042, 0xab8634);
        f.box(m + sign * 0.261, 2.339, 0.079, 0.412, 0.061, 0.026, ink, 1);
      }
      f.box(m, 1.486, 0.086, 0.024, 2.748, 0.054, black, 1);
      f.box(m, 2.771, 0.121, spacing - 0.22, 0.024, 0.041, entrance ? 0x7fcacb : 0xcb9559, 2);
      if (i % 3 === 1) {
        const [u0, v] = f.point(m, 0.149);
        label(u0, 1.301, v, 0.752, 0.18, angle, "请 勿 倚 靠", "", "#414a46", "#f7df9f", 0, b.root);
      }
    }
  }
  // The real opening has a luminous portal, a gap plate and floor arrows.
  // The repeated panels either side of it stay closed and deliberately dim.
  for (const dir of [-1, 1]) {
    const q = opening + 1.291 * dir;
    b.box(q, 1.311, edge, 0.093, 2.616, 0.166, ink, 1);
    b.box(q + dir * 0.108, 1.224, edge - s * 0.131, 0.117, 2.349, 0.052, nickel, 1);
    b.box(q + dir * 0.128, 1.671, edge - s * 0.163, 0.041, 1.243, 0.029, green, 2);
    b.box(q + dir * 0.128, 0.629, edge - s * 0.163, 0.041, 0.614, 0.029, 0x9b772e, 1);
    b.box(q, 2.447, edge, 0.098, 0.328, 0.261, green, 2);
  }
  b.box(opening, 0.029, edge, 2.611, 0.057, 0.476, iron, 1);
  for (let j = 0; j < 5; j++) b.box(opening, 0.061, edge + 0.092 * (j - 2), 2.516, 0.021, 0.029, nickel, 1);
  b.box(opening, 2.911, edge, 2.671, 0.151, 0.261, ink, 1);
  if (entrance) {
    b.box(opening, 2.513, edge, 2.581, 0.588, 0.129, sea, 1);
    panel(b, c.bay, opening, 2.531, edge - 0.093, 2.348, 0.441, pi);
    panel(b, c.ride, 0, 1.624, edge - 0.212, 3.819, 0.72, pi);
    panel(b, c.ride, -11.611, 1.687, edge - 0.212, 3.142, 0.628, pi);
  } else {
    panel(b, c.off, opening, 2.544, 76.804, 2.298, 0.447, pi);
    panel(b, c.end, opening, 2.558, edge + 0.129, 1.548, 0.478, 0);
    panel(b, c.arrival, 0, 1.667, edge + 0.204, 3.819, 0.743, 0);
  }
  for (let i = 0; i < 38; i++) {
    const x = (i - 18.5) * 0.924;
    b.box(x, 0.012, edge - s * 0.537, 0.882, 0.017, 0.067, entrance ? 0xeab64a : 0xe29a48);
    for (const d of [-1, 1]) {
      b.box(x + d * 0.176, 0.017, edge - s * 0.765, 0.033, 0.019, 0.112, 0x947536, 0, 0.312);
    }
  }
  for (const dir of [-1, 1]) {
    const u = opening + dir * 0.832;
    for (let j = 0; j < 3; j++) {
      const z = edge - s * (0.838 + j * 0.347);
      const a = dir > 0 ? -1 : 1;
      for (const q of [-1, 1]) b.box(
          u + 0.089 * q,
          0.023,
          z,
          0.237,
          0.021,
          0.057,
          entrance ? 0xe3c14e : green,
          1,
          a * q * 0.67,
        );
    }
  }
}

function walkway(b: LaneBatch, c: MetroPrint, entry: boolean) {
  const s = entry ? 1 : -1;
  const z = entry ? 67.334 : 82.839;
  const angle = entry ? 0 : pi;
  const map = entry ? c.trip : c.after;
  if (entry) {
    for (const side of [-1, 1]) {
      panel(b, c.inlet, side * 3.581, 1.669, z, 2.23, 0.893, angle);
      panel(b, map, side * 7.191, 1.713, z, 4.119, 1.071, angle);
      panel(b, c.panels[side > 0 ? 1 : 2], side * 11.91, 1.789, z, 3.531, 1.82, angle);
      panel(b, c.panels[side > 0 ? 2 : 1], side * 15.996, 1.789, z, 3.354, 1.81, angle);
      b.box(side * 10.061, 2.829, z - 0.019, 15.848, 0.147, 0.151, ink, 1);
      b.box(side * 10.06, 2.717, z + 0.039, 15.825, 0.057, 0.058, 0x78d3d6, 2);
    }
  } else {
    panel(b, c.end, -10.591, 1.814, z, 2.411, 0.904, angle);
    panel(b, c.after, -6.94, 1.671, z, 4.138, 1.097, angle);
    panel(b, c.panels[0], -2.391, 1.691, z, 3.876, 1.96, angle);
    panel(b, c.panels[3], 7.115, 1.727, z, 4.019, 2.061, angle);
    panel(b, c.end, 10.584, 1.807, z, 2.211, 0.866, angle);
    b.box(2.501, 1.683, z + 0.081, 4.647, 1.842, 0.169, 0x69362a, 1);
    label(
      2.501,
      1.684,
      z - 0.051,
      4.358,
      1.611,
      pi,
      "云岸里   开放日",
      "不用再搬家了",
      "#823d26",
      "#ffe8bc",
      0,
      b.root,
    );
    b.box(2.714, 2.849, z + 0.072, 29.381, 0.124, 0.161, ink, 1);
    b.box(2.703, 2.737, z - 0.014, 29.412, 0.045, 0.069, warm, 2);
  }
  for (const side of [-1, 1]) {
    bench(b, side * (entry ? 11.89 : 8), entry ? 69 : 81.85, s);
    const q = side * 17.869;
    panel(b, entry ? c.inlet : c.end, q, 1.622, entry ? 70.096 : 79.727, 2.553, 0.974, -side * half);
    const t = entry ? 0x75d5cf : 0xffad71;
    pool(q - side * 0.682, base + 1.579, entry ? 70.081 : 79.779, t, 3.892, 5.07);
    const nearby = entry ? 71.916 : 78.111;
    const anchor = side * 17.613;
    b.box(anchor, 2.638, nearby, 0.374, 0.202, 0.339, ink, 1);
    b.rod(anchor, 2.686, nearby, anchor, 3, nearby, 0.021, steel);
    b.box(anchor - side * 0.074, 2.523, nearby, 0.349, 0.178, 0.246, nickel, 1, 0, 0, side * 0.231);
    b.cyl(anchor - side * 0.24, 2.499, nearby, 0.069, 0.051, black, 1, half, half);
    b.cyl(anchor - side * 0.271, 2.499, nearby, 0.039, 0.019, 0x34565a, 1, half, half);
    b.box(anchor - side * 0.279, 2.561, nearby + 0.067, 0.024, 0.022, 0.024, 0xe53323, 2);
  }
  const which = entry ? 71.2 : 79.491;
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * 3.968;
    b.box(x, 2.916, which, 3.897, 0.087, 0.558, ink, 1);
    b.box(x, 2.875, which + 0.173, 3.834, 0.036, 0.037, steel, 1);
    b.box(x, 2.876, which - 0.173, 3.832, 0.037, 0.041, steel, 1);
  }
}

function concourseExit(b: LaneBatch, c: MetroPrint) {
  const x = -14;
  b.box(x, 2.587, 82.967, 4.032, 0.684, 0.341, 0x4c3529, 1);
  panel(b, c.project, x, 2.584, 82.767, 3.879, 0.56, pi);
  b.box(x, 2.212, 82.946, 3.714, 0.039, 0.049, 0xf0ac53, 2);
  b.box(x, 0.008, 85.94, 1.994, 0.009, 5.814, 0x7e3327);
  for (const s of [-1, 1]) {
    const u = x + s * 1.872;
    b.box(u, 1.513, 85.999, 0.112, 3.077, 5.908, 0x52352c);
    for (let j = 0; j < 22; j++) b.box(u - s * 0.066, 1.458, 83.123 + j * 0.261, 0.079, 2.764, 0.143, 0x76503c);
    b.box(u - s * 0.078, 0.179, 85.938, 0.081, 0.142, 5.826, 0xb0874a, 1);
    b.box(u - s * 0.087, 0.291, 85.937, 0.044, 0.026, 5.814, 0xffcb79, 2);
    b.box(u - s * 0.079, 2.751, 85.933, 0.109, 0.145, 5.821, 0xf1b262, 2);
    b.box(x + s * 0.953, 0.015, 85.941, 0.043, 0.016, 5.817, 0xc5a05b, 1);
    b.box(x + s * 0.897, 0.015, 85.941, 0.016, 0.016, 5.817, 0xc5a05b, 1);
    for (const j of [-1, 1]) {
      const q = 85.982 + j * 1.339;
      panel(
        b,
        c.panels[s < 0 ? (j < 0 ? 0 : 3) : j < 0 ? 3 : 0],
        u - s * 0.211,
        1.59,
        q,
        2.112,
        1.231,
        -s * half,
      );
      pool(u - s * 0.472, base + 1.783, q, 0xffac6e, 2.819, 3.144);
      b.box(u - s * 0.168, 2.361, q, 0.211, 0.052, 2.173, 0xc58b48, 1);
      b.box(u - s * 0.237, 2.329, q, 0.058, 0.022, 2.052, warm, 2);
    }
  }
  // Recessed stone portals continue the showroom wall to the carpet.
  for (const side of [-1, 1]) {
    b.box(x + side * 1.441, 1.493, 88.755, 0.924, 2.981, 0.118, 0x453631, 1);
    b.box(x + side * 1.051, 1.268, 88.666, 0.088, 2.534, 0.079, 0xb78a58, 1);
    b.box(x + side * 1.179, 1.289, 88.671, 0.046, 2.516, 0.072, 0xffb65e, 2);
    b.box(x + side * 1.703, 0.179, 88.669, 0.319, 0.184, 0.103, 0x93683e, 1);
  }
  b.box(x, 2.736, 88.776, 2.086, 0.591, 0.087, 0x4c3428);
  b.box(x, 2.547, 88.665, 2.198, 0.073, 0.137, 0xb78a58, 1);
  b.box(x, 2.497, 88.656, 2.17, 0.021, 0.051, warm, 2);
  pool(x, base + 2.43, 88.197, 0xffac62, 2.909, 3.462);
  for (let i = 0; i < 5; i++) {
    const q = 83.511 + i * 1.139;
    b.box(x, 2.926, q, 3.806, 0.111, 0.109, 0x724f3d);
    b.box(x, 2.85, q, 2.71, 0.034, 0.033, 0xbb8350, 1);
  }
}
export function nearPlatform(c: MetroPrint, glass: ScreenGlass) {
  const b = new LaneBatch(base, "棠下 · 末班车发车站台");
  stationTrims(b, 70, 5.774, 17.947);
  wallDoors(b, glass, 1, c);
  walkway(b, c, true);
  fuseCards(b.root);
  b.bake();
}
export function farPlatform(c: MetroPrint, glass: ScreenGlass) {
  const b = new LaneBatch(base, "朱村 · 抵达站台");
  stationTrims(b, 80, 5.807, 17.948);
  wallDoors(b, glass, -1, c);
  walkway(b, c, false);
  concourseExit(b, c);
  const letter = claim(b, c, 13.4, 80, 4);
  fuseCards(b.root);
  b.bake();
  return letter;
}
