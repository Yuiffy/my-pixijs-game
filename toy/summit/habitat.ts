import { ground } from './island';
import { Batch, tau, tint, blend, type V } from './paint';
import { type Stand } from './stands';

const { cos, sin, PI } = Math;
export function boulder(b: Batch, x: number, y: number, z: number, size: number, day: number, v: number) {
  const base = [0x788994, 0x617376, 0x659289, 0xb9633a, 0x534f81, 0x6782a5][day];
  const c = tint(base, 0.79 + v * 0.41);
  b.oval(x, y - 0.094 * size, z, size * 1.01, size * 0.767, 0.917 * size, c, 7, 4, 0.175, (v - 0.5) * 0.69);
  if (day === 5 || day === 1) {
    b.oval(
      x + 0.078 * size,
      y + 0.38 * size,
      z,
      0.891 * size,
      0.324 * size,
      0.788 * size,
      day === 5 ? 0xfffcff : 0x7da54b,
      7,
      4,
      0.152,
      -0.097,
    );
  }
}
export function fir(b: Batch, x: number, y: number, z: number, h: number, v: number, snow = false, redwood = false) {
  const trunk = redwood ? 0x844126 : 0x774636;
  b.pole(x, y - h * 0.128, z, h * 0.99, (redwood ? 0.064 : 0.078) * h, 0.021 * h, trunk, redwood ? 9 : 6);
  if (redwood) {
    // The spreading roots and tiers of branches leave a walkable understory.
    for (let i = 0; i < 5; i++) {
      const a = (i * tau) / 5 + v;
      b.tube(
        [x, h * 0.105 + y, z],
        [
          x + cos(a) * h * 0.125,
          Math.min(ground(x + cos(a) * h * 0.125, z + sin(a) * h * 0.125), y) - h * 0.022,
          z + sin(a) * h * 0.125,
        ],
        h * 0.042,
        h * 0.016,
        trunk,
        5,
        false,
      );
    }
  }
  const color = redwood
    ? blend(0x134c49, 0x537c39, v)
    : snow
      ? blend(0x1e4d67, 0x398188, v)
      : blend(0x1e805d, 0x88bd41, v);
  const count = redwood ? 5 : 3;
  for (let k = 0; k < count; k++) {
    const f = k / count;
    const rim = h * (redwood ? 0.163 : 0.293) * (1.02 - f * 0.604);
    const from = y + h * ((redwood ? 0.438 : 0.156) + (redwood ? 0.494 : 0.7) * f);
    const r = h * (redwood ? 0.206 : 0.36);
    const dx = 0.024 * h * sin(k * 1.27 + v * 2);
    b.pole(x + dx, from, z, r, rim, 0.002 * h, tint(color, 0.82 + f * 0.389), redwood ? 9 : 7);
    if (snow) b.pole(x + dx, from + r * 0.119, z, r * 0.941, rim * 0.943, 0.001 * h, k ? 0xf3f9fc : 0xd9eaf5, 7);
  }
}
export function crystal(b: Batch, x: number, y: number, z: number, h: number, s: number, angle: number, ink: number) {
  const peak: V = [x + sin(angle) * h, y + h * cos(angle), z];
  const a: V = [x, y - 0.081 * h, z];
  const neck: V = [x + sin(angle) * h * 0.772, y + h * cos(angle) * 0.772, z];
  b.tube(a, neck, s, s * 0.774, ink, 5);
  b.tube(neck, peak, s * 0.774, 0, blend(ink, 0xcfffff, 0.48), 5);
}
export function palm(b: Batch, x: number, y: number, z: number, h: number, v: number) {
  const bend = h * (v - 0.48) * 0.427;
  const top: V = [x + bend, y + h * 0.84, z];
  b.tube([x, y - h * 0.17, z], top, h * 0.041, h * 0.027, 0x98603d, 7);
  for (let j = 0; j < 9; j++) {
    const a = (j * tau) / 9 + v * tau;
    const d = (0.35 + 0.139 * sin(j * 3.517)) * h;
    const mid: V = [top[0] + d * 0.54 * cos(a), top[1] + h * (0.103 + 0.092 * cos(j * 4)), top[2] + d * 0.54 * sin(a)];
    const end: V = [top[0] + d * cos(a), top[1] - h * (0.132 + 0.147 * sin(j)), top[2] + d * sin(a)];
    for (const side of [-1, 1]) {
      const edge: V = [mid[0] + side * d * 0.183 * sin(a), mid[1] - 0.043 * h, mid[2] - side * d * 0.183 * cos(a)];
      const c = side === -1 ? blend(0x198156, 0x68b733, v) : blend(0x27a765, 0x9ccd41, v);
      b.tri(top, mid, edge, c);
      b.tri(mid, end, edge, c, undefined, 0xb7d632);
    }
  }
  for (let k = 0; k < 3; k++) {
    const a = (k * tau) / 3;
    b.oval(
      top[0] + cos(a) * h * 0.057,
      top[1] - 0.041 * h,
      top[2] + sin(a) * h * 0.052,
      0.041 * h,
      0.056 * h,
      0.04 * h,
      k ? 0x9c6828 : 0xeda52c,
      6,
      4,
    );
  }
}
function leafy(b: Batch, x: number, y: number, z: number, h: number, v: number, day: number) {
  const paint = day === 0 ? blend(0x458963, 0x98c93d, v) : blend(0x317951, 0xd6cf43, v);
  b.pole(x, y - h * 0.162, z, h * 0.887, h * 0.079, h * 0.036, 0x713c2b, 7);
  for (let i = 0; i < 4; i++) {
    const a = (i * tau) / 3 + v;
    const d = i === 3 ? 0 : h * 0.228;
    const u = x + cos(a) * d;
    const w = z + sin(a) * d;
    const at = y + h * (i === 3 ? 0.83 : 0.643 + sin(i * 5.312) * 0.117);
    b.tube([x, y + h * 0.336, z], [u, at, w], h * 0.033, h * 0.014, 0x794030, 6, false);
    b.oval(u, at, w, 0.327 * h, 0.246 * h, 0.321 * h, tint(paint, 0.83 + i * 0.081), 8, 5, 0.18);
  }
}
export function stack(b: Batch, x: number, y: number, z: number, h: number, r: number, v: number, day = 3) {
  const colors =
    day === 3
      ? [0x993d2f, 0xc65a35, 0xe89053, 0xf9b477]
      : day === 0
        ? [0x576d78, 0x749392, 0xc9b998, 0x88b847]
        : [0x324966, 0x586783, 0x62788d, 0xd2f3fc];
  const count = day === 3 ? 8 : 4;
  // Irregular bands of hard and soft stone, with the top layer overhanging.
  let start: V = [x, y - h * 0.41, z];
  let width = r * 1.54;
  for (let i = 1; i <= count; i++) {
    const t = i / count;
    const to: V = [x + cos(t * 2.6 + v * 8) * r * 0.23, y + t * h, z + sin(v * 9 + t) * r * 0.12];
    const sz = r * (i === count ? 1.08 : 0.885 + 0.152 * sin(v * 9 + i * 2.321));
    b.tube(start, to, width, sz, colors[i === count ? 3 : (i + 1) % 3], 8, true);
    start = to;
    width = sz;
  }
}
export function specimen(b: Batch, g: Stand, day: number) {
  const { x, y, z, size: h, type, variant: v } = g;
  switch (type) {
    case 0:
      boulder(b, x, y, z, h, day, v);
      break;
    case 1:
    case 2:
    case 6:
      fir(b, x, y, z, h, v, type === 6, type === 2);
      break;
    case 3:
      palm(b, x, y, z, h, v);
      break;
    case 4:
      stack(b, x, y, z, h, g.radius, v);
      break;
    case 5:
      for (let k = -1; k <= 1; k++) {
        crystal(
          b,
          x + k * 0.091 * h,
          y - 0.067 * h,
          z + sin(k + v) * 0.037 * h,
          k ? h * (0.59 + v * 0.24) : h,
          h * (k ? 0.086 : 0.147),
          k * 0.461 + v * 0.13,
          k === 0 ? blend(0x30d9fa, 0xa08dfe, v) : 0x6862c7,
        );
      }
      break;
    default:
      leafy(b, x, y, z, h, v, day);
  }
}
export function fungus(b: Batch, x: number, y: number, z: number, h: number, spring = false, v = 0) {
  b.pole(x, y - h * 0.129, z, h * 0.915, 0.174 * h, 0.126 * h, 0xffdd9b, 8);
  const color = spring ? 0xf24e29 : blend(0xd4672b, 0xffbd2b, v);
  b.oval(x, y + h * 0.694, z, 0.69 * h, 0.139 * h, 0.696 * h, 0xffeda7, 12, 4);
  b.oval(x, y + h * 0.746, z, 0.703 * h, 0.29 * h, 0.712 * h, color, 12, 6, 0.04);
  for (let k = 0; k < 6; k++) {
    const a = (k * tau) / 6;
    b.oval(
      x + cos(a) * 0.426 * h,
      y + 0.958 * h,
      z + sin(a) * 0.426 * h,
      h * 0.104,
      h * 0.048,
      h * 0.104,
      0xfff3cb,
      7,
      4,
    );
  }
}
export function lily(b: Batch, x: number, y: number, z: number, r: number, flower: boolean, phase: number) {
  const hue = blend(0x169a7e, 0x99cf48, phase);
  for (let j = 0; j < 12; j++) {
    if (j === 4) continue;
    const one = (a: number): V => [x + r * cos(a), y + r * 0.038, z + r * sin(a)];
    const angle = phase + (j * tau) / 12;
    const l = one(angle);
    const next = one(angle + tau / 12);
    b.tri([x, y, z], l, next, j % 2 ? tint(hue, 0.962) : hue);
    b.quad(l, [l[0], l[1] + r * 0.054, l[2]], [next[0], next[1] + r * 0.054, next[2]], next, 0x86bd4b);
  }
  if (!flower) return;
  for (let i = 0; i < 10; i++) {
    const a = (i * tau) / 10;
    const d = i % 2 ? r * 0.185 : r * 0.111;
    b.oval(
      x + d * cos(a),
      y + r * (i % 2 ? 0.117 : 0.17),
      z + d * sin(a),
      0.104 * r,
      0.199 * r,
      0.097 * r,
      i % 2 ? 0xff94b1 : 0xffdbda,
      6,
      4,
      0,
      -cos(a) * 0.806,
    );
  }
  b.oval(x, y + r * 0.291, z, 0.096 * r, 0.06 * r, 0.102 * r, 0xffc732, 7, 4);
}
export function rosette(
  b: Batch,
  x: number,
  y: number,
  z: number,
  s: number,
  v: number,
  petals: number,
  ink: number,
  core: number,
) {
  const tilt = (v - 0.5) * 0.65;
  const high = y + s * 0.76;
  const head = x + s * tilt;
  b.tube([x, y - s * 0.18, z], [head, high, z], 0.046 * s, 0.025 * s, 0x619c37, 5, false);
  for (let k = 0; k < petals; k++) {
    const a = (k * tau) / petals;
    const dx = sin(a) * s * 0.209;
    const dz = cos(a) * s * 0.209;
    const v1: V = [head + dx * 0.503 + dz * 0.61, high + s * 0.066, z + dz * 0.503 - dx * 0.61];
    const v2: V = [head + dx * 0.503 - dz * 0.61, high + s * 0.066, z + dz * 0.503 + dx * 0.61];
    b.quad([head, high, z], v1, [head + dx * 1.33, high + 0.121 * s, z + dz * 1.33], v2, ink);
  }
  b.oval(head, high + 0.071 * s, z, 0.119 * s, 0.097 * s, 0.114 * s, core, 5, 3);
}
export function grass(b: Batch, x: number, y: number, z: number, h: number, phase: number, c: number) {
  const a = phase * PI;
  for (let k = -1; k <= 1; k++) {
    const foot: V = [x + h * k * 0.251, y - h * 0.112, z + h * k * 0.113];
    const dx = h * sin(a + k * 2.116);
    const dz = h * cos(a + k * 2.116);
    b.tri(
      [foot[0] + dz * 0.194, foot[1], foot[2] - dx * 0.194],
      [foot[0] - dz * 0.194, foot[1], foot[2] + dx * 0.194],
      [foot[0] + dx * 0.395, foot[1] + h * (k ? 0.717 : 1), foot[2] + dz * 0.395],
      tint(c, 0.69),
      undefined,
      c,
    );
  }
}
