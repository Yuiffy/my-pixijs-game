import {
  clamp,
  gauss,
  mix,
  pi,
  profile,
  shade,
  smooth,
  tau,
  type Person,
  type Rig,
  type XYZ,
} from "./castBody";
import { boucle, check, cloth, drape, enamel, hide, knit, metal, type Loom, type Ring } from "./castSurface";
import type { Tailoring } from "./castCoat";
import { attire } from "./linWardrobe";

const cream = 0xffedcc;
const brass = 0xdca762;

// One continuous skirt. The vertex shader drapes the front across the
// leading knee and the back across the trailing knee, including on stairs.
function skirt(m: Loom, r: Rig, p: Person) {
  const { look } = p;
  const clothColor = look ? attire[look].skirt : p.coat;
  const length = [0.382, 0.527, 0.328, 0.491][look];
  const hi = [0.172, 0.159, 0.156, 0.167][look];
  const radius = [0.217, 0.24, 0.222, 0.231][look];
  const count = [11, 32, 26, 20][look];
  const cols = look === 1 ? 128 : 104;
  const surface = (u: number, t: number, extra = 0) => {
    const angle = u * tau;
    const c = Math.cos(angle);
    const sn = Math.sin(angle);
    const y = mix(hi, -length, t);
    const across = gauss(y, -0.042, 0.119);
    const f = smooth(t * 3);
    const width = mix(0.122, radius, t ** 0.86) + across * 0.014;
    const d = mix(0.113, look === 2 ? 0.17 : 0.173, t) + across * 0.012;
    const phase = angle * count + 1.56 * t;
    const fold = (0.002 + 0.007 * f) * Math.sin(phase) + 0.003 * f * Math.cos(phase * 2);
    const x = sn * (width + fold + extra);
    const z = c * (d + fold + extra) - 0.006 * t;
    const level = y + 0.006 * Math.sin(5 * angle + 1.64) * t * t;
    return {
      x,
      y: level,
      z,
      u: level,
      v: c,
      shade: 1 + (0.09 + 0.11 * f) * Math.sin(phase) + 0.084 * Math.cos(2 * phase) - 0.13 * t,
      flutter: 0.005 * t ** 3,
    };
  };
  m.patch(r.hips, clothColor, look === 2 ? check : drape, cols, 34, surface, true);
  if (look !== 0) for (const edge of [0.966, 0.986]) {
      m.patch(
        r.hips,
        look === 1 ? 0xb99561 : look === 3 ? 0xa3bcd0 : 0xd5978e,
        drape,
        cols,
        2,
        (u, v) => surface(u, edge + v * 0.006, 0.0022),
        true,
      );
    }
  if (!look) m.patch(r.hips, shade(clothColor, 0.82), drape, 3, 26, (u, t) => surface(0.009 + u * 0.003, 0.995 * t, 0.0016));
}

function collar(m: Loom, j: Tailoring, c: number, width: number, height: number, edge: number) {
  const { b, sy } = j;
  const top = sy + height;
  const rings: Ring[] = [
    [sy + 0.008, width * 1.61, 0.084, -0.008],
    [sy + 0.041, width * 1.27, 0.075, -0.004],
    [top - 0.007, width, 0.064, 0.002],
    [top, width, 0.061, 0.002],
    [top + 0.001, width * 0.67, 0.043, 0.001],
  ];
  m.spindle(b, c, knit, rings, { cols: 38, rows: 12 });
  m.loop(b, edge, cloth, [0, top - 0.003, 0.002], width + 0.001, 0.064, 0.0025);
}

function lapels(m: Loom, j: Tailoring, c: number) {
  for (const s of [-1, 1]) {
    j.panel(shade(c, 0.89), s, 0.005, [
      [0.022, 0.059, 0.089, 0.039],
      [0.022, -0.031, 0.131, 0.008],
      [0.014, -0.123, 0.109, -0.08],
      [0.004, -0.235, 0.023, -0.212],
    ]);
    j.panel(
      shade(c, 1.08),
      s,
      0.009,
      [
        [0.04, 0.037, 0.102, 0.02],
        [0.019, -0.048, 0.136, -0.058],
        [0.012, -0.128, 0.073, -0.163],
        [0.003, -0.228, 0.019, -0.212],
      ],
      0.006,
    );
    j.panel(
      shade(c, 1.12),
      s,
      0.019,
      [
        [0.029, 0.061, 0.08, 0.047],
        [0.018, -0.039, 0.112, -0.003],
        [0.021, -0.132, 0.098, -0.049],
      ],
      0.005,
    );
  }
}

