import * as T from "three";
import { paint, plane } from "./art";
import { furnishing, type Furnishing } from "./reunionFurniture";
import { flare, palette, pool, sheet, type Palette } from "./pressureSetKit";

const iron = 0x465657;
const paintwork = 0x6d8c84;
const jamb = 0x81392b;

function numberPlate(p: Palette, label: string, x: number, y: number, z: number, w: number, h: number) {
  const map = paint(280, 160, (c, width, height) => {
    c.fillStyle = "#165563";
    c.fillRect(0, 0, width, height);
    c.lineWidth = 5;
    c.strokeStyle = "#ccc8ac";
    c.strokeRect(8, 8, 264, 144);
    c.fillStyle = "#e2e1c5";
    c.textAlign = "center";
    c.font = "bold 109px Arial, Microsoft YaHei";
    c.fillText(label, 140, 118, 201);
    for (const side of [25, 255]) {
      c.beginPath();
      c.arc(side, 80, 6, 0, 2 * Math.PI);
      c.fillStyle = "#a99a82";
      c.fill();
    }
  });
  sheet(p.root, map, x, y, z, w, h, 0).color.setHex(0xadbab0);
}

function neighbour(p: Palette, k: Furnishing) {
  const x = 0.66;
  k.cuboid(x, 1.12, -5.208, 1.17, 2.24, 0.127, 0x42261f);
  k.cuboid(x, 1.105, -5.137, 0.999, 2.135, 0.042, 0x742b1d);
  for (const side of [-1, 1]) {
    k.cuboid(x + side * 0.55, 1.12, -5.149, 0.086, 2.24, 0.106, jamb, 0.007);
    k.cuboid(x + side * 0.534, 1.119, -5.09, 0.016, 2.237, 0.015, 0xb97750);
    k.cuboid(x + side * 0.447, 1.117, -5.102, 0.061, 2.039, 0.039, 0x9d4732);
  }
  for (const y of [0.097, 0.814, 1.986, 2.117, 2.215]) {
    k.cuboid(x, y, -5.103, y > 2.2 ? 1.202 : 0.899, 0.058, 0.064, jamb, 0.005);
    k.cuboid(x, y - 0.011, -5.069, 0.897, 0.009, 0.006, 0xc2794f);
  }
  k.cuboid(x, 0.45, -5.103, 0.71, 0.524, 0.049, 0x8e3b29, 0.017);
  k.cuboid(x, 0.45, -5.076, 0.637, 0.433, 0.012, 0x652b21, 0.005);
  k.cuboid(x, 1.399, -5.107, 0.779, 1.06, 0.035, 0x292923);
  for (let i = -4; i <= 4; i++) {
    k.cuboid(x + i * 0.086, 1.399, -5.077, 0.022, 1.053, 0.023, 0xa44f32);
    for (const j of [1.009, 1.795]) {
      k.circlet(x + i * 0.086, j, -5.061, 0.039, 0.006, 0xae673b, 0, 0, 14);
    }
  }
  for (const y of [1.066, 1.735]) k.cuboid(x, y, -5.072, 0.802, 0.023, 0.024, 0xc47c4f);
  k.cuboid(x - 0.449, 1.058, -5.069, 0.062, 0.226, 0.032, 0xad9264, 0.004);
  k.cuboid(x - 0.447, 1.089, -5.031, 0.031, 0.039, 0.052, 0x886c44);
  k.cuboid(x - 0.391, 1.089, -5.006, 0.154, 0.025, 0.032, 0xd1b06c, 0.009);
  k.shape(x - 0.449, 1.011, -5.05, 0.025, 0.03, 0.011, 0x3c352a);
  k.cuboid(x, 0.006, -4.852, 0.874, 0.011, 0.392, 0x82372c);
  numberPlate(p, "302", x, 2.046, -5.06, 0.197, 0.106);
  const paper = paint(288, 288, (c, w, h) => {
    c.translate(w * 0.5, h * 0.5);
    c.rotate(-0.046);
    c.beginPath();
    c.moveTo(-139, 0);
    c.lineTo(0, -139);
    c.lineTo(139, 0);
    c.lineTo(0, 139);
    c.closePath();
    c.fillStyle = "#9b2b1b";
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = "#ca8b50";
    c.stroke();
    c.fillStyle = "#ebb65e";
    c.textAlign = "center";
    c.font = "bold 143px KaiTi, SimSun";
    c.fillText("福", 0, 48);
  });
  sheet(p.root, paper, x, 1.406, -5.051, 0.418, 0.418, 0).color.setHex(0xb1ae85);
}

