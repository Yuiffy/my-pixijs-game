import { gauss, mix, pi, shade, smooth, tau, type Person, type Rig, type XYZ } from "./castBody";
import { boucle, cloth, drape, enamel, glint, knit, metal, skin, stripe, type Loom } from "./castSurface";
import type { Tailoring } from "./castCoat";

type Limb = Rig["limbs"][number];
const brass = 0xd8a360;
const bone = 0xfff0d6;
const denim = 0x334e74;

// Follow the same knee space as the station coat, with a different cut and
// pattern for each season. Position Y and cos(angle) drive the seated folds.
function skirt(m: Loom, r: Rig, p: Person) {
  const n = p.i - 4;
  const color = [0x475c77, denim, 0x613735, 0x3b3642][n];
  const folds = [7, 13, 22, 10][n];
  const length = [0.442, 0.482, 0.505, 0.46][n];
  function surface(u: number, t: number, extra = 0) {
    const a = tau * u;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const k = folds * a + 0.86 * t;
    const pinch = smooth(4 * t);
    const wave = (0.002 + 0.004 * pinch) * (Math.sin(k) + 0.45 * Math.sin(2 * k));
    const y = mix(0.174, -length, t) + t * t * 0.004 * Math.sin(3 * a + 0.23);
    const waist = 0.016 * gauss(y, -0.038, 0.133);
    const w = mix(p.chen ? 0.19 : 0.126, [0.196, 0.231, 0.241, 0.261][n], t ** 0.84) + waist;
    return {
      x: s * (w + wave + extra),
      y,
      z: c * (mix(p.chen ? 0.146 : 0.114, p.chen ? 0.202 : 0.17, t) + wave + waist + extra) - 0.007 * t,
      shade: 0.89 + 0.106 * Math.sin(k) + 0.043 * Math.cos(k * 2),
      u: y,
      v: c,
    };
  }
  m.patch(r.hips, color, drape, 80, 30, surface, true);
  for (const edge of [0.964, 0.985]) {
    m.patch(
      r.hips,
      [0x899ab6, 0xba8c5b, 0x865442, 0x817269][n],
      drape,
      80,
      2,
      (u, v) => surface(u, edge + 0.005 * v, 0.0019),
      true,
    );
  }
  if (p.chen) return;
  m.spindle(
    r.hips,
    shade(color, 0.87),
    cloth,
    [
      [0.121, 0.132, 0.117],
      [0.127, 0.14, 0.122],
      [0.162, 0.133, 0.118],
      [0.177, 0.126, 0.108],
    ],
    { power: 0.93, cols: 36 },
  );
}

function cellPhone(m: Loom, r: Rig) {
  // The left palm faces inward. Its local -Y runs towards the earpiece.
  const b = r.limbs[1].prop;
  m.spindle(
    b,
    0xcba06e,
    metal,
    [
      [-0.077, 0.004, 0.027],
      [-0.073, 0.0061, 0.036],
      [-0.064, 0.0061, 0.038],
      [0.064, 0.006, 0.038],
      [0.074, 0.006, 0.036],
      [0.077, 0.004, 0.027],
    ],
    { power: 0.19, cols: 16, rows: 24 },
  );
  for (const side of [-1, 1]) {
    m.patch(b, side < 0 ? 0x1a3038 : 0x97bbaf, enamel, 5, 16, (u, t) => ({
      x: side * 0.0063,
      y: (t - 0.5) * 0.149,
      z: (u - 0.5) * (0.073 - 0.012 * Math.abs(t * 2 - 1) ** 12),
    }));
  }
  for (const y of [-0.062, -0.042]) {
    m.ell(b, 0x243138, enamel, [0.007, y, -0.024], [0.003, 0.009, 0.009], 12, 8);
    m.ell(b, 0x7598ab, glint, [0.009, y - 0.001, -0.027], [0.001, 0.002, 0.002], 8, 4);
  }
  m.ell(b, 0x7cbc9d, enamel, [-0.0068, 0.042, 0], [0.0008, 0.0084, 0.0084]);
  m.ell(b, 0xe8efec, enamel, [-0.0068, -0.062, 0], [0.0006, 0.0014, 0.009]);
}

