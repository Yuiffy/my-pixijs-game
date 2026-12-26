import { blend, mix, pi, profile, shade, smooth, tau, type Person, type Rig, type XYZ } from "./castBody";
import { enamel, metal, satinHair, type Loom } from "./castSurface";
import { attire } from "./linWardrobe";

type Slice = [number, number, number, number, number];
export function linHair(m: Loom, r: Rig, p: Person, h: number) {
  const ink = [0x412933, 0x302532, 0x503038][p.i % 3];
  const cap = shade(ink, 0.83);
  const shine = blend(ink, 0xb87258, 0.19);
  const comb = attire[p.look].accent;
  const short = p.look === 1;
  const tie = p.look === 2;
  const b = r.head;
  // Elliptical slices following a sculpted guide, with independent bend,
  // width and depth. Every lock is a closed, tapering 3D surface.
  function lock(
    color: number,
    section: Slice[],
    part: "bang" | "side" | "back" | "fine" = "bang",
    twist = 0,
  ) {
    const path = section.map(([x, y, z, w, d], i) => [i / (section.length - 1), x, y, z, w, d] as const);
    const bang = part === "bang" || part === "fine";
    const joint = bang || part === "side" ? r.fringe : r.locks;
    let last = -1;
    let x = 0;
    let y = 0;
    let z = 0;
    let rx = 0;
    let rz = 0;
    let angle = 0;
    m.patch(
      b,
      color,
      satinHair,
      part === "fine" ? 7 : 14,
      section.length * 4,
      (u, t) => {
        if (last !== t) {
          last = t;
          x = profile(t, path);
          y = profile(t, path, 2);
          z = profile(t, path, 3);
          rx = Math.max(0.14, profile(t, path, 4));
          rz = Math.max(0.11, profile(t, path, 5));
          angle = bang
            ? Math.atan2(
                profile(t + 0.01, path) - profile(t - 0.01, path),
                Math.max(0.11, profile(t - 0.01, path, 2) - profile(t + 0.01, path, 2)),
              )
            : 0.18 * Math.sin(t * 5);
        }
        const spin = twist * (0.82 + 0.18 * Math.sin(t * pi));
        const dx = rx * Math.sin(tau * u);
        const dz = rz * Math.cos(tau * u);
        const ax = dx * Math.cos(spin) + dz * Math.sin(spin);
        const wave = smooth((t - 0.35) / 0.65);
        return {
          x: (x + ax * Math.cos(angle)) * 0.001,
          y: h + (y + ax * Math.sin(angle)) * 0.001,
          z: (z + dz * Math.cos(spin) - dx * Math.sin(spin)) * 0.001,
          shade: 0.74 + 0.22 * Math.cos(2 * tau * u) + 0.23 * t,
          weight: wave * (bang ? 0.093 : part === "back" ? 0.89 : 0.57),
          flutter: bang ? 0 : 0.0044 * wave,
        };
      },
      true,
      joint,
    );
  }

  m.patch(
    b,
    cap,
    satinHair,
    64,
    30,
    (u, v) => {
      const a = u * tau;
      const c = Math.cos(a);
      const stop = 2.44 - 1.08 * smooth((c + 0.18) / 1.07);
      const angle = mix(0.003, stop, v);
      const rad = Math.sin(angle);
      return {
        x: 0.099 * rad * Math.sin(a),
        y: h + 0.028 + 0.107 * Math.cos(angle),
        z: -0.007 + 0.115 * rad * c,
        shade: 0.82 + 0.13 * Math.cos(a * 18 + v * 2),
      };
    },
    true,
  );

  // The back and nape tuck up under the clasp in the jade outfit.
  for (let i = -6; i <= 6; i++) {
    const q = i / 6;
    const a = q * 1.76;
    const x = Math.sin(a);
    const z = -Math.cos(a);
    const k = Math.sin(i * 3.4 + 0.37);
    const sway = 6 * Math.sin(i * 1.89 + 0.2);
    const drape = p.look === 0 ? 15 * q * q : 0;
    const start: Slice[] = [
      [9 * x, 133, -10 + 9 * z, 11, 3],
      [67 * x, 101, -9 + 80 * z, 16, 9],
      [93 * x, 52, -10 + 108 * z, 18, 9],
      [92 * x, 1, -14 + 105 * z, 21, 11],
    ];
    const fall: Slice[] = short
      ? [
          [78 * x, -46, -37 + 72 * z, 20, 12],
          [51 * x, -71, -69 + 23 * z, 12, 10],
          [37 * x, -51, -101 + 12 * z, 1, 1],
        ]
      : [
          [92 * x, -72, -25 + 91 * z, 23, 14],
          [107 * x + sway, -155, -63 + 72 * z, 29, 15],
          [125 * x - sway, -229, -75 + 57 * z - drape, 24, 13],
          [119 * x + 9 * k, -301 + k * 21, -93 + 34 * z - drape, 16, 8],
          [109 * x + 18 * k, -352 + k * 28 + q * q * 21, -114 + 24 * z - drape * 0.32, 1, 0.4],
        ];
    lock(shade(ink, 1 + k * 0.066), [...start, ...fall], "back", -a);
  }
  if (short || tie) {
    const y = h + (short ? 0.005 : 0.059);
    const z = short ? -0.117 : -0.108;
    m.ell(b, ink, satinHair, [0.0, y, z], [0.069, 0.054, 0.058], 32, 18);
    for (let i = -3; i <= 3; i++) m.loop(
        b,
        shade(ink, 1 + i * 0.024),
        satinHair,
        [0, y + i * 0.011, z],
        0.06 - 0.002 * i * i,
        0.053 - 0.002 * i * i,
        0.0094,
      );
    if (tie) for (const s of [-1, 1]) {
        m.ell(
          b,
          comb,
          enamel,
          [0.049 * s, y - 0.028, z - 0.041],
          [0.051, 0.029, 0.021],
          20,
          12,
          0,
          s * 0.29,
        );
        m.strand(
          b,
          comb,
          enamel,
          [
            [0, y - 0.021, z - 0.045, 0.019],
            [0.036 * s, y - 0.073, z - 0.048, 0.02],
            [0.053 * s, y - 0.142, z - 0.042, 0.016],
            [0.035 * s, y - 0.222, z - 0.039, 0.013],
          ],
          0.016,
          { flat: 0.29, sides: 10 },
        );
      }
  }

  for (const s of [-1, 1]) {
    const warm = s > 0 ? ink : cap;
    // Cheek framing locks cross in front of the ear and turn back towards
    // the lapel. Leave a break for the pearl to catch the light.
    lock(
      warm,
      [
        [28 * s, 116, 32, 11, 8],
        [77 * s, 70, 50, 23, 17],
        [89 * s, 11, 47, 16, 14],
        [86 * s, -45, 45, 12, 11],
        [76 * s, -87, 53, 9, 8],
        [65 * s, -105, 61, 0.1, 0.2],
      ],
      "side",
      s * 0.56,
    );
    const tip = short ? -107 : -246;
    if (!short) lock(
        ink,
        [
          [64 * s, 91, 41, 20, 10],
          [86 * s, 41, 43, 22, 18],
          [98 * s, -20, 34, 13, 12],
          [108 * s, -92, 39, 14, 8],
          [119 * s, tip * 0.76, 80, 11, 8],
          [99 * s, tip * 0.92, 97, 6, 5],
          [84 * s, tip, 96, 0.1, 0.1],
        ],
        "side",
        s * 0.63,
      );
    lock(
      shine,
      [
        [71 * s, 74, 65, 4, 3],
        [91 * s, 30, 55, 5, 4],
        [92 * s, -18, 57, 3, 4],
        [86 * s, -69, 57, 2, 2],
        [71 * s, -88, 64, 0.1, 0.1],
      ],
      "fine",
      s * 0.41,
    );
    lock(
      ink,
      [
        [77 * s, 55, 61, 4, 4],
        [76 * s, 12, 66, 3, 4],
        [67 * s, -27, 66, 2, 2],
        [71 * s, -56, 61, 0.1, 0.1],
      ],
      "fine",
    );
  }

  // Asymmetric fringe. The root of each arc overlaps the crown, while
  // the tips float at different levels above the brows.
  lock(
    ink,
    [
      [-23, 119, 27, 2, 2],
      [-49, 99, 65, 23, 10],
      [-75, 65, 68, 21, 11],
      [-83, 26, 55, 16, 10],
      [-73, -8, 63, 7, 4],
      [-61, -28, 61, 0.15, 0.2],
    ],
    "bang",
    -0.34,
  );
  lock(
    shine,
    [
      [-14, 119, 47, 11, 9],
      [-29, 102, 78, 21, 10],
      [-48, 75, 92, 20, 10],
      [-64, 40, 83, 14, 8],
      [-72, 13, 72, 5, 4],
      [-66, 1, 69, 0.2, 0.1],
    ],
    "bang",
    -0.21,
  );
  lock(ink, [
    [-8, 119, 40, 10, 9],
    [-13, 88, 91, 18, 8],
    [-23, 61, 104, 13, 7],
    [-38, 42, 101, 8, 5],
    [-55, 31, 93, 0.2, 0.1],
  ]);
  lock(
    ink,
    [
      [-12, 122, 22, 8, 7],
      [25, 111, 57, 30, 14],
      [65, 83, 63, 25, 16],
      [82, 44, 56, 18, 14],
      [84, 6, 55, 9, 9],
      [77, -20, 62, 0.1, 0.1],
    ],
    "bang",
    0.55,
  );
  lock(
    shine,
    [
      [-19, 118, 29, 1, 1],
      [13, 115, 70, 24, 11],
      [47, 88, 90, 26, 12],
      [65, 57, 87, 21, 12],
      [74, 17, 72, 8, 6],
      [64, -10, 69, 0.12, 0.1],
    ],
    "bang",
    0.43,
  );
  lock(
    ink,
    [
      [-24, 114, 52, 15, 10],
      [2, 95, 92, 25, 14],
      [17, 66, 109, 24, 11],
      [35, 44, 104, 15, 7],
      [59, 31, 91, 4, 3],
      [68, 19, 84, 0.15, 0.1],
    ],
    "bang",
    0.19,
  );
  lock(ink, [
    [-26, 100, 77, 5, 4],
    [-9, 75, 108, 10, 6],
    [-4, 48, 111, 8, 4],
    [-12, 32, 106, 4, 3],
    [-26, 25, 102, 0.15, 0.14],
  ]);
  lock(
    shine,
    [
      [-18, 88, 98, 3, 3],
      [-0.5, 57, 115, 4.4, 2.6],
      [16, 39, 112, 3.1, 2],
      [35, 34, 105, 0.13, 0.13],
    ],
    "fine",
  );
  lock(
    ink,
    [
      [-28, 82, 98, 3, 3],
      [-39, 58, 101, 4, 3],
      [-54, 35, 92, 2, 2],
      [-61, 18, 85, 0.1, 0.1],
    ],
    "fine",
  );
  lock(
    shine,
    [
      [-9, 75, 107, 1.1, 1],
      [0.7, 53, 116, 1.5, 1],
      [3, 35, 112, 1, 1],
      [-2, 20, 105, 0.13, 0.12],
    ],
    "fine",
  );

  // A brass plum twig is the identifying detail across all four looks.
  const at = (x: number, y: number, z: number): XYZ => [x * 0.001, h + y * 0.001, z * 0.001];
  m.strand(b, 0xc48a48, metal, [at(-90, 40, 78), at(-76, 48, 89), at(-57, 59, 105)], 0.00145);
  for (const [x, y, z, size] of [
    [-76, 47, 92, 10.6],
    [-62, 56, 103, 6.4],
    [-88, 38, 78, 4.8],
  ]) {
    for (let i = 0; i < 5; i++) {
      const a = (i * tau) / 5;
      const c = size > 9 ? 0xffdfac : 0xf5b3a3;
      m.ell(
        b,
        c,
        enamel,
        at(x + size * 0.59 * Math.sin(a), y + size * 0.59 * Math.cos(a), z + size * 0.34 * Math.sin(a)),
        [size * 0.00032, size * 0.00051, 0.0017],
        10,
        6,
        0.1,
        -a,
      );
    }
    m.ell(b, 0xe3a346, metal, at(x, y, z + 2), [0.0028, 0.0028, 0.0028]);
  }
}
