import { mix, panel, footprint, oval, tau, type XYZ } from "./insideCraft";
import { pi } from "./art";

// A scored whole carp lying on one side, with the head towards -X.
// Sections give the longitudinal position, back and belly widths, height
// and the bend of the spine. The fins and knife cuts use this same surface.
const body = [
  [-0.268, 0.003, 0.004, 0.004, -0.028],
  [-0.251, 0.022, 0.021, 0.018, -0.025],
  [-0.221, 0.044, 0.037, 0.033, -0.018],
  [-0.189, 0.057, 0.046, 0.041, -0.009],
  [-0.149, 0.068, 0.057, 0.046, 0.002],
  [-0.101, 0.078, 0.071, 0.049, 0.012],
  [-0.047, 0.082, 0.079, 0.046, 0.018],
  [0.012, 0.077, 0.074, 0.043, 0.016],
  [0.069, 0.061, 0.064, 0.039, 0.009],
  [0.119, 0.043, 0.047, 0.031, -0.004],
  [0.159, 0.026, 0.024, 0.019, -0.018],
  [0.189, 0.018, 0.018, 0.012, -0.024],
  [0.203, 0.012, 0.013, 0.009, -0.026],
];
export function steamedCarp(x: number, y: number, z: number) {
  footprint(x, y + 0.023, z, 0.497, 0.232, 0x602813);
  const skin = (a: number, t: number, rise = 0): XYZ => {
    const n = t * (body.length - 1);
    const k = Math.min(body.length - 2, Math.floor(n));
    const value = (i: number) => mix(body[k][i], body[k + 1][i], n - k);
    const s = Math.sin(a);
    const c = Math.cos(a);
    const h = value(3);
    return [
      x + value(0),
      y + 0.031 + (0.841 + c) * h + rise,
      z + value(4) + s * value(s < 0 ? 1 : 2),
    ];
  };
  panel(
    (u, t) => {
      const a = u * tau;
      const shadow = Math.sin(a);
      const lit = Math.cos(a);
      if (lit < -0.12) return 0x6d3018;
      if (t < 0.296) return lit > 0.65 ? 0xbd8b50 : 0x8b4922;
      if (shadow < -0.83) return 0x783d25;
      if (shadow > 0.825) return 0xc88c58;
      const scales = (Math.round(14 * u) + Math.round(12 * t)) % 3;
      return [0xd49c57, 0xb87335, 0xcf8742][scales];
    },
    14,
    12,
    (u, t) => skin(tau * u, t),
  );
  // Fan-shaped, split tail and the ribbed dorsal fin.
  panel(
    (u, t) => (Math.round(u * 18) % 2 === 0 ? (t > 0.8 ? 0xb16428 : 0x95512b) : 0xd58943),
    18,
    3,
    (u, t) => {
      const v = 2 * u - 1;
      const h = Math.abs(v);
      const lift = 0.012 * Math.sin(pi * t) + 0.004 * Math.cos(8 * pi * v) * t;
      return [
        x + 0.157 + t * (0.056 + 0.053 * h),
        y + 0.047 + lift,
        z - 0.016 - 0.014 * t + v * (0.023 + t * 0.034),
      ];
    },
  );
  panel(
    (u, t) => (t > 0.64 ? 0xaa602d : Math.round(u * 16) % 2 === 0 ? 0xc27839 : 0x8b4924),
    16,
    2,
    (u, t) => {
      const q = skin(-1.363, 0.357 + 0.399 * u, 0.002);
      return [
        q[0] + 0.042 * t,
        q[1] + 0.009 * t,
        q[2] - 0.032 * t * Math.sin(pi * u) ** 0.391,
      ];
    },
  );
  panel(
    (u) => (Math.round(8 * u) % 2 === 0 ? 0xa3582e : 0xd48e49),
    8,
    2,
    (u, t) => {
      const q = skin(0.351 + 0.651 * u, 0.284, 0.004);
      return [
        q[0] + 0.078 * t,
        q[1] - 0.014 * t,
        q[2] + 0.026 * t + 0.014 * Math.sin(pi * u) * t,
      ];
    },
  );
  // A gill plate, eye and open lower lip.
  panel(0x633018, 8, 1, (u, t) => skin(
      mix(-1.187, 1.07, u),
      0.234 + 0.045 * Math.sin(u * pi) + 0.009 * t,
      0.00171,
    ),);
  const eye = skin(-0.436, 0.157, 0.0011);
  oval(...eye, 0.032, 0.013, 0.031, 0xdcbd77, 0, 0, 8);
  oval(
    eye[0] - 0.0027,
    eye[1] + 0.0038,
    eye[2],
    0.019,
    0.013,
    0.021,
    0x301b11,
    0,
    0,
    7,
  );
  oval(
    eye[0] - 0.005,
    eye[1] + 0.0092,
    eye[2] + 0.003,
    0.005,
    0.003,
    0.006,
    0xf0d7a5,
    0,
    0,
    5,
  );
  panel(0x622919, 4, 1, (u, t) => skin(0.121 + 1.121 * u, 0.018 + 0.097 * u + 0.013 * t, 0.0021),);
  // Narrow cuts reveal pale flesh below the caramelised skin.
  for (let i = 0; i < 5; i++) {
    const q = 0.329 + 0.087 * i;
    panel(
      (u, t) => (t < 0.43 ? 0x77331d : t > 0.72 ? 0xa7572e : 0xf1cb9e),
      7,
      3,
      (u, t) => {
        const w = Math.sin(pi * u) ** 0.449;
        return skin(
          -1.19 + 2.139 * u,
          q + 0.071 * u + 0.021 * t * w,
          0.0027 + 0.002 * w,
        );
      },
    );
  }
  for (let i = 0; i < 13; i++) {
    const a = 0.488 * i;
    const px = -0.036 + 0.12 * Math.cos(a);
    const pz = -0.008 + 0.094 * Math.sin(a);
    oval(
      x + px,
      y + 0.031,
      z + pz,
      0.047,
      0.018,
      0.017,
      i % 2 ? 0x52772d : 0xb53118,
      1.73 * i,
      0,
      5,
    );
  }
  // Slivers of ginger, scallion and chilli. Their curves follow the steam.
  for (let i = 0; i < 14; i++) {
    const q = 0.349 + 0.212 * Math.abs(Math.sin(i * 1.61));
    const w = 0.004 + 0.003 * Math.sin(i * 2.111);
    const phase = 2.371 * i;
    const color = [0x729735, 0xdcb258, 0x4d7c28, 0xc1351b][i % 4];
    panel(color, 1, 6, (u, t) => {
      const a =
        0.43 * Math.sin(phase + t * 2.31) + 0.078 * Math.sin(4 * pi * t);
      const v = skin(a, q + 0.173 * t, 0.003 + 0.003 * (i % 5));
      return [v[0], v[1] + 0.009 * Math.sin(t * pi), v[2] + (u - 0.5) * w];
    });
  }
}
