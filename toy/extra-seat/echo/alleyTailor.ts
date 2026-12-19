import * as T from "three";
import {
  box,
  bright,
  floor,
  glow,
  half,
  pi,
  plane,
  pool,
  scene,
  tube,
  vec,
} from "./art";
import { block } from "./plan";
import {
  bone,
  bottle,
  bronze,
  clockFace,
  coal,
  cord,
  cream,
  dice,
  dusk,
  gradient,
  grain,
  haze,
  metal,
  oak,
  pick,
  potted,
  range,
  ring,
  shadowAt,
  silk,
  soft,
  spindle,
  surface,
  textPlate,
  turned,
  unlit,
  walnut,
  wine,
} from "./reunionCraft";
import { sewing } from "./alleyNeedle";

const timber = 0x785339;
const wall = 0xb9b9a4;
const blue = 0x366266;
const shade = 0x323e3f;
const shopX = -15.398;
function doorway(z: number) {
  const x = -12.111;
  const width = 1.791;
  box(x, 2.686, z, 0.247, 0.633, width, wall, 0);
  for (const t of [-1, 1]) {
    box(x, 1.18, z + t * 0.866, 0.251, 2.361, 0.072, shade);
    box(x + 0.089, 1.176, z + t * 0.842, 0.079, 2.354, 0.025, metal);
    box(x - 0.096, 1.191, z + t * 0.846, 0.072, 2.357, 0.031, metal);
  }
  box(x, 2.339, z, 0.263, 0.084, 1.796, shade);
  box(x, 0.018, z, 0.31, 0.039, 1.791, metal);
  for (let i = 0; i < 5; i++) {
    box(x + 0.108 - i * 0.047, 0.037, z, 0.012, 0.009, 1.78, coal);
  }
  box(x - 0.159, 2.547, z, 0.128, 0.286, 1.78, shade, 4);
  box(x - 0.125, 2.309, z, 0.107, 0.087, 1.751, metal, 4);
  for (let i = 0; i < 4; i++) {
    box(x - 0.109, 2.232 + i * 0.052, z, 0.078, 0.046, 1.739, 0x737d79, 4);
  }
  box(x - 0.15, 2.211, z, 0.076, 0.04, 1.75, coal);
  const track = unlit(360, 84, (c, w, h) => {
    gradient(c, 0, 0, w, h, ["#172f36", "#314346", "#2a4546"]);
    c.fillStyle = "#9e9e77";
    c.font = "bold 37px SimSun,serif";
    c.textAlign = "center";
    c.fillText("缝补  ·  改衣", w * 0.5, 56);
    grain(c, w, h, 2040, 0.13);
  });
  plane(track, x - 0.241, 2.68, z, 1.428, 0.321, -half);
  pool(x - 0.376, 2.341, z, 0xf7b579, 1.141, 2.467);
}
function shell() {
  floor(-15.319, 10, 6.638, 12, 0x99734d, 2);
  for (const s of [-1, 1]) {
    const z = 10 + s * 5.945;
    box(shopX, 1.493, z, 6.545, 2.993, 0.179, wall, 0);
    box(shopX, 0.622, z, 6.547, 1.245, 0.227, blue, 0);
    box(shopX, 1.253, z, 6.537, 0.034, 0.251, timber, 2);
    box(shopX, 0.071, z, 6.549, 0.143, 0.241, shade);
    block(-18.741, -12.18, z - 0.081, z + 0.081, 3, "atelier");

    box(-17.113, 2.865, 10 + 3.829 * s, 3.064, 0.26, 0.169, 0x615f52, 1);
    box(-13.358, 2.928, 10 + 3.829 * s, 4.473, 0.149, 0.156, 0x615f52, 1);
  }
  block(-18.742, -18.571, 4, 16, 3, "atelier");
  box(-18.646, 0.384, 10, 0.19, 0.77, 12.002, blue, 0);
  box(-18.646, 2.766, 10, 0.182, 0.46, 12.002, wall, 0);
  for (const s of [-1, 1]) {
    box(-18.646, 1.63, 10 + s * 4.586, 0.19, 1.988, 2.91, wall, 0);
  }
  box(-18.537, 0.776, 10, 0.387, 0.084, 6.42, 0x908b75, 1);
  for (let i = -4; i <= 4; i++) {
    const z = 10 + i * 0.776;
    box(-18.563, 1.674, z, 0.085, 1.861, 0.041, shade);
    box(-18.442, 1.656, z, 0.028, 1.763, 0.021, metal);
  }
  for (const y of [0.846, 2.063, 2.556]) {
    box(-18.56, y, 10, 0.122, 0.05, 6.312, shade);
  }
  for (const y of [1.11, 1.46, 1.831]) {
    tube(-18.438, y, 6.89, -18.438, y, 13.11, 0.011, metal);
  }
  box(-18.513, 0.082, 10, 0.139, 0.164, 11.937, shade);
  for (let i = 0; i < 24; i++) {
    box(-18.497 + i * 0.271, 0.001, 10, 0.004, 0.004, 11.891, 0x69482e);
  }
  doorway(5.975);
  doorway(14.067);
  for (const y of [0.276, 1.029, 2.746]) {
    tube(-12.287, y, 7.089, -12.287, y, 12.833, 0.02, 0x704437);
  }
  // The same carry pole, now close enough to touch from the workbench.
  tube(-18.407, 2.591, 6.946, -18.407, 2.591, 13.052, 0.022, bronze);
}
function alleyNight() {
  const near = unlit(1024, 576, (c, w, h) => {
    gradient(
      c,
      0,
      0,
      w,
      h,
      ["#0b1524", "#172d37", "#22404b", "#22383c", "#102c3c"],
      true,
    );
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 6; i++) {
        const x = 12 + i * 177;
        const y = 3 + j * 152;
        c.fillStyle = "#101c24";
        c.fillRect(x, y, 133, 118);
        const lit = dice() > 0.61;
        gradient(
          c,
          x + 7,
          y + 7,
          119,
          104,
          lit
            ? ["#bf955e", "#756e59", "#283a3f"]
            : ["#244151", "#193040", "#0b222f"],
          true,
        );
        if (lit) {
          for (let k = 0; k < 6; k++) {
            c.fillStyle = "#3b44453a";
            c.fillRect(x + 7 + k * 7, y + 7, 4, 103);
          }
          haze(c, x + 67, y + 16, 115, "#dfbd8033");
        }
        c.fillStyle = "#112933";
        c.fillRect(x + 64, y + 7, 4, 105);
        c.fillRect(x + 7, y + 39, 119, 5);
        c.fillStyle = "#63706b";
        c.fillRect(x - 5, y + 116, 144, 5);
        c.fillStyle = "#1c2527";
        c.fillRect(x + 136, y, 7, 185);
        if (i % 2) {
          c.fillStyle = "#35474b";
          c.fillRect(x + 71, y + 97, 84, 47);
          c.fillStyle = "#1f3439";
          c.beginPath();
          c.arc(x + 98, y + 121, 19, 0, pi * 2);
          c.fill();
          c.strokeStyle = "#455857";
          for (let t = 1; t < 5; t++) {
            c.beginPath();
            c.arc(x + 98, y + 121, 4 * t, 0, pi * 2);
            c.stroke();
          }
        }
      }
    }
    gradient(
      c,
      0,
      0,
      w,
      h,
      ["#07162777", "#08233124", "#1a61603e", "#09161eb7"],
      true,
    );
    grain(c, w, h, 41200, 0.071);
  });
  plane(near, -22.413, 1.713, 10, 16.47, 9.25, half);
  for (const s of [-1, 1]) {
    plane(near, -21.021, 1.813, 10 + 4.733 * s, 4.312, 9.253, s > 0 ? pi : 0);
  }
  for (let i = 0; i < 4; i++) {
    cord(
      0.011,
      coal,
      [
        [-20.118, 2.644 - i * 0.049, 4.61],
        [-20.822, 1.734 - i * 0.083, 9.12],
        [-20.583, 2.477 - i * 0.044, 15.06],
      ],
      9,
    );
  }
  const film = unlit(
    512,
    320,
    (c, w, h) => {
      for (let j = 0; j < 428; j++) {
        const x = dice() * w;
        const y = dice() * h;
        c.fillStyle = pick(["#b7e8eb30", "#102c353c", "#b6d7e62a"]);
        c.fillRect(x, y, range(0.38, 1.09), range(0.25, 19.37));
      }
    },
    true,
  );
  const map = film.map!;
  map.wrapT = T.RepeatWrapping;
  plane(film, -18.774, 1.691, 10, 6.49, 1.917, half);
  pool(-17.827, 1.892, 9.817, 0x589fb8, 2.718, 4.278);
  return (time: number) => {
    map.offset.y = time * 0.579;
  };
}
function bolts() {
  // Parallel hooks and a rack of garment bags leave both paths around the
  // treadle clear. The hanging clothes turn the outer path into a blind bend.
  const x = -12.659;
  const z = 10.077;
  block(x - 0.408, x + 0.427, z - 2.686, z + 2.686, 2.117, "atelier");
  box(x + 0.353, 1.374, z, 0.079, 2.564, 5.366, timber, 2);
  for (const s of [-1, 1]) {
    box(x, 1.389, z + s * 2.612, 0.752, 2.659, 0.081, timber, 2);
    box(x, 1.09, z + s * 0.963, 0.676, 2.107, 0.047, walnut, 2);
  }
  for (const y of [0.121, 0.884, 2.127, 2.66]) {
    box(x, y, z, 0.832, 0.058, 5.337, timber, 2);
    box(x - 0.426, y, z, 0.019, 0.031, 5.339, bronze);
  }
  for (let i = -3; i <= 3; i++) {
    const xx = x - 0.027;
    const zz = z + i * 0.743;
    box(
      xx,
      0.53,
      zz,
      0.692,
      0.631,
      0.691,
      i % 2 === 0 ? 0x956a42 : 0x7f5a3b,
      1,
    );
    box(xx - 0.354, 0.57, zz, 0.021, 0.077, 0.193, bronze);
    const h = range(0.283, 0.441);
    box(
      xx,
      2.173 + h * 0.5,
      zz,
      0.631,
      h,
      0.634,
      pick([0x966940, 0xa07a56, 0x9e8e75]),
      1,
    );
    box(xx, 2.175 + h * 0.5, zz, 0.64, h + 0.009, 0.053, 0xc6a577);
    box(xx - 0.325, 2.166 + h * 0.5, zz + 0.111, 0.012, 0.122, 0.189, 0xbdb19a);
  }
  for (const s of [-1, 1]) {
    for (let k = 0; k < 5; k++) {
      const zz = z + s * (1.197 + 0.291 * k);
      const tone = pick([
        0x98504a, 0x7a7873, 0x524b4c, 0x475a6b, 0xb8a493, 0x44645c,
      ]);
      const h = range(0.851, 1.124);
      spindle(x - 0.095, 0.913 + h * 0.5, zz, 0.127, h, tone, 12);
      spindle(x - 0.095, 1.016 + h * 0.797, zz, 0.128, 0.082, 0xd4ba90, 12);
      spindle(x - 0.095, 0.921 + h, zz, 0.07, 0.048, 0x97744f, 11);
      spindle(x - 0.095, 0.951 + h, zz, 0.048, 0.016, 0x3c2e23, 11);
    }
  }
  for (let i = -2; i <= 2; i++) {
    const zz = z + i * 0.324;
    for (let j = 0; j < 5; j++) {
      const tint = pick([
        0x762528, 0x7d533d, 0x656671, 0xa28861, 0x649070, 0x2a3940,
      ]);
      soft(
        x - 0.093,
        0.988 + j * 0.112,
        zz,
        0.511,
        0.111,
        0.301,
        tint,
        0.047,
        5,
        range(-0.133, 0.093),
      );
    }
  }
  box(x, 1.663, z, 0.747, 0.043, 1.897, timber, 2);
  for (let i = 0; i < 10; i++) {
    const zz = z - 0.814 + i * 0.181;
    const tone = pick([0x7c5846, 0x8a2f21, 0x41635d, 0xc0af88]);
    spindle(x - 0.147, 1.789, zz, 0.07, 0.231, tone, 10);
    for (const y of [1.702, 1.917]) {
      spindle(x - 0.147, y, zz, 0.079, 0.017, cream, 10);
    }
  }
}
function jacket(x: number, y: number, z: number, angle: number, color: number) {
  const dx = Math.sin(angle);
  const dz = Math.cos(angle);
  const p = (side: number, front: number) => [
    x + dz * side + dx * front,
    z - dx * side + dz * front,
  ];
  const [lx, lz] = p(-0.25, 0);
  const [rx, rz] = p(0.25, 0);
  cord(
    0.009,
    bronze,
    [
      [lx, y - 0.162, lz],
      [x, y - 0.044, z],
      [rx, y - 0.162, rz],
      [lx, y - 0.162, lz],
    ],
    9,
  );
  cord(
    0.008,
    metal,
    [
      [x, y - 0.039, z],
      [x - 0.047, y + 0.01, z],
      [x, y + 0.06, z],
      [x + 0.033, y + 0.011, z],
    ],
    7,
  );
  const material = (u: number, v: number) => {
    const side = (u - 0.5) * (0.432 + 0.113 * v + 0.086 * Math.sin(v * 3.1));
    const front = 0.053 + 0.027 * Math.sin(8 * pi * u + 1.024 * v) + 0.033 * v;
    const [xx, zz] = p(side, front);
    return vec(
      xx,
      y -
        0.081 -
        v * 0.976 -
        0.14 * Math.abs(u - 0.5) -
        0.031 * Math.sin(u * pi * 3) * v,
      zz,
    );
  };
  surface(18, 8, material, color);
  surface(18, 8, material, color, 5, true);
  for (const s of [-1, 1]) {
    const [a, b] = p(0.249 * s, 0);
    soft(
      a,
      y - 0.458,
      b,
      0.119,
      0.676,
      0.132,
      color,
      0.049,
      5,
      angle,
      0,
      s * 0.14,
    );
  }
}
function drying() {
  const x = -15.391;
  const z = 12.658;
  block(x - 0.939, x + 0.913, z - 0.376, z + 0.36, 1.991, "atelier");
  shadowAt(x, z, 2.626, 1.24);
  for (const s of [-1, 1]) {
    const xx = x + s * 0.829;
    box(xx, 0.096, z, 0.078, 0.066, 0.651, metal);
    tube(xx, 0.09, z, xx, 1.932, z, 0.023, metal);
    for (const t of [-1, 1]) {
      ring(xx, 0.067, z + t * 0.286, 0.037, 0.013, coal, half, 0, 11);
    }
  }
  tube(x - 0.839, 1.916, z, x + 0.839, 1.916, z, 0.027, metal);
  for (let i = -2; i <= 2; i++) {
    jacket(
      x + 0.273 * i,
      1.936,
      z,
      half + range(-0.231, 0.37),
      pick([0x29383c, 0x582f24, 0x7d6d4c, 0x4b6166]),
    );
  }
  box(x, 0.28, z, 1.611, 0.043, 0.519, oak, 2);
  for (const side of [-1, 1]) {
    box(x + 0.39 * side, 0.487, z, 0.66, 0.368, 0.49, timber, 1);
    box(x + 0.39 * side, 0.49, z, 0.104, 0.389, 0.5, 0xcfa77b);
  }
}
function equipment() {
  const x = -15.517;
  const z = 4.529;
  block(-17.176, -13.939, 4.147, 4.912, 1.17, "atelier");
  box(x, 0.464, z, 3.197, 0.886, 0.634, timber, 2);
  box(x, 0.941, z, 3.281, 0.069, 0.722, oak, 2);
  for (let i = -2; i <= 2; i++) {
    box(x + i * 0.63, 0.508, z + 0.329, 0.599, 0.657, 0.036, walnut, 2);
    box(x + i * 0.63, 0.646, z + 0.354, 0.149, 0.027, 0.029, bronze);
  }
  potted(x - 1.23, 0.977, z, 0.309, 11);
  for (let i = -2; i <= 2; i++) {
    const xx = x + 0.156 * i;
    bottle(
      xx,
      0.977,
      z,
      range(0.223, 0.31),
      0.059,
      pick([dusk, bone, blue]),
      coal,
    );
  }
  for (let i = 0; i < 4; i++) {
    soft(
      x + 0.786,
      1.028 + 0.102 * i,
      z,
      0.481,
      0.099,
      0.441,
      pick([silk, 0x8b5d49, 0x6a8187]),
      0.039,
    );
  }
  textPlate(
    x,
    1.879,
    4.203,
    2.347,
    0.543,
    0,
    "青 禾 缝 补 店",
    "#e1c393",
    "#523425",
  );
  textPlate(
    x,
    1.528,
    4.204,
    1.373,
    0.132,
    0,
    "换拉链   ·   改裤脚   ·   织补",
    "#ceb58b",
    "#39251d",
  );
  clockFace(-17.916, 2.138, 4.193, 0.296, 0, 51);
  const XX = -15.889;
  const ZZ = 15.514;
  block(XX - 1.263, XX + 1.257, 15.169, 15.876, 0.931, "atelier");
  box(XX, 0.883, ZZ, 2.482, 0.071, 0.692, oak, 2);
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      const a = XX + s * 1.108;
      const b = ZZ + t * 0.221;
      box(a, 0.432, b, 0.066, 0.859, 0.064, walnut, 2);
    }
  }
  for (let i = 0; i < 5; i++) {
    soft(
      XX + 0.747,
      0.963 + i * 0.078,
      ZZ,
      0.549,
      0.072,
      0.431,
      pick([blue, cream, coal, wine]),
      0.032,
    );
  }
  const ix = XX - 0.418;
  soft(ix, 0.961, ZZ, 0.348, 0.074, 0.162, metal, 0.033);
  soft(ix, 1.012, ZZ, 0.336, 0.096, 0.155, 0xbb3e2f, 0.044);
  cord(
    0.021,
    cream,
    [
      [ix - 0.119, 1.019, ZZ],
      [ix - 0.101, 1.131, ZZ],
      [ix + 0.077, 1.121, ZZ],
      [ix + 0.124, 1.042, ZZ],
    ],
    9,
  );
  cord(
    0.01,
    coal,
    [
      [ix - 0.129, 1.033, ZZ],
      [ix - 0.197, 0.937, ZZ - 0.031],
      [ix - 0.332, 0.942, ZZ + 0.121],
      [ix - 0.392, 1.195, 15.729],
      [ix - 0.301, 1.322, 15.796],
    ],
    10,
  );
  box(ix - 0.285, 1.329, 15.826, 0.124, 0.124, 0.061, bone);
  for (let j = 0; j < 9; j++) {
    const xx = XX - 0.819 + j * 0.216;
    box(
      xx,
      1.846,
      15.786,
      0.194,
      0.471,
      0.021,
      0xbfac83,
      5,
      0,
      range(-0.049, 0.056),
    );
    for (let i = 0; i < 6; i++) {
      box(
        xx,
        1.704 + i * 0.039,
        15.771,
        range(0.063, 0.154),
        0.007,
        0.007,
        i % 3 ? shade : wine,
      );
    }
    box(xx, 2.093, 15.779, 0.039, 0.106, 0.031, bronze);
  }
  textPlate(
    XX,
    2.449,
    15.788,
    1.977,
    0.272,
    pi,
    "取 件 凭 票",
    "#cad6bd",
    "#263f39",
  );
}
function pendant(x: number, z: number, h: number) {
  tube(x, 3, z, x, h + 0.219, z, 0.012, coal);
  spindle(x, h + 0.232, z, 0.071, 0.158, shade, 12);
  turned(
    x,
    h,
    z,
    [
      [0.314, 0],
      [0.319, 0.026],
      [0.13, 0.2],
      [0.091, 0.23],
      [0, 0.23],
    ],
    0x45645c,
    22,
  );
  ring(x, h + 0.023, z, 0.317, 0.013, 0x667971, 0, half, 24);
  const bulb = new T.Mesh(new T.SphereGeometry(0.094, 12, 8), bright(0xffd495));
  bulb.position.set(x, h + 0.013, z);
  scene.add(bulb);
  glow(x, h - 0.082, z, 0xffb863, 0.88, 0.607, 0.328);
  pool(x, h - 0.123, z, 0xffc27d, 1.847, 4.231);
}
export function tailor() {
  shell();
  bolts();
  drying();
  equipment();
  const stitch = sewing();
  const rain = alleyNight();
  pendant(-15.376, 6.649, 2.496);
  pendant(-15.884, 10.091, 2.347);
  pendant(-15.18, 13.922, 2.429);
  return (time: number, progress: number) => {
    stitch(progress);
    rain(time);
  };
}
