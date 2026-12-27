import * as T from "three";
import { half, paint, pi } from "./art";
import { familyPhoto } from "./insideAlbum";
import { familyPage } from "./insideCrayon";
import { furnishing, type Furnishing } from "./reunionFurniture";
import { pool, sheet, type Palette, type SetTick } from "./pressureSetKit";

// The drawing, school and station are the ones inside the old cassette.
// Years of phone repairs pass below them without the family taking them down.
function award() {
  return paint(576, 412, (c, w, h) => {
    const paper = c.createLinearGradient(0, 0, w, h);
    paper.addColorStop(0, "#c9aa78");
    paper.addColorStop(0.53, "#efe1b9");
    paper.addColorStop(1, "#d2be8e");
    c.fillStyle = paper;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#ac3b27";
    for (const i of [9, 14, 31]) {
      c.lineWidth = i === 14 ? 6 : 2;
      c.strokeRect(i, i, w - 2 * i, h - 2 * i);
    }
    for (let j = 0; j < 4; j++) {
      const end = j % 2 ? w : h;
      for (let i = 19; i < end - 16; i += 9) {
        c.beginPath();
        c.arc(j % 2 ? i : j ? w - 24 : 24, j % 2 ? j > 2 ? h - 24 : 24 : i, 3.1, 0, 2 * pi);
        c.stroke();
      }
    }
    c.textAlign = "center";
    c.font = "bold 66px KaiTi,SimSun";
    c.fillStyle = "#98251c";
    c.fillText("奖　状", 288, 116);
    c.fillStyle = "#462f22";
    c.font = "31px KaiTi,SimSun";
    c.fillText("周宁同学在儿童画比赛中", 283, 186);
    c.fillText("荣获一等奖", 284, 239);
    c.font = "24px KaiTi,SimSun";
    c.fillText("棉川镇中心小学", 398, 331);
    c.beginPath();
    c.arc(421, 312, 52, 0, 2 * pi);
    c.strokeStyle = "#aa3426ca";
    c.lineWidth = 5;
    c.stroke();
    c.fillStyle = "#ae3926c4";
    c.font = "32px SimSun";
    c.fillText("★", 419, 321);
    for (let i = 0; i < 620; i++) {
      c.fillStyle = "#5e391717";
      c.fillRect((i * 127.433) % w, (i * 75.443) % h, i % 3, 2);
    }
  });
}

// She still has the child's wellies from the show flat. He recognises
// the same sun-yellow trim when he picks up the receiver again.
function wellies(p: Palette) {
  const box = new T.Group();
  p.root.add(box);
  box.position.set(-3.027, 0.862, -0.683);
  box.rotation.y = -1.38;
  const k = furnishing(1.67);
  const red = 0xac291d;
  const yellow = 0xffca67;
  k.cuboid(0, 0.005, 0, 0.323, 0.01, 0.306, 0xc99e66);
  for (const side of [-1, 1]) {
    k.cuboid(side * 0.158, 0.023, 0, 0.007, 0.046, 0.306, 0x965330);
    k.cuboid(0, 0.023, side * 0.15, 0.318, 0.046, 0.006, 0xb46839);
    k.cuboid(0, 0.041, side * 0.15, 0.319, 0.004, 0.007, 0xd69b51);
    const x = side * 0.073;
    const z = side * 0.014;
    pool(box, x, 0.011, z, 0.201, 0.331, 0.64);
    k.shape(x, 0.037, z, 0.125, 0.055, 0.227, 0xe4c286, side * 0.14);
    k.shape(x, 0.068, z, 0.116, 0.077, 0.223, red, side * 0.14);
    k.vessel(x, 0, z + 0.047, [
      [0.049, 0.056], [0.055, 0.09], [0.048, 0.18], [0.055, 0.21],
      [0.048, 0.21], [0.042, 0.063],
    ], red, 16);
    k.circlet(x, 0.192, z + 0.047, 0.052, 0.005, yellow);
    k.shape(x, 0.098, z + 0.047, 0.087, 0.014, 0.087, 0x291919);
    k.shape(x, 0.166, z - 0.004, 0.023, 0.026, 0.011, yellow);
  }
  p.mount(k, false, box);
  pool(box, 0, 0.001, 0, 0.461, 0.422, 0.72);
  return box;
}

