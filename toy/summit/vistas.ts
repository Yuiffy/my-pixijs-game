import { Batch, type V, blend, tau, tint } from './paint';
import { landmarks, type Landmark } from './sightlines';

const { cos, sin, floor, round, atan2 } = Math;
type Sculpt = (b: Batch, detail: boolean) => void;
type Section = [x: number, y: number, radius: number, color: number, z?: number];

// Join cross sections into a single closed surface. A common spine lets the
// stone strata, the conch and the ice flukes bend without a seam at each turn.
function spine(b: Batch, steps: Section[], n = 8, depth = 1, opening = 0) {
  let last: V[] = [];
  for (let i = 0; i < steps.length; i++) {
    const [x, y, r, paint, z = 0] = steps[i];
    const from = steps[i - 1] || steps[i];
    const to = steps[i + 1] || steps[i];
    const a = atan2(from[0] - to[0], to[1] - from[1]);
    const p: V = [x, y, z];
    const ring: V[] = [];
    for (let j = 0; j < n; j++) {
      const v = (tau * j) / n;
      ring.push([x + cos(a) * cos(v) * r, y + sin(a) * cos(v) * r, z + sin(v) * r * depth]);
    }
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n;
      if (i) b.quad(last[j], last[k], ring[k], ring[j], paint, p);
      if (!i || i === steps.length - 1) {
        const [u, v, , , w = 0] = i ? from : to;
        if (i && opening) {
          const inset = (edge: V): V => [x + (edge[0] - x) * 0.82, y + (edge[1] - y) * 0.82, z + (edge[2] - z) * 0.82];
          const lip = inset(ring[j]);
          const rim = inset(ring[k]);
          b.quad(ring[j], ring[k], rim, lip, paint, [u, v, w]);
          b.tri(lip, rim, [u, v, w], opening, p, 0x732746);
        } else b.tri(ring[j], ring[k], p, paint, [u, v, w]);
      }
    }
    last = ring;
  }
}

// A folded, pointed petal. The central crease is still readable from below.
function leaf(b: Batch, p: V, angle: number, reach: number, rise: number, width: number, curl: number, ink: number) {
  const point = (t: number, d: number, h: number): V => [
    p[0] + cos(angle) * reach * t - sin(angle) * width * d,
    p[1] + rise * t + h,
    p[2] + sin(angle) * reach * t + cos(angle) * width * d,
  ];
  const tip = point(1, 0, 0);
  const mid = point(0.55, 0, curl);
  for (const side of [-1, 1]) {
    const edge = point(0.53, side, curl - width * 0.35);
    const c = side > 0 ? ink : tint(ink, 0.91);
    b.tri(p, mid, edge, c);
    b.tri(mid, edge, tip, c, undefined, blend(ink, 0xfff8c4, 0.55));
  }
}

function nest(b: Batch, x: number, y: number, r: number, detail: boolean) {
  b.pole(x, y - r * 0.32, 0, r * 0.47, r * 0.55, r, 0x9e522e, 12);
  for (let i = 0; i < (detail ? 12 : 8); i++) {
    const a = (tau * i) / (detail ? 12 : 8);
    const twig = (t: number): V => [x + cos(a + t) * r, y + r * (0.12 + t * 0.2 + sin(a * 3) * 0.05), sin(a + t) * r];
    b.tube(twig(-0.53), twig(0.5), r * 0.147, r * 0.075, i % 2 ? 0xd38033 : 0xf0a53f, 5);
  }
}

