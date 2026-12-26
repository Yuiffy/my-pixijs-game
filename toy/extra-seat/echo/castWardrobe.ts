import { visitor } from "./castDateStyle";
import { summerSleeve } from "./castDateWear";
import { linBoots, linSleeve } from "./linTailor";
import { torso } from "./castCoat";
import {
  blend,
  gauss,
  mix,
  pi,
  shade,
  smooth,
  tau,
  type Person,
  type Rig,
  type XYZ,
} from "./castBody";
import {
  cloth,
  embroidery,
  enamel,
  floral,
  knit,
  Loom,
  metal,
  skin,
  signal,
  stripe,
  talisman,
} from "./castSurface";

type Limb = Rig["limbs"][number];
function legs(m: Loom, r: Rig, p: Person, limb: Limb) {
  const { thigh, shin, foot, s } = limb;
  const { trousers, leg, ankle, dead, date, watcher } = p;
  const upper = leg * 0.516;
  const lower = leg * 0.484;
  const w = (dead ? 0.081 : p.female ? 0.082 : 0.094) * (p.chen ? 0.936 : date ? 0.721 : 1);
  m.spindle(
    thigh,
    trousers,
    watcher ? stripe : cloth,
    [
      [-upper - 0.038, w * 0.69, 0.063, 0],
      [-upper + 0.017, w * 0.791, 0.078, 0.001],
      [-upper * 0.71, w * 0.828, 0.091, 0],
      [date ? -upper * 0.59 : -upper * 0.31, w * 0.947, 0.096, -0.006],
      [date ? -upper * 0.491 : -0.026, w, 0.104, -0.015],
      [date ? -upper * 0.45 : 0.043, w * 0.982, 0.105, -0.012],
      [date ? -upper * 0.43 : 0.083, w * 0.5, 0.076, -0.008],
    ],
    {
      cols: 13,
      rows: 14,
      alternate: shin,
      alter: (q, a, y) => {
        if (date) q.z *= p.chen ? 0.89 : 0.762;
        q.weight = smooth((-y - upper + 0.12) / 0.175) * 0.77;
        q.shade =
          1 -
          0.13 * gauss(y, -upper + 0.06, 0.042) +
          0.105 * Math.sin(a * 5 + 73 * y);
      },
    },
  );
  m.spindle(
    shin,
    trousers,
    watcher ? stripe : cloth,
    [
      [
        -lower + (date ? 0.06 : 0.004),
        date ? w * 0.452 : w * 0.691,
        date ? 0.042 : 0.059,
        0.002,
      ],
      [
        -lower + (date ? 0.129 : 0.067),
        date ? w * 0.582 : w * 0.615,
        date ? 0.054 : 0.062,
        -0.008,
      ],
      [-lower * 0.52, w * 0.794, date ? 0.068 : 0.079, -0.017],
      [-lower * 0.25, w * 0.846, 0.086, -0.008],
      [-0.037, w * 0.784, 0.074, 0.002],
      [0.018, w * 0.727, 0.089, 0.003],
      [0.052, w * 0.529, 0.068, 0.002],
    ],
    {
      cols: 13,
      rows: 14,
      alter: (q, a, y, t) => {
        const f = Math.sin(78 * y + 2 * Math.cos(a * 2));
        if (date) {
          q.z *= p.chen ? 0.852 : 0.71;
          q.x *= 0.963;
          q.shade = 0.91 + 0.05 * f;
          return;
        }
        q.x += 0.00256 * f * Math.sin(a);
        q.z += 0.00256 * f * Math.cos(a);
        q.shade = 0.86 + 0.14 * f + 0.13 * t;
      },
    },
  );
  if (p.kind === "date") {
    linBoots(m, p, limb);
    return;
  }
  const upperColor = watcher ? 0x1b1414 : date ? 0x49312b : 0x302622;
  const size = dead ? 1.16 : p.female ? 0.939 : 1;
  const sole = 0x171719;
  const bottom = -ankle;
  m.spindle(
    foot,
    upperColor,
    enamel,
    [
      [bottom + 0.012, 0.055 * size, 0.142 * size, 0.062 * size],
      [bottom + 0.027, 0.059 * size, 0.148 * size, 0.062 * size],
      [bottom + 0.053, 0.057 * size, 0.145 * size, 0.061 * size],
      [bottom + 0.078, 0.054 * size, 0.111 * size, 0.034 * size],
      [bottom + 0.108, 0.061 * size, 0.074 * size, -0.006],
      [
        date ? 0.149 : 0.042,
        (date ? 0.072 : 0.065) * size,
        date ? 0.081 : 0.069,
        date ? -0.01 : 0,
      ],
      [
        date ? 0.153 : 0.044,
        (date ? 0.062 : 0.058) * size,
        date ? 0.073 : 0.064,
        date ? -0.01 : 0,
      ],
      [
        date ? 0.154 : 0.0444,
        (date ? 0.041 : 0.045) * size,
        date ? 0.049 : 0.051,
        date ? -0.006 : 0,
      ],
    ],
    {
      cols: 15,
      rows: 12,
      power: 0.773,
      alternate: shin,
      alter: (q, a, y) => {
        q.weight = date
          ? smooth((y - 0.012) / 0.063)
          : 0.91 * smooth((y + 0.015) / 0.062);
        q.x -= s * 0.006 * gauss(q.z, 0.084, 0.062);
        q.shade = 0.84 + 0.16 * Math.cos(a);
      },
    },
  );
  m.spindle(
    foot,
    sole,
    cloth,
    [
      [bottom, 0.052 * size, 0.138 * size, 0.062 * size],
      [bottom + 0.006, 0.061 * size, 0.149 * size, 0.062 * size],
      [bottom + 0.026, 0.059 * size, 0.15 * size, 0.062 * size],
    ],
    { cols: 15, rows: 4, power: 0.766 },
  );
  if (!date) {
    for (let i = 0; i < 3; i++) m.strand(
        foot,
        0x786653,
        cloth,
        [
          [-0.03, bottom + 0.08 + i * 0.009, 0.123 - 0.017 * i],
          [0, bottom + 0.081 + i * 0.011, 0.121 - 0.017 * i],
          [0.029, bottom + 0.08 + i * 0.01, 0.123 - 0.017 * i],
        ],
        0.0021,
        { sides: 4 },
      );
  }
}

