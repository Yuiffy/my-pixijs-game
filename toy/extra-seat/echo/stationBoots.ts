import * as T from "three";
import { paint, pi, scene, vec } from "./art";
import { ground } from "./plan";
import { furnishing, type Furnishing } from "./reunionFurniture";
import type { Play } from "./play";

type Point = [number, number, number];
const { sin, cos, abs } = Math;
const tau = 2 * pi;
const ease = T.MathUtils.smoothstep;

// The shutter looks straight over the toes. Keep the grain about four
// millimetres wide on the shoe, instead of scaling it with the panel.
function twill() {
  const fabric = paint(128, 128, (c) => {
    c.fillStyle = "#dbdee3";
    c.fillRect(0, 0, 128, 128);
    for (let y = -1; y < 17; y++) {
      for (let x = -1; x < 13; x++) {
        const a = x * 12.8 + (y % 2) * 6.4;
        const b = y * 8;
        c.fillStyle = "#4f575f";
        c.beginPath();
        c.ellipse(a, b, 4.72, 2.86, -0.75, 0, tau);
        c.fill();
        c.lineWidth = 2.41;
        c.strokeStyle = "#f7f4ef";
        c.beginPath();
        c.moveTo(a - 4, b - 5);
        c.lineTo(a - 6, b + 2);
        c.lineTo(a + 3, b + 4);
        c.stroke();
      }
    }
  });
  fabric.wrapS = T.RepeatWrapping;
  fabric.wrapT = T.RepeatWrapping;
  return fabric;
}

function panel(cols: number, rows: number, point: (s: number, t: number) => Point, width = 1, length = 1) {
  const geo = new T.PlaneGeometry(1, 1, cols, rows);
  const { position, uv } = geo.attributes;
  for (let i = 0; i < position.count; i++) {
    const s = uv.getX(i);
    const t = uv.getY(i);
    position.setXYZ(i, ...point(s, t));
    uv.setXY(i, s * width, t * length);
  }
  geo.computeVertexNormals();
  return geo;
}

function cord(path: Point[], r: number, n = 12) {
  const curve = new T.CatmullRomCurve3(path.map(([x, y, z]) => vec(x, y, z)));
  return new T.TubeGeometry(curve, n, r, 6);
}

// Heel through toe, in millimetres. Shape the last from the outside
// silhouette and instep, with a little more room around the big toe.
const last = [
  [-89, 2, 65],
  [-85, 22, 102],
  [-75, 39, 123],
  [-54, 51, 133],
  [-26, 55, 138],
  [12, 52, 143],
  [41, 52, 132],
  [74, 57, 115],
  [103, 62, 97],
  [133, 65, 82],
  [161, 63, 73],
  [182, 56, 69],
  [198, 46, 64],
  [211, 31, 57],
  [217, 17, 44],
  [219, 0.7, 34],
];
function profile(z: number, k: number) {
  const mm = z * 1000;
  const next = last.findIndex((p) => p[0] > mm);
  if (next < 0) return last[last.length - 1][k] * 0.001;
  if (!next) return last[0][k] * 0.001;
  const a = last[next - 1];
  const b = last[next];
  const t = (mm - a[0]) / (b[0] - a[0]);
  return 0.001 * T.MathUtils.lerp(a[k], b[k], t);
}