const bluff = 0x446478;
const chick: Sculpt = (b, detail) => {
  // The two trails through the opening share the same frame as the
  // chase just below the spawn overlook. Keep the centre clear.
  const stone = 0x698f94;
  spine(
    b,
    [
      [-20, -8, 6.77, bluff],
      [-20, 5.4, 5.8, bluff],
      [-19.35, 10.12, 6.12, stone],
      [-18.51, 12.42, 6.21, 0xe2cd9f],
      [-15.34, 17.74, 5.34, stone],
      [-9.8, 22, 6.12, 0x6e888c],
      [-4, 23, 5.78, stone],
      [3, 22, 5.59, 0x84a4a0],
      [11, 20, 4.22, stone],
      [17, 15, 4.36, 0x90a49a],
      [19, 11, 5.31, 0xd7c59c],
      [20, 5, 5.6, stone],
      [20, -8, 6.8, bluff],
    ],
    9,
  );
  for (let i = 0; i < 5; i++) {
    const x = -18 + 7 * i;
    const y = 26 - (x + 6) * (x + 6) * 0.016;
    b.oval(x, y, 0, 7.2, 2.95, 6.86, i % 2 ? 0x77ac44 : 0x84be4b, 8, 5, 0.12, (-x - 6) * 0.038);
    for (let j = 0; j < 4; j++) {
      const u = x + 3 - j * 2;
      const h = 3 + 4 * (1 + sin(x + j * 7.44));
      leaf(b, [u, y + 0.62, -4.8], -1.58, 2.3, -h, 1.35, 1.24, j % 2 ? 0x589832 : 0x3f8c52);
      if (detail && h > 6) {
        b.tube([u, y - 1, -3.4], [u, y + 1.9, -4.9], 0.17, 0.13, 0x429650, 4, false);
        b.oval(u, y + 1.9, -4.9, 0.63, 0.55, 0.63, j % 2 ? 0xffb12f : 0xffefce, 5, 3);
      }
    }
  }
  const from = b.xyz.length;
  nest(b, 0, 14, 7.5, detail);
  b.oval(-2.6, 16.8, 1, 3, 4.2, 3, 0x64d5b6, 10, 6, 0, 0.39);
  const white = 0xfff7e3;
  const ink = 0x302b40;
  b.oval(1.36, 17.77, -0.43, 4.4, 4.46, 4.04, white, 16, 10);
  for (const s of [-1, 1]) {
    b.oval(1.36 + s * 4.09, 16.96, -0.94, 1.03, 1.95, 1.39, ink, 8, 4, 0, -s * 0.4);
    b.oval(1.36 + s * 1.76, 18.87, -3.93, 0.44, 0.57, 0.34, ink, 9, 6);
    if (detail) {
      b.oval(1.22 + s * 1.76, 19.09, -4.23, 0.14, 0.15, 0.1, white, 6, 4);
      b.oval(1.36 + s * 2.49, 18.06, -3.64, 0.53, 0.28, 0.26, 0xff9688, 7, 4);
    }
  }
  b.tube([1.36, 18.14, -4.14], [1.36, 17.88, -5.83], 0.73, 0.08, 0xff9326, 7);
  b.oval(1.25, 22.01, 0, 0.55, 1.13, 0.53, ink, 7, 4, 0, 0.46);
  b.oval(2.1, 21.97, 0, 0.45, 0.91, 0.52, ink, 7, 4, 0, -0.56);
  if (detail) {
    for (let i = 0; i < 5; i++) {
      b.oval(-4.75 + i * 0.57, 16.4 + sin(i * 8) * 0.65, -1.31 - i * 0.1, 0.34, 0.44, 0.24, 0x228e8e, 6, 4);
    }
  }
  for (let k = from; k < b.xyz.length; k += 3) {
    b.xyz[k] = b.xyz[k] * 1.2 - 6;
    b.xyz[k + 1] = (b.xyz[k + 1] - 14) * 1.2 + 29;
    b.xyz[k + 2] *= 1.2;
  }
};

const conch: Sculpt = (b, detail) => {
  b.oval(0, 2, 0, 5.61, 5.52, 5.48, 0x628e94, 8, 6, 0.06);
  b.oval(-4.36, 5.11, 0.6, 5.04, 2.48, 4.14, 0x8cb9ae, 8, 4, 0.15, 0.26);
  b.oval(3.2, 5.73, 1.1, 7.04, 2.84, 4.17, 0xb3d5b3, 8, 4, 0.16, 0.28);
  const cream = 0xffedba;
  const pink = 0xff8774;
  const spiral: Section[] = [];
  const count = detail ? 30 : 20;
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const a = (t * 1.5 - 0.65) * tau;
    const r = 0.52 + t * 8.21;
    const c = i % 5 === 1 ? cream : blend(0xea5349, 0xffa67b, t);
    spiral.push([-2 + cos(a) * r, 16.59 + sin(a) * r, 0.67 + t * 3.13, c]);
  }
  spiral.push([5.86, 12.14, 3.97, pink], [7.92, 15.68, 5.09, 0xffb77c], [9.3, 17.45, 6.43, cream]);
  spine(b, spiral, detail ? 10 : 8, 1.18, 0xe65746);
  for (let i = 0; i < 9; i++) {
    leaf(b, [0, 5, 0], i * 2.4, 9.5 + sin(i) * 2, 2.6 + sin(i * 8) * 2.44, 2.04, 2.3, 0x3da686);
  }
};

