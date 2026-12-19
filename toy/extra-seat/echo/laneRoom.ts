import * as T from "three";
import { half, label, paint, pi, plane, pool, shadow } from "./art";
import { LaneBatch } from "./laneBatch";
import { curb } from "./lanePlan";

const jade = 0x326969;
const brass = 0xb9955f;
const dark = 0x1a3438;
const zinc = 0x839293;
const white = 0xf8eccf;
const red = 0xac4133;
const black = 0x263238;

function hamper(b: LaneBatch, x: number, y: number, z: number, color: number, full = true) {
  b.box(x, y + 0.03, z, 0.56, 0.053, 0.363, color);
  for (const s of [-1, 1]) {
    b.box(x, y + 0.306, z + s * 0.208, 0.654, 0.033, 0.026, color);
    b.box(x + s * 0.319, y + 0.306, z, 0.03, 0.038, 0.412, color);
    for (let j = 0; j < 3; j++) {
      b.box(
        x,
        y + 0.079 + j * 0.079,
        z + s * (0.187 + j * 0.007),
        0.563 + j * 0.025,
        0.022,
        0.014,
        color,
      );
      b.box(
        x + s * (0.289 + j * 0.011),
        y + 0.079 + j * 0.079,
        z,
        0.016,
        0.022,
        0.381 + j * 0.019,
        color,
      );
    }
    for (let u = 0; u < 9; u++) {
      b.rod(
        x + (u - 4) * 0.07,
        y + 0.035,
        z + s * 0.184,
        x + (u - 4) * 0.079,
        y + 0.31,
        z + s * 0.206,
        0.01,
        color,
        0,
      );
    }
    for (let u = 0; u < 5; u++) {
      b.rod(
        x + s * 0.28,
        y + 0.036,
        z + (u - 2) * 0.082,
        x + s * 0.317,
        y + 0.31,
        z + (u - 2) * 0.098,
        0.01,
        color,
        0,
      );
    }
  }
  if (full) {
    b.ball(x, y + 0.169, z, 0.509, 0.288, 0.318, 0x76795e);
    b.ball(x - 0.135, y + 0.277, z, 0.263, 0.23, 0.289, white);
    b.ball(x + 0.12, y + 0.303, z, 0.265, 0.189, 0.267, 0x547888, 0, 0, 0.248);
    b.ball(x + 0.04, y + 0.355, z - 0.012, 0.342, 0.137, 0.211, 0xaea095);
  }
}

function detergent(b: LaneBatch, x: number, y: number, z: number, color: number, cap: number) {
  b.box(x, y + 0.131, z, 0.138, 0.252, 0.103, color);
  b.ball(x, y + 0.244, z, 0.136, 0.067, 0.102, color);
  b.cyl(x - 0.028, y + 0.281, z, 0.034, 0.049, cap);
  b.box(x, y + 0.138, z + 0.052, 0.121, 0.131, 0.012, white);
  b.box(x, y + 0.167, z + 0.059, 0.103, 0.024, 0.014, color);
  b.box(x, y + 0.119, z + 0.063, 0.074, 0.018, 0.009, cap);
  b.rod(x + 0.057, y + 0.143, z, x + 0.097, y + 0.164, z, 0.011, color);
  b.rod(x + 0.097, y + 0.164, z, x + 0.09, y + 0.218, z, 0.013, color);
  b.rod(x + 0.09, y + 0.218, z, x + 0.06, y + 0.228, z, 0.012, color);
}
function recordSheet(x: number, z: number) {
  const page = paint(412, 526, (c, w, h) => {
    c.fillStyle = "#dedac6";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#7b3530";
    c.font = "bold 43px Microsoft YaHei";
    c.textAlign = "center";
    c.fillText("洗衣房 · 交班簿", 206, 67);
    c.font = "bold 24px Microsoft YaHei";
    c.fillText("日期         夜班           备注", 195, 123);
    c.strokeStyle = "#39514899";
    c.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      c.beginPath();
      c.moveTo(18, 141 + i * 47);
      c.lineTo(w - 18, 141 + i * 47);
      c.stroke();
    }
    for (const u of [17, 127, 245, 394]) {
      c.beginPath();
      c.moveTo(u, 91);
      c.lineTo(u, 469);
      c.stroke();
    }
    c.fillStyle = "#2a4553";
    c.font = "26px KaiTi";
    ["廿六", "廿七", "廿八", "廿九", "除夕", "初一"].forEach((day, i) => {
      c.fillText(day, 68, 176 + i * 47);
      c.fillText(i % 2 === 0 ? "小陈" : "周姨", 183, 174 + i * 47);
      c.fillText(["消毒", "扫水", "补货", "修2号", "留灯", ""][i], 315, 172 + i * 47);
    });
    c.strokeStyle = "#b24d3e";
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(313, 358, 49, 20, -0.18, 0, pi * 2);
    c.stroke();
  });
  plane(new T.MeshBasicMaterial({ map: page }), x, curb + 1.933, z, 0.653, 0.811, 0, -0.036);
}

