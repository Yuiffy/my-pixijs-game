import { cubes } from "./afterHours";
import { cloth, oak, on, shell, steel, velvet, type Room } from "./hoursKit";

const pi = Math.PI;
const tau = pi * 2;
const brass = 0xe1b15b;
const vermilion = 0xc8222d;
const plum = 0x621323;
const ivory = 0xffe9cb;
const wood = 0x51201b;

export function setting(k: Room, x: number, z: number, yaw: number) {
  const sn = Math.sin(yaw);
  const cs = Math.cos(yaw);
  function at(dx: number, dz: number): [number, number] {
    return [x + cs * dx + sn * dz, z - sn * dx + cs * dz];
  }
  function box(
    dx: number,
    y: number,
    dz: number,
    w: number,
    h: number,
    d: number,
    c: number,
    m: number,
    a = 0,
    tilt = 0,
    roll = 0,
  ) {
    const [px, pz] = at(dx, dz);
    k.box(px, y, pz, w, h, d, c, m, yaw + a, tilt, roll);
  }
  function oval(
    dx: number,
    y: number,
    dz: number,
    w: number,
    h: number,
    d: number,
    c: number,
    m: number,
    a = 0,
    tilt = 0,
    roll = 0,
  ) {
    const [px, pz] = at(dx, dz);
    k.orb(px, y, pz, w, h, d, c, m, yaw + a, tilt, roll);
  }
  function cyl(dx: number, y: number, dz: number, r: number, h: number, c: number, m: number) {
    const [px, pz] = at(dx, dz);
    k.cyl(px, y, pz, r, h, c, m);
  }
  function vase(dx: number, y: number, dz: number, r: number, h: number, c: number, m: number) {
    const [px, pz] = at(dx, dz);
    k.vase(px, y, pz, r, h, c, m);
  }
  function rod(
    dx: number,
    y: number,
    dz: number,
    ex: number,
    h: number,
    ez: number,
    r: number,
    c: number,
    m = steel,
  ) {
    const [px, pz] = at(dx, dz);
    const [qx, qz] = at(ex, ez);
    k.line(px, y, pz, qx, h, qz, r, c, m);
  }
  return { at, box, oval, cyl, vase, rod, yaw, x, z };
}
export type Setting = ReturnType<typeof setting>;

function cover(k: Room, f: Setting, royal: boolean) {
  const { box, rod, at, oval } = f;
  const satin = royal ? 0xf0d4ac : 0xe4be87;
  const [cx, cz] = at(0, 0.899);
  k.shade(cx, cz, 0.82, 0.79, 0.81);
  // The backs face the aisle. A folded sash and two loose tails are visible
  // from the doorway; a soft piping edge catches the light on the far side.
  for (const s of [-1, 1]) {
    rod(0.151 * s, 0.028, 1.048, 0.139 * s, 0.463, 1.027, 0.015, wood, oak);
    rod(0.162 * s, 0.019, 0.741, 0.134 * s, 0.457, 0.761, 0.015, wood, oak);
  }
  box(0, 0.457, 0.889, 0.391, 0.087, 0.364, plum, velvet);
  box(0, 0.666, 1.036, 0.396, 0.493, 0.069, satin, cloth, 0, 0.061);
  oval(0, 0.904, 1.052, 0.396, 0.148, 0.074, satin, cloth);
  box(0, 0.745, 1.04, 0.403, 0.121, 0.081, vermilion, velvet, 0, 0.06);
  box(0, 0.799, 1.043, 0.405, 0.005, 0.083, brass, cloth);
  for (const s of [-1, 1]) {
    oval(s * 0.054, 0.755, 1.091, 0.12, 0.063, 0.041, vermilion, cloth, 0, 0, s * 0.32);
    box(s * 0.046, 0.615, 1.086, 0.042, 0.258, 0.012, 0x921224, velvet, 0, 0.08, s * 0.33);
  }
  oval(0, 0.742, 1.109, 0.042, 0.054, 0.033, brass, steel);
}

