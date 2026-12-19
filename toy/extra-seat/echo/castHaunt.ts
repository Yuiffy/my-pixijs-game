import {
  clamp,
  mix,
  pi,
  profile,
  shade,
  smooth,
  tau,
  type Joint,
  type Person,
  type Rig,
} from "./castBody";
import {
  cloth,
  embroidery,
  enamel,
  hair,
  Loom,
  metal,
  talisman,
} from "./castSurface";

type Skull = readonly (readonly [number, number, number, number, number])[];
type Flow = [number, number, number, number, number][];
// A damp lock is a ribbon wrapped around a time-parametrised spline. The
// scalp, fringe and heavy mass below the nape react on slightly different
// frames, so a suddenly tilted head does not rotate all the hair in unison.
export function hauntedHair(
  m: Loom,
  r: Rig,
  p: Person,
  skull: Skull,
  y0: number,
  width: number,
  length: number,
) {
  const b = r.head;
  const { rand, wraith, hair: base } = p;
  const style = p.i % 3;
  const part = wraith ? (style === 2 ? 1 : -1) : 1;
  const full = 0.136 * length;
  const w = 0.086 * width;
  m.patch(
    b,
    base,
    hair,
    46,
    18,
    (u, t) => {
      const a = tau * u + Math.sin(pi * t) * 0.186;
      const c = Math.cos(a);
      const h = mix(
        mix(-0.099, wraith ? 0.069 : 0.082, smooth((c + 0.123) / 0.753)) -
          0.009 * Math.sin(a * 5),
        full,
        t,
      );
      const level = clamp(h / (length * 1.081), -0.116, 0.126);
      const crown = Math.max(0.001, 1 - (h / full) ** 2) ** 0.245;
      const salt = Math.sin(27 * a) + 0.49 * Math.cos(13 * a);
      const breadth =
        profile(level, skull, 1) * width + 0.011 * crown + 0.0015 * salt;
      return {
        x: Math.sin(a) * breadth,
        y: y0 + h,
        z:
          profile(level, skull, 4) +
          (profile(level, skull, c > 0 ? 2 : 3) + 0.015 * crown) * c,
        shade: 0.78 + 0.162 * salt + 0.17 * Math.cos(t * 7 + a * 3),
      };
    },
    true,
  );

  const lock = (
    path: Flow,
    color: number,
    bone: Joint,
    turn: number,
    wind: number,
    steps = 19,
    fine = false,
  ) => {
    const salt = rand() * tau;
    m.patch(
      b,
      color,
      hair,
      fine ? 2 : 4,
      steps,
      (u, t) => {
        const a = turn + 0.22 * Math.sin(9 * t + salt);
        const radius = Math.max(0.00016, profile(t, path, 4));
        const depth =
          radius * (0.442 * Math.sin(u * pi) + 0.106 * Math.sin(13 * u + salt));
        const side = (2 * u - 1) * radius;
        const dx = Math.cos(a) * side + Math.sin(a) * depth;
        const dz = -Math.sin(a) * side + Math.cos(a) * depth;
        const x = profile(t, path, 1);
        const h = profile(t, path, 2);
        const z = profile(t, path, 3);
        const tail = smooth((-h - 0.021) / 0.299);
        return {
          x: x + dx + 0.0024 * Math.sin(16 * t + salt) * t,
          y: y0 + h,
          z: z + dz,
          weight: bone === r.chest ? tail * 0.794 : smooth(t) * 0.923,
          flutter: wind * t * t,
          shade:
            0.603 + 0.298 * Math.sin(u * pi) + 0.133 * Math.cos(13 * u + salt),
        };
      },
      false,
      bone,
    );
  };

  if (wraith) {
    // A wet, uneven curtain: one eye usually remains legible during pursuit.
    for (const s of [-1, 1]) {
      const heavy = s === part;
      const n = heavy ? 14 : 10;
      for (let k = 0; k < n; k++) {
        const f = (k + 0.4) / n;
        const fine = k % 4 === 0;
        const d = (fine ? 0.0025 : 0.0117) * (0.68 + 0.57 * rand());
        const len = (heavy ? 0.184 : 0.147) + 0.284 * rand();
        const x0 = part * 0.013 + 0.008 * (f - 0.5);
        const x1 = s * mix(heavy ? 0.021 : 0.054, 0.102, f);
        const x2 = s * (0.06 + 0.054 * f + 0.033 * rand());
        const z1 = 0.112 - 0.056 * f * f + 0.009 * rand();
        const z2 = 0.123 - 0.043 * f * f + 0.008 * rand();
        const z3 = 0.158 + 0.036 * rand() - 0.029 * f;
        const wobble = 0.021 * Math.sin(k * 4.262);
        lock(
          [
            [0, x0, 0.132, 0.035, d * 0.451],
            [
              0.115,
              mix(x0, x1, 0.561),
              0.102 + 0.014 * f,
              0.091 - 0.013 * f,
              d * 1.336,
            ],
            [0.258, x1, 0.051 + 0.012 * f, z1, d * 1.133],
            [0.401, x1 + s * 0.006, -0.027, z2, d],
            [0.607, x2, -0.131, z3, d * 0.871],
            [0.825, x2 + wobble, -len * 0.714, z3 + 0.043, d * 0.585],
            [1, x2 + 0.032 * s + wobble, -len, z3 + 0.061, 0.00026],
          ],
          shade(base, 0.646 + 0.572 * rand()),
          len > 0.304 ? r.chest : r.fringe,
          s * f * 0.586,
          0.013 + 0.029 * rand(),
          22,
          fine,
        );
      }
    }
    for (let k = 0; k < 11; k++) {
      const x = part * (-0.009 + 0.063 * rand());
      const s = k % 2 ? 1 : -1;
      const d = 0.00081 + 0.0016 * rand();
      lock(
        [
          [0, part * 0.013, 0.128, 0.056, 0.00189],
          [0.21, x * 0.677, 0.081, 0.102 + d * 3, d * 1.89],
          [0.484, x, 0.012, 0.117, d],
          [0.733, x + 0.01 * s, -0.083, 0.141, d * 0.772],
          [1, x + 0.024 * s, -0.121 - 0.164 * rand(), 0.164, 0.00012],
        ],
        shade(base, 0.87 + rand() * 0.56),
        r.fringe,
        0.149,
        0.028,
        17,
        true,
      );
    }
  } else {
    for (let k = 0; k < 20; k++) {
      const f = k / 20;
      const s = f < 0.25 ? -1 : 1;
      const x = s * (0.031 + 0.059 * rand());
      const d = 0.0052 + 0.0084 * rand();
      const end = 0.008 + rand() * 0.053;
      lock(
        [
          [0, -0.026, 0.123, 0.038, d * 0.612],
          [0.28, mix(-0.026, x, 0.47), 0.115 + 0.017 * f, 0.084, d],
          [0.61, x, 0.068 + 0.012 * f, 0.101 - 0.043 * f, d * 0.946],
          [0.813, x + s * 0.008, 0.037, 0.103 - 0.069 * f, d * 0.632],
          [
            1,
            x + s * 0.012,
            end - 0.049 * (k % 5 === 3 ? 1 : 0),
            0.119 - 0.069 * f,
            0.00024,
          ],
        ],
        shade(base, 0.77 + 0.533 * rand()),
        r.fringe,
        0.233 * s,
        0.006,
        14,
      );
    }
  }

  const back = (a: number, t: number) => {
    const sn = Math.sin(a);
    const cs = Math.cos(a);
    const drift = smooth((t - 0.19) / 0.802);
    const trail = wraith ? 0.194 : 0.027;
    const extent =
      w +
      0.012 * Math.sin(17 * t + a) * t +
      drift * (trail + 0.064 * Math.sin(a * 6));
    const edge = smooth((cs + 0.31) / 0.707);
    const h = wraith
      ? 0.56 + 0.135 * Math.sin(5 * a) + 0.06 * Math.sin(19 * a)
      : 0.153 + 0.04 * Math.sin(11 * a);
    return {
      x: sn * extent,
      y: y0 + mix(0.083, -h, t),
      z: 0.109 * cs + drift * (wraith ? mix(-0.244, 0.17, edge) : -0.045),
      weight: 0.913 * smooth((t - 0.146) / 0.611),
      flutter: drift * (wraith ? 0.12 : 0.018),
    };
  };
  m.patch(
    b,
    base,
    hair,
    43,
    16,
    (u, t) => {
      const a = 1.086 + (tau - 2.172) * u;
      return {
        ...back(a, t),
        shade: 0.719 + 0.21 * Math.sin(21 * a + 1.42 * t),
      };
    },
    false,
    r.locks,
  );
  for (let k = 0; k < (wraith ? 32 : 22); k++) {
    const a = 1.021 + (tau - 2.042) * rand();
    const s = Math.sin(a);
    const c = Math.cos(a);
    const q = back(a, 0.513);
    const tip = back(a, 1);
    const d = wraith ? 0.009 + 0.018 * rand() : 0.015;
    const fine = k % 3 === 0;
    const h = tip.y - y0 - (wraith ? 0.237 : 0.059) * rand();
    const spread = wraith ? 0.154 : 0.031;
    lock(
      [
        [0, 0.076 * s, 0.076, 0.089 * c, 0.012],
        [0.192, 0.103 * s, 0.013, 0.126 * c, d * 1.111],
        [0.417, q.x, q.y - y0, q.z, d],
        [0.692, tip.x + s * 0.023, h * 0.703, tip.z, d * 0.764],
        [0.849, tip.x + s * spread, h * 0.856, tip.z + c * 0.051, d * 0.325],
        [1, tip.x + s * spread * 0.736, h, tip.z + c * 0.087 - 0.063, 0.00029],
      ],
      shade(base, 0.767 + 0.448 * rand()),
      r.locks,
      a,
      wraith ? 0.068 + 0.088 * rand() : 0.021,
      19,
      fine,
    );
  }
  if (!wraith) return;
  // Torn wedding veil; the three encounters have different silhouettes.
  const train = style === 1 ? 0xb1a081 : style === 2 ? 0x5f1018 : 0x741014;
  for (const s of [-1, 1]) {
    const lift = style === 1 ? 0.077 : 0.041;
    m.patch(
      b,
      train,
      embroidery,
      13,
      16,
      (u, t) => {
        const a = 1.164 + 1.776 * u;
        const drape = smooth(t);
        const w0 =
          0.107 + drape * (0.143 + lift) + 0.01 * Math.sin(16 * u + 2 * t);
        const x = s * w0 * Math.sin(a);
        const y =
          y0 +
          0.128 -
          0.067 * u -
          (0.573 + 0.156 * Math.sin(u * 12.6) + 0.076 * Math.sin(u * 37)) * t;
        const z =
          0.094 * Math.cos(a) - 0.292 * drape + 0.036 * Math.sin(13 * u) * t;
        return {
          x,
          y,
          z,
          weight: 0.802 * drape,
          shade: 0.833 + 0.214 * Math.sin(31 * u + 3 * t),
          flutter: 0.139 * drape,
        };
      },
      false,
      r.chest,
    );
  }
  bridalPins(m, b, p, y0);
}

