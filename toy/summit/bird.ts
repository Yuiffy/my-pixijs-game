import { Batch, Color, V, tau, blend } from './paint';

// Modelled from the two bird poses in public/images/materials/bird.
// Coordinates are in traveller space, with the bill pointing north (+z).
const soot = 0x363544;
const ink = 0x211f29;
const { sin, cos, PI } = Math;

export function birdBody(b: Batch, c: Color, compact: boolean, chalk: number) {
  b.oval(0, 1.165, 0, 0.786, 0.829, 0.783, chalk, 26, 18);
  // The scarf runs below the eyes. Two cut ends stream from its side knot.
  const n = compact ? 12 : 24;
  const hem = (i: number, top: boolean): V => {
    const a = (i * tau) / n;
    const bib = Math.max(0, cos(a)) ** 10;
    const r = top ? 0.813 : 0.777 - 0.083 * bib;
    return [sin(a) * r, top ? 1.058 + 0.016 * sin(a) : 0.893 - 0.178 * bib, cos(a) * r];
  };
  for (let i = 0; i < n; i++) {
    const a = hem(i, true);
    const low = hem(i, false);
    const d = hem(i + 1, true);
    const k = hem(i + 1, false);
    b.quad(low, k, d, a, c, [0, 1, 0]);
    b.quad(a, d, [d[0] * 0.88, d[1] + 0.046, d[2] * 0.88], [a[0] * 0.88, a[1] + 0.046, a[2] * 0.88], c, [0, 0.87, 0]);
    b.quad(
      low,
      k,
      [k[0] * 0.94, k[1] - 0.036, k[2] * 0.94],
      [low[0] * 0.94, low[1] - 0.036, low[2] * 0.94],
      c,
      [0, 1.44, 0],
    );
  }
  b.box(0, 0.953, 0.815, 0.11, 0.11, 0.031, 0xffedb5, 0, PI / 4);
  b.oval(-0.355, 1.001, -0.704, 0.143, 0.123, 0.14, c, 10, 6);
}
export function birdScarf(b: Batch, c: Color) {
  for (const s of [-1, 1]) {
    const l = s > 0 ? 0.691 : 0.513;
    const z = s > 0 ? 0 : -0.096;
    const a: V = [-0.031, -0.055, z];
    const d: V = [0.065, 0.054, z];
    const e: V = [-0.182 - l * 0.89, -0.315 * s, z - 0.134];
    const f: V = [-0.099 - l * 0.84, -0.128 * s, z - 0.11];
    const end: V = [-0.26 - l, -0.223 * s, z - 0.123];
    const mid: V = [-0.31, -s * 0.075, z - 0.05];
    const stripe: V = [-0.181 - l * 0.91, -0.189 * s, z - 0.119];
    b.tri(a, mid, e, c);
    b.tri(d, mid, f, c);
    b.tri(a, d, mid, c);
    b.tri(mid, e, f, c);
    b.tri(e, f, stripe, 0xfff3ce);
    b.tri(stripe, f, end, c);
    b.tri(stripe, e, end, c);
  }
}
export function birdFeet(b: Batch) {
  b.tube([0, 0.07, 0], [0, -0.34, 0.028], 0.051, 0.038, soot, 6);
  b.oval(0, -0.35, 0.037, 0.063, 0.049, 0.059, soot, 7, 4);
  for (const s of [-1, 0, 1]) {
    const end: V = [s * 0.104, -0.388, s ? 0.18 : 0.239];
    b.tube([0, -0.345, 0.036], end, 0.038, 0.026, soot, 5);
    b.oval(...end, 0.03, 0.031, 0.031, soot, 5, 3);
  }
  b.tube([0, -0.35, 0.036], [0, -0.374, -0.086], 0.038, 0.021, soot, 5);
}

