import * as T from "three";
import { half, paint, pi } from "./art";
import { hand } from "./dawnHands";
import { ownResources } from "./firstFrame";
import { furnishing } from "./reunionFurniture";
import { ease, flare, pool, sheet, type Palette, type SetTick } from "./pressureSetKit";

const chrome = 0xacc0bf;
const green = 0x3a9187;
const sand = 0xe9dcbc;
const hinge = 0.492;
const x = -0.731;
const z = 0.804;

function hall(p: Palette) {
  const walls = furnishing(1.24);
  walls.cuboid(0, -0.045, 0, 9.041, 0.089, 8.056, 0xaaa79a);
  for (let i = -6; i <= 6; i++) {
    walls.cuboid(0.654 * i, 0, 0, 0.004, 0.002, 8.041, 0x867e6f);
    walls.cuboid(0, 0, 0.654 * i, 9, 0.002, 0.004, 0x867e6f);
  }
  for (const [u, w] of [[-3.181, 2.686], [1.923, 5.173]]) {
    walls.cuboid(u, 1.436, 1.898, w, 2.953, 0.118, 0xe9ebda);
    walls.cuboid(u, 0.543, 1.834, w, 1.077, 0.033, 0x9bbcaf);
    walls.cuboid(u, 1.082, 1.792, w, 0.077, 0.071, 0x4a9586);
    walls.cuboid(u, 0.085, 1.794, w, 0.171, 0.068, 0x3e5f5c);
    walls.cuboid(u, 0.86, 1.728, w, 0.052, 0.074, chrome, 0.02);
  }
  walls.cuboid(-1.24, 2.546, 1.891, 1.241, 0.711, 0.117, 0xe8e5d2);
  walls.cuboid(4.443, 1.426, -0.11, 0.124, 3.198, 4.166, 0xe2e2d1);
  walls.cuboid(4.367, 0.542, -0.11, 0.031, 1.078, 4.166, 0x9bbcaf);
  walls.cuboid(4.317, 1.082, -0.11, 0.073, 0.077, 4.166, 0x4a9586);
  for (const side of [-1, 1]) {
    walls.cuboid(-1.249 + side * 0.56, 1.13, 1.866, 0.091, 2.269, 0.212, 0x48857c);
    walls.cuboid(-1.249 + side * 0.93, 1.296, 2.976, 0.082, 3.142, 2.326, sand);
  }
  walls.cuboid(-1.251, 2.228, 1.879, 1.197, 0.091, 0.232, 0x3d7a73);
  walls.cuboid(-1.251, 1.279, 4.049, 2.211, 2.829, 0.111, 0xc5ae8d);
  walls.cuboid(0, 2.898, 0.428, 9.281, 0.069, 5.056, 0xf0efdf);
  for (let j = 0; j < 8; j++) {
    const panel = -1.991 + j * 0.132;
    walls.cuboid(panel, 1.293, 3.307, 0.149, 2.39, 0.109, j % 2 ? 0xa9bfab : 0xb6c6af, 0.042, 0.22 * (j % 2 ? -1 : 1));
    walls.cuboid(panel, 1.73, 3.238, 0.146, 0.12, 0.036, 0x799e8f, 0, 0.22 * (j % 2 ? -1 : 1));
  }
  p.mount(walls);
  const room = furnishing(1.81);
  room.cuboid(-1.617, 1.087, 2.39, 0.058, 2.106, 1.014, 0x809f8c, 0, 0.166);
  room.cuboid(-1.57, 1.424, 2.446, 0.031, 0.988, 0.508, 0xc9d7c9, 0, 0.166);
  room.cuboid(-1.461, 0.961, 2.584, 0.105, 0.033, 0.034, chrome, 0.009, 0.166);
  p.mount(room);
  const glow = flare(p.root, -1.206, 1.473, 2.507, 2.517, 2.635, 0xffedb7, 0.38);
  const panel = paint(520, 158, (c, w, h) => {
    c.fillStyle = "#236456";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#f8f0da";
    c.font = "bold 78px Microsoft YaHei";
    c.fillText("02", 24, 107);
    c.fillRect(153, 24, 3, 107);
    c.font = "bold 46px Microsoft YaHei";
    c.fillText("心理门诊", 187, 73);
    c.font = "29px Microsoft YaHei";
    c.fillText("请按叫号顺序就诊", 188, 124);
  });
  sheet(p.root, panel, -1.25, 2.437, 1.793, 1.14, 0.348).color.setHex(0xd3e4d7);
  const ahead = paint(577, 801, (c, w, h) => {
    c.fillStyle = "#dbdcca";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#3a8373";
    c.fillRect(0, 0, w, 110);
    c.fillStyle = "#f9f0dc";
    c.font = "bold 50px Microsoft YaHei";
    c.fillText("门诊服务台", 44, 74);
    c.fillStyle = "#476b68";
    c.font = "36px Microsoft YaHei";
    ["分诊咨询", "挂号缴费", "取药窗口", "自助打印"].forEach((t, i) => {
      const y = 210 + i * 147;
      c.fillText(t, 48, y);
      c.fillText(i % 3 ? "←" : "→", 464, y);
      c.fillRect(46, y + 53, 474, 2);
    });
  });
  sheet(p.root, ahead, 1.57, 1.719, 1.813, 0.724, 1.004).color.setHex(0xb4cdcc);
  const display = ["038", "039"].map(number => paint(472, 108, (c, w, h) => {
      c.fillStyle = "#14241e";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#f5bd71";
      c.textAlign = "center";
      c.font = "bold 48px Microsoft YaHei";
      c.fillText(`请  ${number}  号  就诊`, w / 2, 71);
    }));
  ownResources(p.root, ...display);
  const sign = sheet(p.root, display[0], 0.13, 1.78, 1.803, 1.212, 0.271, pi);
  return (t: number) => {
    sign.map = display[Number(t >= 10.585)];
    glow.material.opacity = 0.239 + 0.144 * ease((t - 9.691) / 1.683);
  };
}

