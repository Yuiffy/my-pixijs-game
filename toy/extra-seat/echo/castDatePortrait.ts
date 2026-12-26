import {
  blend,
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
import { enamel, glint, iris, kohl, lip, metal, porcelain, type Loom } from "./castSurface";
import { passerBy } from "./castDateStyle";
import { appointmentHair } from "./castDateHair";

// Millimetres from the eyeline. Separate cheek, mandible and chin sections
// let each profile read in a three-quarter view as well as straight on.
const faces = [
  {
    chin: 101,
    jaw: 48,
    cheek: 75,
    temple: 83,
    bridge: 6.9,
    span: 34.4,
    wide: 21.4,
    lid: 8.9,
    tilt: 2.64,
    arch: 5.9,
    lip: 18.8,
    rose: 0xba4751,
    base: 0xffdfca,
  },
  {
    chin: 89,
    jaw: 57,
    cheek: 83,
    temple: 87,
    bridge: 4.23,
    span: 35.8,
    wide: 21.1,
    lid: 11.4,
    tilt: 0.58,
    arch: 3.8,
    lip: 16.5,
    rose: 0xaf5241,
    base: 0xffd5ba,
  },
  {
    chin: 96,
    jaw: 54,
    cheek: 78,
    temple: 84,
    bridge: 5.2,
    span: 34.6,
    wide: 20.8,
    lid: 9.54,
    tilt: -0.81,
    arch: 6.4,
    lip: 18.1,
    rose: 0xa83a40,
    base: 0xffdfd0,
  },
  {
    chin: 91,
    jaw: 78,
    cheek: 96,
    temple: 91,
    bridge: 4.5,
    span: 36.9,
    wide: 18.6,
    lid: 7.82,
    tilt: 0.66,
    arch: 3.07,
    lip: 18.6,
    rose: 0x9d5144,
    base: 0xf8cbb0,
    full: true,
  },
];
type Features = (typeof faces)[number];
type Surface = (x: number, y: number, cosine?: number) => number;
function shape(f: Features) {
  const sections = [
    [-f.chin, 0.3, 70, 68, 67],
    [-f.chin + 4, f.full ? 27 : 18, 79, 52, 31],
    [-f.chin + 10, f.full ? 46 : 33, 83, 39, 19],
    ...(f.full ? [[-f.chin + 18, 63, 85, 24, -9] as const] : []),
    [-f.chin * 0.68, f.jaw, 86, 15, -27],
    [-f.chin * 0.51, mix(f.jaw, f.cheek, 0.55), 89, 4, -54],
    [-31, f.cheek, 92, -5, -82],
    [-10, mix(f.cheek, f.temple, 0.74), 94, -6, -97],
    [9, f.temple, 96, -6, -105],
    [32, f.temple, 97, -6, -107],
    [53, f.temple - 2, 94, -6, -103],
    [76, 79, 85, -6, -95],
    [96, 64, 67, -6, -79],
    [110, 46, 46, -7, -57],
    [121, 25, 25, -8, -39],
    [124, 0.2, -8, -8, -8],
  ] as const;
  const radius = (y: number) => profile(y, sections);
  const plane: Surface = (x, y, arc) => {
    const a = Math.abs(x);
    const c = arc ?? Math.sqrt(clamp(1 - (x / radius(y)) ** 2));
    const center = profile(y, sections, 3);
    if (c < 0) return center + c * (center - profile(y, sections, 4));
    const nose = (f.bridge * gauss(y, -19, 23) + 5.8 * gauss(y, -31, 8.7)) * gauss(x, 0, f.full ? 9.4 : 6.8);
    const cheek = f.full
      ? gauss(y, -33, 25) * gauss(a, 54, 32) * 3.05
      : gauss(y, -22, 16) * gauss(a, 45, 26);
    const socket = gauss(y, 3, 14) * gauss(a, f.span, 22);
    const mouth = gauss(y, -0.573 * f.chin, 10) * gauss(a, 0, 24);
    const lift = 2.25 * gauss(y, -34, 4.3) * gauss(a, 6.4, 3.8);
    return (
      center +
      (profile(y, sections, 2) - center) * c ** mix(0.71, 0.98, smooth((-y - 34) / 48)) +
      c * (nose + lift + cheek * 2.62 - socket * 2.3 + mouth * 1.7)
    );
  };
  return { plane, radius };
}

function eye(m: Loom, r: Rig, f: Features, plane: Surface, s: number, h: number, color: number) {
  const edge = (u: number, upper: boolean) => {
    const k = 2 * u - 1;
    const thickness = clamp(1 - k * k) ** 0.699;
    return {
      x: f.span + k * f.wide,
      y: f.tilt * k - 0.82 + (upper ? 1.079 : -0.89) * f.lid * thickness + 0.54 * k * k,
    };
  };
  const socket = (x: number, y: number, layer: number) => {
    const bulge = 3.16 * clamp(1 - ((x - f.span) / 24) ** 2 - ((y - 1) / 19) ** 2);
    return { x: s * x * 0.001, y: y * 0.001, z: (plane(x, y) + bulge + layer - 91) * 0.001 };
  };
  m.patch(r.eyes, 0xfff7ee, iris, 28, 12, (u, v) => {
    const { x, y } = edge(u, false);
    const yy = mix(y, edge(u, true).y, v);
    const size = 7.22 + 0.408 * f.lid;
    return { ...socket(x, yy, 1.42), u: (s * (x - f.span + 1)) / size, v: (yy - 0.28) / size };
  });
  for (const upper of [false, true]) {
    m.patch(r.eyes, upper ? 0x2e161d : 0x8a473e, kohl, 31, 4, (u, v) => {
      const { x, y } = edge(u, upper);
      const w =
        0.21 +
        Math.sin(pi * u) ** 0.61 * (upper ? 3.71 : 1.15) * (0.35 + u) +
        Number(upper) * 1.56 * u ** 5;
      const yy = y + (upper ? 1 : -1) * w * (v - 0.26) * (f.full ? 0.68 : 1);
      return {
        ...socket(x, yy, 2.05),
        v: ((u - 0.5) ** 2 * 10 - 2.45 + (v - 0.5) * w) * 0.001,
        shade: 1.31 - 0.71 * u,
      };
    });
    m.patch(r.head, upper ? 0xc98169 : 0xf0a68a, porcelain, 24, 2, (u, v) => {
      const { x, y } = edge(0.075 + 0.869 * u, upper);
      const yy = y + (upper ? 5.4 : -3.1) + (v - 0.5) * Math.sin(pi * u) * 1.11;
      return { x: s * x * 0.001, y: h + yy * 0.001, z: (plane(x, yy) + 0.67) * 0.001 };
    });
  }
  for (let i = 0; i < (f.full ? 0 : 3); i++) {
    const a = edge(0.914 - i * 0.071, true);
    m.patch(r.eyes, 0x351e23, kohl, 8, 2, (u, v) => {
      const x = a.x + (8.34 - 1.77 * i) * u;
      const y = a.y + u * u * (5 + 0.56 * i) + (v - 0.27) * (3.27 - i * 0.72) * (1 - u);
      return { ...socket(x, y, 2.19 + 2.2 * u), v: 0.001 * (1 + 1.8 * u * u + v * (1 - u)) };
    });
  }
  m.patch(r.head, color, kohl, 26, 4, (u, v) => {
    const x = f.span - 21 + u * 47;
    const y =
      20.1 +
      f.arch * Math.sin(pi * u * 0.94) +
      f.tilt * u -
      3.6 * u * u +
      (v - 0.5) * Math.sin(pi * u) ** 0.38 * (6.4 - 4.3 * u);
    return {
      x: s * x * 0.001,
      y: h + y * 0.001,
      z: (plane(x, y) + 0.882) * 0.001,
      v: 0,
      shade: 0.98 + 1.72 * (1 - u) ** 5 + 0.44 * v,
    };
  });
}

function smile(m: Loom, r: Rig, f: Features, plane: Surface, h: number) {
  for (const band of [-1, 0, 1]) {
    m.patch(
      r.head,
      f.rose,
      lip,
      32,
      6,
      (u, v) => {
        const k = 2 * u - 1;
        const a = Math.abs(k);
        const full = 1 - k * k;
        const x = k * f.lip;
        const depth = band === 1 ? 1.76 + 1.29 * gauss(a, 0.29, 0.212) : 4.07;
        const center = -f.chin * 0.573 + 2.04 * k * k + 0.58 * gauss(k, 0, 0.29);
        const y = center + full * (band === 0 ? (v - 0.5) * 1.03 : band * (0.331 + depth * v));
        const z = plane(x, y) + 0.97 + full * (band === 0 ? 0.27 : 0.73 + 0.738 * Math.sin(pi * v));
        const color =
          band === 0
            ? blend(0xa83f45, 0x652133, v)
            : blend(band === 1 ? f.rose : blend(f.rose, 0xffac8d, 0.54), f.base, 0.78 * v * v);
        return {
          x: x * 0.001,
          y: h + y * 0.001,
          z: z * 0.001,
          color,
          weight: full * (band === 0 ? 1 - v : band === 1 ? 0 : 1 - 0.27 * v),
          u: a,
          v: band,
        };
      },
      false,
      r.jaw,
    );
  }
}

function glasses(m: Loom, r: Rig, h: number) {
  const b = r.head;
  const bridge = 0xb27d4d;
  const at = (x: number, y: number, z: number): XYZ => [0.001 * x, h + y * 0.001, 0.001 * z];
  for (const s of [-1, 1]) {
    // A narrow lower wire, thicker tortoiseshell brow, two small hinges.
    m.patch(
      b,
      bridge,
      metal,
      50,
      7,
      (u, v) => {
        const a = u * tau;
        const q = v * tau;
        const up = smooth(3.3 * Math.cos(a));
        const w = 1.22 + 1.12 * up;
        const x = 36 + (29.4 + w * Math.cos(q)) * Math.sin(a);
        const y = -1.6 + (25.1 + w * Math.cos(q)) * Math.cos(a);
        const z = 109.2 - x * 0.104 - w * Math.sin(q);
        const color = blend(bridge, blend(0x3b2124, 0x71432a, 0.5 + 0.45 * Math.cos(21 * a)), up);
        return { x: s * x * 0.001, y: h + y * 0.001, z: z * 0.001, color };
      },
      true,
    );
    m.strand(
      b,
      0x532a29,
      enamel,
      [at(s * 65, 4, 102), at(s * 75, 5, 99), at(s * 80, 6, 75), at(s * 91, 8, 18), at(s * 92, 0, -7)],
      0.00245,
    );
    m.ell(b, bridge, metal, at(s * 71, 5, 102), [0.0038, 0.0024, 0.0018], 8, 6);
    // Transparent lens, indicated by a single curved white reflection.
    m.strand(
      b,
      0xfef2c9,
      glint,
      [
        [...at(s * 15, 6, 108), 0.00012],
        [...at(s * 19, 12, 108), 0.00054],
        [...at(s * 23, 15, 107), 0.0001],
      ],
      0.0004,
    );
  }
  m.strand(
    b,
    bridge,
    metal,
    [at(-8, 3, 108), at(-4, 6, 110), at(0, 6.5, 111), at(4, 6, 110), at(8, 3, 108)],
    0.0017,
  );
}

export function datePortrait(m: Loom, r: Rig, p: Person) {
  const f = faces[p.i - 4];
  const h = r.eyes.rest.y;
  const { plane, radius } = shape(f);
  const ear = p.chen ? 0.096 : 0.084;
  m.patch(
    r.head,
    f.base,
    porcelain,
    90,
    73,
    (u, v) => {
      const c = Math.cos(u * tau);
      const y = mix(-f.chin, 124, v);
      const x = radius(y) * Math.sin(u * tau);
      const a = Math.abs(x);
      const front = smooth(c * 3.7);
      const blush = p.chen
        ? gauss(a, 55, 29) * gauss(y, -29, 19)
        : gauss(a, 47, 25) * gauss(y, -22, 14);
      const shadeBelow = gauss(a, 35, 24) * gauss(y, 11, 11) + 0.74 * gauss(x, 0, 8) * gauss(y, -36, 4);
      let color = blend(
        f.base,
        0xec8477,
        front * (0.42 * blush + 0.21 * gauss(x, 0, 9) * gauss(y, -31, 6)),
      );
      color = blend(
        color,
        0xb45b52,
        front * (0.373 * shadeBelow + 0.155 * gauss(x, 0, 14) * gauss(y, -0.678 * f.chin, 3.5)),
      );
      color = blend(
        color,
        0xd5836f,
        0.33 * smooth((y - 28) / 31) + 0.265 * smooth((-y - 71) / 24) + 0.35 * (1 - front),
      );
      return {
        x: x * 0.001,
        y: h + y * 0.001,
        z: plane(x, y, c) * 0.001,
        color,
        weight: 0.64 * smooth((-y - 58) / 26) * smooth(c + 0.38),
      };
    },
    true,
    r.jaw,
  );
  for (const s of [-1, 1]) {
    eye(m, r, f, plane, s, h, shade(p.hair, 1.26));
    m.ell(
      r.head,
      blend(f.base, 0xd96950, 0.256),
      porcelain,
      [s * ear, h - 0.014, 0.003],
      [0.012, 0.023, 0.0089],
      16,
      10,
      -0.26,
      -s * 0.21,
    );
    m.ell(
      r.head,
      0xd68c77,
      porcelain,
      [s * (ear + 0.003), h - 0.012, 0.01],
      [0.006, 0.013, 0.004],
      12,
      8,
      -0.22,
      -s * 0.17,
    );
    m.ell(
      r.head,
      0xd58670,
      porcelain,
      [s * 0.0056, h - 0.036, plane(5.6, -36) * 0.001 + 0.00028],
      [0.0014, 0.00063, 0.00049],
      8,
      5,
    );
    if (p.i === passerBy) {
      m.loop(r.head, 0xf3c178, metal, [s * 0.088, h - 0.037, 0.024], 0.0066, 0.011, 0.0018, true, 20);
      m.ell(r.head, 0x549a80, enamel, [s * 0.088, h - 0.052, 0.024], [0.005, 0.008, 0.0048]);
    } else if (p.chen) {
      m.ell(r.head, 0xcc9358, metal, [s * 0.101, h - 0.031, 0.014], [0.0058, 0.0058, 0.004]);
      m.ell(r.head, 0x83af99, enamel, [s * 0.101, h - 0.031, 0.017], [0.0047, 0.0047, 0.003]);
    } else m.ell(
        r.head,
        p.i === 4 ? 0xffebbe : 0xc3d1d4,
        p.i === 4 ? enamel : metal,
        [s * 0.088, h - 0.03, 0.016],
        [0.005, 0.005, 0.004],
      );
  }
  if (p.i === 5) {
    glasses(m, r, h);
    for (let i = 0; i < 15; i++) {
      const x = 56 * Math.cos(i * 2.234);
      const y = -21 + 4.4 * Math.sin(i * 1.92);
      const size = 0.00062 + 0.00045 * (1 + Math.cos(i * 7.47));
      m.ell(
        r.head,
        0xd39770,
        porcelain,
        [x * 0.001, h + y * 0.001, plane(x, y) * 0.001 + 0.00044],
        [size, size * 0.82, 0.00036],
        6,
        4,
      );
    }
  }
  if (p.chen) {
    // Soft under-chin plane with a shallow crease. Anchor the lower edge
    // to the neck while her jaw follows the line she is speaking.
    m.spindle(r.head, 0xedb597, porcelain, [
      [h - 0.118, 0.041, 0.043, 0.005],
      [h - 0.101, 0.055, 0.052, 0.012],
      [h - 0.091, 0.061, 0.062, 0.013],
      [h - 0.073, 0.067, 0.072, 0.005],
      [h - 0.047, 0.074, 0.073, 0.002],
    ], {
      cols: 40,
      rows: 21,
      alternate: r.jaw,
      alter(q, a, y, t) {
        q.shade = 0.85 - 0.22 * gauss(y, h - 0.087, 0.006);
        q.weight = 0.48 * smooth(t * 2.1) * smooth(Math.cos(a) * 2);
      },
    });
    m.ell(
      r.head,
      0x845043,
      porcelain,
      [0.048, h - 0.046, (plane(48, -46) + 0.58) * 0.001],
      [0.00165, 0.00156, 0.001],
      9,
      6,
    );
  }
  smile(m, r, f, plane, h);
  appointmentHair(m, r, p);
}
