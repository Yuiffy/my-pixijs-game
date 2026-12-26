import type { Texture } from "three";
import { F, half, pi, print, type StudioBuild } from "./studioBuild";
import { hei, plate, proof, song, stock } from "./studioSigns";

const { old, dark, brass, white, teal, red, steel } = stock;

export function fern(b: StudioBuild, x: number, y: number, z: number, size: number, glaze = 0xa05f41) {
  const top = y + 0.375 * size;
  b.cyl(x, y + size * 0.184, z, 0.23 * size, 0.368 * size, glaze, F.plaster, 0, pi, 0, true);
  b.cyl(x, top - 0.027 * size, z, 0.244 * size, 0.072 * size, glaze, F.glass);
  b.cyl(x, top + size * 0.009, z, 0.213 * size, 0.018 * size, 0x261d10);
  for (let j = 0; j < 14; j++) {
    const yaw = j * 2.399;
    const spread = (0.263 - j * 0.0132) * size;
    const r = (0.16 + (j % 3) * 0.037 + 0.016 * j) * size;
    const u = x + Math.sin(yaw) * spread;
    const v = z + Math.cos(yaw) * spread;
    const green = [0x297044, 0x507c42, 0x365534, 0x55873f][j % 4];
    b.rod([x, top, z], [u, top + r, v], 0.006 * size, 0x647431);
    b.ball(
      u,
      top + r,
      v,
      size * 0.175,
      size * 0.037,
      size * 0.416,
      green,
      F.cloth,
      yaw,
      -j * 0.094,
      Math.sin(j) * 0.423,
    );
  }
}

// Receipt machine and thermal printer at the right-hand end, leaving the lit
// two-foot bay nearest the aisle to the interactive self-service kiosk.
function counter(b: StudioBuild) {
  b.box(-2.975, 0.432, 3.182, 3.09, 0.863, 1.053, old, F.wood);
  b.box(-2.975, 0.891, 3.18, 3.153, 0.048, 1.117, brass, F.metal);
  b.box(-2.975, 0.937, 3.18, 3.21, 0.046, 1.16, 0x885130, F.wood);
  b.box(-2.975, 0.47, 2.64, 3.026, 0.68, 0.071, teal, F.wood);
  for (let i = 0; i < 22; i++) b.box(-4.396 + i * 0.135, 0.466, 2.607, 0.021, 0.66, 0.025, teal, F.wood);
  for (const y of [0.12, 0.782]) b.box(-2.975, y, 2.612, 3.04, 0.035, 0.036, brass, F.metal);
  for (let i = -2; i <= 2; i++) {
    const x = -2.975 + i * 0.601;
    b.box(x, 0.462, 3.707, 0.568, 0.727, 0.038, 0x573629, F.wood);
    b.box(x, 0.652, 3.752, 0.167, 0.028, 0.053, brass, F.metal);
  }
  plate(
    b,
    "光 記",
    "創 辦 於 一 九 八 四 年",
    -3.612,
    0.486,
    2.561,
    1.019,
    0.379,
    pi,
    "#203731",
    "#c8a370",
  );
  const x = -3.991;
  const z = 3.261;
  const shell = 0xced0be;
  b.box(x, 1.063, z, 0.569, 0.206, 0.496, 0x333333, F.metal);
  b.box(x, 1.084, z, 0.573, 0.161, 0.515, shell);
  b.box(x, 1.211, z, 0.558, 0.113, 0.433, shell, F.matte, 0, -0.211);
  b.box(x, 1.311, z + 0.13, 0.531, 0.154, 0.201, 0xd5d1bf);
  b.box(x + 0.091, 1.355, z + 0.027, 0.249, 0.069, 0.012, 0x151e1a, F.glass);
  for (let row = 0; row < 4; row++) {
    for (let j = 0; j < 8; j++) {
      b.box(
        x - 0.23 + 0.064 * j,
        1.235 + 0.012 * row,
        z - 0.185 + row * 0.056,
        0.053,
        0.039,
        0.043,
        j < 2 ? 0x336463 : j === 7 ? red : 0x443b39,
        F.matte,
        0,
        -0.211,
      );
    }
  }
  b.box(x - 0.156, 1.441, z + 0.142, 0.113, 0.13, 0.004, white, F.cloth, 0, 0.349);
  b.box(x, 1.047, z - 0.261, 0.465, 0.004, 0.012, 0x41453f);
  b.cyl(x, 1.102, z - 0.261, 0.018, 0.008, brass, F.metal, 0, half);
  // Service bell and ledger.
  b.cyl(-3.219, 0.978, 2.858, 0.082, 0.036, dark, F.metal);
  b.ball(-3.219, 0.998, 2.858, 0.134, 0.117, 0.134, brass, F.metal);
  b.cyl(-3.219, 1.06, 2.858, 0.013, 0.035, brass, F.metal);
  b.cyl(-3.219, 1.081, 2.858, 0.026, 0.01, brass, F.metal);
  for (let i = 0; i < 3; i++) {
    const y = 0.968 + i * 0.043;
    b.box(-3.363, y, 3.419, 0.401, 0.012, 0.289, i % 2 ? teal : red, F.cloth, -0.143 * i);
    b.box(-3.363, y + 0.021, 3.419, 0.395, 0.031, 0.276, white, F.cloth, -0.143 * i);
  }
  fern(b, -4.322, 0.96, 2.897, 0.441, 0xb45532);
}