function waitingSeats(p: Palette) {
  const k = furnishing(1.29);
  k.cuboid(0.178, 0.341, 0.663, 2.358, 0.061, 0.113, chrome, 0.011);
  for (let i = 0; i < 4; i++) {
    const u = x + i * 0.603;
    k.cuboid(u, 0.428, 0.671, 0.551, 0.061, 0.474, chrome, 0.027);
    k.cuboid(u, 0.457, 0.644, 0.505, 0.023, 0.422, green, 0.011);
    k.cuboid(u, 0.707, 0.922, 0.549, 0.495, 0.047, chrome, 0.021, 0, 0.162);
    k.cuboid(u, 0.709, 0.894, 0.506, 0.443, 0.033, green, 0.015, 0, 0.162);
    for (let j = 0; j < 5; j++) {
      k.cuboid(u + 0.064 * (j - 2), 0.739, 0.878, 0.021, 0.221, 0.009, 0x246b65, 0.004, 0, 0.162);
    }
    if (i === 0 || i === 3) {
      k.cuboid(u, 0.191, 0.663, 0.113, 0.374, 0.068, chrome, 0.009);
      k.cuboid(u, 0.036, 0.663, 0.102, 0.063, 0.661, chrome, 0.017);
      for (const s of [-1, 1]) k.disk(u, 0.009, 0.66 + s * 0.289, 0.051, 0.016, 0x46635f);
    }
    pool(p.root, u, 0.003, 0.647, 1.041, 1.102, 0.54);
  }
  for (const u of [x - 0.305, x + 2.108]) {
    k.filament([[u, 0.379, 0.503], [u, 0.621, 0.512], [u, 0.65, 0.608], [u, 0.652, 0.804], [u, 0.591, 0.896], [u, 0.388, 0.894]], 0.024, chrome, 16);
  }
  p.mount(k);
}