function childhood(p: Palette, trim: Furnishing, k: Furnishing) {
  const frame = (map: T.Texture, y: number, z: number, w: number, h: number) => {
    trim.cuboid(-3.353, y, z, 0.042, h + 0.081, w + 0.083, 0x694028, 0.008);
    trim.cuboid(-3.327, y, z, 0.018, h + 0.054, w + 0.054, 0xb68342);
    k.cuboid(-3.315, y, z, 0.009, h + 0.043, w + 0.041, 0xe4d1aa);
    sheet(p.root, map, -3.309, y, z, w, h, half).color.setHex(0xc6af97);
  };
  frame(award(), 1.708, -1.007, 0.519, 0.371);
  const picture = new T.Group();
  p.root.add(picture);
  const border = furnishing(1.51);
  border.cuboid(-3.353, 1.704, -0.361, 0.042, 0.453, 0.641, 0x694028, 0.008);
  border.cuboid(-3.327, 1.704, -0.361, 0.018, 0.426, 0.612, 0xb68342);
  border.cuboid(-3.315, 1.704, -0.361, 0.009, 0.415, 0.599, 0xe4d1aa);
  p.mount(border, true, picture);
  sheet(picture, familyPage(), -3.309, 1.704, -0.361, 0.558, 0.372, half).color.setHex(0xdfcbb1);
  const snapshots = paint(1500, 480, (c, w, h) => {
    c.fillStyle = "#ad865c";
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 3; j++) {
      c.save();
      c.translate(262 + 492 * j, 240);
      c.rotate((j - 1) * 0.034);
      c.fillStyle = "#f6e7c2";
      c.fillRect(-234, -176, 468, 358);
      c.translate(-222, -162);
      c.scale(0.87, 0.87);
      c.beginPath();
      c.rect(0, 0, 512, 360);
      c.clip();
      familyPhoto(c, j);
      c.restore();
    }
  });
  frame(snapshots, 1.715, 1.486, 1.633, 0.523);
  const grain = 0x684733;
  for (const z of [-1.453, 0.181]) {
    k.cuboid(-3.334, 1.074, z, 0.043, 0.153, 0.109, 0xe2d4b3, 0.009);
    if (z > 0) k.cuboid(-3.291, 1.084, z, 0.055, 0.062, 0.065, 0x5d5343, 0.004);
    else {
      k.cuboid(-3.311, 1.09, z, 0.004, 0.027, 0.008, 0x29291f);
      for (const sign of [-1, 1]) k.cuboid(-3.311, 1.054, z + sign * 0.022, 0.004, 0.021, 0.007, 0x29291f, 0, sign * 0.35);
    }
    k.filament([[-3.363, 0.099, z], [-3.34, 0.647, z], [-3.334, 0.984, z]], 0.009, 0xd3c4a1);
    for (const j of [0.29, 0.58, 0.876]) k.cuboid(-3.327, j, z, 0.039, 0.021, 0.034, 0xae9e7f);
  }
  k.filament([[-3.273, 1.085, 0.177], [-3.215, 1.061, 0.142], [-3.208, 0.901, 0.033], [-3.191, 0.871, -0.113], [-3.099, 0.894, -0.183]], 0.0065, 0x54605a, 23);
  for (const z of [0.77, 2.204]) {
    trim.cuboid(-3.186, 0.194, z, 0.308, 0.363, 0.059, grain);
    trim.cuboid(-3.318, 0.603, z, 0.054, 0.694, 0.061, grain);
    trim.cuboid(-3.17, 0.575, z, 0.344, 0.048, 0.062, 0x94613b, 0.009);
  }
  trim.cuboid(-3.178, 0.355, 1.488, 0.357, 0.055, 1.52, 0x77482e, 0.012);
  trim.cuboid(-3.311, 0.925, 1.488, 0.079, 0.08, 1.537, grain, 0.009);
  for (let i = 0; i < 17; i++) trim.cuboid(-3.327, 0.641, 0.836 + i * 0.081, 0.016, 0.504, 0.037, grain);
  for (const offset of [-0.342, 0.342]) {
    const z = 1.488 + offset;
    k.cuboid(-3.224, 0.641, z, 0.14, 0.475, 0.659, 0x767d53, 0.051, 0, 0, -0.091);
    k.cuboid(-3.163, 0.423, z, 0.296, 0.104, 0.669, 0x929063, 0.042);
    k.cuboid(-3.012, 0.436, z, 0.005, 0.009, 0.612, 0xc5ab79);
    for (const u of [-0.145, 0.145]) k.shape(-3.147, 0.669, z + u, 0.018, 0.028, 0.028, 0x624e35);
  }
  for (let i = 0; i < 6; i++) k.cuboid(-3.137, 0.484 + i * 0.012, 1.927, 0.204, 0.011, 0.277, i % 2 ? 0xad976d : 0xe2cca3, 0, 0.14 * Math.sin(i * 4.51));
  pool(p.root, -3.163, 0.004, 1.488, 0.84, 2.309, 0.71);
  return picture;
}

