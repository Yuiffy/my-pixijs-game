import { secondShift, borrowedChair } from "./insideShift";
import { contact } from "./insideShade";
import type { Steam } from "./insideSteam";
import { box, half, pi, pool } from "./art";
import { block, clamp } from "./plan";
import type { Play } from "./play";
import {
  arc,
  base,
  footprint,
  lathe,
  oval,
  panel,
  Prints,
  ring,
  tau,
} from "./insideCraft";

const ink = 0x1c2930;
const aluminium = 0x798e91;
const enamel = 0xd9e1d4;
const desk = base + 0.826;
const body = "Microsoft YaHei, sans-serif";

function display(prints: Prints, mode: number) {
  return prints.paint(680, 390, (c) => {
    const echo = mode === 4;
    const sky = c.createLinearGradient(0, 30, 379, 390);
    sky.addColorStop(0, echo ? "#67232b" : "#163e56");
    sky.addColorStop(1, echo ? "#260f19" : "#071e28");
    c.fillStyle = sky;
    c.fillRect(0, 0, 680, 390);
    c.fillStyle = echo ? "#481520" : "#102433";
    c.fillRect(0, 0, 680, 35);
    c.fillStyle = echo ? "#f7c3a4" : "#b0d9d9";
    c.font = `16px ${body}`;
    c.fillText(
      echo ? "夜班考勤  /  二次识别" : "综合办公平台    /    个人终端",
      21,
      24,
    );
    c.fillText("WLAN     23:51", 548, 24);
    if (mode === 0) {
      c.fillStyle = "#bde6ea";
      c.font = "106px Segoe UI";
      c.textAlign = "center";
      c.fillText("23:51", 340, 192);
      c.font = `28px ${body}`;
      c.fillText("除夕    ·    仍 在 岗", 340, 261);
      c.beginPath();
      c.arc(341, 327, 13, 0, tau);
      c.strokeStyle = "#8cb6b9";
      c.lineWidth = 3;
      c.stroke();
      c.fillStyle = "#a2d1cb";
      c.fillRect(338, 307, 6, 19);
    } else if (mode === 1) {
      c.fillStyle = "#24566c";
      c.beginPath();
      c.roundRect(81, 71, 520, 273, 12);
      c.fill();
      c.fillStyle = "#88bcbf";
      c.fillRect(97, 93, 4, 28);
      c.textAlign = "center";
      c.font = `bold 38px ${body}`;
      c.fillStyle = "#ecf3dd";
      c.fillText("加 班 审 批", 340, 156);
      c.font = `23px ${body}`;
      c.fillStyle = "#beccca";
      c.fillText("申请事由    ·    未婚员工轮值", 340, 209);
      [246, 435].forEach((x, i) => {
        c.fillStyle = i ? "#387d8b" : "#236578";
        c.beginPath();
        c.roundRect(x - 80, 250, 160, 58, 5);
        c.fill();
        c.fillStyle = "#d8f2e9";
        c.font = `29px ${body}`;
        c.fillText("同 意", x, 289);
      });
    } else if (mode === 2) {
      c.fillStyle = "#174d58";
      c.fillRect(19, 53, 642, 41);
      c.fillStyle = "#d5e5e1";
      c.font = `23px ${body}`;
      c.fillText("春节轮值表   /   第 08 版", 38, 81);
      ["姓名", "除夕", "初一", "初二", "初三"].forEach((name, j) => {
        c.fillStyle = "#adcac9";
        c.font = `20px ${body}`;
        c.fillText(name, 53 + j * 132, 128);
      });
      ["陈海", "方雪", "周宁", "罗芷安", "季华"].forEach((name, i) => {
        const y = 140 + i * 43;
        c.fillStyle = i === 2 ? "#865048" : i % 2 ? "#28485a" : "#315765";
        c.fillRect(19, y, 642, 41);
        c.fillStyle = "#c3e1dc";
        c.font = `18px ${body}`;
        c.fillText(name, 50, y + 27);
        for (let j = 1; j < 5; j++) c.fillText(i === 2 ? "23:51" : "休", 50 + j * 132, y + 27);
      });
    } else if (mode === 3) {
      c.fillStyle = "#172d3b";
      c.fillRect(33, 57, 614, 301);
      c.fillStyle = "#304956";
      c.fillRect(33, 57, 614, 47);
      c.fillStyle = "#d2ded6";
      c.font = `24px ${body}`;
      c.fillText("妈", 62, 89);
      c.fillStyle = "#819b9d";
      c.font = `18px ${body}`;
      c.fillText("20:31", 321, 142);
      ["还有多久到？", "我给你留了碗汤。"].forEach((line, i) => {
        const y = 168 + 83 * i;
        c.fillStyle = "#ac6443";
        c.beginPath();
        c.arc(96, y + 28, 27, 0, tau);
        c.fill();
        c.fillStyle = "#eeb57f";
        c.beginPath();
        c.arc(96, y + 28, 11, 0, tau);
        c.fill();
        c.fillStyle = "#305461";
        c.beginPath();
        c.roundRect(147, y, 220 + 80 * i, 57, 12);
        c.fill();
        c.fillStyle = "#c1e0d9";
        c.font = `28px ${body}`;
        c.fillText(line, 167, y + 38);
      });
    } else {
      // The office clock never moves. Only the duplicate stamp does.
      c.strokeStyle = "#db7354";
      c.lineWidth = 3;
      for (let j = 0; j < 2; j++) {
        const x = 159 + 12 * j;
        c.globalAlpha = 0.39 + 0.61 * j;
        c.beginPath();
        c.arc(x, 179 - 8 * j, 37, 0, tau);
        c.stroke();
        c.beginPath();
        c.moveTo(x - 68, 265);
        c.bezierCurveTo(x - 61, 198, x + 61, 198, x + 68, 265);
        c.stroke();
      }
      c.strokeRect(65, 93, 212, 222);
      c.fillStyle = "#ec9459";
      c.fillRect(47, 231, 248, 4);
      c.font = `bold 39px ${body}`;
      c.fillStyle = "#ffd8b3";
      c.fillText("周宁　已打卡", 319, 152);
      c.font = `24px ${body}`;
      c.fillText("发现相同工号", 322, 215);
      c.font = "bold 39px monospace";
      c.fillText("− 00 : 06", 317, 288);
      for (let j = 0; j < 18; j++) {
        c.fillStyle = "rgba(231,119,86,.13)";
        c.fillRect(0, j * 21 + 4, 680, 3);
      }
    }
  });
}