function service(b: StudioBuild) {
  const board = print(784, 466, (c, w, h) => {
    c.fillStyle = "#f0dcac";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#194341";
    c.fillStyle = c.strokeStyle;
    c.strokeRect(10, 10, w - 20, h - 20);
    c.textAlign = "center";
    c.font = `bold 72px ${song}`;
    c.fillText("自 助 冲 印", w / 2, 105);
    c.fillRect(42, 135, w - 84, 4);
    for (const [i, [label, small]] of [
      ["柜台", "取号"],
      ["影棚", "入座"],
      ["暗房", "洗相"],
    ].entries()) {
      const x = 153 + 238 * i;
      c.fillStyle = "#8d3520";
      c.font = "bold 46px Georgia";
      c.fillText(`0${i + 1}`, x, 207);
      c.fillStyle = "#1d3830";
      c.font = `bold 60px ${hei}`;
      c.fillText(label, x, 297);
      c.fillText(small, x, 385);
      if (i < 2) c.fillRect(x + 118, 245, 2, 149);
    }
  });
  b.box(-4.009, 2.252, 5.789, 2.203, 1.349, 0.138, old, F.wood);
  b.box(-4.009, 2.252, 5.716, 2.145, 1.289, 0.016, brass, F.metal);
  b.panel(board, -4.009, 2.252, 5.7, 2.095, 1.248, pi, 0xfde7ae);
  b.box(-4.009, 3.047, 5.677, 2.224, 0.09, 0.232, old, F.metal);
  b.box(-4.009, 2.993, 5.593, 2.145, 0.023, 0.048, 0xffcf81, F.bulb);
  b.glow(-4.009, 2.942, 5.558, 3.1, 0.51, 0xffbf78, 0.341, true);
  const x = -1.997;
  b.cyl(x, 2.476, 5.774, 0.285, 0.171, old, F.wood, 0, half);
  b.rim(x, 2.476, 5.686, 0.547, 0.547, brass);
  const clock = (dawn: boolean) => print(256, 256, (c, w, h) => {
      c.fillStyle = "#f7e3bc";
      c.fillRect(0, 0, w, h);
      c.translate(w / 2, h / 2);
      c.fillStyle = "#372c23";
      c.textAlign = "center";
      c.font = "bold 24px Georgia";
      for (let i = 1; i <= 60; i++) {
        c.rotate(pi / 30);
        c.fillRect(-1, -119, 2, i % 5 ? 6 : 11);
        if (i % 5) continue;
        c.save();
        c.translate(0, -93);
        c.rotate((-i * pi) / 30);
        c.fillText(String(i / 5), 0, 8);
        c.restore();
      }
      c.save();
      c.rotate(dawn ? (7 * pi) / 30 : (-3 * pi) / 30);
      c.fillRect(-2, -103, 4, 106);
      c.restore();
      c.save();
      c.rotate(dawn ? ((6 + 7 / 60) * pi) / 6 : (-0.05 * pi) / 6);
      c.fillRect(-6, -63, 12, 78);
      c.restore();
      c.fillStyle = "#942421";
      c.fillRect(0, -1, 113, 3);
      c.globalCompositeOperation = "destination-in";
      c.beginPath();
      c.arc(0, 0, 128, 0, pi * 2);
      c.fill();
    });
  const midnight = b.panel(clock(false), x, 2.476, 5.683, 0.493, 0.493, pi);
  const morning = b.panel(clock(true), x, 2.476, 5.683, 0.493, 0.493, pi);
  midnight.material.alphaTest = 0.5;
  morning.material.alphaTest = 0.5;
  b.animate((_, stage) => {
    midnight.visible = stage < 8;
    morning.visible = !midnight.visible;
  });
}

