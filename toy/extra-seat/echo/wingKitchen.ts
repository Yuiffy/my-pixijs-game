import * as T from "three";
import {
  ball,
  box,
  bright,
  glow,
  half,
  label,
  light,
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
import { ramp } from "./walker";
import { dist, shifts } from "./plan";
import { oven } from "./sidePlan";
import type { Play } from "./play";

const y = -7.2;
const white = 0xf1e8ca;
const steam = 0xc7b993;
const edge = 0x5c7269;
const steel = 0x536363;
const walnut = 0x7d5239;
const seal = 0x172629;

function tray() {
  const root = new T.Group();
  const cube = (
    c: number,
    x: number,
    h: number,
    z: number,
    w: number,
    t: number,
    d: number,
    form = 0,
  ) => piece(root, bright(c), x, h, z, w, t, d, form);
  cube(0x633f2e, 0, 0, 0, 0.328, 0.074, 0.211);
  cube(0x9c3326, 0, 0.026, 0, 0.34, 0.078, 0.227);
  for (const side of [-1, 1]) {
    cube(0xf4dab7, 0.168 * side, 0.068, 0, 0.009, 0.022, 0.228);
    cube(0xf4dab7, 0, 0.068, 0.112 * side, 0.331, 0.022, 0.009);
  }
  cube(0x41251f, 0, 0.066, 0, 0.325, 0.004, 0.211);
  cube(0xdfbb87, 0.011, 0.071, 0, 0.005, 0.015, 0.208);
  cube(0xc7b389, 0.084, 0.071, 0, 0.148, 0.015, 0.005);
  cube(0xf1e5c8, -0.071, 0.072, 0, 0.157, 0.042, 0.205, 1);
  for (let i = 0; i < 8; i++) {
    const x = 0.034 + 0.031 * (i % 4);
    const z = 0.025 + 0.036 * Math.floor(i / 4);
    cube(i % 3 ? 0x903b21 : 0xb96525, x, 0.083, z, 0.043, 0.027, 0.041, 1);
    cube(
      i % 2 ? 0x517037 : 0x93ac43,
      x,
      0.083,
      -z,
      0.031,
      0.024,
      0.073,
      1,
    ).rotation.y = 0.55 * i;
  }
  for (const x of [-0.114, -0.072]) for (const z of [-0.062, 0.049]) cube(0xdfd0a8, x, 0.089, z, 0.04, 0.014, 0.052, 1);
  cube(0xd79a40, -0.057, 0.102, -0.013, 0.056, 0.016, 0.055, 1);
  for (let s = 0; s < 2; s++) cube(0xb98353, 0, 0.096, 0.084 + s * 0.012, 0.28, 0.007, 0.007);
  return root;
}
function fridge() {
  const x = -19.73;
  box(x, y + 0.091, 114.4, 1.31, 0.163, 1.413, seal);
  box(x, y + 1.11, 114.142, 1.425, 2.095, 0.976, 0x8ba6a0);
  box(x, y + 0.676, 114.804, 1.422, 1.29, 0.397, 0x8ba6a0);
  box(x, y + 0.684, 115.056, 1.407, 1.264, 0.172, 0xd2cfb8);
  box(x, y + 1.742, 114.648, 1.259, 0.712, 0.061, 0x3c5b56);
  for (const side of [-1, 1]) box(x + side * 0.667, y + 1.738, 114.855, 0.086, 0.818, 0.49, white);
  for (const h of [1.369, 1.711, 2.101]) box(x, y + h, 114.851, 1.327, 0.051, 0.49, 0xdee4d7);
  for (let i = 0; i < 5; i++) {
    const u = x - 0.478 + 0.242 * i;
    tube(
      u,
      y + 1.744,
      114.916,
      u,
      y + 1.993,
      114.916,
      0.082,
      [0xe8dc8c, 0x78926c, 0xd79a38, 0xd29868, 0x727e61][i],
    );
    tube(u, y + 1.992, 114.916, u, y + 2.016, 114.916, 0.08, 0xe9ded0);
  }
  box(x - 0.53, y + 0.965, 115.159, 0.056, 0.507, 0.087, steel);
  label(
    x + 0.109,
    y + 0.844,
    115.146,
    0.654,
    0.518,
    0,
    "带饭|记得热",
    "清空日  ·  腊月廿八",
    "#ccc9aa",
    "#425a48",
    -0.039,
  );
  const door = new T.Group();
  scene.add(door);
  door.position.set(x + 0.703, y + 1.735, 115.17);
  piece(door, bright(0xafbaa9), -0.707, 0, -0.044, 1.408, 0.81, 0.11);
  piece(door, bright(0x445951), -1.23, 0, 0.034, 0.062, 0.393, 0.062);
  label(
    -0.601,
    0.052,
    0.015,
    0.575,
    0.27,
    0,
    "小 宁 的 饭",
    "别拿错了",
    "#cfa76f",
    "#4f3b2d",
    0.052,
    door,
  );
  piece(door, bright(0x961a17), -0.593, 0.184, 0.019, 0.048, 0.048, 0.012, 1);
  shadow(x, 114.58, 2.44, 2.05);
  const plate = tray();
  plate.position.set(x, y + 1.434, 114.921);
  scene.add(plate);
  const blue = glow(x, y + 1.79, 115.229, 0xb9ebff, 2.1, 1.37, 0.151);
  return (p: Play) => {
    const open = Math.max(
      0,
      Math.min(1, (3.9 - p.side.fridge) * 2.43, p.side.fridge * 1.94),
    );
    door.rotation.y = ramp(open) * 1.684;
    plate.visible = p.side.lunch === "cold" || p.side.fridge > 3.26;
    blue.material.opacity = 0.102 + 0.39 * open;
  };
}
function sink() {
  box(-23.52, y + 0.552, 113.29, 5.76, 1.036, 1.012, edge);
  box(-23.52, y + 1.075, 113.29, 5.868, 0.071, 1.07, 0xddd8c5, 1);
  for (let i = 0; i < 7; i++) {
    const x = -25.957 + 0.809 * i;
    box(x, y + 0.566, 113.803, 0.79, 0.917, 0.043, i % 2 ? 0x6b8b85 : 0x77948a);
    box(x, y + 0.936, 113.836, 0.193, 0.029, 0.018, 0xb2bba6);
    if (i === 4 || i === 5) continue;
    box(x, y + 2.422, 113.236, 0.796, 0.922, 0.756, 0xcbbea2, 2);
    box(x, y + 2.409, 113.63, 0.761, 0.892, 0.037, 0xf0e4c8);
    box(x, y + 2.093, 113.655, 0.214, 0.029, 0.022, steel);
  }
  const x = -22.37;
  box(x, y + 1.105, 113.303, 1.409, 0.036, 0.74, 0xb0b8ac);
  for (const s of [-1, 1]) {
    box(x + s * 0.336, y + 1.126, 113.303, 0.612, 0.021, 0.624, 0x6c8382);
    box(x + s * 0.336, y + 1.14, 113.303, 0.534, 0.014, 0.574, 0x3f565a);
    tube(
      x + s * 0.336,
      y + 1.15,
      113.303,
      x + s * 0.336,
      y + 1.157,
      113.303,
      0.068,
      0x828d88,
    );
  }
  line(
    [
      [x, y + 1.139, 112.975],
      [x, y + 1.513, 113.018],
      [x, y + 1.491, 113.271],
      [x, y + 1.371, 113.305],
    ],
    0.034,
    0xc9cdc6,
  );
  label(
    x,
    y + 2.14,
    113.027,
    1.339,
    0.66,
    0,
    "请 及 时 清 洗",
    "周五清理过期物品",
    "#6a7e76",
    "#e9ebcc",
  );
  for (let i = 0; i < 6; i++) {
    const u = -25.75 + i * 0.262;
    tube(
      u,
      y + 1.102,
      113.325,
      u,
      y + 1.351,
      113.325,
      0.091,
      i % 2 ? 0xb86a41 : 0x96a857,
    );
    tube(u, y + 1.347, 113.325, u, y + 1.429, 113.325, 0.047, 0xbeae91);
    tube(u, y + 1.427, 113.325, u, y + 1.474, 113.325, 0.048, 0x8f3021);
  }
  box(-16.55, y + 0.565, 112.86, 0.816, 1.119, 0.884, 0xeee4c8);
  box(-16.55, y + 0.805, 113.307, 0.66, 0.518, 0.028, 0x324245);
  for (const s of [-1, 1]) box(
      -16.55 + s * 0.157,
      y + 0.924,
      113.336,
      0.122,
      0.113,
      0.117,
      s < 0 ? 0x4a9cbb : 0xa13d22,
    );
  tube(-16.55, y + 1.117, 112.86, -16.55, y + 1.71, 112.86, 0.338, 0x6d9397);
  for (const h of [1.22, 1.34, 1.57]) tube(-16.55, y + h, 112.86, -16.55, y + h + 0.029, 112.86, 0.363, 0x9cb8b7);
}
function microwave() {
  const x = -26.43;
  const { z } = oven;
  box(x, y + 0.573, 119.06, 1.256, 1.142, 6.183, edge, 2);
  box(x, y + 1.151, 119.06, 1.29, 0.079, 6.228, 0xccc6bb, 1);
  for (let i = 0; i < 6; i++) {
    const u = 116.48 + i * 1.022;
    box(x + 0.647, y + 0.566, u, 0.03, 0.937, 1.001, 0x8aa09b);
    box(x + 0.689, y + 0.912, u, 0.067, 0.055, 0.285, steel);
  }
  box(-26.38, y + 1.514, z, 0.201, 0.642, 1.141, 0xb8bfb0);
  for (const side of [-1, 1]) {
    box(-25.963, y + 1.514 + side * 0.29, z, 0.633, 0.069, 1.141, 0xb8bfb0);
    box(-25.963, y + 1.51, z + side * 0.533, 0.633, 0.552, 0.077, 0xb8bfb0);
  }
  box(-25.967, y + 1.515, z - 0.37, 0.639, 0.55, 0.265, seal);
  box(-26.268, y + 1.505, z + 0.107, 0.044, 0.529, 0.717, 0x3b3a38);
  for (const side of [-1, 1]) {
    box(
      -25.674,
      y + 1.509 + side * 0.235,
      z + 0.126,
      0.037,
      0.051,
      0.762,
      seal,
    );
    box(
      -25.674,
      y + 1.509,
      z + 0.126 + side * 0.364,
      0.036,
      0.493,
      0.038,
      seal,
    );
  }
  tube(
    -25.972,
    y + 1.261,
    z + 0.127,
    -25.972,
    y + 1.289,
    z + 0.127,
    0.243,
    0x514d44,
  );
  const glass = paint(512, 288, (c, w, h) => {
    const tint = c.createLinearGradient(0, 0, w, h);
    tint.addColorStop(0, "#32404f91");
    tint.addColorStop(0.41, "#62757543");
    tint.addColorStop(0.43, "#95bcbc59");
    tint.addColorStop(0.492, "#83a59b57");
    tint.addColorStop(0.51, "#17222932");
    tint.addColorStop(1, "#0d171953");
    c.fillStyle = tint;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#15191681";
    for (let j = 0; j < h; j += 5) for (let i = 0; i < w; i += 5) c.fillRect(i, j, 2, 2);
  });
  plane(
    new T.MeshBasicMaterial({
      map: glass,
      transparent: true,
      depthWrite: false,
    }),
    -25.654,
    y + 1.511,
    z + 0.126,
    0.715,
    0.457,
    half,
  );
  box(-25.619, y + 1.521, z - 0.242, 0.067, 0.402, 0.026, steel);
  tube(
    -25.637,
    y + 1.396,
    z - 0.417,
    -25.585,
    y + 1.396,
    z - 0.417,
    0.079,
    white,
  );
  const screen = paint(144, 94, () => {});
  plane(
    new T.MeshBasicMaterial({ map: screen }),
    -25.647,
    y + 1.657,
    z - 0.417,
    0.212,
    0.133,
    half,
  );
  const food = tray();
  scene.add(food);
  food.position.set(-25.967, y + 1.328, z + 0.126);
  const amber = glow(-25.493, y + 1.521, z + 0.111, 0xff963c, 0.91, 0.53, 0.28);
  line(
    [
      [-26.22, y + 1.23, z - 0.42],
      [-26.67, y + 1.29, z - 0.7],
      [-26.993, y + 1.61, z - 0.951],
    ],
    0.014,
    seal,
  );
  box(-26.993, y + 1.63, z - 0.951, 0.061, 0.156, 0.147, white);
  for (let i = 0; i < 3; i++) {
    const u = 116.74 + i * 0.616;
    tube(
      x,
      y + 1.217,
      u,
      x,
      y + 1.533,
      u,
      0.218,
      i === 1 ? 0x7a5742 : 0xc6bc99,
    );
    tube(x, y + 1.537, u, x, y + 1.566, u, 0.238, seal);
    ball(x, y + 1.596, u, 0.092, 0.066, 0.103, seal);
  }
  label(
    -25.76,
    y + 0.617,
    119.97,
    1.519,
    0.424,
    half,
    "微 波 炉",
    "请勿加热金属制品",
    "#344847",
    "#bccfbc",
  );
  let prev = "";
  return (p: Play) => {
    const active = p.side.lunch === "heating";
    if (active) food.rotation.y = p.clock * 1.71;
    food.visible = active || p.side.lunch === "hot";
    amber.visible = food.visible;
    amber.material.opacity = active
      ? 0.63 + 0.064 * Math.sin(6 * p.clock)
      : 0.245;
    const time = active
      ? `0:0${Math.ceil(p.side.remaining)}`
      : p.side.lunch === "hot"
        ? "END"
        : "0:00";
    if (prev === time) return;
    prev = time;
    const c = screen.image.getContext("2d") as CanvasRenderingContext2D;
    c.fillStyle = "#091c17";
    c.fillRect(0, 0, 144, 94);
    c.textBaseline = "middle";
    c.textAlign = "center";
    c.font = "bold 45px Consolas";
    c.fillStyle = "#6be39a";
    c.fillText(time, 72, 47);
    screen.needsUpdate = true;
  };
}
function desk() {
  for (const x of [-22.19, -19.78]) {
    const wide = x > -21;
    const z = wide ? 126.51 : 118.77;
    const w = wide ? 3.71 : 1.29;
    const d = wide ? 1.54 : 4.1;
    const h = wide ? 0.78 : 0.99;
    box(x, y + h - 0.066, z, w, 0.117, d, 0xb58651, 2);
    for (const u of [-1, 1]) for (const v of [-1, 1]) box(
          x + u * (w / 2 - 0.15),
          y + h * 0.5,
          z + v * (d / 2 - 0.15),
          0.074,
          h,
          0.074,
          steel,
        );
    for (let i = 0; i < 4; i++) {
      const at = wide ? x + (i - 1.61) * 0.61 : x - 0.158;
      const zz = wide ? z - 0.276 : z + (i - 1.89) * 0.69;
      box(
        at,
        y + h + 0.009,
        zz,
        0.42,
        0.019,
        0.32,
        i % 3 ? 0xf7f1cf : 0x977855,
        1,
        Math.sin(i * 0.86) * 0.63,
      );
      tube(
        at,
        y + h + 0.013,
        zz,
        at,
        y + h + 0.164,
        zz,
        0.067,
        i % 2 ? 0x5d8792 : 0xe8ba7d,
      );
      tube(at, y + h + 0.166, zz, at, y + h + 0.17, zz, 0.061, 0x463524);
    }
  }
  tube(-21.05, y + 0.006, 117.76, -21.05, y + 0.661, 117.76, 0.037, steel);
  tube(-21.05, y + 0.018, 117.76, -21.05, y + 0.09, 117.76, 0.289, steel);
  tube(-21.05, y + 0.662, 117.76, -21.05, y + 0.72, 117.76, 0.321, walnut);
  box(-25.28, y + 0.343, 126.73, 3.58, 0.666, 1.53, 0x506760, 0);
  box(-25.28, y + 0.821, 127.207, 3.53, 0.728, 0.419, 0x587370, 0);
  for (let i = 0; i < 3; i++) {
    const x = -26.415 + i * 1.134;
    box(x, y + 0.587, 126.548, 1.129, 0.249, 1.094, 0x779382, 0);
    box(x, y + 0.878, 127.17, 1.106, 0.579, 0.301, 0x6e8478, 0, 0, 0, 0.116);
  }
  label(
    -22.29,
    y + 1.828,
    127.869,
    2.67,
    1.13,
    pi,
    "今 日 值 班",
    "周宁  18:00 — 06:00",
    "#d3c6a3",
    "#233735",
  );
  for (let i = 0; i < 4; i++) {
    const a = i * 1.46;
    box(
      -24.17 + a * 0.18,
      y + 1.33,
      127.86,
      0.4,
      0.5,
      0.048,
      i % 2 ? 0xe4a653 : 0xe7dcba,
      5,
      0,
      i * 0.036,
    );
  }
  label(
    -17.136,
    y + 1.72,
    121.178,
    2.57,
    0.87,
    pi,
    "岁 末 吃 饭 登 记",
    "留一份给晚班",
    "#6a4035",
    "#fbf2de",
  );
  const mat = new T.MeshBasicMaterial({
    map: paint(640, 384, (c, w, h) => {
      c.fillStyle = "#efd5ad";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#814731";
      c.textAlign = "center";
      c.font = "bold 49px KaiTi,SimSun";
      c.fillText("妈妈的饺子", w / 2, 77);
      c.strokeStyle = "#8c553e";
      c.lineWidth = 4;
      c.font = "29px KaiTi,SimSun";
      ["白菜猪肉，记得蘸醋。", "热好了再吃。", "腊月廿九  除夕"].forEach(
        (row, i) => {
          c.fillText(row, w / 2, 155 + 72 * i);
          c.fillRect(68, 162 + 72 * i, w - 136, 1);
        },
      );
    }),
  });
  plane(mat, -17.39, y + 1.534, 121.398, 0.873, 0.527, 0, 0.061);
}
export function kitchen(camera: T.Camera) {
  const door = fridge();
  sink();
  const update = microwave();
  desk();
  for (const x of [-17.2, -23.71]) for (const z of [115.53, 120, 125.17]) {
      light(x, y + 2.676, z, z > 123 ? 0xffbb70 : 0xdfffed, 4.05, z > 121);
      box(x, y + 2.795, z, 2.06, 0.093, 0.49, 0x69716d);
    }
  pool(-24.65, y + 1.62, 120, 0xff9b49, 1.37, 2.33);
  const carried = tray();
  carried.visible = false;
  camera.add(carried);
  for (const side of [-1, 1]) {
    piece(
      carried,
      bright(0xad6e4a),
      0.17 * side,
      -0.031,
      0.041,
      0.092,
      0.097,
      0.118,
      1,
    );
    piece(
      carried,
      bright(0xd78f62),
      0.18 * side,
      0.022,
      0.025,
      0.036,
      0.104,
      0.046,
      1,
    ).rotation.z = 0.186 * side;
    piece(
      carried,
      bright(0xedac7d),
      0.17 * side,
      0.073,
      0.017,
      0.065,
      0.032,
      0.041,
      1,
    ).rotation.z = -0.427 * side;
    piece(
      carried,
      bright(0xf8c198),
      0.151 * side,
      0.086,
      0.018,
      0.026,
      0.008,
      0.024,
      1,
    ).rotation.z = -0.427 * side;
    piece(
      carried,
      bright(0x323a35),
      0.232 * side,
      -0.101,
      0.116,
      0.119,
      0.183,
      0.146,
      2,
    ).rotation.set(-0.87, 0, 0.49 * side);
  }
  const served = tray();
  scene.add(served);
  served.position.set(shifts[0][1].x, y + 0.154, shifts[0][1].z);
  const vapor = Array.from({ length: 4 }, () => glow(0, 0, 0, steam, 0.211, 0.168, 0.21),);
  const lid = piece(
    carried,
    bright(0x914027),
    0,
    0.098,
    0,
    0.347,
    0.033,
    0.232,
  );
  return (p: Play) => {
    const task = p.side;
    door(p);
    update(p);
    served.visible = task.fed;
    carried.visible = task.lugging && p.story.city && task.fridge <= 3.26;
    lid.visible = task.lunch === "box";
    carried.rotation.set(
      0.26,
      -0.31,
      0.014 * Math.cos(p.stride * 3) * p.walking,
    );
    carried.position.set(
      0.184,
      -0.328 +
        0.008 * p.walking * Math.cos(p.stride * 4.17) -
        0.21 * ramp((task.fridge - 2.76) / 0.5),
      -0.517,
    );
    vapor.forEach((v, i) => {
      v.visible = task.lunch === "hot" && dist(p, oven) < 6;
      if (!v.visible) return;
      const k = (p.clock * 0.57 + 0.25 * i) % 1;
      v.position.set(
        -25.52 + Math.sin(p.clock * 2 + i) * k * 0.148,
        y + 1.48 + k * 0.42,
        oven.z + 0.1 + 0.079 * Math.sin(i),
      );
      v.material.opacity = 0.19 * Math.sin(pi * k);
    });
  };
}
