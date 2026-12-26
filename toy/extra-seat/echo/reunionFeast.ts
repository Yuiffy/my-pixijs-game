import {
  casseroleMaterial,
  copperWork,
  glassPlate,
  seaBass,
} from "./reunionCuisine";
import * as T from "three";
import { tableDetails } from "./reunionFamiliar";
import { box, half, pi, scene, tube, vec } from "./art";
import {
  bone,
  bronze,
  coal,
  cream,
  dice,
  ellipse,
  grain,
  haze,
  lacquer,
  pick,
  range,
  ring,
  shadowAt,
  silk,
  spindle,
  surface,
  teacup,
  turned,
  unlit,
  wine,
  type ReunionFrame,
} from "./reunionCraft";
import { furnishing, type Furnishing } from "./reunionFurniture";
import { reunionSeats, reunionEmpty, reunionTable } from "./reunionPlan";

const porcelain = 0xfff4d3;
const gold = 0xe4b969;
const jade = 0x205455;
const red = 0xb02621;
const y0 = 0.796;
const center = reunionTable;

// A woven radial damask. The border uses thirteen repeats, one per place,
// so it still lines up when the glass turntable starts moving above it.
function linen() {
  const tex = unlit(1024, 1024, (c, w, h) => {
    const r = w * 0.5;
    c.fillStyle = "#7e2018";
    c.fillRect(0, 0, w, h);
    c.save();
    c.translate(r, r);
    for (let i = 0; i < 13; i++) {
      c.rotate((2 * pi) / 13);
      for (let n = 0; n < 6; n++) {
        c.save();
        c.rotate(0.073 * (n - 2.5));
        for (let j = 0; j < 4; j++) {
          c.save();
          c.translate(0, 372 + 34 * j);
          for (let k = 0; k < 8; k++) {
            c.rotate(pi * 0.25);
            c.beginPath();
            c.ellipse(0, 6, 2.2, 6, 0, 0, pi * 2);
            c.fillStyle = j % 2 ? "#db865338" : "#e596592c";
            c.fill();
          }
          c.restore();
        }
        c.restore();
      }
      c.save();
      c.translate(0, 442);
      c.strokeStyle = "#d89652";
      c.lineWidth = 2;
      for (const s of [-1, 1]) {
        c.beginPath();
        c.moveTo(-87, 43 * s);
        c.lineTo(87, 43 * s);
        c.lineTo(87, s * 27);
        c.lineTo(74, s * 27);
        c.lineTo(74, s * 34);
        c.lineTo(80, s * 34);
        c.stroke();
      }
      c.restore();
    }
    for (const radius of [335, 340, 348, 490, 497, 501, 506]) {
      c.strokeStyle = radius % 2 ? "#f0bd7e" : "#a4724e";
      c.lineWidth = radius % 2 ? 1.6 : 3.7;
      c.beginPath();
      c.arc(0, 0, radius, 0, 2 * pi);
      c.stroke();
    }
    const k = r / 2.218;
    for (const { yaw } of [...reunionSeats, reunionEmpty]) {
      c.save();
      c.rotate(-yaw);
      for (const [x, z, a] of [
        [0, 1.96, 0.272],
        [0.144, 1.737, 0.143],
        [-0.211, 1.748, 0.117],
        [-0.068, 1.738, 0.093],
      ]) {
        haze(c, x * k, -z * k, a * k, "#160903ec");
      }
      c.restore();
    }
    c.restore();
    const shade = c.createRadialGradient(r, r, 12, r, r, r);
    shade.addColorStop(0, "#29140bc2");
    shade.addColorStop(0.66, "#24120dd4");
    shade.addColorStop(0.766, "#d9693526");
    shade.addColorStop(0.931, "#d6633816");
    shade.addColorStop(1, "#270c0f57");
    c.fillStyle = shade;
    c.fillRect(0, 0, w, h);
    grain(c, w, h, 56000, 0.112);
  });
  const mesh = new T.Mesh(new T.CircleGeometry(2.218, 104), tex);
  mesh.position.set(100, y0, 58);
  mesh.rotation.x = -half;
  scene.add(mesh);
}
function table() {
  const { x, z } = center;
  turned(
    x,
    0.003,
    z,
    [
      [0, 0],
      [1, 0],
      [1, 0.046],
      [0.887, 0.103],
      [0.762, 0.131],
      [0.662, 0.402],
      [0.995, 0.545],
      [1.041, 0.658],
      [0, 0.659],
    ],
    lacquer,
    52,
  );
  ring(x, 0.078, z, 0.957, 0.024, bronze, 0, half, 54);
  spindle(x, 0.717, z, 2.147, 0.142, lacquer, 104, 2);
  ring(x, 0.702, z, 2.129, 0.018, bronze, 0, half, 104);
  shadowAt(x, z, 6.6, 6.6, 0, 0.019, 0.69);
  const cloth = (u: number, v: number, extra = 0) => {
    const a = pi * 2 * u;
    const ripple =
      Math.cos(a * 39 + 0.191 * v) * 0.036 + Math.cos(a * 13) * 0.018;
    const r = 2.215 - 0.014 * v + ripple * v + extra;
    return vec(
      x + Math.sin(a) * r,
      y0 -
        0.365 * v +
        v * 0.059 * Math.cos(a * 13) +
        0.017 * v * Math.sin(a * 26),
      z + Math.cos(a) * r,
    );
  };
  surface(208, 4, cloth, 0x922723);
  for (const d of [0.159, 0.909, 0.956]) {
    surface(208, 1, (u, v) => cloth(u, d + v * 0.023, 0.005), gold);
  }
  ring(x, 0.791, z, 2.215, 0.009, bronze, 0, half, 104);
  linen();
  spindle(x, 0.837, z, 1.063, 0.073, 0x302720, 56);
  ring(x, 0.828, z, 1.051, 0.026, bronze, 0, half, 54);
  spindle(x, 0.857, z, 1.482, 0.044, 0x647370, 72);
  ring(x, 0.846, z, 1.487, 0.011, gold, 0, half, 78);
  ring(x, 0.875, z, 1.485, 0.009, 0xacccc3, 0, half, 78);
  ring(x, 0.884, z, 1.435, 0.006, bronze, 0, half, 78);
}
function foldingFan(x: number, z: number, yaw: number) {
  const angle = yaw + range(-0.093, 0.093);
  const q = Math.sin(angle);
  const p = Math.cos(angle);
  const ripple = (u: number, v: number) => {
    const a = (u - 0.5) * 1.476;
    const w = Math.sin(a) * (0.019 + 0.152 * v);
    const d = 0.017 * Math.cos(14 * pi * u) + 0.017 * v * v;
    return vec(
      x + p * w + q * d,
      y0 + 0.042 + 0.197 * v * Math.cos(a * 0.855),
      z - q * w + p * d,
    );
  };
  for (const back of [false, true]) {
    surface(14, 2, ripple, red, 5, back);
    surface(
      14,
      1,
      (u, v) => ripple(u, 0.928 + 0.032 * v).add(
          vec(0.001 * q, 0.0001, 0.001 * p).multiplyScalar(back ? -1 : 1),
        ),
      gold,
      5,
      back,
    );
  }
  ring(x, y0 + 0.073, z, 0.039, 0.008, bronze, 0, half, 14);
}
function emptyWineglass(x: number, z: number) {
  spindle(x, y0 + 0.006, z, 0.053, 0.009, silk, 18);
  ring(x, y0 + 0.009, z, 0.049, 0.003, bronze, 0, half, 19);
  spindle(x, y0 + 0.052, z, 0.007, 0.086, bone, 10);
  ellipse(x, y0 + 0.095, z, 0.034, 0.018, 0.034, silk, 0, 0, 0, 12);
  const shape = [
    [0.013, 0.09],
    [0.042, 0.109],
    [0.064, 0.14],
    [0.065, 0.168],
    [0.057, 0.207],
    [0.056, 0.221],
  ];
  const g = new T.LatheGeometry(
    shape.map(([r, y]) => new T.Vector2(r, y)),
    24,
  );
  const glass = new T.Mesh(
    g,
    new T.MeshBasicMaterial({
      color: 0xfbe3b9,
      transparent: true,
      opacity: 0.244,
      side: T.DoubleSide,
      depthWrite: false,
    }),
  );
  glass.position.set(x, y0, z);
  scene.add(glass);
  ring(x, y0 + 0.221, z, 0.056, 0.0025, gold, 0, half, 24);
  tube(
    x - 0.034,
    y0 + 0.161,
    z - 0.055,
    x - 0.028,
    y0 + 0.202,
    z - 0.051,
    0.0025,
    cream,
  );
}
function covers() {
  [...reunionSeats, reunionEmpty].forEach(({ yaw }, i) => {
    const a = Math.sin(yaw);
    const b = Math.cos(yaw);
    const x = 100 - a * 1.961;
    const z = 58 - b * 1.961;
    const pos = (side: number, front: number) => [
      x + b * side + a * front,
      z - a * side + b * front,
    ];
    const [bx, bz] = pos(0.144, 0.223);
    const [cx, cz] = pos(-0.211, 0.211);
    const [gx, gz] = pos(-0.068, 0.223);
    const empty = i === 12;
    const p = empty ? 0.19 : 0.171;
    spindle(x, y0 + 0.005, z, p + 0.017, 0.009, lacquer, 24);
    ring(x, y0 + 0.018, z, p + 0.012, 0.006, bronze, 0, half, 20);
    turned(
      x,
      y0 + 0.011,
      z,
      [
        [0, 0],
        [0.088, 0],
        [p, 0.031],
        [p, 0.041],
        [p * 0.926, 0.036],
        [0.093, 0.017],
        [0, 0.017],
      ],
      porcelain,
      22,
    );
    ring(x, y0 + 0.051, z, p - 0.007, 0.0033, gold, 0, half, 22);
    ring(x, y0 + 0.03, z, 0.101, 0.002, jade, 0, half, 18);
    turned(
      bx,
      y0,
      bz,
      [
        [0, 0],
        [0.056, 0],
        [0.068, 0.022],
        [0.104, 0.092],
        [0.105, 0.107],
        [0.097, 0.108],
        [0.092, 0.071],
        [0.055, 0.018],
        [0, 0.015],
      ],
      bone,
      16,
    );
    ring(bx, y0 + 0.091, bz, 0.104, 0.004, gold, 0, half, 16);
    teacup(gx, y0, gz, 0.056, 0.092, bone, empty ? cream : 0x78371a);
    ring(gx, y0 + 0.092, gz, 0.055, 0.003, gold, 0, half, 14);
    if (!empty) {
      spindle(cx, y0 + 0.007, cz, 0.044, 0.013, bronze, 10);
      spindle(cx, y0 + 0.059, cz, 0.009, 0.098, silk, 8);
      turned(
        cx,
        y0 + 0.088,
        cz,
        [
          [0, 0],
          [0.031, 0.012],
          [0.043, 0.052],
          [0.038, 0.077],
          [0.038, 0.11],
          [0.032, 0.11],
          [0.031, 0.081],
          [0, 0.052],
        ],
        i % 4 === 1 ? 0xd19741 : 0x762b28,
        12,
      );
      ring(cx, y0 + 0.193, cz, 0.038, 0.003, bone, 0, half, 10);
      foldingFan(x, z, yaw);
    } else {
      // An empty wineglass, the paper sleeve and the unwrapped red pair.
      emptyWineglass(cx, cz);
      const [wx, wz] = pos(0.322, 0);
      box(wx, y0 + 0.005, wz, 0.066, 0.006, 0.289, silk, 5, yaw);
      box(wx, y0 + 0.01, wz, 0.061, 0.003, 0.063, red, 5, yaw);
    }
    if (!empty) {
      for (const sign of [-1, 1]) {
        const [ax, az] = pos(-0.241 + sign * 0.012, -0.163);
        const [ex, ez] = pos(-0.246 + sign * 0.011, 0.154);
        const y = y0 + 0.029;
        tube(ax, y, az, ex, y, ez, 0.007, coal);
        tube(
          ax,
          y,
          az,
          ax + (ex - ax) * 0.074,
          y,
          az + (ez - az) * 0.074,
          0.0085,
          bronze,
        );
      }
    }
    const [rx, rz] = pos(-0.241, 0.062);
    box(rx, y0 + 0.014, rz, 0.089, 0.023, 0.025, cream, 5, yaw);
    const [sx, sz] = pos(0.244, 0.011);
    ellipse(sx, y0 + 0.026, sz, 0.047, 0.027, 0.094, cream, yaw);
    box(
      sx - a * 0.083,
      y0 + 0.029,
      sz - b * 0.083,
      0.025,
      0.021,
      0.138,
      cream,
      5,
      yaw,
      0,
      0.074,
    );
  });
}
const pale = 0xf9d997;
const parsley = 0x5e8b3c;
const leek = 0x7bab42;
const ginger = 0xd49c43;
const chili = 0xcd3a1c;