const reed = 0x558942;
const down: Sculpt = (b, detail) => {
  spine(
    b,
    [
      [0, -5, 2.4, reed],
      [0, 6, 1.64, reed],
      [-0.7, 12, 1.34, 0x7cad49],
      [3, 21, 1.06, 0xbbcd60],
    ],
    7,
  );
  for (let i = 0; i < 7; i++) leaf(b, [0, 4 + i * 0.65, 0], i * 2.4, 10, 4 + sin(i) * 3, 1.84, 2.7, 0x8fc442);
  b.oval(3, 21, 0, 3, 3, 3, 0xf7b735);
  const n = detail ? 28 : 16;
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n;
    const r = Math.sqrt(1 - y * y);
    const u = r * cos(i * 2.4);
    const v = r * sin(i * 2.4);
    const p: V = [3 + u * 7 + y * 2.41, 21 + y * 6.57, v * 6.57];
    const a: V = [3, 21, 0];
    b.tube(a, p, 0.17, 0.12, 0xfff1a9, 4, false);
    b.oval(...p, 2.12, 1.49, 1.85, i % 3 ? 0xfffdea : 0xfde9aa, 5, 3, 0, -u * 0.7);
  }
};

const bark = 0x8b4229;
const oldGrowth: Sculpt = (b, detail) => {
  spine(b, [
    [0, -8, 5.4, bark],
    [0, 8, 4.72, bark],
    [1.85, 23, 3.7, 0xad6034],
    [7.5, 43, 2.3, bark],
    [7, 58, 1.13, bark],
  ]);
  spine(b, [
    [0.9, 12, 2.5, bark],
    [-9, 27, 3.15, 0xa0502f],
    [-10, 41, 2.1, bark],
    [-8, 49, 1.04, bark],
  ]);
  for (let i = 0; i < 2; i++) {
    const x = i ? -8 : 7;
    const y = i ? 47 : 56;
    for (let k = 0; k < 6; k++) {
      if (!detail && k === 2) continue;
      const u = x + cos(k * 2.4) * (5 - k) * 2.45;
      const z = sin(k * 2.4) * (5 - k) * 2.45;
      const v = y - (5 - k) * 4.31;
      const join = i ? -9 + Math.max(0, 35 - v) * 0.66 : 7.5 - Math.max(0, 51 - v) * 0.29;
      b.tube([join, v - 8, 0], [u, v, z], 1.6, 0.91, bark, 6, false);
      b.oval(u, v, z, 10, 5.5, 9, blend(0x18594b, 0xc2cd4b, k / 6), detail ? 9 : 8, detail ? 6 : 4, 0.16);
      if (detail && k < 4) {
        for (let j = 0; j < 3; j++) {
          const from: V = [u + (j - 1) * 2, v, z - 4.85];
          b.tube(from, [from[0] - 0.34, v - 9 - 6 * sin(j * 2.4 + k), from[2]], 0.42, 0.15, 0x427c47, 5, false);
        }
      }
    }
  }
};

const sunflower: Sculpt = (b, detail) => {
  spine(b, [
    [0, -5, 2.65, reed],
    [0, 15, 2.2, reed],
    [4, 24, 1.82, 0x699d39],
    [3, 33, 1.76, reed],
  ]);
  for (let k = 0; k < 5; k++) {
    leaf(b, [0, 7 + k * 2.42, 0], k * 2.45, 12, 5 + sin(k) * 4, 4.25, 3.11, 0x87b72c);
  }
  const c = 0xfea323;
  const n = detail ? 15 : 12;
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n;
    b.oval(3 + sin(a) * 7.75, 33 + cos(a) * 7.75, 0, 2.34, 4.69, 1.72, i % 2 ? 0xffd932 : c, 7, 4, 0, -a);
  }
  b.oval(3, 33, 0, 6.62, 6.62, 3.13, 0xab4c26, 13, 7);
  if (detail) {
    for (let i = 0; i < 21; i++) {
      const a = i * 2.4;
      const r = Math.sqrt(i) * 1.17;
      b.oval(
        3 + sin(a) * r,
        33 + cos(a) * r,
        -3.22 + r * r * 0.053,
        0.81,
        0.81,
        0.47,
        i % 2 ? 0xe79535 : 0xce6723,
        6,
        4,
      );
    }
  }
};

const pinecone: Sculpt = (b, detail) => {
  spine(b, [
    [0, -6, 3.8, bark],
    [0, 12, 3.19, bark],
    [-1.9, 19, 3.5, bark],
    [1, 27, 5.46, 0x6f3228],
  ]);
  for (let k = 0; k < 10; k++) leaf(b, [-1, 15, 0], k * 2.4, 13, 3 + (k % 3), 2.65, 2.97, 0x367259);
  b.oval(0, 32, 0, 8.8, 15, 8.8, 0x7e402c, 8, 5);
  for (let k = 0; k < 6; k++) {
    const r = sin((k + 0.9) * 0.46) * 7.42 + 1.16;
    const n = detail ? 8 : 6;
    for (let i = 0; i < n; i++) {
      const a = ((i + k * 0.5) * tau) / n;
      const x = cos(a) * r;
      const z = sin(a) * r;
      const y = 21 + k * 4.36;
      b.tube(
        [x * 0.65, y - 3, z * 0.65],
        [x, y + 1.87, z],
        1.36,
        2.1 + r * 0.19,
        blend(0xa64f2e, 0xffbc4b, k * 0.15),
        5,
      );
    }
  }
};

