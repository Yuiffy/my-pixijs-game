import * as T from 'three';
import { Batch, tau, V, place, tint } from './paint';
import type { Held } from './things';

const { sin, cos } = Math;
const brass = 0xfcb546;
const iron = 0x374658;
const dark = 0x492f27;
const ivory = 0xfff4cc;
export function tart(b: Batch, x: number, y: number, z: number, s: number) {
  b.pole(x, y, z, s * 0.09, s * 0.102, s * 0.144, 0xb66020);
  b.pole(x, y + 0.078 * s, z, s * 0.027, s * 0.157, s * 0.152, 0xfba637, 11);
  b.oval(x, y + s * 0.102, z, s * 0.122, s * 0.026, s * 0.122, 0xffda55);
  b.oval(x + 0.045 * s, y + 0.128 * s, z - 0.01 * s, 0.047 * s, s * 0.005, 0.026 * s, 0xc26c15);
}
export function cup(b: Batch, x: number, y: number, z: number, s: number, orange: boolean) {
  b.pole(x, y, z, s * 0.66, s * 0.182, 0.244 * s, orange ? 0xff9222 : 0xd89756, 13);
  b.pole(x, y + s * 0.2, z, s * 0.27, s * 0.212, s * 0.239, 0xfff7dc, 13);
  b.pole(x, y + s * 0.64, z, s * 0.064, s * 0.265, 0.263 * s, orange ? 0x3ba977 : 0xfff4df, 14);
  b.oval(x, y + s * 0.69, z, s * 0.217, 0.102 * s, 0.217 * s, 0xffecbd, 14);
  b.tube(
    [x, y + s * 0.7, z],
    [x - s * 0.123, y + s * 1.086, z + s * 0.04],
    s * 0.044,
    s * 0.044,
    orange ? 0xec5141 : iron,
  );
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * tau;
    b.oval(
      x + 0.17 * s * cos(a),
      y + s * (0.069 + 0.047 * (i % 2)),
      z + s * 0.17 * sin(a),
      s * 0.054,
      s * 0.054,
      s * 0.054,
      orange ? 0xffd751 : dark,
      5,
      3,
    );
  }
  for (const m of [-1, 1]) {
    b.oval(x, y + s * 0.35, z + m * 0.22 * s, s * 0.105, s * 0.108, s * 0.026, orange ? 0xf46c20 : 0x2a725c, 9);
    if (orange) {
      b.oval(x + 0.032 * s, y + s * 0.448, z + m * 0.224 * s, s * 0.045, s * 0.025, s * 0.025, 0x2a8859, 6);
    }
  }
}
export function copper(b: Batch, x: number, y: number, z: number, s: number, spicy: boolean) {
  const c = spicy ? 0xbc5b31 : 0xeef4cc;
  b.pole(x, y, z, 0.22 * s, s * 0.274, s * 0.42, c, 17);
  b.pole(x, y + s * 0.211, z, 0.038 * s, s * 0.447, s * 0.447, spicy ? 0xe69351 : 0x629490, 17);
  b.pole(x, y + s * 0.244, z, 0.008 * s, s * 0.398, s * 0.398, spicy ? 0xd9420c : 0xfada89, 17);
  for (let j = 0; j < 16; j++) {
    const a = j * 2.4;
    const r = s * (0.142 + 0.075 * (j % 3));
    const meat = [0xf49515, 0x974722, 0xe4973d, 0xfcd778, 0x9ac34d];
    b.oval(
      x + r * cos(a),
      y + 0.26 * s,
      z + r * sin(a),
      0.082 * s,
      0.071 * s,
      0.075 * s,
      spicy ? meat[j % 5] : [0xffefc0, 0x86b946, 0xffcc70][j % 3],
      6,
      3,
      0.26,
    );
  }
  if (spicy) {
    b.pole(x, y + s * 0.23, z, s * 0.21, 0.13 * s, 0.079 * s, 0xb75b38, 11);
  }
  for (const side of [-1, 1]) {
    b.box(x + side * s * 0.48, y + 0.198 * s, z, 0.17 * s, 0.05 * s, 0.185 * s, dark);
  }
}
// Two real recessed nostrils with rolled rims. Model both faces so a
// carrier, a friend and someone standing behind a parcel see the same thing.
function pigWhistle(b: Batch, i: number, compact: boolean) {
  const band = [0x26bdca, 0xe18638, 0x56c391, 0xe25745, 0x9954bf, 0x3076d9, 0xfe6292, 0xffbf42, 0x49d0bb, 0xff7352][i];
  const n = compact ? 12 : 24;
  const origin: V = [0, 0, 0];
  for (const side of [-1, 1]) {
    for (const face of [-1, 1]) {
      const section = (j: number): V[] => {
        const a = (tau * j) / n - tau / 4;
        const x = cos(a);
        const y = sin(a);
        const outer = Math.max(x, 0) * 0.56;
        const bridge = 0.059 * Math.max(-x, 0);
        const p = (xx: number, yy: number, z: number): V => [side * xx, yy, face * z];
        return [
          p(outer, 0.371 * y, 0),
          p(outer * 0.99, 0.367 * y, 0.1),
          p(outer * 0.92, 0.331 * y, 0.184 + bridge * 0.4),
          p(outer * 0.8, 0.298 * y, 0.215 + bridge * 0.67),
          p(0.196 + 0.129 * x, 0.194 * y, 0.246 - 0.013 * x),
          p(0.196 + 0.105 * x, 0.168 * y, 0.24 - 0.01 * x),
          p(0.196 + 0.094 * x, 0.151 * y, 0.185),
          p(0.196 + 0.085 * x, 0.14 * y, 0),
        ];
      };
      let prev = section(0);
      const colors = [0xe85479, 0xfa7890, 0xff92a3, 0xff9eab, 0xff8296, 0x9b3654, 0x491d3b];
      for (let j = 1; j <= n; j++) {
        const next = section(j);
        for (let r = 0; r < colors.length; r++) {
          const center: V = r < 5 ? origin : [side * 0.196, 0, face * 0.56];
          b.quad(prev[r], next[r], next[r + 1], prev[r + 1], colors[r], center);
        }
        b.tri(prev[7], next[7], [side * 0.196, 0, 0.004 * face], 0x371938, origin);
        prev = next;
      }
    }
    b.oval(0.28, 0.247, side * 0.219, 0.074, 0.028, 0.023, 0xffe5dc, 8, 4, 0, -0.42);
  }
  b.oval(0.522, 0.028, 0, 0.092, 0.093, 0.096, brass, 8, 6);
  const loop: V[] = [
    [0.55, 0.053, 0],
    [0.693, 0.075, -0.027],
    [0.744, -0.022, -0.008],
    [0.691, -0.165, 0.02],
    [0.551, -0.018, 0.024],
  ];
  for (let k = 1; k < loop.length; k++) {
    b.tube(loop[k - 1], loop[k], 0.027, 0.027, band, 5);
  }
  b.oval(0.686, -0.156, 0.02, 0.051, 0.053, 0.051, brass, 7, 5);
}
export function catchShape(b: Batch, x: number, y: number, z: number, scale: number, size: number) {
  const s = scale * [0.74, 1, 1.27][size];
  const ink = [0x3cc3ae, 0x3cafe0, 0x9473d6][size];
  b.oval(x, y, z, 0.43 * s, 0.25 * s, 0.145 * s, ink, 12, 7);
  b.oval(x - 0.04 * s, y - 0.074 * s, z, 0.365 * s, 0.172 * s, 0.138 * s, ivory, 10, 5);
  b.tube([x - s * 0.28, y, z], [x - s * 0.493, y - s * 0.03, z], 0.13 * s, 0.049 * s, ink, 7);
  b.tube([x + s * 0.34, y, z], [x + s * 0.56, y, z], 0.059 * s, 0.17 * s, brass, 5);
  b.tube([x - 0.098 * s, y + 0.195 * s, z], [x - 0.153 * s, y + 0.385 * s, z], 0.085 * s, 0.012 * s, brass);
  for (const side of [-1, 1]) {
    b.oval(x - s * 0.239, y + s * 0.047, z + side * s * 0.118, s * 0.054, s * 0.057, s * 0.028, 0x17363f);
    b.oval(x - s * 0.251, y + s * 0.062, z + side * s * 0.143, s * 0.017, s * 0.017, s * 0.01, ivory);
    for (let i = 0; i <= size; i++) {
      const dx = -0.048 + i * 0.12;
      b.oval(
        x + s * dx,
        y + s * 0.111,
        z + side * s * (0.12 - dx * dx * 0.48),
        0.034 * s,
        0.119 * s,
        0.028 * s,
        0x1f4962,
        7,
        5,
        0,
        -0.18,
      );
    }
  }
}
export function redStock(b: Batch, x: number, y: number, z: number, s: number) {
  b.pole(x, y, z, s * 0.12, s * 0.23, s * 0.32, 0xc23717, 10);
  b.pole(x, y + s * 0.12, z, s * 0.27, s * 0.32, s * 0.23, 0xf94c1d, 10);
  b.pole(x, y + s * 0.383, z, s * 0.206, s * 0.235, s * 0.075, ivory, 10);
  b.pole(x, y + s * 0.565, z, s * 0.07, s * 0.117, s * 0.117, 0x228a70, 10);
  b.pole(x, y + s * 0.627, z, s * 0.127, s * 0.079, s * 0.173, ivory, 7);
  for (let j = 0; j < 6; j++) {
    const a = (tau * j) / 6;
    b.oval(x + 0.29 * s * sin(a), y + 0.201 * s, z + 0.29 * s * cos(a), s * 0.057, s * 0.077, s * 0.058, brass);
  }
}
export function seasideDish(b: Batch, x: number, y: number, z: number, s: number, fish: boolean) {
  if (fish) {
    b.pole(x, y, z, 0.226 * s, 0.31 * s, 0.43 * s, 0x1888b9, 16);
    b.pole(x, y + 0.207 * s, z, 0.063 * s, 0.45 * s, 0.45 * s, 0x82daef, 16);
    b.pole(x, y + 0.26 * s, z, 0.016 * s, 0.406 * s, 0.406 * s, 0xcf3914, 16);
    catchShape(b, x, y + s * 0.323, z, s * 0.67, 1);
    for (const d of [-1, 1]) b.box(x + d * 0.5 * s, y + 0.2 * s, z, s * 0.16, s * 0.06, s * 0.14, dark);
    return;
  }
  copper(b, x, y, z, s, true);
  // A drumstick and generous coating of golden mashed potato.
  b.oval(x, y + s * 0.38, z, s * 0.24, s * 0.148, s * 0.16, 0xf58224, 10, 6, 0, 0.26);
  b.tube([x + 0.13 * s, y + 0.442 * s, z], [x + 0.36 * s, y + 0.6 * s, z], 0.067 * s, 0.043 * s, ivory);
  for (const d of [-1, 1]) b.oval(x + 0.36 * s, y + 0.6 * s, z + d * s * 0.039, 0.059 * s, 0.058 * s, 0.05 * s, ivory);
}
// The small folded version is used on stumps, in a friend's wing and on
// the ground. Both sides are inked so it reads from either side of the path.
export function foldedMap(b: Batch, y: number, z: number, s: number) {
  for (let j = -1; j <= 1; j++) {
    const a = j === 0 ? -0.45 : 0.45;
    const x = j * 0.305;
    const v = y + j * 0.023 * s;
    const layer = (u: number, h: number, d: number, w: number, l: number, depth: number, c: number) => {
      const left = x + u * cos(a) + d * sin(a);
      const front = d * cos(a) - u * sin(a);
      b.box(left * s, v + h * s, z + front * s, w * s, l * s, depth * s, c, a);
    };
    layer(0, 0, 0, 0.347, 0.76, 0.024, j ? 0xffe4a9 : 0xfff4cb);
    layer(0, 0, 0, 0.31, 0.63, 0.029, 0x5ebbbb);
    layer(-0.03 * j, j * 0.037, 0, j ? 0.236 : 0.311, j ? 0.32 : 0.577, 0.034, j > 0 ? 0x4f9057 : 0x99b955);
    layer(0, 0.077 * j, 0, 0.327, 0.039, 0.04, 0xffefbc);
    if (!j) {
      layer(0.053, 0.021, 0, 0.12, 0.135, 0.05, 0xb5371c);
      layer(0.053, 0.021, 0, 0.054, 0.064, 0.055, 0xffdd72);
    }
  }
}
export function objectShape(h: Held, compact = false) {
  const b = new Batch(compact);
  const c = h.item;
  if (c === 'map') {
    foldedMap(b, 0, 0, 1);
  } else if (c === 'filefish') {
    catchShape(b, 0, 0, 0, 0.88, h.n);
  } else if (c === 'broth') {
    redStock(b, 0, -0.3, 0, 1.12);
  } else if (c === 'oilpot' || c === 'fishpot') {
    seasideDish(b, 0, -0.18, 0, 1.08, c === 'fishpot');
  } else if (c === 'egg') {
    // Coral shells have a cream zigzag belt, teal shells have large spots.
    const ink = h.n ? 0x178f9f : 0xf15c37;
    b.oval(0, -0.065, 0, 0.353, 0.422, 0.353, ink, 16, 11);
    b.oval(0, 0.085, 0, 0.322, 0.421, 0.322, ink, 16, 10);
    const at = (i: number): V => [0.351 * cos((i * tau) / 12), i % 2 ? 0.041 : -0.089, 0.351 * sin((i * tau) / 12)];
    if (!h.n) for (let i = 0; i < 12; i++) b.tube(at(i), at(i + 1), 0.045, 0.045, 0xffffcf, 7);
    else for (let i = 0; i < 10; i++) {
        const a = (i * tau) / 10;
          const d = i % 2 ? 0.319 : 0.321;
        b.oval(d * cos(a), i % 2 ? 0.163 : -0.171, d * sin(a), 0.079, 0.086, 0.079, 0xfeffcb, 8, 5);
      }
    b.oval(0, 0.439, 0, 0.151, 0.069, 0.154, 0xffffd8, 9, 5);
  } else if (c === 'stone') {
    b.oval(0, -0.07, 0, 0.431, 0.314, 0.35, 0x607787, 9, 6, 0.136, 0.19);
    b.oval(0.061, 0.084, 0.023, 0.332, 0.151, 0.236, 0xa1b4bd, 8, 5, 0.12, 0.19);
    for (let i = 0; i < 3; i++) b.oval(-0.114 + i * 0.108, 0.037, 0.317, 0.021, 0.092, 0.029, ivory, 5, 4, 0, -0.38);
  } else if (c === 'cone') {
    b.oval(0, -0.04, 0, 0.23, 0.35, 0.23, 0x74321e);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) {
        const a = ((j + i * 0.5) * tau) / 6;
          const d = 0.194 - 0.041 * Math.abs(i - 1.04);
        b.oval(
          cos(a) * d,
          -0.238 + i * 0.146,
          sin(a) * d,
          0.116,
          0.129,
          0.112,
          [0xb15b27, 0xf19a3f, 0xc86826, 0xf6a735][i],
          6,
          4,
          0,
          -cos(a) * 0.52,
        );
      }
    b.pole(0, 0.237, 0, 0.161, 0.054, 0.043, dark);
    b.oval(0.162, 0.4, 0, 0.233, 0.071, 0.099, 0x57c652, 7, 4, 0, 0.43);
    b.oval(-0.114, 0.347, 0.052, 0.177, 0.063, 0.082, 0xb6d735, 7, 4, 0, -0.32);
  } else if (c === 'ember') {
    b.oval(0, 0, 0, 0.216, 0.269, 0.215, 0x57fbff, 10, 7);
    b.oval(0.025, 0.139, 0, 0.159, 0.312, 0.164, 0xfdffa9, 9, 6, 0, -0.31);
    for (let j = 0; j < 5; j++) {
      const a = (j * tau) / 5;
      b.oval(
        0.203 * cos(a),
        -0.21,
        0.203 * sin(a),
        0.155,
        0.157,
        0.144,
        j % 2 ? 0x149587 : 0x1773a0,
        7,
        5,
        0.05,
        -0.6 * cos(a),
      );
    }
    for (let i = 0; i < 5; i++) b.oval(0.232 * sin(i * 4), 0.24 + i * 0.07, 0.142 * cos(i * 4), 0.036, 0.064, 0.04, 0xffffad, 5, 4);
  } else if (c === 'pearl') {
    b.oval(0, 0, 0, 0.446, 0.446, 0.446, 0x342034, 13, 9);
    b.oval(-0.128, 0.196, -0.35, 0.09, 0.08, 0.071, 0xad8799);
  } else if (c === 'snout') {
    pigWhistle(b, h.n, compact);
  } else if (c === 'tea' || c === 'juice') {
    cup(b, 0, -0.32, 0, 0.88, c === 'juice');
  } else if (c === 'chicken' || c === 'soup') {
    copper(b, 0, -0.09, 0, 1.03, c === 'chicken');
  } else if (c === 'milk') {
    b.oval(0, 0, 0, 0.26, 0.251, 0.26, 0x75ba3d, 9, 7);
    b.pole(0, 0.164, 0, 0.061, 0.209, 0.182, ivory);
    b.tube([0, 0.21, 0], [-0.089, 0.58, 0], 0.027, 0.027, 0xec5f50);
  } else if (c === 'tarts') {
    b.box(0, 0, 0, 1.06, 0.08, 0.55, 0xffb873);
    for (let j = 0; j < h.n; j++) {
      tart(b, ((j % 4) - 1.5) * 0.249, 0.047, Math.floor(j / 4) * 0.24 - 0.12, 0.79);
    }
  } else if (c === 'flare') {
    b.box(0, -0.16, -0.054, 0.132, 0.44, 0.18, iron, 0, 0, 0.17);
    b.tube([0, 0.04, -0.14], [0, 0.04, 0.413], 0.123, 0.153, 0xf44222, 11);
    b.tube([0, 0.04, 0.185], [0, 0.04, 0.274], 0.153, 0.161, ivory);
    b.tube([0, 0.04, 0.404], [0, 0.04, 0.425], 0.111, 0.111, iron);
  } else if (c === 'horn') {
    b.box(0, -0.16, 0, 0.121, 0.39, 0.13, iron);
    b.tube([0, 0, -0.2], [0, 0, 0.09], 0.13, 0.14, 0xef5939);
    b.tube([0, 0, 0.07], [0, 0, 0.49], 0.149, 0.321, 0xfff8ea, 15);
    b.tube([0, 0, 0.47], [0, 0, 0.53], 0.33, 0.34, 0xe84c3b, 15);
    b.tube([0, 0, 0.53], [0, 0, 0.541], 0.262, 0.262, iron, 15);
  } else if (c === 'lens') {
    for (const j of [-0.142, 0.142]) {
      b.tube([j, 0, -0.25], [j, 0, 0.3], 0.114, 0.17, iron, 10);
      b.tube([j, 0, 0.24], [j, 0, 0.292], 0.18, 0.18, brass, 10);
      b.tube([j, 0, 0.3], [j, 0, 0.313], 0.132, 0.132, 0x55bfd7, 10);
    }
  } else if (c === 'radio') {
    b.box(0, 0, 0, 0.285, 0.462, 0.208, 0xeaa82d);
    b.box(0, 0.07, -0.106, 0.221, 0.162, 0.02, iron);
    b.box(0, 0.07, -0.118, 0.171, 0.096, 0.016, 0xa7de93);
    b.pole(0.07, 0.21, 0, 0.36, 0.031, 0.021, iron);
  } else {
    b.pole(0, -0.289, 0, 0.428, 0.234, 0.235, 0x60c5d8, 11);
    b.pole(0, 0.121, 0, 0.067, 0.267, 0.267, 0xffd547);
    for (const j of [-1, 0, 1]) {
      b.oval(j * 0.151, 0.21, 0, 0.146, j === 0 ? 0.188 : 0.11, 0.147, ivory);
    }
  }
  return b;
}
export function pennants(b: Batch, a: V, end: V, n: number, sag = 0.7) {
  const f = (s: number): V => [
    a[0] + (end[0] - a[0]) * s,
    a[1] + (end[1] - a[1]) * s - sin(s * Math.PI) * sag,
    a[2] + (end[2] - a[2]) * s,
  ];
  for (let j = 0; j < n; j++) {
    b.tube(f(j / n), f((j + 1) / n), 0.026, 0.026, dark, 4, false);
    const v = f((j + 0.5) / n);
    b.tri(
      f((j + 0.12) / n),
      f((j + 0.88) / n),
      [v[0] + 0.09, v[1] - 0.58, v[2] + 0.07],
      [0xff6443, 0xffca32, 0x3eb99a, 0xf7ecbe][j % 4],
    );
  }
}
export function board(
  parent: T.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  words: string,
  sub = '',
  background = '#20594f',
  angle = 0,
) {
  const image = document.createElement('canvas');
  image.width = 512;
  image.height = Math.max(144, Math.round((h / w) * 512));
  const ctx = image.getContext('2d')!;
  const fill = (msg: string, top: number, px: number, color: string) => {
    ctx.font = `900 ${px}px "Microsoft YaHei", "PingFang SC", sans-serif`;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(msg, 256, top, 470);
  };
  const tex = new T.CanvasTexture(image);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  const sign = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, side: T.FrontSide }));
  place(sign, x, y, z);
  sign.rotation.y = angle;
  sign.userData.sign = true;
  parent.add(sign);
  let detailed = false;
  let currentTitle = words;
  let currentSub = sub;
  let symbol: ((ctx: CanvasRenderingContext2D, height: number, sub: string) => void) | undefined;
  const draw = (title: string, below: string) => {
    currentTitle = title;
    currentSub = below;
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, 512, image.height);
    ctx.strokeStyle = '#fcdb9c';
    ctx.lineWidth = 5;
    ctx.strokeRect(8, 8, 496, image.height - 16);
    if (!detailed && symbol) {
      ctx.save();
      symbol(ctx, image.height, below);
      ctx.restore();
      tex.needsUpdate = true;
      return;
    }
    const px = Math.min(130, Math.round(image.height * (below ? 0.45 : 0.68)), Math.floor(470 / title.length));
    fill(title, image.height * (below ? 0.365 : 0.512), px, '#fffae3');
    if (below) {
      fill(below, image.height * 0.766, Math.floor(image.height * 0.235), '#ffe197');
    }
    tex.needsUpdate = true;
  };
  draw(words, sub);
  const emblem = (render: NonNullable<typeof symbol>) => {
    symbol = render;
    sign.userData.emblem = true;
    sign.userData.setText = (on: boolean) => {
      if (detailed === on) return;
      detailed = on;
      draw(currentTitle, currentSub);
    };
    draw(currentTitle, currentSub);
  };
  return { sign, draw, emblem };
}
export function pennant(b: Batch, x: number, h: number, z: number, scale = 1, c = 0xed532d) {
  b.pole(x, h - 0.22, z, scale * 3.62, scale * 0.075, scale * 0.066, dark);
  b.pole(x, h + 3.28 * scale, z, scale * 0.21, scale * 0.099, scale * 0.1, brass);
  for (let i = 0; i < 2; i++) {
    b.tri(
      [x, h + 3.2 * scale, z],
      [x, h + (2.38 + i * 0.31) * scale, z],
      [x + scale * (1.36 - i * 0.48), h + 2.83 * scale, z + 0.14],
      i ? tint(ivory, 1.08) : c,
    );
  }
}