function sash(m: Loom, r: Rig, p: Person, j: Tailoring) {
  const { b, sy } = j;
  const c = p.accent;
  const band: Ring[] = [
    [-0.054, 0.065, 0.059, 0.01],
    [-0.044, 0.105, 0.094, 0.014],
    [-0.009, 0.12, 0.105, 0.01],
    [0.018, 0.112, 0.097, 0.012],
    [0.049, 0.088, 0.081, 0.008],
    [0.057, 0.066, 0.061, 0.009],
  ];
  // Fold the upper edge back inside the scarf. Otherwise, from the mirror
  // and the photo booth you can see the ends of the hair through the neck.
  const sc = (a: number, progress: number, level: number) => {
    const rows = progress * (level ? 25 : 18);
    const t = Math.min(1, rows / 18);
    const roll = Math.max(0, (rows - 18) / 7);
    const inner = smooth(roll);
    const sign = level ? 1 : -1;
    const low = level ? -0.036 : -0.064;
    const at = mix(-0.054, 0.057, t);
    const edge = Math.cos(a);
    const lift = level ? 0.008 : 0;
    const fold = 0.0025 * Math.cos(t * 15.4 + a * 3.2);
    const dx = mix(profile(at, band) + fold, 0.036, inner);
    const dz = mix(profile(at, band, 2) + lift + fold, 0.036, inner);
    const y = sy + low + at + 0.085 + 0.028 * sign * edge * Math.sin(a) - 0.023 * edge;
    return {
      x: Math.sin(a) * dx,
      y: mix(y, sy + 0.017, roll * roll) + 0.006 * Math.sin(roll * pi),
      z: dz * edge + mix(level ? 0.017 : 0.014, 0.006, inner),
      shade: 0.92 + 0.045 * Math.cos(17 * t) - 0.042 * Math.cos(a * 6 + t) - 0.45 * inner,
    };
  };
  for (const i of [0, 1]) {
    m.patch(b, i ? c : shade(c, 0.87), knit, 48, i ? 25 : 18, (u, t) => sc(tau * u, t, i), true);
  }
  // One end loops around the neck. The other falls diagonally past the belt.
  const tail = (u: number, t: number, extra = 0) => {
    const loosen = smooth(5 * t);
    const cx = 0.071 - 0.063 * t + 0.026 * Math.sin(t * 3.81);
    const x = mix(0.061, cx, loosen) + (0.076 + 0.016 * loosen + 0.018 * t) * (u - 0.5);
    const y = sy + 0.05 - 0.405 * t - 0.016 * (u - 0.5);
    const z =
      Math.max(
        0.064 + 0.071 * smooth(t * 3.58) - (0.016 * x) / 0.14,
        j.front(x, y) + 0.029 + 0.007 * gauss(t, 0.19, 0.137),
      ) +
      0.005 * Math.sin(10 * u + 2.7 * t) +
      extra;
    return {
      x,
      y,
      z,
      weight: j.weight(y) * 0.41,
      shade: 0.91 + 0.088 * Math.sin(13.1 * u + t),
      flutter: 0.004 * t * t,
    };
  };
  m.patch(b, c, knit, 19, 28, tail, false, r.hem);
  for (const i of [0.838, 0.88, 0.938, 0.95]) {
    m.patch(
      b,
      i === 0.88 ? 0xe4b096 : 0xd0837a,
      cloth,
      19,
      2,
      (u, t) => tail(u, i + t * (i === 0.88 ? 0.023 : 0.009), 0.0017),
      false,
      r.hem,
    );
  }
  for (let i = 0; i < 21; i++) {
    m.patch(
      b,
      shade(c, 1 + 0.1 * Math.sin(i)),
      knit,
      2,
      5,
      (u, t) => {
        const q = tail((0.5 + i) / 21, 1);
        q.x += 0.0038 * (u - 0.5) + 0.004 * Math.cos(i * 3.4) * t;
        q.y -= 0.023 * t + 0.004 * t * Math.cos(i);
        q.z += 0.0025 * t * Math.cos(i * 2.7);
        return q;
      },
      false,
      r.hem,
    );
  }
}

