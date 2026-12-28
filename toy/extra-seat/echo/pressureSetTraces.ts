import * as T from "three";
import { half, paint, pi } from "./art";
import { furnishing } from "./reunionFurniture";
import { ease, flare, pool, sheet, type Palette, type SetTick } from "./pressureSetKit";
import { familyWalls } from "./pressureSetFamily";
import { ownResources } from "./firstFrame";

const brass = 0xc58d47;
const tawny = 0xab724a;

function dates(p: Palette) {
  const x = -2.255;
  const k = furnishing(1.52);
  k.filament([[x - 0.163, 1.995, 3.289], [x, 2.13, 3.329], [x + 0.163, 1.995, 3.289]], 0.003, 0x695647);
  k.cuboid(x, 1.696, 3.279, 0.526, 0.719, 0.068, 0x974431, 0.009);
  k.cuboid(x, 1.677, 3.222, 0.478, 0.626, 0.057, 0xe4d9ad);
  k.cuboid(x, 1.991, 3.21, 0.511, 0.031, 0.098, brass);
  for (let j = 0; j < 15; j++) k.circlet(x + 0.031 * (j - 7), 1.968, 3.196, 0.025, 0.003, 0x826e50, 0, half, 12);
  p.mount(k);
  const paper = ["除夕", "初三", "除夕"].map((phrase, index) => paint(300, 386, (c, w, h) => {
      const red = ["#9c2217", "#ab3218", "#842821"][index];
      c.fillStyle = ["#f3dba7", "#e5d6b2", "#dbc8a1"][index];
      c.fillRect(0, 0, w, h);
      c.fillStyle = red;
      c.fillRect(0, 0, w, 75);
      c.textAlign = "center";
      c.fillStyle = "#f6dfb0";
      c.font = "bold 32px KaiTi,SimSun";
      c.fillText("棉 川 日 历", 150, 55);
      c.fillStyle = "#483524";
      c.font = "26px SimSun";
      c.fillText(index === 1 ? "农历　正月" : "农历　腊月", 150, 121);
      c.fillStyle = red;
      c.font = "bold 106px KaiTi,SimSun";
      c.fillText(phrase, 150, 245);
      c.strokeStyle = "#ad7b4b";
      c.lineWidth = 2;
      c.strokeRect(13, 274, 274, 94);
      c.strokeRect(18, 280, 264, 82);
      c.font = "bold 30px KaiTi, SimSun";
      c.fillText(["阖 家 团 圆", "恭 贺 新 春", "岁 岁 平 安"][index], 150, 330);
      for (let j = 0; j < 560; j++) {
        c.fillStyle = "#361c151c";
        c.fillRect((j * 89) % w, (j * 217) % h, 1.5, 1);
      }
    }));
  ownResources(p.root, ...paper);
  const date = sheet(p.root, paper[0], x, 1.666, 3.192, 0.464, 0.593);
  date.color.setHex(0xc0aea2);
  return (index: number) => { date.map = paper[index]; };
}

