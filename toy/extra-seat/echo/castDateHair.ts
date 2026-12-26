import { blend, mix, pi, shade, smooth, tau, type Person, type Rig, type XYZ } from "./castBody";
import { cloth, enamel, metal, satinHair, type Loom } from "./castSurface";

type Lock = [number, number, number, number][];
export function appointmentHair(m: Loom, r: Rig, p: Person) {
  const b = r.head;
  const h = r.eyes.rest.y;
  const ink = p.hair;
  const shine = blend(ink, [0xc4925a, 0x786279, 0xb85a47, 0x905748][p.i - 4], 0.24);
  const crop = p.i === 4;
  const bun = p.i === 5;
  const at = (x: number, y: number, z: number): XYZ => [x * 0.001, h + y * 0.001, z * 0.001];
  // A full, swept-back hairline. Sections below it are built in mm from
  // the eye axis and their distal weights differ by how they are tied.
  m.patch(
    b,
    shade(ink, 0.83),
    satinHair,
    64,
    32,
    (u, v) => {
      const a = tau * u;
      const c = Math.cos(a);
      const hairline = 2.66 - 1.473 * smooth((c + 0.19) / 1.08);
      const stop = hairline + 0.036 * Math.sin(5 * a + 0.6) + 0.061 * Math.sin(3 * a);
      const angle = mix(0.001, stop, v);
      const radius = Math.sin(angle);
      const curl = 0.0012 * Math.cos(a * 27 + 2 * v);
      return {
        x: ((p.chen ? 0.104 : 0.097) + curl) * radius * Math.sin(a),
        y: h + 0.025 + 0.112 * Math.cos(angle),
        z: -0.009 + (0.119 + curl) * radius * c,
        shade: 0.9 + 0.127 * Math.cos(a * 17 + v * 3.41),
      };
    },
    true,
  );
  function lock(path: Lock, flat = 0.69, color = ink, motion = 0.1, side = 1) {
    m.strand(
      b,
      color,
      satinHair,
      path.map(([x, y, z, w]) => [...at(side * x, y, z), w * 0.001]),
      0.01,
      {
        flat,
        sides: path[1][3] > 5 ? 11 : 6,
        steps: path.length * 4,
        alternate: motion < 0 ? r.locks : r.fringe,
        wind: 0.0025 * Math.abs(motion),
        alter(q, a, t) {
          q.weight = smooth((t - 0.29) / 0.71) * Math.abs(motion);
          q.shade = 0.858 + 0.148 * Math.cos(2 * a) + 0.153 * t;
        },
      },
    );
  }
  if (p.chen) {
    // A side part combed back into a low loop. Leave both cheeks and
    // the little studs visible even when she turns towards the door.
    for (let i = -8; i <= 8; i++) {
      const angle = i * 0.198;
      const sn = Math.sin(angle);
      const cs = Math.cos(angle);
      lock([
        [24 + 11 * sn, 129, -9 - 16 * cs, 6],
        [80 * sn, 95, -8 - 85 * cs, 16],
        [100 * sn, 39, -7 - 111 * cs, 17],
        [102 * sn, 4, -18 - 107 * cs, 14],
        [82 * sn, -33, -43 - 73 * cs, 14],
        [36 * sn, -51, -89 - 18 * cs, 9],
        [14 * sn, -55, -108, 2],
      ], 0.54, i % 6 === 3 ? shine : shade(ink, 1 + 0.1 * Math.sin(2.4 * i)), -0.08);
    }
    m.ell(b, ink, satinHair, at(0, -50, -123), [0.074, 0.062, 0.046], 32, 18);
    for (let i = 0; i < 9; i++) {
      const a = (tau * i) / 9;
      const sn = Math.sin(a);
      const cs = Math.cos(a);
      lock([
        [19 * sn, -41 + 15 * cs, -99, 6],
        [66 * sn - 16 * cs, -47 + 52 * cs + 13 * sn, -119, 18],
        [53 * sn + 26 * cs, -52 + 45 * cs - 13 * sn, -152, 21],
        [20 * sn + 23 * cs, -53 + 22 * cs - 15 * sn, -164, 13],
        [9 * cs, -52 - 9 * sn, -155, 2],
      ], 0.66, i % 4 ? ink : shine, -0.13);
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const k = i * 7;
        lock([
          [27 * side, 119 - 0.65 * k, 44 + k, 6],
          [45 + 17 * side, 103 - k, 64 + 0.86 * k, 17],
          [80 + 5 * side, 82 - k, 52 + k, 16],
          [98, 53 - k, 32 + 0.8 * k, 14],
          [103, 30 - k * 0.55, 2 + k * 0.8, 10],
          [100, 12 - 0.2 * k, -32, 1],
        ], 0.52, i === 2 ? shine : ink, 0.14, side);
      }
      lock([[91, 51, 46, 5], [98, 21, 34, 5], [96, -7, 31, 3.5], [98, -28, 37, 1.7], [92, -42, 43, 0.2]], 0.62, ink, 0.27, side);
    }
    // Loose strands above the eyebrows, with a narrow tortoiseshell slide.
    for (let i = 0; i < 3; i++) {
      const k = i * 4;
      lock([
        [28, 111, 49, 4],
        [12, 87 + k, 82, 9],
        [-23, 64 + k, 98 - k * 0.4, 8],
        [-58, 53 + k, 87 - k * 0.5, 5],
        [-84, 32 + k, 64, 0.21],
      ], 0.62, i === 1 ? shine : ink, 0.18);
    }
    for (const dy of [0, 5]) {
      m.strand(
        b,
        dy ? 0xe2bb71 : 0x93633c,
        dy ? metal : enamel,
        [at(-67, 74 + dy, 89), at(-79, 68 + dy, 84), at(-93, 56 + dy, 72), at(-101, 44 + dy, 56)],
        dy ? 0.0015 : 0.0039,
      );
    }
    return;
  }
  for (let i = -7; i <= 7; i++) {
    const angle = i * 0.227;
    const x = Math.sin(angle);
    const z = -Math.cos(angle);
    const lift = Math.sin(i * 2.65);
    const roots: Lock = [
      [19 * x, 131, -14 + 18 * z, 6],
      [73 * x, 101, -6 + 84 * z, 15],
      [94 * x, 54, -8 + 111 * z, 16],
    ];
    if (crop) {
      const l = 12 * x + 4 * lift;
      lock(
        [
          ...roots,
          [98 * x, 1, -12 + 112 * z, 19],
          [96 * x, -48 + l, -11 + 107 * z, 20],
          [82 * x, -82 + l, -15 + 91 * z, 15],
          [69 * x, -84 + l, -19 + 82 * z, 0.36],
        ],
        0.67,
        shade(ink, 0.93 + 0.1 * lift),
        -0.39,
      );
    } else if (bun) {
      // Side hair is combed up towards a knot, exposing both ears.
      lock(
        [
          [92 * x, -36, -48 + 53 * z, 4],
          [96 * x, 3, -22 + 94 * z, 15],
          [88 * x, 45, -12 + 110 * z, 17],
          [62 * x, 91, -45 + 54 * z, 16],
          [22 * x, 130, -66, 6],
        ],
        0.48,
        shade(ink, 1.01 + 0.1 * lift),
        -0.04,
      );
    } else {
      lock(
        [
          ...roots,
          [98 * x, 6, -12 + 111 * z, 18],
          [85 * x + 9, -45, -15 + 98 * z, 21],
          [73 * x + 15, -78, -18 + 82 * z, 21],
          [38 * x + 35, -91, -56 + 29 * z, 14],
          [18 * x + 62, -104, -62, 1],
        ],
        0.71,
        shade(ink, 1 + 0.076 * lift),
        -0.37,
      );
    }
  }

  if (crop) {
    // Tucked behind the right ear to leave room for a handset. On the
    // other side a rounded, bevelled jaw-length cut catches the terrace light.
    for (let i = 0; i < 5; i++) {
      const k = i * 6;
      lock(
        [
          [-30, 112, 38, 9],
          [-82, 73, 37 + k, 19],
          [-96, 0, 22 + k, 20],
          [-92, -61, 17 + k, 16],
          [-71, -101 + k * 0.38, 31 + k, 10],
          [-54, -99 + k * 0.32, 53 + k * 0.39, 0.2],
        ],
        0.59,
        i === 3 ? shine : ink,
        0.33,
      );
    }
    for (let i = 0; i < 4; i++) {
      const k = 7 * i;
      lock(
        [
          [39, 111, 44, 8],
          [76, 81, 51 + k, 18],
          [94, 37, 29 + k, 17],
          [94, 10, -2 + k * 0.18, 9],
          [85, -16, -30, 0.5],
        ],
        0.71,
        i === 1 ? shine : ink,
      );
    }
    for (let i = 0; i < 4; i++) {
      const d = i * 9;
      lock(
        [
          [43, 115, 36 + d * 0.6, 7],
          [23, 115 - d * 0.51, 54 + d, 20],
          [1, 105 - d * 0.84, 73 + d * 0.96, 19],
          [-44, 96 - d * 1.31, 67 + d, 18],
          [-79, 63 - d * 1.43, 59 + d * 0.67, 11],
          [-85, 22 - d * 1.61, 50 + d * 0.63, 0.35],
        ],
        0.57,
        i === 2 ? shine : ink,
        0.12,
      );
    }
    lock(
      [
        [40, 93, 85, 2.8],
        [16, 64, 106, 4],
        [-9, 47, 113, 2.9],
        [-46, 33, 99, 2],
        [-62, 24, 87, 0.12],
      ],
      0.61,
      shine,
      0.21,
    );
    lock(
      [
        [60, 73, 77, 3.5],
        [77, 21, 62, 5],
        [77, -7, 59, 2.4],
        [72, -18, 58, 0.18],
      ],
      0.56,
      ink,
      0.26,
    );
    for (const y of [42, 51]) {
      m.strand(b, 0xe6bc7f, metal, [at(-97, y - 15, 62), at(-90, y, 77), at(-77, y + 11, 85)], 0.0019, {
        steps: 11,
      });
    }
  } else if (bun) {
    m.ell(b, ink, satinHair, at(-11, 132, -74), [0.07, 0.054, 0.066], 32, 18, 0.14, 0.21);
    for (let i = -4; i <= 4; i++) {
      const a = i * 5.6;
      const k = i * i * 1.27;
      lock(
        [
          [-43, 113 + a, -88, 4],
          [-76 + k, 128 + a, -72, 12],
          [-41, 148 + a, -30 - k, 15],
          [19, 140 + a, -23 - k, 16],
          [53 - k, 123 + a, -57, 12],
          [21, 132 + a, -126 + k, 14],
          [-28, 129 + a, -126 + k, 6],
        ],
        0.64,
        i === 2 ? shine : ink,
        -0.16,
      );
    }
    m.loop(b, 0xf1ac4a, cloth, at(-9, 112, -78), 0.068, 0.061, 0.009, false, 34);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) lock(
          [
            [i * 10, 128, 22, 8],
            [39 + i * 9, 100, 73 - i * 3, 15],
            [73 + i * 4, 59, 69 - i * 9, 16],
            [84 + i * 4, 18, 46 - i * 11, 9],
            [95, 12, 8 - i * 8, 0.15],
          ],
          0.65,
          i === 2 ? shine : ink,
          0.06,
          side,
        );
      lock(
        [
          [82, 51, 57, 4.7],
          [86, 22, 46, 6],
          [87, -15, 31, 5.2],
          [82, -39, 30, 2.8],
          [85, -54, 21, 0.17],
        ],
        0.64,
        ink,
        0.38,
        side,
      );
    }
    // Choppy, irregular fringe above the brass rims.
    for (let i = -4; i <= 4; i++) {
      const a = i * 0.208;
      const sn = Math.sin(a);
      const cs = Math.cos(a);
      const k = 5.1 * Math.sin(i * 3.9);
      lock(
        [
          [13 * sn - 10, 122, 28, 5],
          [53 * sn - 11, 101, 79 * cs, 15],
          [84 * sn - 1, 66, 102 * cs, 13],
          [91 * sn + 3, 45 + k, 108 * cs, 10],
          [87 * sn - 3, 31 + k, 107 * cs, 0.27],
        ],
        0.58,
        i % 3 === 0 ? shine : ink,
        0.15,
      );
    }
    lock(
      [
        [-49, 110, -11, 1],
        [-83, 110, -4, 1.7],
        [-86, 89, 7, 1.3],
        [-81, 70, 26, 0.16],
      ],
      0.87,
      ink,
      0.23,
    );
    lock(
      [
        [4, 154, -66, 2],
        [26, 185, -44, 1.6],
        [61, 162, -41, 1.3],
        [47, 152, -49, 0.14],
      ],
      0.88,
      shine,
      0.21,
    );
  } else {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const k = 8 * i;
        lock(
          [
            [9, 126, 29 + k * 0.43, 9],
            [38, 108 - k * 0.63, 53 + k, 21],
            [67, 81 - k, 63 + 0.93 * k, 19],
            [90, 40 - k * 0.6, 51 + 0.67 * k, 16],
            [94, -3, 26 + 0.78 * k, 11],
            [71, -31, 10 + k, 0.1],
          ],
          0.68,
          i === 2 ? shine : ink,
          0.14,
          side,
        );
      }
      lock(
        [
          [16, 93, 91, 6],
          [34, 66, 106, 8],
          [62, 43, 91, 5],
          [69, 24, 83, 0.15],
        ],
        0.61,
        ink,
        0.2,
        side,
      );
      lock(
        [
          [76, 74, 54, 7],
          [81, 33, 63, 9],
          [82, -4, 54, 8],
          [73, -38, 64, 6.3],
          [81, -65, 59, 4],
          [72, -91, 45, 0.19],
        ],
        0.66,
        ink,
        0.46,
        side,
      );
      lock(
        [
          [78, 45, 66, 2],
          [75, 11, 68, 2.4],
          [68, -27, 70, 1.7],
          [71, -43, 72, 0.15],
        ],
        0.71,
        shine,
        0.34,
        side,
      );
    }
    braid(m, r, p);
  }
}