const lotus: Sculpt = (b, detail) => {
  spine(b, [
    [0, -5, 2.5, reed],
    [0, 7, 1.88, 0x27886c],
    [1, 13, 1.72, 0x5ab270],
  ]);
  for (let j = 0; j < 3; j++) {
    const s = j % 2 ? -1 : 1;
    const y = 5 + j * 2.28;
    const z = sin(j * 3.72) * 7;
    b.tube([0, 2, 0], [s * 6, y, z], 0.72, 0.48, 0x438759, 6, false);
    b.oval(s * 6, y, z, 6.45, 0.73, 5.42, j % 2 ? 0x7ac14f : 0x4bae60, 10, 4, 0, s * 0.14);
  }
  for (let j = 0; j < 3; j++) {
    const n = detail ? 11 - j : 8 - j;
    for (let k = 0; k < n; k++) {
      const a = (tau * k) / n + j * 0.36;
      const reach = 12.74 - j * 3.84;
      const rise = 2.79 + j * 3.71 + sin(k * 3.72);
      const point = (t: number, d: number, h: number): V => [
        1 + cos(a) * reach * t - sin(a) * d,
        12.65 + rise * t + h,
        sin(a) * reach * t + cos(a) * d,
      ];
      const base = point(0, 0, 0);
      const mid = point(0.59, 0, -1.74);
      const tip = point(1, 0, 0.86);
      const ink = blend(0xff5184, 0xffebb2, j * 0.32);
      for (const s of [-1, 1]) {
        const edge = point(0.59, s * (4.11 - j * 0.57), -2.2);
        const rim = point(0.87, s * (3 - j * 0.47), -0.84);
        b.tri(base, mid, edge, ink);
        b.tri(edge, mid, rim, ink, undefined, 0xffc9c9);
        b.tri(mid, rim, tip, blend(ink, 0xffdfbf, 0.39), undefined, 0xffeed8);
      }
    }
  }
  b.oval(1, 20.36, 0, 3.47, 3.88, 3.47, 0xffc42e, 9, 5);
};

const spring: Sculpt = (b, detail) => {
  spine(b, [
    [0, -6, 4.27, bluff],
    [0, 5, 3.58, 0x446d68],
    [1.4, 13, 3.9, 0x629f8f, 1],
    [-0.6, 20, 2.45, 0x3d7771, 2.85],
  ]);
  // Terraces overlap from back to front. Each cascade lands in the next pool.
  for (let i = 0; i < 4; i++) {
    const x = sin(i * 3.84) * 1.65;
    const y = 6 + i * 5.4;
    const z = i * 1.5;
    const r = 8.3 - i * 1.39;
    spine(
      b,
      [
        [x, y - 4.1, r * 0.35, 0x3e8570, z],
        [x, y - 2.42, r * 0.81, 0x458c72, z],
        [x, y - 0.58, r, 0x64aa68, z],
        [x, y + 0.46, r * 0.93, 0x55e4d3, z],
      ],
      10,
    );
    if (i) {
      const d = z - r;
      for (let k = -2; k <= 2; k++) {
        const u = x + k * 0.93;
        const w = d + k * k * 0.11;
        b.tube([u, y + 0.54, w], [u, y - 5.33, w - 0.77], 0.67, 0.64, k % 2 ? 0x53bfd3 : 0x9bf7fc, 5);
        if (detail) b.oval(u, y - 4.91, w - 0.76, 1, 0.74, 1.11, 0xe3ffff, 5, 3);
      }
    }
    for (let k = 0; k < 6; k++) leaf(b, [x, y, z], k * 1.21, r + 2.47, 1.63 + sin(k), 1.4, 1.67, 0x47a054);
  }
};

const feather: Sculpt = (b, detail) => {
  for (let k = -1; k <= 1; k++) {
    const x = k * 9 + 2;
    const y = k ? 22 : 28;
    const foot: V = [0, -4, 0];
    const tip: V = [x, y, k * 3];
    b.tube(foot, tip, k ? 0.71 : 2.27, 0.3, 0xeeb146, 7);
    for (let j = 0; j < 2; j++) leaf(b, [0, 4 + k, 0], k + j * 3.14, 11, 7 + k * 3, 1.88, 2.64, 0x479d61);
    const n = detail ? 11 : 7;
    for (let i = 0; i < n; i++) {
      const t = 0.47 + (0.49 * i) / n;
      const base: V = [x * t, t * (y + 4) - 4, k * 3 * t];
      for (const s of [-1, 1]) {
        const w = 3.05 * sin(((i + 2) / (n + 2)) * Math.PI);
        const plume: V = [base[0] + s * w + x * 0.11, base[1] + 3.6 - s * k * 0.67, base[2]];
        const center: V = [base[0] + s * w * 0.46, base[1] + 1.74, base[2]];
        for (const d of [-1, 1]) {
          const ridge: V = [center[0], center[1], center[2] + d * 0.9];
          const edge: V = [center[0] + s * 1.23, center[1] - 0.62, center[2]];
          b.tri(base, edge, ridge, 0xe6f6ed, center);
          b.tri(ridge, edge, plume, 0xfffce3, center);
          b.tri(base, ridge, plume, i % 3 ? 0xfffce3 : 0xc7efe6, center);
        }
      }
    }
  }
};

