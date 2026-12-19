import * as T from "three";
import { bright, glow, half, label, paint, pi, piece, plane, scene, shadow } from "./art";
import { LaneBatch } from "./laneBatch";
import { curb, laundryPlan } from "./lanePlan";

const steel = 0xbbc6c1;
const black = 0x18252a;
const copper = 0x93613e;

function loadOfWashing(seed: number) {
  return paint(256, 256, (c, w, h) => {
    c.translate(w * 0.5, h * 0.5);
    c.beginPath();
    c.arc(0, 0, 126, 0, pi * 2);
    c.clip();
    c.fillStyle = "#091216";
    c.fillRect(-130, -130, 260, 260);
    const palette = ["#774337", "#204149", "#d0b790", "#4a6372", "#bbb8b0", "#944137"];
    for (let i = 0; i < 16; i++) {
      c.save();
      c.translate(Math.sin(i * (2 + seed)) * 63, 69 + Math.cos(i * 3.77) * 32);
      c.rotate(i * 1.211);
      c.fillStyle = palette[(i + seed) % palette.length];
      c.beginPath();
      c.ellipse(0, 0, 33 + (i % 4) * 8, 24, 0, 0, pi * 2);
      c.fill();
      c.lineWidth = 3;
      c.strokeStyle = "#0006114d";
      for (let j = 0; j < 3; j++) {
        c.beginPath();
        c.moveTo(-23, -8 + j * 5);
        c.quadraticCurveTo(2, 4 + j * 7, 36, j * 9 - 8);
        c.stroke();
      }
      c.restore();
    }
    const rim = c.createRadialGradient(0, 0, 31, 0, 0, 126);
    rim.addColorStop(0, "#101b2010");
    rim.addColorStop(0.79, "#0713195f");
    rim.addColorStop(1, "#010e12d0");
    c.fillStyle = rim;
    c.fillRect(-130, -130, 260, 260);
  });
}
function curvedGlass() {
  return paint(256, 256, (c, w, h) => {
    c.translate(w * 0.5, h * 0.5);
    c.beginPath();
    c.arc(0, 0, 123, 0, pi * 2);
    c.clip();
    const g = c.createRadialGradient(-29, -38, 22, 0, 0, 128);
    g.addColorStop(0, "#a4d7e32a");
    g.addColorStop(0.6, "#298cac0c");
    g.addColorStop(1, "#86ada278");
    c.fillStyle = g;
    c.fillRect(-127, -127, 254, 254);
    c.lineWidth = 9;
    c.lineCap = "round";
    c.strokeStyle = "#b9f4fb87";
    c.beginPath();
    c.arc(0, 0, 102, pi * 1.146, pi * 1.52);
    c.stroke();
    c.lineWidth = 4;
    c.strokeStyle = "#f8e7be96";
    c.beginPath();
    c.arc(0, 0, 112, pi * 0.109, pi * 0.43);
    c.stroke();
    c.save();
    c.rotate(0.25);
    c.fillStyle = "#c9f1ff18";
    for (const x of [-72, 19, 62]) c.fillRect(x, -148, 12, 307);
    c.restore();
    for (let i = 0; i < 85; i++) {
      c.fillStyle = "#c2e2ee58";
      c.beginPath();
      c.arc(
        Math.cos(i * 1.221) * (34 + i),
        Math.sin(i * 1.221) * (34 + i),
        0.72 + (i % 3) * 0.35,
        0,
        pi * 2,
      );
      c.fill();
    }
  });
}

