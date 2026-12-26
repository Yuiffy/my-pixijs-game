import { F, StudioBuild, type XYZ, pi, half, print } from "./studioBuild";
import { brass, dark, green, walnut } from "./coffeeTable";
import { mug } from "./coffeeRoomCounter";

const steel = 0x8a918c;
const ivory = 0xe5dbc0;

function bottle(b: StudioBuild, x: number, y: number, z: number, h: number, tint: number, ink: number) {
  const w = h * 0.164;
  b.cyl(x, y + h * 0.31, z, w, h * 0.62, tint, F.glass);
  b.cyl(x, y + h * 0.694, z, w, h * 0.183, tint, F.glass, 0, 0, 0, true);
  b.cyl(x, y + h * 0.865, z, w * 0.465, h * 0.192, tint, F.glass);
  b.cyl(x, y + h * 0.966, z, w * 0.511, h * 0.073, brass, F.metal);
  b.cyl(x, y + h * 0.334, z, w * 1.02, h * 0.324, ivory, F.cloth);
  b.cyl(x, y + h * 0.334, z, w * 1.027, h * 0.103, ink, F.cloth);
}

function cupRack(b: StudioBuild, x: number, y: number, n: number) {
  for (let j = 0; j < n; j++) {
    const left = x + j * 0.172;
    for (let k = 0; k < 2 + (j % 3); k++) {
      mug(b, left, y + 0.071 * k, 7.621, j % 2 ? -1 : 1, j % 3 ? ivory : 0x8fb3a4);
    }
  }
}

function teaTins(b: StudioBuild, x: number, y: number, n: number, palette: number[]) {
  for (let j = 0; j < n; j++) {
    const v = x + 0.198 * j;
    const h = 0.218 + 0.054 * Math.floor(j / 4);
    const z = 7.681 + 0.035 * Math.sin(j * 31);
    const color = palette[Math.floor(j / 3) % palette.length];
    b.cyl(v, y + h * 0.5, z, 0.081, h, color, F.glass);
    b.cyl(v, y + h - 0.007, z, 0.085, 0.024, brass, F.metal);
    b.cyl(v, y + 0.011, z, 0.082, 0.009, brass, F.metal);
    b.box(v, y + h * 0.49, z - 0.08, 0.094, 0.083, 0.005, ivory, F.cloth);
    b.box(v, y + h * 0.49, z - 0.084, 0.052, 0.012, 0.005, dark, F.cloth);
  }
}

function plates(b: StudioBuild, x: number, y: number, z: number, n: number, r: number) {
  for (let j = 0; j < n; j++) {
    const off = Math.sin(j * 1.748) * 0.006;
    b.cyl(x + off, y + 0.013 + j * 0.022, z, r, 0.026, ivory, F.glass, 0, pi, 0, true);
    b.cyl(x + off, y + 0.023 + j * 0.022, z, r * 1.01, 0.004, green, F.glass);
  }
}

function plant(b: StudioBuild, x: number, y: number, z: number, k = 1) {
  b.cyl(x, y + 0.096 * k, z, 0.124 * k, 0.192 * k, 0xac603e, F.matte, 0, pi, 0, true);
  b.cyl(x, y + 0.181 * k, z, 0.132 * k, 0.029 * k, 0xbe744e, F.matte);
  b.cyl(x, y + 0.2 * k, z, 0.109 * k, 0.007 * k, dark);
  for (let i = 0; i < 18; i++) {
    const a = i * 2.389;
    const h = k * (0.219 + 0.016 * (i % 13));
    const r = k * (0.094 + 0.0076 * (i % 9));
    const tip: XYZ = [x + r * Math.sin(a), y + h, z + r * Math.cos(a)];
    b.rod([x, y + 0.185 * k, z], tip, 0.003, 0x68823d, F.matte);
    b.ball(
      ...tip,
      k * 0.071,
      k * 0.016,
      k * (0.164 + 0.012 * (i % 7)),
      [0x5f8938, 0x3c6435, 0x6e9b42][i % 3],
      F.matte,
      a,
      0.457 - h * 1.48,
      0.29 * Math.sin(a),
    );
  }
}

function backRack(b: StudioBuild, mid: number, span: number) {
  b.box(mid, 2.038, 7.908, span + 0.131, 1.705, 0.078, 0x4a2e20, F.wood);
  b.box(mid, 2.042, 7.858, span - 0.058, 1.528, 0.035, 0x253b34, F.tile);
  for (const side of [-1, 1]) {
    b.box(mid + side * span * 0.5, 2.034, 7.719, 0.07, 1.689, 0.423, walnut, F.wood);
  }
  for (let j = 0; j < 4; j++) {
    const y = 1.283 + j * 0.51;
    b.box(mid, y, 7.693, span + 0.071, 0.055, 0.438, walnut, F.wood);
    b.box(mid, y, 7.471, span + 0.087, 0.014, 0.008, brass, F.metal);
    if (j > 0) b.box(mid, y - 0.036, 7.65, span - 0.124, 0.012, 0.024, 0xffc477, F.bulb);
  }
  for (const x of [mid - span * 0.183, mid + span * 0.197]) b.box(x, 2.026, 7.677, 0.034, 1.499, 0.344, walnut, F.wood);
}

