import { blend, clamp, gauss, mix, pi, profile, smooth, tau, type Person, type Rig } from "./castBody";
import { enamel, glint, iris, kohl, lip, metal, porcelain, type Loom } from "./castSurface";
import { linHair } from "./linHair";

// Portrait measurements in mm, measured from the eye line. Each row is
// height, half-width, front, centre of the section, back. Keep a little
// depth behind the point of the chin so a tilted profile still reads.
const sections = [
  [-96, 1, 71, 68, 65],
  [-93, 16, 78, 58, 38],
  [-87, 28, 83, 47, 21],
  [-78, 41, 84, 30, 1],
  [-65, 54, 86, 17, -26],
  [-51, 66, 89, 5, -52],
  [-32, 76, 92, -4, -81],
  [-14, 82, 94, -6, -96],
  [5, 85, 95, -6, -103],
  [24, 86, 97, -6, -108],
  [51, 85, 95, -6, -105],
  [75, 80, 86, -6, -94],
  [94, 67, 69, -6, -80],
  [110, 47, 46, -7, -58],
  [119, 29, 29, -8, -41],
  [124, 1, -8, -8, -8],
] as const;

function planeAt(x: number, y: number, arc?: number) {
  const a = Math.abs(x);
  const c = arc ?? Math.sqrt(Math.max(0, 1 - (a / profile(y, sections)) ** 2));
  const center = profile(y, sections, 3);
  if (c < 0) return center - (profile(y, sections, 4) - center) * c;
  const nose = (4.85 * gauss(y, -17, 22) + 5.88 * gauss(y, -30.4, 8.9)) * gauss(x, 0, 6.6);
  const ala = 2.45 * gauss(a, 6, 3.9) * gauss(y, -34, 5);
  const eye = gauss(a, 35, 21) * gauss(y, 3, 14);
  const cheek = gauss(a, 43, 25) * gauss(y, -24, 14);
  const lips = gauss(x, 0, 24) * gauss(y, -56, 10);
  const side = mix(0.72, 0.99, smooth((-y - 37) / 39));
  return (
    center +
    (profile(y, sections, 2) - center) * c ** side +
    c * (nose + ala - 2.7 * eye + 2.7 * cheek + 1.75 * lips)
  );
}

function complexion(x: number, y: number, arc: number) {
  const a = Math.abs(x);
  const front = smooth(arc * 3);
  const rouge = gauss(a, 46, 21) * gauss(y, -20, 12);
  const cheek = gauss(a, 53, 32) * gauss(y, -21, 26);
  const socket = gauss(a, 35, 24) * gauss(y, 10, 10);
  const nose = gauss(x, 0, 8) * gauss(y, -32, 5);
  const shadow = gauss(x, 0, 7.2) * gauss(y, -36, 3.6);
  const below = gauss(x, 0, 14) * gauss(y, -65, 3);
  let c = blend(0xffe2d5, 0xf69a97, front * (cheek * 0.22 + rouge * 0.237 + nose * 0.19));
  c = blend(c, 0xb65c59, front * (shadow * 0.225 + below * 0.183 + socket * 0.46));
  c = blend(c, 0xe89583, 0.38 * smooth((y - 22) / 26) + 0.28 * smooth((-y - 72) / 24));
  return blend(c, 0xae5341, 0.38 * (1 - front));
}

// The pupil is evaluated on the curved eye surface. The lids compress
// with the eye bone, while the shader clips the iris instead of squashing it.
function eyes(m: Loom, r: Rig, sign: number, h: number) {
  const edge = (u: number, high: boolean) => {
    const k = u * 2 - 1;
    const x = 35.3 + k * 21.3;
    const a = Math.max(0, 1 - k * k) ** 0.71;
    const y = (high ? 11.33 : -9.55) * a + 1.42 * k - 1.04 + k * k * 0.76;
    return { x, y };
  };
  function point(x: number, y: number, layer: number) {
    const bulge = 3.6 * clamp(1 - ((x - 35) / 24) ** 2 - ((y - 1) / 18) ** 2);
    return { x: sign * x * 0.001, y: y * 0.001, z: (planeAt(x, y) + bulge + layer - 91) * 0.001 };
  }
  m.patch(r.eyes, 0xfff7f1, iris, 30, 12, (u, v) => {
    const { x, y } = edge(u, false);
    const yy = mix(y, edge(u, true).y, v);
    return { ...point(x, yy, 1.22), u: (sign * (x - 34.3)) / 11.73, v: (yy - 0.22) / 11.7 };
  });
  for (const high of [true, false]) {
    m.patch(r.eyes, high ? 0x341b27 : 0x8a4c4c, kohl, 32, 3, (u, v) => {
      const { x, y } = edge(u, high);
      const f = Math.sin(pi * u) ** 0.51;
      const w = high ? 0.15 + 3.2 * f * (0.35 + u) + 1.9 * u ** 5 : 0.18 + 1.18 * f * (0.29 + u);
      const yy = y + (high ? 1 : -1) * (v - 0.27) * w;
      const shut = (u - 0.5) ** 2 * 11 - 2.9 + (v - 0.5) * w;
      return { ...point(x, yy, 1.94), v: shut * 0.001, shade: high ? 1.3 - u * 0.7 : 1.5 - u * 0.68 };
    });
  }
  for (const [at, tip, rise, thick] of [
    [0.91, 6.3, 4.8, 3.7],
    [0.83, 5.7, 7, 2.5],
    [0.74, 4.1, 6, 1.55],
  ]) {
    const start = edge(at, true);
    m.patch(r.eyes, 0x311923, kohl, 8, 2, (u, v) => {
      const x = mix(start.x, 56 + tip - (0.91 - at) * 69, u);
      const y = start.y + (v - 0.3) * thick * (1 - u) + rise * u * u - 1.26 * u;
      return {
        ...point(x, y, 2.23 + 1.54 * u),
        v: (0.1 + rise * u * u * 0.55 + (v - 0.5) * thick * (1 - u)) * 0.001,
      };
    });
  }
  for (const high of [false, true]) {
    m.patch(r.head, high ? 0xc0796c : 0xf2aaa0, porcelain, 22, 2, (u, v) => {
      const { x, y } = edge(0.09 + 0.86 * u, high);
      const yy = y + (high ? 5.2 : -3.4) + Math.sin(u * pi) * (v - 0.5) * (high ? 1.11 : 1.36);
      return { x: sign * x * 0.001, y: h + yy * 0.001, z: (0.6 + planeAt(x, yy)) * 0.001 };
    });
  }
  m.patch(r.head, 0x53343d, kohl, 24, 4, (u, v) => {
    const x = 13.3 + u * 47;
    const y =
      21.5 +
      4.65 * Math.sin(u * pi * 0.93) -
      2.8 * u * u +
      3.77 * (v - 0.5) * Math.sin(pi * u) ** 0.42 * (1.37 - 0.94 * u);
    return {
      x: sign * x * 0.001,
      y: h + y * 0.001,
      z: (planeAt(x, y) + 0.87) * 0.001,
      v: 0,
      shade: 1 + 2.4 * (1 - u) ** 3 + 0.51 * v,
    };
  });
}