export function place(f: Setting, dx: number, z: number, top: number, chopsticks = true) {
  const { box, vase, cyl, rod, oval } = f;
  // Stacked porcelain, a red napkin, folded paper chopstick rest and
  // a little tea left under a gilt lip. Cup and chopsticks stay on one side.
  box(dx, top + 0.003, z, 0.327, 0.006, 0.232, 0x972027, cloth);
  cyl(dx, top + 0.012, z, 0.095, 0.01, brass, steel);
  vase(dx, top + 0.023, z, 0.092, 0.022, ivory, shell);
  cyl(dx, top + 0.034, z, 0.08, 0.002, 0xe9d7b5, shell);
  vase(dx, top + 0.059, z - 0.008, 0.059, 0.056, ivory, shell);
  cyl(dx, top + 0.087, z - 0.008, 0.06, 0.005, 0xdb9846, steel);
  cyl(dx, top + 0.09, z - 0.008, 0.055, 0.003, 0xcbae83, shell);
  for (const side of [-1, 1]) box(dx + 0.014 * side, top + 0.126, z, 0.047, 0.107, 0.027, vermilion, cloth, 0.21, 0.22, side * 0.38);
  box(dx + 0.118, top + 0.02, z - 0.048, 0.058, 0.025, 0.016, ivory, shell);
  if (chopsticks) {
    for (const side of [-1, 1]) {
      const rx = dx + 0.117 + side * 0.009;
      rod(rx, top + 0.043, z - 0.113, rx, top + 0.014, z + 0.119, 0.0045, wood, oak);
      rod(rx, top + 0.017, z + 0.097, rx, top + 0.014, z + 0.122, 0.0052, brass);
    }
  }
  vase(dx - 0.128, top + 0.042, z - 0.067, 0.035, 0.069, ivory, shell);
  cyl(dx - 0.128, top + 0.077, z - 0.067, 0.031, 0.003, 0x78411d, shell);
  oval(dx - 0.111, top + 0.018, z + 0.061, 0.039, 0.023, 0.069, ivory, shell, -0.24);
  box(dx - 0.118, top + 0.016, z + 0.028, 0.014, 0.008, 0.071, ivory, shell, 0.16, 0.105);
}

function dishes(k: Room, x: number, z: number, phase: number) {
  const y = 0.878;
  for (let dish = 0; dish < 4; dish++) {
    const a = phase + (dish * pi) / 2;
    const dx = x + 0.272 * Math.sin(a);
    const dz = z + 0.272 * Math.cos(a);
    const f = setting(k, dx, dz, a);
    f.vase(0, y - 0.026, 0, 0.148, 0.036, ivory, shell);
    f.cyl(0, y - 0.008, 0, 0.148, 0.005, brass, steel);
    f.cyl(0, y - 0.005, 0, 0.14, 0.004, ivory, shell);
    if (dish === 0) {
      // Round platter of prawns, tails outwards.
      f.cyl(0, y + 0.004, 0, 0.116, 0.014, 0xa9532b, shell);
      for (let i = 0; i < 10; i++) {
        const q = (i * tau) / 10;
        const sx = Math.sin(q);
        const sz = Math.cos(q);
        f.oval(0.081 * sx, y + 0.025, 0.081 * sz, 0.034, 0.04, 0.105, 0xf57c39, shell, q + 0.23);
        f.oval(0.119 * sx, y + 0.029, 0.119 * sz, 0.025, 0.019, 0.033, 0xd74121, shell, q - 0.4);
        f.oval(0.038 * sx, y + 0.043, 0.038 * sz, 0.035, 0.022, 0.061, 0xdee080, cloth, q);
      }
    } else if (dish === 1) {
      // Whole fish on soy, ginger threads and scallions.
      f.cyl(0, y, 0, 0.106, 0.005, 0x7b3b1d, shell);
      f.oval(0, y + 0.023, 0, 0.087, 0.06, 0.233, 0xcfb691, shell);
      f.oval(0.024, y + 0.035, 0.085, 0.013, 0.009, 0.013, 0x602e1f, shell);
      for (const side of [-1, 1]) f.oval(side * 0.014, y + 0.021, -0.103, 0.025, 0.019, 0.062, 0xb86635, shell, side * -0.54);
      for (let i = 0; i < 11; i++) {
        const n = k.rnd();
        f.box(
          (k.rnd() - 0.5) * 0.04,
          y + 0.052 + 0.008 * k.rnd(),
          (n - 0.5) * 0.128,
          0.006,
          0.007,
          0.06,
          i % 3 ? 0x688130 : 0xefd690,
          cloth,
          n + 0.33,
          0.07,
        );
      }
    } else if (dish === 2) {
      // Glazed roast slices on bok choy.
      for (let i = -3; i <= 3; i++) {
        f.oval(i * 0.026, y + 0.011, 0, 0.044, 0.04, 0.168, 0x548247, shell, 0.079 * i);
        f.box(i * 0.029, y + 0.051, 0, 0.028, 0.038, 0.097, 0xf0bc76, shell, 0.018, -0.023, -0.28);
        f.box(i * 0.029 + 0.007, y + 0.073, 0, 0.029, 0.01, 0.099, 0xa73a18, shell, 0.02, -0.023, -0.28);
      }
    } else {
      f.vase(0, y + 0.039, 0, 0.131, 0.084, 0xb66124, oak);
      f.cyl(0, y + 0.081, 0, 0.133, 0.006, 0xf3bb69, oak);
      f.cyl(0, y + 0.085, 0, 0.126, 0.005, 0x8d4527, oak);
      for (let i = 0; i < 7; i++) {
        const px = i ? 0.078 * Math.cos((i * pi) / 3) : 0;
        const pz = i ? 0.078 * Math.sin((i * pi) / 3) : 0;
        f.oval(px, y + 0.101, pz, 0.068, 0.065, 0.067, 0xffecd0, shell);
        f.oval(px, y + 0.129, pz, 0.03, 0.014, 0.024, 0xdd6447, shell);
      }
    }
  }
}

