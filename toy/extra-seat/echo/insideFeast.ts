import { box, half, pi, pool } from "./art";
import { shifts, shiftDisplay } from "./plan";
import { arc, base, panel, Prints, tau } from "./insideCraft";

const rosewood = 0x5c2c22;
const bronze = 0xb47e3a;
const silk = 0x992117;

function rosette(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
  c.save();
  c.translate(x, y);
  c.scale(r / 60, r / 60);
  c.strokeStyle = "#e6ab62";
  c.lineWidth = 1.16;
  for (let i = 0; i < 12; i++) {
    c.rotate(tau / 12);
    c.beginPath();
    c.moveTo(0, -15);
    c.bezierCurveTo(-26, -37, -6, -48, 0, -62);
    c.bezierCurveTo(6, -48, 26, -37, 0, -15);
    c.stroke();
    c.beginPath();
    c.ellipse(0, -39, 3, 11, 0, 0, tau);
    c.stroke();
  }
  c.beginPath();
  c.arc(0, 0, 14, 0, tau);
  c.stroke();
  c.restore();
}

function brocade(c: CanvasRenderingContext2D, w: number, h: number) {
  const cloth = c.createRadialGradient(
    w * 0.5,
    h * 0.5,
    10,
    w * 0.5,
    h * 0.7,
    w * 0.61,
  );
  cloth.addColorStop(0, "#a42f20");
  cloth.addColorStop(1, "#550e0d");
  c.fillStyle = cloth;
  c.fillRect(0, 0, w, h);
  c.lineWidth = 1.5;
  c.strokeStyle = "#de9f55";
  c.strokeRect(13, 13, w - 26, h - 26);
  c.strokeRect(20, 20, w - 40, h - 40);
  for (let i = 0; i < 4; i++) {
    c.save();
    c.translate(i % 2 ? 20 : w - 20, i < 2 ? 20 : h - 20);
    c.scale(i % 2 ? 1 : -1, i < 2 ? 1 : -1);
    c.strokeRect(0, 0, 46, 24);
    c.strokeRect(0, 0, 24, 46);
    c.strokeRect(10, 10, 47, 47);
    c.restore();
  }
}
function headTable(prints: Prints, s: number) {
  const title = s > 0 ? "周 府 喜 宴" : "早 生 贵 子";
  const details =
    s > 0 ? "新郎　周宁　　　新娘　______" : "家长专场　·　预留三人";
  return prints.paint(977, 439, (c) => {
    brocade(c, 977, 439);
    c.globalAlpha = 0.366;
    rosette(c, 99, 372, 163);
    rosette(c, 908, 75, 143);
    rosette(c, 76, 123, 53);
    rosette(c, 846, 353, 48);
    c.globalAlpha = 1;
    c.textAlign = "center";
    c.fillStyle = "#ffe4a3";
    c.font = "bold 116px KaiTi, serif";
    c.fillText(title, 488, 222);
    c.font = "39px Microsoft YaHei";
    c.fillStyle = "#f4c785";
    c.fillText(details, 488, 328);
    c.fillRect(311, 257, 355, 2);
  });
}
function sideDoor(prints: Prints) {
  return prints.paint(721, 425, (c) => {
    brocade(c, 721, 425);
    c.globalAlpha = 0.49;
    rosette(c, 120, 111, 101);
    rosette(c, 573, 341, 93);
    c.globalAlpha = 1;
    c.strokeStyle = "#ebac57";
    c.lineWidth = 4;
    c.beginPath();
    c.arc(360, 172, 121, 0, tau);
    c.stroke();
    c.fillStyle = "#ffda8f";
    c.textAlign = "center";
    c.font = "bold 161px KaiTi, serif";
    c.fillText("囍", 360, 227);
    c.font = "39px KaiTi, serif";
    c.fillText("等 你 回 来 开 席", 360, 366);
  });
}
function invitation(prints: Prints) {
  return prints.paint(976, 200, (c) => {
    brocade(c, 976, 200);
    c.textAlign = "center";
    c.fillStyle = "#fee5b9";
    c.font = "bold 58px Microsoft YaHei";
    c.fillText(shiftDisplay[1].map(id => shifts[1][id].name).join("　　·　　"), 488, 90);
    c.font = "35px Microsoft YaHei";
    c.fillText("周宁先生，请务必同时到场", 488, 152);
  });
}
function lattice(prints: Prints) {
  return prints.paint(436, 325, (c) => {
    const wash = c.createLinearGradient(0, 0, 0, 325);
    wash.addColorStop(0, "#421916");
    wash.addColorStop(0.42, "#94432e");
    wash.addColorStop(1, "#532122");
    c.fillStyle = wash;
    c.fillRect(0, 0, 436, 325);
    c.lineWidth = 4;
    c.strokeStyle = "#b36e36";
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 6; i++) {
        const x = i * 76 + 27;
        const y = j * 76 + 45;
        c.strokeRect(x - 11, y - 11, 22, 22);
        c.beginPath();
        c.moveTo(x - 38, y);
        c.lineTo(x - 11, y);
        c.moveTo(x + 11, y);
        c.lineTo(x + 38, y);
        c.moveTo(x, y - 38);
        c.lineTo(x, y - 11);
        c.moveTo(x, y + 11);
        c.lineTo(x, y + 38);
        c.stroke();
      }
    }
    c.fillStyle = "#66241c";
    c.beginPath();
    c.arc(218, 159, 96, 0, tau);
    c.fill();
    c.strokeStyle = "#d5904a";
    c.beginPath();
    c.arc(218, 159, 98, 0, tau);
    c.stroke();
    rosette(c, 218, 159, 82);
  });
}
function runner(prints: Prints) {
  return prints.paint(389, 494, (c) => {
    c.fillStyle = "#8d221b";
    c.fillRect(0, 0, 389, 494);
    c.fillStyle = "#c3874d";
    for (const x of [9, 17, 372, 380]) c.fillRect(x, 0, 2, 494);
    c.globalAlpha = 0.327;
    for (let j = 0; j < 6; j++) {
      rosette(c, 51, j * 82 + 40, 31);
      rosette(c, 338, j * 82 + 40, 31);
    }
  });
}