function deskPrints(prints: Prints) {
  const screens = Array.from({ length: 5 }, (_, i) => display(prints, i));
  const keycaps = prints.paint(520, 161, (c) => {
    c.fillStyle = "#172128";
    c.fillRect(0, 0, 520, 161);
    c.font = "10px monospace";
    const keys = [
      "Esc     F1F2F3F4 F5F6F7F8",
      "·1234567890-+←",
      " QWERTYUIOP{}",
      " ASDFGHJKL: ↵",
      " ZXCVBNM,./",
      "Ctl  Alt          Alt",
    ];
    for (let j = 0; j < 6; j++) {
      for (let i = 0; i < 19; i++) {
        if (j === 5 && i > 3 && i < 10) continue;
        const x = 8 + 26 * i + (i >= 15 ? 9 : 0);
        const y = 7 + 25 * j;
        c.fillStyle = "#3f505c";
        c.fillRect(x, y, i === 3 && j === 5 ? 178 : 22, 21);
        c.fillStyle = "#222e36";
        c.fillRect(x, y + 2, i === 3 && j === 5 ? 178 : 22, 20);
        c.fillStyle = "#94a8ac";
        c.fillText(
          i >= 15 ? String((j * 3 + i) % 10) : keys[j][i] || "",
          x + 4,
          y + 12,
        );
      }
    }
    c.fillStyle = "#76e1c5";
    c.fillRect(500, 3, 7, 3);
  });
  const note = prints.paint(290, 225, (c) => {
    c.fillStyle = "#e2cb7f";
    c.fillRect(0, 0, 290, 225);
    c.fillStyle = "#524930";
    c.font = "bold 41px KaiTi";
    c.fillText("记得抢票！", 42, 92);
    c.fillText("广州→棉川", 35, 164);
    c.strokeStyle = "#b44826";
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(60, 180);
    c.lineTo(217, 171);
    c.stroke();
  });
  const papers = prints.paint(316, 412, (c) => {
    c.fillStyle = "#c4d3cd";
    c.fillRect(0, 0, 316, 412);
    c.fillStyle = "#35505c";
    c.font = `bold 22px ${body}`;
    c.fillText("调休申请表", 96, 48);
    for (let i = 0; i < 10; i++) {
      c.strokeStyle = "#637e81";
      c.strokeRect(30, 67 + i * 27, 256, 25);
      for (let j = 0; j < 4; j++) c.fillRect(
          35 + j * 57,
          77 + i * 27,
          34 + 15 * Math.sin(i + j * 32.4),
          4,
        );
    }
    c.save();
    c.translate(235, 321);
    c.rotate(0.32);
    c.strokeStyle = "#b44939";
    c.lineWidth = 4;
    c.beginPath();
    c.arc(0, 0, 46, 0, tau);
    c.stroke();
    c.fillStyle = "#b44939";
    c.font = `bold 21px ${body}`;
    c.fillText("退回", -21, 10);
    c.restore();
  });
  const access = prints.paint(145, 229, (c) => {
    c.fillStyle = "#cad9d6";
    c.fillRect(0, 0, 145, 229);
    c.fillStyle = "#266171";
    c.fillRect(0, 0, 145, 33);
    c.fillRect(0, 218, 145, 11);
    c.fillStyle = "#caddda";
    c.font = `bold 17px ${body}`;
    c.fillText("员 工 卡", 35, 23);
    c.fillStyle = "#507484";
    c.beginPath();
    c.arc(73, 86, 28, 0, tau);
    c.fill();
    c.beginPath();
    c.ellipse(73, 146, 46, 26, 0, pi, 2 * pi);
    c.fill();
    c.fillStyle = "#1f3c47";
    c.font = `bold 24px ${body}`;
    c.fillText("周  宁", 41, 176);
    for (let k = 0; k < 24; k++) c.fillRect(23 + 4 * k, 189, 1.8 + Math.sin(k * 13), 15);
  });
  return { screens, keycaps, note, papers, access };
}
type Decals = ReturnType<typeof deskPrints>;
type Screen = {
  x: number;
  z: number;
  side: number;
  plate: number;
  keyboard: number;
  original: number;
  switched: boolean;
};