// Tapered leading edge with a scalloped, two-point black tip. This profile
// is shared by the two animated wings and the smaller raised tail.
export function feather(b: Batch, compact: boolean, chalk: number, tip: number) {
  const n = compact ? 8 : 16;
  const layers = [chalk, chalk, chalk, blend(chalk, tip, 0.22), blend(chalk, tip, 0.96), tip];
  const base = [
    [0.17, 0.036, 0.048],
    [0.093, 0.204, 0.139],
    [-0.103, 0.305, 0.182],
    [-0.245, 0.32, 0.16],
    [-0.302, 0.314, 0.149],
    [-0.482, 0.292, 0.116],
    [-0.589, 0.266, 0.091],
  ];
  let prev: V[] = [];
  for (let i = 0; i < base.length; i++) {
    const [h, w, d] = base[i];
    const ring: V[] = [];
    for (let j = 0; j < n; j++) {
      const a = (j * tau) / n;
      const v = cos(a);
      // Short triangular tufts cut into the patch of dark pigment.
      const zig = i === 3 || i === 4 ? 0.146 * (1 - Math.abs(sin(a * 2))) : 0;
      ring.push([sin(a) * d, h - zig - v * 0.024, v * w]);
    }
    if (i) {
      for (let j = 0; j < n; j++) {
        const next = (j + 1) % n;
        b.quad(prev[j], prev[next], ring[next], ring[j], layers[i - 1], [0, h + 0.065, 0]);
      }
    }
    prev = ring;
  }
  for (const s of [-1, 1]) {
    const long = s < 0;
    const v = long ? -0.112 : 0.115;
    b.oval(0, long ? -0.644 : -0.583, v, 0.117, long ? 0.273 : 0.204, 0.164, tip, compact ? 9 : 12, compact ? 6 : 8);
  }
}
export function birdFace(b: Batch, hat: number) {
  // The bill is open, with a pale mango upper mandible and coral tongue.
  const mid: V = [0, -0.043, 0.799];
  const tip: V = [0, -0.037, 0.999];
  const lower: V = [0, -0.237, 0.83];
  const crest: V = [0, 0.094, 0.79];
  for (const s of [-1, 1]) {
    const corner: V = [s * 0.14, -0.055, 0.758];
    const cheek = (x: number, y: number): V => [
      s * x,
      y,
      0.8 * Math.sqrt(1 - (x / 0.795) ** 2 - ((y + 0.246) / 0.837) ** 2),
    ];
    for (const z of [0.35, 0.399, 0.448]) {
      b.tube(cheek(z, -0.094), cheek(z + 0.038, -0.032), 0.014, 0.014, 0xff9b96, 5);
    }
    const edge: V = [s * 0.089, 0.033, 0.794];
    const lip: V = [s * 0.104, -0.086, 0.88];
    b.tri(crest, edge, tip, 0xffba46, mid);
    b.tri(edge, corner, tip, 0xff981b, mid);
    b.tri(corner, lip, tip, 0xdf6024, mid);
    b.tri(lip, tip, [0, -0.116, 0.931], 0x983821, mid);
    b.tri(corner, lip, lower, 0xd8632e, mid);
    b.tri(lip, [0, -0.116, 0.931], lower, 0xff8862, mid);
    b.tube(corner, lower, 0.017, 0.018, 0xc55624, 6);
    b.tube(crest, edge, 0.015, 0.018, 0xd15d1c, 5);
    if (hat === 1) {
      b.oval(s * 0.134, 0.734, 0, 0.194, 0.087, 0.099, s > 0 ? 0x42a665 : 0x99cf52, 10, 6, 0, s * 0.54);
    }
    if (hat === 2) {
      b.oval(s * 0.472, 0.617, -0.196, 0.164, 0.357, 0.14, 0xfad5ba, 11, 7, 0, -s * 0.545);
    }
    if (hat === 4) {
      b.oval(s * 0.154, 0.729, 0, 0.211, 0.099, 0.087, s > 0 ? 0x6052b4 : 0x9270db, 10, 6, 0, s * 0.54);
    }
  }
  if (hat === 3) {
    for (let i = 0; i < 5; i++) {
      const a = (i * tau) / 5;
      b.tube([0, 0.76, 0], [0.217 * sin(a), 0.76 + 0.217 * cos(a), 0], 0.102, 0.009, 0xffc628, 6);
    }
  }
}
export function eyes(b: Batch, happy: boolean) {
  for (const s of [-1, 1]) {
    const x = s * 0.248;
    if (happy) {
      for (let i = 0; i < 5; i++) {
        const spot = (k: number): V => {
          const a = (PI * k) / 5;
          return [x + 0.079 * cos(a), 0.046 + sin(a) * 0.109, 0.692 - s * 0.032 * cos(a) - sin(a) * 0.035];
        };
        b.tube(spot(i), spot(i + 1), 0.026, 0.027, ink, 6);
      }
    } else {
      b.oval(x, 0.081, 0.681, 0.047, 0.11, 0.043, ink, 10, 7, 0, s * 0.068);
      b.tube([s * 0.206, 0.141, 0.681], [s * 0.308, 0.174, 0.623], 0.026, 0.022, ink, 7);
      b.oval(s * 0.295, 0.172, 0.627, 0.035, 0.026, 0.029, ink, 6, 4);
    }
  }
}

export function distantBird(b: Batch, c: Color, chalk: Color, tip: Color, flying = false) {
  b.oval(0, 1.165, 0, 0.79, 0.822, 0.79, chalk, 10, 7);
  b.oval(0, 1.322, 0.792, 0.141, 0.135, 0.164, 0xff8b31, 5, 4);
  b.pole(0, 0.848, 0, 0.22, 0.803, 0.833, c, 10);
  b.box(-0.522, 0.89, -0.66, 0.596, 0.17, 0.16, c, 0, 0.24);
  b.oval(0, 0.974, -0.932, 0.256, 0.15, 0.326, tip, 6, 4);
  for (const side of [-1, 1]) {
    b.pole(0.2 * side, 0.041, 0, 0.434, 0.052, 0.05, soot, 5);
    b.oval(side * 0.245, 1.492, 0.674, 0.055, 0.098, 0.041, ink, 5, 3);
    if (flying) {
      b.oval(1.063 * side, 1.261, 0, 0.731, 0.145, 0.412, chalk, 7, 4);
      b.oval(1.825 * side, 1.31, -0.157, 0.627, 0.117, 0.371, tip, 7, 4);
      continue;
    }
    b.oval(0.78 * side, 1.072, -0.068, 0.178, 0.231, 0.356, chalk, 6, 4);
    b.oval(0.78 * side, 0.847, -0.47, 0.111, 0.139, 0.268, tip, 6, 4);
  }
}
