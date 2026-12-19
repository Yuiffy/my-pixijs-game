import {
  clamp,
  mix,
  pi,
  profile,
  shade,
  smooth,
  tau,
  type Person,
  type Rig,
} from "./castBody";
import { hair, Loom, metal, tress } from "./castSurface";
import { hairline } from "./castStrays";

type Skull = readonly (readonly [number, number, number, number, number])[];
/** A continuous hairline and nape, plus swept ribbons. The roots stay on
 * the skull. Long locks blend back to the coat so they drape when turning. */
export function groom(
  m: Loom,
  r: Rig,
  p: Person,
  skull: Skull,
  y0: number,
  width: number,
  length: number,
  front: (x: number, y: number) => number,
) {
  const b = r.head;
  const { female, elder, date, i, rand } = p;
  const base = p.hair;
  const balding = !female && i === 0 && !p.commuter;
  const cropped = !female && (i === 2 || i === 6 || i === 10);
  const bob = female && (date ? i % 3 === 1 : i === 3 || i === 7 || i === 11);
  const long = female && (date ? i % 3 === 0 : i === 5);
  const up = female && !bob && !long;
  const bangs = long || bob || (!female && !cropped && !balding);
  const side = i % 3 === 2 ? -1 : 1;
  const body = long
    ? 0.018
    : bob
      ? 0.022
      : up
        ? 0.013
        : balding
          ? 0.004
          : cropped
            ? 0.006
            : 0.01;
  const factor = length + (body + 0.007) * 6;
  const full = 0.126 * factor;
  const level = (a: number) => {
    const f = Math.cos(a);
    const x = Math.sin(a);
    const peak = balding ? 0.107 : cropped ? 0.064 : elder ? 0.079 : 0.068;
    const line =
      peak +
      (balding ? 0.002 : 0.00496) * Math.sin(5 * a + 0.82 * i) +
      (balding ? -0.012 : 0.0114) * x * x;
    const temple = mix(-0.018, 0.039, smooth((f + 0.039) / 0.266));
    const nape = mix(up ? -0.053 : -0.078, temple, smooth((f + 0.553) / 0.598));
    return mix(nape, line, smooth((f - 0.26) / 0.386));
  };
  const dome = (a: number, h: number) => {
    const sn = Math.sin(a);
    const cs = Math.cos(a);
    const y = h / factor;
    const drop = smooth((level(a) + 0.024 - h) / 0.033);
    const rise = Math.sqrt(clamp(1 - (y / 0.126) ** 2));
    const bend =
      Math.sin(a * 13 + h * 9) * 0.001 + Math.sin(a * 23 - h * 7) * 0.0006;
    const extra =
      (body * (1 - drop * 0.353) +
        bend +
        (long || bob ? 0.0043 : 0) * Math.abs(sn)) *
      rise;
    const density = 1 + 0.019 * Math.sin(a * 6 + 4 * h);
    const width0 = profile(y, skull, 1) * width + extra;
    const z =
      profile(y, skull, 4) +
      (cs > 0
        ? (profile(y, skull, 2) + extra) * cs ** 0.77
        : (profile(y, skull, 3) + extra) * cs);
    return { x: sn * width0 * density, y: y0 + h, z };
  };
  m.patch(
    b,
    base,
    tress,
    61,
    24,
    (u, t) => {
      const a = tau * u + side * Math.sin(pi * t) * 0.38;
      const h = mix(level(a), full, t);
      const q = dome(a, h);
      const salt = 0.126 * Math.sin(17 * a + 1.8 * t) + 0.057 * Math.sin(7 * a);
      const sparse = elder && Math.sin(u * 121.63) > 0.811;
      return {
        ...q,
        shade: 0.87 + salt + 0.17 * Math.sin(t * 3.18) + Number(sparse) * 0.47,
        u: u * 12.6 + 0.001 * Math.sin(7 * t),
      };
    },
    true,
  );
  hairline(m, r, p, {
    side,
    long,
    bob,
    balding,
    cropped,
    level,
    cap: dome,
    root: (a, h) => {
      const x = Math.sin(a) * profile(h / length, skull) * width;
      return { x, y: y0 + h, z: front(x, h) + 0.00064 };
    },
  });
  // The hairline rolls into the temples without covering the ears.
  for (const s of [-1, 1]) {
    m.patch(b, shade(base, 0.91), hair, 8, 10, (u, t) => {
      const y =
        mix(0.046, -0.012, t) +
        0.002 * Math.sin(u * 9) -
        0.009 * t ** 3 * Math.sin(pi * u);
      const a =
        s *
        (1.129 + 0.316 * u + 0.038 * Math.sin(t * 2) + 0.094 * t * t * (1 - u));
      const q = dome(a, y);
      return { ...q, z: q.z + 0.009 * (1 - t) * (1 - u), shade: 1 - 0.26 * t };
    });
  }
  if (!balding) {
    const n = bangs ? 14 : 8;
    const part = side * (i % 3 === 0 ? -0.39 : -0.501);
    for (let j = 0; j < n; j++) {
      const f = (j + 0.5) / n;
      const s = f < 0.262 ? -side : side;
      const ratio = s === side ? (f - 0.262) / 0.738 : 1 - f / 0.262;
      const flow = clamp(ratio);
      const end = s * (0.954 + flow * 0.712);
      const drop = bangs ? 0.014 : 0;
      const offset = 0.001 + rand() * 0.003;
      const wave = rand() * 0.006;
      const color = shade(
        base,
        0.893 + 0.248 * rand() + (elder && j % 5 === 2 ? 0.465 : 0),
      );
      // Tangential strands taper on the temple instead of terminating as
      // separate cylinders. Strands on either side begin at the same part.
      m.patch(b, color, tress, 4, 18, (u, t) => {
        const taper = Math.max(
          0.016,
          Math.sin(Math.PI * (0.069 + 0.928 * t)) ** 0.74,
        );
        const a =
          mix(part, end, smooth(0.024 + 0.975 * t)) +
          (u - 0.5) * 0.32 * taper +
          s * 0.079 * Math.sin(t * pi);
        const y1 = mix(0.107, 0.084, flow) + wave;
        const y2 = mix(0.028, 0.058, flow);
        const y3 = (long || bob ? 0.026 : 0.036) - flow * 0.02;
        const y = mix(mix(y1, y2, t), y3, t) + 0.021 * Math.sin(t * pi);
        const h = clamp(
          Math.max(y, level(a) - drop - 0.003 * flow) +
            0.005 * Math.sin(pi * t) +
            0.002 * Math.sin(u * pi),
          -0.02,
          full - 0.002,
        );
        const q = dome(a, h);
        const lift = (offset + 0.0037 * Math.sin(pi * u)) * taper;
        return {
          x: q.x + Math.sin(a) * lift,
          y: q.y + 0.0016 * taper,
          z: q.z + Math.cos(a) * lift,
          shade: 0.77 + 0.28 * Math.sin(pi * u),
        };
      });
    }
  }
  if (up) {
    const high = date || i === 1;
    const y = y0 + (high ? 0.068 : 0.016);
    const z = high ? -0.104 : -0.121;
    m.ell(b, base, hair, [0, y, z], [0.063, 0.052, 0.051], 19, 12, -0.43);
    m.loop(b, 0xbc8740, metal, [0, y - 0.029, z + 0.013], 0.057, 0.037, 0.002);
    m.strand(
      b,
      0xc09047,
      metal,
      [
        [-0.071, y + 0.036, z],
        [0.072, y - 0.009, z],
      ],
      0.0022,
    );
    m.blossom(b, [-0.061, y + 0.032, z + 0.018], 0.017, 0x943f31);
    if (date) {
      for (let j = 0; j < 9; j++) {
        const dx = (j - 4) * 0.006;
        const h = 0.191 + 0.047 * rand();
        m.strand(
          b,
          shade(base, 0.95 + 0.27 * rand()),
          hair,
          [
            [dx, y - 0.021, z, 0.019],
            [dx * 1.34, y - 0.062, z - 0.042, 0.016],
            [dx * 1.19, y0 - h * 0.44, -0.174, 0.015],
            [dx * 0.88 - 0.011, y0 - h, -0.183, 0.0017],
          ],
          0.017,
          {
            flat: 0.58,
            steps: 14,
            sides: 6,
            alternate: r.chest,
            wind: 0.013,
            alter: (q, a, t) => {
              q.weight = 0.49 * smooth(t);
            },
          },
        );
      }
    }
  }
  if (!long && !bob) return;
  const low = (a: number) => {
    const edge = smooth((Math.cos(a) + 0.155) / 0.7);
    return (
      (long ? -0.299 : -0.098) -
      (long ? 0.058 : 0.026) * edge +
      0.012 * Math.sin(a * 8) +
      0.006 * Math.sin(23 * a)
    );
  };
  const drape = (a: number, t: number, extra: number) => {
    const edge = smooth((Math.cos(a) + 0.207) / 0.629);
    const h = mix(0.069, low(a), t);
    const near = dome(a, Math.max(-0.015, h));
    const drop = smooth((0.045 - h) / 0.128);
    const spread = smooth((-h - 0.062) / 0.137);
    const radius =
      (bob ? 0.101 : 0.093) +
      0.006 * Math.sin(17 * t + 3 * a) +
      0.003 * Math.cos(11 * a + 7 * t) +
      extra;
    const extent = radius + spread * 0.041 - (bob ? 0.009 : 0) * t ** 4;
    const x = extent * Math.sin(a) + 0.012 * Math.sin(a * 4 + 7 * t) * spread;
    const zEnd =
      mix(
        -0.143 - 0.014 * Math.sin(a * 4.37) - extra,
        0.142 + 0.021 * Math.cos(a * 5.91) + extra,
        edge,
      ) +
      0.0075 * Math.sin(9 * t + 5 * a);
    const z = mix((0.126 + extra) * Math.cos(a), zEnd, spread);
    return {
      x: mix(near.x, x, drop),
      y: y0 + h,
      z: mix(near.z, z, drop),
      weight: smooth((0.021 - h) / 0.238) * 0.933,
      flutter: 0.013 * t * t,
    };
  };
  m.patch(
    b,
    base,
    tress,
    53,
    18,
    (u, t) => {
      const a = 1.03 + (tau - 2.06) * u + 0.031 * Math.sin(9 * t + 5 * u);
      const q = drape(a, t, 0);
      return {
        ...q,
        shade: 0.73 + 0.21 * Math.sin(14 * a + 2 * t) + 0.28 * (1 - t),
        u: 11.8 * u,
      };
    },
    false,
    r.chest,
  );
  for (let i0 = 0; i0 < 17; i0++) {
    const a = 1.045 + ((tau - 2.09) * (i0 + 0.37)) / 17;
    const color = shade(base, 0.913 + 0.311 * rand());
    const reach = rand() * 0.033;
    m.patch(
      b,
      color,
      tress,
      4,
      15,
      (u, t) => {
        const amp = 0.019 * Math.sin(t * 15 + 3 * a);
        const width1 = (1 - t ** 5) * 0.369;
        const angle = a + width1 * (u - 0.5) + amp;
        const q = drape(angle, t, 0.007 * Math.sin(u * pi) + 0.003);
        q.y -= (0.014 + reach) * t ** 4;
        return { ...q, shade: 0.71 + 0.26 * Math.sin(pi * u) };
      },
      false,
      r.chest,
    );
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 7; j++) {
      const z = 0.055 + rand() * 0.024;
      const drift = rand() * 0.006;
      const len = bob ? 0.104 + rand() * 0.042 : 0.183 + rand() * 0.089;
      const d = rand() * 0.031;
      m.strand(
        b,
        shade(base, 1 + rand() * 0.39),
        hair,
        [
          [s * 0.058, y0 + 0.073, z - 0.024, 0.0017],
          [s * (0.071 + drift), y0 + 0.025, z, 0.0076],
          [s * (0.074 + drift), y0 - 0.034, z + 0.006, 0.0065],
          [
            s * (0.076 + d * 0.4),
            y0 - len * 0.648,
            z + (long ? 0.055 : 0.006),
            0.0043,
          ],
          [s * (0.064 + d), y0 - len, long ? 0.187 : 0.054, 0.00041],
        ],
        0.004,
        {
          sides: 5,
          steps: 15,
          flat: 0.513,
          alternate: r.fringe,
          wind: 0.006,
          alter: (q, a, t) => {
            q.weight = smooth((t - 0.217) / 0.802) * 0.831;
            q.shade = 0.741 + 0.19 * Math.cos(a * 2);
          },
        },
      );
    }
  }
}