function jacket(m: Loom, r: Rig, p: Person, j: Tailoring) {
  cellPhone(m, r);
  const { b, sy, panel, front } = j;
  for (const s of [-1, 1]) {
    panel(bone, s, 0.005, [
      [0, 0.057, 0.061, 0.05],
      [0, -0.064, 0.057, -0.066],
      [0, -0.219, 0.004, -0.209],
    ]);
    panel(
      0xf8f5e8,
      s,
      0.009,
      [
        [0.028, 0.06, 0.064, 0.046],
        [0.012, 0.02, 0.071, 0.009],
        [0.042, -0.034, 0.046, -0.041],
      ],
      0.004,
    );
    // Notch, under-lapel shadow, then the turned silk facing.
    panel(0x416789, s, 0.006, [
      [0.047, 0.058, 0.123, 0.012],
      [0.016, -0.13, 0.136, -0.055],
      [0.002, -0.238, 0.016, -0.213],
    ]);
    panel(
      shade(p.coat, 1.13),
      s,
      0.01,
      [
        [0.046, 0.054, 0.105, 0.032],
        [0.031, -0.021, 0.122, -0.006],
        [0.026, -0.049, 0.093, -0.028],
        [0.02, -0.069, 0.13, -0.051],
        [0.002, -0.221, 0.019, -0.19],
      ],
      0.0036,
      stripe,
    );
    const seam: XYZ[] = [
      [0.037, 0.047],
      [0.027, -0.012],
      [0.015, -0.107],
      [0.002, -0.216],
    ].map(([x, y]) => [x * s, sy + y, front(x * s, sy + y) + 0.013]);
    m.strand(b, 0xb7d2dc, cloth, seam, 0.0016);
    const lobe: XYZ[] = [
      [0.039, 0.055],
      [0.029, 0.014],
      [0.014, -0.025],
      [0, -0.036],
    ].map(([x, y]) => [s * x, sy + y, front(x, sy + y) + 0.014]);
    m.strand(b, brass, metal, lobe, 0.0011);
  }
  m.ell(b, 0xf9d9ba, enamel, [0, sy - 0.041, front(0, sy - 0.041) + 0.015], [0.0061, 0.0087, 0.0045]);
  for (const y of [-0.223, -0.288]) {
    m.ell(b, 0x345277, enamel, [0, sy + y, front(0, sy + y) + 0.012], [0.009, 0.009, 0.0047]);
  }
  // Narrow watch peeking from the cuff.
  const { hand } = r.limbs[1];
  m.spindle(hand, 0x73523b, cloth, [
    [-0.016, 0.025, 0.034],
    [-0.002, 0.026, 0.0345],
  ]);
  m.ell(hand, brass, metal, [0.026, -0.009, 0.003], [0.0045, 0.012, 0.012]);
  m.ell(hand, bone, enamel, [0.03, -0.009, 0.003], [0.0013, 0.009, 0.009]);
}

function pinafore(m: Loom, r: Rig, j: Tailoring) {
  // A washed denim bib, brass adjustable buckles and a real patch pocket.
  const { b, sy, panel, front } = j;
  const thread = 0xe2b775;
  const stitch = (path: number[][], depth: number, size = 0.0012) => m.strand(
      b,
      thread,
      cloth,
      path.map(([x, y]) => [x, sy + y, front(x, sy + y) + depth]),
      size,
      { steps: 16 },
    );
  for (const s of [-1, 1]) {
    panel(denim, s, 0.008, [
      [0, -0.084, 0.108, -0.072],
      [0, -0.148, 0.115, -0.151],
      [0, -0.226, 0.134, -0.204],
      [0, -0.323, 0.12, -0.311],
    ]);
    panel(denim, s, 0.013, [
      [0.071, 0.053, 0.103, 0.039],
      [0.08, 0.003, 0.116, -0.005],
      [0.073, -0.073, 0.111, -0.075],
      [0.074, -0.111, 0.103, -0.113],
    ]);
    for (const x of [0.079, 0.104]) {
      stitch(
        [
          [x * s, 0.034],
          [(x + 0.006) * s, 0.004],
          [x * s, -0.073],
        ],
        0.018,
      );
    }
    stitch(
      [
        [0, -0.087],
        [0.038 * s, -0.085],
        [0.084 * s, -0.08],
      ],
      0.013,
    );
    const xx = 0.092 * s;
    const frontAt = (dx: number, dy: number): XYZ => [xx + dx, sy + dy, front(xx + dx, sy + dy) + 0.02];
    m.strand(
      b,
      brass,
      metal,
      [
        frontAt(-0.019, -0.055),
        frontAt(0.019, -0.055),
        frontAt(0.019, -0.034),
        frontAt(-0.019, -0.034),
        frontAt(-0.019, -0.055),
      ],
      0.0024,
      { steps: 18 },
    );
    m.ell(b, brass, metal, frontAt(0, -0.094), [0.0075, 0.0075, 0.0046]);
    panel(0x465f7d, s, 0.013, [
      [0, -0.136, 0.06, -0.132],
      [0, -0.203, 0.057, -0.206],
      [0, -0.224, 0.041, -0.216],
    ]);
    stitch(
      [
        [0, -0.142],
        [0.031 * s, -0.14],
        [0.055 * s, -0.14],
        [0.052 * s, -0.202],
        [0, -0.221],
      ],
      0.019,
    );
    m.strand(
      b,
      denim,
      cloth,
      [
        [0.082 * s, sy + 0.052, 0.031],
        [0.095 * s, sy + 0.046, -0.041],
        [0.088 * s, sy - 0.12, -0.121],
        [0.078 * s, sy - 0.284, -0.11],
      ],
      0.017,
      { flat: 0.26 },
    );
  }
  m.spindle(b, bone, knit, [
    [sy + 0.042, 0.088, 0.073],
    [sy + 0.055, 0.077, 0.063],
    [sy + 0.07, 0.049, 0.051],
    [sy + 0.071, 0.037, 0.042],
  ]);
  // Four spokes on a tiny enamel film reel.
  const x = -0.039;
  const y = sy - 0.116;
  const z = front(x, y) + 0.02;
  m.ell(b, 0xe5c685, metal, [x, y, z], [0.013, 0.013, 0.003]);
  for (let i = 0; i < 4; i++) m.ell(
      b,
      0x3a3032,
      enamel,
      [x + 0.007 * Math.cos((i * pi) / 2), y + 0.007 * Math.sin((i * pi) / 2), z + 0.0026],
      [0.003, 0.003, 0.0014],
    );
  m.loop(r.hips, brass, cloth, [0, 0.137, 0], 0.142, 0.124, 0.0019);
}