function coffee(
  x: number,
  z: number,
  s: number,
  thermos: boolean,
  steam: Steam,
) {
  contact(x, desk + 0.002, z, 0.247, 0.215);
  const h = thermos ? 0.257 : 0.141;
  if (thermos) {
    lathe(
      x,
      desk,
      z,
      [
        [0.046, 0.001],
        [0.052, 0.013],
        [0.051, h - 0.025],
        [0.043, h - 0.01],
        [0.043, h],
      ],
      0x416e69,
      12,
    );
    lathe(
      x,
      desk,
      z,
      [
        [0.042, h],
        [0.047, h + 0.009],
        [0.047, h + 0.033],
        [0.042, h + 0.037],
        [0, h + 0.038],
      ],
      0xadb1a2,
      12,
    );
    ring(x, desk + h - 0.038, z, 0.052, 0.003, 0xa1a9a4, 10);
  } else {
    lathe(
      x,
      desk,
      z,
      [
        [0.046, 0.001],
        [0.064, 0.023],
        [0.067, h - 0.006],
        [0.063, h],
        [0.055, h - 0.001],
        [0.054, h - 0.046],
      ],
      enamel,
      14,
    );
    arc(
      [
        [x + s * 0.062, desk + 0.11, z],
        [x + s * 0.109, desk + 0.104, z],
        [x + s * 0.104, desk + 0.055, z],
        [x + s * 0.062, desk + 0.041, z],
      ],
      0.009,
      enamel,
      7,
    );
    footprint(x, desk + h - 0.019, z, 0.114, 0.114, 0x4a2d22);
    ring(x, desk + h - 0.003, z, 0.064, 0.004, 0x1f4c5b, 14);
    steam.add(x, desk + h - 0.009, z, 0.291);
  }
}

