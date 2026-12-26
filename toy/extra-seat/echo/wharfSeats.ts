import * as T from "three";
import { paint, pi } from "./art";
import { cloth, oak, shell, steel, type Room } from "./hoursKit";
import { neighbour } from "./wharfSeatsCast";

const scarlet = 0xb83728;
const vermilion = 0xc5482f;
const wine = 0x8c2925;
const teal = 0x306960;
const tube = 0xa3aca8;
const amber = 0xd4a35b;
const navy = 0x233946;
const ivory = 0xe1d9b3;
const ground = 0.412;
type Prop = "supper" | "bag" | "fruit";
type Seat = [number, number, number, number, ("fold" | "low" | "chair")?, (number | Prop)?];
// Each row has an edge to walk past and a little disarray. Occupied seats
// are set back so even a shoe or the swinging fan stays inside the row.
const rows: [number, Seat[]][] = [
  [
    10.4,
    [
      [1.904, 0.072, -0.126, scarlet, "low"],
      [2.56, -0.141, -0.232, vermilion, "low", 2],
      [3.365, -0.148, -0.339, wine, "low", 1],
      [4.123, 0.049, -0.356, teal, "chair"],
      [4.858, -0.022, 0.107, scarlet],
      [-1.948, 0.026, 0.126, teal, "fold"],
      [-2.676, -0.07, 0.187, vermilion, "low", "bag"],
      [-3.684, 0.066, 0.246, scarlet],
      [-4.62, -0.021, 0.26, navy, "chair"],
    ],
  ],
  [
    12.25,
    [
      [1.987, -0.014, -0.32, teal, "chair"],
      [2.751, 0.085, -0.107, scarlet],
      [3.462, -0.043, -0.236, wine],
      [4.663, 0.046, -0.349, navy, "fold"],
      [-1.873, 0.062, 0.212, wine],
      [-2.46, -0.174, 0.35, vermilion, "low", 0],
      [-3.325, 0.048, 0.176, teal, "chair"],
      [-4.069, -0.03, 0.188, scarlet],
      [-4.788, 0.089, -0.197, vermilion, "low", "supper"],
    ],
  ],
  [
    14.1,
    [
      [1.968, -0.021, -0.296, vermilion, "low", "fruit"],
      [2.811, -0.047, -0.276, wine],
      [3.629, 0.077, -0.149, navy, "fold"],
      [4.41, 0.017, -0.32, teal, "fold"],
      [-2.078, 0.031, 0.29, scarlet],
      [-2.829, -0.03, 0.454, teal, "fold"],
      [-3.783, -0.129, 0.431, wine, "low", 3],
      [-4.626, 0.106, 0.13, vermilion],
    ],
  ],
];

function local(k: Room, x: number, z: number, yaw: number) {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const X = (u: number, v: number) => x + u * c + v * s;
  const Z = (u: number, v: number) => z - u * s + v * c;
  const box = (
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    d: number,
    tint: number,
    m = shell,
    tilt = 0,
    lean = 0,
  ) => {
    k.box(X(u, v), y, Z(u, v), w, h, d, tint, m, yaw, tilt, lean);
  };
  const line = (
    u: number,
    y: number,
    v: number,
    a: number,
    b: number,
    e: number,
    r: number,
    tint: number,
    m = steel,
  ) => {
    k.line(X(u, v), y, Z(u, v), X(a, e), b, Z(a, e), r, tint, m);
  };
  const pad = (u: number, v: number) => {
    k.shade(X(u, v), Z(u, v), 0.192, 0.164, 0.87);
  };
  return { X, Z, box, line, pad };
}

