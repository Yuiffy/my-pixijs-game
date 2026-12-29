import { visitor } from "./castDateStyle";
import { dressVisitor } from "./castDateWear";
import { linTailor } from "./linTailor";
import {
  clamp,
  gauss,
  mix,
  pi,
  profile,
  shade,
  smooth,
  type Person,
  type Rig,
  type XYZ,
} from "./castBody";
import {
  badge,
  boucle,
  cloth,
  embroidery,
  enamel,
  floral,
  knit,
  Loom,
  metal,
  porcelain,
  skin,
  stripe,
  talisman,
  type Ring,
} from "./castSurface";

export type Tailoring = ReturnType<typeof jacket>;

// Clothes are built over a common fitted bodice. Place stitching, buttons,
// collar, lapels and the ends of the scarf on that same curved surface.
function jacket(m: Loom, r: Rig, p: Person) {
  const {
    dead,
    watcher,
    wraith,
    date,
    elder,
    coat,
    torsoWidth: w,
    skin: tone,
    female,
  } = p;
  const b = r.chest;
  const base = p.hip + 0.089;
  const sy = p.shoulder - base;
  const ny = p.neck - base;
  const headBase = p.head - base;
  const lin = p.kind === "date";
  const fullness = elder ? 1.103 : watcher ? 0.942 : date ? 0.973 : 1;
  const formal = watcher || (!date && !female && p.i % 6 !== 0);
  const quilted = !dead && !date && elder && !formal;
  const shell = lin && p.look === 2 ? boucle : wraith
    ? embroidery
    : watcher
      ? stripe
      : female && elder
        ? floral
        : cloth;
  const button = watcher ? 0xbda473 : elder ? 0xba9364 : 0x5f5043;
  const neckW = (p.chen ? 0.053 : p.kind === "date" ? 0.039 : female ? 0.049 : 0.057) * (dead ? 1.02 : 1);
  const neckTop = headBase - 0.044;
  // Carry the neck well into the skull, even during the watcher's deep tilt.
  m.spindle(
    b,
    shade(tone, 0.944),
    lin ? porcelain : skin,
    [
      [sy - 0.069, neckW * 1.6, neckW * 1.13, 0],
      [sy + 0.021, neckW * 1.18, neckW, 0.002],
      [ny + 0.013, neckW, neckW, 0.009],
      [neckTop - 0.023, neckW * 1.092, 0.055, 0.009],
      [neckTop, neckW * 0.749, 0.042, 0.009],
    ],
    {
      cols: 19,
      rows: 12,
      alternate: r.head,
      alter: (q, a, y) => {
        const f = smooth((y - ny + 0.035) / (neckTop - ny + 0.019));
        const tendon =
          gauss(Math.abs(Math.sin(a)), 0.363 + 0.434 * f, 0.121) * 0.0031;
        q.weight = p.wedding ? 0 : f;
        q.x += Math.sin(a) * tendon;
        q.z += Math.cos(a) * tendon;
        q.shade = p.kind === "date" ? 1 - 0.35 * f : 0.82 + 0.13 * Math.cos(3 * a) + 19 * tendon - 0.253 * f;
      },
    },
  );
  if (!date) m.spindle(
      r.hips,
      p.trousers,
      cloth,
      [
        [-0.102, 0.401 * w, 0.06, -0.014],
        [-0.065, 0.802 * w, 0.107, -0.018],
        [-0.012, 0.867 * w, 0.116, -0.016],
        [0.086, 0.811 * w, 0.107, 0],
        [0.136, 0.62 * w, 0.094, 0],
      ],
      { cols: 16, rows: 8, power: 0.82 },
    );

  const d0 = 0.126 * fullness;
  const extent = lin ? -0.028 : date ? 0.16 : 0.156;
  const ribs = (watcher ? 0.134 : 0.127) * fullness;
  const thickness = female ? 0.121 : 0.132;
  // The pullover gathers just above Chen's lap. The shoulders and ribs
  // have their own widths so the waist can relax independently.
  const rings: Ring[] = p.chen ? [
    [0.008, 0.184, 0.142, 0.007],
    [0.019, 0.205, 0.154, 0.011],
    [0.056, 0.214, 0.161, 0.014],
    [0.094, 0.211, 0.166, 0.015],
    [0.164, 0.198, 0.157, 0.015],
    [sy - 0.13, 0.194, 0.157, 0.016],
    [sy - 0.084, 0.191, 0.146, 0.006],
    [sy - 0.034, 0.195, 0.129, -0.002],
    [sy + 0.007, 0.183, 0.113, -0.008],
    [sy + 0.037, 0.147, 0.089, -0.008],
    [sy + 0.059, 0.095, 0.073, -0.004],
    [sy + 0.065, 0.05, 0.056, -0.002],
  ] : [
    [-extent - 0.009, 0.704 * w, d0 * 0.874, 0],
    [-extent, 1.006 * w, d0 * 1.06, 0],
    [-extent + 0.018, 1.029 * w, d0 * 1.114, 0.001],
    ...(!lin ? [[-0.057, 1.015 * w, d0 * 1.093, 0] as Ring] : []),
    [0.078, 0.891 * w, d0, 0.004],
    [sy * 0.449, 0.895 * w, ribs, 0.003],
    [sy - 0.128, 0.986 * w, ribs * 1.06, 0.007],
    [sy - 0.047, 1.101 * w, thickness, -0.004],
    [sy + 0.005, 1.01 * w, 0.106, -0.013],
    [sy + 0.031, 0.803 * w, 0.088, -0.011],
    [sy + 0.057, 0.504 * w, 0.071, -0.009],
    [sy + 0.066, 0.287 * w, 0.056, -0.008],
  ];
  if (lin) {
    for (const row of rings) {
      const waist = gauss(row[0], 0.127, 0.101);
      row[1] *= 1 - 0.157 * waist;
      row[2] *= 0.924 - 0.181 * waist;
      if (row[0] < 0.074) {
        row[1] *= 0.81;
        row[2] *= 0.827;
      }
    }
  }
  const power = 0.91;
  const roll = (a: number, y: number) => {
    const t = clamp((y + extent) / (extent + sy + 0.06));
    const tension = Math.sin(9 * a - 4 * t) + 0.38 * Math.sin(20 * a + 2 * t);
    const seam =
      gauss(t, 0.39, 0.185) * 0.0059 * Math.sin(67 * y + 4 * Math.cos(a * 3));
    const puff = quilted ? 0.0043 * Math.sin(66 * y) : 0;
    const amplitude = (0.002 + 0.0019 * (1 - t)) * tension + seam + puff;
    const side = 0.244 + 0.756 * smooth((0.99 - Math.cos(a)) / 0.403);
    return amplitude * side;
  };
  const weight = (y: number) => smooth(0.806 - y * 4.107);
  const front = (x: number, y: number) => {
    const rx = profile(y, rings);
    const rz = profile(y, rings, 2);
    const z = profile(y, rings, 3);
    const a = Math.asin(Math.sign(x) * clamp(Math.abs(x) / rx) ** (1 / power));
    const c = Math.cos(a);
    return z + rz * c ** power + roll(a, y) * c;
  };
  const on = (x: number, y: number, lift = 0.004) => ({
    x,
    y,
    z: front(x, y) + lift,
    weight: weight(y),
  });
  m.spindle(b, coat, shell, rings, {
    cols: 36,
    rows: 36,
    capBias: 0.214,
    power,
    alternate: r.hem,
    alter: (q, a, y, t) => {
      const amp = roll(a, y);
      q.x += amp * Math.sin(a);
      q.z += amp * Math.cos(a);
      q.weight = weight(y);
      q.shade =
        0.933 +
        0.069 * Math.sin(9 * a) +
        0.077 * Math.sin(5 * t + 6 * a) +
        amp * 14;
      q.shade *=
        1 -
        0.34 * gauss(Math.abs(q.x), w * 0.905, 0.041) * gauss(y, 0.211, 0.187);
      if (q.z > 0 && date && !p.chen) q.shade *=
          1 -
          0.27 *
            gauss(Math.abs(q.x), 0.062, 0.059) *
            gauss(y, sy - 0.154, 0.229);
      if (q.z > 0 && !date) q.shade *= 1 - 0.22 * gauss(q.x, 0, 0.092) * gauss(y, sy, 0.065);
      if (t < 0.048) q.shade *= 0.752;
    },
  });

  if (watcher) {
    // A corner of an invitation has been tacked to the shoulder seam.
    // Follow the jacket profile and the same two joints as the wool.
    const scrap = (u: number, t: number) => {
      const x = -0.05 + (0.5 - u) * 0.106 + 0.024 * (1 - t);
      const y = sy - 0.267 + t * 0.223 + u * 0.008 +
        (1 - t) ** 11 * (0.007 * Math.sin(u * 19) + 0.029 * smooth((u - 0.61) / 0.39));
      const a = pi - Math.asin(Math.sign(x) * clamp(Math.abs(x) / profile(y, rings)) ** (1 / power));
      const c = Math.abs(Math.cos(a));
      const z = profile(y, rings, 3) - profile(y, rings, 2) * c ** power - roll(a, y) * c;
      return { x, y, z: z - 0.007 - 0.022 * (1 - t) ** 4, weight: weight(y) };
    };
    m.patch(b, 0xffdfa2, talisman, 6, 10, (u, t) => ({
      ...scrap(u, t), flutter: 0.008 * (1 - t), shade: 0.86 + 0.1 * Math.sin(u * 9 + t),
    }), false, r.hem);
    m.patch(b, 0x9e1a18, cloth, 6, 1, (u, v) => {
      const q = scrap(u, 0.912 + v * 0.023 - Math.sin(pi * u) * 0.025);
      q.z -= 0.002;
      return q;
    }, false, r.hem);
  }
  // Panels are drawn between pairs of measured points, then wrapped over the
  // profile row by row. The lower ends share the hip sway of the main coat.
  type Row = [number, number, number, number];
  const panel = (
    color: number,
    s: number,
    lift: number,
    rows: Row[],
    fold = 0.0017,
    material = cloth,
  ) => {
    m.patch(
      b,
      color,
      material,
      7,
      4 * (rows.length - 1),
      (u, t) => {
        const f = t * (rows.length - 1);
        const i = Math.min(rows.length - 2, Math.floor(f));
        const a = rows[i];
        const d = rows[i + 1];
        const at = (k: number) => mix(a[k], d[k], f - i);
        const x = s * mix(at(0), at(2), u);
        const y = sy + mix(at(1), at(3), u);
        const curvature = fold * Math.sin(pi * u);
        return {
          ...on(x, y, lift + curvature),
          shade: 0.82 + 0.198 * Math.sin(pi * u) + 0.073 * Math.sin(29 * y),
          v: 3 * t,
        };
      },
      false,
      r.hem,
    );
  };
  const seam = (a: XYZ, d: XYZ, size: number, col: number) => {
    m.patch(
      b,
      col,
      cloth,
      2,
      12,
      (u, t) => {
        const x = mix(a[0], d[0], t) + (u - 0.5) * size;
        const y = mix(a[1], d[1], t);
        const lift = mix(a[2], d[2], t) + Math.sin(u * pi) * size * 0.34;
        return { ...on(x, y, lift), shade: 0.63 + 0.387 * Math.sin(u * pi) };
      },
      false,
      r.hem,
    );
  };
  return {
    b,
    w,
    d0,
    sy,
    ny,
    shell,
    formal,
    button,
    panel,
    seam,
    front,
    on,
    weight,
  };
}

