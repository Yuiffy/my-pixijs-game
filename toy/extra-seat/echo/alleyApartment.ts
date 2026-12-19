import { foldedRedUmbrella } from "./reunionUmbrella";
import { box, glow, half, pi, plane, pool, scene, tube } from "./art";
import {
  bone,
  bronze,
  coal,
  cord,
  cream,
  dusk,
  ellipse,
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
  textPlate,
  turned,
  unlit,
  walnut,
  wine,
} from "./reunionCraft";

// The slatted headboard and orange reading lamp from the spacious room can
// now be glimpsed in the opposite window, behind the existing silhouette.
function acrossTheAlley() {
  const light = unlit(512, 512, (c, w, h) => {
    gradient(
      c,
      0,
      0,
      w,
      h,
      ["#6e5640", "#dca461", "#deac69", "#986949", "#3c322d"],
      true,
    );
    haze(c, 365, 198, 159, "#fbe6ad93");
    c.fillStyle = "#563324";
    c.fillRect(9, 295, 293, 164);
    for (let i = 0; i < 11; i++) {
      c.fillRect(19 + i * 24, 27, 11, 278);
      c.fillStyle = "#7c482b";
      c.fillRect(21 + i * 24, 27, 6, 278);
      c.fillStyle = "#513122";
    }
    c.fillStyle = "#402324";
    c.fillRect(18, 27, 282, 22);
    c.fillStyle = "#5c3a29";
    c.fillRect(280, 375, 131, 103);
    c.fillStyle = "#493029";
    c.fillRect(328, 292, 8, 81);
    c.fillRect(299, 364, 61, 12);
    c.beginPath();
    c.moveTo(266, 299);
    c.lineTo(302, 221);
    c.lineTo(354, 221);
    c.lineTo(392, 299);
    c.closePath();
    c.fillStyle = "#ffd189";
    c.fill();
    haze(c, 336, 275, 101, "#ffd48d9a");
    c.fillStyle = "#e9cb9c";
    c.beginPath();
    c.ellipse(201, 364, 47, 27, -0.12, 0, 2 * pi);
    c.fill();
    c.beginPath();
    c.ellipse(94, 361, 61, 28, 0.15, 0, 2 * pi);
    c.fill();
    c.fillStyle = "#385151";
    c.fillRect(0, 381, 267, 101);
    c.fillStyle = "#1f2530";
    c.fillRect(0, 468, 512, 44);
    c.fillStyle = "#50322a";
    c.fillRect(421, 25, 72, 168);
    c.fillStyle = "#af422b";
    c.fillRect(427, 31, 60, 155);
    c.fillStyle = "#e5a765";
    c.textAlign = "center";
    c.font = "bold 42px KaiTi,serif";
    c.fillText("平", 457, 95);
    c.fillText("安", 457, 145);
    gradient(c, 0, 0, w, h, [
      "#131424a8",
      "#34170a16",
      "#22363c04",
      "#17192a15",
      "#16181b7b",
    ]);
    grain(c, w, h, 20500, 0.132);
  });
  plane(light, -0.48, 1.677, -6.216, 1.548, 1.638);
  const reflection = glow(-0.085, 1.536, -6.204, 0xff9864, 0.855, 0.63, 0.12);
  return (haunted: boolean) => {
    light.color.setScalar(haunted ? 0.417 : 0.879);
    reflection.material.opacity = haunted ? 0.033 : 0.131;
  };
}
function deskShelf() {
  // Two thin wall shelves leave the original laptop and lease fully visible.
  for (const [z, width] of [
    [1.632, 1.841],
    [-1.351, 1.603],
  ]) {
    box(-2.021, 1.913, z, 0.357, 0.049, width, oak, 2);
    box(-1.85, 1.91, z, 0.035, 0.069, width, walnut, 2);
    for (const q of [-1, 1]) {
      const zz = z + (width * 0.5 - 0.078) * q;
      box(-2.162, 1.828, zz, 0.046, 0.26, 0.035, metal);
      tube(-2.154, 1.747, zz, -1.907, 1.896, zz, 0.012, metal);
    }
    const count = z > 0 ? 12 : 7;
    for (let i = 0; i < count; i++) {
      const h = range(0.187, 0.319);
      const zz = z - width * 0.5 + 0.12 + i * 0.057;
      const c = pick([
        0x3d535b, 0x5c3f36, 0xa27b57, 0x49615d, 0xbbad89, 0x864236,
      ]);
      box(-2.021, 1.941 + h * 0.5, zz, 0.218, h, 0.052, c);
      box(-1.908, 1.977, zz, 0.008, 0.011, 0.047, cream);
      box(-1.908, 1.944 + h * 0.796, zz, 0.008, 0.02, 0.041, 0x353535);
    }
    if (z > 0) {
      box(-2.033, 2.087, z + 0.451, 0.281, 0.292, 0.514, 0xac835b, 1);
      box(-2.03, 2.087, z + 0.451, 0.299, 0.305, 0.036, silk);
      box(-1.888, 2.077, z + 0.564, 0.02, 0.107, 0.108, wine);
      potted(-2.048, 1.941, z + 0.814, 0.166, 8);
    } else {
      potted(-2.044, 1.94, z + 0.431, 0.274, 10, 0x728474);
      const slot = z + 0.017;
      for (let j = 0; j < 4; j++) {
        box(
          -2.021,
          1.969 + j * 0.043,
          slot,
          0.219,
          0.041,
          0.248,
          j % 2 ? wine : cream,
          5,
          0.067 * j,
        );
      }
    }
  }
  for (const x of [-1.519, -1.148]) {
    for (const q of [-1, 1]) {
      const z = 1.629 + q * 0.184;
      box(x, 0.221, z, 0.041, 0.427, 0.041, walnut, 2);
      box(x, 0.033, z, 0.046, 0.052, 0.046, coal);
    }
  }
  soft(-1.331, 0.454, 1.629, 0.516, 0.098, 0.476, 0x4b6963, 0.04);
  box(-1.354, 0.413, 1.629, 0.487, 0.052, 0.459, walnut, 2);
  shadowAt(-1.341, 1.62, 1.29, 1.095);
  box(-1.81, 0.357, -1.497, 0.539, 0.567, 1.372, walnut, 2);
  for (const j of [-1, 0, 1]) {
    box(-1.526, 0.357, -1.497 + j * 0.444, 0.052, 0.527, 0.404, oak, 2);
    box(-1.48, 0.536, -1.497 + j * 0.444, 0.021, 0.033, 0.216, metal);
  }
  pool(-1.721, 1.652, 1.55, 0xacdadf, 1.141, 2.381);
  pool(-1.788, 1.677, -2.018, 0xefba7d, 1.395, 2.68);
}
function pinned() {
  const notice = unlit(384, 336, (c, w, h) => {
    c.fillStyle = "#795038";
    c.fillRect(0, 0, w, h);
    grain(c, w, h, 39000, 0.254);
    c.save();
    c.translate(82, 156);
    c.rotate(-0.043);
    c.fillStyle = "#b8af91";
    c.fillRect(-68, -135, 139, 272);
    c.fillStyle = "#87352b";
    c.fillRect(-68, -135, 139, 47);
    c.fillStyle = "#eee0b7";
    c.font = "bold 18px SimSun,serif";
    c.textAlign = "center";
    c.fillText("春 节 值 班", 0, -105);
    c.fillStyle = "#3a3e39";
    c.font = "bold 27px KaiTi,serif";
    c.fillText("周 宁", 0, -41);
    for (let i = 0; i < 8; i++) {
      c.fillStyle = i === 2 ? "#a5603f" : "#62614e";
      c.fillRect(
        -43,
        -10 + i * 14,
        i === 2 ? 74 : range(53, 91),
        i === 2 ? 8 : 3,
      );
    }
    c.restore();
    c.save();
    c.translate(251, 107);
    c.rotate(0.113);
    c.fillStyle = "#ceb598";
    c.fillRect(-83, -69, 166, 147);
    c.fillStyle = "#476461";
    c.fillRect(-76, -61, 152, 108);
    c.fillStyle = "#b67b59";
    c.beginPath();
    c.arc(17, -27, 19, 0, pi * 2);
    c.fill();
    c.fillStyle = "#263d3c";
    c.beginPath();
    c.moveTo(-76, 2);
    c.lineTo(-35, -28);
    c.lineTo(24, 9);
    c.lineTo(76, -21);
    c.lineTo(76, 48);
    c.lineTo(-76, 48);
    c.closePath();
    c.fill();
    c.fillStyle = "#6c503d";
    c.textAlign = "center";
    c.font = "bold 17px KaiTi";
    c.fillText("棉川 · 夏", 0, 66);
    c.restore();
    c.fillStyle = "#c2ba97";
    c.fillRect(169, 214, 196, 93);
    c.fillStyle = "#793825";
    c.font = "bold 21px serif";
    c.fillText("洗衣房 · 203", 183, 245);
    c.fillStyle = "#384444";
    c.font = "bold 17px serif";
    c.fillText("凭票至青禾取衣", 180, 278);
    for (const [x, y] of [
      [83, 39],
      [261, 54],
      [274, 219],
    ]) {
      c.fillStyle = "#792418";
      c.beginPath();
      c.arc(x, y, 6, 0, 2 * pi);
      c.fill();
    }
  });
  box(-2.17, 1.39, 1.408, 0.048, 0.676, 0.826, walnut, 2);
  plane(notice, -2.141, 1.396, 1.408, 0.783, 0.627, half);
}
function overlap() {
  const x = -1.438;
  const z = -2.14;
  for (const side of [-1, 1]) {
    const a = z + side * 0.016;
    tube(x - 0.172, 0.926, a - 0.026, x + 0.177, 0.926, a + 0.013, 0.007, wine);
    tube(
      x - 0.141,
      0.926,
      a - 0.024,
      x - 0.126,
      0.926,
      a - 0.021,
      0.008,
      bronze,
    );
  }
  turned(
    x + 0.188,
    0.914,
    z - 0.154,
    [
      [0, 0],
      [0.041, 0],
      [0.048, 0.079],
      [0.042, 0.084],
      [0.036, 0.027],
      [0, 0.019],
    ],
    bone,
    21,
  );
  ring(x + 0.188, 0.996, z - 0.154, 0.044, 0.003, bronze, 0, half, 16);
  // The same red umbrella hangs from a hook beside the old lease.
  box(-2.153, 1.792, 0.014, 0.071, 0.099, 0.583, walnut, 2);
  for (const j of [-1, 0, 1]) {
    tube(
      -2.14,
      1.784,
      0.017 + j * 0.216,
      -2.038,
      1.82,
      0.017 + j * 0.216,
      0.013,
      bronze,
    );
  }
  const umbrella = foldedRedUmbrella();
  umbrella.position.set(-2.073, 1.674, 0.092);
  umbrella.rotation.set(0, -half, pi, "YXZ");
  umbrella.material.color.setScalar(0.734);
  scene.add(umbrella);
}
function thePrint() {
  const poster = unlit(312, 431, (c, w, h) => {
    gradient(c, 0, 0, w, h, ["#d2bea2", "#c5af8f", "#e9cb99"], true);
    c.fillStyle = "#a7553f";
    c.beginPath();
    c.arc(198, 129, 53, 0, 2 * pi);
    c.fill();
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.moveTo(0, h);
      for (let j = 0; j <= w; j++) {
        c.lineTo(
          j,
          181 +
            i * 49 +
            Math.sin(j * 0.026 + i * 1.8) * 38 +
            Math.sin(j * 0.076) * 3,
        );
      }
      c.lineTo(w, h);
      c.closePath();
      c.fillStyle = ["#99896c", "#777860", "#465d54", "#283f3e"][i];
      c.fill();
    }
    c.fillStyle = "#bcaa8c";
    c.font = "bold 18px KaiTi,serif";
    c.fillText("雨  山", 217, 406);
    grain(c, w, h, 15533, 0.116);
  });
  poster.color.setScalar(0.731);
  box(2.173, 1.703, -0.021, 0.047, 0.941, 0.692, walnut, 2);
  box(2.146, 1.703, -0.021, 0.022, 0.894, 0.653, cream);
  plane(poster, 2.13, 1.703, -0.021, 0.622, 0.861, -half);
  for (let i = -2; i <= 2; i++) {
    soft(
      1.561 + 0.229 * i,
      0.941,
      -1.373,
      0.217,
      0.382,
      0.047,
      0x88664e,
      0.018,
    );
  }
  cord(
    0.004,
    cream,
    [
      [1.473, 0.808, 0.006],
      [1.642, 0.805, -0.067],
      [1.883, 0.804, -0.022],
      [2.13, 0.829, 0.102],
      [2.129, 1.057, 0.19],
    ],
    13,
  );
  box(2.163, 1.084, 0.186, 0.043, 0.142, 0.105, cream);
  box(2.118, 1.061, 0.189, 0.057, 0.078, 0.06, bone);
  pool(1.731, 1.29, -0.224, 0x7aaabd, 0.823, 2.359);
}
function bedside() {
  shadowAt(1.551, -1.108, 1.369, 0.634, 0, 0.731, 0.752);
  shadowAt(1.35, 0, 0.448, 0.231, 0, 0.792, 0.634);
  // The same slippers sit below the striped cover in the smaller room.
  for (const side of [-1, 1]) {
    const x = 0.729 + side * 0.038;
    const z = -0.241 + side * 0.092;
    const yaw = side * 0.127 - half;
    ellipse(x, 0.021, z, 0.13, 0.031, 0.288, 0x977954, yaw);
    ellipse(x - 0.062, 0.057, z, 0.122, 0.085, 0.167, 0x597471, yaw);
    ellipse(x - 0.028, 0.068, z, 0.103, 0.062, 0.113, 0x1b3331, yaw);
    const drawer = -0.124 + side * 0.596;
    soft(0.932, 0.237, drawer, 0.046, 0.332, 1.149, 0x865341, 0.014, 2);
    box(0.894, 0.316, drawer, 0.038, 0.028, 0.212, 0x82573a);
  }
  // The drawers sit on a recessed plinth at the foot of the bed.
  soft(1.565, 0.285, 1.142, 1.218, 0.391, 0.067, walnut, 0.019, 2);
  box(1.564, 0.081, 1.139, 1.189, 0.071, 0.031, 0x503426, 2);
  box(1.564, 0.301, 1.174, 1.073, 0.191, 0.029, 0x74482f, 2);
  box(1.564, 0.298, 1.19, 1.013, 0.141, 0.016, 0x975e41, 2);
  shadowAt(1.381, -0.118, 2.425, 3.881, 0, 0.017, 0.75);
}
function movingBoxes() {
  for (const y of [0.284, 0.789]) {
    textPlate(
      y > 0.4 ? 1.479 : 0.882,
      y,
      2.89,
      0.31,
      0.128,
      -half,
      y > 0.4 ? "衣 物" : "书 本",
      "#443730",
      "#bba688",
      0.067,
    );
  }
  // Receipts and a second folded placket connect both apartments to the shop.
  box(1.181, 0.538, 2.92, 0.431, 0.033, 0.339, 0x30526d, 5, 0.08);
  box(1.181, 0.565, 2.92, 0.434, 0.026, 0.336, 0x426488, 5, 0.081);
  for (const t of [-1, 1]) {
    box(1.131 + 0.043 * t, 0.582, 2.921, 0.017, 0.007, 0.328, cream, 5, 0.082);
  }
  box(1.722, 1.066, 2.884, 0.473, 0.044, 0.452, 0xccad7a, 1);
  for (const i of [-1, 1]) {
    const sx = 1.716 + i * 0.117;
    spindle(sx, 1.178, 2.861, 0.079, 0.179, i < 0 ? dusk : 0x8b351f, 16);
    spindle(sx, 1.274, 2.861, 0.086, 0.025, bronze, 16);
  }
  box(1.903, 1.543, 2.671, 0.489, 0.041, 1.409, walnut, 2);
  for (const t of [-1, 1]) {
    tube(
      2.167,
      1.31,
      2.664 + t * 0.557,
      1.759,
      1.529,
      2.664 + t * 0.557,
      0.019,
      metal,
    );
  }
  potted(1.906, 1.567, 2.267, 0.239, 9, 0x725a44);
  for (let i = 0; i < 5; i++) {
    box(
      1.897,
      1.61 + i * 0.059,
      2.991,
      0.294,
      0.056,
      0.431,
      pick([cream, wine, dusk, 0x825c37]),
      5,
      range(-0.096, 0.096),
    );
  }
  box(1.961, 2.32, 2.684, 0.324, 0.379, 1.544, 0x454f4b, 2);
  for (let i = 0; i < 14; i++) {
    box(1.781, 2.32, 2.041 + 0.099 * i, 0.051, 0.298, 0.044, walnut, 2);
  }
  pool(1.533, 1.674, 2.876, 0xe7b789, 1.015, 2.595);
  box(0, 0.008, 3.506, 1.169, 0.014, 0.734, 0x354949, 1);
  for (let j = -5; j <= 5; j++) {
    box(0.092 * j, 0.016, 3.51, 0.039, 0.005, 0.651, 0x263936);
  }
}
export function oldApartment() {
  deskShelf();
  pinned();
  overlap();
  thePrint();
  bedside();
  movingBoxes();
  return acrossTheAlley();
}