function cardigan(m: Loom, p: Person, j: Tailoring) {
  const { b, sy, front, panel } = j;
  // Deep ribbed roll neck nested inside the open knit.
  m.spindle(
    b,
    p.accent,
    knit,
    [
      [sy - 0.005, 0.108, 0.102],
      [sy + 0.031, 0.096, 0.089],
      [sy + 0.048, 0.083, 0.076],
      [sy + 0.083, 0.077, 0.065],
      [sy + 0.091, 0.062, 0.058],
      [sy + 0.092, 0.04, 0.039],
    ],
    {
      rows: 24,
      cols: 60,
      alter(q, a, y) {
        const roll = 0.0027 * Math.cos(a * 24 + y * 4);
        q.x += roll * Math.sin(a);
        q.z += roll * Math.cos(a);
        q.shade = 0.97 + 0.08 * Math.cos(a * 24);
      },
    },
  );
  for (const s of [-1, 1]) {
    panel(
      p.accent,
      s,
      0.009,
      [
        [0, 0.047, 0.075, 0.034],
        [0, -0.049, 0.068, -0.038],
        [0, -0.122, 0.024, -0.117],
        [0, -0.155, 0.004, -0.151],
      ],
      0.002,
      knit,
    );
    panel(
      0xd26843,
      s,
      0.015,
      [
        [0.07, 0.044, 0.103, 0.02],
        [0.067, -0.034, 0.107, -0.047],
        [0.012, -0.137, 0.041, -0.159],
        [0, -0.168, 0.015, -0.182],
        [0, -0.324, 0.015, -0.324],
      ],
      0.002,
      knit,
    );
    for (const side of [-1, 1]) {
      const path: XYZ[] = [];
      for (let i = 0; i <= 24; i++) {
        const y = sy - 0.052 - 0.01 * i;
        const x = (0.09 - 0.022 * smooth(i / 11) + 0.0064 * side * Math.cos(i * 0.876)) * s;
        path.push([x, y, front(x, y) + 0.008 + 0.0028 * side * Math.sin(i * 0.876)]);
      }
      m.strand(b, shade(p.coat, 1.11), boucle, path, 0.0045, { sides: 6, steps: 35 });
    }
  }
  for (let i = 0; i < 3; i++) {
    const y = sy - 0.175 - 0.061 * i;
    m.ell(b, 0x633c34, cloth, [0, y, front(0, y) + 0.021], [0.012, 0.012, 0.005]);
    m.ell(b, 0xdeb58b, enamel, [0, y, front(0, y) + 0.025], [0.0075, 0.0075, 0.002]);
  }
  const x = -0.112;
  const y = sy - 0.076;
  const z = front(x, y) + 0.019;
  m.strand(
    b,
    brass,
    metal,
    [
      [x - 0.012, y + 0.017, z - 0.006],
      [x, y, z],
      [x + 0.018, y - 0.021, z + 0.01],
    ],
    0.0017,
  );
  for (const side of [-1, 1]) {
    m.ell(
      b,
      side < 0 ? 0x417260 : 0x94b997,
      enamel,
      [x - 0.008 * side, y + 0.006 * side, z + 0.004],
      [0.007, 0.014, 0.004],
      12,
      8,
      0,
      side * 0.84,
    );
  }
}