export function sprig(k: Room, x: number, y: number, z: number, h: number, amount = 11) {
  k.cyl(x, y + 0.018, z, 0.09, 0.034, brass, steel);
  k.cyl(x, y + 0.026 + h * 0.35, z, 0.02, h * 0.7, brass, steel);
  k.vase(x, y + h * 0.69, z, 0.109, 0.129, 0xe3ac66, steel);
  for (let i = 0; i < amount; i++) {
    const a = i * 2.39996;
    const r = 0.117 * Math.sqrt(i / amount);
    const sx = Math.sin(a);
    const sz = Math.cos(a);
    const px = x + sx * r;
    const pz = z + sz * r;
    const top = y + h * 0.804 + 0.073 * (1 - r / 0.15) + 0.037 * k.rnd();
    const flower = k.pick([0x8d122b, 0xc51932, 0xdf4437, 0xf98571, 0xffdbc1]);
    k.line(x, y + h * 0.672, z, px, top, pz, 0.004, 0x58734a, cloth);
    // A cupped bloom reads from both the aisle and above the place setting.
    // Each petal stays in the small-sphere bucket shared by the drinkware.
    for (let p = 0; p < 4; p++) {
      const u = a + (p * pi) / 2;
      k.orb(
        px + 0.019 * Math.sin(u),
        top + (p % 2 ? 0.002 : -0.005),
        pz + 0.019 * Math.cos(u),
        0.047,
        0.024,
        0.058,
        flower,
        cloth,
        u,
        -0.68 + 0.25 * (p % 2),
        -0.26,
      );
    }
    k.orb(px, top + 0.005, pz, 0.027, 0.033, 0.026, 0xffb266, cloth);
    if (i % 2) k.orb(x + sx * 0.109, top - 0.037, z + sz * 0.109, 0.047, 0.021, 0.139, 0x416447, cloth, a, -0.34);
  }
}