const rust = 0xb44832;
const red = 0xde6534;
const peach = 0xffb35f;

const hoodoo: Sculpt = (b) => {
  spine(
    b,
    [
      [0, -8, 6, rust],
      [0, 5, 4.8, red],
      [1.87, 13, 5.24, rust],
      [1.64, 14, 5.37, peach],
      [-0.08, 22, 3.66, red],
      [-0.39, 24, 10.53, rust],
      [-0.65, 26, 12.63, red],
      [-0.97, 27.82, 12.41, peach],
      [-1.87, 31, 6.47, 0xf28b45],
    ],
    9,
    0.81,
  );
  b.oval(-2, 30, 0, 6.72, 2.17, 5.53, 0xffc568, 8, 4, 0.14);
};

const bridge: Sculpt = (b) => {
  spine(
    b,
    [
      [-16, -9, 5.92, rust],
      [-16, 6, 5.4, red],
      [-17, 13, 6.46, rust],
      [-17, 15, 6.67, peach],
      [-14, 22, 4.78, red],
      [-11, 27, 5.61, rust],
      [-4, 30, 6.17, red],
      [4, 30, 4.38, 0xe97938],
      [10, 27, 3.73, red],
      [14, 21, 4.34, rust],
      [16, 17, 5.3, peach],
      [16, 9, 5.7, red],
      [16, -9, 5.55, rust],
    ],
    9,
  );
  b.oval(-4, 34, 0, 9.5, 2.84, 5.48, peach, 8, 4, 0.14, -0.06);
};

const sunset: Sculpt = (b) => {
  spine(b, [
    [0, -7, 6, rust],
    [0, 6, 4.94, red],
    [-1.56, 10, 4.06, peach],
    [0, 16, 6.36, rust],
  ]);
  for (const s of [-1, 1]) {
    spine(b, [
      [0, 11, 3.7, rust],
      [s * 6, 16, 4.86, red],
      [s * 9, 20, 4.55, rust],
      [s * 10, 22 + 2 * s, 3.31, peach],
      [s * 10.8, 25 + 2 * s, 0.9, red],
    ]);
  }
  b.oval(0, 26.17, 0, 8.78, 8.78, 8.78, 0xffab22, 12, 8, 0.035);
};

const night = 0x474675;
const ice = 0x75cbe7;
const snow = 0xf2ffff;
const moon: Sculpt = (b) => {
  spine(
    b,
    [
      [0, -7, 5, night],
      [0, 5, 4.2, 0x6457a4],
      [0, 9, 5.3, 0x7982df],
      [-4, 12, 5.6, 0x5f9ee2],
      [-8, 17, 5.12, ice],
      [-8, 23, 4.48, 0x8cebe9],
      [-4, 28, 3.04, 0xa0f7e3],
      [3, 32, 0, snow],
    ],
    8,
    0.92,
  );
  spine(b, [
    [0, 8, 4.7, 0x5f9ee2],
    [6, 10, 3.51, ice],
    [10, 14, 2.15, 0x8cebe9],
    [12, 21, 0, snow],
  ]);
  b.oval(2, 12.9, 0, 3.52, 3.84, 3.46, 0xffd263);
};

const lanterns: Sculpt = (b, detail) => {
  spine(b, [
    [0, -6, 4, night],
    [0, 7, 3.29, night],
    [-3, 13, 2.83, 0x494378],
    [-2, 21, 2.34, 0x66578c],
    [5, 27, 1.1, 0x685a91],
  ]);
  for (let k = 0; k < 3; k++) {
    const s = k % 2 ? -1 : 1;
    const h = 15 + k * 6;
    const z = 4 - k * 3;
    const x = s * (k === 1 ? 12 : 9);
    const p: V = [x, h, z];
    b.tube([-2, h - 7, 0], p, 1.29, 0.62, 0x575087, 6);
    for (let j = 0; j < 6; j++) leaf(b, p, j * 2.4, 5, 1.13 + sin(j), 2.17, 1.84, 0x4bc8a3);
    b.pole(x, h - 2.9, z, 3, 0.39, 0.44, 0x2a837e, 6);
    b.oval(x, h - 5.84, z, 3.83, 4.27, 3.84, 0xff9d3b, 10, 6);
    if (detail) {
      for (let j = 0; j < 6; j++) {
        const a = (j * tau) / 6;
        b.oval(x + 2.76 * cos(a), h - 5.39, z + 2.76 * sin(a), 1.26, 3.11, 1.24, 0xffda62, 6, 4);
      }
    }
  }
};