function stairs(p: Palette, k: Furnishing, rain: T.Texture | null) {
  // The landing runs on beyond the door. The flight and its reflection in
  // the rain glass sit well behind the player's stopping point.
  k.cuboid(-1.55, 1.04, -7.803, 2.45, 5.32, 0.108, 0x83958c);
  k.cuboid(-0.336, 0.829, -6.459, 0.077, 5.321, 2.634, 0xaebfb3);
  k.cuboid(-0.387, -0.341, -6.46, 0.041, 2.682, 2.625, paintwork);
  k.cuboid(-1.534, 2.558, -5.251, 2.401, 0.296, 0.387, 0x82958d);
  const glass = new T.MeshBasicMaterial({ map: rain, color: 0xb2daf2 });
  plane(glass, -1.546, 1.331, -7.719, 1.867, 2.39, 0, 0, 0, p.root);
  for (const x of [-2.48, -2.014, -1.546, -1.079, -0.612]) k.cuboid(x, 1.335, -7.654, 0.052, 2.484, 0.102, iron);
  for (const y of [0.135, 0.678, 1.89, 2.514]) k.cuboid(-1.548, y, -7.647, 1.926, 0.059, 0.102, iron);
  k.cuboid(-1.546, 0.076, -7.606, 2.015, 0.079, 0.285, 0xb6b6a0);
  for (let i = 0; i < 9; i++) {
    const z = -5.37 - 0.26 * i;
    for (const side of [-1, 1]) {
      const y = side * 0.156 * (i + 1);
      const x = -1.55 - side * 0.566;
      k.cuboid(x, y - 0.128, z, 1.112, 0.254, 0.283, 0xa1a28d);
      k.cuboid(x, y, z + 0.112, 1.102, 0.009, 0.034, iron);
      k.cuboid(-1.55 - side * 0.053, y + 0.412, z, 0.024, 0.953, 0.024, iron);
    }
  }
  for (const side of [-1, 1]) {
    const x = -1.55 - 0.053 * side;
    k.cuboid(x, 0.883 + side * 0.782, -6.414, 0.072, 0.063, 2.739, 0x75412c, 0.011, 0, side * 0.541);
    k.cuboid(x, 0.425, -5.256, 0.038, 0.891, 0.049, iron);
    k.cuboid(-1.55 - side * 0.566, side * 1.404 - 0.103, -7.616, 1.113, 0.205, 0.334, 0xa1a28d);
    k.cuboid(x, 0.446 + side * 1.468, -7.576, 0.049, 0.954, 0.049, iron);
  }
  flare(p.root, -1.503, 1.478, -7.512, 2.62, 2.591, 0x729fbb, 0.215);
}

export function landing(root: T.Group, rain: T.Texture | null) {
  const hall = new T.Group();
  root.add(hall);
  const p = palette(hall);
  p.key.set(-0.093, 2.487, -4.572);
  p.fill.setRGB(0.385, 0.526, 0.623);
  p.tint.setRGB(0.675, 0.974, 1.061);
  const k = furnishing(1.24);
  k.cuboid(1.191, 1.39, -5.32, 3.125, 3.1, 0.12, 0xb2bdb2);
  k.cuboid(1.191, 0.52, -5.242, 3.125, 1.06, 0.041, paintwork);
  k.cuboid(1.191, 1.039, -5.213, 3.125, 0.028, 0.018, 0x365e57);
  k.cuboid(1.191, 0.067, -5.204, 3.125, 0.113, 0.037, iron);
  k.cuboid(0, -0.057, -4.31, 5.6, 0.113, 2.07, 0x7a8880);
  k.cuboid(0, 2.65, -5.572, 5.6, 0.063, 4.582, 0x949995);
  k.cuboid(-0.093, 2.589, -4.572, 0.684, 0.051, 0.174, iron, 0.015);
  k.cuboid(-0.093, 2.552, -4.572, 0.639, 0.038, 0.133, 0xe8f7de, 0.014);
  flare(hall, -0.093, 2.533, -4.572, 1.24, 0.234, 0xc5f4ef, 0.478);
  for (const side of [-1, 1]) {
    k.cuboid(side * 2.7, 0.511, -5.56, 0.13, 4.838, 4.622, 0x49645e);
  }
  for (const x of [-0.302, 1.584]) {
    k.disk(x, 1.319, -5.148, 0.046, 2.642, 0xb3917e, 12);
    for (const y of [0.199, 0.977, 1.867, 2.236]) {
      k.disk(x, y, -5.148, 0.059, 0.061, 0x5a6254, 12);
      k.cuboid(x, y, -5.207, 0.084, 0.037, 0.128, iron);
    }
  }
  numberPlate(p, "3楼", -0.094, 1.746, -5.241, 0.263, 0.159);
  k.cuboid(-0.075, 1.268, -5.201, 0.094, 0.142, 0.096, 0xb2a790, 0.008);
  k.cuboid(-0.077, 1.275, -5.148, 0.051, 0.066, 0.022, 0xddd6ba, 0.007);
  k.cuboid(-0.075, 0.601, -5.199, 0.021, 1.223, 0.028, 0xc2b690);
  neighbour(p, k);
  stairs(p, k, rain);
  p.mount(k);
  flare(hall, -0.135, 2.366, -5.038, 2.643, 1.421, 0x98e6f2, 0.154);
  const light = pool(hall, 0, 0.003, -4.431, 3.53, 1.98, 0.181);
  light.color.setHex(0x8fd2d5);
  light.blending = T.AdditiveBlending;
  return hall;
}