// Chipped white basin, brass gooseneck tap and a checked cloth to one side.
function sink(b: StudioBuild) {
  const left = 4.56;
  b.box(left, 0.999, 7.675, 0.792, 0.009, 0.462, steel, F.metal);
  b.box(left, 1.006, 7.675, 0.721, 0.008, 0.398, 0x203338, F.metal);
  let prev: XYZ = [left, 0.986, 7.887];
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12) * pi;
    const p: XYZ = [left, 1.217 + Math.sin(a) * 0.104, 7.764 + 0.123 * Math.cos(a)];
    b.rod(prev, p, 0.017, brass);
    prev = p;
  }
  b.cyl(left, 1.184, 7.641, 0.026, 0.083, steel, F.metal);
  for (const s of [-1, 1]) {
    b.cyl(left + s * 0.115, 1.031, 7.869, 0.028, 0.06, brass, F.metal);
    b.box(left + s * 0.115, 1.069, 7.869, 0.093, 0.017, 0.023, ivory, F.glass);
  }
  b.box(5.333, 1.023, 7.629, 0.483, 0.049, 0.358, 0xd7c8af, F.cloth);
  for (let i = 0; i < 10; i++) {
    b.box(5.13 + 0.044 * i, 1.048, 7.629, 0.011, 0.004, 0.349, green, F.cloth);
    b.box(5.332, 1.049, 7.49 + 0.032 * i, 0.473, 0.005, 0.008, 0x6e907e, F.cloth);
  }
}

function lemons(b: StudioBuild, x: number, y: number, z: number) {
  b.cyl(x, y + 0.069, z, 0.262, 0.141, 0xb27c40, F.brick, 0, pi, 0, true);
  b.rim(x, y + 0.14, z, 0.533, 0.533, 0x8a5528, F.wood, 0, half);
  for (let j = 0; j < 15; j++) {
    const a = 2.4 * j;
    const r = 0.195 - j * 0.011;
    b.ball(
      x + r * Math.sin(a),
      y + 0.151 + 0.008 * j,
      z + r * Math.cos(a),
      0.111,
      0.103,
      0.148,
      j % 5 ? 0xffbf33 : 0x99ad42,
      F.glass,
      a,
      0.246,
      a,
    );
    if (j % 4 === 0) b.ball(
        x + r * Math.sin(a),
        y + 0.196 + 0.008 * j,
        z + r * Math.cos(a),
        0.059,
        0.016,
        0.142,
        0x57823a,
        F.matte,
        a + 0.6,
        0.46,
      );
  }
}

function freezer(b: StudioBuild) {
  const x = 6.057;
  b.box(x, 1.429, 7.522, 1.544, 2.768, 0.788, 0xd9d5be, F.glass);
  b.box(x, 2.612, 7.116, 1.497, 0.326, 0.049, 0x25432f, F.glass);
  const tile = print(684, 158, (c, w, h) => {
    c.fillStyle = "#184037";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#b49758";
    c.strokeRect(6, 7, w - 12, h - 14);
    c.fillStyle = "#eddda5";
    c.font = "bold 88px KaiTi";
    c.textAlign = "center";
    c.fillText("鮮 奶 冷 藏", w / 2, 111);
  });
  b.panel(tile, x, 2.612, 7.089, 1.436, 0.3, pi);
  b.box(x, 1.781, 7.102, 1.393, 1.208, 0.052, 0x364c44, F.metal);
  for (let row = 0; row < 3; row++) {
    const y = 1.212 + row * 0.382;
    b.box(x, y, 7.027, 1.392, 0.022, 0.229, steel, F.metal);
    b.box(x, y + 0.353, 7.058, 1.341, 0.014, 0.045, 0xfff5c4, F.bulb);
    for (let j = -4; j <= 4; j++) bottle(
        b,
        x + j * 0.146,
        y + 0.013,
        6.996,
        0.298,
        row === 2 ? 0xfaf4d4 : row === 1 ? 0x873b24 : 0x4d6337,
        row === 1 ? 0x21534a : 0xaf3522,
      );
  }
  for (const dx of [-0.72, 0, 0.72]) b.box(x + dx, 1.785, 6.935, 0.035, 1.209, 0.049, 0x35473c, F.metal);
  for (const d of [-1, 1]) b.box(x + 0.065 * d, 1.77, 6.902, 0.029, 0.341, 0.054, brass, F.metal);
}

