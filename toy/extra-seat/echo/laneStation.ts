import { polishedFloor, wetFootsteps } from "./lanePolish";
import { half, label, pi, pool } from "./art";
import { ground } from "./plan";
import { LaneBatch } from "./laneBatch";
import { fuseCards } from "./laneCards";
import { gateControls } from "./laneGates";
import { base, ink, sea, nickel, iron, black, panel, claim, terminal } from "./laneMetro";
import type { MetroPrint } from "./laneStationPrint";
import type { Play } from "./play";

export function stairwell(c: MetroPrint) {
  const b = new LaneBatch(-3.6, "棠下站 · B口");
  const slope = Math.atan(0.6);
  // Arch and fluorescent canopy, clear of the existing three-lamp shutter.
  b.box(0, 3.14, 44.53, 4.158, 0.229, 1.32, ink, 1, -0.001, -0.067);
  b.box(0, 3.193, 43.885, 4.216, 0.173, 0.182, nickel, 1);
  b.box(0, 3.106, 43.791, 4.213, 0.097, 0.068, sea, 1);
  b.box(0, 3.012, 43.813, 4.193, 0.036, 0.09, 0x89fff0, 2);
  b.box(0, 3.465, 44.569, 3.346, 0.749, 0.361, iron, 1);
  label(
    0,
    3.476,
    44.363,
    3.271,
    0.642,
    pi,
    "棠 下 站　B",
    "TANGXIA    STATION",
    "#155350",
    "#cdfde7",
    0,
    b.root,
  );
  for (const s of [-1, 1]) {
    b.box(s * 1.96, 1.527, 44.952, 0.081, 3.081, 0.181, iron, 1);
    b.box(s * 1.903, 1.411, 44.847, 0.045, 2.606, 0.101, nickel, 1);
    b.box(s * 1.924, 1.323, 44.817, 0.036, 1.987, 0.067, 0x5cbbaf, 2);
    b.box(s * 1.874, 2.731, 44.778, 0.138, 0.329, 0.191, sea, 1);
    b.rod(s * 1.893, 2.628, 44.883, s * 1.893, 3.068, 43.867, 0.031, ink);
    b.box(s * 1.839, 1.95, 44.765, 0.209, 0.33, 0.092, iron);
    for (let i = 0; i < 3; i++) {
      const h = 0.23 + i * 0.041;
      b.box(s * 1.988, h - 1.806, 48, 0.016, 0.029, 6.997, iron, 1, 0, slope);
    }
    b.box(s * 1.969, -0.246, 48, 0.063, 0.262, 6.943, sea, 1, 0, slope);
    b.box(s * 1.927, -0.117, 48, 0.031, 0.036, 6.916, nickel, 1, 0, slope);
    b.box(s * 1.941, -0.358, 48, 0.041, 0.021, 6.936, 0x80beb9, 2, 0, slope);
    b.box(s * 1.862, 0.998, 48, 0.167, 0.121, 6.928, iron, 1, 0, slope);
    b.box(s * 1.831, 0.933, 48, 0.059, 0.023, 6.941, 0x99c9c3, 2, 0, slope);
    b.rod(s * 1.788, 0.673, 45, s * 1.788, -2.923, 51, 0.023, nickel);
    b.rod(s * 1.8, 0.947, 45, s * 1.8, 0.777, 44.876, 0.046, nickel);
    b.rod(s * 1.8, -2.648, 51, s * 1.802, -2.891, 51.15, 0.046, nickel);
    for (let i = 0; i < 6; i++) {
      const z = 45.2 + i;
      const y = ground(z) + 3.6;
      b.cyl(s * 1.799, y + 0.037, z, 0.073, 0.079, black, 1);
      b.rod(s * 1.841, y + 0.724, z, s * 1.967, y + 0.725, z, 0.023, steel);
      b.box(s * 1.955, y + 0.739, z, 0.057, 0.139, 0.113, iron, 1);
    }
    for (let i = 0; i < 2; i++) {
      const z = 46.62 + i * 2.728;
      const y = ground(z) + 5.77;
      panel(b, s > 0 ? c.right : c.left, s * 1.916, y, z, 1.541, 0.327, -s * half, -s * slope);
    }
    // Saw-tooth anti-slip plates track the actual 20 treads.
    for (let i = 0; i < 20; i++) {
      const z = 45.15 + i * 0.3;
      const y = ground(z) + 3.6;
      b.box(s * 1.856, y + 0.067, z + 0.024, 0.234, 0.134, 0.261, iron, 1);
      b.box(
        s * 1.862,
        y + 0.135,
        z + 0.04,
        0.137,
        0.017,
        0.171,
        i % 4 === 1 ? 0xffffaf : steel,
        i % 4 === 1 ? 2 : 1,
      );
    }
  }
  for (let i = 0; i < 7; i++) {
    const z = 45.448 + i * 0.858;
    b.box(0, ground(z) + 6.489, z, 3.892, 0.048, 0.081, 0x546965, 1, 0, slope);
  }
  for (let i = 0; i < 20; i++) {
    const z = 45.15 + i * 0.3;
    const y = ground(z) + 3.6;
    b.box(0, y + 0.008, z + 0.062, 3.51, 0.013, 0.021, iron, 1);
    b.box(0, y - 0.038, z + 0.151, 3.478, 0.059, 0.012, black);
  }
  fuseCards(b.root);
  b.bake();
}