function supper(x: number, z: number, s: number, steam: Steam) {
  contact(x, desk + 0.002, z, 0.359, 0.323);
  lathe(
    x,
    desk,
    z,
    [
      [0.077, 0],
      [0.091, 0.02],
      [0.111, 0.123],
      [0.116, 0.14],
    ],
    0xc5a46e,
    15,
  );
  lathe(
    x,
    desk,
    z,
    [
      [0.098, 0.059],
      [0.108, 0.116],
    ],
    0xac452b,
    15,
  );
  lathe(
    x,
    desk,
    z,
    [
      [0.117, 0.136],
      [0.12, 0.142],
      [0.114, 0.145],
      [0.106, 0.14],
      [0.105, 0.127],
    ],
    0xe6c895,
    15,
  );
  footprint(x, desk + 0.131, z, 0.215, 0.215, 0xce7929);
  for (let i = 0; i < 8; i++) {
    const a = i * 2.41;
    oval(
      x + 0.062 * Math.sin(a),
      desk + 0.137,
      z + 0.061 * Math.cos(a),
      0.048,
      0.019,
      0.021,
      i % 3 ? 0xeac261 : 0x71924b,
      a,
    );
  }
  for (const k of [-0.013, 0.013]) {
    const dx = x + s * k;
    arc(
      [
        [dx - 0.041 * s, desk + 0.121, z - 0.035 * s],
        [dx, desk + 0.122, z],
        [dx + 0.139 * s, desk + 0.261, z + 0.065 * s],
      ],
      0.005,
      0xdeb373,
      3,
    );
  }
  steam.add(x, desk + 0.137, z, 0.316);
}

function shelfFiles(x: number, z: number, s: number, mode: number) {
  const yaw = s === 1 ? 0 : pi;
  box(x, desk + 0.019, z, 0.239, 0.037, 0.271, 0x394b51, 5, yaw);
  for (let j = 0; j < 4; j++) {
    const u = x + s * (j - 1.5) * 0.049;
    const v = z - 0.019 * Math.sin(1.36 * (j + mode));
    const h = 0.303 + 0.039 * Math.cos((j + mode) * 3.79);
    box(
      u,
      desk + 0.03 + h * 0.5,
      v,
      0.045,
      h,
      0.215,
      [0x377188, 0x5d645d, 0xa1775a, 0x8c4b36][(j + mode) % 4],
      5,
      yaw,
    );
    box(
      u,
      desk + h - 0.047,
      v + s * 0.108,
      0.03,
      0.093,
      0.004,
      0xb8c6bd,
      5,
      yaw,
    );
    oval(u, desk + 0.096, v + 0.11 * s, 0.018, 0.018, 0.004, ink, yaw, 0, 6);
  }
}