function waist(m: Loom, j: Tailoring, p: Person) {
  const { b } = j;
  const gold = p.look === 0 ? 0xb7895b : 0xddbd8c;
  const c = shade(p.coat, 0.88);
  const y = 0.117;
  m.spindle(
    b,
    c,
    cloth,
    [
      [y - 0.029, 0.119, 0.101, 0.004],
      [y - 0.024, 0.132, 0.109, 0.004],
      [y + 0.019, 0.131, 0.109, 0.004],
      [y + 0.026, 0.122, 0.103, 0.004],
    ],
    { cols: 36, rows: 8, power: 0.88 },
  );
  for (const s of [-1, 1]) {
    m.strand(
      b,
      gold,
      metal,
      [
        [s * 0.042, y + 0.025, 0.113],
        [s * 0.044, y - 0.001, 0.115],
        [s * 0.042, y - 0.025, 0.113],
      ],
      0.0041,
    );
    m.strand(
      b,
      gold,
      metal,
      [
        [-0.042, y + 0.025 * s, 0.113],
        [0, y + 0.025 * s, 0.116],
        [0.042, y + 0.025 * s, 0.113],
      ],
      0.0036,
    );
  }
  m.strand(
    b,
    gold,
    metal,
    [
      [-0.011, y, 0.12],
      [0.049, y, 0.118],
    ],
    0.0038,
  );
}

function buttons(
  m: Loom,
  j: Tailoring,
  c: number,
  mat: number,
  x: number,
  start: number,
  n: number,
  gap: number,
  lift = 0.013,
) {
  for (let i = 0; i < n; i++) {
    const y = j.sy + start - i * gap;
    const z = j.front(x, y) + lift;
    m.ell(j.b, shade(c, 0.56), metal, [x, y, z - 0.004], [0.011, 0.011, 0.004], 12, 6);
    m.ell(j.b, c, mat, [x, y, z], [0.0094, 0.0094, 0.0048], 14, 8);
  }
}

function piping(
  m: Loom,
  j: Tailoring,
  color: number,
  path: [number, number][],
  depth = 0.01,
  rad = 0.0023,
) {
  const points = path.map(([x, y]) => [x, j.sy + y, j.front(x, j.sy + y) + depth] as XYZ);
  m.strand(j.b, color, cloth, points, rad, { steps: path.length * 4, sides: 6 });
}

function magnolia(m: Loom, j: Tailoring, p: Person) {
  collar(m, j, p.coat, 0.052, 0.089, p.accent);
  const vine: [number, number][] = [
    [0, 0.067],
    [0, 0.035],
    [0.024, 0.003],
    [0.075, -0.025],
    [0.113, -0.087],
    [0.126, -0.13],
    [0.119, -0.18],
    [0.094, -0.232],
    [0.076, -0.308],
    [0.079, -0.321],
  ];
  piping(m, j, shade(p.coat, 0.72), vine, 0.008, 0.0074);
  piping(m, j, p.accent, vine, 0.014, 0.0021);
  for (const [x, y] of [
    [0.007, 0.025],
    [0.079, -0.034],
    [0.117, -0.113],
    [0.114, -0.18],
  ]) {
    for (const s of [-1, 1]) {
      const w = 0.021 * s;
      piping(
        m,
        j,
        p.accent,
        [
          [x, y],
          [x + w, y + 0.005],
          [x + w * 1.42, y],
          [x + w, y - 0.005],
          [x, y],
        ],
        0.018,
        0.0026,
      );
    }
    m.ell(j.b, brass, metal, [x, j.sy + y, j.front(x, j.sy + y) + 0.023], [0.006, 0.006, 0.006]);
  }
  const stem = 0xaab38b;
  piping(
    m,
    j,
    stem,
    [
      [-0.033, -0.242],
      [-0.056, -0.191],
      [-0.064, -0.152],
      [-0.048, -0.114],
      [-0.044, -0.077],
    ],
    0.009,
    0.0013,
  );
  piping(
    m,
    j,
    stem,
    [
      [-0.059, -0.168],
      [-0.089, -0.125],
      [-0.1, -0.063],
    ],
    0.01,
    0.0015,
  );
  for (const [x, y, k] of [
    [-0.083, -0.108, 0.028],
    [-0.05, -0.076, 0.015],
    [-0.108, -0.082, 0.011],
    [-0.048, -0.165, 0.013],
  ]) {
    m.blossom(j.b, [x, j.sy + y, j.front(x, j.sy + y) + 0.014], k, 0xf9dfb6);
  }
}