function stool(k: Room, x: number, z: number, yaw: number, tint: number) {
  const { X, Z, box, line, pad } = local(k, x, z, yaw);
  k.shade(x, z, 0.724, 0.655, 0.613);
  const lip = tint === teal ? 0x225045 : 0x7f271e;
  box(0, 0.39, 0, 0.327, 0.043, 0.372, tint);
  box(0, 0.39, 0, 0.373, 0.042, 0.323, tint);
  box(0, 0.37, 0, 0.343, 0.017, 0.362, lip);
  for (const a of [-1, 1]) {
    for (const d of [-1, 1]) {
      const u = a * 0.16;
      const v = d * 0.16;
      k.cyl(X(u, v), 0.39, Z(u, v), 0.026, 0.042, tint, shell);
      // Splayed hollow mouldings have a flute down each face.
      box(u, 0.193, v, 0.049, 0.376, 0.049, tint, shell, -d * 0.119, a * 0.119);
      box(u + 0.024 * a, 0.193, v, 0.004, 0.35, 0.018, lip, shell, -d * 0.119, a * 0.119);
      box(u, 0.193, v + d * 0.024, 0.018, 0.348, 0.004, lip, shell, -d * 0.119, a * 0.119);
      box(0.182 * a, 0.014, 0.182 * d, 0.052, 0.023, 0.052, lip);
      pad(0.182 * a, 0.182 * d);
      line(0.143 * a, 0.211, 0.163 * d, 0.142 * a, 0.36, 0.087 * d, 0.011, tint, shell);
    }
    box(a * 0.151, 0.336, 0, 0.022, 0.076, 0.304, tint);
    box(0, 0.336, a * 0.151, 0.303, 0.076, 0.022, tint);
    box(a * 0.15, 0.108, 0, 0.015, 0.033, 0.331, tint);
    box(0, 0.108, a * 0.15, 0.328, 0.033, 0.017, tint);
    box(0, 0.113, a * 0.154, 0.326, 0.012, 0.022, lip);
    line(-0.143, 0.4, 0.168 * a, 0.143, 0.4, 0.168 * a, 0.011, tint, shell);
    line(0.168 * a, 0.4, -0.143, 0.168 * a, 0.4, 0.143, 0.011, tint, shell);
  }
  k.orb(x, ground, z, 0.098, 0.004, 0.018, 0x4f211a, 0, yaw);
  for (const i of [-1, 1]) {
    for (let n = 0; n < 4; n++) box(0, ground, 0.046 * i + n * 0.024 * i, 0.226, 0.002, 0.0037, lip);
  }
}

function folding(k: Room, x: number, z: number, yaw: number, tint: number, wooden: boolean) {
  const { box, line, pad } = local(k, x, z, yaw);
  k.shade(x, z, 0.849, 0.776, 0.685);
  for (const t of [-1, 1]) {
    const u = 0.219 * t;
    for (const d of [-1, 1]) {
      const column = u + d * 0.013 * t;
      line(column, 0.032, d * 0.198, column, 0.401, -d * 0.181, 0.014, tube);
      line(column, 0.015, d * 0.213, column, 0.059, d * 0.173, 0.019, navy, shell);
      pad(column, d * 0.21);
    }
    line(u - 0.023 * t, 0.213, 0.011, u + 0.035 * t, 0.213, 0.011, 0.025, 0x6d756f);
    line(u + 0.032 * t, 0.213, 0.011, u + 0.045 * t, 0.213, 0.011, 0.012, amber);
    line(u, 0.362, -0.163, u, 0.812, -0.239, 0.014, tube);
    line(u, 0.737, -0.227, u, 0.825, -0.241, 0.0174, navy, shell);
    line(-0.218, 0.115, t * 0.115, 0.218, 0.115, t * 0.115, 0.012, tube);
    line(-0.227, 0.396, t * 0.174, 0.227, 0.396, t * 0.174, 0.014, tube);
    line(u, 0.411, -0.176, u, 0.411, 0.173, 0.014, tint, cloth);
  }
  if (wooden) {
    for (let i = -2; i <= 2; i++) {
      box(0, 0.409, i * 0.073, 0.428, 0.025, 0.068, 0xa37244, oak);
      for (const t of [-1, 1]) box(0.194 * t, 0.423, i * 0.073, 0.009, 0.002, 0.009, amber, steel);
    }
    for (const i of [-1, 1]) {
      box(0, 0.71 + i * 0.046, -0.215 - i * 0.008, 0.426, 0.082, 0.029, 0x945b33, oak, -0.161);
    }
  } else {
    box(0, 0.407, 0, 0.428, 0.017, 0.361, tint, cloth);
    box(0, 0.716, -0.224, 0.432, 0.184, 0.018, tint, cloth, -0.163);
    for (const t of [-1, 1]) {
      box(0, 0.714 + t * 0.061, -0.237 - t * 0.01, 0.431, 0.006, 0.021, ivory, cloth, -0.163);
      box(0, 0.714 + t * 0.074, -0.24 - t * 0.012, 0.431, 0.003, 0.021, amber, cloth, -0.163);
      box(t * 0.155, 0.416, 0, 0.015, 0.003, 0.361, ivory, cloth);
      box(t * 0.174, 0.416, 0, 0.005, 0.003, 0.361, amber, cloth);
    }
  }
}

