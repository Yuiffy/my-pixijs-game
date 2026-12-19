import { pi } from "./art";
import { dice, gradient, haze, pick, range } from "./reunionCraft";

type Ink = CanvasRenderingContext2D;
type Pigment = string | CanvasGradient;

function wash(c: Ink, trace: string, color: Pigment) {
  c.fillStyle = color;
  c.fill(new Path2D(trace));
}
function line(c: Ink, trace: string, color: Pigment, width: number) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke(new Path2D(trace));
}
function oval(
  c: Ink,
  x: number,
  y: number,
  a: number,
  b: number,
  angle: number,
  color: Pigment,
) {
  c.beginPath();
  c.ellipse(x, y, a, b, angle, 0, pi * 2);
  c.fillStyle = color;
  c.fill();
}
function seal(c: Ink, title: string, x: number, y: number, ink = "#34291feb") {
  c.save();
  c.font = '32px "KaiTi","STKaiti","SimSun",serif';
  c.textAlign = "center";
  c.fillStyle = ink;
  Array.from(title).forEach((s, i) => c.fillText(s, x + range(-1, 1), y + i * 37));
  c.translate(x + 1, y + 149);
  c.rotate(0.026);
  c.fillStyle = "#a73c24";
  c.fillRect(-12, -11, 25, 29);
  c.strokeStyle = "#d9ae70";
  c.strokeRect(-10, -9, 21, 25);
  c.fillStyle = "#ead096";
  c.font = '16px "KaiTi",serif';
  c.fillText("宁", 0, 9);
  c.restore();
}
function carp(
  c: Ink,
  x: number,
  y: number,
  a: number,
  scale: number,
  red: boolean,
) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(scale, scale);
  const ink = red ? "#8c241f" : "#152b2d";
  const tint = red ? "#cca466" : "#d4c290";
  const lower = red ? "#7a331f" : "#18262a";
  const skin = red ? "#cd4525" : "#4d5d56";
  const shine = red ? "#f29a50" : "#a7aa80";
  const fin = c.createLinearGradient(199, 35, 334, 67);
  fin.addColorStop(0, lower);
  fin.addColorStop(0.38, skin);
  fin.addColorStop(1, tint);
  wash(
    c,
    "M192 31Q239 44 259 20Q280-4 344 9Q293 24 284 43Q303 83 353 96Q281 110 258 68Q230 45 201 53Z",
    fin,
  );
  for (let i = 0; i < 8; i++) {
    line(c, `M218 45Q257 47 ${265 + i * 7} ${11 + i * 0.32}`, `${ink}50`, 1.1);
    line(c, `M218 45Q257 55 ${275 + i * 9} ${89 + i * 1.23}`, `${ink}73`, 1);
  }
  wash(
    c,
    "M57 24Q75 86 139 93Q116 81 103 35ZM54 -14Q98 -94 138 -74Q118 -68 101 -14Z",
    fin,
  );
  for (let i = 0; i < 7; i++) {
    line(c, `M69 27Q85 58 ${101 + i * 5} ${78 + i * 2}`, `${tint}77`, 1.4);
    line(c, `M74 -22Q93 -52 ${117 + i * 3} ${-61 - i * 2}`, `${tint}77`, 1.1);
  }
  const body = new Path2D(
    "M-3 0C4 -47 63 -65 132 -41C168 -29 183 22 245 35L242 53C177 64 167 32 122 36C50 57 5 33 -3 0Z",
  );
  const g = c.createLinearGradient(63, -49, 63, 56);
  g.addColorStop(0, lower);
  g.addColorStop(0.37, shine);
  g.addColorStop(0.72, skin);
  g.addColorStop(1, lower);
  c.fillStyle = g;
  c.fill(body);
  c.save();
  c.clip(body);
  if (red) {
    wash(c, "M-3 -23Q17 -43 38 -22Q44 -5 25 6Q31 29 44 41L-8 22Z", "#f1c580");
    wash(c, "M92 -69Q142 -33 112 -4Q130 22 177 -3L168 -58Z", "#efd89f");
    wash(c, "M148 58Q128 23 161 20Q173 23 190 54Z", "#f1c988");
  } else {
    wash(c, "M18 -38Q52 -42 45 -8Q15 -4 34 27Q2 40 -17 16L-11 -52Z", "#c99153");
    wash(c, "M82 -55C116 -17 124 -11 149 -25Q184 -26 167 -57Z", "#c4aa6d");
    wash(c, "M136 46Q148 5 179 21L192 47Z", "#ccb781");
  }
  for (let j = -5; j <= 6; j++) {
    for (let i = 0; i < 16; i++) {
      const u = 60 + i * 12 + Math.abs(j % 2) * 6;
      const v = j * 8 - 10 + Math.max(0, u - 116) * 0.46;
      c.beginPath();
      c.ellipse(u, v, 10, 7, 0.0022 * u, -1.19, 1.17);
      c.strokeStyle = i % 4 === 0 ? `${tint}93` : `${ink}97`;
      c.lineWidth = 0.97;
      c.stroke();
    }
  }
  wash(c, "M73 -14Q125 -26 172 10L138 6L129 -2L101 -1Z", `${ink}ae`);
  line(c, "M40 -30C55 -27 61 8 44 31", ink, 3.3);
  line(c, "M44 -29C57 -17 64 11 48 32", shine, 1.3);
  c.restore();
  for (const s of [-1, 1]) {
    oval(c, 21, 22 * s, 6.9, 5.6, -0.54 * s, tint);
    oval(c, 19, 22 * s, 4.1, 4.4, -0.54 * s, "#171d23");
    oval(c, 18, 21 * s, 1.47, 1.4, 0, "#ecd69a");
    line(c, `M2 ${s * 4}Q-22 ${s * 11} -24 ${s * 31}`, ink, 1.5);
  }
  c.strokeStyle = ink;
  c.lineWidth = 1.6;
  c.stroke(body);
  c.restore();
}
function lily(c: Ink, x: number, y: number, r: number, angle: number) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(r, r * 0.73);
  const g = c.createRadialGradient(-0.01, 0.06, 0.03, 0, 0, 0.97);
  g.addColorStop(0, "#9c9c59");
  g.addColorStop(0.53, "#567252");
  g.addColorStop(1, "#2a5141");
  c.beginPath();
  c.moveTo(0, 0);
  for (let i = 0; i < 87; i++) {
    const t = i * 0.066;
    const k = 0.96 + Math.sin(8 * t) * 0.08 + dice() * 0.04;
    c.lineTo(k * Math.cos(t), k * Math.sin(t));
  }
  c.closePath();
  c.fillStyle = g;
  c.fill();
  for (let i = 0; i < 16; i++) {
    const t = i * 0.355;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(
      0.41 * Math.cos(t + 0.22),
      0.41 * Math.sin(t + 0.22),
      0.87 * Math.cos(t),
      0.87 * Math.sin(t),
    );
    c.lineWidth = 0.011;
    c.strokeStyle = "#d3b66675";
    c.stroke();
  }
  c.restore();
}
function koi(c: Ink) {
  gradient(
    c,
    0,
    0,
    896,
    512,
    ["#21413f", "#45614e", "#688062", "#3f584a", "#2f4540"],
    true,
  );
  oval(c, 434, 245, 213, 213, 0, "#dcc080");
  haze(c, 463, 227, 144, "#f6dfa188");
  for (let i = 0; i < 360; i++) {
    const h = range(4, 505);
    c.fillStyle = pick(["#c2c77f27", "#c7b87859", "#1c3d4337"]);
    c.fillRect(range(-4, 881), h, range(5, 88), range(0.5, 2.6));
  }
  for (const [x, y, r] of [
    [219, 141, 63],
    [533, 288, 68],
    [731, 357, 132],
    [274, 345, 93],
  ]) {
    for (let j = 0; j < 5; j++) {
      c.strokeStyle = "#d0b87c90";
      c.lineWidth = 1.07;
      c.beginPath();
      c.ellipse(
        x,
        y,
        r + j * 12,
        r * 0.51 + j * 6,
        0.057,
        0.42 + j * 0.09,
        5.23 - j * 0.021,
      );
      c.stroke();
    }
  }
  for (const a of [
    [75, 73, 112, 0.52],
    [194, 32, 75, 0.19],
    [52, 203, 95, 0.84],
    [841, 438, 131, -0.43],
    [698, 453, 78, -1.17],
    [767, 346, 82, 0.37],
  ]) {
    lily(c, a[0], a[1], a[2], a[3]);
  }
  carp(c, 242, 177, -0.24, 1.18, true);
  carp(c, 653, 323, pi - 0.276, 1.04, false);
  for (let i = 0; i < 29; i++) {
    const x = range(84, 823);
    const y = i % 2 ? range(44, 99) : range(413, 497);
    oval(
      c,
      x,
      y,
      range(2, 7),
      range(4, 11),
      range(-1, 1),
      pick(["#ae3c26", "#ecbc88", "#da8b66"]),
    );
  }
  seal(c, "年年有余", 768, 97, "#f8d69e");
}