function shoe(rubber: Furnishing, knit: Furnishing, sign: number) {
  const bias = (z: number) => sign * (0.0055 * Math.sin(z * 22 + 0.234) - 0.008 * ease(z, 0.13, 0.221));
  const rocker = (z: number) => 0.013 * ease(z, 0.149, 0.229) + 0.004 * ease(-z, 0.063, 0.103);
  const side = (u: number, z: number, dy = 0): Point => {
    const y = 0.026 + rocker(z);
    const slope = Math.sqrt(Math.max(0, 1 - abs(u) ** 2.67));
    return [bias(z) + u * profile(z, 1), y + dy + slope * (Math.max(y, profile(z, 2)) - y), z];
  };
  // A rolled rubber edge and a narrow tread. The underside ends just
  // above the station floor (the common foot pivot is 16 mm high).
  const sole = (s: number, t: number): Point => {
    const a = s * tau;
    const z = 0.065 + cos(a) * 0.154;
    const width = profile(z, 1) * ease(1 - abs(cos(a)), 0, 0.002);
    const bulge = 1 + 0.03 * sin(pi * t) + 0.071 * (1 - t);
    const x = bias(z) + Math.sign(sin(a)) * width * bulge;
    return [x, rocker(z) - 0.0149 + t * 0.0415, 0.065 + (z - 0.065) * bulge];
  };
  for (const [start, end, color] of [
    [0, 0.19, 0x253238],
    [0.19, 0.32, 0xa7a090],
    [0.32, 0.78, 0xf1ecd7],
    [0.78, 0.87, 0xc2c0b6],
    [0.87, 1, 0xfff5df],
  ]) {
    rubber.add(
      panel(80, 2, (s, t) => sole(s, start + t * (end - start))),
      color,
      0.036,
    );
  }
  knit.add(
    panel(58, 28, (s, t) => side(2 * t - 1, -0.089 + s * 0.308), 6.35, 3.21),
    0x516776,
    0.006,
  );
  // Scuff guard, topstitching, and the two suede panels above the sole.
  const toe = (u: number) => 0.193 - 0.051 * u ** 2;
  rubber.add(
    panel(12, 38, (s, t) => {
      const u = t * 2 - 1;
      return side(u, T.MathUtils.lerp(toe(u), 0.219, s), 0.0017);
    }),
    0x303d46,
    0.015,
  );
  const piping: Point[] = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 12 - 1;
    piping.push(side(u, toe(u) + 0.003, 0.0023));
  }
  rubber.add(cord(piping, 0.00079, 30), 0xacaba0, 0.019);
  function tongue(z: number, x: number, h: number): Point {
    return side(x / profile(z, 1), z, h);
  }
  knit.add(
    panel(
      20,
      12,
      (s, t) => tongue(0.022 + 0.119 * s, (t - 0.5) * 0.059, 0.0025 + sin(t * pi) * 0.0018),
      2.6,
      1.3,
    ),
    0x334653,
    0.004,
  );
  for (const s of [-1, 1]) {
    rubber.add(
      panel(26, 10, (u, v) => {
        const z = -0.08 + 0.244 * u;
        const inner = 0.348 + 0.59 * ease(u, 0.82, 1);
        return side(s * (inner + (1 - inner) * (s > 0 ? v : 1 - v)), z, 0.0027);
      }),
      0x2a343d,
      0.009,
    );
    const trim = Array.from({ length: 19 }, (_, i) => {
      return tongue(0.032 + i * 0.0061, s * (0.034 + i * 0.00034), 0.0033);
    });
    rubber.add(cord(trim, 0.00125, 20), 0x87918e, 0.021);
  }
  const lace = 0xc3bfaf;
  function holes(s: number, row: number, h: number) {
    return tongue(0.134 - 0.0183 * row, s * (0.0286 - 0.0014 * row), h);
  }
  for (let i = 0; i < 5; i++) {
    for (const s of [-1, 1]) {
      const [x, y, z] = holes(s, i, 0.0041);
      rubber.circlet(x, y, z, 0.00482, 0.00158, 0xb0a38b, pi / 2 + 0.37, -s * 0.33, 12);
      rubber.shape(x, y, z, 0.0092, 0.002, 0.0092, 0x101822);
      if (i === 4) continue;
      const overlap = s === sign ? 0.0027 : 0;
      const path: Point[] = [
        holes(s, i, 0.0052),
        tongue(z - 0.004, s * 0.016, 0.0082),
        tongue(z - 0.0096, 0, 0.0087 + overlap),
        tongue(z - 0.014, -s * 0.015, 0.0081),
        holes(-s, i + 1, 0.0058),
      ];
      rubber.add(
        cord(
          path.map(([u, v, w]) => [u, v - 0.0031, w - 0.001]),
          0.00377,
          8,
        ),
        0x121d24,
        0.002,
      );
      rubber.add(cord(path, 0.00273, 10), lace, 0.026);
    }
  }
  rubber.add(
    cord([holes(1, 0, 0.0057), tongue(0.132, 0, 0.0079), holes(-1, 0, 0.0057)], 0.00291),
    lace,
    0.019,
  );
  for (const s of [-1, 1]) {
    const a = 0.061 + 0.0035 * s * sign;
    const loop: Point[] = [
      holes(s, 4, 0.0052),
      [0, 0.143, a],
      [s * 0.023, 0.154, a + 0.007],
      [s * (0.045 + 0.004 * sign * s), 0.142, a + 0.011],
      [s * 0.037, 0.14, a + 0.017],
      [s * 0.019, 0.145, a + 0.012],
      [0, 0.147, a],
      [s * 0.011, 0.141, a + 0.019],
      [s * (0.028 + 0.003 * sign), 0.116, a + 0.029],
      [s * 0.041, 0.087, a + 0.028 + 0.007 * s],
    ];
    rubber.add(cord(loop, 0.00278, 28), 0xbcb3a2, 0.027);
  }
  rubber.shape(0, 0.147, 0.061, 0.019, 0.012, 0.014, 0xc5b89e);
  rubber.add(
    cord(
      [
        [-0.012, 0.139, 0.037],
        [0, 0.142, 0.036],
        [0.012, 0.139, 0.037],
      ],
      0.0027,
    ),
    0xc6674e,
    0.016,
  );
}