function citrus(k: Room, x: number, y: number, z: number) {
  const point = local(k, x, z, -0.291);
  point.box(0, y + 0.004, 0, 0.254, 0.007, 0.199, ivory, cloth);
  for (const t of [-1, 1]) {
    point.box(0.104 * t, y + 0.009, 0, 0.006, 0.003, 0.198, teal, cloth);
    point.box(0.117 * t, y + 0.009, 0, 0.003, 0.003, 0.198, teal, cloth);
  }
  for (let i = 0; i < 3; i++) {
    const a = i * 2.09;
    const X = x + 0.049 * Math.cos(a);
    const Z = z + 0.05 * Math.sin(a);
    k.orb(X, y + 0.012, Z, 0.096, 0.009, 0.088, 0xa57646, cloth);
    k.orb(X, y + 0.047, Z, 0.085, 0.073, 0.081, i === 0 ? 0xf5b936 : 0xec8733, shell);
    k.orb(X, y + 0.082, Z, 0.014, 0.006, 0.017, 0x705021);
    k.orb(X + 0.014, y + 0.086, Z, 0.047, 0.007, 0.018, 0x456338, 0, a, 0, -0.116);
  }
}

function soup(k: Room, x: number, y: number, z: number) {
  k.cyl(x, y + 0.006, z, 0.104, 0.011, 0xb5c8b9, shell);
  k.vase(x, y + 0.051, z, 0.086, 0.083, ivory);
  k.cyl(x, y + 0.087, z, 0.088, 0.008, 0x2b5261, shell);
  k.cyl(x, y + 0.093, z, 0.086, 0.008, ivory, shell);
  k.cyl(x, y + 0.096, z, 0.08, 0.004, 0x7a4122, shell);
  for (let j = 0; j < 16; j++) {
    const a = j * 2.399;
    const r = 0.018 + 0.044 * k.rnd();
    k.orb(
      x + r * Math.cos(a),
      y + 0.096,
      z + r * Math.sin(a),
      0.015,
      0.01,
      0.009,
      j % 3 === 0 ? 0xc0b66b : 0x857348,
      shell,
      a,
    );
  }
  k.orb(x + 0.033, y + 0.096, z, 0.041, 0.022, 0.032, ivory, shell);
  k.line(x + 0.034, y + 0.096, z, x + 0.125, y + 0.14, z + 0.02, 0.009, ivory, shell);
}