function dressShirt(m: Loom, p: Person, j: Tailoring) {
  const { watcher, coat, accent } = p;
  const { b, sy, ny, panel, front, seam } = j;
  const shirt = watcher ? 0xcfc5b3 : p.i === 4 ? 0xc7d3db : 0xdfd6c8;
  // Standing collar and folded collar tips over the neck of the shirt.
  m.spindle(
    b,
    shade(shirt, 0.933),
    cloth,
    [
      [sy + 0.008, 0.098, 0.079, 0.003],
      [sy + 0.035, 0.083, 0.073, 0.004],
      [sy + 0.067, 0.071, 0.064, 0.006],
      [sy + 0.078, 0.066, 0.061, 0.005],
      [sy + 0.081, 0.058, 0.057, 0.005],
    ],
    {
      cols: 19,
      rows: 7,
      alter: (q, a) => {
        q.y -= 0.03 * gauss(Math.cos(a), 1, 0.231);
      },
    },
  );
  panel(shade(shirt, 0.93), 1, 0.0038, [
    [-0.004, -0.279, 0.004, -0.279],
    [-0.072, -0.117, 0.072, -0.117],
    [-0.087, -0.036, 0.087, -0.036],
    [-0.067, 0.034, 0.067, 0.034],
    [-0.046, 0.058, 0.046, 0.058],
  ]);
  for (const s of [-1, 1]) {
    panel(
      shade(coat, 1.34),
      s,
      0.009,
      [
        [0.004, -0.317, 0.019, -0.297],
        [0.024, -0.201, 0.098, -0.148],
        [0.049, -0.101, 0.142, -0.071],
        [0.066, -0.06, 0.155, -0.041],
        [0.075, -0.019, 0.109, -0.034],
      ],
      0.0049,
    );
    panel(
      shade(coat, 1.17),
      s,
      0.011,
      [
        [0.061, -0.045, 0.126, -0.019],
        [0.064, 0.004, 0.147, -0.002],
        [0.059, 0.047, 0.104, 0.031],
        [0.041, 0.064, 0.064, 0.057],
      ],
      0.004,
    );
    panel(
      shade(shirt, 0.638),
      s,
      0.0118,
      [
        [0.051, -0.078, 0.062, -0.076],
        [0.015, -0.018, 0.081, -0.015],
        [0.007, 0.021, 0.064, 0.043],
        [0.035, 0.057, 0.044, 0.063],
      ],
      0.0031,
    );
    panel(
      shade(shirt, 1.045),
      s,
      0.0173,
      [
        [0.053, -0.073, 0.059, -0.071],
        [0.016, -0.017, 0.079, -0.012],
        [0.012, 0.022, 0.065, 0.043],
        [0.036, 0.057, 0.044, 0.063],
      ],
      0.0041,
    );
    seam(
      [0.006 * s, sy - 0.306, 0.011],
      [0.066 * s, sy - 0.045, 0.014],
      0.0028,
      shade(coat, 1.7),
    );
  }
  const tie = watcher ? 0x942128 : accent;
  // Slim tie and real truncated knot. The blade ends under the jacket.
  panel(
    tie,
    1,
    0.0087,
    [
      [-0.01, -0.28, 0.01, -0.28],
      [-0.018, -0.212, 0.018, -0.212],
      [-0.019, -0.128, 0.019, -0.128],
      [-0.012, -0.016, 0.012, -0.016],
    ],
    0.0052,
    knit,
  );
  const knotDepth = front(0, sy - 0.009);
  m.spindle(
    b,
    shade(tie, 1.125),
    cloth,
    [
      [sy - 0.034, 0.009, 0.007, knotDepth + 0.016],
      [sy - 0.026, 0.014, 0.013, knotDepth + 0.015],
      [sy + 0.002, 0.024, 0.015, knotDepth + 0.008],
      [sy + 0.012, 0.019, 0.012, knotDepth - 0.001],
      [sy + 0.015, 0.006, 0.003, knotDepth - 0.004],
    ],
    { power: 0.668, cols: 12, rows: 9 },
  );
  for (let i = 0; i < 2; i++) {
    const y = sy - 0.313 - 0.074 * i;
    m.ell(
      b,
      shade(coat, 1.414),
      enamel,
      [0.011, y, front(0, y) + 0.005],
      [0.009, 0.009, 0.003],
      8,
      5,
    );
  }
  if (p.kind === "relative") {
    // A folded silk square and a small enamel tie bar catch the warm light.
    for (let i = 0; i < 3; i++) {
      const x = 0.095 + i * 0.015;
      const h = -0.137 + i * 0.004;
      panel(
        i === 1 ? 0xb6a78b : 0xd9c9ae,
        1,
        0.006,
        [
          [x - 0.015, h - 0.008, x + 0.021, h - 0.008],
          [x + 0.004, h + 0.013, x + 0.011, h + 0.009],
        ],
        0.0031,
      );
    }
    panel(
      shade(coat, 1.136),
      1,
      0.011,
      [
        [0.073, -0.167, 0.156, -0.143],
        [0.073, -0.149, 0.156, -0.124],
      ],
      0.003,
    );
    const y = sy - 0.164;
    m.strand(
      b,
      p.i % 3 === 1 ? 0xaeb3b5 : 0xc19d5d,
      metal,
      [
        [-0.021, y, front(-0.021, y) + 0.018],
        [0.007, y + 0.0007, front(0.007, y) + 0.018],
        [0.024, y + 0.0011, front(0.024, y) + 0.016],
      ],
      0.0031,
      { sides: 5, steps: 6, flat: 0.747 },
    );
  }
  if (!watcher) return;
  const badgePoint = (u: number, t: number, lift = 0): XYZ => {
    const x = -0.179 + u * 0.125;
    const y = sy - 0.224 + t * 0.083 - u * 0.016;
    return [x, y, 0.119 + 0.062 * u + 0.009 * t + lift];
  };
  m.patch(b, 0x6c5942, metal, 4, 2, (u, t) => {
    const [x, y, z] = badgePoint(1.07 * u - 0.035, t * 1.102 - 0.051, -0.002);
    return { x, y, z };
  });
  m.patch(b, 0xffffff, badge, 5, 3, (u, t) => {
    const [x, y, z] = badgePoint(u, t, 0.001);
    return { x, y, z };
  });
  for (let i = 0; i < 2; i++) m.strand(
      b,
      0x9e6356,
      cloth,
      [
        badgePoint(0.03 + 0.9 * i, 1.087, -0.012),
        badgePoint(0.04 + 0.9 * i, 1.146),
        badgePoint(0.066 + 0.9 * i, 0.949, 0.004),
      ],
      0.0021,
      { sides: 5 },
    );
  // The same red sewing thread that holds the name card goes into the neck.
  m.strand(
    b,
    0xbb1f21,
    cloth,
    [
      [0.017, sy - 0.39, front(0.017, sy - 0.39) + 0.009],
      [0.103, sy - 0.261, 0.155],
      [0.171, sy - 0.17, 0.118],
      [0.182, sy - 0.071, 0.107],
      [0.12, sy + 0.023, 0.1],
      [0.057, ny + 0.026, 0.04],
    ],
    0.0038,
    { sides: 5, steps: 22 },
  );
}