function braid(m: Loom, r: Rig, p: Person) {
  const sy = p.shoulder - r.chest.bind.y;
  // Blend the nape into a plait anchored on the jacket. When she turns
  // to see the bridge the plait rests on her shoulder instead of her jaw.
  for (let i = 0; i < 3; i++) {
    const x = 0.012 * i;
    const color = shade(p.hair, 0.91 + 0.091 * i);
    m.strand(
      r.chest,
      color,
      satinHair,
      [
        [0.047 + x, sy + 0.15, -0.088],
        [0.093 + x, sy + 0.105, -0.065],
        [0.108 + x, sy + 0.089, 0.018],
        [0.11 + x, sy + 0.057, 0.092],
        [0.107 + x, sy - 0.005, 0.115],
      ],
      0.023,
      {
        sides: 10,
        steps: 21,
        alternate: r.head,
        alter(q, a, t) {
          q.weight = 1 - smooth(t / 0.61);
        },
      },
    );
    const path: XYZ[] = [];
    for (let k = 0; k <= 28; k++) {
      const t = k / 28;
      const theta = t * 16.6 + (tau * i) / 3;
      const radius = mix(0.019, 0.01, t);
      path.push([
        0.119 - 0.03 * t + radius * Math.cos(theta),
        sy + 0.025 - 0.238 * t,
        0.12 + 0.029 * Math.sin(pi * t) + radius * Math.sin(theta),
      ]);
    }
    m.strand(r.chest, color, satinHair, path, 0.0149, { sides: 9, steps: 50, flat: 0.84 });
    m.strand(
      r.chest,
      color,
      satinHair,
      [
        [0.086 + x, sy - 0.208, 0.124, 0.014],
        [0.078 + x, sy - 0.237, 0.135, 0.012],
        [0.063 + x * 1.3, sy - 0.269 - 0.005 * i, 0.134, 0.0004],
      ],
      0.01,
      { wind: 0.002 },
    );
  }
  for (const offset of [0, 0.006]) m.loop(r.chest, 0xcba361, enamel, [0.089, sy - 0.21 - offset, 0.12], 0.024, 0.022, 0.0042);
}