function feather(c: Ink, x: number, y: number, a: number, r: number) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(r, r);
  const color = pick(["#2c483b", "#3c5642", "#4c6344", "#65704a"]);
  wash(c, "M0 0C20 -29 47 -41 111 -5Q92 -7 78 13C48 37 29 16 0 0Z", color);
  line(c, "M8 0Q58 -18 101 -6", "#c7a763a6", 1.21);
  for (let i = 0; i < 5; i++) {
    line(c, `M${15 + i * 11} -4l19 -16`, "#998354b6", 0.9);
    line(c, `M${16 + i * 11} -4l21 13`, "#c1a96e69", 1.21);
  }
  c.restore();
}
function bloom(c: Ink, x: number, y: number, r: number, pale: boolean) {
  c.save();
  c.translate(x, y);
  c.scale(r, r * 0.9);
  c.rotate(range(-1, 1));
  for (let i = 0; i < 4; i++) {
    const n = 14 - i * 2;
    for (let j = 0; j < n; j++) {
      c.save();
      c.rotate((j * 2 * pi) / n + 0.19 * i + range(-0.08, 0.12));
      const scale = (1 - 0.163 * i) * range(0.86, 1.08);
      c.scale(scale, scale);
      const g = c.createLinearGradient(0, -25, 0, -123);
      g.addColorStop(0, pale ? "#864037" : "#67201e");
      g.addColorStop(0.63, pale ? "#d99e75" : "#b63d2a");
      g.addColorStop(1, pale ? "#f8dbad" : "#e6905e");
      const p =
        "M1 -14C-64 -50 -45 -123 -16 -109Q-7 -128 2 -116Q7 -129 19 -116C53 -97 26 -38 1 -14Z";
      wash(c, p, g);
      line(c, p, pale ? "#f8dbab90" : "#eca46590", 1.61);
      for (const q of [-1, 1]) {
        line(c, `M0 -33Q${q * 19} -52 ${q * 16} -92`, "#681b1d50", 1);
      }
      c.restore();
    }
  }
  oval(c, 0, 0, 23, 21, 0, "#8a3223");
  for (let j = 0; j < 54; j++) {
    const t = j * 2.399;
    const s = range(5, 35);
    oval(
      c,
      s * Math.cos(t),
      s * Math.sin(t),
      range(2.1, 5.2),
      1.97,
      t,
      pick(["#f1c767", "#d98442", "#f2d181"]),
    );
  }
  c.restore();
}
function peony(c: Ink) {
  gradient(
    c,
    0,
    0,
    896,
    512,
    ["#996743", "#d3a565", "#edd29b", "#cca16a", "#a07249"],
    true,
  );
  wash(
    c,
    "M-26 383Q57 388 183 328L333 314L502 185L344 324L191 345L71 422L-8 465Z",
    "#3a372b",
  );
  line(c, "M114 387Q288 297 439 337T689 218", "#493923", 13);
  line(
    c,
    "M206 333Q227 233 129 98M392 324Q507 317 616 115M69 379Q99 287 215 256",
    "#493923",
    8,
  );
  line(c, "M474 331Q597 416 673 393M582 246Q719 246 771 150", "#333626", 4.5);
  for (const [x, y, a] of [
    [191, 333, -2.44],
    [268, 251, -1.08],
    [131, 302, -2.11],
    [193, 232, -2.9],
    [199, 200, -1.82],
    [295, 244, 0.14],
    [360, 327, 0.95],
    [467, 332, 0.92],
    [567, 326, 1.01],
    [615, 192, -1.04],
    [662, 234, -0.14],
    [573, 354, 0.43],
    [512, 308, -1.61],
    [478, 209, -1.14],
    [318, 327, 1.98],
  ]) {
    for (const q of [-1, 0, 1]) {
      feather(c, x, y, a + 0.48 * q, range(0.67, 1.13));
    }
  }
  bloom(c, 151, 127, 0.57, true);
  bloom(c, 216, 299, 0.81, false);
  bloom(c, 376, 186, 1.15, false);
  bloom(c, 583, 295, 1.021, true);
  bloom(c, 679, 115, 0.55, false);
  for (let i = 0; i < 19; i++) {
    const x = range(263, 751);
    oval(
      c,
      x,
      range(391, 475),
      range(4, 8),
      range(7, 15),
      range(-1, 1),
      pick(["#e6bb83", "#b73327", "#892420"]),
    );
  }
  seal(c, "花开富贵", 799, 121);
}
function crane(
  c: Ink,
  x: number,
  y: number,
  s: number,
  mirror: boolean,
  preen: boolean,
) {
  c.save();
  c.translate(x, y);
  c.scale(mirror ? -s : s, s);
  line(
    c,
    "M-4 24L-10 76L-1 140L-18 145M-1 140L23 139M13 23L28 72L22 136L47 139M22 136L13 144",
    "#332c27",
    5.2,
  );
  oval(c, -10, 76, 5.4, 6.8, 0, "#3b2e2a");
  oval(c, 28, 72, 4.6, 7, 0, "#392f2d");
  const neck = preen
    ? "M55 -16C112 -129 44 -148 -14 -67"
    : "M52 -11C114 -73 29 -160 100 -191";
  line(c, neck, "#272a28", 21);
  line(c, neck, "#3a3c34", 13);
  c.translate(-6, -3);
  line(c, neck, "#e4d3a9", 5);
  c.translate(6, 3);
  const g = c.createLinearGradient(-26, -64, -7, 45);
  g.addColorStop(0, "#faf0ce");
  g.addColorStop(0.61, "#ecd8ae");
  g.addColorStop(1, "#b79571");
  wash(c, "M-104 4Q-71 -57 15 -49Q117 -41 43 28Q-6 56 -55 19Z", g);
  wash(
    c,
    "M-114 38Q-129 12 -71 -21Q-40 -24 -5 -5Q-22 43 -75 46L-57 29L-103 55L-79 20Z",
    "#272d2a",
  );
  wash(c, "M-87 -11Q-38 -68 35 -31Q57 4 -18 17L-3 6L-43 12L-27 1L-65 6Z", g);
  for (let i = 0; i < 6; i++) {
    line(c, `M20 -26Q-23 -37 ${-37 - i * 6} ${4 - i * 3}`, "#c4a47687", 1.8);
  }
  c.translate(preen ? -12 : 102, preen ? -67 : -191);
  c.rotate(preen ? 2.7 : 0.03);
  oval(c, 0, 0, 18, 11, 0, "#292c28");
  wash(c, "M8 -5L86 2L11 4Z", "#9d642b");
  line(c, "M14 0L82 2", "#282c26", 1.21);
  oval(c, -3, -7, 12, 6, 0, "#b92b1d");
  oval(c, 6, 0, 2, 2, 0, "#d8bd74");
  c.restore();
}
function cranes(c: Ink) {
  gradient(
    c,
    0,
    0,
    896,
    512,
    ["#5a5347", "#c19460", "#ddbd81", "#dfac70", "#574333"],
    true,
  );
  oval(c, 519, 159, 108, 108, 0, "#f4dda2");
  haze(c, 518, 162, 198, "#fae5a977");
  for (let j = 0; j < 4; j++) {
    const y = 231 + 43 * j;
    c.beginPath();
    c.moveTo(-2, 493);
    for (let x = 0; x < 902; x += 3) {
      c.lineTo(
        x,
        y +
          49 * Math.sin(x * 0.009 + j) +
          31 * Math.sin(x * 0.0045 - 1.5 * j) +
          11 * Math.sin(x * 0.052) +
          range(-2, 2),
      );
    }
    c.lineTo(902, 513);
    c.closePath();
    c.fillStyle = ["#a87b4b", "#895d38", "#605639", "#374f41"][j];
    c.fill();
    gradient(c, 0, y - 38, 896, 112, ["#db966200", "#dfb473d8"], true);
  }
  gradient(c, 0, 336, 896, 176, ["#b68b56", "#e8c07d", "#473d30"], true);
  for (let i = 0; i < 420; i++) {
    c.fillStyle = pick(["#f5dc962b", "#67423238", "#a2673947"]);
    c.fillRect(
      range(-10, 865),
      range(344, 488),
      range(17, 51),
      range(0.5, 1.6),
    );
  }
  for (let j = 0; j < 3; j++) {
    for (let k = 0; k < 21; k++) {
      const x = [108, 716, 193][j] + range(-75, 76);
      const y = range(397, 498);
      const dx = range(-35, 75);
      const dy = range(51, 215);
      const c1 = pick(["#645234", "#334635", "#614632"]);
      line(c, `M${x} ${y}q${dx} -102 ${dx} ${-dy}`, c1, range(1, 3.53));
      oval(c, x + dx, y - dy, range(1.9, 4.6), range(9, 27), dx * 0.003, c1);
    }
  }
  crane(c, 376, 273, 1.02, false, false);
  crane(c, 558, 281, 0.797, true, true);
  seal(c, "岁岁平安", 104, 91);
}
function river(c: Ink, W: number, H: number, variant: number) {
  gradient(c, 0, 0, W, H, ["#916546", "#e2b778", "#d7a76a", "#886548"], true);
  const sunX = variant === 0 ? 645 : 274;
  c.fillStyle = "#b6502d";
  c.beginPath();
  c.arc(sunX, 128, 58, 0, 2 * pi);
  c.fill();
  haze(c, sunX, 134, 94, "#edb86d33");
  const inks = [
    "#bd8650",
    "#906f47",
    "#796042",
    "#454e39",
    "#334434",
    "#283635",
  ];
  for (let i = 0; i < 6; i++) {
    const y = 228 + i * 41;
    const off = dice() * 5;
    const k = i + 3;
    const silhouette = (x: number) => {
      const u = x / W;
      const m =
        Math.sin(k * 0.61 * u + off) +
        Math.sin(k * 2.72 * u + off) * 0.63 +
        Math.cos(37 * u + 1.44) * 0.28;
      const breathing = 1 - 0.815 * Math.exp(-((u - 0.553) ** 2) / 0.021);
      return (
        y -
        breathing * (68 + 57 * m) -
        Math.sin(x * 0.04) * 4 -
        Math.cos(x * 0.287) * 1.832 -
        Math.sin(x * 1.177)
      );
    };
    c.beginPath();
    c.moveTo(0, y + 87);
    for (let x = 0; x <= W; x += 2) c.lineTo(x, silhouette(x));
    c.lineTo(W, y + 113);
    c.closePath();
    c.fillStyle = inks[i];
    c.fill();
    for (let j = 0; j < 29; j++) {
      const x = dice() * W;
      const treeY = silhouette(x);
      const scaleY = range(5, 15);
      c.fillStyle = inks[i];
      c.fillRect(x, treeY - scaleY, 1.33, scaleY + 3);
      for (const a of [-1, 1]) {
        c.beginPath();
        c.ellipse(
          x + a * 3,
          treeY - scaleY * 0.89,
          range(3, 7.52),
          2.4,
          a * 0.147,
          0,
          2 * pi,
        );
        c.fill();
      }
    }
    gradient(c, 0, y - 81, W, 136, ["#edcb8700", "#dca769ad"], true);
  }
  const water = 395;
  gradient(c, 0, water, W, H - water, ["#91764f", "#69543a", "#343f35"], true);
  for (let i = 0; i < 730; i++) {
    const x = dice() * W;
    const y = dice() * (H - water) + water;
    c.fillStyle = pick(["#f6d68d22", "#362a2228", "#ddd77a33"]);
    c.fillRect(x, y, range(8, 107), 0.5 + dice() * 1.5);
  }
  function sail(x: number, y: number, s: number) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.fillStyle = "#41372d";
    c.beginPath();
    c.moveTo(-54, -12);
    c.lineTo(38, -7);
    c.lineTo(56, -14);
    c.lineTo(38, 1);
    c.lineTo(-34, 1);
    c.closePath();
    c.fill();
    c.fillRect(3, -97, 2.65, 92);
    c.fillStyle = "#8c3020";
    c.beginPath();
    c.moveTo(1, -91);
    c.quadraticCurveTo(-35, -63, -33, -22);
    c.lineTo(1, -14);
    c.closePath();
    c.fill();
    c.fillStyle = "#dea75a";
    c.beginPath();
    c.moveTo(7, -78);
    c.lineTo(24, -22);
    c.lineTo(7, -14);
    c.closePath();
    c.fill();
    for (let n = 0; n < 9; n++) {
      c.fillStyle = n % 2 ? "#e1bc7216" : "#54281b4a";
      c.fillRect(-24 + range(-11, 18), 5 * n + 3, 24 + dice() * 26, 2.21);
    }
    c.restore();
  }
  sail(470, 442, 0.647);
  sail(565, 416, 0.36);
  // Angled twigs, clustered plum blossom and a cinnabar print.
  function shoot(
    x: number,
    y: number,
    r: number,
    len: number,
    heading: number,
    n: number,
  ) {
    const X = x + Math.cos(heading) * len;
    const Y = y + Math.sin(heading) * len;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(X, Y);
    c.lineWidth = r;
    c.strokeStyle = "#382e25";
    c.stroke();
    if (n === 0) {
      for (let i = 0; i < 5; i++) {
        const px = X + range(-17, 17);
        const py = Y + range(-13, 11);
        c.fillStyle = pick(["#921f1c", "#b34321", "#ca5d3b", "#d49365"]);
        c.beginPath();
        c.arc(px, py, range(3, 6), 0, pi * 2);
        c.fill();
        c.fillStyle = "#efc173";
        c.fillRect(px, py, 1.9, 2.1);
      }
      return;
    }
    shoot(
      X,
      Y,
      Math.max(1.21, r * 0.711),
      len * range(0.67, 0.865),
      heading + range(-0.315, 0.294),
      n - 1,
    );
    shoot(
      X,
      Y,
      Math.max(0.77, r * 0.52),
      len * range(0.494, 0.798),
      heading + range(0.242, 0.898) * (n % 2 ? 1 : -1),
      n - 1,
    );
  }
  c.save();
  if (variant % 2) {
    c.translate(W, 0);
    c.scale(-1, 1);
  }
  shoot(-15, 98, 13.5, 107, 0.062, 5);
  shoot(98, 106, 7.5, 81, 0.983, 4);
  c.restore();
  c.fillStyle = "#932f22";
  c.fillRect(W - 54, 61, 25, 27);
  c.strokeStyle = "#d4c082";
  c.lineWidth = 1.42;
  c.strokeRect(W - 51, 65, 17, 18);
  c.fillStyle = "#ddb57c";
  c.font = "bold 14px serif";
  c.fillText("春", W - 49, 79);
}
export function festivePanel(c: Ink, variant: number) {
  c.save();
  c.lineCap = "round";
  if (variant < 2) river(c, 896, 512, variant);
  else if (variant === 2) peony(c);
  else if (variant === 3) cranes(c);
  else {
    koi(c);
  }
  c.restore();
}

