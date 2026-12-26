import * as T from "three";
import { half, paint, pi } from "./art";
import { hand } from "./dawnHands";
import { furnishing } from "./reunionFurniture";
import { ease, flare, pool, rainWindow, sheet, type Palette, type SetTick } from "./pressureSetKit";

function bed(p: Palette) {
  const frame = furnishing(1.42);
  frame.cuboid(0.69, 0.219, 0.477, 1.572, 0.333, 2.156, 0x684933, 0.016);
  frame.cuboid(0.69, 0.518, 1.579, 1.582, 1.029, 0.089, 0x674737, 0.042);
  frame.cuboid(0.69, 0.977, 1.519, 1.52, 0.021, 0.016, 0xa8895f);
  p.mount(frame, true);
  const k = furnishing(1.62);
  k.cuboid(0.69, 0.457, 0.477, 1.531, 0.172, 2.094, 0xe7d9c6, 0.043);
  k.cuboid(0.633, 0.607, 1.199, 0.883, 0.159, 0.486, 0xc4c8b7, 0.069, -0.149, 0.041);
  p.mount(k);
  pool(p.root, 0.689, 0.005, 0.463, 2.595, 3.251, 0.865);

  // A turned back under a rumpled quilt. Raise the chest alone, not the
  // corners tucked under the mattress or the hand that is resting outside.
  const blanket = furnishing(1.76);
  const g = new T.PlaneGeometry(1, 1, 76, 82);
  const pos = g.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i);
    const v = pos.getY(i);
    const x = 0.613 + 1.659 * u;
    const z = 0.221 - 2.089 * v + 0.078 * Math.sin(u * 11) * Math.max(0, -2 * v);
    const b = (x - 0.439 - 0.11 * Math.sin(3.7 * z)) * 3.64;
    const silhouette = (0.26 + 0.099 * Math.cos(z * 6.1)) * Math.exp(-b * b);
    const rise = Math.exp(-((z - 0.812) ** 2) * 15.2 - ((x - 0.237) ** 2) * 12.4);
    const seams = Math.cos(36 * u + Math.sin(9 * v) * 2.3) * 0.027 + 0.013 * Math.sin(91 * v - 13 * u);
    const edge = ease((Math.abs(u) - 0.405) / 0.095);
    const tucks = 0.238 * edge + 0.31 * ease((v - 0.361) / 0.139);
    const y = 0.597 + silhouette + 0.181 * rise + seams - tucks;
    pos.setXYZ(i, x + 0.03 * edge * Math.sin(v * 27), y, z);
  }
  g.computeVertexNormals();
  blanket.add(g, 0x658486, 0.019);
  const shade = g.getAttribute("color");
  for (let i = 0; i < shade.count; i++) {
    const end = (i / pos.count) % 1;
    const edge = end < 0.057 || end > 0.925;
    const k0 = edge ? 0.48 : 0.91 + 0.075 * Math.cos(i * 2.83);
    shade.setXYZ(i, k0 * shade.getX(i), k0 * shade.getY(i), k0 * shade.getZ(i));
  }
  const cloth = p.mount(blanket);
  const vertices = cloth.geometry.getAttribute("position");
  const initial = new Float32Array(vertices.count);
  const amplitude = new Float32Array(vertices.count);
  for (let i = 0; i < vertices.count; i++) {
    initial[i] = vertices.getY(i);
    amplitude[i] = 0.018 * Math.exp(-((vertices.getZ(i) - 0.865) ** 2) * 13.1 - ((vertices.getX(i) - 0.418) ** 2) * 14.1);
  }
  return (t: number) => {
    const breath = Math.sin(1.51 * t) + 0.24 * Math.sin(2.6 * t);
    for (let i = 0; i < vertices.count; i++) vertices.setY(i, initial[i] + amplitude[i] * breath);
    vertices.needsUpdate = true;
  };
}

