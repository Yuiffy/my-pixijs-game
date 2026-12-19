import * as T from "three";
import {
  ball,
  box,
  bright,
  fixed,
  glow,
  half,
  label,
  line,
  paint,
  pi,
  piece,
  plane,
  pool,
  scene,
  shadow,
  tube,
} from "./art";
import { block } from "./plan";
import type { Play } from "./play";

const y = -7.2;
const dark = 0x36261f;
const olive = 0x6b7945;
const brass = 0xcd9854;
const paper = 0xefe1c3;
const iron = 0x273232;
const oak = 0x7e4a2e;

const green = 0x3d6555;
const red = 0xb63827;
const stock = [0x937459, 0x386863, 0x9e4132, 0xd0b472];

function plant(x: number, h: number, z: number, r: number, edible = false) {
  const shape = [
    [0.4, 0],
    [0.74, 0.12],
    [0.88, 1.13],
    [1, 1.16],
    [1, 1.33],
    [0.88, 1.33],
    [0.85, 1.21],
    [0.44, 0.29],
    [0, 0.28],
  ];
  const geom = new T.LatheGeometry(
    shape.map(([u, v]) => new T.Vector2(u * r, v * r)),
    24,
  );
  fixed(geom.translate(x, h, z), edible ? 0xa54f32 : 0xe0b481, 5);
  tube(x, h + 1.14 * r, z, x, h + 1.21 * r, z, r * 0.815, 0x392513);
  for (let i = 0; i < 22; i++) {
    const a = i * 2.3996;
    const length = r * (1.01 + (i % 7) * 0.23);
    const u = Math.sin(a);
      const v = Math.cos(a);
    const s = (i % 3) * 0.22 * r;
    const w = x + u * length;
      const t = z + v * length;
    const b = h + r * (1.934 + (i % 6) * 0.413);
    const midY = edible ? b : b + r * 0.78;
    const tone = [0x436040, olive, 0x314731, 0x88a648][i % 4];
    line(
      [
        [x + s * u, h + 1.08 * r, z + s * v],
        [x + length * 0.56 * u, midY, z + length * v * 0.56],
        [w, b, t],
      ],
      r * (edible ? 0.047 : 0.033),
      tone,
    );
    if (edible) continue;
    const leaf = new T.SphereGeometry(0.5, 9, 6).scale(
      r * 0.53,
      r * 0.13,
      r * 1.477,
    );
    leaf.rotateX(0.56);
    leaf.rotateY(a);
    leaf.translate(w, b, t);
    fixed(leaf, tone, 5);
  }
}
function faceClock(x: number, z: number, side: number) {
  const t = paint(512, 512, (c, w, h) => {
    c.fillStyle = "#51321f";
    c.beginPath();
    c.arc(256, 256, 255, 0, 2 * pi);
    c.fill();
    c.fillStyle = "#e2d6ad";
    c.beginPath();
    c.arc(256, 256, 225, 0, 2 * pi);
    c.fill();
    c.translate(w / 2, h / 2);
    c.fillStyle = "#33221b";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "bold 43px SimSun";
    for (let j = 0; j < 60; j++) {
      const a = (j * pi) / 30;
      if (j % 5 === 0) c.fillText(String(j / 5 || 12), Math.sin(a) * 164, -Math.cos(a) * 164);
      c.save();
      c.rotate(a);
      c.fillRect(-2, -215, 4, j % 5 ? 10 : 22);
      c.restore();
    }
    for (const [theta, len, b] of [
      [(6.7 * pi) / 6, 113, 12],
      [(42 * pi) / 30, 170, 8],
      [(9 * pi) / 30, 201, 3],
    ]) {
      c.save();
      c.rotate(theta);
      if (b === 3) c.fillStyle = "#b22415";
      c.fillRect(-b / 2, -len, b, len + 22);
      c.restore();
    }
    c.fillStyle = "#502710";
    c.beginPath();
    c.arc(0, 0, 11, 0, 2 * pi);
    c.fill();
  });
  plane(
    new T.MeshBasicMaterial({ map: t, alphaTest: 0.4, color: 0xd4b891 }),
    x,
    y + 2.091,
    z,
    0.682,
    0.682,
    side * half,
  );
}
function panel(x: number, side: number, z: number, color: number) {
  const u = x + side * 4.847;
  for (const t of [-1, 1]) {
    box(u, y + 1.21, z + t * 0.814, 0.131, 2.43, 0.123, oak, 2);
    box(u - side * 0.078, y + 1.219, z + t * 0.765, 0.032, 2.413, 0.036, brass);
  }
  box(u, y + 2.413, z, 0.182, 0.127, 1.761, oak, 2);
  box(u, y + 1.169, z, 0.092, 2.341, 1.535, color, 2);
  for (const h of [0.547, 1.559]) {
    box(
      u - side * 0.054,
      y + h,
      z,
      0.032,
      h < 1 ? 0.691 : 1.178,
      1.194,
      dark,
      2,
    );
    box(
      u - side * 0.069,
      y + h,
      z,
      0.041,
      h < 1 ? 0.609 : 1.091,
      1.119,
      color,
      2,
    );
  }
  tube(
    u - side * 0.079,
    y + 1.114,
    z + 0.568,
    u - side * 0.222,
    y + 1.114,
    z + 0.568,
    0.031,
    brass,
  );
  tube(
    u - side * 0.213,
    y + 1.114,
    z + 0.568,
    u - side * 0.213,
    y + 1.114,
    z + 0.289,
    0.029,
    brass,
  );
}
function bench(
  x: number,
  z: number,
  w: number,
  h: number,
  d: number,
  m: number,
) {
  block(x - w / 2, x + w / 2, z - d / 2, z + d / 2, h, "dawn_detail");
  box(x, y + h * 0.504, z, w - 0.02, h * 0.975, d - 0.017, m, 2);
  box(x, y + h, z, w + 0.036, 0.042, d + 0.029, m, 2);
  shadow(x, z, w * 1.51, d * 1.35);
  for (const s of [-1, 1]) for (const j of [-1, 1]) {
      box(
        x + s * w * 0.248,
        y + h * 0.516,
        z + j * d * 0.502,
        w * 0.473,
        h * 0.833,
        0.035,
        m,
        2,
      );
      box(
        x + s * 0.11 * w,
        y + h * 0.667,
        z + j * (d * 0.5 + 0.033),
        0.094,
        0.036,
        0.033,
        brass,
      );
    }
}
function littleBooks(x: number, h: number, z: number, n: number) {
  for (let i = 0; i < n; i++) {
    const b = 0.218 + 0.116 * Math.abs(Math.sin((i + 3) * 0.732));
    const u = x + i * 0.074;
    box(u, h + b * 0.5, z, 0.07, b, 0.232, stock[i % 4], 0);
    box(u, h + 0.066, z - 0.118, 0.064, 0.012, 0.009, paper);
    if (i % 3) box(u, h + b - 0.046, z - 0.118, 0.052, 0.032, 0.009, paper);
  }
}
function radiator(x: number, z: number) {
  box(x, y + 2.241, z, 0.391, 0.481, 1.749, 0xddd3b9);
  box(x - 0.201, y + 2.107, z, 0.023, 0.133, 1.677, 0x343633);
  for (let i = 0; i < 6; i++) box(
      x - 0.212,
      y + 2.036 + i * 0.021,
      z,
      0.029,
      0.008,
      1.639,
      0xbfb79c,
      5,
      0,
      -0.11 + i * 0.051,
      0,
    );
  box(x - 0.217, y + 2.286, z + 0.63, 0.013, 0.106, 0.196, iron);
  piece(
    scene,
    bright(0xc9ecad),
    x - 0.226,
    y + 2.267,
    z + 0.626,
    0.013,
    0.033,
    0.068,
  );
  line(
    [
      [x, y + 2.174, z - 0.813],
      [x - 0.163, y + 2.083, z - 1.059],
      [x - 0.114, y + 1.812, z - 1.086],
      [x + 0.031, y + 1.863, z - 1.163],
    ],
    0.023,
    paper,
  );
}
function moveIn(x: number) {
  bench(x + 3.062, 172.021, 3.23, 0.804, 0.799, 0x926749);
  plant(x + 4.216, y + 0.834, 172.014, 0.231);
  for (let i = 0; i < 5; i++) {
    box(
      x + 2.082,
      y + 0.854 + i * 0.058,
      172.038,
      0.719,
      0.038,
      0.438,
      i % 2 ? paper : 0x6c3531,
      0,
      0.19 * Math.sin(i * 4),
    );
    box(
      x + 2.082,
      y + 0.833 + i * 0.058,
      172.034,
      0.746,
      0.013,
      0.447,
      i % 2 ? 0x43362a : red,
      0,
      0.19 * Math.sin(i * 4),
    );
  }
  label(
    x + 2.96,
    y + 1.772,
    170.133,
    2.44,
    0.714,
    0,
    "云 岸 里",
    "１８０４      交付资料",
    "#354640",
    "#dcc68c",
  );
  // The same marks seen in the unfinished flat, half concealed by a paint test.
  for (let i = 0; i < 4; i++) {
    const tone = [0xb2a181, 0xc39368, 0xb18b68, 0xa0654c][i];
    box(x + 4.873, y + 1.371, 175.57 + i * 0.621, 0.043, 0.937, 0.54, tone, 0);
    box(
      x + 4.835,
      y + 1.131 + i * 0.068,
      175.64,
      0.023,
      0.017,
      0.326,
      i === 3 ? red : oak,
    );
  }
  for (let j = 0; j < 3; j++) {
    const u = x - 3.318 + j * 0.64;
    const b = y + 0.784;
    tube(u, y + 0.019, 178.187, u, b, 178.187, 0.273, 0xe2eee1);
    tube(u, b - 0.177, 178.187, u, b - 0.035, 178.187, 0.281, green);
    tube(u, b, 178.187, u, b + 0.055, 178.187, 0.284, 0xd0b078);
    line(
      [
        [u - 0.26, b - 0.11, 178.187],
        [u, b + 0.239, 178.187],
        [u + 0.26, b - 0.11, 178.187],
      ],
      0.012,
      iron,
    );
  }
  block(x - 3.623, x - 1.63, 177.93, 178.44, 0.864, "paint");
  box(x + 4.703, y + 1.221, 178.615, 0.236, 2.44, 1.48, 0xb89e7a, 2);
  for (let i = 0; i < 7; i++) box(
      x + 4.3 - i * 0.067,
      y + 1.216,
      178.628,
      0.048,
      2.341,
      1.231,
      0xa48668,
      2,
      0,
      -0.157 + i * 0.017,
    );
  block(x + 3.674, x + 4.89, 177.91, 179.35, 2.421, "planks");
  for (let i = 0; i < 3; i++) {
    box(
      x - 3.984 + i * 0.768,
      y + 1.955,
      170.391,
      0.656,
      1.359,
      0.056,
      stock[i],
      2,
      0,
      0.064 * i,
    );
  }
  panel(x, -1, 177.63, 0xb8814a);
  panel(x, 1, 173.98, 0xaa896a);
  faceClock(x + 4.75, 177.363, -1);
}
function rent(x: number) {
  panel(x, -1, 171.673, 0x6e442f);
  radiator(x + 4.624, 175.65);
  bench(x + 3.016, 172.041, 3.303, 0.829, 0.83, 0x88673e);
  plant(x + 4.057, y + 0.854, 172.149, 0.171);
  littleBooks(x + 1.776, y + 0.855, 171.84, 14);
  faceClock(x - 4.791, 178.148, 1);
  bench(x - 2.737, 172.18, 2.81, 0.719, 0.767, 0x795034);
  box(x - 2.996, y + 1.34, 172.267, 1.209, 0.682, 0.087, iron);
  box(x - 2.996, y + 0.871, 172.314, 0.097, 0.291, 0.207, iron);
  box(x - 2.996, y + 0.76, 172.217, 0.658, 0.028, 0.337, iron);
  label(
    x - 2.996,
    y + 1.34,
    172.325,
    1.102,
    0.581,
    0,
    "休假中",
    "周一见",
    "#234450",
    "#c2ebd5",
  );
  box(x - 2.91, y + 0.754, 172.486, 0.691, 0.026, 0.161, iron);
  for (let i = 0; i < 14; i++) for (let j = 0; j < 4; j++) box(
        x - 3.222 + i * 0.046,
        y + 0.771,
        172.425 + j * 0.036,
        0.042,
        0.007,
        0.031,
        0x44514d,
      );
  tube(
    x - 1.911,
    y + 0.754,
    172.23,
    x - 1.911,
    y + 0.978,
    172.23,
    0.091,
    green,
  );
  box(x - 2.68, y + 0.825, 177.041, 2.548, 1.509, 0.148, oak, 2);
  for (let i = 0; i < 10; i++) box(
      x - 3.796 + i * 0.243,
      y + 1.223,
      176.927,
      0.219,
      0.552,
      0.061,
      0xb58456,
      2,
    );
  for (let i = 0; i < 24; i++) {
    const u = x - 3.797 + i * 0.098;
    ball(
      u,
      y + 0.957 + 0.021 * Math.sin(i * 3),
      175.453,
      0.216,
      0.213 + 0.049 * Math.cos(i * 1.49),
      1.634,
      i % 4 < 2 ? 0x709fa7 : 0x85a9a5,
    );
  }
  for (const s of [-1, 1]) box(
      x - 2.681,
      y + 0.979,
      174.924 + s * 0.114,
      2.51,
      0.021,
      0.067,
      0xb6c6b9,
      0,
    );
  box(x - 2.686, y + 0.888, 173.491, 2.469, 0.192, 0.366, 0xdcd6ae, 0);
  // With the red envelope on the shelf a second folded quilt waits for guests.
  for (let j = 0; j < 3; j++) {
    box(
      x - 2.621,
      y + 1.074 + j * 0.098,
      173.694,
      1.212,
      0.106,
      0.621,
      j % 2 ? 0xe3cec0 : 0xbca485,
      0,
      0.094,
    );
    for (const a of [-1, 1]) box(
        x - 2.627 + a * 0.287,
        y + 1.132 + j * 0.098,
        173.688,
        0.047,
        0.008,
        0.623,
        0x9a5a47,
        0,
        0.094,
      );
  }
  for (const s of [-1, 1]) {
    ball(
      x - 1.052 + s * 0.112,
      y + 0.046,
      175.502 + s * 0.016,
      0.199,
      0.089,
      0.336,
      0x35504e,
    );
    ball(
      x - 1.052 + s * 0.112,
      y + 0.082,
      175.457,
      0.191,
      0.124,
      0.196,
      0x595439,
    );
  }
  plant(x + 2.382, y + 0.528, 180.471, 0.128, true);
  plant(x - 3.836, y + 0.528, 180.487, 0.153);
  bench(x + 3.713, 179.323, 1.488, 0.891, 0.667, 0x785531);
  for (let i = 0; i < 3; i++) tube(
      x + 3.269 + i * 0.383,
      y + 0.921,
      179.31,
      x + 3.269 + i * 0.383,
      y + 1.117,
      179.31,
      0.102,
      paper,
    );
  label(
    x + 3.234,
    y + 1.87,
    170.131,
    1.793,
    0.816,
    0,
    "好 好 吃 饭",
    "到家报个平安",
    "#9e4a35",
    "#eedcbe",
  );
}