function servingBowl(
  f: Furnishing,
  x: number,
  z: number,
  r: number,
  glaze: number,
  height = 0.069,
) {
  f.vessel(
    x,
    0.011,
    z,
    [
      [0, 0],
      [r * 0.58, 0],
      [r * 0.74, 0.014],
      [r, height * 0.93],
      [r, height],
      [r * 0.965, height],
      [r * 0.745, 0.034],
      [r * 0.546, 0.017],
      [0, 0.017],
    ],
    glaze,
    24,
  );
  f.circlet(x, height + 0.012, z, r * 0.983, 0.0045, gold, half, 0, 24);
  f.circlet(x, 0.038, z, r * 0.829, 0.003, jade, half, 0, 19);
}
function garnish(
  f: Furnishing,
  x: number,
  y: number,
  z: number,
  r = 0.104,
  n = 15,
) {
  for (let i = 0; i < n; i++) {
    const a = range(-0.89, 0.87);
    f.cuboid(
      x + range(-r, r),
      y + range(0, 0.021),
      z + range(-r, r),
      0.01,
      0.009,
      range(0.034, 0.122),
      pick([parsley, chili, ginger, leek, leek]),
      0,
      a,
      range(-0.36, 0.37),
    );
  }
}
function steamedFish(f: Furnishing, x: number, z: number) {
  servingBowl(f, x, z, 0.35, porcelain);
  seaBass(f, x, z);
}
function roast(f: Furnishing, x: number, z: number) {
  servingBowl(f, x, z, 0.292, cream);
  for (let i = 0; i < 13; i++) {
    const a = (i * pi * 2) / 13;
    f.shape(
      x + 0.173 * Math.sin(a),
      0.077,
      z + 0.173 * Math.cos(a),
      0.083,
      0.056,
      0.131,
      i % 2 ? leek : parsley,
      a,
      0.379,
      0,
      7,
    );
  }
  f.shape(x, 0.165, z, 0.312, 0.179, 0.363, 0x9e3e15, -0.475, 0, 0, 18);
  f.shape(x - 0.015, 0.219, z, 0.264, 0.11, 0.331, 0xcb5415, -0.444, 0, 0, 14);
  for (const s of [-1, 1]) {
    f.shape(
      x + 0.101 * s,
      0.144,
      z + 0.093,
      0.107,
      0.129,
      0.219,
      0x964513,
      -s * 0.463,
      -0.173,
      0,
      12,
    );
    f.shape(
      x + 0.147 * s,
      0.169,
      z - 0.056,
      0.124,
      0.119,
      0.187,
      0xc16624,
      -s * 0.431,
      0.181,
      0,
      11,
    );
    f.shape(
      x + 0.183 * s,
      0.151,
      z - 0.16,
      0.047,
      0.064,
      0.101,
      pale,
      -s * 0.398,
      0.119,
      0,
      8,
    );
  }
  garnish(f, x, 0.274, z, 0.044, 7);
}
function prawns(f: Furnishing, x: number, z: number) {
  servingBowl(f, x, z, 0.277, porcelain);
  for (let i = 0; i < 11; i++) {
    const a = (2 * pi * i) / 11;
    const dx = Math.sin(a);
    const dz = Math.cos(a);
    const at = (r: number, h: number, t: number) => [
      x + r * dx + t * dz,
      h,
      z + r * dz - t * dx,
    ];
    const [hx, hy, hz] = at(0.187, 0.098, 0);
    f.shape(hx, hy, hz, 0.066, 0.055, 0.094, 0xf27636, a, 0.318, 0, 9);
    f.shape(
      hx + 0.018 * dz,
      0.118,
      hz - 0.018 * dx,
      0.013,
      0.013,
      0.013,
      coal,
      0,
      0,
      0,
      6,
    );
    f.filament(
      [
        at(0.164, 0.098, 0),
        at(0.139, 0.133, 0.012),
        at(0.09, 0.142, 0.024),
        at(0.068, 0.108, 0.003),
      ],
      0.025,
      0xe66a31,
      6,
    );
    f.shape(
      x + 0.086 * dx,
      0.094,
      z + 0.086 * dz,
      0.049,
      0.024,
      0.066,
      0xdb5418,
      a + 0.363,
      -0.36,
      0,
      7,
    );
  }
  garnish(f, x, 0.116, z, 0.046, 8);
}
function greens(f: Furnishing, x: number, z: number) {
  servingBowl(f, x, z, 0.251, porcelain);
  for (let j = 0; j < 13; j++) {
    const a = (j * 2 * pi) / 13;
    const s = Math.sin(a);
    const c = Math.cos(a);
    f.shape(
      x + 0.145 * s,
      0.084,
      z + 0.145 * c,
      0.078,
      0.052,
      0.162,
      0xbec868,
      a,
      0.378,
      0,
      7,
    );
    for (const side of [-1, 1]) {
      f.shape(
        x + 0.078 * s + 0.026 * side * c,
        0.116,
        z + 0.078 * c - 0.026 * side * s,
        0.056,
        0.071,
        0.144,
        side < 0 ? 0x4c8124 : 0x6f9928,
        a + 0.137 * side,
        0.198,
        0,
        7,
      );
    }
  }
  for (let i = 0; i < 5; i++) {
    f.shape(
      x + 0.074 * Math.sin(i * 1.24),
      0.167,
      z + 0.074 * Math.cos(i * 1.24),
      0.079,
      0.067,
      0.079,
      chili,
      0,
      0,
      0,
      6,
    );
  }
}
function dumplings(f: Furnishing, x: number, z: number) {
  servingBowl(f, x, z, 0.266, cream);
  for (let i = 0; i < 10; i++) {
    const a = (i * 2 * pi) / 10;
    const dx = Math.sin(a);
    const dz = Math.cos(a);
    const xx = x + 0.155 * dx;
    const zz = z + 0.155 * dz;
    f.shape(xx, 0.093, zz, 0.091, 0.081, 0.143, 0xefddae, a, -0.062, 0, 11);
    for (let k = -2; k <= 2; k++) {
      f.shape(
        xx + 0.022 * dx * k,
        0.133 - 0.005 * k * k,
        zz + 0.022 * dz * k,
        0.021,
        0.044,
        0.031,
        0xf5e9cb,
        a + 0.19,
        0.16 * k,
        0,
        6,
      );
    }
  }
  f.vessel(
    x,
    0.037,
    z,
    [
      [0, 0],
      [0.064, 0],
      [0.077, 0.043],
      [0.062, 0.041],
      [0, 0.026],
    ],
    porcelain,
    16,
  );
  f.disk(x, 0.077, z, 0.069, 0.01, 0x793717, 14);
  garnish(f, x, 0.087, z, 0.019, 4);
}
function pork(f: Furnishing, x: number, z: number) {
  servingBowl(f, x, z, 0.269, porcelain, 0.085);
  f.disk(x, 0.063, z, 0.215, 0.027, 0x622513, 24);
  for (let i = 0; i < 16; i++) {
    const a = i * 2.399;
    const r = 0.044 * Math.sqrt(i);
    const xx = x + r * Math.sin(a);
    const zz = z + r * Math.cos(a);
    const y = 0.159 - i * 0.003;
    f.cuboid(xx, y, zz, 0.078, 0.062, 0.078, 0x7c2d12, 0, a, 0.103);
    f.cuboid(xx, y + 0.034, zz, 0.078, 0.021, 0.078, 0xd2914a, 0, a, 0.103);
    f.cuboid(xx, y + 0.05, zz, 0.081, 0.021, 0.081, 0xb14b1b, 0, a, 0.103);
  }
  garnish(f, x, 0.223, z, 0.038, 7);
}
function oranges(f: Furnishing, x: number, z: number) {
  servingBowl(f, x, z, 0.249, jade);
  for (let j = 0; j < 12; j++) {
    const a = 2.399 * j;
    const r = 0.049 * Math.sqrt(j);
    const xx = x + r * Math.sin(a);
    const zz = z + r * Math.cos(a);
    const y = 0.232 - 0.011 * j;
    f.shape(
      xx,
      y,
      zz,
      0.109,
      0.099,
      0.106,
      j % 2 ? 0xf48d19 : 0xec730e,
      0,
      0,
      0,
      11,
    );
    f.shape(xx, y + 0.053, zz, 0.02, 0.014, 0.017, parsley, 0, 0, 0, 6);
  }
}
function noodles(f: Furnishing, x: number, z: number) {
  servingBowl(f, x, z, 0.252, cream, 0.116);
  f.shape(x, 0.093, z, 0.393, 0.116, 0.366, 0xc68a36);
  for (let i = 0; i < 19; i++) {
    const path = Array.from({ length: 8 }, (_, k) => {
      const a = k * 0.675 + i * 0.419;
      const r = 0.064 + 0.103 * dice();
      return [
        x + r * Math.sin(a),
        0.177 - 0.318 * r + range(-0.01, 0.017),
        z + r * Math.cos(a),
      ];
    });
    f.filament(path, 0.009, i % 3 === 0 ? 0xe6bb6e : 0xb98233, 11);
  }
  garnish(f, x, 0.18, z, 0.053, 13);
}
function tureen(f: Furnishing) {
  copperWork(f);
  const copper = 0xad5731;
  f.disk(0, 0.013, 0, 0.336, 0.026, lacquer, 32);
  f.circlet(0, 0.024, 0, 0.334, 0.009, gold, half, 0, 35);
  f.vessel(
    0,
    0.027,
    0,
    [
      [0, 0],
      [0.209, 0],
      [0.232, 0.047],
      [0.169, 0.076],
      [0.187, 0.104],
      [0.344, 0.142],
      [0.396, 0.225],
      [0.39, 0.303],
      [0.372, 0.314],
      [0.355, 0.302],
      [0.346, 0.241],
      [0, 0.207],
    ],
    copper,
    37,
  );
  f.circlet(0, 0.338, 0, 0.37, 0.017, gold, half, 0, 36);
  f.disk(0, 0.312, 0, 0.368, 0.016, 0x7b3514, 36);
  f.vessel(
    0,
    0.29,
    0,
    [
      [0.143, 0],
      [0.106, 0.211],
      [0.114, 0.286],
      [0.116, 0.303],
      [0.092, 0.297],
      [0.089, 0.232],
      [0, 0.183],
    ],
    copper,
    26,
  );
  f.circlet(0, 0.59, 0, 0.111, 0.009, gold, half, 0, 26);
  f.disk(0, 0.529, 0, 0.089, 0.007, 0x2b211d);
  for (let i = 0; i < 31; i++) {
    const a = i * 2.399;
    const r = range(0.172, 0.311);
    f.shape(
      r * Math.sin(a),
      0.318,
      r * Math.cos(a),
      range(0.043, 0.092),
      range(0.03, 0.068),
      range(0.047, 0.109),
      pick([0xf6d89c, 0xf6e8bb, 0xb46336, 0x97bd54, 0xbd4826]),
      a,
      0,
      0,
      8,
    );
  }
  for (const s of [-1, 1]) {
    f.circlet(0.395 * s, 0.234, 0, 0.069, 0.014, bronze, 0, 0, 16);
    f.disk(0.38 * s, 0.271, 0, 0.026, 0.107, gold, 10);
  }
}

