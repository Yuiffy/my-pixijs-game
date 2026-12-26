import { cubes } from "./afterHours";
import { type Room, flat, oak, steel, shell, cloth, on, half } from "./hoursKit";
import { monitors } from "./hoursOfficeScreens";
import { printRoom } from "./hoursOfficePrint";
import { signingDesk, socket } from "./hoursOfficePower";

const dark = 0x223039;
const edge = 0x65757a;
const linen = 0xd8cfb7;
const swivel = 0x2b4349;
const maple = 0xa48b68;

function chair(k: Room, x: number, z: number, tilt: number, jacket: boolean) {
  k.shade(x, z, 1.07, 0.98, 0.7);
  k.cyl(x, 0.272, z, 0.045, 0.32, dark, steel);
  k.cyl(x, 0.335, z, 0.024, 0.21, edge, steel);
  for (let i = 0; i < 5; i++) {
    const angle = i * Math.PI * 0.4 + tilt;
    const a = x + 0.283 * Math.cos(angle);
    const b = z + 0.283 * Math.sin(angle);
    k.line(x, 0.17, z, a, 0.081, b, 0.023, swivel);
    k.cyl(a, 0.049, b, 0.039, 0.051, dark, shell, 0, half);
  }
  k.box(x, 0.425, z, 0.481, 0.05, 0.443, dark, shell, tilt);
  k.orb(x, 0.479, z, 0.541, 0.112, 0.486, jacket ? 0x475059 : swivel, cloth, tilt);
  for (const sign of [-1, 1]) {
    const a = x + 0.242 * sign;
    k.line(a, 0.46, z, a, 0.641, z - 0.025, 0.018, dark);
    k.box(a, 0.655, z, 0.051, 0.032, 0.223, dark, shell, tilt);
    k.line(x + 0.145 * sign, 0.406, z - 0.14, x + 0.212 * sign, 0.564, z - 0.284, 0.016, dark);
    k.line(x + 0.212 * sign, 0.564, z - 0.284, x + 0.207 * sign, 0.96, z - 0.344, 0.017, dark);
  }
  k.box(x, 0.746, z - 0.304, 0.415, 0.41, 0.029, swivel, cloth, 0, -0.145);
  for (let i = 0; i < 9; i++) k.box(x, 0.581 + 0.041 * i, z - 0.301 - i * 0.006, 0.381, 0.008, 0.024, 0x192a32, flat, 0, -0.145);
  k.orb(x, 0.942, z - 0.336, 0.481, 0.092, 0.106, dark, cloth);
  if (jacket) {
    k.orb(x + 0.053, 0.952, z - 0.349, 0.396, 0.095, 0.139, 0x846455, cloth);
    k.box(x + 0.055, 0.746, z - 0.39, 0.343, 0.43, 0.06, 0x765a50, cloth, 0, -0.092, -0.06);
    k.line(x + 0.139, 0.95, z - 0.399, x + 0.244, 0.533, z - 0.437, 0.051, 0x876351, cloth);
    k.line(x - 0.031, 0.923, z - 0.438, x - 0.065, 0.595, z - 0.419, 0.012, 0x503e39, cloth);
  }
}

// A pair of jobs share the same divider but no longer share the same
// version of the drawing. Leave the path between each pair unobstructed.
function desk(k: Room, x: number, z: number, w: number) {
  k.shade(x, z + 0.18, w * 1.29, 2.19, 0.88);
  k.box(x, 0.715, z + 0.339, w, 0.042, 1.145, dark, steel);
  k.box(x, 0.748, z + 0.339, w + 0.014, 0.038, 1.16, maple, oak);
  k.box(x, 1.028, z + 0.86, w, 0.544, 0.052, 0x536f71, cloth);
  k.box(x, 1.312, z + 0.86, w, 0.018, 0.067, edge, steel);
  k.box(x, 0.559, z + 0.652, w - 0.18, 0.109, 0.211, 0x1a282c, flat);
  for (const sign of [-1, 1]) {
    const a = x + sign * (w / 2 - 0.056);
    k.box(a, 0.039, z + 0.351, 0.071, 0.067, 0.966, edge, steel);
    k.box(a, 0.368, z + 0.354, 0.071, 0.667, 0.19, edge, steel);
    k.box(a, 0.619, z + 0.351, 0.093, 0.161, 0.687, edge, steel);
    k.box(a, 1.019, z + 0.857, 0.035, 0.592, 0.07, edge, steel);
    k.shade(a, z + 0.35, 0.36, 1.51, 0.79);
  }
}