// A folded cuff casts a dark edge over the sock. Continue the same cloth
// up the shin so there is no horizontal seam at the bottom of the print.
function jeans(details: Furnishing, denim: Furnishing, mirror: number) {
  details.disk(0, 0.134, -0.015, 0.046, 0.079, 0x20242c, 24);
  function hem(a: number, h: number, rim = 0): Point {
    const wave = sin(3 * a + h * 14 + mirror) + 0.61 * cos(7 * a - h * 12);
    const pinch = 0.0048 * sin(h * 92 + 2.1 * wave) * Math.exp(-Math.max(0, h - 0.19) * 6);
    const r = 0.065 + rim + 0.0024 * wave + pinch + 0.012 * ease(h, 0.19, 0.56);
    const y = h + 0.0057 * wave + 0.0061 * cos(a);
    const z = -0.018 - 0.172 * (h - 0.15) + 0.013 * Math.sin(3 * h);
    return [r * sin(a), y, z + r * 1.047 * cos(a)];
  }
  denim.add(
    panel(38, 28, (s, t) => hem(s * tau, 0.157 + 0.944 * t ** 1.65), 8.2, 17.8),
    0x343e4b,
    0.008,
  );
  denim.add(
    panel(38, 6, (s, t) => hem(s * tau, 0.142 + 0.041 * t, 0.004 + 0.002 * sin(pi * t)), 8.2, 0.81),
    0x49535e,
    0.01,
  );
  details.add(
    panel(38, 1, (s, t) => hem(s * tau, 0.183, -0.005 + 0.009 * (1 - t))),
    0x202733,
    0.007,
  );
  for (const h of [0.143, 0.177]) {
    const edge = Array.from({ length: 43 }, (_, i) => hem((i * tau) / 42, h, 0.0046));
    details.add(cord(edge, 0.0016, 44), h < 0.17 ? 0x222831 : 0x525c5e, 0.018);
  }
  for (const k of [0, 0.052]) {
    const seam = Array.from({ length: 32 }, (_, i) => {
      return hem(mirror * 1.01 + k, 0.185 + 0.017 * i, -0.00051);
    });
    details.add(cord(seam, 0.00131, 36), 0x536068, 0.006);
  }
}