const steel = 0x859e9e;

export function stationTrims(b: LaneBatch, z: number, depth: number, len: number) {
  polishedFloor(b, z, len * 2, depth);
  const edges = Math.floor(len / 2);
  for (const s of [-1, 1]) {
    b.box(s * (len - 0.041), 2.898, z, 0.106, 0.193, depth, iron, 1);
    b.box(s * (len - 0.049), 2.832, z, 0.118, 0.038, depth, nickel, 1);
    b.box(s * (len - 0.049), 0.442, z, 0.093, 0.039, depth, steel, 1);
    for (let i = 0; i < edges; i++) {
      const x = s * (0.892 + i * 1.928);
      b.box(x, 2.988, z, 0.033, 0.054, depth, iron, 1);
    }
  }
  const n = Math.round(depth / 1.12);
  for (let i = 0; i < n; i++) {
    const q = z + depth * ((i + 0.5) / n - 0.5);
    b.box(0, 2.977, q, 2 * len - 0.132, 0.047, 0.029, iron, 1);
  }
  for (let i = 0; i < n; i++) {
    if (i % 2) continue;
    const q = z + depth * ((i + 0.5) / n - 0.5);
    for (const side of [-1, 1]) {
      const x = side * (3.311 + 3.802 * (i % 4));
      b.box(x, 2.961, q, 1.136, 0.052, 0.393, 0x3b4a4f, 1);
      for (let j = 0; j < 5; j++) b.box(x, 2.917, q - 0.153 + j * 0.074, 1.096, 0.042, 0.026, 0x738281, 1);
    }
  }
  const floorCount = Math.floor(depth / 2.163);
  for (let i = 0; i < floorCount; i++) {
    const q = z + depth * ((i + 0.5) / floorCount - 0.5);
    b.box(0, 0.004, q, 2 * len - 0.097, 0.006, 0.019, 0x505b55);
  }
  for (const s of [-1, 1]) for (const x of [1.763, 7.22, 12.122]) {
      b.box(s * x, 0.004, z, 0.018, 0.006, depth - 0.024, 0x344646);
    }
}

function pillar(b: LaneBatch, cards: MetroPrint, x: number, z: number) {
  for (const side of [-1, 1]) {
    b.box(x + side * 0.761, 1.492, z, 0.052, 2.952, 1.661, 0x8d9e98, 1);
    b.box(x, 2.631, z + side * 0.787, 1.681, 0.093, 0.081, steel, 1);
    b.box(x, 2.743, z + side * 0.784, 1.687, 0.153, 0.062, ink, 1);
    b.box(x, 2.653, z + side * 0.816, 1.586, 0.027, 0.048, 0x7bcecb, 2);
    b.box(x, 0.464, z + side * 0.797, 1.661, 0.057, 0.068, nickel, 1);
    for (const cross of [-1, 1]) {
      b.box(x + side * 0.768, 1.57, z + cross * 0.768, 0.084, 2.302, 0.081, steel, 1);
      b.box(x + side * 0.768, 0.241, z + cross * 0.768, 0.12, 0.489, 0.127, iron, 1);
    }
    panel(b, cards.inlet, x, 1.679, z + side * 0.822, 1.247, 0.506, side < 0 ? pi : 0);
    const outsideX = x + side * 0.872;
    panel(b, cards.trip, outsideX, 1.616, z, 1.381, 0.376, side * half);
    b.box(x + side * 0.811, 2.111, z, 0.063, 0.359, 1.531, sea, 1);
    label(
      x + side * 0.851,
      2.108,
      z,
      1.424,
      0.291,
      side * half,
      "双 人 同 行",
      "",
      "#176361",
      "#e1eede",
      0,
      b.root,
    );
  }
}