export function dryers(b: LaneBatch) {
  const { dryer } = laundryPlan;
  const cover = new T.MeshBasicMaterial({ map: curvedGlass(), transparent: true, depthWrite: false });
  let moving: T.Mesh;
  const lights = bright(0x79ece0).clone();
  const glowSpot = glow(23.26, curb + 1.045, dryer.z, 0xa4fff5, 0.43, 0.347, 0.18);
  const readouts = ["投一枚硬币", "暖风烘干中", "后巷已开启"].map((phrase, i) => label(
      23.354,
      curb + 1.762,
      dryer.z,
      0.754,
      0.214,
      -half,
      phrase,
      "",
      "#1a2929",
      ["#c3fff9", "#ffd89b", "#97ffd1"][i],
    ),);
  for (let j = 0; j < 3; j++) {
    const z = dryer.z - (2 - j) * 1.424;
    const on = j === 2;
    b.box(23.488, 1.092, z, 0.082, 2.184, 1.396, 0x9dacae, 1);
    b.box(23.438, 1.129, z, 0.029, 2.043, 1.357, on ? 0xe2e1c5 : 0xbcc7c1, 1);
    b.box(23.396, 1.766, z, 0.079, 0.334, 1.322, black, 1);
    b.box(23.354, 1.617, z, 0.022, 0.023, 1.301, on ? 0xffc679 : 0x809495, 1);
    b.box(23.374, 1.762, z - 0.525, 0.093, 0.169, 0.177, steel, 1);
    b.box(23.319, 1.76, z - 0.526, 0.029, 0.077, 0.127, black);
    b.box(23.299, 1.777, z - 0.526, 0.014, 0.017, 0.109, on ? 0x5af1cf : 0x848d85, on ? 2 : 0);
    b.cyl(23.32, 1.77, z + 0.532, 0.076, 0.083, steel, 1, -half, half);
    b.box(23.272, 1.777, z + 0.533, 0.027, 0.097, 0.019, black, 0, 0, 0.36);
    b.box(23.433, 0.185, z, 0.062, 0.228, 1.282, 0x606e70, 1);
    for (let n = 0; n < 18; n++) {
      b.box(23.396, 0.179, z + (n - 8.5) * 0.064, 0.016, 0.148, 0.033, black, 0, 0, 0.137);
    }
    b.box(23.418, 2.03, z, 0.041, 0.04, 1.326, 0x58676b);
    b.box(23.415, 0.068, z, 0.065, 0.048, 1.328, black, 1);
    b.cyl(23.439, 0.954, z, 0.561, 0.051, 0x263032, 1, -half, half);
    b.cyl(23.425, 0.953, z, 0.526, 0.029, 0x647175, 1, -half, half);
    b.cyl(23.444, 0.951, z, 0.463, 0.041, black, 1, -half, half);
    b.ring(23.434, 0.954, z, 1.023, 1.023, steel, -half, 0, 0.86);
    b.ring(23.414, 0.954, z, 0.859, 0.859, 0x869ca3, -half, 0, 0.46);
    b.box(23.318, 0.951, z + 0.499, 0.083, 0.306, 0.069, steel, 1);
    b.box(23.268, 0.951, z + 0.502, 0.027, 0.224, 0.064, black, 1);
    b.box(23.348, 0.952, z - 0.515, 0.066, 0.236, 0.077, steel, 1);
    b.box(23.389, 0.842, z - 0.616, 0.064, 0.411, 0.045, 0xb6814c, 1);
    for (const offset of [-0.412, 0.412]) {
      b.box(23.386, 1.743, z + offset, 0.048, 0.201, 0.015, steel, 1);
    }
    const cloth = new T.MeshBasicMaterial({ map: loadOfWashing(j), alphaTest: 0.5 });
    const drum = plane(cloth, 23.407, curb + 0.954, z, 0.803, 0.803, -half);
    plane(cover, 23.393, curb + 0.954, z, 0.814, 0.814, -half);
    if (on) {
      moving = drum;
      piece(scene, lights, 23.337, curb + 1.936, z, 0.036, 0.026, 1.156);
      b.ring(23.404, 0.954, z, 0.938, 0.938, 0xb5844c, -half, 0, 0.41);
    } else {
      label(
        23.352,
        curb + 1.771,
        z,
        0.736,
        0.207,
        -half,
        j ? "02　检修中" : "01　暂停服务",
        "",
        "#1b2424",
        "#e7b380",
      );
    }
  }
  return (clock: number, dt: number, active: boolean, spin: number) => {
    if (spin > 0) moving.rotation.z += dt * 6.48 * Math.min(1, spin * 1.8);
    glowSpot.material.opacity = spin > 0 ? 0.53 + 0.2 * Math.sin(clock * 5.2) : 0.112;
    glowSpot.material.color.setHex(spin > 0 ? 0xffb074 : 0x88e7cf);
    lights.color.setHex(active ? 0xffc17c : 0xa9edda);
    readouts.forEach((display, i) => {
      display.visible = (!active ? 0 : spin > 0 ? 1 : 2) === i;
    });
  };
}

