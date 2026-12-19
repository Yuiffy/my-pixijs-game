import {
  blend,
  clamp,
  mix,
  pi,
  shade,
  smooth,
  type Person,
  type Rig,
} from "./castBody";
import { hair, Loom, tress } from "./castSurface";

type Section = (a: number, h: number) => { x: number; y: number; z: number };
export interface Hairline {
  level: (a: number) => number;
  cap: Section;
  root: Section;
  side: number;
  bob: boolean;
  long: boolean;
  balding: boolean;
  cropped: boolean;
}

/** A soft transition into the scalp, plus a different fringe for each haircut. */
export function hairline(m: Loom, r: Rig, p: Person, line: Hairline) {
  const { level, cap, root, side, bob, long, balding, cropped } = line;
  const { hair: base, skin: tone, elder, female, rand } = p;
  const dark = shade(base, 0.863);
  const color = blend(tone, base, elder ? 0.293 : 0.378);
  const margin = (a: number) => {
    const h = level(a);
    const jitter =
      0.00135 * Math.sin(43 * a + 1.71 * p.i) +
      0.00112 * Math.cos(28 * a) +
      0.00071 * Math.sin(91 * a);
    return h - 0.00374 + 0.562 * jitter;
  };
  const hairRoot = (a: number, t: number) => {
    const h = margin(a);
    const a1 = a + side * t * 0.024;
    const left = root(a, h);
    const right = cap(a1, level(a1) + 0.0077);
    const k = smooth(0.17 + t * 0.843);
    return {
      x: mix(left.x, right.x, k),
      y: mix(left.y, right.y, t),
      z: mix(left.z, right.z, k),
      color: blend(color, dark, smooth(t * 1.88)),
    };
  };
  const count = balding ? 42 : 64;
  m.patch(r.head, base, tress, count, 4, (u, t) => {
    const a = mix(-1.31, 1.31, u);
    const q = hairRoot(a, t);
    return { ...q, u: 6 * u, shade: 0.94 - 0.12 * Math.sin(89 * a) };
  });
  // Fine baby hairs overlap the hard edge of the hair cap. They taper away
  // at the temples and follow the part line around the crown.
  for (let j = 0; j < count; j++) {
    const a = mix(-1.289, 1.289, (j + rand() * 0.852) / count);
    const s = a < -0.268 * side ? -1 : 1;
    const width = 0.0034 + rand() * 0.011;
    const drop = 0.0013 + rand() * 0.0048;
    const tilt = 0.012 + rand() * 0.026;
    const tint = shade(base, 0.873 + rand() * 0.367);
    m.patch(r.head, tint, hair, 1, 4, (u, t) => {
      const az = a + s * (tilt * t + (u - 0.5) * width * t);
      const q = hairRoot(az, t);
      return {
        x: q.x + 0.000459 * Math.sin(a),
        y: q.y - drop * (1 - t),
        z: q.z + 0.000656,
        color: blend(color, tint, 0.311 + 0.688 * t),
      };
    });
  }
  if (!balding && !cropped && (!elder || bob)) {
    // Wispy fringe over the forehead on a bob, a side sweep on longer hair.
    const amount = bob ? 24 : long ? 13 : female ? 6 : 7;
    for (let j = 0; j < amount; j++) {
      const f = (j + rand() * 0.42) / amount;
      const a0 = bob ? mix(-0.556, 0.622, f) : side * (-0.374 + f * 0.198);
      const a1 = bob ? mix(-0.846, 0.924, f) : side * (0.713 + f * 0.531);
      const start = 0.092 + rand() * 0.019;
      const end = bob
        ? 0.038 + 0.0052 * rand() + 0.0057 * Math.sin(5.618 * f)
        : long
          ? 0.049 - 0.016 * f + 0.009 * rand()
          : 0.065 - 0.022 * f + 0.011 * rand();
      const breadth =
        (bob ? 0.137 : long ? 0.061 : 0.043) * (0.818 + 0.264 * rand());
      const tint = shade(base, 0.821 + 0.299 * rand());
      const wobble = rand() * pi;
      m.patch(r.head, tint, tress, 3, bob ? 13 : 10, (u, t) => {
        const bend = Math.sin(pi * t);
        const az =
          mix(a0, a1, mix(t, smooth(t), 0.476)) +
          (u - 0.5) *
            breadth *
            (1 - (bob && j % 4 !== 0 ? 0.438 : 0.872) * t ** 5) +
          0.013 * Math.sin(5 * t + wobble);
        const sweep =
          (u - 0.5) * bend * (bob ? 0.0028 : long ? 0.0174 : 0.0091);
        const h = mix(start, end, t) - (long ? 0.0118 : 0.0063) * bend + sweep;
        const q = cap(az, h);
        const lift = 0.00076 + 0.0031 * bend + 0.00121 * Math.sin(pi * u);
        return {
          x: q.x + lift * Math.sin(az),
          y: q.y - 0.0023 * (u - 0.5) * t,
          z: q.z + lift * Math.cos(az),
          shade:
            0.815 + 0.219 * Math.sin(pi * u) + 0.05 * Math.cos(5 * t + wobble),
          flutter: 0.0014 * t * t,
        };
      });
    }
  }
  // Tapered sideburns soften the transition at the ear.
  for (const s of [-1, 1]) {
    const n = long ? 9 : bob ? 6 : 4;
    for (let j = 0; j < n; j++) {
      const a = 1.067 + 0.046 * j;
      const h = 0.014 + rand() * (female ? 0.034 : 0.013) + (long ? 0.031 : 0);
      const width = 0.019 + rand() * 0.038;
      const tint = shade(base, 0.793 + rand() * 0.395);
      const phase = rand() * 0.477;
      m.patch(r.head, tint, hair, 2, 9, (u, t) => {
        const az =
          s *
          (a +
            width * (u - 0.5) * (1 - t) +
            0.079 * Math.sin(3.62 * t + phase));
        const y = mix(0.059, -h, t);
        const q = cap(az, Math.max(-0.031, y));
        return {
          x: q.x + s * 0.0028 * Math.sin(2.39 * t),
          y: q.y + Math.min(0, y + 0.031),
          z: q.z + 0.00138 + 0.004 * Math.sin(6 * t + phase),
          shade: 0.87 + 0.14 * Math.sin(pi * u),
          flutter: (long ? 0.0021 : 0.0009) * clamp(t),
        };
      });
    }
  }
}