function adWall(b: LaneBatch, cards: MetroPrint, s: number) {
  for (let i = 0; i < 4; i++) {
    const q = 52.947 + i * 3.906;
    const which = s > 0 ? i : 3 - i;
    panel(b, cards.panels[which], s * 14.882, 1.597, q, 3.249, 1.794, -s * half);
    b.box(s * 14.897, 2.613, q, 0.144, 0.049, 3.196, i % 2 === 0 ? 0xffc778 : 0xbcfff2, 2);
    b.box(s * 14.899, 0.584, q, 0.128, 0.052, 3.166, ink, 1);
    pool(s * 14.299, base + 1.881, q, which % 2 ? 0x5af3f4 : 0xff7b56, 3.101);
  }
}

function utility(b: LaneBatch, x: number, z: number, a: number, id: number) {
  const f = b.frame(x, z, a);
  f.box(0, 1.25, 0, 1.18, 2.502, 0.061, iron, 1);
  f.box(0, 1.203, 0.047, 1.056, 2.344, 0.049, 0x858f86, 1);
  f.box(0, 1.267, 0.078, 0.019, 2.321, 0.013, ink);
  for (const side of [-1, 1]) {
    f.box(side * 0.063, 1.144, 0.108, 0.027, 0.212, 0.042, iron, 1);
    for (let i = 0; i < 6; i++) f.box(side * 0.267, 0.348 + i * 0.036, 0.077, 0.327, 0.019, 0.026, iron, 1);
  }
  f.box(0, 2.276, 0.085, 0.873, 0.057, 0.044, 0xbe4629, 1);
  const [u, v] = f.point(0, 0.091);
  label(
    u,
    1.689,
    v,
    0.849,
    0.277,
    a,
    id === 0 ? "消 火 栓" : "站务专用",
    "",
    id === 0 ? "#893025" : "#163d46",
    "#f2e4c8",
    0,
    b.root,
  );
}
export function concourse(cards: MetroPrint) {
  const b = new LaneBatch(base, "棠下 · 双人闸");
  stationTrims(b, 59, 15.906, 14.993);
  wetFootsteps(b);
  for (const s of [-1, 1]) {
    terminal(b, cards, s * 5, 51.55);
    for (const z of [55, 64]) pillar(b, cards, s * 9, z);
    adWall(b, cards, s);
    utility(b, s * 7.246, 51.072, 0, s < 0 ? 0 : 1);
    panel(b, cards.trip, s * 9.494, 1.614, 51.129, 2.98, 0.818, 0);
    panel(b, cards.ride, s * 11.794, 2.179, 66.871, 4.281, 0.868, pi);
    b.box(s * 8.451, 2.84, 66.926, 12.887, 0.193, 0.137, ink, 1);
    b.box(s * 8.431, 2.763, 66.858, 12.786, 0.037, 0.024, 0xa2deda, 2);
    b.box(s * 8.371, 0.416, 66.941, 12.687, 0.037, 0.106, nickel, 1);
  }
  panel(b, cards.panels[2], 13.141, 1.639, 51.162, 2.993, 1.618, 0);
  for (const x of [-11.3, 11.3]) for (const t of [-1, 1]) {
      b.box(x + t * 0.681, 1.551, 51.054, 0.063, 2.869, 0.104, iron, 1);
    }
  const claimBadge = claim(b, cards, -13.2, 53, 3);
  const updatePads = gateControls(b, cards);
  fuseCards(b.root);
  b.bake();
  return (p: Play) => {
    claimBadge(p);
    updatePads(p);
  };
}
