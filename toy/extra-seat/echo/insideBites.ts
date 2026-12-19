import { pi } from "./art";
import { footprint, mix, oval, panel, tau, type XYZ } from "./insideCraft";
import { contact } from "./insideShade";

/** Curled prawns with bright shell segments, eyes, antennae and a tail fan. */
export function prawns(x: number, y: number, z: number) {
  for (let j = 0; j < 5; j++) {
    const a = (tau * j) / 5 + 0.064 * Math.sin(j * 22);
    const cx = x + 0.084 * Math.sin(a);
    const cz = z + 0.078 * Math.cos(a);
    contact(cx, y + 0.021, cz, 0.173, 0.139, 0.339, a);
    const track = (t: number, r: number, h: number): XYZ => {
      const turn = a - 1.614 + 3.561 * t;
      const reach = 0.038 + 0.0036 * Math.cos(j * 7.29) + r;
      return [
        cx + reach * Math.sin(turn),
        y + 0.045 + 0.011 * Math.sin(pi * t) + h,
        cz + reach * Math.cos(turn),
      ];
    };
    panel(
      (u, t) => {
        const k = Math.round(12 * t);
        if (t > 0.71) return k === 11 ? 0xbc4321 : 0xe46a32;
        return k % 2 === 0 ? 0xfcba73 : u > 0.5 ? 0xd35528 : 0xe67935;
      },
      7,
      12,
      (u, t) => {
        const k = Math.round(12 * t);
        const w = [
          0.007, 0.011, 0.012, 0.016, 0.015, 0.017, 0.016, 0.019, 0.018, 0.021,
          0.022, 0.016, 0.003,
        ][k];
        return track(t, w * Math.sin(u * tau), w * Math.cos(u * tau));
      },
    );
    panel(
      (u) => (Math.round(6 * u) % 2 ? 0xc95328 : 0xf5a752),
      6,
      2,
      (u, t) => {
        const f = u * 2 - 1;
        const l = 0.224 - 0.041 * Math.abs(f);
        return track(
          mix(-l, 0.028, t),
          f * mix(0.018, 0.006, t),
          0.003 + 0.002 * Math.cos(6 * pi * u),
        );
      },
    );
    for (const side of [-1, 1]) {
      const start = track(0.905, 0.011 * side, 0.011);
      oval(...start, 0.006, 0.006, 0.006, 0x391f13, 0, 0, 4);
      panel(0xbc5023, 1, 4, (u, t) => {
        const q = track(
          0.942 + t * 0.454,
          0.008 * side + 0.013 * Math.sin(t * 4.57) + (u - 0.5) * 0.002,
          0.006 + t * 0.0043,
        );
        return q;
      });
    }
  }
  // Scallion greens and slivers of ginger at the centre of the plate.
  for (let i = 0; i < 9; i++) {
    const a = 2.396 * i;
    const h = y + 0.034 + 0.0041 * i;
    panel(
      i % 4 === 0 ? 0xd2b763 : i % 2 ? 0x59862b : 0x92a53e,
      2,
      3,
      (u, t) => {
        const reach = (t - 0.5) * 0.103;
        const w = (u - 0.5) * 0.018;
        return [
          x + reach * Math.sin(a) - w * Math.cos(a),
          h + 0.008 * Math.sin(t * pi),
          z + reach * Math.cos(a) + w * Math.sin(a),
        ];
      },
    );
  }
}

/** Bok choy gathered around lacquered mushrooms. */
export function greens(x: number, y: number, z: number) {
  footprint(x, y + 0.022, z, 0.213, 0.207, 0x815222);
  for (let i = 0; i < 10; i++) {
    const a = (tau * i) / 10;
    const sn = Math.sin(a);
    const cs = Math.cos(a);
    const leaf = (u: number, t: number, lift = 0): XYZ => {
      const f = 2 * u - 1;
      const reach = 0.021 + 0.126 * t;
      const width =
        0.036 *
        (Math.sin(pi * t) ** 0.458 + 0.143) *
        (1 - 0.25 * Math.sin(tau * t));
      const w = f * width + 0.004 * Math.sin(5.31 * t + i);
      const ridge = Math.abs(f) * (0.017 + 0.007 * Math.sin(t * 18 + i));
      const h =
        y +
        0.036 +
        0.014 * Math.sin(pi * t) +
        ridge * Math.sin(t * pi) +
        0.006 * Math.sin(i * 1.642);
      return [x + sn * reach - cs * w, h + lift, z + cs * reach + sn * w];
    };
    panel(
      (u, t) => {
        if (t <= 0.334) return u === 0.5 ? 0xe5df9a : 0xbfc565;
        const vein = Math.abs(u - 0.5) < 0.02;
        if (vein) return 0x9fbe54;
        return i % 3 === 0 ? 0x4d782d : 0x376428;
      },
      4,
      7,
      (u, t) => leaf(u, t),
    );
    panel(0xabc267, 1, 4, (u, t) => leaf(0.417 + u * 0.166, 0.029 + 0.617 * t, 0.003),);
  }
  for (let j = 0; j < 6; j++) {
    const a = (tau * j) / 5;
    const cx = x + (j < 5 ? 0.046 : 0) * Math.sin(a);
    const cz = z + (j < 5 ? 0.046 : 0) * Math.cos(a);
    const h = y + (j < 5 ? 0.072 : 0.095);
    panel(
      (u, t) => (t < 0.4 ? 0xc48c51 : t < 0.77 ? 0x634120 : 0x94552d),
      9,
      5,
      (u, t) => {
        const cs = Math.cos(t * pi);
        const radius = 0.033 * Math.sin(t * pi) ** 0.712;
        return [
          cx + radius * Math.sin(tau * u),
          h - 0.018 * cs,
          cz + radius * Math.cos(tau * u),
        ];
      },
    );
    for (const k of [0, 1]) {
      const turn = a + k * pi * 0.5;
      panel(0xe4bd7e, 1, 4, (u, t) => {
        const w = (u - 0.5) * 0.005 * Math.sin(pi * t);
        const span = (t - 0.5) * 0.042;
        return [
          cx + span * Math.sin(turn) - w * Math.cos(turn),
          h + 0.0191 - 0.0045 * (t * 2 - 1) ** 2,
          cz + span * Math.cos(turn) + w * Math.sin(turn),
        ];
      });
    }
  }
}