function fasteners(m: Loom, r: Rig, p: Person, j: Tailoring) {
  const { elder, watcher, wraith, coat, accent, female, date } = p;
  const { b, sy, panel, seam, button, front, on, w } = j;
  m.spindle(
    b,
    shade(coat, 1.089),
    wraith ? embroidery : knit,
    [
      [sy - 0.016, 0.11, 0.096, 0.001],
      [sy + 0.035, 0.091, 0.081, 0.002],
      [sy + 0.063, 0.078, 0.072, 0.001],
      [sy + 0.081, 0.062, 0.06, 0.003],
      [sy + 0.084, 0.052, 0.051, 0.004],
    ],
    { cols: 24, rows: 9 },
  );
  const x0 = date ? 0.036 : 0.005;
  seam(
    [x0 - 0.009, -0.133, 0.004],
    [x0 - 0.009, sy - 0.075, 0.004],
    0.0043,
    shade(coat, 1.281),
  );
  for (let k = 0; k < (date ? 4 : 5); k++) {
    const y = mix(
      date ? -0.097 : 0.032,
      sy - (date ? 0.18 : 0.076),
      k / (date ? 3 : 4),
    );
    const z = front(x0, y);
    const size = date ? 0.0109 : 0.008;
    m.patch(
      b,
      button,
      metal,
      9,
      5,
      (u, t) => {
        const a = pi * 2 * u;
        const h = pi * (t - 0.5);
        const x = x0 + size * Math.sin(a) * Math.cos(h);
        const dy = size * Math.cos(a) * Math.cos(h);
        return {
          ...on(x, y + dy, 0.005 + 0.004 * Math.sin(h)),
          shade: 0.77 + 0.214 * Math.cos(h),
        };
      },
      true,
      r.hem,
    );
    if (elder) {
      m.strand(
        b,
        shade(accent, 0.816),
        cloth,
        [
          [-0.037, y + 0.006, z - 0.003],
          [-0.026, y - 0.004, z + 0.003],
          [0.004, y, z + 0.006],
          [0.031, y + 0.004, z + 0.002],
          [0.04, y - 0.003, z - 0.004],
        ],
        0.0024,
        { sides: 5, steps: 13 },
      );
    }
  }
  if (date) {
    for (const s of [-1, 1]) panel(
        shade(coat, 0.938),
        s,
        0.0065,
        [
          [0.049, -0.221, 0.056, -0.218],
          [0.056, -0.117, 0.147, -0.043],
          [0.067, -0.035, 0.133, -0.022],
          [0.054, 0.044, 0.101, 0.029],
        ],
        0.0036,
      );
  }
  if (female && elder) {
    for (let i = 0; i < 27; i++) {
      const f = (2 * i) / 26 - 1;
      const x = 0.106 * Math.sin(f * 1.34);
      const y = sy - 0.128 + 0.149 * f * f;
      m.ell(
        b,
        0xf4dfae,
        enamel,
        [x, y, front(x, y) + 0.01],
        [0.0054, 0.0054, 0.0052],
        7,
        4,
      );
    }
    m.blossom(
      b,
      [-0.114, sy - 0.099, front(-0.114, sy - 0.099) + 0.009],
      0.019,
      0xba873e,
    );
  }
  if (!watcher && !wraith) {
    for (const s of [-1, 1]) {
      const x = w * s * 0.69;
      seam(
        [x * 0.973, -0.086, 0.005],
        [x * 0.847, 0.042, 0.004],
        0.0065,
        shade(coat, 0.713),
      );
      seam(
        [x * 0.973 + s * 0.006, -0.086, 0.005],
        [x * 0.847 + s * 0.006, 0.042, 0.004],
        0.0056,
        shade(coat, 1.073),
      );
    }
  }
}