function chair(x: number, z: number, s: number, r: number) {
  const u = x + 0.076 * r;
  const vacant = !borrowedChair(z, s, r);
  const v = z + (vacant ? 0.696 : 1.186) * s;
  if (!vacant) block(u - 0.239, u + 0.239, v - 0.164, v + 0.221, 1.04);
  const yaw = s > 0 ? 0 : pi;
  const width = 0.517;
  contact(u, base + 0.015, v, 0.925, 0.861, 0.782);
  box(u, base + 0.452, v, width, 0.083, 0.412, 0x1d323a, 5, yaw);
  lathe(
    u,
    base,
    v,
    [
      [0.042, 0.055],
      [0.039, 0.263],
      [0.031, 0.276],
      [0.031, 0.39],
      [0.088, 0.416],
    ],
    aluminium,
    8,
  );
  for (let j = 0; j < 5; j++) {
    const a = (j * tau) / 5;
    const dx = Math.sin(a) * 0.225;
    const dz = Math.cos(a) * 0.225;
    box(
      u + dx * 0.45,
      base + 0.104,
      v + dz * 0.45,
      0.032,
      0.037,
      0.223,
      ink,
      5,
      a,
    );
    oval(u + dx, base + 0.048, v + dz, 0.074, 0.089, 0.082, ink, a, 0, 6);
  }
  const back = (a: number, b: number): [number, number, number] => {
    const t = (a - 0.5) * 2;
    return [
      u + s * t * (0.204 + 0.039 * Math.sin(b * 2.9)),
      base + 0.528 + 0.419 * b + 0.032 * b * (1 - t * t),
      v + s * (0.241 - 0.042 * t * t + 0.012 * Math.sin(b * 5)),
    ];
  };
  panel(0x355361, 9, 5, back);
  panel(0x273f48, 9, 5, (a, b) => back(1 - a, b));
  for (const t of [0, 1]) {
    arc(
      [
        [u + s * (t - 0.5) * 0.36, base + 0.421, v + 0.148 * s],
        back(t, 0),
        back(t, 0.48),
        back(t, 1),
      ],
      0.017,
      ink,
      6,
    );
    arc([back(0, t), back(0.5, t), back(1, t)], 0.017, ink, 6);
  }
  if (r === 1) {
    // One woollen coat left on the chair after the last train.
    panel(0x705b48, 9, 6, (a, b) => {
      const [px, py, pz] = back(0.87 - a * 0.81, 0.973 - 0.917 * b);
      const wave = Math.sin(a * 19);
      return [
        px,
        py + 0.032 - 0.302 * b + 0.016 * b * wave,
        pz + s * (0.019 + 0.015 * wave + 0.014 * b),
      ];
    });
    panel(0x916e50, 8, 5, (a, b) => {
      const [px, py, pz] = back(a * 0.813 + 0.06, 0.973);
      return [
        px,
        py + 0.028 + 0.028 * Math.sin(b * pi) + 0.005 * Math.cos(a * 31),
        pz + s * (0.034 - 0.094 * b),
      ];
    });
  }
}