// Tucked blouse under a loose, moss-green knit. The little branch on
// the chest follows the same curved front as the sweater and its yoke.
function pullover(m: Loom, p: Person, { b, sy, front, panel }: Tailoring) {
  const cream = 0xffeed4;
  m.spindle(b, cream, knit, [
    [sy + 0.005, 0.098, 0.085],
    [sy + 0.021, 0.092, 0.087],
    [sy + 0.054, 0.084, 0.081],
    [sy + 0.069, 0.071, 0.066],
    [sy + 0.077, 0.054, 0.053],
  ], { cols: 44, rows: 18 });
  for (const s of [-1, 1]) {
    panel(cream, s, 0.009, [
      [0, 0.066, 0.043, 0.063],
      [0, 0.056, 0.082, 0.043],
      [0, -0.008, 0.059, 0.002],
      [0, -0.041, 0.009, -0.042],
    ], 0.001, cloth);
    panel(shade(p.coat, 0.86), s, 0.013, [
      [0.076, 0.054, 0.105, 0.046],
      [0.077, 0.018, 0.101, 0.009],
      [0.051, -0.016, 0.072, -0.036],
      [0.028, -0.031, 0.036, -0.054],
      [0, -0.037, 0, -0.063],
    ], 0.003, knit);
    panel(0xf5ddba, s, 0.024, [
      [0.002, 0.061, 0.051, 0.058],
      [0.004, 0.027, 0.074, 0.033],
      [0.035, -0.002, 0.059, -0.014],
      [0.055, -0.011, 0.058, -0.014],
    ], 0.004, cloth);
  }
  for (const y of [sy + 0.006, sy - 0.019]) {
    m.ell(b, 0x996943, enamel, [0, y, front(0, y) + 0.012], [0.0052, 0.0052, 0.0029], 10, 6);
  }
  const sprig = (x: number, y: number, depth = 0.008): XYZ => [x, sy + y, front(x, sy + y) + depth];
  m.strand(b, 0x90a889, cloth, [sprig(-0.088, -0.136), sprig(-0.101, -0.116), sprig(-0.105, -0.09)], 0.0016);
  for (const [x, y] of [[-0.106, -0.087], [-0.085, -0.103], [-0.118, -0.112]]) {
    for (let i = 0; i < 5; i++) {
      const a = (i * tau) / 5;
      m.ell(b, i % 2 ? p.accent : cream, knit, sprig(x + 0.005 * Math.sin(a), y + 0.005 * Math.cos(a), 0.009), [0.0036, 0.0044, 0.0022], 8, 5);
    }
    m.ell(b, brass, enamel, sprig(x, y, 0.011), [0.003, 0.003, 0.0026], 9, 6);
  }
}

export function dressVisitor(m: Loom, r: Rig, p: Person, j: Tailoring) {
  skirt(m, r, p);
  if (p.i === 4) jacket(m, r, p, j);
  else if (p.i === 5) pinafore(m, r, j);
  else if (p.chen) pullover(m, p, j);
  else cardigan(m, p, j);
}

export function summerSleeve(m: Loom, p: Person, { arm, elbow, s }: Limb) {
  const upper = p.upperArm;
  const bottom = -upper - p.lowerArm;
  m.spindle(
    arm,
    p.skin,
    skin,
    [
      [bottom - 0.009, 0.021, 0.029],
      [bottom + 0.063, 0.029, 0.035],
      [-upper - 0.091, 0.041, 0.044],
      [-upper, 0.036, 0.043],
      [-0.18, 0.043, 0.047],
      [-0.119, 0.049, 0.05],
    ],
    {
      rows: 39,
      cols: 22,
      alternate: elbow,
      alter(q, a, y) {
        q.weight = smooth((0.064 - y - upper) / 0.128);
        q.shade = 0.942 + 0.07 * Math.cos(a * 2.1);
      },
    },
  );
  m.spindle(
    arm,
    p.coat,
    knit,
    [
      [-0.188, 0.052, 0.057],
      [-0.174, 0.054, 0.061],
      [-0.149, 0.056, 0.065],
      [-0.079, 0.063, 0.069],
      [-0.03, 0.057, 0.074],
      [0.008, 0.048, 0.064],
      [0.034, 0.026, 0.037],
      [0.041, 0.001, 0.001],
    ],
    {
      rows: 27,
      cols: 23,
      alter(q, a, y) {
        const lift = smooth((y + 0.077) / 0.11);
        q.x -= s * 0.014 * lift;
        q.y -= 0.33 * s * q.x * lift;
        q.shade = 0.96 + 0.062 * Math.sin(4 * a + 6 * y);
      },
    },
  );
  for (const y of [-0.182, -0.163]) m.loop(arm, bone, cloth, [0, y, 0], 0.054, 0.061, 0.0035);
  m.loop(elbow, 0x55635b, cloth, [0, -p.lowerArm + 0.018, 0], 0.025, 0.034, 0.004);
}