function sleeves(m: Loom, p: Person, limb: Limb) {
  const { s, arm, elbow } = limb;
  const { coat, dead, wraith, watcher, upperArm: a, lowerArm: f } = p;
  if (p.kind === "date" && p.i === 5) { summerSleeve(m, p, limb); return; }
  if (p.kind === "date") { linSleeve(m, p, limb); return; }
  const material = wraith
    ? embroidery
    : watcher
      ? stripe
      : p.female && p.elder
        ? floral
        : cloth;
  const size = dead ? 0.081 : p.female ? 0.071 : 0.079;
  m.spindle(
    arm,
    coat,
    material,
    [
      [-a - 0.036, 0.67 * size, 0.058, 0.008],
      [-a + 0.006, 0.772 * size, 0.071, 0.005],
      [-a * 0.741, size * 0.833, 0.074, -0.009],
      [-a * 0.38, size * 0.947, 0.084, -0.003],
      [-0.063, size * 0.99, 0.086, -0.003],
      [-0.027, size * 0.944, 0.084, -0.006],
      [-0.004, size * 0.877, 0.079, -0.008],
      [0.014, size * 0.724, 0.071, -0.011],
      [0.024, size * 0.551, 0.053, -0.012],
      [0.031, size * 0.368, 0.031, -0.012],
      [0.036, 0.0001, 0.0001, -0.013],
    ],
    {
      cols: 16,
      rows: 19,
      capBias: 0.574,
      alternate: elbow,
      alter: (q, ang, y, t) => {
        q.weight = smooth((-y - a + 0.09) / 0.112) * 0.664;
        const side = smooth((y + 0.069) / 0.098);
        q.y -= (watcher ? 0.215 : 0.337) * q.x * s * side;
        q.x -= s * 0.008 * side;
        const crease = gauss(y, -a + 0.082 + 0.009 * Math.sin(3 * ang), 0.043);
        const fold =
          0.0037 * Math.cos(87 * y + Math.sin(ang * 3)) * (1 - t) +
          0.0033 * crease * Math.sin(123 * y + Math.sin(4 * ang));
        q.x += Math.sin(ang) * fold;
        q.z += Math.cos(ang) * fold;
        q.shade =
          0.882 +
          0.105 * Math.sin(ang * 6 + 0.81) +
          fold * 17 -
          0.31 * Math.max(0, -s * Math.sin(ang)) -
          0.159 * crease;
      },
    },
  );
  m.spindle(
    elbow,
    coat,
    material,
    [
      [-f + 0.014, size * 0.703, 0.052, 0],
      [-f + 0.021, size * 0.766, 0.058, 0],
      [-f + 0.049, size * 0.78, 0.061, 0.001],
      [-f * 0.648, size * 0.811, 0.067, 0.006],
      [-f * 0.39, size * 0.83, 0.069, -0.003],
      [-0.058, size * 0.84, 0.076, -0.006],
      [0.019, size * 0.773, 0.07, -0.001],
      [0.047, 0.033, 0.04, 0],
    ],
    {
      cols: 14,
      rows: 15,
      alter: (q, ang, y, t) => {
        const fold = 0.0037 * Math.sin(y * 75 + Math.cos(ang * 3) * 1.633);
        const flare = wraith ? 0.049 * (1 - t) ** 2 : 0;
        q.x += Math.sin(ang) * (fold + flare);
        q.z += Math.cos(ang) * (fold + flare);
        q.shade =
          0.91 +
          fold * 19 +
          0.115 * Math.sin(ang * 3) -
          0.17 * Math.max(0, -s * Math.sin(ang));
        if (wraith) q.y += Math.sin(ang * 7) * 0.023 * (1 - t) ** 5;
      },
    },
  );
  m.spindle(
    elbow,
    watcher ? 0xc3bcae : shade(coat, 0.818),
    knit,
    [
      [-f - 0.001, 0.013, 0.017, 0],
      [-f + 0.002, 0.045, 0.042, 0],
      [-f + 0.018, 0.049, 0.05, 0],
      [-f + 0.036, 0.053, 0.055, 0],
      [-f + 0.066, 0.054, 0.05, 0],
    ],
    { cols: 13, rows: 5 },
  );
  if (!wraith) {
    for (let i = 0; i < 3; i++) {
      m.ell(
        elbow,
        watcher ? 0x966b4e : shade(coat, 0.596),
        metal,
        [s * size * 0.794, -f + 0.064 + i * 0.019, 0.016],
        [0.005, 0.006, 0.007],
        6,
        4,
      );
    }
    m.loop(
      elbow,
      shade(coat, 1.16),
      cloth,
      [0, -f + 0.041, 0],
      size * 0.79,
      0.063,
      0.00141,
      false,
      13,
    );
  } else {
    for (let i = 0; i < 8; i++) {
      const ang = (tau * i) / 8;
      const dx = 0.092 * Math.sin(ang);
      const dz = 0.092 * Math.cos(ang);
      const len = 0.056 + p.rand() * 0.2;
      m.strand(
        elbow,
        i % 3 ? coat : 0x8a2523,
        cloth,
        [
          [dx, -f + 0.044, dz, 0.011],
          [dx * 1.38, -f - len * 0.24, dz * 1.26, 0.008],
          [dx * 1.41, -f - len, dz * 1.41, 0.00067],
        ],
        0.01,
        { sides: 4, flat: 0.23, wind: 0.073 },
      );
    }
  }
}