function help(p: Palette) {
  const keyboard = furnishing(1.509);
  keyboard.cuboid(x, 0.478, z - 0.123, 0.389, 0.018, 0.252, 0x596264, 0.008);
  for (let i = 0; i < 13; i++) {
    for (let j = 0; j < 5; j++) keyboard.cuboid(x + 0.027 * (i - 6), 0.488, z - 0.045 - 0.024 * j, 0.023, 0.003, 0.021, 0x1c2429);
  }
  keyboard.cuboid(x, 0.488, z - 0.197, 0.131, 0.002, 0.061, 0x434f54);
  keyboard.cuboid(x + 0.562, 0.475, 0.681, 0.264, 0.012, 0.376, 0xc0aa73, 0.004, 0.032);
  keyboard.cuboid(x + 0.562, 0.482, 0.681, 0.241, 0.003, 0.336, 0xf5f0e2, 0.001, 0.032);
  p.mount(keyboard);
  const ticket = paint(314, 447, (c, w, h) => {
    c.fillStyle = "#f3efdf";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#315253";
    c.font = "bold 32px Microsoft YaHei";
    c.fillText("门诊候诊凭条", 36, 56);
    c.fillRect(29, 86, 248, 2);
    c.fillText("周宁", 35, 145);
    c.font = "22px Microsoft YaHei";
    c.fillText("上午  08:40", 35, 202);
    c.font = "bold 84px Courier New";
    c.fillText("039", 73, 313);
    for (let i = 0; i < 64; i++) c.fillRect(39 + i * 3.661, 351, 1 + (i % 3), 45);
  });
  sheet(p.root, ticket, x + 0.562, 0.487, 0.68, 0.218, 0.312, pi + 0.032, -half);
  const shell = furnishing(1.59);
  shell.cuboid(0, 0, -0.124, 0.388, 0.009, 0.248, 0x5c676b, 0.004);
  shell.cuboid(0, -0.005, -0.124, 0.381, 0.007, 0.242, 0x12191d, 0.002);
  shell.cuboid(0, 0.005, -0.121, 0.056, 0.001, 0.012, 0x8c9597);
  const lid = p.mount(shell);
  lid.position.set(x, hinge, z);
  const edit = paint(582, 352, (c, w, h) => {
    c.fillStyle = "#131f2b";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#bbcccc";
    c.font = "20px Microsoft YaHei";
    c.fillText("设计部   /   送印  ·  第 17 版", 18, 27);
    c.fillText("08:40", 507, 27);
    c.fillStyle = "#37454a";
    c.fillRect(8, 42, 409, 302);
    c.fillRect(425, 42, 149, 302);
    const inks = ["#dbcaab", "#ca5d3f", "#806758", "#68847c", "#244d48"];
    const [parchment, seal] = inks;
    c.fillStyle = parchment;
    c.fillRect(116, 61, 188, 260);
    c.fillStyle = seal;
    c.beginPath();
    c.arc(246, 178, 33, 0, pi * 2);
    c.fill();
    c.font = "bold 36px KaiTi, SimSun";
    c.fillText("棉川春市", 137, 115);
    for (let j = 0; j < 3; j++) {
      c.fillStyle = inks[2 + j];
      c.beginPath();
      c.moveTo(116, 321);
      for (let i = 0; i <= 188; i += 4) c.lineTo(116 + i, 226 + 31 * j + 22 * Math.sin(i / 42 + j * 2.3) + 9 * Math.sin(i / 13));
      c.lineTo(304, 321);
      c.fill();
    }
    c.strokeStyle = "#70dfe0";
    c.strokeRect(124, 69, 172, 244);
    c.fillStyle = "#b6c9c9";
    c.font = "16px Microsoft YaHei";
    c.fillText("CMYK", 442, 71);
    c.fillText("图层", 442, 152);
    inks.forEach((color, i) => {
      c.fillStyle = color;
      c.fillRect(442 + 24 * i, 89, 23, 26);
      c.fillRect(444, 169 + 33 * i, 25, 22);
      c.fillStyle = "#92a7a7";
      c.fillRect(477, 175 + 33 * i, 75 - (i % 3) * 10, 6);
    });
  });
  const glow = sheet(lid, edit, 0, -0.0091, -0.124, 0.365, 0.219, pi, half);
  const companion = hand("hold");
  companion.material = new T.MeshBasicMaterial({ vertexColors: true, color: 0xebdfc7 });
  p.root.add(companion);
  return (t: number) => {
    const reach = ease((t - 8.23) / 0.695);
    const lower = ease((t - 8.89) / 1.293);
    const release = ease((t - 10.196) / 0.354);
    const angle = 1.417 * (1 - lower) + 0.027;
    lid.rotation.x = angle;
    glow.color.setScalar(1 - 0.991 * ease((t - 9.451) / 0.477));
    const extension = 1 - reach + release;
    companion.position.set(x - 0.097 - 0.57 * extension, hinge + 0.247 * Math.sin(angle) - 0.047 + 0.136 * extension, z - 0.245 * Math.cos(angle) + 0.031 - 0.247 * extension);
    companion.rotation.set(0.052, -0.364, -0.136, "YXZ");
    companion.visible = t < 10.55;
  };
}

export function clinic(p: Palette): SetTick {
  p.fill.setRGB(0.593, 0.802, 0.889);
  p.key.set(-1.38, 2.371, 1.416);
  p.tint.setRGB(1.34, 1.71, 1.71);
  const announce = hall(p);
  waitingSeats(p);
  const close = help(p);
  return s => {
    announce(s.film);
    close(s.film);
  };
}
