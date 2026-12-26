import * as T from "three";
import { paint, pi } from "./art";
import { cloth, half, oak, shell, steel, type Room } from "./hoursKit";
import { benchTools } from "./wharfMachineDesk";
import { reelHeight, transmission } from "./wharfMachineDrive";

const brass = 0xc7934c;
const bakelite = 0x252224;
const tin = 0x8d9381;
const jade = 0x24504a;
const dark = 0x162e2b;
const wood = 0x773e26;

function table(k: Room) {
  // A travelling workbench. The metal-edged cases go under the table
  // between screenings, leaving the sole strip of daylight down the middle.
  k.shade(0, 8.2, 2.89, 1.92, 0.91);
  k.light(-0.26, 7.954, 0xffd292, 1.821, 0.879);
  k.light(0.49, 8.371, 0xc5eee6, 1.69, 0.566);
  k.box(0, 0.788, 8.2, 1.878, 0.083, 1.137, 0x5c301e, oak);
  for (let i = 0; i < 6; i++) {
    k.box(0, 0.841, 7.721 + i * 0.191, 1.87, 0.038, 0.19, i % 2 ? 0x996342 : 0xa97148, oak);
  }
  for (const s of [-1, 1]) {
    k.box(0.943 * s, 0.813, 8.2, 0.019, 0.08, 1.16, brass, steel);
    k.box(0, 0.815, 8.2 + s * 0.575, 1.875, 0.083, 0.021, 0x70482e, oak);
    k.box(0, 0.847, 8.2 + s * 0.579, 1.871, 0.008, 0.015, brass, steel);
    k.box(s * 0.814, 0.276, 8.2, 0.048, 0.056, 0.978, 0x27454a, steel);
    k.line(s * 0.813, 0.726, 7.727, s * 0.813, 0.297, 8.333, 0.012, tin, steel);
    k.line(s * 0.805, 0.726, 8.666, s * 0.805, 0.297, 8.081, 0.012, tin, steel);
    for (const end of [-1, 1]) {
      const x = s * 0.813;
      const z = 8.2 + end * 0.483;
      k.shade(x, z, 0.454, 0.368, 0.91);
      k.box(x, 0.393, z, 0.071, 0.74, 0.069, dark, steel);
      k.box(x, 0.037, z, 0.092, 0.074, 0.086, bakelite, shell);
      k.box(x, 0.735, z, 0.089, 0.082, 0.087, brass, steel);
      k.box(x, 0.061, z, 0.093, 0.009, 0.088, tin, steel);
      k.box(s * 0.846, 0.814, 8.2 + end * 0.576, 0.189, 0.074, 0.025, brass, steel);
      for (const i of [-1, 1]) k.cyl(s * 0.846 + i * 0.056, 0.813, 8.2 + end * 0.585, 0.008, 0.009, tin, steel, half);
      k.line(x, 0.515, z, x - s * 0.248, 0.745, z, 0.016, dark, steel);
    }
    k.box(0, 0.283, 8.2 + s * 0.457, 1.617, 0.053, 0.049, dark, steel);
  }
  k.box(0, 0.301, 8.2, 1.533, 0.036, 0.901, wood, oak);
  for (const s of [-1, 1]) {
    const x = s * 0.384;
    const h = s < 0 ? 0.29 : 0.337;
    const y = 0.32 + h / 2;
    k.box(x, y, 8.204, 0.683, h, 0.734, s < 0 ? 0x684431 : 0x303c36, cloth);
    k.box(x, y + 0.051, 8.204, 0.69, 0.014, 0.742, bakelite, shell);
    for (const d of [-1, 1]) {
      k.box(x + 0.221 * d, y, 8.203, 0.059, h + 0.004, 0.741, 0x39251a, oak);
      k.box(x + 0.221 * d, y + 0.041, 7.828, 0.052, 0.072, 0.02, brass, steel);
      k.box(x + 0.221 * d, y + 0.042, 7.814, 0.031, 0.046, 0.013, tin, steel);
      k.box(x + 0.073 * d, y - 0.031, 7.803, 0.018, 0.017, 0.077, brass, steel);
    }
    k.box(x, y - 0.031, 7.772, 0.16, 0.026, 0.029, bakelite, shell);
  }
}

function badge() {
  return paint(720, 155, (c, w, h) => {
    const bg = c.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#855b32");
    bg.addColorStop(0.38, "#dfba75");
    bg.addColorStop(1, "#ae7842");
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#202c29";
    c.fillRect(8, 8, w - 16, h - 16);
    c.fillStyle = bg;
    c.textBaseline = "middle";
    c.textAlign = "center";
    c.font = "bold 76px SimSun,serif";
    c.fillText("西 堤", 149, 82);
    c.fillRect(268, 26, 3, 104);
    c.font = "bold 53px Georgia,SimSun,serif";
    c.fillText("8 mm  放映机", 480, 80);
    for (const x of [29, w - 29]) {
      c.beginPath();
      c.arc(x, h / 2, 8, 0, pi * 2);
      c.fill();
      c.fillStyle = "#604025";
      c.fillRect(x - 6, h / 2 - 1, 12, 3);
      c.fillStyle = bg;
    }
  });
}