function shelves(b: StudioBuild) {
  const height = 1.961;
  b.box(-5.284, height * 0.5, 2.989, 0.116, height, 4.626, dark, F.wood);
  for (let i = 0; i < 5; i++) b.box(-5.096, height * 0.5, 0.712 + 1.146 * i, 0.518, height, 0.044, old, F.wood);
  for (let i = 0; i < 6; i++) b.box(-5.096, 0.094 + i * 0.371, 3.005, 0.529, 0.036, 4.617, 0x643e28, F.wood);
  for (let i = 0; i < 4; i++) {
    const z = 1.286 + i * 1.146;
    b.box(-4.852, 0.463, z, 0.04, 0.676, 1.074, old, F.wood);
    b.box(-4.821, 0.614, z, 0.02, 0.063, 0.21, brass, F.metal);
    for (let j = 0; j < 6; j++) {
      const v = z - 0.401 + j * 0.157;
      const y = 0.854;
      const paper = [0xb7a17e, 0xa49476, 0x9b622f, 0x846f54][(i + 2 * j) % 4];
      b.box(-5.06, y + 0.146, v, 0.302, 0.291, 0.144, paper, F.cloth);
      b.box(-4.907, y + 0.192, v, 0.016, 0.11, 0.086, white);
      b.cyl(-4.903, y + 0.051, v, 0.024, 0.018, dark, F.matte, half, half);
      const film = [0xd69f35, 0x913e21, 0x2e6952, 0xd3b16d][Math.floor((j + i) / 2) % 4];
      const high = j % 3 === i ? 1 : 2;
      for (let k = 0; k < high; k++) {
        const u = 1.225 + k * 0.138 + 0.069;
        b.box(-5.016, u, v, 0.215, 0.137, 0.149, film, F.cloth);
        b.box(-4.905, u - 0.013, v, 0.012, 0.012, 0.144, 0xc6a775);
        b.box(-4.905, u + 0.027, v + 0.029, 0.012, 0.021, 0.051, 0xffe1b1);
      }
    }
    for (const offset of [-0.21, 0.186]) {
      const v = z + offset;
      b.box(-5.048, 1.709, v, 0.137, 0.226, 0.307, 0x272426, F.cloth);
      b.box(-5.048, 1.808, v, 0.152, 0.061, 0.31, steel, F.metal);
      b.cyl(-4.964, 1.698, v, 0.093, 0.092, 0x343332, F.metal, half, half);
      b.cyl(-4.91, 1.698, v, 0.074, 0.027, 0x19262d, F.glass, half, half);
      b.cyl(-5.048, 1.849, v + 0.087, 0.035, 0.031, steel, F.metal);
    }
  }
}

function settee(b: StudioBuild, prints: Texture) {
  const leather = 0x50766a;
  b.box(4.901, 0.236, 3.03, 0.872, 0.148, 2.501, old, F.wood);
  b.box(5.221, 0.656, 3.03, 0.146, 0.801, 2.5, old, F.wood, 0, 0, -0.176);
  for (const s of [-1, 1]) {
    const v = 3.03 + s * 1.21;
    for (const u of [4.572, 5.195]) b.box(u, 0.331, v, 0.107, 0.661, 0.089, old, F.wood);
    b.box(4.891, 0.693, v, 0.813, 0.072, 0.126, 0x975b2c, F.wood);
    fern(b, 4.889, 0, 3.03 + s * 1.581, 0.967, 0x345557);
  }
  for (const z of [2.274, 3.029, 3.784]) {
    b.box(4.813, 0.378, z, 0.715, 0.15, 0.736, leather, F.cloth);
    b.box(5.104, 0.722, z, 0.147, 0.609, 0.731, leather, F.cloth, 0, 0, -0.176);
    for (const side of [-1, 1]) b.ball(5.03, 0.744, z + side * 0.134, 0.031, 0.042, 0.042, 0x243836);
  }
  for (let i = 0; i < 3; i++) proof(b, prints, [3, 2, 1][i], 5.314, 1.996, 1.812 + i * 1.236, 1.065, -half);
}

export function lobby(b: StudioBuild, prints: Texture) {
  counter(b);
  service(b);
  shelves(b);
  settee(b, prints);
  for (const side of [-1, 1]) {
    for (const x of [1.021, 1.084]) b.box(side * x, 0.002, 3, 0.035, 0.004, 5.578, teal);
    for (let j = 0; j < 16; j++) b.box(side * 1.21, 0.003, 0.4 + 0.343 * j, 0.094, 0.005, 0.094, 0x376157, F.tile, 0.785);
  }
  b.finish("光记 · 自助前厅");
}