// The boxed geometry below is local to the small side shop. Leave a clear
// line from the street through the front door to the third machine.
export function roomDetails(b: LaneBatch) {
  for (const side of [-1, 1]) {
    const z = 34.104 + side * 1.381;
    b.box(16.09, 1.274, z, 0.308, 2.548, 0.096, jade, 1);
    b.box(16.03, 2.423, z, 0.391, 0.092, 0.137, zinc, 1);
    b.box(16.264, 1.28, z, 0.021, 2.475, 0.058, white, 2);
  }
  b.box(16.237, 2.474, 34.1, 0.123, 0.1, 2.74, jade);
  b.box(16.235, 2.418, 34.1, 0.04, 0.021, 2.597, 0xbdfff0, 2);
  for (let i = 0; i < 13; i++) {
    b.box(16.68, 0.018, 34.1 + (i - 6) * 0.156, 0.913, 0.021, 0.123, i % 2 ? 0x244441 : 0x30524b);
  }
  for (const z of [33.48, 34.27, 35.34]) {
    b.box(17.448, 0.018, z, 0.201, 0.013, 0.033, 0xce9e4f);
    b.box(17.538, 0.018, z + 0.072, 0.023, 0.013, 0.129, 0xce9e4f);
  }
  for (const z of [29.488, 36.89]) {
    b.rod(16.19, 2.831, z, 25.98, 2.831, z, 0.039, jade);
    for (let n = 0; n < 8; n++) b.box(16.4 + n * 1.316, 2.866, z, 0.031, 0.228, 0.081, zinc, 1);
  }
  for (const x of [18.38, 20.65, 23.615, 25.75]) {
    b.box(x, 2.947, 33.17, 0.066, 0.104, 8.22, 0x5d6356);
    b.box(x, 1.956, 29.093, 0.037, 1.82, 0.047, 0x72795e);
  }
  for (const x of [24.299, 25.26]) {
    b.rod(x, 2.064, 31.618, x, 2.648, 31.618, 0.141, zinc);
    b.rod(x, 2.648, 31.618, x, 2.648, 29.026, 0.141, zinc);
    for (let i = 0; i < 9; i++) b.cyl(x, 2.648, 29.496 + i * 0.241, 0.153, 0.021, steelBand, 1, 0, half);
  }
  for (const z of [30.56, 34.868]) {
    b.rod(23.76, 2.018, z, 23.76, 2.813, z, 0.03, dark);
    b.rod(23.76, 2.537, z, 23.446, 2.537, z, 0.023, brass);
  }
  b.box(23.475, 2.339, 32.717, 0.073, 0.413, 4.22, 0x523d31);
  b.box(23.391, 2.157, 32.717, 0.059, 0.022, 4.17, 0xffe6aa, 2);
  b.box(23.434, 0.033, 32.717, 0.124, 0.066, 4.294, black);
  shadow(23.34, 32.736, 1.74, 6.315);

  // Soap, folded laundry, registers and the small handwritten rota.
  b.box(19.83, 1.164, 30.205, 3.592, 0.073, 1.11, 0xd1c2a3);
  b.box(19.83, 1.087, 30.78, 3.631, 0.054, 0.047, brass, 1);
  for (let n = 0; n < 4; n++) {
    const x = 18.512 + n * 0.876;
    b.box(x, 0.595, 30.745, 0.857, 0.916, 0.029, jade);
    b.box(x, 0.737, 30.767, 0.629, 0.371, 0.022, 0x29494c);
    b.box(x, 0.972, 30.803, 0.207, 0.039, 0.084, brass, 1);
  }
  for (let n = 0; n < 4; n++) {
    b.box(20.09, 1.413 + n * 0.41, 29.243, 2.82, 0.039, 0.377, 0x735037);
  }
  for (let j = 0; j < 3; j++) for (let i = 0; i < 12; i++) {
      detergent(
        b,
        18.848 + i * 0.218,
        1.438 + j * 0.41,
        29.277,
        [0x8db8a5, 0xc2a755, 0x658eac, 0xc5b995][(i + j) % 4],
        [red, jade, 0x6c4435][(i + 2 * j) % 3],
      );
    }
  for (const side of [-1, 1]) {
    b.box(20.086 + side * 1.404, 1.931, 29.193, 0.052, 1.652, 0.309, 0x5b402c);
  }
  b.box(20.09, 2.641, 29.453, 2.846, 0.039, 0.069, white, 2);
  recordSheet(17.858, 29.143);
  hamper(b, 18.824, 1.202, 30.293, 0x4c8989);
  hamper(b, 19.574, 1.202, 30.323, 0xcba867, false);
  for (let n = 0; n < 4; n++) {
    detergent(b, 20.632 + n * 0.223, 1.202, 30.395, [0x998cb3, 0xadb9bc, 0x96734f, 0xa0746e][n], red);
  }
  b.box(20.221, 1.225, 30.239, 0.371, 0.051, 0.538, 0xe5decf);
  b.rod(20.133, 1.257, 30.199, 20.219, 1.257, 30.407, 0.013, 0x31516e, 0);
  b.box(17.104, 1.204, 30.783, 0.756, 0.117, 2.206, steelBand, 1);
  for (let j = 0; j < 2; j++) {
    const z = 30.216 + j * 1.054;
    b.box(17.097, 0.938, z, 0.663, 1.823, 0.994, 0x759ba5, 1);
    b.box(17.439, 1.331, z, 0.024, 0.354, 0.641, 0x203e41);
    b.box(17.452, 1.368, z, 0.016, 0.098, 0.447, 0x8abdb2, 2);
    b.box(17.441, 0.689, z, 0.024, 0.197, 0.643, 0x2e4442);
    b.box(17.467, 0.738, z, 0.026, 0.027, 0.573, brass, 1);
    label(
      17.466,
      curb + 1.682,
      z,
      0.78,
      0.171,
      half,
      j ? "积分换领" : "自助找零",
      "",
      "#274c54",
      "#d5f7ed",
    );
  }
  pool(20.38, curb + 2.028, 29.728, 0xffdea1, 2.4, 3.53);
  // A mop bucket and spare cloths behind the partition.
  b.box(20.242, 0.947, 36.74, 1.847, 0.055, 1.188, 0xd5cbba);
  hamper(b, 20.67, 0.983, 36.665, 0xd4a861);
  b.pot(19.902, 1.148, 36.594, 0.203, 0.332, jade);
  b.ring(19.902, 1.321, 36.594, 0.428, 0.429, zinc, 0, half, 0.33);
  for (let j = 0; j < 5; j++) {
    const x = 19.866 + j * 0.029;
    b.rod(x, 1.193, 36.562, x - 0.277 + j * 0.123, 1.932 + 0.08 * (j % 3), 36.911, 0.016, brass);
  }
  b.box(20.25, 2.351, 37.254, 1.33, 0.644, 0.044, black);
  label(
    20.25,
    curb + 2.349,
    37.221,
    1.221,
    0.573,
    pi,
    "取 衣 后 巷",
    "左右均可通行",
    "#265553",
    "#e8fbc9",
  );
  pool(20.24, curb + 2.058, 36.7, 0xdbae76, 2.4, 2.12);
}
const steelBand = 0x708080;