function housing(k: Room) {
  // The lamp house, gate, and coaxial glass stop exactly at the beam origin.
  const x = 0.43;
  k.box(x, 0.948, 8.17, 0.608, 0.115, 0.624, dark, steel);
  k.box(x, 0.901, 8.17, 0.617, 0.027, 0.629, bakelite, shell);
  k.box(x, 0.991, 8.17, 0.614, 0.013, 0.627, brass, steel);
  k.sheet(x, 0.944, 7.851, 0.307, 0.066, badge());
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) {
      k.cyl(x + a * 0.236, 0.876, 8.17 + b * 0.233, 0.038, 0.032, bakelite, shell);
      k.cyl(x + a * 0.236, 0.885, 8.17 + b * 0.233, 0.04, 0.008, brass, steel);
    }
    for (let i = -2; i <= 2; i++) k.box(x + a * 0.223 + i * 0.021, 0.942, 7.856, 0.009, 0.044, 0.009, 0x101e20, shell);
    k.box(x + 0.279 * a, 1.162, 8.155, 0.029, 0.313, 0.458, jade, steel);
    k.box(x + 0.298 * a, 1.145, 8.148, 0.014, 0.214, 0.377, dark, steel);
    for (let i = 0; i < 13; i++) k.box(x + 0.307 * a, 1.145, 7.98 + 0.028 * i, 0.013, 0.192, 0.011, tin, steel, 0, -0.058);
    k.box(x + 0.292 * a, 1.283, 8.143, 0.036, 0.018, 0.438, brass, steel);
  }
  k.box(x, 1.158, 8.146, 0.55, 0.323, 0.466, jade, steel);
  k.box(x, 1.153, 7.917, 0.526, 0.294, 0.025, dark, steel);
  k.box(x, 1.153, 7.9, 0.502, 0.273, 0.014, 0x38605a, steel);
  k.box(x, 1.16, 7.888, 0.488, 0.011, 0.011, brass, steel);
  for (const dx of [-0.234, 0.234]) {
    for (const h of [1.033, 1.269]) k.cyl(x + dx, h, 7.89, 0.006, 0.021, tin, steel, half);
  }
  for (let i = -4; i < 5; i++) k.box(0.62, 1.081 + 0.011 * i, 7.888, 0.069, 0.006, 0.012, bakelite, shell);
  k.box(x, 1.326, 8.148, 0.565, 0.033, 0.47, 0x356260, steel);
  for (let i = 0; i < 13; i++) k.box(x, 1.345, 8.072 + i * 0.021, 0.316, 0.008, 0.009, bakelite, shell);
  for (const a of [-1, 1]) {
    k.box(x + 0.203 * a, 1.336, 8.15, 0.026, 0.023, 0.422, tin, steel);
    k.cyl(x + 0.203 * a, 1.348, 8.314, 0.006, 0.006, bakelite, shell);
  }
  k.box(x, 1.19, 8.375, 0.323, 0.263, 0.117, bakelite, steel);
  for (const [z, r, d, c] of [
    [8.422, 0.108, 0.044, dark],
    [8.485, 0.085, 0.126, 0x252325],
    [8.487, 0.087, 0.016, brass],
    [8.55, 0.068, 0.082, bakelite],
    [8.567, 0.071, 0.008, brass],
    [8.59, 0.072, 0.04, dark],
    [8.605, 0.069, 0.009, brass],
  ]) k.cyl(x, 1.26, z, r, d, c, steel, half);
  for (let j = 0; j < 32; j++) {
    const a = (pi * j) / 16;
    k.line(
      x + 0.085 * Math.cos(a),
      1.26 + 0.085 * Math.sin(a),
      8.444,
      x + 0.085 * Math.cos(a),
      1.26 + 0.085 * Math.sin(a),
      8.47,
      0.0032,
      tin,
      steel,
    );
  }
  // Two gripped supply arms carry the spool bearings above the gate.
  for (const [cx, dx] of [
    [0.282, 0.269],
    [0.67, 0.592],
  ]) {
    k.box(dx, 1.338, 7.992, 0.082, 0.093, 0.141, bakelite, steel);
    k.line(dx, 1.343, 8.008, cx, reelHeight, 7.977, 0.034, jade, steel);
    k.line(dx, 1.35, 8.035, cx, reelHeight, 8.001, 0.017, brass, steel);
    k.cyl(cx, reelHeight, 7.971, 0.039, 0.098, dark, steel, half);
    k.cyl(cx, reelHeight, 7.884, 0.013, 0.104, brass, steel, half);
  }
  const lead = new T.CatmullRomCurve3([
    new T.Vector3(0.731, 0.94, 8.317),
    new T.Vector3(0.802, 0.944, 8.319),
    new T.Vector3(0.85, 0.871, 8.377),
    new T.Vector3(0.754, 0.87, 8.592),
    new T.Vector3(0.483, 0.873, 8.692),
    new T.Vector3(0.317, 0.883, 8.563),
    new T.Vector3(0.182, 0.872, 8.499),
    new T.Vector3(0.069, 0.875, 8.607),
    new T.Vector3(0.075, 0.872, 8.727),
  ]).getPoints(39);
  for (let i = 1; i < lead.length; i++) {
    const a = lead[i - 1];
    const b = lead[i];
    k.line(a.x, Math.max(0.868, a.y), a.z, b.x, Math.max(0.868, b.y), b.z, 0.0076, bakelite, shell);
  }
  k.box(0.74, 0.94, 8.313, 0.057, 0.047, 0.043, bakelite, shell);
  k.box(0.075, 0.873, 8.727, 0.052, 0.026, 0.064, dark, steel);
}

export function wharfMachine(k: Room) {
  table(k);
  housing(k);
  const run = transmission(k);
  const join = benchTools(k);
  return (time: number, speed: number, light: number, spliced: number) => {
    run(time, speed, light);
    join(time, spliced);
  };
}