function bookcase(p: Palette, wood: Furnishing, k: Furnishing) {
  const x = 3.211;
  const z = 1.423;
  wood.cuboid(3.35, 0.937, z, 0.041, 1.754, 1.413, 0x3d2d22);
  for (const d of [-1, 1]) {
    wood.cuboid(x, 0.921, z + d * 0.709, 0.323, 1.813, 0.052, 0x774632);
    wood.cuboid(x, 0.342, z + d * 0.337, 0.297, 0.502, 0.666, 0x915940, 0.009);
    wood.cuboid(3.063, 0.342, z + d * 0.337, 0.043, 0.413, 0.566, 0x75472f);
    k.shape(3.021, 0.421, z + d * 0.106, 0.057, 0.034, 0.035, 0xb7975d);
  }
  for (const h of [0.079, 0.628, 1.011, 1.414, 1.819]) {
    wood.cuboid(x, h, z, 0.348, 0.038, 1.501, 0x895337, 0.006);
    wood.cuboid(3.031, h, z, 0.011, 0.009, 1.482, 0xb78c59);
  }
  const colors = [0xa47652, 0x8a3630, 0xd1bea1, 0x416460, 0xa19d74, 0x484b57, 0x71574c];
  for (const [y, offset, n] of [[0.647, -0.642, 16], [1.03, -0.644, 9], [1.433, -0.011, 11]]) {
    for (let j = 0; j < n; j++) {
      const h = 0.211 + (j % 4) * 0.034;
      const u = z + offset + 0.052 * j;
      const a = j === n - 1 ? -0.16 : 0;
      k.cuboid(x + 0.027, y + h / 2, u, 0.235, h, 0.047, colors[(j + n) % 7], 0, 0, a);
      k.cuboid(x - 0.093, y + 0.04, u - a * 0.07, 0.008, 0.013, 0.04, 0xb89662, 0, 0, a);
      if (j % 3 === 1) k.cuboid(x - 0.093, y + h - 0.04, u + a * 0.076, 0.009, 0.054, 0.029, 0xe1d3b6, 0, 0, a);
    }
  }
  for (const [y, u] of [[0.647, 1.832], [1.03, 1.527]]) {
    k.cuboid(x, y + 0.104, u, 0.247, 0.198, 0.386, 0xc19761, 0.007);
    k.cuboid(x, y + 0.198, u, 0.26, 0.036, 0.412, 0x927244);
    k.cuboid(x - 0.125, y + 0.106, u, 0.009, 0.072, 0.177, 0xe3cea9);
    for (const line of [-1, 1]) k.cuboid(x - 0.131, y + 0.106 + 0.016 * line, u, 0.002, 0.006, 0.119, 0x847355);
  }
  const speaker = 0x313633;
  k.cuboid(x, 1.577, 1.044, 0.213, 0.284, 0.484, 0x785644, 0.022);
  k.cuboid(x - 0.103, 1.617, 1.04, 0.028, 0.144, 0.421, speaker);
  for (const s of [-1, 1]) {
    k.circlet(x - 0.126, 1.616, 1.041 + 0.123 * s, 0.056, 0.006, 0xaf9364, 0, half, 22);
    k.shape(x - 0.128, 1.505, 1.041 + 0.153 * s, 0.029, 0.039, 0.042, 0xcdb17d);
  }
  k.cuboid(x - 0.126, 1.503, 1.042, 0.013, 0.044, 0.184, 0x3b4139);
  k.cuboid(x - 0.136, 1.503, 1.045, 0.008, 0.024, 0.153, 0xc3ad79);
  k.vessel(3.202, 1.838, 1.887, [[0.071, 0], [0.104, 0.162], [0.108, 0.181], [0, 0.174]], 0xbf6743, 16);
  for (let i = 0; i < 16; i++) {
    const a = i * 2.389;
    const u = 1.887 + 0.135 * Math.cos(a);
    const y = 2.243 - i * 0.012;
    k.filament([[3.202, 1.965, 1.887], [3.166, 2.082, u], [3.116, y, u]], 0.003, 0x577047, 4);
    k.shape(3.116, y, u, 0.072, 0.151, 0.035, [0x425f44, 0x579149, 0x839b4e][i % 3], a, i, 0.62, 7);
  }
  pool(p.root, x, 0.004, z, 0.914, 2.286, 0.71);
}

export function familyWalls(p: Palette): SetTick {
  const trim = furnishing(1.38);
  const detail = furnishing(1.48);
  const picture = childhood(p, trim, detail);
  const boots = wellies(p);
  bookcase(p, trim, detail);
  p.mount(trim, true);
  p.mount(detail);
  return s => {
    picture.visible = !!s.picture;
    boots.visible = s.picture === "妈";
  };
}