function clockFace(p: Palette) {
  const x = 2.22;
  const y = 1.96;
  const k = furnishing(1.56);
  k.add(new T.CylinderGeometry(0.28, 0.274, 0.086, 44).rotateX(half).translate(x, y, 3.296), 0x532e20);
  k.circlet(x, y, 3.247, 0.266, 0.016, 0xba7943, 0, 0, 48);
  p.mount(k, true);
  const map = paint(398, 398, (c, w, h) => {
    c.translate(w / 2, h / 2);
    c.fillStyle = "#d2bd8f";
    c.beginPath();
    c.arc(0, 0, 197, 0, 2 * pi);
    c.fill();
    c.textAlign = "center";
    c.fillStyle = "#34201c";
    for (let j = 0; j < 60; j++) {
      c.fillRect(-1.5, -190, j % 5 === 0 ? 6 : 2, j % 5 === 0 ? 16 : 9);
      if (j % 5 === 0) {
        c.save();
        c.translate(0, -146);
        c.rotate(-j * (pi / 30));
        c.font = "bold 40px Georgia";
        c.fillText(String(j ? j / 5 : 12), 0, 14);
        c.restore();
      }
      c.rotate(pi / 30);
    }
  });
  const face = sheet(p.root, map, x, y, 3.245, 0.524, 0.524);
  face.color.setHex(0xb6ab8f);
  const hands = [0.133, 0.175, 0.197].map((h, i) => {
    const stick = furnishing(1.8);
    stick.cuboid(0, h / 2 - 0.018, 0, [0.018, 0.011, 0.005][i], h + 0.039, 0.004, i === 2 ? 0xb72a1b : 0x291c15);
    stick.shape(0, 0, 0, 0.026, 0.026, 0.009, brass);
    const mesh = p.mount(stick);
    mesh.position.set(x, y, 3.231 - i * 0.005);
    return mesh;
  });
  return (seconds: number, year: number) => {
    const elapsed = [18 * 60 + 23, 19 * 60 + 16, 21 * 60 + 39][year] * 60 + Math.floor(seconds);
    hands[0].rotation.z = elapsed * (pi / 21600);
    hands[1].rotation.z = elapsed * (pi / 1800);
    hands[2].rotation.z = elapsed * (pi / 30);
  };
}

function keepsakes(p: Palette) {
  const k = furnishing(1.58);
  const wood = furnishing(1.46);
  // A red flask on the family's chipped tea cabinet, year after year.
  wood.cuboid(2.29, 0.371, 3.165, 1.555, 0.671, 0.307, 0x613a28, 0.009);
  wood.cuboid(2.29, 0.729, 3.154, 1.601, 0.051, 0.361, tawny, 0.009);
  for (let j = 0; j < 3; j++) {
    const a = 1.79 + 0.507 * j;
    wood.cuboid(a, 0.389, 2.998, 0.491, 0.568, 0.022, 0x936343, 0.008);
    wood.cuboid(a, 0.392, 2.984, 0.417, 0.462, 0.018, 0x6a412d);
    k.cuboid(a + 0.127, 0.496, 2.961, 0.097, 0.022, 0.043, brass);
  }
  k.vessel(2.625, 0.755, 3.143, [[0.08, 0], [0.087, 0.013], [0.09, 0.317], [0.085, 0.356], [0.041, 0.387], [0.041, 0.417], [0, 0.428]], 0xb83224, 30);
  for (const b of [0.793, 1.073, 1.114]) k.circlet(2.625, b, 3.143, 0.087, 0.009, brass);
  k.disk(2.625, 1.176, 3.143, 0.059, 0.084, 0xe5cfb1);
  k.filament([[2.685, 1.107, 3.143], [2.772, 1.068, 3.143], [2.764, 0.908, 3.143], [2.689, 0.877, 3.143]], 0.014, 0x6a281d);
  for (const x of [2.25, 2.403]) {
    k.vessel(x, 0.757, 3.116, [[0.044, 0], [0.053, 0.019], [0.056, 0.125], [0.05, 0.126], [0.048, 0.018], [0, 0.014]], 0xffead3);
    k.circlet(x, 0.88, 3.116, 0.054, 0.004, 0x344e62);
    k.circlet(x + 0.057, 0.815, 3.116, 0.029, 0.006, 0xeaebd5, 0);
  }
  k.vessel(1.863, 0.755, 3.114, [[0.059, 0], [0.127, 0.142], [0.133, 0.153], [0.135, 0.177], [0.111, 0.179], [0, 0.166]], 0x954d2e);
  k.disk(1.863, 0.926, 3.114, 0.123, 0.006, 0x472e1c);
  for (let i = 0; i < 6; i++) {
    const a = i * 2.39;
    const dx = 0.205 * Math.sin(a);
    const z = 3.112 + 0.077 * Math.cos(a);
    const h = 1.572 - i * 0.084;
    k.filament([[1.863, 0.92, 3.114], [1.863 + dx * 0.35, h - 0.166, z], [1.863 + dx, h, z]], 0.007, 0x705433);
    for (let j = 0; j < 6; j++) {
      const x = 1.863 + dx + Math.sin(j * 12.47 + i) * 0.076;
      k.shape(x, h - 0.021 * j, z + Math.sin(j * 5) * 0.062, 0.067, 0.139, 0.029, [0x436537, 0x50784b, 0x83923d][j % 3], a + j, j * 0.35, a + j, 8);
    }
    k.shape(1.863 + dx, h - 0.083, z - 0.068, 0.073, 0.064, 0.074, 0xea7b1e, 0, 0, 0, 12);
  }
  p.mount(k);
  p.mount(wood, true);
}