function table(p: Palette) {
  const oak = furnishing(1.56);
  oak.cuboid(-0.493, 0.289, 1.104, 0.691, 0.569, 0.645, 0x8e5f3c, 0.016);
  oak.cuboid(-0.493, 0.589, 1.104, 0.743, 0.047, 0.698, 0x975e38, 0.01);
  const k = furnishing(1.45);
  for (let i = 0; i < 2; i++) {
    oak.cuboid(-0.493, 0.161 + i * 0.264, 0.772, 0.644, 0.24, 0.026, 0x68452f, 0.011);
    k.cuboid(-0.493, 0.19 + i * 0.264, 0.737, 0.169, 0.019, 0.053, 0xc79658, 0.006);
  }
  p.mount(oak, true);
  const x = -0.708;
  k.vessel(x, 0.613, 1.308, [[0.068, 0], [0.086, 0.012], [0.068, 0.024], [0.018, 0.039], [0.013, 0.217], [0.022, 0.222]], 0x434443);
  k.vessel(x, 0.824, 1.308, [[0.142, 0], [0.099, 0.177], [0.092, 0.18], [0.138, 0]], 0xd7bf90, 32);
  k.filament([[x, 0.624, 1.319], [x + 0.032, 0.617, 1.396], [x + 0.125, 0.615, 1.481], [x + 0.088, 0.214, 1.493]], 0.004, 0x202625);
  k.vessel(-0.272, 0.614, 1.327, [[0.041, 0], [0.053, 0.014], [0.055, 0.128], [0.049, 0.132], [0.047, 0.019], [0, 0.015]], 0xe1cbb0);
  k.circlet(-0.332, 0.668, 1.327, 0.032, 0.007, 0xe1cbb0, 0);
  k.disk(-0.272, 0.664, 1.327, 0.045, 0.005, 0x5d3b25);
  for (let i = 0; i < 3; i++) {
    k.cuboid(-0.702, 0.62 + 0.007 * i, 0.961, 0.163, 0.006, 0.236, i === 2 ? 0xb7bfbd : 0xc1bd9c, 0.002, 0.151 * i);
  }
  k.cuboid(-0.687, 0.643, 0.951, 0.012, 0.012, 0.158, 0x333c41, 0.004, 0.771);
  k.cuboid(-0.728, 0.643, 0.91, 0.014, 0.014, 0.044, 0x5d8698, 0.003, 0.771);
  p.mount(k);
  pool(p.root, -0.493, 0.005, 1.104, 1.44, 1.14, 0.71);
}

function alarm(p: Palette) {
  const model = furnishing(1.53);
  model.cuboid(0, 0, 0, 0.113, 0.016, 0.224, 0x16171a, 0.007);
  model.cuboid(0, 0.007, 0, 0.109, 0.005, 0.218, 0x344348, 0.002);
  const phone = p.mount(model);
  const map = paint(278, 560, (c, w, h) => {
    const bg = c.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#264357");
    bg.addColorStop(1, "#10151d");
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#fcf5e4";
    c.textAlign = "center";
    c.font = '64px "Segoe UI"';
    c.fillText("07:16", 139, 106);
    c.font = "18px Microsoft YaHei";
    c.fillText("星期一", 139, 143);
    c.fillStyle = "#17232c";
    c.fillRect(15, 201, 248, 104);
    c.fillRect(15, 323, 248, 103);
    c.textAlign = "left";
    c.fillStyle = "#b9b5a0";
    c.font = "17px Microsoft YaHei";
    c.fillText("项目组", 29, 235);
    c.fillText("昨晚  23:54", 155, 235);
    c.fillText("闹钟", 29, 356);
    c.fillStyle = "#eef0ea";
    c.font = "22px Microsoft YaHei";
    c.fillText("［语音］ 6″", 23, 278);
    c.fillText("已稍后提醒  6 次", 29, 395);
    c.fillRect(93, 535, 94, 4);
    c.fillStyle = "#0a0c10";
    c.beginPath();
    c.arc(139, 14, 6, 0, pi * 2);
    c.fill();
  });
  const screen = sheet(phone, map, 0, 0.01, 0, 0.101, 0.211, pi, -half);
  phone.rotation.y = -0.128;
  const glow = flare(phone, 0, 0.014, 0, 0.362, 0.352, 0x688ecc, 0.147);
  pool(p.root, -0.49, 0.614, 1.059, 0.271, 0.357, 0.79);
  const sleeve = hand("hold");
  sleeve.rotation.set(0.03, pi - 0.217, 0.042, "YXZ");
  sleeve.material = new T.MeshBasicMaterial({ vertexColors: true, color: 0x8eacc4 });
  p.root.add(sleeve);
  pool(p.root, -0.242, 0.614, 1.03, 0.282, 0.141, 0.625);
  return (t: number) => {
    const buzz = Math.exp(-((t - 0.31) ** 2) * 28) + Math.exp(-((t - 3.931) ** 2) * 29);
    phone.position.set(-0.488 + buzz * 0.003 * Math.sin(96 * t), 0.621, 1.053);
    const strain = ease((t - 3.94) / 0.813) - ease((t - 4.95) / 0.625);
    sleeve.position.set(-0.358 - 0.018 * strain, 0.567 + 0.014 * strain, 1.026 - 0.037 * strain);
    const lum = 0.9 - 0.76 * ease((t - 5.49) / 0.82);
    glow.material.opacity = 0.139 * lum;
    screen.color.setScalar(lum);
  };
}