function paperwork(k: Room, x: number, z: number, n: number) {
  let y = 0.768;
  for (let i = 0; i < n; i++) {
    const a = k.rnd() * 0.18 - 0.085;
    const h = 0.012 + 0.024 * k.rnd();
    k.box(x, y + 0.004, z, 0.247, 0.008, 0.312, i % 3 ? 0x95705c : 0x3c625e, shell, a);
    k.box(x, y + 0.008 + h / 2, z, 0.231, h, 0.299, linen, flat, a);
    y += h + 0.009;
  }
  for (let i = 0; i < 6; i++) k.box(x - 0.011, y + 0.001, z - 0.055 + 0.023 * i, 0.113 + k.rnd() * 0.077, 0.0015, 0.003, edge);
}

function breakTime(k: Room, x: number, z: number, n: number) {
  if (n % 3 === 0) {
    k.vase(x, 0.847, z, 0.077, 0.156, 0x747a69);
    k.cyl(x, 0.926, z, 0.072, 0.009, 0x473627);
    for (let i = 0; i < 10; i++) {
      const a = i * 2.41;
      const h = 0.115 + k.rnd() * 0.175;
      const dx = Math.sin(a) * 0.093;
      const dz = Math.cos(a) * 0.097;
      k.line(x, 0.909, z, x + dx, 0.919 + h, z + dz, 0.004, 0x526844, flat);
      k.orb(x + dx, 0.916 + h, z + dz, 0.062, 0.118, 0.023, i % 2 ? 0x728c4d : 0x405f42, shell, a, 0.8);
    }
  } else if (n % 3 === 1) {
    // A cold takeaway meal, chopsticks laid back over the folded lid.
    k.box(x, 0.802, z, 0.21, 0.061, 0.168, 0xcdc7ac, shell, -0.04);
    k.box(x, 0.84, z, 0.22, 0.015, 0.18, linen, shell, -0.04);
    k.box(x, 0.85, z, 0.035, 0.002, 0.147, 0xa23c30);
    for (const s of [-1, 1]) k.line(
        x - 0.105,
        0.86,
        z + 0.066 + s * 0.006,
        x + 0.109,
        0.86,
        z - 0.064 + s * 0.006,
        0.0045,
        maple,
        oak,
      );
  } else {
    k.cyl(x, 0.825, z, 0.042, 0.114, 0x385863, shell);
    for (let i = 0; i < 8; i++) k.line(
        x,
        0.808,
        z,
        x + 0.075 * (k.rnd() - 0.5),
        0.905 + k.rnd() * 0.125,
        z + 0.086 * (k.rnd() - 0.5),
        0.0045,
        k.pick([0xb17345, 0x364447, 0xd79f55]),
        flat,
      );
  }
  const a = x > 0.01 ? x - 0.067 : x + 0.067;
  k.cyl(a, 0.82, z - 0.289, 0.047, 0.104, linen, shell);
  k.cyl(a, 0.873, z - 0.289, 0.041, 0.005, 0x56352c);
  k.orb(a + 0.043, 0.826, z - 0.289, 0.045, 0.058, 0.022, linen, shell);
  k.cyl(a, 0.793, z - 0.289, 0.048, 0.015, 0x386068, shell);
}

// A small counterbalanced drafting light left burning at one desk.
function taskLamp(k: Room, x: number, z: number, side: number) {
  const a = x - 0.657 * side;
  const base = z + 0.232;
  k.cyl(a, 0.781, base, 0.109, 0.022, dark, steel);
  k.cyl(a, 0.797, base, 0.054, 0.012, edge, steel);
  k.line(a, 0.797, base, a - 0.05 * side, 1.119, base + 0.188, 0.014, dark, steel);
  k.line(a + 0.035 * side, 0.8, base, a - 0.014 * side, 1.119, base + 0.188, 0.008, edge, steel);
  k.cyl(a - 0.04 * side, 1.119, base + 0.188, 0.036, 0.077, dark, steel, 0, half);
  k.line(a - 0.037 * side, 1.119, base + 0.188, a + 0.132 * side, 1.313, base, 0.014, dark);
  k.line(a - 0.012 * side, 1.119, base + 0.188, a + 0.16 * side, 1.31, base, 0.008, edge);
  k.cyl(a + 0.149 * side, 1.316, base, 0.044, 0.067, dark, steel);
  k.vase(a + 0.149 * side, 1.258, base, 0.103, 0.089, 0x9e6340, steel);
  k.cyl(a + 0.149 * side, 1.21, base, 0.072, 0.013, 0xffdb9c, on);
  k.light(a, base, 0xfbac62, 0.896, 0.9);
  const pool = k.glow(a + 0.143 * side, 1.198, base - 0.047, 0.46, 0.34, 0xffb462, 0.27);
  k.steps.push((h) => {
    pool.material.opacity = h.choice ? 0.015 : 0.32;
  });
}