function doorPapers(p: Palette) {
  const ribbon = (text: string) => paint(100, 880, (c, w, h) => {
    c.fillStyle = "#9e2416";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#b47a39";
    c.lineWidth = 3;
    c.strokeRect(5, 6, w - 10, h - 12);
    c.textAlign = "center";
    c.fillStyle = "#f7c56f";
    c.font = "bold 72px KaiTi,SimSun";
    Array.from(text).forEach((letter, i) => c.fillText(letter, w / 2, 98 + i * 121));
  });
  for (const side of [-1, 1]) {
    sheet(p.root, ribbon(side > 0 ? "满室平安添百福" : "一门和气纳千祥"), side * 0.76, 1.365, -3.281, 0.183, 1.591, 0).color.setHex(0xceae83);
  }
  const top = paint(468, 98, (c, w, h) => {
    c.fillStyle = "#942515";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#f8c572";
    c.font = "bold 72px KaiTi, SimSun";
    c.textAlign = "center";
    c.fillText("家 和 万 事 兴", 234, 72, 426);
  });
  sheet(p.root, top, 0, 2.491, -3.337, 1.143, 0.218, 0).color.setHex(0xe0c493);
}

function waiting(p: Palette) {
  const group = new T.Group();
  p.root.add(group);
  // Two people off to the side of the landing. Let their shadows turn
  // independently against the plaster and the neighbour's security grille.
  const shadows = [false, true].map(second => {
    const cast = new T.Group();
    group.add(cast);
    const shadow = paint(320, 632, (c, w, h) => {
      c.fillStyle = "#051015";
      c.filter = second ? "blur(11px)" : "blur(7px)";
      c.beginPath();
      c.ellipse(w * 0.5, 132, 54, 66, second ? -0.23 : 0.16, 0, pi * 2);
      c.fill();
      c.fillRect(129, 166, 61, 81);
      c.beginPath();
      c.moveTo(62, h);
      c.lineTo(40, 324);
      c.quadraticCurveTo(37, 239, 99, 226);
      c.lineTo(109, 196);
      c.lineTo(195, 194);
      c.lineTo(216, 226);
      c.quadraticCurveTo(277, 234, 280, 312);
      c.lineTo(255, h);
      c.fill();
      if (second) {
        c.beginPath();
        c.ellipse(130, 102, 86, 13, -0.04, 0, pi * 2);
        c.fill();
      }
    });
    const shade = sheet(cast, shadow, 0, second ? 1.028 : 1.041, -5.038, second ? 1.078 : 0.946, second ? 2.281 : 2.364, 0);
    // The paper charm and enamel signs are also transparent. Avoid
    // changing their order relative to the shadows as the player moves.
    cast.children[0].renderOrder = 2;
    return { cast, shade };
  });
  const headlight = new T.Group();
  group.add(headlight);
  const sweep = pool(headlight, 0, 0.016, -4.39, 3.22, 1.42, 0.34);
  sweep.color.setHex(0xffdb9b);
  sweep.blending = T.AdditiveBlending;
  const wash = flare(headlight, 0, 0.609, -5.038, 2.95, 1.409, 0xffdc9f, 0.18);
  const shaft = flare(group, 0, 0.09, -3.496, 1.032, 0.16, 0xffbc68, 0.47);
  const gap = paint(384, 192, (c, w, h) => {
    const light = c.createLinearGradient(0, h, 0, 0);
    light.addColorStop(0, "#fff0bcf4");
    light.addColorStop(0.12, "#fce1a365");
    light.addColorStop(1, "#ffc36700");
    c.fillStyle = light;
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = "destination-out";
    c.filter = "blur(6px)";
    c.fillStyle = "#000000";
    c.fillRect(134, -32, 36, h + 64);
    c.fillRect(227, -32, 36, h + 64);
  });
  const beam = sheet(group, gap, 0, 0.029, -3.031, 1.018, 0.512, pi, -half);
  beam.blending = T.AdditiveBlending;
  return (year: number, t: number, door: number, cleared: number) => {
    group.visible = year === 2 && cleared < 1;
    if (!group.visible) return;
    const leaving = ease(cleared);
    const fade = 1 - leaving;
    shadows.forEach(({ cast, shade }, i) => {
      const exit = ease((leaving - i * 0.17) / 0.83);
      const shift = t * (i ? 0.81 : 1.04) + i * 0.59;
      cast.position.x = 0.019 + i * 0.583 + 0.041 * Math.sin(shift) + 1.236 * exit;
      cast.position.y = 0.019 * Math.cos(shift * 2.29) - 0.13 * exit;
      cast.rotation.z = 0.018 * Math.sin(shift * 1.81);
      shade.opacity = (i ? 0.84 : 0.781) * (1 - exit);
    });
    const phase = 0.5 + 0.5 * Math.sin(t * 0.65);
    beam.opacity = (0.31 + phase * 0.56) * (1 - Math.min(1, door * 4)) * fade;
    headlight.position.x = 1.9 * phase - 0.76 + 1.83 * leaving;
    sweep.opacity = (0.24 + 0.419 * phase) * fade;
    wash.material.opacity = (0.097 + 0.238 * phase) * fade;
    shaft.material.opacity = (0.32 + 0.25 * phase) * fade;
  };
}

