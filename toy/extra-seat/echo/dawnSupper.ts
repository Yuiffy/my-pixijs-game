import * as T from "three";
import {
  ball,
  box,
  bright,
  fixed,
  glow,
  paint,
  piece,
  plane,
  pool,
  scene,
  shadow,
  tube,
  pi,
} from "./art";
import type { Play } from "./play";
import { ramp } from "./walker";
import { morningX, phonePlace } from "./lastMeal";
import { block } from "./plan";

const y = -7.2;
const top = y + 0.885;
const walnut = 0x523827;
const celadon = 0x76988c;
const ivory = 0xf7e7cd;
const soup = 0xbe824b;
const brass = 0xf09e55;
const blue = 0x4a6279;

function turned(
  x: number,
  h: number,
  z: number,
  profile: number[][],
  color: number,
) {
  const points = profile.map(([r, b]) => new T.Vector2(r, b));
  fixed(new T.LatheGeometry(points, 32).translate(x, h, z), color, 5);
}
function dish(x: number, z: number, r: number) {
  turned(
    x,
    top,
    z,
    [
      [0.14 * r, 0],
      [0.73 * r, 0.002],
      [r, 0.041],
      [r, 0.048],
      [0.92 * r, 0.046],
      [0.65 * r, 0.019],
      [0, 0.018],
    ],
    0xe0cfb5,
  );
  fixed(
    new T.TorusGeometry(r * 0.915, 0.004, 5, 32)
      .rotateX(pi / 2)
      .translate(x, top + 0.046, z),
    blue,
    5,
  );
}
function food(x: number, z: number) {
  // Sliced poached chicken, scallion oil, oranges with leaves and three hot bowls.
  dish(x, z, 0.236);
  for (let j = 0; j < 2; j++) {
    for (let i = 0; i < 6; i++) {
      const u = x - 0.122 + i * 0.049;
        const v = z + j * 0.152 - 0.077;
      const ht = top + 0.066 + Math.sin(i * 0.61) * 0.014;
      ball(u, ht, v, 0.062, 0.083, 0.164, 0xedd6a4);
      ball(u, ht + 0.028, v, 0.054, 0.041, 0.162, 0xd29e48);
      if (i % 2) ball(
          u,
          ht + 0.014,
          v + (j ? 1 : -1) * 0.076,
          0.021,
          0.024,
          0.009,
          0xaf7858,
        );
    }
  }
  for (let i = 0; i < 11; i++) {
    const u = x - 0.08 + 0.019 * i;
    const v = z + 0.045 * Math.cos(i * 4);
    tube(
      u,
      top + 0.117,
      v,
      u + 0.058 * Math.cos(i),
      top + 0.127,
      v + 0.061 * Math.sin(i),
      0.008,
      i % 2 ? 0x6c8233 : 0x276441,
    );
  }
  dish(x + 0.518, z + 0.263, 0.208);
  for (let i = 0; i < 5; i++) {
    const u = x + 0.518 + 0.1 * Math.cos((i * 2 * pi) / 5);
    const v = z + 0.263 + 0.1 * Math.sin((i * 2 * pi) / 5);
    const h = top + 0.089 + 0.015 * Math.sin(i);
    ball(u, h, v, 0.137, 0.123, 0.133, i % 2 ? 0xec9224 : 0xd66816);
    ball(u, h + 0.062, v, 0.018, 0.009, 0.019, 0x41552b);
    ball(u + 0.024, h + 0.072, v, 0.082, 0.019, 0.042, 0x325b2e);
  }
  dish(x - 0.45, z - 0.236, 0.179);
  for (let i = 0; i < 8; i++) {
    const u = x - 0.45 + 0.072 * Math.sin(i * 0.785);
    const v = z - 0.232 + 0.072 * Math.cos(i * 0.785);
    ball(u, top + 0.049, v, 0.063, 0.071, 0.116, i % 2 ? 0x467431 : 0x80732e);
    ball(u, top + 0.074, v, 0.009, 0.013, 0.089, 0xd5b678);
  }
  turned(
    x + 0.351,
    top,
    z - 0.222,
    [
      [0, 0.001],
      [0.062, 0.001],
      [0.087, 0.064],
      [0.087, 0.069],
      [0.082, 0.067],
      [0.048, 0.013],
      [0, 0.013],
    ],
    ivory,
  );
  tube(
    x + 0.351,
    top + 0.048,
    z - 0.222,
    x + 0.351,
    top + 0.051,
    z - 0.222,
    0.072,
    0x713420,
  );
  for (let i = 0; i < 5; i++) ball(
      x + 0.31 + i * 0.017,
      top + 0.051,
      z - 0.222 + 0.022 * Math.sin(i * 5),
      0.016,
      0.01,
      0.013,
      0xedb64d,
    );
}
function chopsticks(group: T.Group, pos: T.Vector3, yaw: number) {
  const sticks = new T.Group();
  group.add(sticks);
  sticks.position.copy(pos);
  sticks.rotation.y = yaw;
  for (const d of [-1, 1]) {
    const shaft = new T.Mesh(
      new T.CylinderGeometry(0.0053, 0.008, 0.301, 9),
      bright(0xb97744),
    );
    shaft.rotation.x = pi / 2;
    shaft.position.set(d * 0.012, 0.012, 0);
    sticks.add(shaft);
    for (const z of [-0.139, -0.122]) {
      piece(
        sticks,
        bright(0xd4b27e),
        d * 0.012,
        0.012,
        z,
        0.016,
        0.006,
        0.016,
        2,
      ).rotation.x = pi / 2;
    }
    piece(
      sticks,
      bright(0x712a1c),
      d * 0.012,
      0.012,
      -0.092,
      0.016,
      0.044,
      0.016,
      2,
    ).rotation.x = pi / 2;
  }
  return sticks;
}
function bowl(x: number, z: number, s: number) {
  const h = top + 0.004;
  turned(
    x,
    h,
    z,
    [
      [0.062, 0.001],
      [0.063, 0.023],
      [0.073, 0.024],
      [0.101, 0.056],
      [0.12, 0.093],
      [0.124, 0.132],
      [0.117, 0.131],
      [0.111, 0.093],
      [0.085, 0.058],
      [0, 0.031],
    ],
    ivory,
  );
  tube(x, h + 0.073, z, x, h + 0.109, z, 0.108, soup);
  ball(x - 0.031, h + 0.106, z - 0.011, 0.076, 0.041, 0.061, 0xeaddad);
  ball(x + 0.033, h + 0.108, z + 0.039, 0.064, 0.043, 0.061, 0xe4d6a5);
  for (let i = 0; i < 5; i++) box(
      x + 0.048 * Math.cos(i * 1.32),
      h + 0.116,
      z + 0.047 * Math.sin(i * 1.32),
      0.027,
      0.013,
      0.011,
      0x458038,
      5,
      i,
    );
  for (const [r, offset] of [
    [0.123, 0.128],
    [0.121, 0.112],
    [0.064, 0.023],
  ]) {
    fixed(
      new T.TorusGeometry(r, 0.0034, 5, 32)
        .rotateX(pi / 2)
        .translate(x, h + offset, z),
      blue,
      5,
    );
  }
  for (let j = 0; j < 9; j++) {
    const a = j * 0.698;
    const u = x + Math.sin(a) * 0.11;
      const v = z + Math.cos(a) * 0.11;
    ball(u, h + 0.083, v, 0.016, 0.021, 0.016, celadon);
  }
  tube(
    x + 0.18 * s,
    h,
    z + 0.053,
    x + 0.18 * s,
    h + 0.017,
    z + 0.053,
    0.027,
    blue,
  );
  return new T.Vector3(x + s * 0.181, h + 0.011, z);
}
function seat(x: number, z: number, sign: number) {
  const width = 0.598;
  block(x - 0.288, x + 0.288, z - 0.271, z + 0.271, 1.04, "dining");
  shadow(x, z, 1.061, 1.024);
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      const u = x + s * 0.231;
        const v = z + t * 0.217;
      box(u, y + 0.231, v, 0.051, 0.465, 0.051, walnut, 2);
      if (t === sign) box(u, y + 0.743, v, 0.05, 0.563, 0.046, walnut, 2);
    }
    box(x + s * 0.23, y + 0.198, z, 0.029, 0.054, 0.413, walnut, 2);
  }
  box(x, y + 0.458, z, width, 0.061, 0.54, walnut, 2);
  box(x, y + 0.504, z, width - 0.047, 0.043, 0.513, 0x8e5732, 0);
  for (let i = -2; i <= 2; i++) box(
      x + i * 0.08,
      y + 0.771,
      z + sign * 0.222,
      0.021,
      0.414,
      0.019,
      walnut,
      2,
    );
  box(x, y + 0.978, z + sign * 0.22, width - 0.04, 0.113, 0.062, walnut, 2);
}
function handset(i: number) {
  const { x, z } = phonePlace(i);
  box(x, top + 0.013, z, 0.134, 0.022, 0.263, 0x222b31);
  const map = paint(384, 182, (c, w, h) => {
    c.fillStyle = "#172833";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#bde3b4";
    c.beginPath();
    c.arc(31, 32, 15, 0, pi * 2);
    c.fill();
    c.font = "bold 27px Microsoft YaHei";
    c.fillStyle = "#e4e0ba";
    c.fillText("妈", 62, 42);
    c.fillStyle = "#aed083";
    c.fillRect(30, 69, 208, 47);
    c.fillStyle = "#314a36";
    for (let j = 0; j < 19; j++) {
      const t = 4 + 0.5 * (1 + Math.cos(j * 2.48)) * 21;
      c.fillRect(44 + 9 * j, 92 - t / 2, 4, t);
    }
    c.fillStyle = "#ccccc8";
    c.font = "21px Microsoft YaHei";
    c.fillText("按住  说话", 124, 158);
  });
  const m = new T.MeshBasicMaterial({ map });
  const phone = plane(m, x, top + 0.026, z, 0.248, 0.123, 0, 0, -pi / 2);
  phone.rotation.z = -pi / 2;
  const halo = glow(x, top + 0.081, z, 0xa7eec8, 0.547, 0.413, 0.26);
  return (g: Play) => {
    const a = g.echoes.meal;
    halo.visible = a.served > 1.21 && a.answered === 0;
    halo.material.opacity = 0.27 + 0.13 * Math.sin(g.clock * 3.61);
    m.color.setScalar(a.answered ? 0.39 : a.served ? 1.28 : 0.68);
  };
}
function runner(x: number, z: number, color: number) {
  box(x, top + 0.001, z, 2.49, 0.004, 0.648, color, 0);
  for (const s of [-1, 1]) {
    for (const b of [0.248, 0.264, 0.291]) box(x, top + 0.004, z + b * s, 2.488, 0.004, 0.006, 0xc09a60);
    for (let i = 0; i < 30; i++) box(
        x + 1.21 * s,
        top + 0.004,
        z - 0.293 + 0.02 * i,
        0.097,
        0.006,
        0.004,
        0xceb580,
      );
  }
}
export function supper(i: number) {
  const x = morningX[i] + 2.4;
  const z = 176.8;
  const root = new T.Group();
  scene.add(root);
  const phone = handset(i);
  runner(x, z, [0x5d7071, 0x62513a, 0x95332a][i]);
  seat(x + 0.663, z - 0.966, -1);
  seat(x - 0.366, z - 0.971, -1);
  seat(x + 0.084, z + 0.968, 1);
  const settings = [
    [-0.47, -0.497, 1],
    [0.721, -0.45, 1],
    [0.049, 0.471, -1],
  ];
  const places = settings.map(([u, v, d]) => bowl(x + u, z + v, d));
  const sticks = places.map(() => chopsticks(root, new T.Vector3(), 0));
  const stem = x - 1.153;
  tube(
    stem,
    top + 0.011,
    z - 0.411,
    stem,
    top + 0.033,
    z - 0.411,
    0.102,
    walnut,
  );
  for (let j = 0; j < 10; j++) {
    const a = (j * pi) / 5;
    const u = stem + Math.sin(a) * 0.067;
    const v = z - 0.411 + Math.cos(a) * 0.067;
    tube(u, top + 0.027, v, u, top + 0.183, v, 0.018, 0x82412c);
  }
  for (const b of [0.026, 0.148]) fixed(
      new T.TorusGeometry(0.076, 0.011, 6, 24)
        .rotateX(pi / 2)
        .translate(stem, top + b, z - 0.411),
      brass,
      5,
    );
  if (i === 2) food(x, z);
  if (i === 0) {
    const u = x + 0.491;
      const v = z + 0.016;
    for (let j = 0; j < 3; j++) {
      const a = u + 0.152 * j;
      fixed(
        new T.TorusGeometry(0.051, 0.008, 6, 24)
          .rotateX(pi / 2)
          .translate(a, top + 0.017, v),
        brass,
        5,
      );
      box(a, top + 0.017, v - 0.122, 0.024, 0.014, 0.15, brass);
      for (let b = 0; b < 4; b++) box(
          a - 0.014,
          top + 0.018,
          v - 0.118 - 0.019 * b,
          b % 2 ? 0.035 : 0.018,
          0.016,
          0.01,
          brass,
        );
    }
    box(
      x - 0.067,
      top + 0.013,
      z + 0.097,
      0.387,
      0.014,
      0.255,
      0x9d281a,
      0,
      0.19,
    );
    box(
      x - 0.081,
      top + 0.024,
      z + 0.08,
      0.243,
      0.01,
      0.188,
      0xf8e8c0,
      0,
      0.07,
    );
  }
  if (i === 1) {
    // A late breakfast, one egg and the last two buns.
    dish(x - 0.398, z + 0.045, 0.224);
    for (let j = 0; j < 3; j++) {
      const v = (j * 2 * pi) / 3;
      const u = x - 0.396 + 0.098 * Math.sin(v);
        const b = z + 0.045 + 0.086 * Math.cos(v);
      ball(u, top + 0.084, b, 0.171, 0.14, 0.162, 0xfce7b7);
      for (let k = 0; k < 9; k++) ball(
          u + 0.038 * Math.sin(k * 0.7),
          top + 0.138,
          b + 0.037 * Math.cos(k * 0.7),
          0.042,
          0.039,
          0.042,
          ivory,
        );
    }
    dish(x + 0.506, z + 0.068, 0.157);
    ball(x + 0.508, top + 0.049, z + 0.068, 0.207, 0.049, 0.192, ivory);
    ball(x + 0.516, top + 0.078, z + 0.065, 0.1, 0.048, 0.091, 0xffad29);
  }
  for (const d of [-1, 1]) {
    const u = x + 1.13 * d;
    box(u, y + 0.701, z, 0.032, 0.16, 1.414, walnut, 2);
    box(x, y + 0.731, z + d * 0.652, 2.361, 0.155, 0.037, walnut, 2);
  }
  shadow(x, z, 3.87, 2.85);
  pool(x - 0.252, y + 2.196, z, 0xffcf99, 2.473, 3.01);
  const smoke = places.map((p, j) => glow(
      p.x - 0.176 * settings[j][2],
      p.y + 0.271,
      p.z,
      0xffeee1,
      0.141,
      0.22,
      0.141,
    ),);
  const signal = glow(
    stem,
    top + 0.27,
    z - 0.389,
    0xffd59c,
    0.453,
    0.446,
    0.27,
  );
  const origin = new T.Vector3();
  return (g: Play) => {
    phone(g);
    const time = g.echoes.meal.served;
    signal.visible = !time;
    signal.material.opacity = 0.18 + 0.11 * Math.cos(g.clock * 3);
    sticks.forEach((pair, j) => {
      const at = ramp((time - j * 0.318) / 0.35);
      const lift = Math.sin(pi * at);
      origin.set(stem + 0.039 * (j - 1), top + 0.189, z - 0.411);
      pair.position.lerpVectors(origin, places[j], at);
      pair.position.y += lift * 0.481;
      pair.rotation.set(
        halfPi * (1 - at),
        Math.PI * (j === 2 ? 1 : 0) * at + (j - 1) * 0.093,
        -0.094 * (1 - at),
        "YXZ",
      );
      const v = smoke[j];
      const phase = (g.clock * 0.44 + 0.359 * j) % 1;
      v.position.y = top + 0.166 + phase * 0.223;
      v.material.opacity = 0.104 * Math.sin(pi * phase);
      v.scale.set(0.109 + phase * 0.119, 0.233 + phase * 0.136, 1);
    });
  };
}
const halfPi = pi * 0.5;