function swag(x: number, facing: number) {
  const z = 145.692;
  const shape = (a: number, b: number): [number, number, number] => {
    const d = a * 2 - 1;
    const arch = 1 - d * d;
    const h = 2.977 - (0.196 + 0.231 * arch) * b;
    return [
      x + d * 3.372,
      base + h,
      z - 0.026 * Math.sin(77 * a) - 0.078 * Math.sin(b * 3 * pi + 0.17 * arch),
    ];
  };
  panel(silk, 42, 9, shape);
  panel(bronze, 42, 1, (a, b) => {
    const [px, h, pz] = shape(a, 0.935 + 0.035 * b);
    return [px, h, pz - 0.006];
  });
  for (const s of [-1, 1]) {
    const u = x + 3.051 * s;
    panel(0x86241d, 21, 8, (a, b) => {
      const pinch = Math.sin(pi * b) ** 4;
      const w = (a - 0.5) * (0.672 - 0.466 * pinch);
      return [
        u + w + facing * 0.147 * pinch,
        base + 2.929 - 2.651 * b,
        z - 0.072 * Math.cos(a * 31.41) - 0.026 * Math.cos(7 * b),
      ];
    });
    box(
      u + facing * 0.147,
      base + 1.604,
      z - 0.063,
      0.269,
      0.091,
      0.054,
      bronze,
    );
    arc(
      [
        [u + 0.131 * facing, base + 1.62, z - 0.117],
        [u + 0.194 * facing, base + 1.458, z - 0.125],
        [u + 0.229 * facing, base + 1.329, z - 0.124],
      ],
      0.014,
      bronze,
      5,
    );
  }
  pool(x, base + 2.424, z - 0.542, 0xffbc73, 1.44, 3.47);
}

export function weddingRoom() {
  const prints = new Prints(3, 2, 694, 324);
  const aisle = runner(prints);
  const screen = lattice(prints);
  const side = sideDoor(prints);
  const sign = invitation(prints);
  // A first arrival and a resumed banquet both start inside the door.
  const entrance = 132.84;
  for (const s of [-1, 1]) {
    const x = 6.49 * s;
    const yaw = -s * half;
    const title = headTable(prints, s);
    box(x, base + 1.664, 145.838, 5.026, 2.296, 0.091, rosewood, 2);
    prints.add(title, x, base + 1.664, 145.783, 4.92, 2.217, pi, 0xe0b37c);
    swag(x, s);
    // The sides stop short of the two doors to the nursery.
    box(s * 14.823, base + 1.667, 135.816, 0.087, 2.089, 3.671, rosewood, 2);
    prints.add(
      side,
      s * 14.775,
      base + 1.667,
      135.816,
      3.537,
      2.011,
      yaw,
      0xd68f67,
    );
    box(8.246 * s, base + 1.51, 128.149, 13.127, 2.943, 0.062, rosewood, 2);
    for (let j = 0; j < 5; j++) {
      const q = s * (3.012 + j * 2.611);
      box(q, base + 1.725, 128.192, 2.51, 1.953, 0.051, 0x855331, 2);
      prints.add(screen, q, base + 1.725, 128.224, 2.442, 1.864, 0, 0xa16141);
      box(q, base + 0.409, 128.211, 2.497, 0.716, 0.068, 0x58251e, 2);
    }
    box(8.246 * s, base + 0.805, 128.235, 13.127, 0.042, 0.054, bronze);
    box(s * 1.794, base + 2.857, entrance, 0.022, 0.269, 0.022, bronze);
  }
  box(0, base + 2.505, entrance, 4.126, 0.823, 0.09, rosewood);
  prints.add(sign, 0, base + 2.505, entrance - 0.05, 4.047, 0.796, pi, 0xffdfae);
  for (let i = 0; i < 5; i++) prints.add(
      aisle,
      0,
      base + 0.006,
      129.863 + i * 3.57,
      2.786,
      3.574,
      0,
      0xbb7055,
      -half,
    );
  // Branches leading away from the central aisle reveal the other two
  // places even with the HUD hidden and before anyone sits down.
  for (const edge of [-1, 1]) for (let j = 0; j < 3; j++) {
    prints.add(aisle, edge * (2.643 + j * 2.509), base + 0.008, 135, 1.417, 2.512, edge * half, 0xb47255, -half);
  }
  for (let i = -2; i <= 2; i++) box(i * 6, base + 2.942, 137, 0.188, 0.112, 17.818, rosewood, 2);
  for (const z of [131.3, 136.15, 139.11, 144.54]) {
    box(0, base + 2.905, z, 29.831, 0.098, 0.127, rosewood, 2);
    box(0, base + 2.849, z, 29.831, 0.023, 0.054, bronze);
  }
  prints.mount();
}
