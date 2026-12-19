import * as T from "three";
import { half, label, paint, plane, pool, shadow } from "./art";
import type { LaneBatch } from "./laneBatch";
import { curb } from "./lanePlan";
import { washingLines } from "./laneClothes";
import { kitchenSteam } from "./laneSteam";

const metal = 0x9aaba8;
const dark = 0x202e32;
const green = 0x356766;
const cream = 0xffedcb;
const red = 0x9e3d31;

function menu() {
  return paint(452, 384, (c, w, h) => {
    c.fillStyle = "#ebdec1";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#983b2d";
    c.fillRect(0, 0, w, 68);
    c.fillStyle = "#fff6dd";
    c.font = "bold 32px SimSun";
    c.textAlign = "center";
    c.fillText("夜 宵 · 只 做 到 两 点", 226, 42);
    const meals = ["芋头西米露", "红豆沙", "芝麻糊", "白果腐竹", "姜撞奶", "椰汁汤圆"];
    c.font = "bold 28px Microsoft YaHei";
    meals.forEach((dish, i) => {
      c.textAlign = "left";
      c.fillStyle = "#533628";
      c.fillText(dish, 24, 114 + i * 45);
      c.fillRect(202, 102 + i * 45, 118, 1);
      c.textAlign = "right";
      c.fillText(`${["8", "6", "7", "9", "12", "10"][i]} 元`, 417, 114 + i * 45);
    });
  });
}

function stall(b: LaneBatch) {
  // Narrow takeaway window looking out over the drying yard.
  b.box(24.859, 1.106, 40.503, 2.309, 0.092, 4.555, 0xe8d7af);
  b.box(23.699, 1.084, 40.503, 0.059, 0.095, 4.546, metal, 1);
  b.box(23.663, 1.026, 40.503, 0.055, 0.024, 4.498, 0xffca87, 2);
  b.box(23.711, 0.186, 40.503, 0.077, 0.123, 4.528, dark);
  for (let j = 0; j < 24; j++) {
    const z = 38.36 + j * 0.186;
    b.box(23.715, 0.612, z, 0.04, 0.73, 0.137, 0x815235);
  }
  label(
    23.656,
    curb + 0.702,
    40.488,
    2.714,
    0.518,
    -half,
    "阿 婆 糖 水",
    "一 碗 也 送   ·   巷 口 取 餐",
    "#84352c",
    "#ffdf9f",
  );
  for (const z of [38.342, 42.621]) {
    b.box(24.842, 1.756, z, 2.273, 1.273, 0.072, 0x346265);
    b.rod(23.628, 1.034, z, 23.628, 2.763, z, 0.046, metal);
    b.rod(23.628, 1.819, z, 23.312, 2.427, z, 0.024, metal);
  }
  b.box(25.859, 1.917, 40.482, 0.209, 1.61, 4.47, 0xc2cdad);
  b.box(25.751, 2.69, 40.482, 0.513, 0.095, 4.433, metal, 1);
  for (let j = 0; j < 19; j++) {
    const z = 38.117 + j * 0.261;
    b.box(24.573, 2.84, z, 2.787, 0.062, 0.263, j % 3 === 1 ? cream : red, 0, 0, 0, 0.123);
    b.box(23.184, 2.572, z, 0.025, 0.23, 0.26, j % 3 === 1 ? cream : red);
  }
  b.box(23.614, 2.608, 40.415, 0.051, 0.059, 4.053, 0xffd394, 2);
  b.box(23.694, 2.247, 40.473, 0.111, 0.387, 3.024, 0x542b22);
  label(
    23.626,
    curb + 2.265,
    40.472,
    2.957,
    0.351,
    -half,
    "现煮芝麻糊   ·   西米露",
    "",
    "#863522",
    "#f8d9a1",
  );
  plane(new T.MeshBasicMaterial({ map: menu() }), 25.737, curb + 1.91, 40.45, 1.344, 1.146, -half);
  for (const side of [-1, 1]) for (let j = 0; j < 3; j++) {
      const y = 1.269 + j * 0.425;
      const z = 40.44 + 1.504 * side;
      b.box(25.577, y, z, 0.352, 0.04, 1.325, 0x684431);
      for (let i = 0; i < 7; i++) {
        const zz = z + (i - 3) * 0.167;
        const tone = [0x7c3422, 0xc18f53, 0x93653b, 0x739580][(j + i) % 4];
        b.cyl(25.495, y + 0.146, zz, 0.064, 0.233, tone, 1);
        b.cyl(25.495, y + 0.154, zz, 0.066, 0.083, cream);
        b.cyl(25.495, y + 0.277, zz, 0.072, 0.023, 0x542226);
      }
    }
  for (const z of [39.542, 40.458, 41.374]) {
    b.box(24.256, 1.178, z, 0.56, 0.061, 0.571, dark, 1);
    b.cyl(24.253, 1.371, z, 0.228, 0.329, metal, 1);
    b.cyl(24.253, 1.539, z, 0.237, 0.043, 0x6c7c7b, 1);
    b.cyl(24.253, 1.561, z, 0.221, 0.012, z > 40 && z < 41 ? 0x492827 : 0xb99674);
    b.ring(24.253, 1.567, z, 0.47, 0.47, steel, 0, half, 0.34);
    for (const s of [-1, 1]) {
      b.box(24.253, 1.439, z + s * 0.259, 0.169, 0.043, 0.109, dark, 1);
    }
    b.rod(24.22, 1.49, z, 24.09, 1.742, z - 0.081, 0.011, steel);
    b.rod(24.109, 1.707, z - 0.064, 24.042, 1.832, z - 0.108, 0.017, 0x682d24);
  }
  for (let j = 0; j < 7; j++) {
    b.pot(24.062, 1.217 + j * 0.042, 38.909, 0.123, 0.11, white);
  }
  for (let j = 0; j < 4; j++) {
    b.pot(24.057, 1.223, 41.68 + j * 0.18, 0.079, 0.124, 0xc29461);
    b.cyl(24.057, 1.286, 41.68 + j * 0.18, 0.081, 0.019, cream);
  }
  for (const z of [39.96, 41.43]) {
    pool(23.984, curb + 2.212, z, 0xffbd71, 3.786, 4.37);
  }
  shadow(23.829, 40.499, 2.94, 6.28);
}