export function catBeds(b: LaneBatch) {
  const { carton, linen } = laundryPlan;
  const { x, z } = carton;
  const brown = 0xb78a5c;
  b.box(x, 0.087, z, 0.683, 0.174, 0.781, brown);
  b.box(x, 0.152, z, 0.673, 0.051, 0.736, 0x656854);
  b.box(x + 0.32, 0.193, z, 0.044, 0.32, 0.786, brown);
  for (const s of [-1, 1]) {
    b.box(x, 0.204, z + s * 0.384, 0.672, 0.317, 0.018, brown);
    b.box(x, 0.339, z + s * 0.417, 0.592, 0.012, 0.081, 0xe0b17d, 0, 0, s * 0.4);
    b.box(x - 0.326, 0.094, z + s * 0.209, 0.054, 0.173, 0.037, 0xd3ad71);
    b.box(x + 0.038, 0.174, z + s * 0.291, 0.473, 0.059, 0.098, 0x7f6153);
  }
  b.box(x - 0.357, 0.143, z, 0.113, 0.016, 0.729, brown, 0, 0, 0, 0.44);
  b.box(x - 0.369, 0.112, z, 0.152, 0.012, 0.168, 0xd6ae76, 0, 0, 0, 0.44);
  shadow(x, z, 1.023, 1.44);
  for (let i = 0; i < 4; i++) b.box(x + 0.032, 0.165, z + (i - 1.5) * 0.167, 0.519, 0.024, 0.018, 0xad8f72);
  for (let i = 0; i < 12; i++) b.box(x - 0.338, 0.08, z - 0.247 + i * 0.013, 0.009, 0.079, i % 3 === 1 ? 0.004 : 0.008, 0x523927);
  b.box(24.601, 0.426, z, 2.575, 0.842, 1.758, 0x775c43);
  b.box(24.601, 0.851, z, 2.579, 0.073, 1.756, 0xb38f71);
  b.box(23.307, 0.503, z, 0.053, 0.548, 1.52, 0x4b392b);
  b.box(23.261, 0.481, z, 0.069, 0.488, 1.437, 0x735337);
  for (const side of [-1, 1]) {
    b.box(23.216, 0.692, z + side * 0.541, 0.053, 0.049, 0.237, 0xc5a572, 1);
    b.box(23.246, 0.486, z + side * 0.351, 0.111, 0.238, 0.608, 0x795f44);
  }
  for (let j = 0; j < 3; j++) {
    const h = 0.914 + j * 0.049;
    b.box(linen.x, h, z, 0.735, 0.049, 0.805, [0x83a59a, 0xb17b55, 0xffdfa5][j]);
    b.cyl(linen.x - 0.358, h, z, 0.024, 0.796, [0x83a59a, 0xb17b55, 0xffdfa5][j], 0, 0, half);
    for (const side of [-1, 1]) {
      b.box(linen.x - 0.379, h, z + side * 0.312, 0.019, 0.049, 0.024, 0xf6e9c6);
      b.box(linen.x - 0.38, h, z + side * 0.261, 0.019, 0.05, 0.012, 0xf8e4c8);
    }
  }
  for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) {
      const u = 24.52 + i * 0.548;
      const h = 0.936 + j * 0.085;
      b.box(
        u,
        h,
        z + 0.102,
        0.477,
        0.089,
        0.803,
        [0xbab498, 0x749d93, 0x908778, 0xc59a76][(j + i) % 4],
      );
      b.box(u, h, z + 0.509, 0.31, 0.031, 0.017, bibColor);
    }
  const note = paint(420, 243, (c, w, h) => {
    c.fillStyle = "#ddceb2";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#d4b07f";
    c.fillRect(122, 0, 160, 23);
    c.lineWidth = 2;
    c.strokeStyle = "#966e4e52";
    for (let i = 1; i < 6; i++) {
      c.beginPath();
      c.moveTo(16, i * 39);
      c.lineTo(w - 16, i * 39);
      c.stroke();
    }
    c.fillStyle = "#482e1e";
    c.font = "bold 34px KaiTi";
    c.fillText("这条毯子留给小满。", 23, 77);
    c.fillText("夜里冷，别收走啦。", 23, 137);
    c.font = "bold 26px KaiTi";
    c.fillText("— 谢谢！", 237, 199);
    c.fillStyle = "#9b6642";
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.ellipse(65 + i * 14, 185 - 12 * Math.sin((i * pi) / 3), 6, 8, 0, 0, pi * 2);
      c.fill();
    }
    c.beginPath();
    c.ellipse(85, 200, 17, 12, 0, 0, pi * 2);
    c.fill();
  });
  b.box(24.18, 1.484, z + 0.654, 0.675, 0.385, 0.034, 0x695a45, 1, -half, -0.072, -0.04);
  const sign = plane(
    new T.MeshBasicMaterial({ map: note }),
    24.148,
    curb + 1.484,
    z + 0.654,
    0.654,
    0.365,
    -half,
    0,
    -0.072,
  );
  sign.rotation.z = -0.04;
  b.rod(24.191, 0.871, z + 0.646, 24.191, 1.482, z + 0.646, 0.013, copper);
}
const bibColor = 0xe3cdc0;