function bridalPins(m: Loom, b: Joint, p: Person, y0: number) {
  const { rand } = p;
  m.strand(
    b,
    0x9b6f3e,
    metal,
    [
      [-0.105, y0 + 0.038, 0.018],
      [-0.063, y0 + 0.102, 0.087],
      [0, y0 + 0.091, 0.098],
      [0.07, y0 + 0.107, 0.078],
      [0.114, y0 + 0.056, 0.022],
    ],
    0.0038,
    { steps: 19, sides: 5 },
  );
  if (p.i % 3 !== 1) {
    for (let k = 0; k < 7; k++) {
      const f = k / 6;
      m.ell(
        b,
        k % 2 ? 0x9c2518 : 0xd5a347,
        k % 2 ? enamel : metal,
        [0.0014 * Math.sin(f * 4), y0 + 0.091 - 0.041 * f, 0.107 + 0.009 * f],
        [0.0028, 0.0037, 0.0028],
        6,
        4,
      );
    }
    m.ell(
      b,
      0x991f19,
      enamel,
      [0, y0 + 0.043, 0.116],
      [0.0055, 0.0093, 0.0045],
      8,
      6,
    );
  }
  const floral = p.i % 3 === 1 ? 0xc6a885 : 0x97171a;
  for (const s of [-1, 1]) {
    const n = 4;
    for (let j = 0; j < n; j++) {
      const a = s * (0.59 + j * 0.272);
      const px = 0.1 * Math.sin(a);
      const py = y0 + 0.083 + 0.025 * Math.cos(a);
      const pz = 0.099 * Math.cos(a);
      m.blossom(
        b,
        [px, py, pz],
        0.02 + rand() * 0.011,
        j % 2 ? 0x88171b : floral,
      );
      if (j === 2) {
        m.strand(
          b,
          0xad8535,
          metal,
          [
            [px, py, pz],
            [s * 0.126, y0 + 0.109, 0.044],
            [s * 0.146, y0 + 0.154, 0.008],
          ],
          0.0024,
        );
        m.ell(
          b,
          0xe9b85a,
          metal,
          [s * 0.146, y0 + 0.154, 0.008],
          [0.009, 0.009, 0.008],
        );
        for (let k = 0; k < 3; k++) {
          const x = s * (0.12 + 0.008 * k);
          m.strand(
            b,
            0xd2a050,
            metal,
            [
              [px, py, pz],
              [x, y0 + 0.036, 0.075],
              [x, y0 - 0.021 - k * 0.008, 0.088],
            ],
            0.0012,
            { sides: 4, steps: 9 },
          );
          m.ell(
            b,
            0xc02e15,
            enamel,
            [x, y0 - 0.023 - k * 0.008, 0.088],
            [0.004, 0.007, 0.004],
            7,
            5,
          );
        }
      }
    }
  }
  if (p.i % 3 === 1) {
    m.patch(b, 0xd0af73, talisman, 5, 14, (u, t) => {
      const x = (u - 0.5) * 0.044 + 0.003 * Math.sin(t * 11);
      return {
        x,
        y: y0 - 0.068 + 0.186 * t,
        z: 0.143 + 0.01 * Math.sin(t * 4),
        flutter: 0.004 * (1 - t),
      };
    });
  }
  if (p.i % 3 === 2) {
    for (const s of [-1, 1]) {
      m.strand(
        b,
        0x76241b,
        cloth,
        [
          [s * 0.079, y0 + 0.035, 0.084],
          [s * 0.108, y0 + 0.162, 0.006],
          [s * 0.068, y0 + 0.197, -0.062, 0.001],
        ],
        0.006,
      );
      m.blossom(b, [s * 0.101, y0 + 0.16, 0.009], 0.029, 0xd7a140);
    }
  }
}