export function traces(p: Palette): SetTick {
  const date = dates(p);
  const tick = clockFace(p);
  const car = waiting(p);
  doorPapers(p);
  keepsakes(p);
  const wall = familyWalls(p);
  const k = furnishing(1.65);
  k.cuboid(1.087, 1.295, -3.302, 0.176, 0.09, 0.047, 0xf5e4bd, 0.008);
  k.cuboid(1.089, 1.292, -3.271, 0.066, 0.063, 0.019, 0xcfc7aa, 0.006);
  k.cuboid(3.35, 1.756, -0.674, 0.043, 0.934, 0.657, 0x795035, 0.008);
  k.cuboid(3.323, 1.756, -0.674, 0.021, 0.869, 0.602, 0xceae71);
  k.cuboid(3.301, 1.756, -0.674, 0.014, 0.82, 0.568, 0x70462d);
  p.mount(k);
  const ink = paint(284, 410, (c, w, h) => {
    c.fillStyle = "#bcb591";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#a75236";
    c.beginPath();
    c.arc(175, 105, 30, 0, pi * 2);
    c.fill();
    for (let i = 0; i < 4; i++) {
      c.fillStyle = ["#929d8a", "#667971", "#485e54", "#39443b"][i];
      c.beginPath();
      c.moveTo(0, h);
      for (let x = 0; x <= w; x += 2) {
        const y = 179 + i * 61 + Math.sin(x * 0.036 + i * 5) * 37 + Math.cos(x * 0.081) * 9;
        c.lineTo(x, y + 3 * Math.sin(533.9 * x));
      }
      c.lineTo(w, h);
      c.fill();
    }
  });
  sheet(p.root, ink, 3.283, 1.756, -0.674, 0.492, 0.705, -half).color.setHex(0xd3c1a5);
  return s => {
    wall(s);
    date(s.year);
    tick(s.time, s.year);
    car(s.year, s.clock, s.door, s.cleared);
  };
}