function fingers(m: Loom, p: Person, limb: Limb) {
  const { s, hand } = limb;
  const { skin: c, palm: h, dead, wraith, watcher, i } = p;
  const grip =
    (p.kind === "relative" && s < 0) ||
    (watcher && s > 0) ||
    (p.kind === "date" && s > 0 && !visitor(p)) ||
    (p.commuter && s < 0);
  const offer = p.date && s < 0;
  const drinking = p.kind === "relative" && s < 0;
  const len = dead ? 1.54 : 1;
  const edge = dead ? 0x573b41 : shade(c, 0.842);
  m.spindle(
    hand,
    c,
    skin,
    [
      [-h - 0.004, 0.014, 0.034, -0.001],
      [-h + 0.009, 0.019, 0.041, 0],
      [-h * 0.5, 0.023, 0.042, 0.005],
      [-0.011, 0.021, 0.031, 0.003],
      [0.035, 0.026, 0.034, 0],
      [0.067, 0.031, 0.037, 0],
    ],
    {
      cols: 13,
      rows: 12,
      alternate: limb.elbow,
      alter: (q, a, y, t) => {
        q.weight = smooth((y + 0.017) / 0.056);
        q.x += s * 0.009 * Math.sin(t * pi);
        q.shade = 0.89 + 0.094 * Math.sin(4 * a - 0.093 * t);
      },
    },
  );
  for (let j = 0; j < 4; j++) {
    const baseZ = 0.029 - j * 0.0196;
    const z = baseZ * (dead ? 2.235 : grip ? 1.12 : 1.351);
    const nine = 0.0091 * (dead ? 0.837 : 1);
    const curl = grip
      ? 0.061
      : dead
        ? 0.019 + 0.012 * Math.sin((i + 1) * j)
        : 0.031 - 0.004 * j;
    const tip = -h - len * [0.071, 0.077, 0.068, 0.057][j] * (grip ? 0.764 : 1);
    const start: number = -h + 0.017;
    const p1: XYZ = [s * 0.003, start, baseZ];
    const p2: XYZ = [s * 0.005, mix(start, tip, 0.47), mix(baseZ, z, 0.43)];
    const p3: XYZ = [
      -s * curl * 0.46,
      mix(start, tip, 0.793),
      mix(baseZ, z, 0.831),
    ];
    const p4: XYZ = [-s * curl, grip ? tip + 0.009 : tip, z];
    if (drinking) {
      const center = limb.prop.rest;
      const radius = (i % 3 === 1 ? 0.0448 : 0.0424) - j * 0.00214;
      const angle = [1.872, 1.939, 1.806, 1.608][j];
      const around = (q: XYZ, a: number) => {
        q[0] = center.x - radius * Math.cos(a);
        q[1] = center.y - radius * Math.sin(a);
      };
      around(p2, 0.416);
      around(p3, angle * 0.623);
      around(p4, angle);
    }
    m.strand(
      hand,
      c,
      skin,
      [
        [...p1, 0.0113],
        [...p2, nine],
        [...p3, nine * 0.934],
        [...p4, nine * 0.707],
      ],
      nine,
      {
        steps: 8,
        sides: 6,
        alternate: offer ? limb.prop : undefined,
        alter: (q, a, t) => {
          if (offer) q.weight = smooth((t - 0.081) / 0.872);
          q.color = blend(
            c,
            edge,
            0.27 * t + 0.39 * gauss(t, 0.61, 0.09) + 0.13 * Math.cos(a),
          );
          q.shade = 0.88 + 0.12 * Math.cos(22 * t);
        },
      },
    );
    const tipJoint = offer ? limb.prop : hand;
    const at: XYZ = offer
      ? [p4[0] - tipJoint.rest.x, p4[1] - tipJoint.rest.y, p4[2]]
      : p4;
    m.ell(tipJoint, edge, skin, at, [0.0065, 0.0073, 0.0063], 6, 4);
    if (dead && !grip) {
      const rootX = offer ? tipJoint.rest.x : 0;
      const rootY = offer ? tipJoint.rest.y : 0;
      m.strand(
        tipJoint,
        0x231720,
        enamel,
        [
          [p3[0] + s * 0.006 - rootX, p3[1] - 0.008 - rootY, p3[2], 0.0061],
          [at[0] + s * 0.005, at[1], at[2], 0.0057],
          [
            at[0] - s * 0.017,
            at[1] - (wraith ? 0.062 : 0.036),
            at[2] + 0.012,
            0.0001,
          ],
        ],
        0.005,
        { sides: 5, flat: 0.47 },
      );
    } else if (!grip) m.ell(
        tipJoint,
        shade(c, 1.08),
        enamel,
        [at[0] + s * 0.008, at[1] + 0.005, at[2]],
        [0.0029, 0.0061, 0.004],
        6,
        4,
      );
  }
  m.strand(
    hand,
    c,
    skin,
    drinking
      ? [
          [0.002, -0.343 * h, 0.026, 0.017],
          [0.023, -0.382 * h, 0.034, 0.013],
          [0.049, -0.437 * h, 0.028, 0.011],
          [0.067, -0.516 * h, 0.018, 0.008],
        ]
      : [
          [0, -h * 0.34, 0.027, 0.017],
          [-s * 0.013, -h * 0.48, 0.045, 0.013],
          [-s * 0.028, -h * 0.726, 0.055, 0.011],
          [
            -s * (grip ? 0.054 : offer ? 0.048 : 0.032),
            -h * 0.966,
            0.039,
            0.008,
          ],
        ],
    0.014,
    { sides: 7, steps: 7 },
  );
  if (p.date && !wraith && !visitor(p)) {
    m.loop(hand, 0xbd9852, metal, [0, 0.001, 0], 0.036, 0.038, 0.002);
    m.ell(
      hand,
      0xdfcfb5,
      enamel,
      [s * 0.036, -0.005, 0.007],
      [0.005, 0.009, 0.007],
      7,
      5,
    );
  }
}