function scarf(m: Loom, r: Rig, p: Person, j: Tailoring) {
  const { wraith, accent } = p;
  const { b, sy, front, weight } = j;
  // A loose overlapping cowl. The two ends emerge from under its lower fold.
  for (let i = 0; i < 3; i++) {
    const y = sy - 0.019 + i * 0.024;
    m.spindle(
      b,
      shade(accent, 0.934 + 0.046 * i),
      wraith ? embroidery : knit,
      [
        [y - 0.048, 0.116, 0.109, 0.015],
        [y - 0.034, 0.134, 0.138, 0.024],
        [y - 0.012, 0.137, 0.145, 0.023],
        [y + 0.021, 0.123, 0.127, 0.019],
        [y + 0.034, 0.091, 0.081, 0.009],
      ],
      {
        cols: 29,
        rows: 8,
        alter: (q, a, t) => {
          q.y +=
            0.007 * Math.sin(3 * a + i * 1.3) +
            Math.sin(a) * (0.032 - i * 0.023);
          q.x *= 1 - i * 0.084;
          q.z *= 1 - i * 0.063;
          q.shade =
            0.77 + 0.27 * Math.sin(2.7 * t) + 0.07 * Math.cos(a * 4 + i);
        },
      },
    );
  }
  for (const s of [-1, 1]) {
    const len = s > 0 ? 0.321 : 0.444;
    const ragged = wraith ? 0.073 : 0.01;
    const color = shade(accent, s > 0 ? 0.833 : 1);
    const tail = (u: number, t: number) => {
      const q = Math.sin(t * 2.867);
      const x = s * (0.044 + 0.024 * q) + (u - 0.5) * (0.074 + 0.019 * t);
      const y = sy - 0.019 - len * t + ragged * Math.sin(7 * u) * t;
      const creases = 0.0034 * Math.sin(13.32 * u + t);
      const z =
        Math.max(front(x, y) + 0.026, 0.151 + 0.024 * q) +
        creases +
        0.013 * t * t;
      return {
        x,
        y,
        z,
        weight: weight(y),
        shade: 0.86 + 0.152 * Math.sin(9.83 * u + t),
        flutter: (wraith ? 0.036 : 0.015) * t * t,
      };
    };
    m.patch(b, color, knit, 10, 18, tail, false, r.hem);
    for (let k = 0; k < 13; k++) {
      const u = (0.5 + k) / 13;
      m.patch(
        b,
        shade(color, 1.07),
        knit,
        2,
        3,
        (a, t) => {
          const q = tail(u, 1);
          q.x += 0.0037 * (a - 0.5) + 0.005 * t * s;
          q.y -= (0.028 + 0.006 * Math.cos(u * 38)) * t - 0.002;
          q.z -= 0.0034 * t;
          return q;
        },
        false,
        r.hem,
      );
    }
  }
}