// Two print runs from the same gift shop. The little brass eyelets are
// aligned with the actual cord ends. Canvas size is 256 by 352.
export function giftWrap(c: Ink, red: boolean) {
  const foil = c.createLinearGradient(22, 0, 213, 326);
  [
    red ? "#b37835" : "#915a2e",
    red ? "#f1cc86" : "#68331d",
    red ? "#dca862" : "#9a4f27",
  ].forEach((tone, i) => foil.addColorStop(i * 0.5, tone));
  gradient(
    c,
    0,
    0,
    256,
    352,
    red
      ? ["#732218", "#8c281f", "#721611", "#5a1511"]
      : ["#91613b", "#b78048", "#ad7542", "#85512a"],
  );
  c.save();
  c.lineCap = "round";
  c.strokeStyle = foil;
  c.lineWidth = 1.5;
  c.strokeRect(9, 10, 238, 332);
  for (const x of [72, 184]) {
    oval(c, x, 36, 7, 7, 0, foil);
    oval(c, x, 36, 4, 4, 0, "#381811");
  }
  for (let i = 0; i < 2; i++) {
    c.save();
    if (i === 1) {
      c.translate(256, 352);
      c.rotate(pi);
    }
    line(
      c,
      "M-9 48Q45 97 107 68M14 65L35 28M60 75L88 97M15 64L22 146",
      foil,
      2.2,
    );
    for (const [x, y, r] of [
      [35, 28, 10],
      [19, 89, 16],
      [22, 146, 9],
      [68, 77, 8],
      [88, 97, 14],
      [107, 68, 9],
    ]) {
      oval(c, x, y, r * 0.31, r * 0.31, 0, "#edc990");
      for (let j = 0; j < 5; j++) {
        const a = j * 0.4 * pi + 0.37;
        oval(
          c,
          x + Math.sin(a) * r * 0.65,
          y + Math.cos(a) * r * 0.65,
          r * 0.428,
          r * 0.554,
          -a,
          foil,
        );
      }
    }
    c.restore();
  }
  c.fillStyle = foil;
  c.font = 'bold 65px "KaiTi","STKaiti","SimSun",serif';
  c.textAlign = "center";
  c.fillText(red ? "春" : "团", 128, 169);
  c.fillText(red ? "礼" : "圆", 128, 240);
  c.strokeRect(171, 199, 22, 33);
  c.font = '14px "SimSun",serif';
  c.fillText("如", 182, 213);
  c.fillText("意", 182, 228);
  c.globalAlpha = 0.47;
  for (const r of [90, 96]) {
    c.beginPath();
    c.arc(128, 183, r, -1.711, 1.61);
    c.arc(128, 183, r, 1.77, 4.48);
    c.stroke();
  }
  c.restore();
}