function terminal(
  x: number,
  z: number,
  s: number,
  r: number,
  n: number,
  prints: Prints,
  decals: Decals,
  steam: Steam,
  screens: Screen[],
) {
  const yaw = s > 0 ? 0 : pi;
  const q = z + s * 0.326;
  const top = base + 1.194;
  const bodyColor = n % 5 === 1 ? 0x41535c : ink;
  box(x, top, q, 0.892, 0.539, 0.061, bodyColor);
  box(x, top - 0.243, q + s * 0.033, 0.838, 0.024, 0.009, 0x263640);
  box(x + 0.364 * s, top - 0.243, q + 0.038 * s, 0.035, 0.005, 0.003, 0x82d9c2);
  box(x, base + 0.954, q - 0.044 * s, 0.076, 0.21, 0.058, bodyColor);
  box(x, desk + 0.018, q - 0.019 * s, 0.271, 0.036, 0.239, ink);
  arc(
    [
      [x - 0.187 * s, top - 0.191, q - 0.033 * s],
      [x - 0.203 * s, desk + 0.047, q - 0.176 * s],
      [x - 0.267 * s, desk + 0.028, z + s * 0.068],
      [x - 0.468 * s, desk + 0.008, z + s * 0.077],
    ],
    0.006,
    ink,
    5,
  );
  const kx = x - 0.054 * s;
  const kz = z + s * 0.698;
  contact(kx, desk + 0.002, kz, 0.823, 0.296);
  const kyaw = yaw + 0.046 * Math.sin(n * 3.5);
  box(kx, desk + 0.013, kz, 0.55, 0.026, 0.186, ink, 5, kyaw);
  const keyboard = prints.add(
    decals.keycaps,
    kx,
    desk + 0.028,
    kz,
    0.532,
    0.169,
    kyaw,
    0xb6cbd0,
    -half,
  );
  const mx = x + 0.389 * s;
  const mz = z + s * 0.707;
  box(mx, desk + 0.003, mz, 0.227, 0.005, 0.291, 0x26404d);
  oval(mx, desk + 0.026, mz, 0.082, 0.052, 0.132, ink, yaw - 0.075, 0, 9);
  box(mx, desk + 0.053, mz - 0.021 * s, 0.011, 0.005, 0.032, aluminium);
  arc(
    [
      [mx, desk + 0.018, mz - 0.059 * s],
      [mx - 0.041 * s, desk + 0.029, mz - 0.156 * s],
      [x + 0.22 * s, desk + 0.007, q + 0.154 * s],
      [x + 0.159 * s, desk + 0.017, q - 0.069 * s],
    ],
    0.004,
    ink,
    6,
  );
  const mode = n === 4 ? 3 : r === s ? 1 : r === 0 ? 0 : 2;
  const original = decals.screens[mode];
  const plate = prints.add(
    original,
    x,
    top + 0.006,
    q + s * 0.0326,
    0.852,
    0.487,
    yaw,
  );
  screens.push({
    x,
    z: q,
    side: s,
    plate,
    keyboard,
    original,
    switched: false,
  });
  const side = x - 0.664 * s;
  if (n % 4 === 0 || n % 7 === 1) supper(side, z + 0.681 * s, s, steam);
  else coffee(side, z + 0.699 * s, s, n % 3 === 2, steam);
  if (n % 3 === 1 || n % 5 === 0) shelfFiles(side, z + 0.221 * s, s, n);
  else {
    box(
      side,
      desk + 0.013,
      z + 0.222 * s,
      0.233,
      0.026,
      0.315,
      0xc3c7bd,
      5,
      yaw + 0.127,
    );
    prints.add(
      decals.papers,
      side,
      desk + 0.027,
      z + 0.222 * s,
      0.231,
      0.319,
      yaw + 0.128,
      0x9eb8ba,
      -half,
    );
  }
  const right = x + 0.685 * s;
  if (n === 4) {
    arc(
      [
        [right, desk + 0.002, z + 0.565 * s],
        [right + 0.093 * s, desk + 0.007, z + 0.497 * s],
        [right + 0.025 * s, desk + 0.008, z + 0.451 * s],
        [right - 0.052 * s, desk + 0.004, z + 0.369 * s],
        [right - 0.038 * s, desk + 0.012, z + 0.176 * s],
      ],
      0.006,
      0x386481,
      10,
    );
    prints.add(
      decals.access,
      right,
      desk + 0.006,
      z + 0.638 * s,
      0.103,
      0.155,
      yaw - 0.217,
      0xa4c2c6,
      -half,
    );
  } else {
    box(
      right,
      desk + 0.021,
      z + 0.596 * s,
      0.216,
      0.042,
      0.285,
      0xb7c2b7,
      5,
      yaw - 0.049,
    );
    prints.add(
      decals.papers,
      right,
      desk + 0.045,
      z + 0.58 * s,
      0.201,
      0.269,
      yaw - 0.139,
      0x92aeb1,
      -half,
    );
  }
  if (n === 4) prints.add(
      decals.note,
      x - 0.358 * s,
      top - 0.247,
      q + s * 0.042,
      0.144,
      0.124,
      yaw,
      0xb8c4b4,
      0,
      -0.125,
    );
  if (n % 3 !== 2 && r !== 0) chair(x, z, s, r);
  if (r === 0) pool(x, top + 0.017, q + s * 0.328, 0x59d6fc, 1.52, 2.99);
  else pool(x, top + 0.038, q + s * 0.312, 0x6ecde5, 0.628, 1.31);
}