const white = 0xf8e9cb;
const steel = 0xb7b9b1;

export function yard(b: LaneBatch) {
  const lines = washingLines(b);
  lines.hang(16.19, 38.651, 25.875, 38.742, 3.781, 11);
  lines.hang(16.22, 42.739, 25.783, 43.541, 4.479, 13);
  lines.hang(17.394, 44.911, 17.319, 37.529, 5.952, 8);
  for (const z of [38.651, 42.739]) {
    b.rod(16.182, 3.767, z, 25.931, 3.838, z, 0.023, dark);
  }
  stall(b);
  const steam = kitchenSteam(b, [
    [24.25, 1.542, 39.54],
    [24.25, 1.542, 40.46],
    [24.25, 1.542, 41.37],
  ]);
  for (const z of [38.485, 43.55]) {
    b.rod(16.32, 0.012, z, 16.32, 8.54, z, 0.071, steel);
    for (let i = 0; i < 6; i++) b.cyl(16.315, 0.21 + i * 1.499, z, 0.088, 0.136, dark, 1);
  }
  for (const x of [17.42, 21.365, 23.91, 25.5]) {
    b.rod(x, 0.101, 44.842, x, 7.625, 44.842, 0.059, metal);
    b.rod(x, 0.149, 44.812, x, 0.149, 44.308, 0.059, dark);
  }
  for (const side of [-1, 1]) {
    const h = side === 1 ? 1.651 : 1.097;
    const x = side === 1 ? 20.26 : 19.469;
    const z = side === 1 ? 38.47 : 44.366;
    if (side === 1) {
      b.box(x, 1.61, z, 1.763, 0.076, 1.89, dark, 1);
      for (let i = 0; i < 4; i++) {
        const y = 0.264 + i * 0.356;
        for (let j = 0; j < 4; j++) {
          const u = x + (j - 1.5) * 0.412;
          b.box(u, y, z + 0.941, 0.396, 0.336, 0.042, i % 2 ? green : 0x677b72, 1);
          b.box(u - 0.078, y + 0.062, z + 0.977, 0.173, 0.068, 0.017, cream);
          b.box(u + 0.124, y + 0.019, z + 0.987, 0.069, 0.124, 0.049, blackHandle, 1);
        }
      }
      label(x, curb + 1.931, z + 0.462, 1.528, 0.369, 0, "凭号取衣", "01—16", "#133839", "#ecdfb9");
      for (const q of [-1, 1]) b.rod(x + q * 0.53, 1.62, z + 0.389, x + q * 0.53, 2.064, z + 0.389, 0.019, metal);
      for (let j = 0; j < 5; j++) b.box(x + 0.887, h * 0.5, z + (j - 2) * 0.221, 0.027, 1.441, 0.062, green, 1);
    } else {
      b.box(x, h, z, 3.531, 0.068, 1.157, 0xad7657);
      for (let j = 0; j < 6; j++) {
        const p = x + (j - 2.5) * 0.561;
        b.box(p, h + 0.216, z, 0.511, 0.396, 0.471, j % 2 ? 0x8f6244 : 0xb3875a);
        b.box(p, h + 0.419, z, 0.066, 0.017, 0.464, 0xdac799);
        b.box(p, h + 0.251, z - 0.244, 0.286, 0.15, 0.019, 0xe4d9bd);
        for (let i = 0; i < 4; i++) b.box(p, h + 0.187 + i * 0.032, z - 0.252, 0.127 + i * 0.018, 0.007, 0.012, blackHandle);
      }
    }
  }
  // Narrow utility cupboard, hose reel and a drinking saucer under the tap.
  b.box(24.943, 1.04, 43.23, 0.678, 0.547, 0.091, green);
  b.ring(24.948, 1.053, 43.081, 0.519, 0.519, dark);
  for (let j = 0; j < 4; j++) b.ring(24.947, 1.053, 43.056 - j * 0.039, 0.434, 0.458, 0x498380);
  b.rod(24.594, 1.42, 43.164, 24.594, 0.174, 43.236, 0.024, steel);
  b.pot(24.923, 0.046, 43.037, 0.159, 0.086, white);
  b.cyl(24.923, 0.093, 43.037, 0.142, 0.012, 0x417c93, 1);
  pool(17.647, curb + 2.467, 41.66, 0x9ae8ef, 3.89, 5.42);
  pool(21.105, curb + 1.671, 43.635, 0xff915d, 3.41, 3.563);
  const wave = lines.finish();
  return (time: number) => {
    steam(time);
    wave(time);
  };
}
const blackHandle = 0x2d3635;