function burst(ember: boolean): Sculpt {
  return (b, detail) => {
    const base = ember ? 0x547eab : night;
    spine(b, [
      [0, -6, 5.4, base],
      [0, 7, 4.37, base],
      [0, 12, 6.83, ember ? ice : 0x8373bb],
    ]);
    const n = detail ? 11 : 7;
    for (let k = 0; k < n; k++) {
      const a = k * 2.4;
      const d = 7 + sin(k * 2.85) * 5;
      const y = 14 + (ember ? 7 : 0) + cos(k * 2.7) * 5;
      const p: V = [cos(a) * d, y, sin(a) * d];
      const c = ember ? blend(0x7eace6, 0x7bf8eb, k / n) : blend(0x7452bc, 0x5fc5fb, k / n);
      b.tube([0, 6, 0], p, 2.85, 2.34, c, 5);
      b.tube(p, [p[0] * 1.4, y + 6, p[2] * 1.4], 2.34, 0, blend(c, snow, 0.56), 5);
    }
    const c = ember ? 0xff7226 : 0x51dcff;
    spine(
      b,
      [
        [0, 10, 3.36, c],
        [0, ember ? 28 : 25, 4.17, c],
        [2, ember ? 38 : 32, 0, ember ? 0xffd24d : snow],
      ],
      6,
    );
  };
}

const snowNest: Sculpt = (b, detail) => {
  spine(
    b,
    [
      [0, -6, 4.76, bluff],
      [0, 14, 4, 0x567a9c],
      [-2, 22, 5.36, ice],
      [0, 26, 9.34, 0x739fc3],
      [0, 28, 9.16, snow],
    ],
    9,
  );
  nest(b, 0, 29, 8.45, detail);
  b.oval(2.2, 33, 0, 4.95, 7, 4.95, 0x71dddb, 11, 7, 0, -0.24);
  b.oval(-3.58, 32, -1.03, 3.3, 5.4, 3.3, 0xffb44d, 9, 6, 0, 0.44);
  b.oval(5, 17, 1, 6.53, 2.62, 4.36, 0x78acbb, 8, 4, 0.15, 0.18);
  for (let i = 0; i < 3; i++) {
    b.pole(8, 18 + i * 3, 1, 6, 5.12 - i, 0, 0x2a766b, 7);
    b.pole(8, 18.87 + i * 3, 1, 5.61, 4.68 - i, 0, snow, 7);
  }
  for (let i = 0; i < 9; i++) {
    const x = i * 1.54 - 6;
    const z = -Math.sqrt(73 - x * x);
    b.pole(x, 27, z, -4 + sin(i * 4.2) * 2.44, 0.85, 0, 0xbfeefa, 5);
  }
  b.oval(0, 29, -4, 7.83, 1.36, 5.12, snow, 9, 4, 0.1);
};

const mushrooms: Sculpt = (b, detail) => {
  for (let k = 0; k < 3; k++) {
    const x = [-8, 9, 1][k];
    const y = [13, 19, 28][k];
    const r = 6.94 + k * 1.35;
    spine(b, [
      [0, -6, k === 2 ? 3.16 : 1.52, 0x85abd1],
      [0, 4, 2.26, 0x918cc4],
      [x, y, 2.64, 0xfbe0c2],
    ]);
    spine(
      b,
      [
        [x, y - 2.87, r * 0.38, 0xffbe80],
        [x, y - 1, r * 0.95, 0xed6a44],
        [x, y + 1, r, 0xd94a44],
        [x, y + 2, r * 0.96, snow],
        [x, y + 4.7, r * 0.64, snow],
        [x, y + 6, 0, snow],
      ],
      detail ? 12 : 8,
    );
    const spots = detail ? 9 : 5;
    for (let j = 0; j < spots; j++) {
      const a = (j * tau) / spots;
      b.oval(x + r * 0.91 * cos(a), y - 0.22, r * 0.91 * sin(a), 1.11, 0.71, 1.11, 0xffebaf, 5, 3);
    }
  }
};