function workSigns(prints: Prints) {
  const reader = prints.paint(292, 471, (c) => {
    c.fillStyle = "#263744";
    c.fillRect(0, 0, 292, 471);
    c.fillStyle = "#122534";
    c.fillRect(20, 22, 252, 261);
    c.fillStyle = "#a1cfce";
    c.font = `53px ${body}`;
    c.textAlign = "center";
    c.fillText("全勤奖", 146, 115);
    c.font = `bold 61px ${body}`;
    c.fillText("0 元", 146, 217);
    c.strokeStyle = "#648086";
    c.lineWidth = 5;
    for (let i = 0; i < 5; i++) {
      c.beginPath();
      c.arc(150, 395, 15 + 12 * i, pi * 1.2, pi * 1.8);
      c.stroke();
    }
    c.fillStyle = "#7e989a";
    c.fillRect(122, 396, 54, 5);
    c.fillStyle = "#b74635";
    c.fillRect(105, 436, 82, 8);
  });
  const sign = prints.paint(960, 226, (c) => {
    c.fillStyle = "#16343f";
    c.fillRect(0, 0, 960, 226);
    c.strokeStyle = "#7caeb3";
    c.lineWidth = 4;
    c.strokeRect(11, 11, 938, 204);
    c.fillStyle = "#c2eeed";
    c.font = `bold 78px ${body}`;
    c.textAlign = "center";
    c.fillText("← 公司　　　家里 →", 480, 106);
    c.font = `41px ${body}`;
    c.fillStyle = "#a9d5d7";
    c.fillText("打卡后 6 秒，影子将重复你的脚步", 480, 180);
  });
  box(0, base + 2.56, 116.711, 3.24, 0.77, 0.16, ink);
  prints.add(sign, 0, base + 2.535, 116.618, 2.704, 0.636, pi);
  for (const s of [-1, 1]) {
    const x = s * 1.65;
    box(x, base + 1.499, 116.639, 0.411, 0.67, 0.108, ink);
    prints.add(reader, x, base + 1.499, 116.58, 0.397, 0.644, pi);
    box(x, base + 1.881, 116.659, 0.388, 0.029, 0.059, aluminium);
    for (const u of [x - 0.268, x + 0.268]) {
      box(u, base + 1.351, 116.68, 0.018, 2.69, 0.021, aluminium);
    }
    const slogan = prints.paint(1040, 338, (c) => {
      const g = c.createLinearGradient(0, 300, 823, 0);
      g.addColorStop(0, "#183541");
      g.addColorStop(1, "#376476");
      c.fillStyle = g;
      c.fillRect(0, 0, 1040, 338);
      c.fillStyle = "#96bcba";
      c.fillRect(48, 51, 44, 5);
      c.font = `20px ${body}`;
      c.fillText(`企业文化  ／  ${s < 0 ? "01" : "02"}`, 120, 62);
      c.font = `bold 57px ${body}`;
      c.fillStyle = "#d2ded4";
      c.fillText(s < 0 ? "不要把工作带回家" : "公司就是你的家", 52, 163);
      c.font = `32px ${body}`;
      c.fillStyle = "#83b6bc";
      c.fillText(
        s < 0 ? "家庭日  /  正常上班" : "全员冲刺 · 春节值班表",
        56,
        244,
      );
      c.lineWidth = 6;
      for (let j = 0; j < 4; j++) {
        c.beginPath();
        c.arc(941, 178, 86 + j * 26, 0, tau);
        c.strokeStyle = ["#97b9b4", "#789b9b", "#5b8991", "#497e87"][j];
        c.stroke();
      }
    });
    box(s * 6.33, base + 1.717, 127.852, 4.41, 1.473, 0.061, aluminium);
    prints.add(
      slogan,
      s * 6.33,
      base + 1.717,
      127.817,
      4.333,
      1.403,
      pi,
      0xa6cacf,
    );
  }
}