export function torso(m: Loom, r: Rig, p: Person) {
  const j = jacket(m, r, p);
  if (visitor(p)) { dressVisitor(m, r, p, j); return; }
  if (p.kind === "date") { linTailor(m, r, p, j); return; }
  if (j.formal) dressShirt(m, p, j);
  else fasteners(m, r, p, j);
  if (p.wedding) {
    const { b, front, sy } = j;
    const x = 0.113;
    const y = sy - 0.106;
    const z = front(x, y) + 0.018;
    m.blossom(b, [x, y, z], 0.032, 0x9c1e22);
    m.blossom(b, [x + 0.011, y - 0.009, z + 0.011], 0.021, 0x6d101b);
    for (const s of [-1, 1]) {
      m.patch(b, 0x981317, cloth, 4, 8, (u, t) => {
        const xx = x + s * 0.017 * t + 0.017 * (u - 0.5);
        const yy = y - 0.09 * t + 0.008 * Math.abs(2 * u - 1) * t ** 3;
        return {
          x: xx,
          y: yy,
          z: front(xx, yy) + 0.015 + 0.003 * Math.sin(t * 5 + u),
          shade: 0.72 + 0.29 * Math.sin(pi * u),
        };
      });
    }
  }
  if (p.wraith) scarf(m, r, p, j);
}