function rainSilk() {
  return paint(144, 512, (c, w, h) => {
    const edge = c.createLinearGradient(0, 0, w, 0);
    edge.addColorStop(0, "#f8f0ec");
    edge.addColorStop(0.28, "#cbc9c5");
    edge.addColorStop(0.546, "#a6a5a8");
    edge.addColorStop(0.78, "#ece1dc");
    edge.addColorStop(1, "#fffbf8");
    c.fillStyle = edge;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 2) {
      c.fillStyle = i % 4 ? "#eeeef417" : "#14253417";
      c.fillRect(i, 0, 1.18, h);
    }
    for (let j = 0; j < 12; j++) {
      const ry = 26 + j * 41;
      c.strokeStyle = j % 2 ? "#fefdf80f" : "#31303313";
      c.lineWidth = 4.8;
      c.beginPath();
      c.moveTo(0, ry);
      c.bezierCurveTo(51, ry + 16, 73, ry - 18, w, ry + 3);
      c.stroke();
    }
  });
}

function foldedSilk(kit: Furnishing, fabric: Furnishing) {
  const brass = 0xe0b678;
  const red = [0xdb4037, 0xb82b2a, 0xca3131, 0xaf2229, 0xd7332b];
  // Matching the ten gores of the umbrella on the hook in 203. The
  // ferrule points at the tile; each pleat winds away from the shaft.
  kit.disk(0, 0.42, 0, 0.0071, 0.845, 0x463632, 16);
  kit.vessel(
    0,
    0,
    0,
    [
      [0.004, -0.013],
      [0.008, -0.008],
      [0.009, 0.042],
      [0.011, 0.064],
      [0.018, 0.078],
      [0.017, 0.086],
    ],
    0x362826,
    18,
  );
  kit.disk(0, 0.055, 0, 0.0108, 0.019, brass, 16);
  kit.circlet(0, 0.077, 0, 0.017, 0.0021, brass);
  function gore(i: number, u: number, v: number, bias = 0): Point {
    const turn = sin(u * pi);
    const a = ((u + i) * tau) / 10 + v * 0.467 + turn * 0.152;
    const waist = 0.013 * Math.exp(-(((v - 0.682) / 0.117) ** 2));
    const rolled = 0.014 + 0.063 * v + 0.01 * sin(v * 2.73) - waist;
    const base = T.MathUtils.lerp(0.049, rolled, ease(abs(v - 0.682), 0.051, 0.119));
    const r = base * (1 - 0.235 * turn + 0.024 * sin(i * 1.45 + v * 17)) + bias;
    return [r * sin(a), 0.077 + 0.61 * v - 0.012 * turn * v, r * cos(a)];
  }
  for (let i = 0; i < 10; i++) {
    fabric.add(
      panel(9, 25, (u, v) => gore(i, u, v)),
      red[i % 5],
      0.043,
    );
    const selvedge = Array.from({ length: 22 }, (_, j) => gore(i, 0, j / 21, 0.0008));
    kit.add(cord(selvedge, 0.00152, 24), i % 2 ? 0xf06d52 : 0x992125, 0.034);
    const [x, y, z] = gore(i, 0, 1);
    kit.disk(x, y + 0.003, z, 0.004, 0.022, brass, 8);
    kit.add(
      cord(
        [
          [x, y, z],
          [x * 0.78, 0.702, z * 0.78],
          [x * 0.35, 0.713, z * 0.35],
          [0, 0.714, 0],
        ],
        0.0022,
      ),
      0x533c32,
    );
    kit.add(
      panel(9, 1, (u, v) => {
        const [px, py, pz] = gore(i, u, 1);
        return [px * (1 - v), py - 0.021 * v, pz * (1 - v)];
      }),
      0x821e28,
      0.013,
    );
  }
  // Small beads of water catch the sodium light along the raised seams.
  for (const [i, u, v, r] of [
    [0, 0.91, 0.19, 0.0026],
    [1, 0.092, 0.287, 0.0036],
    [1, 0.13, 0.309, 0.00191],
    [1, 0.94, 0.25, 0.00186],
    [1, 0.925, 0.414, 0.00373],
    [0, 0.134, 0.39, 0.0027],
    [0, 0.89, 0.489, 0.00183],
    [1, 0.88, 0.558, 0.0025],
    [2, 0.05, 0.543, 0.0016],
    [0, 0.94, 0.861, 0.003],
    [1, 0.93, 0.915, 0.0023],
  ]) {
    const [x, y, z] = gore(i, u, v, 0.0012);
    kit.shape(x, y, z, 1.83 * r, 3.23 * r, 1.91 * r, 0x8c4535, 0, 0, 0, 7);
    kit.shape(x + 0.54 * r, y + 0.78 * r, z + 0.61 * r, 0.97 * r, 1.09 * r, 0.96 * r, 0xfef7d5, 0, 0, 0, 6);
  }
  kit.disk(0, 0.494, 0, 0.054, 0.048, 0x932128, 32);
  for (const h of [0.475, 0.513]) kit.circlet(0, h, 0, 0.054, 0.00132, 0xf1987a, pi / 2, 0, 36);
  kit.shape(0.043, 0.494, 0.034, 0.011, 0.018, 0.017, brass);
  kit.disk(0, 0.708, 0, 0.024, 0.021, 0x4b2825, 18);
  kit.disk(0, 0.735, 0, 0.014, 0.029, brass, 18);
  kit.vessel(
    0,
    0,
    0,
    [
      [0.015, 0.749],
      [0.019, 0.755],
      [0.021, 0.781],
      [0.018, 0.823],
      [0.019, 0.853],
    ],
    0x844428,
    22,
  );
  kit.circlet(0, 0.759, 0, 0.019, 0.0023, brass);
  kit.add(new T.TorusGeometry(0.062, 0.018, 10, 24, pi).translate(0.062, 0.853, 0), 0x8d4a2b, 0.16);
  kit.disk(0.124, 0.836, 0, 0.018, 0.035, 0x8d4a2b, 14);
  kit.disk(0.124, 0.817, 0, 0.018, 0.006, brass, 14);
  kit.shape(0.124, 0.813, 0, 0.035, 0.013, 0.035, 0x693424);
}

