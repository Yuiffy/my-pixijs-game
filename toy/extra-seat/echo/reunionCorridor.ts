import * as T from "three";
import { maintenanceNotice, thresholdLight } from "./reunionPassage";
import { frostedPane, rainTracks } from "./reunionLanding";
import { room206 } from "./reunionPlan";
import { neighbours, oldPaste } from "./reunionNeighbours";
import { foldedRedUmbrella } from "./reunionUmbrella";
import {
  box,
  bright,
  glow,
  half,
  pi,
  batchObjects,
  withBatchTag,
  plane,
  pool,
  scene,
  tube,
  vec,
} from "./art";
import {
  bone,
  bronze,
  coal,
  cord,
  cream,
  dice,
  dusk,
  ellipse,
  gradient,
  grain,
  metal,
  mist,
  pick,
  potted,
  range,
  ring,
  shadowAt,
  soft,
  solid,
  spindle,
  surface,
  textPlate,
  unlit,
  walnut,
  wine,
  type ReunionFrame,
} from "./reunionCraft";

const frame = 0x42505a;
const pine = 0x637161;

function doorPaper(house: number, kind: number) {
  const canvas = unlit(
    384,
    640,
    (c, w, h) => {
      const red = kind === 1 ? "#872522" : "#532223";
      const ink = kind === 1 ? "#d29159" : "#936342";
      c.textAlign = "center";
      c.textBaseline = "middle";
      neighbours(c, house, kind);
      c.fillStyle = "#312820";
      c.fillRect(154, 79, 76, 36);
      c.strokeStyle = "#86613c";
      c.strokeRect(157, 82, 70, 30);
      c.font = "600 25px Georgia";
      c.fillStyle = "#c89762";
      c.fillText(String(house), 192, 98);
      oldPaste(c, house);
      if (kind > 0) {
        c.save();
        c.translate(192, 328);
        c.rotate(pi * 0.25 + 0.034 * ((house % 3) - 1));
        c.fillStyle = red;
        c.fillRect(-50, -50, 100, 100);
        c.strokeStyle = ink;
        c.strokeRect(-46, -46, 92, 92);
        c.rotate(-pi * 0.25 + (house % 3 === 0 ? 0 : pi));
        c.fillStyle = ink;
        c.font = "bold 69px KaiTi, serif";
        c.fillText("福", 0, 1);
        c.restore();
        if (kind === 1) {
          const lines =
            house === 206
              ? ["竹报平安春又至", "梅开富贵福临门", "春满人间"]
              : ["天增岁月人增寿", "春满乾坤福满门", "四季平安"];
          for (let i = 0; i < 2; i++) {
            c.save();
            c.translate(i ? 362 : 22, i ? 108 : 107);
            c.rotate(i ? -0.009 : 0.007);
            c.fillStyle = red;
            c.fillRect(-19, 0, 38, 361);
            c.strokeStyle = "#bd6b41";
            c.strokeRect(-16, 4, 32, 353);
            c.fillStyle = ink;
            c.font = "700 30px KaiTi,serif";
            Array.from(lines[i]).forEach((ch, j) => {
              c.fillText(ch, 0, 35 + j * 48, 29);
            });
            c.restore();
          }
          c.fillStyle = red;
          c.fillRect(82, 6, 220, 38);
          c.fillStyle = ink;
          c.font = "700 29px KaiTi,serif";
          c.fillText(lines[2], 192, 26);
        }
        c.globalCompositeOperation = "source-atop";
        grain(c, w, h, 7500, 0.22);
      }
    },
    true,
  );
  return canvas;
}
function neighbour(
  side: number,
  z: number,
  house: number,
  kind: number,
  color: number,
) {
  const x = 100 + side * 1.292;
  const at = (n: number) => x - side * n;
  for (const s of [-1, 1]) {
    box(at(0.062), 1.14, z + s * 0.575, 0.118, 2.28, 0.081, frame, 1);
    box(at(0.074), 1.115, z + s * 0.528, 0.108, 2.23, 0.036, coal);
    box(at(0.098), 1.094, z + s * 0.463, 0.024, 2.065, 0.025, frame);
  }
  box(at(0.06), 2.238, z, 0.142, 0.119, 1.255, frame, 1);
  box(at(0.065), 0.037, z, 0.173, 0.069, 1.169, coal);
  box(at(0.047), 1.139, z, 0.088, 2.191, 1.067, color, house % 3 === 2 ? 2 : 5);
  for (const y of [0.112, 0.659, 1.746, 2.119]) {
    box(at(0.103), y, z, 0.027, 0.026, 0.927, frame);
  }
  if (kind === 0) {
    box(at(0.099), 1.55, z, 0.015, 0.307, 0.849, 0x161a18);
    for (let i = -5; i <= 5; i++) {
      box(at(0.121), 1.55, z + 0.076 * i, 0.021, 0.296, 0.019, metal);
    }
    for (const y of [1.392, 1.711]) {
      box(at(0.12), y, z, 0.04, 0.031, 0.88, frame);
    }
  } else {
    tube(at(0.089), 1.559, z, at(0.116), 1.559, z, 0.031, bronze);
    tube(at(0.114), 1.559, z, at(0.118), 1.559, z, 0.017, coal);
  }
  const lock = z - side * 0.397;
  box(at(0.124), 1.014, lock, 0.074, 0.295, 0.075, coal);
  tube(at(0.123), 1.059, lock, at(0.197), 1.059, lock, 0.033, metal);
  tube(
    at(0.178),
    1.059,
    lock,
    at(0.178),
    1.059,
    lock + side * 0.148,
    0.021,
    metal,
  );
  tube(at(0.141), 0.932, lock, at(0.163), 0.932, lock, 0.026, bronze);
  box(at(0.048), 1.338, z + side * 0.753, 0.091, 0.132, 0.08, mist);
  box(at(0.098), 1.338, z + side * 0.753, 0.019, 0.054, 0.053, coal);
  plane(doorPaper(house, kind), at(0.128), 1.2, z, 1.425, 2.387, -half * side);
  const mat = pick([0x696154, 0x7a4633, 0x4a5247, 0x393e38]);
  box(at(0.377), 0.011, z, 0.502, 0.021, 0.894, mat, 1);
  for (let i = 0; i < 8; i++) {
    box(at(0.176 + i * 0.057), 0.022, z, 0.014, 0.011, 0.833, coal);
  }
  if (house % 3 === 0) {
    for (const s of [-1, 1]) {
      const xx = at(0.397 + s * 0.034);
      const zz = z + s * 0.079 + 0.125;
      const a = range(-0.23, 0.14);
      soft(xx, 0.058, zz, 0.324, 0.063, 0.119, 0x1c2223, 0.024, 5, a);
      soft(
        xx,
        0.102,
        zz,
        0.312,
        0.087,
        0.117,
        house === 207 ? 0xb0a787 : 0x6e421b,
        0.04,
        5,
        a,
      );
      ellipse(xx + side * 0.078, 0.142, zz, 0.128, 0.038, 0.08, coal, a);
    }
  }
  return kind === 0 ? frostedPane(at(0.1085), z, -half * side, house) : null;
}
function parcel(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color = 0xaa855b,
) {
  box(x, y + h * 0.5, z, w, h, d, color, 1);
  box(x, y + h * 0.5, z, w + 0.004, h + 0.005, 0.044, 0xd3b389);
  box(x, y + h * 0.5, z, 0.057, h + 0.006, d + 0.008, 0xbda074);
  box(
    x + w * 0.142,
    y + h + 0.004,
    z + 0.031,
    w * 0.29,
    0.006,
    d * 0.431,
    bone,
  );
  for (let i = 0; i < 7; i++) {
    box(
      x + w * 0.1 + i * 0.009,
      y + h + 0.009,
      z + 0.054,
      0.004,
      0.003,
      0.051,
      coal,
    );
  }
}
function scooter(x: number, z: number) {
  const color = 0xc1a256;
  solid(x, z, 0.398, 1.428, 1.035);
  shadowAt(x, z, 0.95, 1.96);
  for (const s of [-1, 1]) {
    const center = z + s * 0.512;
    ring(x, 0.278, center, 0.248, 0.03, coal, half, 0, 30);
    ring(x, 0.278, center, 0.218, 0.013, metal, half, 0, 30);
    for (let i = 0; i < 9; i++) {
      const a = (i * pi) / 9;
      const y = 0.218 * Math.cos(a);
      const dz = 0.218 * Math.sin(a);
      tube(x, 0.278 - y, center - dz, x, 0.278 + y, center + dz, 0.003, metal);
    }
    tube(x - 0.069, 0.278, center, x + 0.069, 0.278, center, 0.025, dusk);
  }
  for (const s of [-1, 1]) {
    const dx = x + s * 0.04;
    tube(dx, 0.278, z - 0.512, dx, 0.296, z - 0.076, 0.017, color);
    tube(dx, 0.278, z - 0.512, dx, 0.65, z - 0.215, 0.013, color);
    tube(dx, 0.272, z + 0.512, dx, 0.64, z + 0.346, 0.019, color);
    box(dx, 0.577, z - 0.462, 0.041, 0.026, 0.411, metal);
  }
  tube(x, 0.294, z - 0.076, x, 0.797, z - 0.272, 0.031, color);
  tube(x, 0.294, z - 0.076, x, 0.667, z + 0.346, 0.028, color);
  tube(x, 0.651, z - 0.22, x, 0.693, z + 0.346, 0.023, color);
  tube(x, 0.617, z + 0.362, x, 0.931, z + 0.268, 0.032, metal);
  tube(x - 0.269, 0.941, z + 0.256, x + 0.27, 0.941, z + 0.256, 0.017, metal);
  ellipse(x, 0.822, z - 0.3, 0.211, 0.068, 0.312, coal);
  for (const s of [-1, 1]) {
    tube(
      x + s * 0.154,
      0.941,
      z + 0.256,
      x + s * 0.269,
      0.938,
      z + 0.211,
      0.028,
      coal,
    );
  }
  for (const s of [-1, 1]) {
    const a = x + 0.069 * s;
    tube(a, 0.282, z - 0.074, a, 0.289 + s * 0.158, z - 0.082, 0.014, coal);
    box(x + s * 0.139, 0.289 + s * 0.158, z - 0.082, 0.136, 0.027, 0.068, coal);
  }
  tube(x, 0.284, z - 0.212, x - 0.215, 0.008, z - 0.266, 0.012, coal);
  ring(x, 0.296, z - 0.074, 0.084, 0.012, coal, half, 0);
}
function postRoom() {
  pool(93.75, 2.549, 19.533, 0xc1ae84, 1.53, 3.679);
  box(93.176, 1.311, 19.754, 0.226, 1.24, 3.188, 0x4a5f5f);
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 4; j++) {
      const z = 18.434 + 0.528 * i;
      const y = 0.878 + 0.29 * j;
      const open = i === 4 && j === 1;
      box(
        93.299,
        y,
        z,
        0.018,
        0.272,
        0.499,
        open ? coal : pick([0x6a8181, 0x718d8a, 0x81908d]),
      );
      box(93.332, y + 0.045, z, 0.061, 0.058, 0.371, coal);
      box(93.362, y + 0.069, z, 0.021, 0.019, 0.381, metal);
      box(93.316, y - 0.057, z, 0.024, 0.058, 0.19, cream);
      tube(
        93.288,
        y - 0.062,
        z - 0.187,
        93.336,
        y - 0.062,
        z - 0.187,
        0.014,
        bronze,
      );
      if (open) {
        box(93.442, y - 0.244, z, 0.018, 0.275, 0.499, metal, 5, 0, 1.06);
        for (let k = 0; k < 3; k++) {
          box(
            93.4,
            y - 0.066 + k * 0.053,
            z,
            0.25,
            0.014,
            0.284,
            cream,
            5,
            0.133 * k,
            -0.205 * k,
          );
        }
        textPlate(
          93.602,
          y + 0.09,
          z,
          0.274,
          0.107,
          half,
          "给 203",
          "#523528",
          "#c1b79a",
          -0.051,
        );
      }
      if (!open && dice() < 0.23) {
        box(93.392, y + 0.005, z, 0.134, 0.013, 0.237, cream, 5, 0.071, -0.64);
      }
    }
  }
  textPlate(
    93.241,
    2.153,
    19.758,
    1.085,
    0.193,
    half,
    "榕 景 楼 · 信 报 箱",
    "#9c966c",
    "#213430",
  );
  const x = 94.714;
  parcel(x, 0.022, 18.089, 0.63, 0.456, 0.63);
  parcel(x, 0.48, 18.089, 0.542, 0.32, 0.577, 0xb49a75);
  parcel(x + 0.623, 0.017, 18.048, 0.54, 0.34, 0.528, 0x8e6d54);
  solid(x + 0.29, 18.04, 1.237, 0.665, 0.84);
  // One letter from home lies outside the open box.
  box(93.776, 0.023, 20.543, 0.35, 0.01, 0.187, 0xd5bb8a, 5, 0.394);
  box(93.741, 0.031, 20.492, 0.083, 0.009, 0.054, wine, 5, 0.393);
  box(93.676, 0.031, 20.548, 0.154, 0.009, 0.01, walnut, 5, 0.393);
  scooter(94.861, 21.339);
}
function elevator(z: number, sign: number) {
  const at = (n: number) => z + n * sign;
  for (const s of [-1, 1]) {
    box(100 + s * 0.873, 1.182, at(0.055), 0.123, 2.363, 0.127, frame, 1);
    box(100 + s * 0.818, 1.131, at(0.088), 0.033, 2.277, 0.113, metal);
  }
  box(100, 2.349, at(0.056), 1.863, 0.176, 0.156, dusk);
  box(100, 1.133, at(0.035), 1.672, 2.26, 0.089, coal);
  const steel = unlit(384, 512, (c, w, h) => {
    gradient(c, 0, 0, w, h, [
      "#223031",
      "#495656",
      "#243335",
      "#374344",
      "#626963",
      "#324448",
      "#283534",
      "#435153",
      "#273032",
    ]);
    gradient(
      c,
      0,
      0,
      w,
      h,
      ["#051013ad", "#bbc6b030", "#13171425", "#32413d33", "#07151fc5"],
      true,
    );
    for (let i = 0; i < 1271; i++) {
      c.fillStyle = pick(["#ddeed209", "#0a1b200a", "#f6fffa12"]);
      c.fillRect(dice() * w, range(0, h), range(10, 160), range(0.36, 1));
    }
    c.fillStyle = "#192327";
    c.fillRect(190, 0, 5, h);
    c.fillStyle = "#9aaba1";
    c.fillRect(195, 0, 1, h);
    for (let i = 0; i < 24; i++) {
      c.fillStyle = "#141f2281";
      c.fillRect(dice() * w, range(20, 450), 0.74, dice() * 61);
    }
  });
  plane(steel, 100, 1.143, at(0.082), 1.612, 2.225, sign < 0 ? pi : 0);
  const side = 100 + sign * 1.116;
  box(side, 1.204, at(0.062), 0.19, 0.739, 0.093, metal);
  box(side, 1.369, at(0.112), 0.161, 0.286, 0.016, coal);
  for (const y of [1.092, 0.968]) {
    tube(side, y, at(0.117), side, y, at(0.131), 0.049, coal);
    tube(side, y, at(0.131), side, y, at(0.157), 0.038, metal);
    if (y < 1) ring(side, y, at(0.153), 0.041, 0.006, 0xd2a881, 0, 0);
  }
  textPlate(
    side,
    1.37,
    at(0.127),
    0.144,
    0.197,
    sign < 0 ? pi : 0,
    "↓",
    "#c56343",
  );
  box(100, 2.349, at(0.142), 0.519, 0.18, 0.026, coal);
  textPlate(
    100,
    2.353,
    at(0.158),
    0.376,
    0.154,
    sign < 0 ? pi : 0,
    "− 1",
    "#e0553f",
  );
  glow(100, 2.348, at(0.199), 0xde4224, 0.723, 0.34, 0.18);
  box(100, 0.017, at(0.099), 1.796, 0.028, 0.324, metal);
  for (const offset of [0.053, 0.098, 0.126]) {
    box(100, 0.035, at(offset), 1.713, 0.012, 0.012, coal);
  }
}
function exterior() {
  for (const i of [-1, 1]) {
    tube(
      103.577,
      2.862,
      20.153 + i * 1.613,
      103.577,
      2.432,
      20.153 + i * 1.613,
      0.016,
      metal,
    );
  }
  tube(103.577, 2.439, 17.993, 103.577, 2.439, 22.254, 0.019, metal);
  for (let i = 0; i < 4; i++) {
    const z = 18.837 + 0.749 * i;
    const color = pick([0x7d8d86, 0x8ca9ad, 0xa69c87, 0xdadacd]);
    const width = range(0.44, 0.672);
    const h = range(0.72, 1.155);
    const point = (u: number, v: number) => {
      const dz = (u - 0.5) * width;
      return vec(
        103.559 -
          0.033 * Math.cos(u * pi * 9) -
          v * 0.057 -
          0.107 * v * Math.sin(u * pi + 0.431 * i),
        2.366 - v * h + 0.027 * v * Math.sin(u * pi * 2),
        z + dz * (1 + 0.042 * v),
      );
    };
    surface(16, 8, point, color, 1);
    surface(16, 8, point, color, 1, true);
    cord(0.009, cream, [
      [103.537, 2.372, z - width * 0.5],
      [103.56, 2.359, z],
      [103.559, 2.37, z + width * 0.5],
    ]);
    for (const s of [-1, 1]) {
      box(
        103.555,
        2.401,
        z + s * width * 0.38,
        0.086,
        0.133,
        0.034,
        pick([0x849997, 0x8a4732, 0xcdae7e]),
        5,
        0,
        -0.221,
      );
    }
  }
  for (let i = 0; i < 4; i++) {
    const p = 17.844 + i * 0.643;
    const size = 0.293 + range(0, 0.161);
    potted(103.343, 0.021, p, size, 12);
    solid(103.329, p, size, size, 0.49);
  }
  for (let i = -3; i <= 3; i++) {
    box(103.766, 1.765, 20.194 + i * 0.875, 0.066, 1.667, 0.04, dusk);
  }
  box(103.732, 1.184, 20.185, 0.046, 0.04, 6.354, dusk);
  const damp = unlit(
    256,
    256,
    (c, w, h) => {
      c.fillStyle = "#4e9eaa44";
      c.beginPath();
      for (let i = 0; i < 51; i++) {
        const a = (pi * 2 * i) / 51;
        const r = range(89, 123);
        c.lineTo(w * 0.5 + Math.sin(a) * r, h * 0.5 + Math.cos(a) * r);
      }
      c.closePath();
      c.fill();
      c.clip();
      gradient(c, 0, 0, w, h, ["#50979c09", "#a6eeef5a", "#4d838017"]);
      for (let i = 0; i < 34; i++) {
        c.fillStyle = "#c7f2e51d";
        c.fillRect(range(20, 206), dice() * h, range(21, 117), 0.951);
      }
    },
    true,
  );
  for (const [x, z, s] of [
    [102.72, 18.45, 1],
    [103.28, 21.9, 0.783],
    [102.16, 19.412, 0.235],
  ]) {
    damp.opacity = 0.21;
    plane(damp, x, 0.014, z, s * 1.812, s * 3.61, 0.15, 0, -half);
  }
}
function landing() {
  elevator(17.41, -1);
  maintenanceNotice();
  elevator(23.49, 1);
  postRoom();
  exterior();
  for (const s of [-1, 1]) {
    const x = 100 + s * 1.459;
    box(x, 1.43, 20.254, 0.104, 1.523, 1.51, walnut, 2);
    box(x + s * 0.053, 1.43, 20.254, 0.022, 1.421, 1.429, dusk);
    const notice = unlit(384, 384, (c, w, h) => {
      c.fillStyle = "#163333";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#b99a6a";
      c.textAlign = "center";
      c.font = "bold 27px serif";
      c.fillText("榕 景 楼 · 公 告 栏", 192, 38);
      for (let n = 0; n < 4; n++) {
        c.save();
        c.translate(99 + 186 * (n % 2), 132 + 148 * Math.floor(n / 2));
        c.rotate(range(-0.03, 0.05));
        c.fillStyle = pick(["#a6987d", "#aaa99b", "#a49e8d", "#737e77"]);
        c.fillRect(-76, -64, 152, 130);
        c.fillStyle = "#71382b";
        c.font = "bold 15px serif";
        c.fillText(["新春团拜", "停梯检修", "失物招领", "合家团圆"][n], 0, -39);
        for (let i = 0; i < 7; i++) {
          c.fillStyle = "#292f30";
          c.fillRect(-55, -20 + 9 * i, range(60, 115), 1.87);
        }
        c.strokeStyle = "#7b2213";
        c.lineWidth = 2.8;
        c.beginPath();
        c.arc(41, 34, 21, 0, 2 * pi);
        c.stroke();
        c.fillStyle = "#8e3327";
        c.fillRect(-53, -67, 34, 6);
        c.fillRect(30, -67, 34, 6);
        c.restore();
      }
      grain(c, w, h, 12200, 0.073);
    });
    plane(notice, x + s * 0.066, 1.437, 20.254, 1.371, 1.371, s * half);
    for (const t of [-1, 1]) {
      tube(
        x,
        0.14,
        20.456 + t * 2.25,
        x,
        3.019,
        20.456 + t * 2.25,
        0.04,
        metal,
      );
    }
    for (const y of [0.32, 1.91, 2.628]) {
      for (const t of [-1, 1]) {
        spindle(x, y, 20.456 + t * 2.25, 0.052, 0.041, coal, 8);
      }
    }
    box(100 + 2.493 * s, 2.149, 26.018, 0.982, 0.525, 0.198, pine, 1);
    textPlate(
      100 + 2.493 * s,
      2.152,
      25.914,
      0.88,
      0.35,
      pi,
      s < 0 ? "← 2F" : "2F →",
      "#c9b77a",
    );
  }
}