function keyChain(m: Loom, limb: Limb) {
  const { prop } = limb;
  const brass = 0xc39155;
  m.loop(prop, 0xa99573, metal, [0, -0.069, 0], 0.059, 0.064, 0.0054, true, 29);
  for (let i = 0; i < 6; i++) {
    const phi = (i - 2.5) * 0.404;
    const x = Math.sin(phi) * 0.052;
    const y = -0.064 - 0.064 * Math.cos(phi);
    const z = 0.01 * (i % 2);
    const len = 0.091 + 0.021 * Math.sin(i * 8.17);
    const end = x + 0.037 * Math.sin(phi);
    const c = i % 3 === 1 ? 0x9e9b92 : brass;
    m.loop(prop, c, metal, [x, y - 0.012, z], 0.016, 0.019, 0.0043, true, 14);
    m.strand(
      prop,
      c,
      metal,
      [
        [x, y - 0.023, z],
        [end, y - len, z],
      ],
      0.0054,
      { sides: 6, steps: 2 },
    );
    for (let j = 0; j < 3; j++) {
      const f = j * 0.103;
      const xx = mix(end, x, f);
      const yy = mix(y - len, y - 0.023, f);
      m.strand(
        prop,
        c,
        metal,
        [
          [xx, yy, z],
          [xx + 0.008 + 0.005 * Math.sin(j * i + 3), yy + 0.005 * phi, z],
        ],
        0.0037,
        { sides: 5, steps: 2 },
      );
    }
  }
  m.strip(prop, 0x7e211f, cloth, [
    [
      [0.078, -0.23, 0.013],
      [0.109, -0.214, 0.013],
    ],
    [
      [0.027, -0.116, 0.014],
      [0.052, -0.091, 0.014],
    ],
  ]);
}
function cup(m: Loom, p: Person, { prop }: Limb) {
  const ceramic = p.i % 3 === 1;
  const size = ceramic ? 0.036 : 0.032;
  const glaze = ceramic ? 0xe1dcd1 : p.i % 3 === 2 ? 0x782c25 : 0x947455;
  m.spindle(
    prop,
    glaze,
    enamel,
    [
      [-0.057, 0.002, 0.002],
      [-0.056, 0.022, 0.022],
      [-0.052, 0.022, 0.022],
      [-0.045, 0.027, 0.027],
      [-0.021, 0.028, 0.028],
      [0.017, size, 0.033],
      [0.042, size * 1.08, 0.036],
    ],
    {
      cols: 18,
      rows: 11,
      capBias: -0.375,
      alter: (q, a, y) => {
        q.shade = 1 + 0.046 * Math.sin(9 * a) + 0.122 * gauss(y, -0.033, 0.019);
      },
    },
  );
  m.loop(
    prop,
    ceramic ? 0x274b75 : 0xb6844b,
    metal,
    [0, -0.046, 0],
    0.026,
    0.026,
    0.0014,
  );
  m.loop(prop, 0xd6b468, metal, [0, 0.043, 0], size * 1.08, 0.036, 0.0021);
  m.loop(
    prop,
    ceramic ? 0x284f6c : 0x421222,
    enamel,
    [0, 0.029, 0],
    size * 1.064,
    0.034,
    0.0028,
  );
  m.ell(
    prop,
    ceramic ? 0x84442c : 0x461912,
    enamel,
    [0, 0.037, 0],
    [size, 0.0018, 0.035],
    15,
    3,
  );
  if (ceramic) m.blossom(prop, [0, 0.008, 0.034], 0.008, 0x385178);
}
function satchel(m: Loom, { prop }: Limb, p: Person) {
  const leather = [0x724334, 0x85512c, 0x652239, 0x4a3944][p.look];
  for (const s of [-1, 1]) {
    m.strand(
      prop,
      leather,
      enamel,
      [
        [s * 0.044, -0.163, 0.098],
        [s * 0.041, -0.066, 0.082],
        [0.008, 0.013, 0.004],
        [s * 0.041, -0.062, -0.069],
        [s * 0.044, -0.163, -0.103],
      ],
      0.0073,
      { sides: 6, steps: 12 },
    );
  }
  m.spindle(
    prop,
    leather,
    cloth,
    [
      [-0.388, 0.0001, 0.0001],
      [-0.386, 0.051, 0.117],
      [-0.373, 0.062, 0.144],
      [-0.346, 0.064, 0.152],
      [-0.212, 0.062, 0.145],
      [-0.167, 0.057, 0.126],
      [-0.16, 0.054, 0.121],
    ],
    { cols: 20, rows: 19, power: 0.412 },
  );
  m.spindle(
    prop,
    shade(leather, 1.16),
    enamel,
    [
      [-0.216, 0.064, 0.149],
      [-0.195, 0.064, 0.142],
      [-0.16, 0.061, 0.132],
      [-0.155, 0.0001, 0.0001],
    ],
    { cols: 17, rows: 4, power: 0.412 },
  );
  m.ell(
    prop,
    0xd0a75d,
    metal,
    [0.065, -0.223, 0.003],
    [0.009, 0.017, 0.026],
    9,
    6,
  );
  m.blossom(prop, [0.051, -0.191, 0.13], 0.023, p.accent);
}
function longTrain(m: Loom, r: Rig, p: Person) {
  const { hips: b } = r;
  const pale = p.i % 4 === 1;
  const maroon = pale ? 0xaaa184 : 0x521317;
  const hem = p.hip - 0.083;
  m.patch(
    b,
    p.coat,
    embroidery,
    42,
    23,
    (u, t) => {
      const a = u * tau;
      const ruffle =
        0.016 * Math.sin(12 * a + t * 8) + 0.017 * Math.cos(a * 6 - t * 4);
      const w = 0.185 + 0.187 * t + ruffle;
      const trail = 0.189 * t * t * (1 - Math.cos(a));
      const tooth = 0.114 * Math.sin(9 * a + 1.89) + 0.063 * Math.sin(17 * a);
      return {
        x: Math.sin(a) * w,
        y: 0.088 - (hem + 0.071) * t + tooth * t ** 5 + trail * 0.33,
        z: Math.cos(a) * w * 0.844 - trail,
        color: blend(p.coat, maroon, t ** 2),
        shade:
          0.82 + 0.155 * Math.cos(14 * a + t * 5) + 0.075 * Math.sin(117 * a),
        flutter: 0.117 * t ** 2,
      };
    },
    true,
  );
  for (let i = 0; i < 19; i++) {
    const a = (tau * i) / 19;
    const len = 0.34 + p.rand() * 0.57;
    const color = i % 4 ? maroon : 0x792827;
    m.patch(b, color, i % 4 ? cloth : talisman, 4, 10, (u, t) => {
      const q = a + 0.187 * (u - 0.5) + 0.073 * Math.sin(5 * t + i);
      const width = 0.216 + 0.176 * t + 0.041 * Math.sin(t * 6 + i);
      return {
        x: width * Math.sin(q),
        y: 0.014 - len * t + 0.023 * Math.sin(i + u * 3),
        z: width * 0.86 * Math.cos(q) - 0.05 * t * t,
        flutter: 0.051 + 0.216 * t * t,
      };
    });
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 5; j++) m.strand(
        b,
        j % 2 ? p.accent : maroon,
        cloth,
        [
          [s * 0.121, 0.017, -0.09, 0.008],
          [s * 0.222, -0.291, -0.193, 0.016],
          [s * (0.346 + j * 0.041), -0.353 - j * 0.032, -0.437, 0.009],
          [s * (0.419 + 0.13 * Math.sin(j)), -0.442 - j * 0.028, -0.916, 0.001],
        ],
        0.009,
        { wind: 0.176, flat: 0.246, sides: 5, steps: 10 },
      );
  }
}