function bottlePair(f: Furnishing, x: number, z: number, s: number) {
  const h = 0.367;
  f.vessel(
    x,
    0,
    z,
    [
      [0, 0],
      [0.052, 0],
      [0.054, 0.026],
      [0.054, h * 0.671],
      [0.05, h * 0.756],
      [0.019, h * 0.856],
      [0.017, h],
      [0, h],
    ],
    s < 0 ? jade : lacquer,
    15,
  );
  f.disk(x, 0.367, z, 0.021, 0.049, s > 0 ? 0xbd3729 : bronze, 12);
  f.disk(x, 0.153, z, 0.055, 0.114, s > 0 ? cream : 0xb7925e, 15);
  f.circlet(x, 0.116, z, 0.056, 0.005, bronze, half, 0, 12);
  f.circlet(x, 0.183, z, 0.056, 0.003, wine, half, 0, 12);
  f.vessel(
    x + s * 0.129,
    0,
    z + 0.033,
    [
      [0, 0],
      [0.062, 0],
      [0.068, 0.154],
      [0.047, 0.207],
      [0.02, 0.223],
      [0.023, 0.243],
      [0, 0.244],
    ],
    cream,
    15,
  );
  f.disk(x + s * 0.129, 0.253, z + 0.033, 0.026, 0.039, red, 14);
  f.disk(x + s * 0.129, 0.118, z + 0.033, 0.068, 0.075, red, 15);
}
function dishes() {
  const f = furnishing(1.216);
  const menu = [
    steamedFish,
    greens,
    pork,
    roast,
    noodles,
    oranges,
    prawns,
    dumplings,
  ];
  menu.forEach((build, i) => {
    const a = (i * 2 * pi) / menu.length;
    build(f, 1.042 * Math.sin(a), -1.042 * Math.cos(a));
  });
  tureen(f);
  for (const s of [-1, 1]) {
    bottlePair(f, s * 0.711, -0.331 * s, s);
    const x = -0.562 * s;
    const z = -0.211 * s;
    servingBowl(f, x, z, 0.126, jade, 0.043);
    for (let i = 0; i < 17; i++) {
      const r = 0.018 * Math.sqrt(i);
      const a = i * 2.399;
      f.shape(
        x + r * Math.sin(a),
        0.081 - 0.0018 * i,
        z + r * Math.cos(a),
        0.03,
        0.026,
        0.047,
        0xb66932,
        a,
        0,
        0,
        6,
      );
    }
  }
  const platter = new T.Mesh(f.finish(), casseroleMaterial());
  platter.add(glassPlate());
  tableDetails(platter);
  platter.position.set(100, 0.888, 58);
  scene.add(platter);
  return platter;
}
function steam() {
  const smoke = unlit(
    128,
    128,
    (c, w, h) => {
      for (let i = 0; i < 31; i++) {
        haze(
          c,
          range(0.35, 0.65) * w,
          range(0.27, 0.73) * h,
          range(12, 35),
          "#fff6d32b",
        );
      }
    },
    true,
  );
  const mist = Array.from({ length: 7 }, (_, i) => {
    const puff = new T.Sprite(
      new T.SpriteMaterial({
        map: smoke.map,
        color: 0xffead6,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    );
    puff.material.rotation = i * 2.399;
    scene.add(puff);
    return puff;
  });
  smoke.dispose();
  return (clock: number) => {
    mist.forEach((puff, i) => {
      const t = (clock * 0.319 + i / mist.length) % 1;
      const s = 0.14 + 0.429 * t;
      const a = i * 2.399 + clock * 0.34;
      puff.scale.set(s, s * 1.648, 1);
      puff.position.set(
        100 + Math.sin(a) * (0.218 + 0.079 * t) + Math.sin(t * 4 * pi) * 0.046,
        1.249 + 0.842 * t,
        58 + Math.cos(a) * 0.23,
      );
      puff.material.opacity = 0.411 * Math.sin(t * pi);
      puff.material.rotation = a + 0.426 * t;
    });
  };
}
// The only place without a folded napkin belongs to the player. Its
// chopsticks and the portion of fish stay changed for the rest of the meal.
function takeASeat(platter: T.Mesh) {
  const tint = new T.MeshBasicMaterial({ vertexColors: true });
  const pair = furnishing(1.31);
  for (const sign of [-1, 1]) {
    const z = 0.013 * sign;
    pair.add(
      new T.CylinderGeometry(0.008, 0.005, 0.379, 9)
        .rotateZ(half)
        .translate(0, 0, z),
      red,
    );
    pair.add(
      new T.CylinderGeometry(0.0087, 0.0086, 0.037, 9)
        .rotateZ(half)
        .translate(-0.175, 0, z),
      gold,
    );
  }
  const sticks = new T.Mesh(pair.finish(), tint);
  sticks.name = "空位 · 红筷";
  scene.add(sticks);
  const kit = furnishing(1.27);
  kit.shape(0, 0.037, 0, 0.224, 0.011, 0.176, 0x863419, 0.19, 0, 0, 15);
  for (let i = -2; i <= 2; i++) {
    kit.shape(
      0.021 * i,
      0.062 - 0.003 * i * i,
      0,
      0.043,
      0.052,
      0.112,
      i === -2 ? 0xb78754 : 0xffdfaa,
      0.28,
      0.012,
      0.32,
      8,
    );
  }
  for (let i = 0; i < 7; i++) {
    const dx = range(-0.043, 0.043);
    const dz = range(-0.02, 0.02);
    kit.filament(
      [
        [dx - 0.026, 0.083, dz - 0.02],
        [dx, 0.096, dz],
        [dx + 0.015, 0.089, dz + 0.046],
      ],
      0.0042,
      i === 0 ? chili : leek,
      5,
    );
  }
  kit.vessel(
    -0.211,
    0,
    0.211,
    [
      [0, 0.102],
      [0.025, 0.102],
      [0.053, 0.143],
      [0.058, 0.17],
      [0, 0.17],
    ],
    0x962c17,
    20,
  );
  const portion = new T.Mesh(kit.finish(), tint);
  portion.name = "空位 · 添菜";
  portion.position.set(100, y0, 56.039);
  scene.add(portion);
  const flesh = furnishing(1.33);
  for (let i = -3; i <= 3; i++) {
    flesh.shape(
      0.021 * i,
      0.136 + 0.005 * i,
      -1.119,
      0.026,
      0.069,
      0.047,
      i === -3 ? 0xb17f48 : 0xf6d99b,
      0.19,
      -0.35,
      0.17,
      8,
    );
  }
  const flank = new T.Mesh(flesh.finish(), tint);
  flank.name = "鲈鱼 · 夹过";
  platter.add(flank);
  return (shared: boolean) => {
    portion.visible = shared;
    flank.visible = shared;
    sticks.position.set(
      shared ? 99.752 : 100,
      shared ? y0 + 0.035 : y0 + 0.064,
      shared ? 56.015 : 56.028,
    );
    sticks.rotation.y = shared ? -half - 0.018 : 0.313;
  };
}
export function feast(): ReunionFrame {
  table();
  covers();
  const dishesPlate = dishes();
  const animate = steam();
  const seat = takeASeat(dishesPlate);
  return (clock, _p, _second, _z, state) => {
    seat(!!state?.chair);
    dishesPlate.rotation.y = 0.022 * clock;
    animate(clock);
  };
}