function bag(k: Room, x: number, y: number, z: number) {
  const { box, line } = local(k, x, z, 0.173);
  k.orb(x, y + 0.209, z, 0.269, 0.047, 0.119, 0x594230, cloth, 0.173);
  for (const d of [-1, 1]) {
    const v = d * 0.068;
    for (const a of [-1, 1]) {
      line(0.089 * a, y + 0.194, 0.053 * d, 0.089 * a, y + 0.24, v, 0.008, ivory, cloth);
    }
    for (let n = 0; n < 13; n++) {
      const u = (pi * n) / 13;
      const b = (pi * (n + 1)) / 13;
      line(
        0.089 * Math.cos(u),
        y + 0.236 + 0.159 * Math.sin(u),
        v + 0.057 * Math.sin(u),
        0.089 * Math.cos(b),
        y + 0.236 + 0.159 * Math.sin(b),
        v + 0.057 * Math.sin(b),
        0.008,
        ivory,
        cloth,
      );
    }
  }
  box(-0.051, y + 0.258, 0.011, 0.16, 0.05, 0.046, 0xbfc9bf, cloth, 0, 0.165);
  box(-0.051, y + 0.27, 0.011, 0.151, 0.035, 0.035, 0x8a7253, oak, 0, 0.165);
  box(0.085, y + 0.243, -0.021, 0.058, 0.064, 0.062, 0xc45d31, cloth);
  // The cloth and its ferry print share the same folds. Leave an opening
  // between the handles for the neighbour's folded booklet.
  const emblem = paint(1224, 252, (c, w, h) => {
    c.fillStyle = "#d5bc94";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#ede0b8";
    c.fillRect(0, 0, w, 15);
    c.fillStyle = "#385956";
    c.fillRect(0, h - 28, w, 28);
    c.fillStyle = "#93714d";
    c.fillRect(0, 14, w, 1);
    c.fillRect(0, h - 32, w, 1);
    for (const center of [0, w * 0.5, w]) {
      for (const d of [-1, 1]) {
        c.fillStyle = "#efe0bc";
        c.fillRect(center + 81 * d - 6, 0, 12, 174);
        c.fillStyle = "#aa936e";
        c.fillRect(center + 81 * d - 5, 0, 1, 174);
        c.fillRect(center + 81 * d + 4, 0, 1, 174);
      }
    }
    for (let i = 0; i < w; i += 3) {
      c.fillStyle = "#32251013";
      c.fillRect(i, 0, 1, h);
    }
    for (let i = 0; i < h; i += 3) {
      c.fillStyle = "#fff7cd30";
      c.fillRect(0, i, w, 1);
    }
    c.translate(0.5 * w - 64, 66);
    c.scale(0.47, 0.586);
    c.fillStyle = "#345951";
    c.beginPath();
    c.moveTo(14, 121);
    c.lineTo(265, 121);
    c.lineTo(224, 154);
    c.lineTo(42, 154);
    c.fill();
    c.fillRect(53, 74, 161, 44);
    c.fillRect(94, 47, 79, 24);
    c.fillStyle = "#dad0ad";
    for (let i = 0; i < 6; i++) c.fillRect(62 + i * 25, 82, 17, 22);
    c.fillStyle = "#ab4830";
    c.fillRect(128, 13, 16, 32);
    c.strokeStyle = "#345951";
    c.lineWidth = 6;
    for (let i = 0; i < 2; i++) {
      c.beginPath();
      c.moveTo(12, 167 + i * 15);
      for (let j = 0; j < 6; j++) c.quadraticCurveTo(33 + j * 42, 179 + i * 15, 54 + j * 42, 167 + i * 15);
      c.stroke();
    }
  });
  const sack = new T.PlaneGeometry(1, 1, 86, 17);
  const { position, uv } = sack.attributes;
  const colors: number[] = [];
  for (let i = 0; i < position.count; i++) {
    const a = uv.getX(i) * pi * 2;
    const t = uv.getY(i);
    const u = Math.tanh(1.31 * Math.sin(a)) / Math.tanh(1.31);
    const v = Math.tanh(2 * Math.cos(a)) / Math.tanh(2);
    const crease = 0.0032 * Math.sin(19 * u + 3 * t) + 0.004 * Math.cos(9 * u - 14 * t);
    const spread = 0.139 + 0.012 * t + 0.005 * Math.sin(t * 6.2);
    const h = 0.248 + 0.016 * Math.sin(5.91 * u) - 0.023 * (1 - u * u);
    position.setXYZ(i, u * spread, t * h, (0.07 + crease - 0.012 * t * t * (1 - u * u)) * v);
    const light = (0.6 + 0.24 * Math.abs(v) + 16 * crease) * (0.67 + 0.33 * Math.min(1, t * 5));
    colors.push(light, 0.97 * light, 0.92 * light);
  }
  sack.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  const print = new T.Mesh(
    sack,
    new T.MeshBasicMaterial({ map: emblem, vertexColors: true, side: T.DoubleSide }),
  );
  print.position.set(x, y, z);
  print.rotation.y = 0.173;
  k.root.add(print);
  return (light: number) => {
    print.material.color.setScalar(0.59 + 0.29 * light);
  };
}

export function wharfSeats(k: Room) {
  const audience: ReturnType<typeof neighbour>[] = [];
  let emblem: ReturnType<typeof bag> | undefined;
  for (const [center, seats] of rows) {
    for (const [x, d, yaw, tint, kind, item] of seats) {
      const z = center + d;
      if (kind === "fold" || kind === "chair") folding(k, x, z, yaw, tint, kind === "chair");
      else stool(k, x, z, yaw, tint);
      if (item === "supper") soup(k, x, ground, z);
      if (item === "fruit") citrus(k, x, ground, z);
      if (item === "bag") emblem = bag(k, x, ground, z);
      if (typeof item === "number") audience.push(neighbour(k, x, z, yaw, item));
    }
  }
  return (time: number, light: number, progress: number, dialogue = true) => {
    for (const pose of audience) pose(time, light, progress, dialogue);
    emblem?.(light);
  };
}