function smile(m: Loom, r: Rig, h: number) {
  // Both edges of the smile move with the jaw. A thin inner patch keeps
  // the lips closed at rest and reveals the mouth on voiced syllables.
  for (const band of [-1, 0, 1]) {
    m.patch(
      r.head,
      band === 0 ? 0x662732 : band === 1 ? 0xc35b61 : 0xf18981,
      lip,
      34,
      6,
      (u, v) => {
        const f = u * 2 - 1;
        const a = Math.abs(f);
        const shape = 1 - a * a;
        const x = 17.3 * f;
        const center = -54.38 + 2.31 * f * f + 0.55 * gauss(f, 0, 0.31);
        const w = band === 1 ? 1.72 + 1.12 * gauss(a, 0.27, 0.21) : 4.16;
        const y = center + (band === 0 ? (v - 0.5) * 0.96 : band * (0.35 + v * w)) * shape;
        const z = planeAt(x, y) + 0.79 + shape * (band === 0 ? 0.34 : 0.67 + 0.86 * Math.sin(v * pi));
        const tint =
          band === 0
            ? blend(0x75293a, 0xb9424e, 1 - v)
            : blend(band === 1 ? 0xc36065 : 0xf48583, 0xffcdbc, v * v * 0.8);
        return {
          x: x * 0.001,
          y: h + y * 0.001,
          z: z * 0.001,
          u: a,
          v: band,
          color: tint,
          weight: shape * (band === 0 ? 1 - v : band === 1 ? 0 : 1 - 0.21 * v),
        };
      },
      false,
      r.jaw,
    );
  }
}

export function linPortrait(m: Loom, r: Rig, p: Person) {
  const h = r.eyes.rest.y;
  m.patch(
    r.head,
    0xffdac1,
    porcelain,
    94,
    76,
    (u, v) => {
      const arc = Math.cos(u * tau);
      const y = mix(-96, 124, v);
      const x = profile(y, sections) * Math.sin(u * tau);
      return {
        x: x * 0.001,
        y: h + y * 0.001,
        z: planeAt(x, y, arc) * 0.001,
        color: complexion(x, y, arc),
        weight: 0.68 * smooth((-y - 59) / 29) * smooth(arc + 0.38),
      };
    },
    true,
    r.jaw,
  );
  for (const s of [-1, 1]) {
    eyes(m, r, s, h);
    m.ell(
      r.head,
      0xffc1a7,
      porcelain,
      [s * 0.083, h - 0.013, 0.004],
      [0.012, 0.023, 0.009],
      16,
      12,
      -0.2,
      s * -0.24,
    );
    m.ell(
      r.head,
      0xe1917f,
      porcelain,
      [s * 0.086, h - 0.011, 0.011],
      [0.006, 0.012, 0.004],
      12,
      8,
      -0.1,
      s * -0.21,
    );
    m.ell(
      r.head,
      0xe69c8b,
      porcelain,
      [s * 0.0054, h - 0.036, planeAt(5.4, -36) * 0.001 + 0.00014],
      [0.00138, 0.00052, 0.00045],
      10,
      6,
      0,
      s * 0.24,
    );
    const at = s * 0.086;
    m.ell(r.head, 0xeeb96e, metal, [at, h - 0.029, 0.014], [0.0035, 0.0035, 0.0033]);
    m.strand(
      r.head,
      0xe7a956,
      metal,
      [
        [at, h - 0.03, 0.014],
        [at * 1.035, h - 0.043, 0.019],
        [at * 1.02, h - 0.049, 0.021],
      ],
      0.00094,
    );
    m.ell(r.head, 0xffe3c9, enamel, [at * 1.02, h - 0.052, 0.021], [0.0048, 0.0062, 0.0048], 14, 9);
    m.ell(r.head, 0xfff5e4, glint, [at * 1.02 - 0.0019, h - 0.05, 0.025], [0.001, 0.001, 0.00088]);
  }
  m.patch(r.head, 0xfff6ea, porcelain, 10, 4, (u, v) => {
    const x = u * 4.6 - 3.2;
    const y = -29.33 + (v - 0.5) * 2.19 * Math.sin(pi * u);
    return { x: x * 0.001, y: h + y * 0.001, z: (planeAt(x, y) + 0.36) * 0.001 };
  });
  smile(m, r, h);
  linHair(m, r, p, h);
}