export function sew(m: Loom, r: Rig, p: Person) {
  torso(m, r, p);
  for (const limb of r.limbs) {
    if (!p.wraith) legs(m, r, p, limb);
    sleeves(m, p, limb);
    fingers(m, p, limb);
    if (p.watcher && limb.s > 0) keyChain(m, limb);
    if (p.kind === "relative" && limb.s < 0) cup(m, p, limb);
    if (p.kind === "date" && limb.s > 0 && !visitor(p)) satchel(m, limb, p);
    if ((p.kind === "camera" || p.commuter) && limb.s < 0) phone(m, limb.prop, p.kind === "camera");
  }
  if (p.kind === "date" && p.i === 1) phone(m, r.held, true);
  if (p.wraith) longTrain(m, r, p);
}

function phone(m: Loom, prop: Limb["prop"], personal = false) {
  m.spindle(
    prop,
    personal ? 0xb9aa8b : 0x34373a,
    metal,
    [
      [-0.074, 0.032, 0.004, 0],
      [-0.067, 0.038, 0.005, 0],
      [0.064, 0.038, 0.005, 0],
      [0.071, 0.033, 0.004, 0],
    ],
    { power: 0.246, cols: 12, rows: 8 },
  );
  const glass = (
    color: number,
    material: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
  ) => {
    m.patch(prop, color, material, 1, 1, (u, t) => ({
      x: x + w * (u - 0.5),
      y: y + h * (t - 0.5),
      z,
    }));
  };
  glass(0x172229, enamel, 0, 0, -0.0053, 0.071, 0.138);
  for (let k = 0; k < 4; k++) {
    const h = 0.042 - 0.026 * k;
    glass(0x388578, signal, 0.024, h, -0.0055, 0.012, 0.012);
    glass(
      0xa8bcb5,
      signal,
      -0.004,
      h + 0.002,
      -0.0055,
      0.034 - 0.004 * (k % 3),
      0.0025,
    );
    glass(0x475750, signal, -0.006, h - 0.004, -0.0055, 0.04, 0.0015);
  }
  glass(
    personal ? 0x9bb7ae : 0x202327,
    enamel,
    0,
    -0.002,
    0.0053,
    0.072,
    0.138,
  );
  if (personal) {
    glass(0x7a938f, enamel, -0.015, 0.044, 0.0056, 0.032, 0.043);
    m.ell(
      prop,
      0x142323,
      enamel,
      [-0.013, 0.034, 0.007],
      [0.009, 0.009, 0.003],
      10,
      4,
    );
    m.ell(
      prop,
      0xbaced6,
      enamel,
      [-0.012, 0.036, 0.009],
      [0.003, 0.003, 0.001],
      7,
      4,
    );
    m.ell(
      prop,
      0xd7e5e0,
      enamel,
      [-0.019, 0.057, 0.008],
      [0.003, 0.003, 0.001],
      7,
      4,
    );
    m.blossom(prop, [0.015, -0.026, 0.006], 0.011, 0xeae3d2);
  }
  m.ell(
    prop,
    0x151319,
    enamel,
    [-0.021, 0.055, 0.006],
    [0.008, 0.008, 0.003],
    8,
    4,
  );
  m.ell(
    prop,
    0x75654a,
    metal,
    [-0.006, 0.055, 0.006],
    [0.003, 0.003, 0.001],
    6,
    3,
  );
}