export function twoPairs() {
  const feet = new T.Group();
  feet.name = "棠下站 · 两双鞋";
  // Bake the overhead light for the two shoes and wet parasol. Keep every mesh in
  // the player's local frame, independent of camera pitch and lens zoom.
  const hard = new T.MeshBasicMaterial({ vertexColors: true });
  const woven = new T.MeshBasicMaterial({ vertexColors: true, map: twill() });
  function part(name: string, build: (rig: Furnishing, cloth: Furnishing) => void, textile = woven) {
    const rig = furnishing(1.32);
    const cloth = furnishing(1.55);
    build(rig, cloth);
    const root = new T.Group();
    root.name = name;
    root.add(new T.Mesh(rig.finish(), hard), new T.Mesh(cloth.finish(), textile));
    feet.add(root);
    return root;
  }
  for (const s of [-1, 1]) {
    const leg = part(s > 0 ? "左脚" : "右脚", (rig, cloth) => {
      shoe(rig, cloth, s);
      jeans(rig, cloth, s);
    });
    leg.position.set(0.102 * s, 0, 0.037 * s);
    leg.rotation.y = s * 0.112;
  }
  const umbrella = part(
    "湿伞",
    foldedSilk,
    new T.MeshBasicMaterial({ vertexColors: true, map: rainSilk() }),
  );
  umbrella.position.set(-0.666, 0, 0.3);
  umbrella.rotation.x = -0.124;
  scene.add(feet);
  return (p: Play) => {
    feet.visible = p.walk.closeup > 0.22;
    if (!feet.visible) return;
    feet.position.set(p.x, ground(p.z) + 0.016, p.z);
    feet.rotation.y = p.yaw;
  };
}