function officeCeiling(prints: Prints) {
  const grille = prints.paint(512, 360, (c) => {
    c.fillStyle = "#789194";
    c.fillRect(0, 0, 512, 360);
    c.fillStyle = "#334b50";
    c.fillRect(19, 20, 474, 320);
    c.strokeStyle = "#597579";
    c.lineWidth = 5;
    for (let i = 0; i < 11; i++) c.strokeRect(36 + 14 * i, 38 + 11 * i, 443 - 28 * i, 284 - 22 * i);
  });
  for (let x = -13.5; x < 15; x += 1.5) box(x, base + 2.983, 120, 0.024, 0.028, 15.86, 0x385059);
  for (let z = 112.72; z < 128; z += 1.46) box(0, base + 2.977, z, 29.84, 0.028, 0.024, 0x3d5057);
  for (const x of [-11.18, -3.77, 3.77, 11.18]) {
    for (const z of [116.249, 123.712]) {
      box(x, base + 2.945, z, 1.24, 0.068, 0.919, 0x748a8d);
      prints.add(grille, x, base + 2.907, z, 1.21, 0.886, 0, 0x8ba1a9, half);
    }
  }
}

export function nightOffice(steam: Steam) {
  const prints = new Prints(4, 4, 464, 272);
  const decals = deskPrints(prints);
  const screens: Screen[] = [];
  let n = 0;
  for (const side of [-1, 1]) {
    const x = side * 5.71;
    for (const z of [116.28, 125.13]) {
      block(x - 2.96, x + 2.96, z - 0.97, z + 0.97, 1.45);
      box(x, base + 0.79, z, 5.83, 0.071, 1.713, 0xb59e7b, 2);
      box(x, base + 1.128, z, 5.85, 0.64, 0.068, 0x315c67);
      box(x, base + 1.462, z, 5.87, 0.034, 0.084, aluminium);
      for (const s of [-1, 1]) {
        box(x, base + 0.742, z + 0.808 * s, 5.833, 0.074, 0.066, aluminium);
        box(x + 2.913 * s, base + 1.137, z, 0.035, 0.643, 0.086, aluminium);
        box(x, base + 0.252, z + 0.138 * s, 5.734, 0.353, 0.054, 0x284852);
        for (const r of [-1, 0, 1]) {
          const u = x + r * 1.93;
          box(u + 0.923 * s, base + 0.393, z, 0.071, 0.778, 1.686, 0x405054);
          terminal(u, z, s, r, n++, prints, decals, steam, screens);
        }
      }
      contact(x, base + 0.013, z, 8.23, 3.78, 0.811);
    }
  }
  workSigns(prints);
  officeCeiling(prints);
  prints.mount();
  const late = secondShift();
  let following = false;
  return (p: Play) => {
    late(p);
    if (p.region !== 5 && !following) return;
    const copy = p.region === 5 ? p.echoes.copies[0] : undefined;
    following = !!copy;
    // When the other you crosses a desk's line of sight, the time clock
    // checks in the same employee twice. This also reads from the centre aisle.
    const age = p.clock - p.side.visit.signedAt;
    for (const seat of screens) {
      const depth = copy ? (copy.z - seat.z) * seat.side : 0;
      const dx = copy ? Math.abs(copy.x - seat.x) : 32;
      const ripple = age - (9 - seat.x) * 0.178;
      const after = p.region === 5 && ripple > 0 && ripple < 2.43;
      const seen = after || (depth > 0.06 && depth < 5.69 && dx < 1.248);
      if (seen !== seat.switched) {
        prints.replace(seat.plate, seen ? decals.screens[4] : seat.original);
        prints.intensity(seat.keyboard, seen ? 1.59 : 1);
        seat.switched = seen;
        if (!seen) prints.intensity(seat.plate, 1);
      }
      if (seen) prints.intensity(
          seat.plate,
          1.09 + 0.41 * (after ? 1 : clamp(1 - dx * 0.881)) + 0.114 * Math.sin(p.clock * 18),
        );
    }
  };
}