function station(
  k: Room,
  x: number,
  z: number,
  side: number,
  index: number,
  screen: ReturnType<typeof monitors>["screen"],
) {
  const a = side * (0.071 + (index % 4) * 0.044);
  const machineZ = z + 0.443;
  const computerX = x - 0.022 * side;
  k.box(computerX, 0.784, machineZ, 0.304, 0.024, 0.207, dark, steel, a);
  k.box(computerX, 0.934, machineZ + 0.022, 0.071, 0.288, 0.041, edge, steel);
  k.box(computerX, 1.098, machineZ, 0.704, 0.424, 0.057, dark, shell, a);
  k.box(computerX, 1.114, machineZ, 0.721, 0.427, 0.026, 0x151c21, flat, a);
  const forward = (dx: number, dz: number) => [
    computerX + dx * Math.cos(a) + dz * Math.sin(a),
    machineZ - dx * Math.sin(a) + dz * Math.cos(a),
  ];
  const [u, v] = forward(0, -0.031);
  screen(u, 1.118, v, a, index);
  const [b, e] = forward(-0.318, -0.031);
  k.box(b, 0.909, e, 0.016, 0.004, 0.005, 0x7bd9c7, on, a);
  k.box(x, 0.775, z - 0.031, 0.856, 0.008, 0.36, 0x283d40, cloth);
  k.box(x, 0.792, z - 0.04, 0.49, 0.027, 0.157, 0x253035, shell);
  for (let row = 0; row < 5; row++) for (let col = 0; col < 14; col++) {
      if (row === 0 && col >= 4 && col < 9) continue;
      k.box(
        x + (col - 6.5) * 0.032,
        0.808,
        z - 0.098 + row * 0.029,
        0.027,
        0.013,
        0.024,
        col === 0 && row === 4 ? 0x9c5a45 : 0x536068,
        shell,
      );
    }
  k.box(x - 0.013, 0.808, z - 0.098, 0.151, 0.013, 0.022, 0x576970, shell);
  k.orb(x - 0.352, 0.794, z - 0.065, 0.077, 0.045, 0.122, dark, shell);
  k.line(x - 0.356, 0.784, z - 0.003, x - 0.316, 0.778, z + 0.21, 0.003, 0x232523, flat);
  k.line(x - 0.316, 0.778, z + 0.21, x - 0.181, 0.774, z + 0.43, 0.003, 0x232523, flat);
  // Drawer pedestal with a recessed pull on the front of each tray.
  const cab = x + side * 0.558;
  k.box(cab, 0.361, z + 0.296, 0.343, 0.594, 0.546, 0x596769, shell);
  k.shade(cab, z + 0.29, 0.785, 1.28, 0.94);
  for (let i = 0; i < 3; i++) {
    k.box(cab, 0.193 + 0.184 * i, z + 0.021, 0.33, 0.176, 0.023, 0x8d9387, shell);
    k.box(cab, 0.235 + 0.184 * i, z + 0.005, 0.122, 0.021, 0.014, dark, steel);
  }
  for (let i = 0; i < 3; i++) {
    const dx = 0.492 + 0.088 * i;
    const h = 0.207 + k.rnd() * 0.115;
    k.box(
      x + dx * side,
      0.77 + h * 0.5,
      z + 0.612,
      0.082,
      h,
      0.239,
      k.pick([0x9c583f, 0x48626a, 0x7e8c7e]),
      cloth,
    );
    k.box(x + dx * side, 0.861, z + 0.489, 0.053, 0.076, 0.007, linen);
  }
  const notes = 1 + ((index * 5) % 3);
  for (let i = 0; i < notes; i++) {
    k.box(
      x + (-0.559 + 0.102 * i) * side,
      1.106 + 0.083 * Math.sin(index + i * 1.99),
      z + 0.827,
      0.085,
      0.096,
      0.004,
      [0xbad4ad, 0xe7ce75, 0xee9f68][(i + index) % 3],
      flat,
      0,
      0,
      0.163 * Math.sin(index * 1.74 + i),
    );
  }
  paperwork(k, x - side * 0.601, z + 0.558, (index % 5) + 1);
  breakTime(k, x + side * 0.584, z + 0.197, index);
  if (index === 2 || index === 5) taskLamp(k, x, z, side);
  chair(
    k,
    x + side * 0.04,
    z - 0.6 + (index % 3) * 0.044,
    (k.rnd() - 0.5) * 0.19,
    index === 1 || index === 8 || index === 6,
  );
}

export function office(k: Room) {
  const displays = monitors(k);
  let count = 0;
  for (const side of [-1, 1]) for (const q of cubes) {
      const x = side * q.x;
      desk(k, x, q.z, q.w - 0.097);
      const n = q.w > 3 ? 2 : 1;
      for (let i = 0; i < n; i++) {
        station(k, x + (i - 0.5 * (n - 1)) * 1.665, q.z, side, count, displays.screen);
        count++;
      }
      k.light(x, q.z + 0.094, 0x69c9cf, 1.98, 0.52);
    }
  displays.install();
  socket(k);
  printRoom(k);
  signingDesk(k);
}