function bow(m: Loom, j: Tailoring, p: Person) {
  const { b, sy } = j;
  const c = p.accent;
  collar(m, j, cream, 0.051, 0.076, cream);
  for (const s of [-1, 1]) {
    j.panel(
      cream,
      s,
      0.014,
      [
        [0.005, 0.061, 0.061, 0.053],
        [0.001, 0.004, 0.098, 0.018],
        [0.009, -0.026, 0.11, -0.018],
        [0.026, -0.052, 0.101, -0.048],
        [0.061, -0.069, 0.079, -0.062],
      ],
      0.006,
    );
    j.panel(
      c,
      s,
      0.033,
      [
        [0.003, -0.03, 0.036, -0.041],
        [0.007, -0.074, 0.049, -0.077],
        [0.034, -0.172, 0.052, -0.146],
      ],
      0.006,
    );
    m.ell(b, c, cloth, [0.042 * s, sy - 0.031, 0.147], [0.047, 0.026, 0.019], 19, 12, 0.14, 0.24 * s);
    m.ell(
      b,
      shade(c, 1.24),
      cloth,
      [0.051 * s, sy - 0.027, 0.158],
      [0.026, 0.011, 0.01],
      15,
      9,
      0.19,
      0.28 * s,
    );
    j.panel(
      shade(p.coat, 0.91),
      s,
      0.014,
      [
        [0.057, -0.233, 0.118, -0.221],
        [0.054, -0.293, 0.117, -0.278],
      ],
      0.006,
      boucle,
    );
    piping(
      m,
      j,
      cream,
      [
        [s * 0.056, -0.231],
        [s * 0.091, -0.227],
        [s * 0.115, -0.221],
      ],
      0.02,
      0.0043,
    );
    buttons(m, j, cream, enamel, s * 0.087, -0.243, 1, 0, 0.026);
  }
  m.ell(b, shade(c, 0.75), cloth, [0, sy - 0.038, 0.157], [0.022, 0.026, 0.019]);
  m.ell(b, cream, enamel, [0, sy - 0.038, 0.177], [0.01, 0.012, 0.005]);
  piping(
    m,
    j,
    cream,
    [
      [0, -0.029],
      [0, -0.09],
      [0, -0.119],
      [0, -0.16],
      [0, -0.22],
      [0, -0.26],
      [0, -0.311],
      [0, -0.36],
    ],
    0.009,
    0.0045,
  );
  buttons(m, j, cream, enamel, 0.003, -0.111, 4, 0.067, 0.019);
  m.loop(b, cream, cloth, [0, 0.071, 0.004], 0.13, 0.112, 0.0041);
}