function oldRadio(b: StudioBuild) {
  const x = -5.198;
  const y = 1.055;
  const z = 6.116;
  b.box(x, y + 0.194, z, 0.651, 0.381, 0.263, 0x814924, F.wood);
  b.box(x, y + 0.194, z - 0.141, 0.617, 0.348, 0.029, brass, F.metal);
  b.box(x, y + 0.194, z - 0.163, 0.6, 0.331, 0.022, 0x503f27, F.brick);
  for (let i = -14; i <= 14; i++) b.box(x + i * 0.019, y + 0.257, z - 0.179, 0.008, 0.177, 0.012, 0x9d7646, F.wood);
  b.box(x, y + 0.09, z - 0.183, 0.348, 0.057, 0.018, 0xe2c278, F.bulb);
  for (let i = -13; i <= 13; i++) b.box(x + i * 0.012, y + 0.083, z - 0.195, 0.003, i % 4 ? 0.019 : 0.037, 0.004, 0x513519);
  b.box(x + 0.062, y + 0.09, z - 0.197, 0.007, 0.056, 0.006, 0xc7321a);
  for (const dir of [-1, 1]) {
    b.cyl(x + dir * 0.237, y + 0.095, z - 0.206, 0.044, 0.066, dark, F.metal, 0, half);
    b.cyl(x + dir * 0.237, y + 0.095, z - 0.241, 0.019, 0.011, brass, F.metal, 0, half);
  }
  b.rod([x - 0.222, y + 0.34, z + 0.055], [x - 0.558, y + 0.878, z + 0.036], 0.005, steel);
}

export function shelves(b: StudioBuild) {
  backRack(b, -4.045, 4.991);
  teaTins(b, -6.271, 1.312, 7, [0xb34a31, 0xbb9161]);
  teaTins(b, -4.761, 1.312, 8, [green, 0xac5228, 0xc2b487]);
  cupRack(b, -2.907, 1.311, 8);
  plant(b, -6.18, 1.82, 7.648, 0.89);
  teaTins(b, -5.85, 1.822, 5, [0xa47d57, 0x5d6a4e]);
  for (let j = 0; j < 11; j++) bottle(b, -4.8 + 0.142 * j, 1.823, 7.662, 0.267 + 0.067 * (j % 2), j % 2 ? 0x82451e : 0x434e2b, green);
  teaTins(b, -2.908, 1.824, 6, [green, 0x9f3f21]);
  plates(b, -2.337, 2.33, 7.641, 9, 0.142);
  plates(b, -2.022, 2.33, 7.641, 11, 0.128);
  plant(b, -2.741, 2.333, 7.652, 1.061);
  cupRack(b, -6.317, 2.33, 8);
  teaTins(b, -4.918, 2.331, 9, [0x442419, 0xac7334, green]);
  sink(b);
  freezer(b);
  lemons(b, 4.297, 1.055, 6.137);
  plant(b, 5.997, 1.056, 6.04, 1.537);
  plant(b, -5.992, 1.056, 6.104, 1.294);
  oldRadio(b);
  plates(b, 1.87, 0.997, 7.648, 9, 0.143);
  plates(b, 2.22, 0.997, 7.633, 6, 0.167);
  bottle(b, 2.741, 0.997, 7.569, 0.476, 0x945123, green);
  plant(b, 1.334, 0.997, 7.589, 1.396);
  for (let j = 0; j < 3; j++) bottle(b, 3.154 + j * 0.168, 0.997, 7.713, 0.38, 0x47816a, 0xb84f26);
  b.box(3.449, 1.773, 7.816, 1.626, 0.072, 0.274, walnut, F.wood);
  for (let i = 0; i < 8; i++) {
    mug(b, 2.834 + 0.176 * i, 1.817, 7.723, -1);
    if (i > 2) mug(b, 2.834 + 0.176 * i, 1.892, 7.723, -1);
  }
  // Carbon copy slips. Each is clipped at the top, not hovering over a counter.
  b.rod([-0.911, 1.562, 7.835], [0.943, 1.562, 7.835], 0.012, brass);
  for (let i = 0; i < 11; i++) {
    const x = -0.836 + i * 0.148;
    const y = 1.421 + 0.025 * Math.sin(i * 5);
    const h = 1.573 - y;
    b.box(
      x,
      1.573 - h,
      7.813,
      0.111,
      h * 2,
      0.007,
      i % 3 ? ivory : 0xd4aa76,
      F.cloth,
      0,
      0,
      0.039 * Math.cos(i),
    );
    b.box(x, 1.575, 7.804, 0.023, 0.063, 0.015, dark, F.metal);
    b.box(x, 1.485, 7.807, 0.07, 0.012, 0.005, i % 2 ? green : 0xc57849);
    for (let j = 0; j < 4 + (i % 3); j++) b.box(x, 1.452 - 0.026 * j, 7.806, 0.066 - 0.014 * (j % 2), 0.006, 0.006, 0x765638);
  }
}