function breakfast(p: Palette) {
  const k = furnishing(1.69);
  for (let i = 0; i < 3; i++) {
    const x = -1.03 - i * 0.129;
    const z = 0.395 - i * 0.274;
    k.cuboid(x, 0.054, z, 0.218, 0.107, 0.145, i === 0 ? 0xa57046 : 0xc3b68d, 0.014, i * 0.63);
    k.cuboid(x, 0.107, z, 0.232, 0.016, 0.158, 0xd7ccba, 0.006, i * 0.63);
    k.cuboid(x, 0.122, z, 0.027, 0.006, 0.232, 0xe8dbc2, 0, i * 0.819);
  }
  for (let i = 0; i < 2; i++) {
    const x = -0.527 - i * 0.182;
    const z = 0.388 + i * 0.223;
    k.vessel(x, 0.005, z, [[0.054, 0], [0.072, 0.174], [0.073, 0.18], [0, 0.18]], 0xae8966);
    k.disk(x, 0.189, z, 0.077, 0.019, 0x273232);
  }
  p.mount(k);
}

export function rental(p: Palette): SetTick {
  p.tint.setRGB(0.462, 0.967, 1.5);
  p.key.set(-0.94, 1.571, 1.768);
  p.fill.setRGB(0.14, 0.261, 0.411);
  const floor = furnishing(1.23);
  floor.cuboid(0, -0.044, 0, 5.1, 0.088, 4.17, 0x966847);
  floor.cuboid(0, 0.074, 1.919, 4.75, 0.148, 0.047, 0x553c2a);
  p.mount(floor, true);
  const walls = furnishing(1.63);
  walls.cuboid(0, 1.45, 1.993, 5.1, 2.91, 0.102, 0xbcc6b4);
  walls.cuboid(-2.412, 1.42, 0, 0.11, 2.85, 4.13, 0x829b95);
  walls.cuboid(2.262, 1.42, 0, 0.12, 2.85, 4.13, 0xb1b7ac);
  walls.cuboid(-1.731, 1.38, 1.87, 0.051, 1.33, 0.052, 0x4b625d);
  p.mount(walls);
  rainWindow(p, -0.901, 1.521, 1.931, 2.204, 1.527, true);
  const salt = flare(p.root, -1.737, 1.48, 1.725, 1.218, 1.822, 0x7395b0, 0.24);
  const curtain = furnishing(1.46);
  for (let i = 0; i < 12; i++) {
    const x = -1.535 + i * 0.168;
    const z = 1.709 + Math.cos(i * pi) * 0.026;
    curtain.cuboid(x, 1.489, z, 0.228, 1.784, 0.039, i % 2 ? 0x536261 : 0x4d5852, 0.019, 0.365 * (-1) ** i);
    curtain.cuboid(x, 0.697, z - 0.021, 0.23, 0.019, 0.012, 0x869793, 0, 0.365 * (-1) ** i);
  }
  curtain.cuboid(-0.989, 2.366, 1.655, 2.808, 0.032, 0.041, 0x546364);
  p.mount(curtain);
  const shift = bed(p);
  table(p);
  breakfast(p);
  const ring = alarm(p);
  return s => {
    shift(s.film);
    ring(s.film);
    salt.material.opacity = 0.239 + 0.033 * Math.sin(s.film * 0.83);
  };
}