function cape(m: Loom, r: Rig, p: Person, j: Tailoring) {
  collar(m, j, p.coat, 0.063, 0.079, cream);
  const rings: Ring[] = [
    [0, 0.061, 0.062, 0],
    [0.035, 0.113, 0.091, 0],
    [0.08, 0.183, 0.114, -0.005],
    [0.143, 0.222, 0.144, -0.004],
    [0.237, 0.244, 0.16, 0.001],
    [0.318, 0.264, 0.175, 0.003],
  ];
  for (const { arm, s } of r.limbs) {
    const panel = (u: number, t: number, extra = 0) => {
      const a = mix(0.13 + 0.42 * t, pi + 0.014, u);
      const wave = 0.008 * Math.sin(12 * a + 1.1 * t) * t;
      const y = 0.318 * t;
      return {
        x: s * Math.sin(a) * (profile(y, rings) + wave + extra),
        y: j.sy + 0.073 - y + 0.043 * t * u ** 6 + 0.02 * t * Math.cos(a * 3),
        z: Math.cos(a) * (profile(y, rings, 2) + wave + extra) + profile(y, rings, 3),
        shade: 0.91 + 0.13 * Math.sin(12 * a + 1.1 * t),
        weight: smooth((t - 0.26) * 1.6) * Math.sin(a) ** 2 * 0.79,
      };
    };
    m.patch(j.b, p.coat, cloth, 38, 22, panel, false, arm);
    for (const edge of [0.917, 0.978]) m.patch(j.b, p.accent, cloth, 38, 3, (u, v) => panel(u, edge + v * 0.014, 0.0018), false, arm);
    m.patch(j.b, p.accent, cloth, 3, 23, (u, v) => panel(u * 0.007, v, 0.0023), false, arm);
    m.ell(j.b, brass, metal, [0.064 * s, j.sy - 0.059, 0.144], [0.011, 0.013, 0.006]);
  }
  for (let i = 0; i < 2; i++) m.strand(
      j.b,
      brass,
      metal,
      [
        [-0.063, j.sy - 0.06, 0.148],
        [0, j.sy - 0.092 - i * 0.024, 0.16],
        [0.063, j.sy - 0.06, 0.148],
      ],
      0.0019,
    );
  buttons(m, j, p.accent, metal, 0.0, -0.16, 3, 0.057);
}

export function linTailor(m: Loom, r: Rig, p: Person, j: Tailoring) {
  skirt(m, r, p);
  if (p.look === 0) {
    lapels(m, j, p.coat);
    waist(m, j, p);
    for (const s of [-1, 1]) {
      buttons(m, j, 0x674431, enamel, 0.065 * s, -0.157, 2, 0.076);
      m.strand(
        r.hips,
        shade(p.coat, 0.81),
        cloth,
        [
          [0.084 * s, 0.064, 0.115],
          [0.11 * s, 0.016, 0.104],
          [0.14 * s, -0.03, 0.076],
        ],
        0.005,
      );
    }
    sash(m, r, p, j);
  } else if (p.look === 1) {
    magnolia(m, j, p);
    // A folded waistband covers the join as the skirt swings over the shoes.
    m.spindle(
      r.hips,
      shade(p.coat, 0.85),
      cloth,
      [
        [0.124, 0.124, 0.107],
        [0.13, 0.134, 0.116],
        [0.16, 0.132, 0.118],
        [0.168, 0.126, 0.112],
        [0.171, 0.112, 0.108],
      ],
      { cols: 52, rows: 13, power: 0.91 },
    );
    m.loop(r.hips, p.accent, cloth, [0, 0.134, 0], 0.135, 0.117, 0.0018, false, 52);
  } else if (p.look === 2) bow(m, j, p);
  else cape(m, r, p, j);
}