function hometown(x: number) {
  panel(x, 1, 172.74, 0x632e20);
  panel(x, -1, 178.074, 0x7b4026);
  faceClock(x + 4.713, 176.73, -1);
  for (const side of [-1, 1]) {
    box(x + side * 4.864, y + 0.629, 175.417, 0.081, 1.231, 10.6, 0x8b5140, 2);
    box(x + side * 4.794, y + 1.241, 175.417, 0.139, 0.061, 10.6, oak, 2);
    for (let i = 0; i < 20; i++) box(
        x + side * 4.805,
        y + 0.677,
        170.426 + i * 0.534,
        0.034,
        1.023,
        0.03,
        0x573324,
        2,
      );
    for (let i = 0; i < 5; i++) box(
        x + side * 4.791,
        y + 1.511,
        170.582 + i * 2.331,
        0.17,
        3,
        0.16,
        dark,
        2,
      );
    tube(
      x + side * 3.626,
      y + 2.487,
      178.816,
      x + side * 3.626,
      y + 3,
      178.816,
      0.013,
      dark,
    );
    const f = x + side * 3.626;
    ball(f, y + 2.334, 178.816, 0.818, 0.652, 0.786, 0x9e281f);
    for (let j = 0; j < 11; j++) {
      const b = (j - 5) * 0.052;
      tube(
        f,
        y + 2.327 + b,
        178.816,
        f,
        y + 2.341 + b,
        178.816,
        0.412 * Math.sqrt(1 - (b / 0.339) ** 2),
        0xcf4532,
      );
    }
    tube(f, y + 1.984, 178.816, f, y + 2.038, 178.816, 0.221, brass);
    tube(f, y + 1.671, 178.816, f, y + 1.992, 178.816, 0.036, red);
    pool(f, y + 2.171, 178.816, 0xff6333, 0.92, 2.46);
    glow(f, y + 2.202, 178.54, 0xff853e, 1.315, 1.242, 0.186);
  }
  for (let i = 0; i < 6; i++) box(x, y + 2.884, 170.46 + 1.771 * i, 9.672, 0.211, 0.199, 0x6c3726, 2);
  const u = x - 3.493;
  for (let i = 0; i < 5; i++) {
    box(u, y + 0.271 + i * 0.474, 172.036, 2.238, 0.097, 0.628, oak, 2);
    littleBooks(
      u - 0.921,
      y + 0.32 + i * 0.474,
      172.141,
      [23, 17, 21, 17, 12][i],
    );
  }
  for (const j of [-1, 1]) box(u + j * 1.071, y + 1.212, 172.023, 0.117, 2.291, 0.613, dark, 2);
  box(u, y + 1.188, 171.77, 2.214, 2.224, 0.083, dark, 2);
  block(u - 1.167, u + 1.167, 171.717, 172.415, 2.416, "bookcase");
  bench(x - 3.085, 175.419, 2.054, 0.727, 0.947, oak);
  plant(x - 3.742, y + 0.762, 175.471, 0.267);
  tube(
    x - 2.696,
    y + 0.768,
    175.433,
    x - 2.696,
    y + 1.138,
    175.433,
    0.162,
    0x3d6352,
  );
  tube(
    x - 2.696,
    y + 1.111,
    175.433,
    x - 2.696,
    y + 1.161,
    175.433,
    0.162,
    0x304532,
  );
  box(x - 2.349, y + 0.782, 175.422, 0.309, 0.049, 0.289, paper, 0, -0.204);
  bench(x + 4.275, 176.435, 0.773, 0.913, 3.281, 0x6c3928);
  for (let i = 0; i < 3; i++) {
    const z = 175.323 + i * 0.93;
    tube(
      x + 4.282,
      y + 0.937,
      z,
      x + 4.282,
      y + 1.238,
      z,
      0.133,
      [green, paper, 0x974a38][i],
    );
    tube(x + 4.282, y + 1.236, z, x + 4.282, y + 1.281, z, 0.137, dark);
  }
  for (const side of [-1, 1]) {
    label(
      x + side * 1.889,
      y + 1.42,
      170.131,
      0.312,
      2.176,
      0,
      side < 0 ? "岁|岁|平|安|人|长|久" : "年|年|有|余|家|团|圆",
      "",
      "#962f1c",
      "#f8d691",
    );
  }
  // A low rack waiting for luggage just inside the door.
  for (let i = 0; i < 5; i++) box(x + 2.91, y + 0.721, 170.622 + i * 0.132, 2.081, 0.077, 0.113, oak, 2);
  for (const s of [-1, 1]) for (const a of [-1, 1]) box(
        x + 2.918 + s * 0.918,
        y + 0.359,
        170.882 + a * 0.241,
        0.066,
        0.728,
        0.066,
        dark,
        2,
      );
  block(x + 1.86, x + 3.997, 170.502, 171.242, 0.798, "rack");
  box(x + 3.17, y + 1.086, 170.824, 1.248, 0.614, 0.628, green, 0);
  for (const s of [-1, 1]) box(
      x + 3.17 + s * 0.379,
      y + 1.092,
      170.827,
      0.066,
      0.626,
      0.658,
      0x503128,
    );
  line(
    [
      [x + 3.083, y + 1.398, 170.782],
      [x + 3.072, y + 1.496, 170.782],
      [x + 3.279, y + 1.492, 170.782],
      [x + 3.301, y + 1.393, 170.782],
    ],
    0.022,
    dark,
  );
  plant(x + 2.799, y + 0.533, 180.466, 0.157);
  plant(x - 3.18, y + 0.526, 180.477, 0.174, true);
}
function looseEnds(x: number, index: number) {
  // Things carried through the night have a place in the morning.
  const hooks = new T.Group();
  scene.add(hooks);
  hooks.position.set(x - 1.868, y, 170.23);
  if (index === 2) hooks.position.x = x - 2.347;
  box(hooks.position.x, y + 1.924, 170.163, 0.748, 0.129, 0.069, 0x65472f, 2);
  for (let j = 0; j < 3; j++) {
    const a = hooks.position.x - 0.252 + 0.253 * j;
    tube(a, y + 1.941, 170.166, a, y + 1.895, 170.391, 0.025, brass);
  }
  const umbrella = new T.Group();
  hooks.add(umbrella);
  const hook = new T.Mesh(
    new T.TorusGeometry(0.112, 0.019, 7, 17, pi * 1.47),
    bright(0x9e7045),
  );
  hook.position.set(0.112, 1.808, 0.095);
  hook.rotation.z = -0.229;
  umbrella.add(hook);
  piece(umbrella, bright(iron), 0.22, 1.361, 0.095, 0.019, 0.94, 0.019, 2);
  const canopy = new T.Mesh(
    new T.CylinderGeometry(0.091, 0.014, 0.743, 14),
    bright(0x932625),
  );
  canopy.position.set(0.22, 1.311, 0.095);
  umbrella.add(canopy);
  for (let i = 0; i < 7; i++) {
    const a = (i * pi * 2) / 7;
    piece(
      umbrella,
      bright(i % 2 ? 0xbf3326 : 0x651518),
      0.22 + 0.035 * Math.sin(a),
      1.309,
      0.095 + 0.035 * Math.cos(a),
      0.044,
      0.75,
      0.044,
      1,
    );
  }
  piece(umbrella, bright(0x53151e), 0.22, 1.371, 0.095, 0.147, 0.067, 0.147, 2);
  piece(umbrella, bright(0xe0b486), 0.22, 1.371, 0.166, 0.027, 0.029, 0.012, 1);
  const letter = new T.Group();
  scene.add(letter);
  letter.position.set(x + 2.409, y + 1.521, 180.651);
  piece(letter, bright(0xb83321), 0, 0, 0, 0.412, 0.536, 0.018);
  label(
    0,
    0.002,
    -0.014,
    0.385,
    0.502,
    pi,
    "周 宁",
    "回家就好",
    "#8a2e2b",
    "#f4c088",
    0,
    letter,
  );
  const ribbon = new T.Group();
  hooks.add(ribbon);
  piece(ribbon, bright(0x698a8c), -0.196, 1.512, 0.132, 0.201, 0.817, 0.081);
  for (let i = 0; i < 3; i++) piece(
      ribbon,
      bright(paper),
      -0.191,
      1.168 + i * 0.035,
      0.179,
      0.204,
      0.011,
      0.014,
    );
  const card = new T.Group();
  scene.add(card);
  card.position.set(x - 0.318, y + 0.538, 180.418);
  const catNote = new T.MeshBasicMaterial({
    map: paint(208, 208, (c, w, h) => {
      c.fillStyle = "#edd4a4";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#cc7334";
      c.beginPath();
      c.arc(107, 79, 57, 0, pi * 2);
      c.fill();
      for (const s of [-1, 1]) {
        c.beginPath();
        c.moveTo(106 + s * 53, 60);
        c.lineTo(106 + s * 46, 6);
        c.lineTo(106 + s * 22, 44);
        c.fill();
        c.fillStyle = "#413328";
        c.fillRect(104 + s * 24, 69, 5, 11);
        c.fillStyle = "#cc7334";
      }
      c.fillStyle = "#5c3726";
      c.fillRect(103, 88, 9, 5);
      c.textAlign = "center";
      c.font = "bold 30px KaiTi,SimSun";
      c.fillText("小满报平安", 104, 176);
    }),
  });
  plane(catNote, 0, 0.106, 0, 0.228, 0.228, pi, -0.16, 0.06, card);
  card.position.x = x - 3.071;
  return (g: Play) => {
    umbrella.visible = g.story.umbrella;
    ribbon.visible = g.stitch > 0;
    letter.visible = g.side.rested;
    card.visible = g.dryer;
  };
}
export function roomDetails(x: number, index: number) {
  [moveIn, rent, hometown][index](x);
  const update = looseEnds(x, index);
  for (let i = 0; i < 3; i++) {
    const u = x + 1.502 + i * 0.138;
    box(u, y + 1.425, 170.143, 0.124, 0.133, 0.032, 0xc8bfa6);
    box(u, y + 1.43, 170.164, 0.064, 0.091, 0.026, paper, 5, 0, 0, 0.089);
  }
  if (index === 1) {
    const u = x + 4.771;
    for (const z of [173.39, 177.93]) {
      box(u, y + 1.63, z, 0.087, 1.07, 1.383, oak, 2);
      label(
        u - 0.062,
        y + 1.63,
        z,
        1.28,
        0.969,
        -half,
        z < 175 ? "棉 川" : "广 州",
        z < 175 ? "第一班车  ·  06 : 42" : "末班车  ·  23 : 51",
        "#315554",
        "#edc491",
      );
    }
  }
  return update;
}
