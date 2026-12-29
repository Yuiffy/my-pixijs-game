import * as T from "three";
import { box, bright, glow, half, pi, plane, pool, scene, tube } from "./art";
import {
  bone,
  bronze,
  clockFace,
  coal,
  cord,
  cream,
  dice,
  ellipse,
  gradient,
  grain,
  haze,
  metal,
  oak,
  orange,
  pick,
  potted,
  range,
  ring,
  shadowAt,
  smallLamp,
  soft,
  solid,
  spindle,
  teacup,
  turned,
  unlit,
  walnut,
  wine,
  type ReunionFrame,
} from "./reunionCraft";
import { deskDetails } from "./reunionFamiliar";
import { dryingPrints } from "./reunionContactSheet";
import { reunionPhone } from "./reunionPlan";
import { cushion, duvet, rug } from "./reunionTextiles";

function alarmPhone(): ReunionFrame {
  const { x, y, z } = reunionPhone;
  const ry = -half + 0.2;
  soft(x, y - 0.013, z, 0.102, 0.019, 0.203, 0x242728, 0.008, 5, ry);
  const display = unlit(236, 488, (c, w, h) => {
    gradient(c, 0, 0, w, h, ["#152a35", "#254852", "#799791", "#675152"], true);
    c.fillStyle = "#f0eee3";
    c.font = "bold 16px sans-serif";
    c.fillText("5G", 12, 22);
    c.fillRect(191, 13, 26, 11);
    c.textAlign = "center";
    c.font = "bold 64px Arial";
    c.fillText("23:51", w * 0.5, 108, w * 0.92);
    c.font = "18px Microsoft YaHei";
    c.fillText("农历 · 除夕", w * 0.5, 143);
    c.fillStyle = "#e8f1efdd";
    c.beginPath();
    c.roundRect(8, 199, w - 16, 89, 18);
    c.fill();
    c.fillStyle = "#208749";
    c.beginPath();
    c.roundRect(18, 218, 43, 43, 9);
    c.fill();
    for (const [a, b] of [
      [36, 236],
      [45, 244],
    ]) {
      c.fillStyle = "#fbffef";
      c.beginPath();
      c.ellipse(a, b, 11, 9, 0, 0, pi * 2);
      c.fill();
    }
    c.fillStyle = "#2a3334";
    c.textAlign = "left";
    c.font = "bold 21px Microsoft YaHei";
    c.fillText("妈妈", 73, 234);
    c.font = "18px Microsoft YaHei";
    c.fillText("发来一条语音", 73, 267);
    c.fillStyle = "#dfefff";
    c.fillRect(78, 459, 80, 6);
  });
  const screen = plane(display, x, y, z, 0.093, 0.192, ry, 0, -half);
  const glare = glow(x, y + 0.024, z, 0x89ffce, 0.31, 0.219, 0.31);
  const led = new T.Mesh(new T.SphereGeometry(0.0035, 8, 4), bright(0x97edb4));
  led.position.set(x + 0.073, y + 0.001, z + 0.014);
  scene.add(led);
  cord(
    0.0035,
    0xcac4b1,
    [
      [x - 0.093, 0.589, z - 0.019],
      [100.412, 0.585, 0.73],
      [100.37, 0.59, 0.885],
      [100.31, 0.56, 0.896],
      [100.29, 0.114, 0.871],
      [100.32, 0.029, 0.827],
      [100.41, 0.034, 1.051],
      [100.538, 0.188, 1.053],
      [100.501, 0.309, 1.064],
    ],
    21,
  );
  box(100.501, 0.323, 1.089, 0.122, 0.11, 0.041, cream);
  box(100.501, 0.313, 1.052, 0.072, 0.068, 0.062, bone);
  return (t, _p, second = false) => {
    screen.visible = second;
    glare.visible = second;
    led.visible = !second && Math.sin(t * 2.75) > 0.59;
    glare.material.opacity = 0.25 + 0.07 * Math.sin(t * 3.2);
  };
}
function echoCup(): ReunionFrame {
  const group = new T.Group();
  scene.add(group);
  const x = 100.568;
  const z = 0.876;
  const cup = new T.Mesh(
    new T.LatheGeometry(
      [
        [0.006, 0],
        [0.026, 0.002],
        [0.036, 0.059],
        [0.03, 0.059],
        [0.025, 0.013],
        [0.004, 0.01],
      ].map(([u, v]) => new T.Vector2(u, v)),
      24,
    ),
    bright(0x9d8775),
  );
  cup.position.set(x, 0.578, z);
  group.add(cup);
  const edge = new T.Mesh(
    new T.TorusGeometry(0.034, 0.002, 5, 26).rotateX(half),
    bright(0xd19740),
  );
  edge.position.set(x, 0.636, z);
  group.add(edge);
  for (const side of [-1, 1]) {
    const stick = new T.Mesh(
      new T.CylinderGeometry(0.0055, 0.0033, 0.273, 8).rotateZ(half),
      bright(0xa34029),
    );
    stick.position.set(x, 0.585, 0.785 + side * 0.01);
    group.add(stick);
    const band = new T.Mesh(
      new T.CylinderGeometry(0.0054, 0.0054, 0.023, 8).rotateZ(half),
      bright(0xde9b55),
    );
    band.position.set(x - 0.105, 0.585, 0.785 + side * 0.01);
    group.add(band);
  }
  return (_t, _p, second = false) => {
    group.visible = second;
  };
}
function bedside() {
  const x = 101.666;
  solid(x, -0.109, 1.796, 2.141, 0.79);
  shadowAt(x, -0.1, 2.91, 3.48);
  for (const i of [-1, 1]) {
    for (const j of [-1, 1]) {
      box(
        x + i * 0.724,
        0.176,
        -0.127 + j * 0.797,
        0.091,
        0.347,
        0.09,
        coal,
        2,
      );
    }
  }
  soft(x, 0.278, -0.113, 1.818, 0.217, 2.172, walnut, 0.048, 2);
  box(x, 0.385, -0.11, 1.846, 0.049, 2.209, oak, 2);
  soft(x, 0.496, -0.123, 1.763, 0.206, 2.095, 0xe0d7c4, 0.081);
  soft(x, 0.718, 0.986, 1.793, 0.713, 0.12, 0x7e6550, 0.058);
  for (let i = 0; i <= 7; i++) {
    soft(
      x - 0.774 + i * 0.222,
      0.735,
      0.936,
      0.213,
      0.645,
      0.103,
      0x8a7966,
      0.049,
    );
  }
  cushion(
    x - 0.328,
    0.663,
    0.544,
    0.764,
    0.179,
    0.444,
    0xfff1d6,
    -0.067,
    -0.13,
    0.036,
    0xb0ac90,
  );
  cushion(
    x + 0.392,
    0.659,
    0.455,
    0.726,
    0.19,
    0.472,
    0xeae0cb,
    0.123,
    -0.135,
    -0.024,
    0xb0a899,
  );
  duvet(x);
  for (const side of [-1, 1]) {
    const sx = side === -1 ? 100.569 : 102.88;
    const w = side === -1 ? 0.382 : 0.482;
    solid(sx, 0.702, w, 0.462, 0.728);
    box(sx, 0.327, 0.701, w - 0.027, 0.462, 0.41, walnut, 2);
    box(sx, 0.557, 0.704, w, 0.041, 0.487, oak, 2);
    for (const y of [0.239, 0.427]) {
      box(sx, y, 0.486, w - 0.039, 0.17, 0.029, oak, 2);
      box(sx, y + 0.053, 0.459, 0.085, 0.018, 0.029, bronze);
    }
    for (const i of [-1, 1]) {
      for (const j of [-1, 1]) {
        tube(
          sx + i * 0.151,
          0.021,
          0.705 + j * 0.178,
          sx + i * 0.151,
          0.121,
          0.705 + j * 0.178,
          0.019,
          coal,
        );
      }
    }
  }
  smallLamp(102.891, 0.577, 0.776, 1.12);
  shadowAt(102.891, 0.782, 0.44, 0.48, 0, 0.589);
  box(102.832, 0.594, 0.57, 0.228, 0.032, 0.123, 0x355852, 5, 0.113);
  box(102.832, 0.619, 0.57, 0.222, 0.018, 0.119, cream, 5, 0.113);
  ring(102.732, 0.647, 0.571, 0.022, 0.004, bronze, 0, half, 18);
  ring(102.784, 0.647, 0.571, 0.022, 0.004, bronze, 0, half, 18);
  tube(102.753, 0.647, 0.571, 102.763, 0.647, 0.571, 0.003, bronze);
  for (const xx of [102.713, 102.806]) {
    tube(xx, 0.645, 0.572, xx, 0.647, 0.626, 0.002, bronze);
  }
  // The pair of slippers points away from the headboard.
  for (const side of [-1, 1]) {
    const sx = 100.454 + side * 0.039;
    const sz = 0.037 + side * 0.091;
    const angle = side * 0.11 - half;
    ellipse(sx, 0.024, sz, 0.131, 0.03, 0.284, 0xb09a78, angle);
    ellipse(sx - 0.069, 0.061, sz, 0.131, 0.095, 0.169, 0x597471, angle);
    ellipse(sx - 0.037, 0.066, sz, 0.113, 0.081, 0.104, 0x1b3331, angle);
  }
}
function books(x: number, y: number, z: number, n: number) {
  let dx = x;
  for (let j = 0; j < n; j++) {
    const w = range(0.023, 0.052);
    const h = range(0.189, 0.296);
    const d = range(0.113, 0.167);
    const color = pick([
      0xa04e39, 0x6a624f, 0x55736b, 0xd8ceab, 0x3b4e62, 0xba9958, 0x897243,
    ]);
    box(dx + w * 0.5, y + h * 0.5, z, w, h, d, color);
    for (const t of [0.25, 0.79]) {
      box(dx + w * 0.5, y + h * t, z + d * 0.5 + 0.002, w, 0.006, 0.006, cream);
    }
    dx += w + 0.003;
  }
}
function stationery() {
  const x = 101.612;
  const z = -2.853;
  solid(x, z, 1.898, 0.724, 0.868);
  box(x, 0.721, z, 1.938, 0.074, 0.775, oak, 2);
  for (const side of [-1, 1]) {
    box(x + side * 0.864, 0.353, z, 0.083, 0.69, 0.688, walnut, 2);
    box(x + side * 0.865, 0.268, z, 0.099, 0.299, 0.407, walnut, 2);
  }
  box(x, 0.618, z - 0.279, 1.772, 0.148, 0.049, walnut, 2);
  const screen = unlit(592, 358, (c, w, h) => {
    c.fillStyle = "#182128";
    c.fillRect(0, 0, w, h);
    gradient(c, 0, 0, w, h, ["#28404a", "#1c252e", "#263349"], true);
    c.fillStyle = "#0e1926";
    c.fillRect(0, 0, w, 32);
    c.fillStyle = "#718f93";
    c.font = "14px Microsoft YaHei";
    c.fillText("项目资料     /     交付清单   ·   12 月", 16, 21);
    c.fillStyle = "#71878a";
    c.font = "bold 19px Microsoft YaHei";
    c.fillText("周宁     23:46", 27, 69);
    c.fillStyle = "#2b6062";
    c.fillRect(43, 102, 417, 59);
    c.fillStyle = "#96b9ac";
    c.font = "bold 21px Microsoft YaHei";
    c.fillText("最后一版发你了，年后再看。", 63, 137);
    c.fillStyle = "#414655";
    c.fillRect(290, 195, 260, 52);
    c.fillStyle = "#baa893";
    c.fillText("早点休息，新年快乐。", 304, 228);
    c.fillStyle = "#2e4951";
    c.fillRect(0, 287, w, 71);
    c.fillStyle = "#829998";
    c.font = "14px Arial";
    c.fillText("23:51", 521, 338);
    grain(c, w, h, 2100, 0.052);
  });
  soft(x, 0.777, z + 0.113, 0.564, 0.029, 0.338, metal, 0.012);
  box(x, 0.798, z + 0.094, 0.503, 0.008, 0.17, coal);
  for (let row = 0; row < 5; row++) {
    for (let j = 0; j < 12; j++) {
      box(
        x - 0.227 + j * 0.041,
        0.805,
        z + 0.019 + row * 0.033,
        0.037,
        0.005,
        0.027,
        0x303638,
      );
    }
  }
  box(x, 0.802, z + 0.226, 0.174, 0.007, 0.076, 0x414b4b);
  soft(x, 0.948, z - 0.076, 0.566, 0.346, 0.024, coal, 0.012, 5, 0, -0.158);
  plane(screen, x, 0.948, z - 0.061, 0.536, 0.317, 0, 0, -0.158);
  pool(x, 1, z + 0.035, 0x699697, 0.166, 1.01);
  ellipse(x + 0.438, 0.782, z + 0.134, 0.093, 0.043, 0.137, 0x302c29, -0.221);
  box(x + 0.438, 0.765, z + 0.118, 0.272, 0.008, 0.321, 0x33484d);
  teacup(x - 0.449, 0.762, z + 0.224, 0.049, 0.096);
  ring(x - 0.504, 0.81, z + 0.221, 0.031, 0.006, bone, 0, 0, 16);
  shadowAt(x - 0.451, z + 0.22, 0.174, 0.162, 0, 0.763);
  books(x - 0.876, 0.764, z - 0.139, 9);
  potted(x + 0.808, 0.763, z - 0.089, 0.182, 8, 0xb4a594);
  box(x + 0.626, 0.772, z + 0.14, 0.183, 0.026, 0.226, 0xede3c5, 5, 0.183);
  box(x + 0.573, 0.79, z + 0.151, 0.012, 0.012, 0.129, coal, 5, 0.282);
  solid(x + 0.11, z + 0.605, 0.517, 0.478, 0.99);
  spindle(x + 0.11, 0.078, z + 0.605, 0.276, 0.059, coal, 18);
  tube(x + 0.11, 0.084, z + 0.605, x + 0.11, 0.471, z + 0.605, 0.037, metal);
  soft(
    x + 0.11,
    0.474,
    z + 0.62,
    0.523,
    0.086,
    0.466,
    0x2f4846,
    0.042,
    5,
    0.217,
  );
  soft(
    x + 0.152,
    0.844,
    z + 0.812,
    0.477,
    0.651,
    0.088,
    0x364d4b,
    0.043,
    5,
    0.217,
    0.084,
  );
  shadowAt(x, z + 0.29, 2.73, 1.73);
}
function wardrobe() {
  const x = 103.624;
  solid(x, -0.32, 0.655, 2.54, 2.674);
  box(x, 1.339, -0.326, 0.626, 2.664, 2.54, 0x735442, 2);
  for (let i = 0; i < 4; i++) {
    const z = -1.276 + i * 0.634;
    box(x - 0.33, 1.071, z, 0.041, 1.975, 0.616, 0xc8b28a, 2);
    box(x - 0.33, 2.362, z, 0.041, 0.572, 0.616, 0xbaa77e, 2);
    box(
      x - 0.361,
      1.173,
      z + (i % 2 ? -0.23 : 0.23),
      0.036,
      0.291,
      0.026,
      bronze,
    );
  }
  box(x - 0.335, 0.057, -0.326, 0.039, 0.091, 2.5, coal);
  for (let i = 0; i < 3; i++) {
    const z = -0.876 + i * 0.672;
    soft(x - 0.016, 2.818, z, 0.51, 0.269, 0.624, 0x907d64, 0.039);
    box(x - 0.021, 2.949, z, 0.548, 0.029, 0.648, 0xb9a17c);
    box(x - 0.279, 2.839, z, 0.014, 0.097, 0.201, 0xebe0ca);
    box(x - 0.296, 2.825, z, 0.014, 0.028, 0.104, coal);
  }
}
function sofa() {
  const x = 97.523;
  const z = -2.562;
  solid(x, z, 2.31, 0.945, 0.922);
  soft(x, 0.323, z, 2.29, 0.269, 0.949, 0x917b60, 0.107);
  for (const side of [-1, 1]) {
    soft(x + side * 1.071, 0.458, z, 0.172, 0.495, 0.939, 0x9e8567, 0.083);
    cushion(
      x + side * 0.486,
      0.473,
      z + 0.076,
      0.981,
      0.214,
      0.793,
      0xc3a883,
      0,
      -0.053,
      0,
      0xa48b6a,
    );
    cushion(
      x + side * 0.491,
      0.714,
      z - 0.306,
      0.993,
      0.762,
      0.314,
      0xc7b697,
      0,
      -0.178,
      0,
      0xae9472,
    );
    for (const j of [-1, 1]) {
      box(
        x + side * 0.983,
        0.147,
        z + j * 0.324,
        0.082,
        0.252,
        0.08,
        walnut,
        2,
      );
    }
  }
  cushion(
    x + 0.691,
    0.731,
    z - 0.006,
    0.495,
    0.476,
    0.174,
    0xcf8548,
    -0.308,
    -0.29,
    -0.133,
    0xead2a1,
  );
  cushion(
    x - 0.624,
    0.726,
    z - 0.046,
    0.531,
    0.521,
    0.211,
    0x3e665c,
    0.427,
    -0.321,
    0.22,
    0x92a485,
  );
  shadowAt(x, z + 0.18, 3.66, 1.747);
  // A rumpled knit throw drapes over the arm rather than hovering on the seat.
  for (let j = 0; j < 14; j++) {
    const sx = x - 1.099 + j * 0.023;
    const c = j % 4 === 3 ? 0xb3885f : 0x6c5149;
    cord(
      0.019,
      c,
      [
        [sx, 0.745, z - 0.278],
        [sx - 0.04, 0.734, z],
        [sx - 0.086, 0.721, z + 0.367],
        [sx - 0.086, 0.654, z + 0.488],
        [sx - 0.113, 0.344 + Math.sin(j * 0.87) * 0.033, z + 0.497],
      ],
      8,
    );
  }
  rug(x, -1.294, 2.617, 1.693, 0.018, 0);
  solid(x, -1.13, 1.41, 0.627, 0.506);
  for (const side of [-1, 1]) {
    for (const j of [-1, 1]) {
      tube(
        x + 0.593 * side,
        0.021,
        -1.13 + j * 0.224,
        x + 0.543 * side,
        0.411,
        -1.13 + j * 0.19,
        0.027,
        coal,
      );
    }
  }
  soft(x, 0.437, -1.13, 1.472, 0.065, 0.692, oak, 0.03, 2);
  box(x, 0.114, -1.13, 1.212, 0.031, 0.484, walnut, 2);
  shadowAt(x, -1.13, 2.12, 1.141, 0, 0.024);
  for (let j = 0; j < 3; j++) {
    box(
      x + 0.364,
      0.15 + j * 0.049,
      -1.11,
      0.314,
      0.046,
      0.229,
      j === 2 ? 0xa6442c : cream,
      5,
      0.102 * j,
    );
  }
  turned(
    x - 0.212,
    0.471,
    -1.11,
    [
      [0, 0],
      [0.105, 0.003],
      [0.194, 0.083],
      [0.181, 0.086],
      [0.104, 0.017],
      [0, 0.016],
    ],
    0x657e68,
  );
  for (let i = 0; i < 6; i++) {
    orange(
      x - 0.212 + Math.cos((i * pi) / 3) * 0.116,
      0.506,
      -1.11 + Math.sin((i * pi) / 3) * 0.116,
      0.057,
    );
  }
  orange(x - 0.208, 0.558, -1.11, 0.066);
  box(x + 0.346, 0.49, -1.04, 0.286, 0.034, 0.201, 0xad8765, 2);
  box(x + 0.346, 0.511, -1.04, 0.277, 0.018, 0.192, cream);
  box(x + 0.365, 0.537, -1.028, 0.099, 0.032, 0.183, 0x4b3f36, 5, 0.08);
  for (let i = 0; i < 9; i++) {
    box(
      x + 0.363,
      0.558,
      -1.098 + i * 0.018,
      0.059,
      0.007,
      0.01,
      i ? metal : wine,
      5,
      0.08,
    );
  }
}
function tv() {
  const x = 97.282;
  solid(x, 0.771, 2.067, 0.498, 0.614);
  soft(x, 0.283, 0.761, 2.055, 0.528, 0.481, walnut, 0.026, 2);
  for (const s of [-1, 1]) {
    box(x + s * 0.644, 0.297, 0.507, 0.686, 0.36, 0.038, oak, 2);
    box(x + s * 0.644, 0.307, 0.474, 0.169, 0.027, 0.036, coal);
    box(x + s * 0.492, 0.646, 0.783, 0.027, 0.2, 0.136, coal, 5, 0, s * 0.36);
  }
  soft(x, 1.141, 0.813, 1.764, 0.998, 0.059, 0x1a1a1a, 0.023);
  const screen = unlit(768, 432, (c, w, h) => {
    gradient(c, 0, 0, w, h, ["#071216", "#142324", "#101817", "#080c0e"], true);
    gradient(c, 0, 0, w, h, [
      "#13242830",
      "#346b7031",
      "#eeb8731a",
      "#26546235",
      "#0e151a21",
    ]);
    c.fillStyle = "#29474f65";
    for (const dx of [156, 298, 434, 570]) c.fillRect(dx, 73, 131, 207);
    haze(c, 497, 176, 71, "#ff762447");
    c.fillStyle = "#0d1d2055";
    c.fillRect(45, 225, 579, 120);
    c.fillStyle = "#52605c";
    c.font = "17px Microsoft YaHei";
    c.fillText("HDMI 2", 29, 37);
    c.fillStyle = "#68837b";
    c.font = "37px Cambria";
    c.fillText("23:51", 602, 372);
    grain(c, w, h, 5200, 0.046);
  });
  plane(screen, x, 1.142, 0.78, 1.698, 0.943, pi);
  glow(x - 0.029, 0.648, 0.776, 0xbf512e, 0.056, 0.053, 0.8);
  box(x, 0.26, 0.493, 0.477, 0.199, 0.057, coal);
  for (let i = 0; i < 7; i++) {
    box(
      x - 0.186 + i * 0.062,
      0.258,
      0.461,
      0.02,
      0.134,
      0.013,
      i === 4 ? 0x779b82 : 0x414b4b,
    );
  }
  potted(x + 0.84, 0.564, 0.558, 0.136, 7, 0xbea989);
  clockFace(98.132, 2.184, 1.043, 0.217, pi, 51);
}
function printAboveBed() {
  const paper = unlit(512, 744, (c, w, h) => {
    gradient(c, 0, 0, w, h, ["#cfa77f", "#d5b78c", "#8e7564"], true);
    c.fillStyle = "#9f4430";
    c.beginPath();
    c.arc(339, 247, 83, 0, pi * 2);
    c.fill();
    for (let k = 0; k < 4; k++) {
      c.fillStyle = ["#a48c70", "#7d7b69", "#53605a", "#2f4541"][k];
      c.beginPath();
      c.moveTo(0, h);
      for (let j = 0; j < w; j += 4) {
        const y =
          291 +
          k * 97 +
          105 * Math.sin(j * 0.0104 + k * 1.87) +
          26 * Math.cos(j * 0.034 + k * 2.03) +
          dice() * 6;
        c.lineTo(j, y);
      }
      c.lineTo(w, h);
      c.closePath();
      c.fill();
    }
    c.strokeStyle = "#102b25";
    c.lineWidth = 4;
    for (let i = 0; i < 5; i++) {
      const x = range(67, 194);
      const y = range(95, 167);
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 14, y + 7);
      c.lineTo(x + 26, y - 5);
      c.stroke();
    }
    c.fillStyle = "#d3af7e";
    c.font = "26px SimSun";
    c.fillText("南  山", 382, 677);
    grain(c, w, h, 71000, 0.138);
  });
  box(96.119, 1.789, -1.471, 0.091, 1.247, 0.932, walnut, 2);
  box(96.176, 1.789, -1.471, 0.041, 1.164, 0.852, cream);
  plane(paper, 96.2, 1.789, -1.471, 0.736, 1.073, half);
}
export function furnishFlat(): ReunionFrame {
  bedside();
  stationery();
  wardrobe();
  sofa();
  tv();
  printAboveBed();
  const phone = alarmPhone();
  const cup = echoCup();
  const card = deskDetails();
  const prints = dryingPrints();
  return (t, p, s) => {
    phone(t, p, s);
    cup(t, p, s);
    card.visible = !!s;
    prints(!!s);
  };
}