export function linBoots(m: Loom, p: Person, { foot, shin, s }: Rig["limbs"][number]) {
  const bottom = -p.ankle;
  const leather = [0x603c30, 0x553529, 0x482531, 0x322c38][p.look];
  const top = [0.098, 0.082, 0.154, 0.12][p.look];
  const sole = 0x251d1c;
  m.spindle(
    foot,
    sole,
    cloth,
    [
      [bottom, 0.0001, 0.0001, -0.023],
      [bottom + 0.0004, 0.032, 0.035, -0.023],
      [bottom + 0.004, 0.036, 0.041, -0.023],
      [bottom + 0.044, 0.039, 0.051, -0.019],
    ],
    { cols: 18, power: 0.56 },
  );
  m.spindle(
    foot,
    sole,
    cloth,
    [
      [bottom, 0.0001, 0.0001, 0.106],
      [bottom + 0.0004, 0.039, 0.071, 0.106],
      [bottom + 0.005, 0.046, 0.081, 0.106],
      [bottom + 0.027, 0.048, 0.084, 0.106],
    ],
    {
      cols: 20,
      power: 0.79,
      alter: (q) => {
        q.y += clamp((0.081 - q.z) * 12) * 0.021;
      },
    },
  );
  const shaft: Ring[] = [
    [bottom + 0.016, 0.0001, 0.0001, 0.063],
    [bottom + 0.0164, 0.045, 0.12, 0.063],
    [bottom + 0.032, 0.048, 0.122, 0.065],
    [bottom + 0.051, 0.047, 0.118, 0.064],
    [bottom + 0.061, 0.045, 0.097, 0.046],
    [bottom + 0.086, 0.044, 0.071, 0.018],
    [bottom + 0.112, 0.043, 0.057, 0.001],
    [0.05, 0.045, 0.053, -0.004],
    [top - 0.009, 0.05, 0.057, -0.005],
    [top, 0.048, 0.055, -0.005],
    [top + 0.001, 0.035, 0.045, -0.005],
  ];
  m.spindle(foot, leather, hide, shaft, {
    cols: 32,
    rows: 40,
    power: 0.894,
    alternate: shin,
    alter: (q, a, y) => {
      q.y += 0.02 * clamp((0.081 - q.z) * 12) * (1 - smooth((y - bottom - 0.032) / 0.059));
      q.u = q.x;
      q.v = q.z;
      q.weight = smooth((y + 0.015) / 0.053);
      q.shade = 0.94 + 0.09 * Math.cos(a) + 0.08 * Math.sin(y * 165) * gauss(y, 0.01, 0.026);
    },
  });
  // The buckle is parented to the calf, whose origin is the knee.
  const y = top - 0.021 - p.leg * 0.484;
  m.spindle(
    shin,
    shade(leather, 1.17),
    cloth,
    [
      [y - 0.007, 0.05, 0.057, -0.005],
      [y + 0.006, 0.051, 0.058, -0.005],
    ],
    { cols: 20, rows: 3 },
  );
  const hardware = p.look === 3 ? 0xd3d9e2 : brass;
  const clasp = (x: number, h: number, z: number): XYZ => [x * s, y + h, z];
  m.strand(shin, hardware, metal, [
    clasp(0.046, 0.01, 0.022), clasp(0.051, 0.01, -0.005),
    clasp(0.051, -0.01, -0.005), clasp(0.046, -0.01, 0.022),
    clasp(0.046, 0.01, 0.022),
  ], 0.0017, { steps: 21, sides: 5 });
  m.ell(shin, hardware, metal, clasp(0.038, 0, 0.033), [0.0037, 0.004, 0.004]);
  // A low ridge along the welt catches the platform's overhead light.
  m.spindle(foot, shade(leather, 0.81), cloth, [
    [bottom + 0.022, 0.047, 0.121, 0.065],
    [bottom + 0.026, 0.049, 0.124, 0.065],
    [bottom + 0.028, 0.048, 0.123, 0.065],
  ], { cols: 36,
rows: 4,
power: 0.889,
alter: (q) => {
    q.y += 0.02 * clamp((0.081 - q.z) * 12);
  } });
}