function pipeBay(start: number, end: number) {
  for (const s of [-1, 1]) {
    const x = 100 + 1.047 * s;
    const y = 2.754;
    tube(x, y, start, x, y, end, 0.062, s < 0 ? frame : 0x87443a);
    tube(
      x - s * 0.146,
      y + 0.017,
      start,
      x - s * 0.146,
      y + 0.017,
      end,
      0.036,
      metal,
    );
    const count = Math.ceil((end - start) / 2.72);
    for (let i = 0; i < count; i++) {
      const z = start + ((i + 0.5) * (end - start)) / count;
      tube(x + s * 0.108, 3, z, x + s * 0.108, 2.642, z, 0.01, coal);
      tube(x - s * 0.211, 3, z, x - s * 0.211, 2.642, z, 0.01, coal);
      tube(x - s * 0.222, 2.646, z, x + s * 0.116, 2.646, z, 0.019, metal);
      tube(x, y, z - 0.041, x, y, z + 0.041, 0.077, dusk);
    }
  }
  for (let z = start + 1.033; z < end - 0.15; z += 3.11) {
    box(100, 2.939, z, 2.575, 0.162, 0.113, pine, 1);
    box(100, 2.872, z, 2.219, 0.065, 0.192, pine, 1);
  }
}
function fireBox(s: number, z: number) {
  const x = 100 + 1.218 * s;
  box(x, 1.238, z, 0.194, 1.254, 0.873, 0x6d2b27, 1);
  box(x - s * 0.101, 1.238, z, 0.026, 1.151, 0.782, 0x75322c);
  box(x - s * 0.12, 1.267, z, 0.018, 0.871, 0.59, 0x292828);
  textPlate(
    x - s * 0.133,
    1.224,
    z,
    0.557,
    0.175,
    -s * half,
    "消 火 栓",
    "#b67558",
    "#3e3329",
  );
  textPlate(x - s * 0.133, 1.025, z, 0.278, 0.133, -s * half, "119", "#b67558");
  box(x - s * 0.133, 1.245, z + 0.322 * s, 0.048, 0.147, 0.026, metal);
  tube(x, 0.022, z, x, 0.664, z, 0.061, wine);
  for (const a of [-1, 1]) {
    tube(
      x - s * 0.023,
      1.807,
      z + a * 0.368,
      x - s * 0.136,
      1.807,
      z + a * 0.368,
      0.019,
      metal,
    );
  }
}
function umbrella() {
  const g = foldedRedUmbrella();
  g.position.set(101.086, 0.913, 44.606);
  g.rotation.set(0, 0.14, pi - 0.131, "YXZ");
  scene.add(g);
  return g;
}
function boxes() {
  const px = 101.014;
  parcel(px, 0.015, 11.233, 0.426, 0.355, 0.572);
  parcel(px, 0.37, 11.279, 0.378, 0.275, 0.528);
  parcel(px - 0.05, 0.015, 11.821, 0.593, 0.413, 0.479, 0xab8154);
  solid(px, 11.48, 0.513, 1.201, 0.667);
  const branch = 98.996;
  box(branch, 0.384, 28.722, 0.564, 0.739, 1.007, 0x524532, 2);
  box(branch, 0.755, 28.722, 0.593, 0.054, 1.074, walnut, 2);
  for (const q of [-1, 1]) {
    box(
      branch + 0.289,
      0.421,
      28.72 + q * 0.245,
      0.039,
      0.613,
      0.464,
      walnut,
      2,
    );
    box(branch + 0.318, 0.535, 28.729 + q * 0.104, 0.026, 0.099, 0.023, bronze);
  }
  potted(branch, 0.782, 28.451, 0.274);
  potted(branch, 0.782, 28.919, 0.323, 14, 0xb78763);
  solid(branch, 28.722, 0.571, 1.033, 1.445);
}
function utility() {
  for (const [x, z] of [
    [101.165, 7.191],
    [98.843, 13.034],
    [101.153, 32.521],
    [98.843, 41.407],
  ]) {
    const s = x > 100 ? 1 : -1;
    const face = x - s * 0.107;
    box(x, 1.948, z, 0.199, 0.916, 0.649, 0x48565c);
    for (const t of [-1, 1]) {
      box(face, 1.957, z + t * 0.146, 0.024, 0.839, 0.267, 0x64706f);
      for (let j = 0; j < 4; j++) {
        box(
          face - s * 0.013,
          1.681 + j * 0.039,
          z + t * 0.147,
          0.014,
          0.011,
          0.168,
          dusk,
        );
      }
      box(face - s * 0.014, 2.181, z + t * 0.146, 0.016, 0.124, 0.174, coal);
      box(face - s * 0.028, 2.188, z + t * 0.146, 0.005, 0.06, 0.117, 0xafad89);
    }
    for (let j = 0; j < 4; j++) {
      const xx = x + s * 0.036;
      const dz = (j - 1.5) * 0.098;
      const zz = z + dz;
      cord(
        0.017,
        coal,
        [
          [xx, 2.387, zz],
          [xx - s * 0.054, 2.57, zz],
          [xx - s * 0.066, 2.646, zz + 0.107],
          [xx - s * 0.013, 2.654, z + 0.677],
          [xx + s * 0.039, 2.521, z + 1.031],
          [xx + s * 0.108, 2.492, z + 1.061],
        ],
        7,
      );
    }
  }
  // A cable droops over the long, dim return from the lift.
  for (let i = 0; i < 3; i++) {
    cord(0.01, coal, [
      [98.686, 2.694, 33.4 + i * 0.169],
      [99.415, 2.502 + i * 0.049, 33.18 + i * 0.156],
      [100.682, 2.566 + i * 0.047, 33.787 + i * 0.092],
      [101.37, 2.729, 33.663 + i * 0.111],
    ]);
  }
}
// The pairs of tubes share geometry and one reflected-light texture.
// Only the failing starters need independent colour state.
const fluorescent = new T.CylinderGeometry(0.0145, 0.0145, 1.073, 12).rotateZ(
  half,
);
const lightPool = unlit(
  192,
  256,
  (c, w, h) => {
    gradient(c, 0, 0, w, h, ["#86c1cb00", "#abdfd61e", "#6e8e8800"], true);
    c.globalCompositeOperation = "destination-in";
    gradient(c, 0, 0, w, h, [
      "#0e152500",
      "#22283488",
      "#293648ff",
      "#22283488",
      "#0e152500",
    ]);
  },
  true,
);
function lamp(z: number, x = 100, broken = false, brass = false) {
  const tint = brass ? 0xffcd90 : 0xb7d7d5;
  const steel = brass ? bronze : frame;
  const y = 2.707;
  for (const s of [-1, 1]) {
    tube(x + s * 0.432, 3.018, z, x + s * 0.432, y + 0.052, z, 0.011, steel);
  }
  box(x, y + 0.057, z, 1.291, 0.083, 0.264, steel);
  box(x, y + 0.035, z, 1.215, 0.048, 0.314, metal);
  box(x, y + 0.023, z, 1.137, 0.064, 0.24, coal);
  const material = broken ? bright(tint).clone() : bright(tint);
  const g = new T.InstancedMesh(fluorescent, material, 2);
  for (const q of [-1, 1]) {
    g.setMatrixAt(
      q > 0 ? 1 : 0,
      new T.Matrix4().makeTranslation(x, y - 0.019, z + 0.069 * q),
    );
    box(x + q * 0.568, y + 0.01, z, 0.054, 0.094, 0.279, steel);
  }
  const halo = glow(x, y - 0.04, z, tint, 1.971, 0.557, 0.357);
  plane(lightPool, x, 0.017, z, 1.842, 3.81, 0, 0, -half);
  scene.add(g);
  if (!broken) return null;
  return (clock: number) => {
    const p = (clock + z * 0.097) % 8.189;
    // Fast intensity dip with a soft recovery, no full-screen strobe.
    const level =
      p > 0.763 && p < 1.54
        ? Math.min(1, 0.24 + Math.abs(Math.sin(p * 26)) * 0.858)
        : 1;
    material.color.setHex(tint).multiplyScalar(level);
    halo.material.opacity = 0.356 * level;
  };
}
// The lift shaft is wider than either corridor throat. From within one
// narrow stretch the opposite stretch cannot be seen, even through an open
// door. Leave both stretches visible on the entire two-sided landing.
function corridorWing(
  tag: string,
  add: () => Array<((t: number, second: boolean) => void) | null>,
) {
  const first = scene.children.length;
  const animations = withBatchTag(tag, add);
  const props = new T.Group();
  props.add(...scene.children.slice(first));
  scene.add(props);
  // The outer hall builder will populate this list when it bakes the lights.
  const meshes = batchObjects(tag);
  return (visible: boolean, time: number, second: boolean) => {
    if (props.visible !== visible) {
      props.visible = visible;
      for (const mesh of meshes) mesh.visible = visible;
    }
    if (visible) {
      for (const tick of animations) tick?.(time, second);
    }
  };
}
// Two feet interrupt the strip under 206. They shift, then step away
// separately as the voice falls silent. One small floor quad, no lights.
function occupiedDoor() {
  const time = { value: 0 };
  const spill = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { elapsed: time },
    vertexShader: `
      varying vec2 st;
      void main() {
        st = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      uniform float elapsed;
      varying vec2 st;
      void main() {
        float x = 1. - st.x;
        float z = (st.y - .5) / (1. + .52 * x);
        float edge = 1. - smoothstep(.286, .33 + .052 * x, abs(z));
        float light = (1. - smoothstep(0., 1., x)) * (.63 + .37 * exp(-16. * x));
        float stepA = smoothstep(3.42, 3.91, elapsed);
        float stepB = smoothstep(3.84, 4.38, elapsed);
        float shift = .037 * smoothstep(.64, 1.19, elapsed);
        float l = abs(z + .105 + shift - .058 * stepA);
        float r = abs(z - .113 - .073 * stepB);
        float left = smoothstep(.023, .067 + .065 * x, l);
        float right = smoothstep(.028, .073 + .071 * x, r);
        float shadow = mix(left, 1., stepA) * mix(right, 1., stepB);
        float on = smoothstep(0., .19, elapsed) * (1. - smoothstep(4.56, 4.78, elapsed));
        float ribs = 1. - .115 * smoothstep(.47, .85, cos((x * 1.156 - .023) * 110.23)) * (1. - smoothstep(.36, .43, x));
        gl_FragColor = vec4(vec3(1., .35, .082), .61 * ribs * on * light * edge * (.024 + .976 * shadow));
        #include <colorspace_fragment>
      }`,
  });
  const strip = plane(spill, room206.x - 0.731, 0.031, room206.z, 1.156, 1.39, 0, 0, -half);
  strip.visible = false;
  return (age: number) => {
    strip.visible = age > 0 && age < 4.78;
    if (strip.visible) time.value = age;
  };
}
export function corridor(): ReunionFrame {
  landing();
  utility();
  boxes();
  const entry = corridorWing("reunion-hall-203", () => {
    pipeBay(5.5, 14.97);
    neighbour(-1, 7.186, 201, 1, 0x693626);
    const pane202 = neighbour(1, 9.22, 202, 0, 0x516262);
    neighbour(-1, 10.721, 204, 2, 0x935936);
    const pane205 = neighbour(1, 13.013, 205, 0, 0x3c5357);
    fireBox(-1, 8.927);
    return [pane202, pane205, lamp(8.32), lamp(12.054, 100, true)];
  });
  const departure = corridorWing("reunion-hall-210", () => {
    pipeBay(26.034, 45.949);
    neighbour(1, room206.z, 206, 1, 0x813924);
    const pane207 = neighbour(-1, 32.947, 207, 0, 0x456363);
    neighbour(1, 35.731, 208, 2, 0x5a3025);
    const pane209 = neighbour(-1, 38.739, 209, 0, 0x564437);
    neighbour(1, 41.087, 210, 1, 0x713728);
    fireBox(1, 30.38);
    fireBox(1, 38.089);
    return [
      pane207,
      pane209,
      thresholdLight(),
      lamp(28.672, 100, true),
      lamp(32.816, 100, false, true),
      lamp(39.22),
      lamp(43.771, 100, true, true),
    ];
  });
  const canopy = umbrella();
  const tracks = rainTracks();
  const door = occupiedDoor();
  lamp(15.847);
  lamp(20.267, 97.422);
  lamp(19.775, 93.956);
  lamp(24.781);
  pool(100, 2.439, 12.056, 0x7da9a2, 0.749, 3.49);
  pool(100, 2.429, 28.631, 0x86c2c4, 0.773, 3.29);
  pool(100, 2.429, 43.688, 0xf9b885, 0.946, 3.249);
  return (clock, _progress, second, z, state) => {
    const past = z === undefined || z > 14.39;
    entry(z === undefined || z < 26.54, clock, !!second);
    departure(past, clock, !!second);
    door(past && second ? state?.doorVoice || 0 : 0);
    tracks.visible = !!second;
    canopy.visible = past && !!second && !state?.umbrella;
  };
}