const shell: Sculpt = (b) => {
  b.oval(0.07, 1.69, 0, 4.78, 4.76, 4.75, 0x638783, 7, 6, 0.09);
  b.oval(-3.04, 5.64, 0, 5.14, 2.36, 4.51, 0xeec795, 8, 4, 0.14, 0.23);
  b.oval(2.04, 5.53, 0.3, 4.92, 2.46, 4.16, 0xffce92, 7, 4, 0.16, -0.31);
  for (let i = -5; i <= 5; i++) {
    const a = i * 0.232;
    const p: V = [sin(a) * 13.3, 8 + cos(a) * 13.3, 2.5 - 1.56 * Math.abs(a)];
    b.tube([0, 7, 0], p, 0.73, 1.89, i % 2 ? 0xff976f : 0xffce89, 7);
    b.oval(...p, 1.92, 1.92, 1.92, 0xffdfad, 7, 4);
  }
  b.oval(0, 10, -2, 4.7, 4.7, 4.7, 0xfffae3, 10, 6);
};

const canopy: Sculpt = (b, detail) => {
  spine(b, [
    [0, -7, 4.98, bark],
    [0, 16, 4.47, bark],
    [2, 30, 3.7, 0xac5836],
    [-1, 44, 2.7, bark],
  ]);
  for (let j = 0; j < 6; j++) {
    const a = j * 2.4;
    const x = cos(a) * (j ? 14 : 1);
    const z = sin(a) * 14;
    const y = j === 0 ? 46 : 33 + 6 * sin(j * 7.3);
    b.tube([1, y - 15, 0], [x, y, z], 2.32, 1.2, bark, 7);
    b.oval(x, y, z, 13, 8, 13, j % 2 ? 0xfbb33c : 0xee6c27, 9, 5, 0.18);
    if (detail) b.oval(x - 1, y - 4, z, 12, 6, 12, 0xb54229, 8, 4, 0.13);
  }
};

const fireflies: Sculpt = (b, detail) => {
  spine(
    b,
    [
      [0, -4, 2.92, reed],
      [0, 7, 2.38, reed],
      [2, 18, 1.44, 0x75bb52],
      [1, 22, 0.75, 0xffba2f],
    ],
    6,
  );
  for (let i = 0; i < 7; i++) {
    const x = cos(i * 2.4) * 9;
    const y = 14 + sin(i * 8.7) * 4;
    const z = sin(i * 2.4) * 9;
    b.tube([0, 3, 0], [x, y, z], 0.83, 0.31, 0x699f53, 6);
    b.oval(x, y, z, 2.26, 3, 2.24, i % 2 ? 0xff922a : 0xffc544, 7, 4, 0, -x * 0.04);
    if (detail) b.oval(x, y + 1.54, z, 1.92, 1.76, 1.92, 0xffec87, 7, 4);
    leaf(b, [0, 2, 0], i * 2.4, 11.8, 6 + sin(i) * 4, 2.47, 2.15, 0x44b481);
    if (detail) leaf(b, [x, y - 2, z], i * 2.4, 3.2, 3, 1.88, 0.64, 0xa2d747);
  }
  b.oval(1, 21, 0, 3.47, 4, 3.47, 0xffbd32, 10, 6);
  b.oval(1, 22.96, 0, 3.09, 2.35, 3.09, 0xffef89, 9, 5);
};

const geode: Sculpt = (b) => {
  spine(
    b,
    [
      [0, -6, 4.46, night],
      [0, 5, 4.11, night],
      [0, 9, 7.85, 0x565791],
      [0, 12, 9.32, 0x7c78b1],
      [0, 15, 6.19, 0x8061be],
    ],
    7,
  );
  spine(
    b,
    [
      [0, 9, 1, 0x7a3ea4],
      [0, 18, 6.95, 0xdf77cd],
      [0, 21, 6.31, 0xf6a4c3],
      [0, 30, 0, 0xffd782],
    ],
    6,
  );
  for (let k = 0; k < 10; k++) {
    const a = (k * tau) / 10;
    const top: V = [cos(a) * 10.4, 15 + 4 * sin(k * 2.6), sin(a) * 10.4];
    b.tube([0, 7, 0], top, 2.47, 1.62, 0x6653b3, 5);
    b.tube(top, [top[0] * 1.24, top[1] + 5, top[2] * 1.24], 1.62, 0, 0x8bcaff, 5);
  }
};

const leaning: Sculpt = (b) => {
  spine(
    b,
    [
      [0, -8, 6.3, rust],
      [0, 7, 5.39, red],
      [-3, 13, 5.87, peach],
      [-5, 19, 5.13, red],
      [-9, 26, 6.61, rust],
      [-8, 30, 7.5, peach],
      [-7, 34, 5.44, red],
    ],
    8,
  );
  spine(
    b,
    [
      [0, 1, 3.14, rust],
      [7, 13, 4.32, rust],
      [8, 15, 4.11, peach],
      [9, 19, 1.34, red],
    ],
    7,
  );
};