// A single cut from sleeve cap to cuff. The elbow is weighted on both
// sides of the crease, so a raised cup or a wave doesn't expose a joint.
export function linSleeve(m: Loom, p: Person, { arm, elbow, s }: Rig["limbs"][number]) {
  const { upperArm: a, lowerArm: b, coat, look } = p;
  const n = p.chen ? 1.145 : look === 1 ? 0.916 : look === 3 ? 0.94 : 1;
  const wrist = -a - b;
  const cap: Ring[] = [
    [wrist + 0.011, 0.038, 0.042],
    [wrist + 0.032, 0.043, 0.045],
    [wrist + 0.078, 0.042, 0.045, 0.001],
    [-a - 0.129, 0.044, 0.049, 0.001],
    [-a - 0.074, 0.046, 0.052, -0.004],
    [-a - 0.034, 0.045, 0.052, -0.004],
    [-a, 0.045, 0.055, -0.003],
    [-a + 0.038, 0.044, 0.052, -0.002],
    [-a + 0.081, 0.046, 0.055, -0.004],
    [-a + 0.125, 0.048, 0.059, -0.003],
    [-0.101, 0.051, 0.065, -0.002],
    [-0.059, 0.054, 0.072, -0.002],
    [-0.024, 0.053, 0.069, -0.005],
    [0.004, 0.047, 0.062, -0.008],
    [0.021, 0.038, 0.052, -0.011],
    [0.034, 0.022, 0.034, -0.011],
    [0.04, 0.0001, 0.0001, -0.011],
  ];
  const material = look === 2 ? boucle : cloth;
  m.spindle(arm, coat, material, cap, {
    cols: 24,
    rows: 60,
    capBias: 0.23,
    alternate: elbow,
    alter: (q, angle, y) => {
      const x = Math.sin(angle);
      const z = Math.cos(angle);
      const capTop = smooth((y + 0.068) / 0.101);
      const bend = y + a;
      const inner = gauss(bend, 0.008 + 0.012 * Math.sin(angle * 2), 0.069);
      const pleat =
        inner *
        (0.0027 * Math.sin(138 * bend + 2.9 * x) + 0.0018 * Math.sin(193 * bend - 2.16 * x)) *
        (1 + 0.41 * z);
      const fall =
        (1 - capTop) * (0.0018 * Math.sin(5 * angle + y * 8) + 0.0015 * Math.cos(8 * angle + 6 * y));
      const inset = gauss(x * s, 0.938, 0.043) * smooth((-y + 0.01) / 0.07);
      const ease = p.chen ? 0.156 * smooth((y - wrist - 0.047) / 0.194) : 0;
      q.x *= n + ease + 0.44 * (1 - n) * capTop;
      q.z *= n + ease;
      q.y -= 0.356 * q.x * s * capTop;
      if (p.chen) {
        // The broad knit has a dropped shoulder seam. Flatten the sleeve
        // head where it settles on the shoulder when her hands rest in her lap.
        const crown = smooth((y + 0.096) / 0.133);
        q.y -= 0.039 * crown;
        q.x -= s * 0.025 * crown;
        q.z *= 1 - 0.139 * crown;
      }
      q.x += x * (pleat + fall) - s * 0.011 * capTop;
      q.z += z * (pleat + fall);
      q.weight = smooth((0.076 - bend) / 0.152);
      q.shade =
        0.977 +
        0.048 * Math.sin(5 * angle + 0.12) +
        pleat * 20 +
        fall * 19 -
        0.124 * inset -
        0.21 * Math.max(0, -x * s) -
        0.126 * inner;
    },
  });
  const rim = look === 0 ? 0xc3a483 : look === 1 ? brass : look === 2 ? cream : 0x87a8cb;
  const width = 0.045 * n;
  const back = 0.048 * n;
  m.spindle(
    elbow,
    shade(coat, 0.949),
    material,
    [
      [-b, 0.025, 0.026],
      [-b + 0.003, width - 0.004, back - 0.005],
      [-b + 0.006, width, back],
      [-b + 0.042, width + 0.002, back + 0.002],
      [-b + 0.047, width, back],
      [-b + 0.05, width - 0.005, back - 0.005],
    ],
    { cols: 24, rows: 14 },
  );
  const braid = (h: number, size: number) => m.loop(elbow, rim, cloth, [0, -b + h, 0], width + 0.0015, back + 0.0015, size, false, 28);
  braid(0.01, look === 2 ? 0.0037 : 0.0015);
  if (look !== 0) braid(0.041, look === 3 ? 0.0023 : 0.0012);
  for (let i = 0; i < (look === 1 ? 1 : 3); i++) {
    const y = -b + 0.022 + i * 0.015;
    const edge = i < 2 ? width + 0.001 : width - 0.003;
    m.ell(
      elbow,
      look === 2 ? cream : look === 0 ? 0x875236 : brass,
      look === 2 ? enamel : metal,
      [s * edge * 0.93, y, 0.017],
      [0.004, 0.005, 0.005],
      9,
      6,
    );
  }
}