function drinks(k: Room, x: number, z: number, yaw: number, side: number) {
  const f = setting(k, x, z, yaw);
  k.shade(x, z, 0.71, 1.68, 0.76);
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      f.rod(s * 0.141, 0.048, t * 0.329, s * 0.141, 0.84, t * 0.329, 0.015, brass);
      f.cyl(s * 0.141, 0.041, t * 0.329, 0.037, 0.062, wood, oak);
    }
  }
  for (const top of [0.206, 0.781]) {
    f.box(0, top, 0, 0.354, 0.033, 0.709, wood, oak);
    f.box(0, top + 0.016, 0, 0.36, 0.009, 0.713, brass, steel);
  }
  for (let i = -2; i <= 2; i++) {
    const body = i % 2 ? 0x193529 : 0x91142a;
    f.cyl(0, 0.92, 0.123 * i, 0.045, 0.229, body, shell);
    f.cyl(0, 0.96, 0.123 * i, 0.046, 0.065, 0xdbb27d, cloth);
    f.cyl(0, 0.99, 0.123 * i, 0.0465, 0.006, 0x943225, velvet);
    f.oval(0, 1.032, 0.123 * i, 0.09, 0.096, 0.09, body, shell);
    f.cyl(0, 1.107, 0.123 * i, 0.017, 0.102, body, shell);
    f.cyl(0, 1.157, 0.123 * i, 0.018, 0.048, 0xc6974e, steel);
  }
  for (let i = 0; i < 3; i++) {
    f.box(0, 0.318, 0.191 * (i - 1), 0.264, 0.165, 0.172, plum, cloth);
    f.box(0, 0.318, 0.191 * (i - 1), 0.05, 0.166, 0.174, brass, cloth);
  }
  // A pair of amber flames in fluted glass.
  for (const t of [-1, 1]) {
    const [u, v] = f.at(0, t * 0.53);
    k.cyl(u, 0.054, v, 0.151, 0.103, wood, oak);
    k.cyl(u, 0.481, v, 0.026, 0.844, brass, steel);
    k.vase(u, 0.914, v, 0.096, 0.168, plum, shell);
    k.cyl(u, 1.059, v, 0.043, 0.207, 0xffcf95, cloth);
    k.orb(u, 1.18, v, 0.023, 0.052, 0.03, 0xffc862, on);
    if (t === side) k.light(u, v, 0xff8839, 1.39, 0.43);
  }
}

export function banquetTables(k: Room) {
  for (const side of [-1, 1]) {
    cubes.forEach(({ x: cx, z, w }, row) => {
      const x = side * cx;
      k.shade(x, z, 2.78, 2.71, 0.95);
      k.light(x, z, 0xffd193, 2.87, 0.72);
      // Feet of the linen-covered pedestal peek through the heavy damask.
      k.cyl(x, 0.398, z, 0.736, 0.69, plum, velvet);
      for (let i = 0; i < 29; i++) {
        const a = (i * tau) / 29;
        k.box(
          x + 0.737 * Math.sin(a),
          0.426,
          z + 0.737 * Math.cos(a),
          0.085,
          0.69,
          0.021,
          i % 3 ? 0x91172a : 0xa51c25,
          velvet,
          a,
        );
      }
      k.cyl(x, 0.681, z, 0.752, 0.073, brass, cloth);
      k.cyl(x, 0.74, z, 0.763, 0.086, 0xbb1c2c, cloth);
      k.cyl(x, 0.784, z, 0.765, 0.011, brass, steel);
      k.cyl(x, 0.791, z, 0.76, 0.009, 0xd62d32, cloth);
      k.cyl(x, 0.807, z, 0.311, 0.024, wood, oak);
      k.cyl(x, 0.825, z, 0.449, 0.02, brass, steel);
      k.cyl(x, 0.836, z, 0.446, 0.011, 0xe7b474, shell);
      const seats = row === 2 ? 6 : 8;
      for (let j = 0; j < seats; j++) {
        const angle = (tau * j) / seats;
        const f = setting(k, x, z, angle);
        cover(k, f, row !== 2);
        place(f, 0, 0.628, 0.795);
      }
      dishes(k, x, z, (row + 1) * side * 0.482);
      sprig(k, x, 0.844, z, 0.38, 9);
      if (w > 3) {
        for (const edge of [-1, 1]) drinks(k, x + edge * (w * 0.5 - 0.296), z, 0, side);
      }
    });
  }
}