const flukes: Sculpt = (b) => {
  spine(
    b,
    [
      [0, -7, 6.32, bluff],
      [0, 13, 5.14, 0x6084af],
      [1.23, 19, 5.74, ice],
      [0, 29, 8, 0x539ecb],
    ],
    9,
  );
  for (const s of [-1, 1]) {
    spine(
      b,
      [
        [0, 25, 6, ice],
        [s * 8, 35, 8.2, 0x5cb5d7],
        [s * 16, 39, 7.38, ice],
        [s * 24, 40, 5.2, 0x85ebe9],
        [s * 33, 50, 0, snow],
      ],
      8,
      0.61,
    );
    for (let k = 0; k < 3; k++) {
      const x = s * (12 - k * 2.13);
      const z = k * 6 - 6;
      spine(
        b,
        [
          [0, 5, 2.84, ice],
          [x * 0.67, 10, 2.63, 0x77c7db, z * 0.6],
          [x, 14 + 3 * sin(k * 4), 1.91, ice, z],
          [x + 2 * s, 20 + 4 * sin(k * 4), 0, snow, z],
        ],
        5,
      );
    }
  }
};

const forms: Sculpt[] = [
  chick,
  conch,
  down,
  oldGrowth,
  sunflower,
  pinecone,
  lotus,
  spring,
  feather,
  hoodoo,
  bridge,
  sunset,
  moon,
  lanterns,
  burst(false),
  snowNest,
  mushrooms,
  burst(true),
  shell,
  canopy,
  fireflies,
  leaning,
  geode,
  flukes,
];

// Match fallen rock and undergrowth to their huge hosts. Broken edges help
// the silhouettes sit in the landscape, even when viewed from close range.
function groundDetail(b: Batch, q: Landmark, x: number, detail: boolean) {
  const r = q.radius;
  const plants = [2, 3, 4, 5, 6, 8, 13, 16, 19, 20].includes(q.id);
  const area = q.id < 18 ? floor(q.id / 3) : q.id - 18;
  const ground = [0x719294, 0x783c25, 0x3c926c, 0xb84b2e, 0x535581, 0x7ca2be][area];
  const foliage = [0x8ac94b, 0x528f40, 0x38ab75, 0xe99c38, 0x46bcaf, 0xd9f7ff][area];
  for (let j = 0; j < (detail ? 7 : 4); j++) {
    const a = q.id + j * 2.4;
    const spread = plants ? 1.18 : 0.76;
    const u = x + cos(a) * r * spread;
    const v = sin(a) * r * spread;
    if (plants) {
      b.tube([x, r * 1.64, 0], [u, -1.3, v], r * 0.5, r * 0.28, ground, 5, false);
    } else {
      b.oval(
        u,
        -0.3,
        v,
        r * 0.61,
        r * (0.61 + 0.31 * sin(a * 7)),
        r * 0.57,
        tint(ground, 0.86 + 0.05 * j),
        5,
        3,
        0.17,
        sin(a) * 0.5,
      );
    }
    const n = plants ? 5 : 3;
    for (let i = 0; i < n; i++) {
      const wide = plants ? 2.53 : 1.61;
      const t = a + i * 2.4;
      leaf(
        b,
        [u, -0.35, v],
        t,
        wide * (1 + sin(t) * 0.37),
        wide * (1.46 + cos(t)),
        wide * 0.37,
        0.68,
        i % 2 ? foliage : tint(foliage, 0.81),
      );
    }
  }
}

// Batch has already rounded each normal to a signed byte. A rotation can
// push it one step past the end of the range and invert a lit face.
const pack = (v: number) => Math.max(-127, Math.min(127, round(v)));

// Work in local metres, then turn the entire silhouette towards the approach
// to its clearing. Batch has already converted north to negative render z.
export function drawVista(b: Batch, q: Landmark, far: boolean, small: boolean) {
  const { xyz, normals } = b;
  const from = xyz.length;
  const detail = !far && !small;
  forms[q.id](b, detail);
  if (!far) {
    groundDetail(b, q, -q.span, detail);
    if (q.span) groundDetail(b, q, q.span, detail);
  }
  const c = cos(q.angle);
  const s = sin(q.angle);
  for (let k = from; k < xyz.length; k += 3) {
    const x = xyz[k];
    const z = xyz[k + 2];
    const nx = normals[k];
    const nz = normals[k + 2];
    xyz[k] = q.x + x * c - z * s;
    xyz[k + 1] += q.y;
    xyz[k + 2] = -q.z + x * s + z * c;
    normals[k] = pack(nx * c - nz * s);
    normals[k + 2] = pack(nx * s + nz * c);
  }
}

export function drawVistas(b: Batch, i: number, j: number, size: number, far: boolean, small: boolean) {
  for (const q of landmarks) if (floor(q.x / size) === i && floor(q.z / size) === j) drawVista(b, q, far, small);
}