/** Pleated crescents, pinched at the ends of each wrapper. */
export function jiaozi(x: number, y: number, z: number) {
  const fold = [
    [0.043, 0],
    [0.027, 0.008],
    [0.014, 0.026],
    [0.001, 0.031],
    [-0.019, 0.021],
    [-0.024, 0],
    [-0.017, -0.023],
    [0.001, -0.029],
    [0.018, -0.024],
    [0.026, -0.006],
    [0.043, 0],
  ];
  for (let j = 0; j < 7; j++) {
    const a = (tau * j) / 6 + 0.093 * Math.cos(27 * j);
    const sn = Math.sin(a);
    const cs = Math.cos(a);
    const cx = x + (j === 6 ? 0 : 0.099 * sn);
    const cz = z + (j === 6 ? 0 : 0.088 * cs);
    const h = y + 0.0464;
    contact(cx, y + 0.021, cz, 0.163, 0.12, 0.486, a);
    panel(
      (u, t) => {
        const k = Math.round(t * 10);
        if (u < 0.148 || u > 0.852) return k % 2 === 0 ? 0xf8ddb6 : 0xc6a273;
        if (u > 0.321 && u < 0.689) return 0xb78c5e;
        return 0xe9ca9c;
      },
      10,
      10,
      (u, t) => {
        const [top, w] = fold[Math.round(10 * u)];
        const across = t * 2 - 1;
        const taper = 0.061 + 0.939 * Math.sin(pi * t) ** 0.588;
        const pleat = (Math.round(10 * t) % 2 === 0 ? -1 : 1) * 0.0034;
        const dx = 0.054 * across;
        const dy = top * taper + across * across * 0.016;
        const dz =
          w * taper - 0.027 * across ** 2 + (u < 0.19 || u > 0.81 ? pleat : 0);
        return [cx + dx * cs + dz * sn, h + dy, cz - dx * sn + dz * cs];
      },
    );
  }
}

export function fruit(x: number, y: number, z: number, red: boolean) {
  for (let j = 0; j < 7; j++) {
    const a = (tau * j) / 5 + 0.041 * Math.cos(j);
    const r = j < 5 ? 0.085 : 0.041;
    const u = x + r * Math.sin(a);
    const v = z + r * Math.cos(a);
    const h = y + (j < 5 ? (red ? 0.079 : 0.068) : red ? 0.167 : 0.141);
    const size = 0.0468 + 0.0031 * Math.sin(j * 19.87);
    contact(u, y + 0.021, v, 0.139, 0.135, 0.779);
    const peel = red
      ? [0x8b1816, 0xc92f20, 0x98211c]
      : [0xd56119, 0xf58821, 0xea7117];
    panel(
      (s, t) => (t < 0.3 ? peel[0] : t > 0.87 ? peel[2] : peel[1]),
      10,
      7,
      (s, t) => {
        const lobe = 1 + 0.038 * Math.cos(6 * tau * s);
        const span = size * lobe * Math.sin(pi * t) ** 0.783;
        const top = size * (red ? 1.136 : 0.913) * Math.cos(pi * t);
        return [
          u + span * Math.sin(tau * s),
          h - top,
          v + span * Math.cos(tau * s),
        ];
      },
    );
    const stem = h + size * (red ? 1.126 : 0.918);
    oval(u, stem, v, 0.012, 0.012, 0.012, red ? 0x572615 : 0x6d7038, 0, 0, 4);
    for (let i = 0; i < 2; i++) {
      const turn = a + i * 2.49;
      panel(i === 0 ? 0x40712d : 0x829136, 2, 3, (s, t) => {
        const w = (s - 0.5) * 0.021 * Math.sin(pi * t);
        const d = 0.041 * t;
        return [
          u + d * Math.sin(turn) - w * Math.cos(turn),
          stem + 0.006 * Math.sin(t * pi) - 0.009 * t * t,
          v + d * Math.cos(turn) + w * Math.sin(turn),
        ];
      });
    }
  }
}
