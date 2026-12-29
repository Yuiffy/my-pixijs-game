import { pi } from "./art";
import { gallery } from "./datePrints";
import { dateWalls, riverX } from "./datePlan";
import {
  Kit,
  lamp,
  metal,
  palette as p,
  paving,
  plaster,
  cloth,
  wood,
  galleryWall,
  carpet,
} from "./dateKit";
import type { Pane } from "./dateSky";
import { teaGallery } from "./dateTeaGallery";

const half = pi / 2;
const center = riverX;
function deck(k: Kit) {
  k.box(center, -0.12, 26, 44.3, 0.24, 40.1, 0x909497, paving);
  for (const z of [2.5, 47.5, 79.5]) k.box(center, -0.129, z, 6.6, 0.25, z < 4 ? 7.35 : 3.29, 0x9a9c93, paving);
  k.box(center, -0.129, 63.5, 15.2, 0.25, 29.26, 0x998e7d, paving);
  k.box(center, 3.97, 63.5, 15.2, 0.26, 29.26, 0x93796a, plaster);
  k.box(center, 3.97, 79.55, 6.56, 0.26, 3.44, p.charcoal, plaster);
  for (const s of [-1, 1]) {
    const x = sideX(s);
    for (const offset of [3.06, 3.19]) {
      k.box(x(offset), 0.003, 22.5, 0.046, 0.006, 46.73, p.brass, metal);
      k.box(x(offset), 0.003, 47.45, 0.056, 0.006, 2.97, p.brass, metal);
    }
    for (const m of [6.5, 16.5, 21.72]) {
      k.box(x(m), 0.007, 26, 0.132, 0.012, 39.86, p.iron, metal);
      for (const l of [-1, 1]) k.box(x(m) + l * 0.036, 0.016, 26, 0.012, 0.012, 39.86, p.zinc, metal);
    }
    for (const m of [9.78, 13.18, 18.4, 20.9]) {
      k.box(x(m), 0.008, 26, 0.036, 0.012, 39.86, p.brass, metal);
    }
    for (const z of [13.51, 14.49, 33.07, 34.08, 42.71, 44.14]) {
      k.box(x(12.49), 0.008, z, 18.76, 0.01, 0.035, p.brass, metal);
    }
    // Terrace inlaid glass lights are flush with the stone.
    for (let i = 0; i < 13; i++) {
      const z = 7.2 + i * 3.08;
      k.box(x(3.12), 0.012, z, 0.075, 0.024, 0.4, p.cream, lamp);
      k.glow(x(3.12), 0.086, z, p.lantern, 0.57, 0.17, 0.14);
    }
    for (const z of [52, 56.6, 62.1, 67.4, 74.2]) {
      k.light(x(4.2), z, 0xffbf7e, 5.8, 0.85);
      k.light(x(6.88), z, 0xfb7344, 3.4, 0.47);
      k.cyl(x(4.2), 3.82, z, 0.18, 0.06, p.iron, metal);
      k.cyl(x(4.2), 3.78, z, 0.137, 0.03, p.cream, lamp);
      k.glow(x(4.2), 3.71, z, p.cream, 1.13, 0.63, 0.26);
    }
    for (let i = 0; i < 12; i++) {
      const z = 50.35 + i * 2.38;
      k.box(x(4.33), 3.76, z, 6.5, 0.16, 0.132, p.rosewood, wood);
    }
    k.box(x(1.172), 3.75, 63.29, 0.15, 0.16, 28.57, p.brass, metal);
    k.box(x(1.19), 3.636, 63.29, 0.046, 0.02, 28.57, p.cream, lamp);
  }
  for (let i = 0; i < 6; i++) {
    const z = 51 + i * 4.9;
    k.light(center, z, 0xfcc88a, 5.3, 0.6);
    k.box(center, 3.82, z, 1.76, 0.047, 0.27, p.cream, lamp);
    k.glow(center, 3.748, z, p.lantern, 3.31, 0.61, 0.24);
  }
  for (const z of [61.76, 67.37, 73.48]) {
    k.box(center, 0.003, z, z > 70 ? 8.52 : 11.34, 0.014, 2.69, 0xffffff, carpet);
  }
  k.light(center, 80, 0xffbf8c, 3.53, 0.42);
  for (const z of [11, 56]) {
    k.light(center + 2.15, z, 0xffb772, 4.8, 1);
    k.light(center + 0.7, z + 1.22, 0xffd8ad, 3.67, 0.57);
  }
}

function sideX(side: number) {
  return (m: number) => center + side * m;
}

function railing(k: Kit, pane: Pane, x: number, z: number, width: number, angle: number, full = false) {
  const f = k.frame(x, z, angle);
  const h = full ? 3.79 : 1.16;
  const u = width * 0.5;
  const cnt = Math.ceil(width / 1.58);
  f.box(0, 0.088, 0, width, 0.17, 0.21, 0x637074, plaster);
  f.box(0, 1.121, 0, width, 0.065, 0.121, p.brass, metal);
  f.rod(-u, 1.17, 0, u, 1.17, 0, 0.043, p.iron);
  if (full) {
    f.box(0, 3.55, 0, width, 0.26, 0.17, p.charcoal, metal);
    f.box(0, 3.438, 0.142, width, 0.076, 0.1, p.brass, metal);
  }
  for (let i = 0; i <= cnt; i++) {
    const a = -u + (width * i) / cnt;
    f.box(a, h * 0.5, 0, 0.058, h, 0.091, p.iron, metal);
    f.box(a, 0.154, 0, 0.124, 0.169, 0.178, p.zinc, metal);
    if (i % 2 === 1) {
      f.box(a, 0.319, 0.076, 0.071, 0.22, 0.024, p.lantern, lamp);
      const [xx, zz] = f.point(a, 0.16);
      k.light(xx, zz, 0xffac71, 2.6, 0.39);
    }
  }
  pane(x, h * 0.5, z, width, h - 0.14, angle);
}

function storefront(
  k: Kit,
  pane: Pane,
  x: number,
  z: number,
  width: number,
  angle: number,
  cafe: boolean,
) {
  const f = k.frame(x, z, angle);
  const dark = cafe ? 0x24413f : 0x6d473d;
  f.box(0, 0.238, 0, width, 0.476, 0.2, dark, wood);
  f.box(0, 3.47, 0, width, 0.85, 0.27, dark, wood);
  for (const y of [0.2, 0.51, 2.49, 3.02]) f.box(0, y, 0, width, 0.077, 0.18, p.brass, metal);
  const count = Math.ceil(width / 1.56);
  for (let j = 0; j <= count; j++) {
    const u = width * (j / count - 0.5);
    f.box(u, 1.91, 0, 0.084, 3.82, 0.19, dark, metal);
    f.box(u, 1.54, 0.1, 0.043, 2.04, 0.035, p.brass, metal);
    f.box(u, 3.41, 0.173, 0.21, 0.57, 0.048, p.brass, metal);
  }
  for (const u of [-width * 0.5, width * 0.5]) {
    f.box(u, 1.91, 0, 0.19, 3.82, 0.29, p.charcoal, metal);
    f.box(u, 1.18, 0.127, 0.17, 2.36, 0.03, p.brass, metal);
  }
  pane(x, 1.75, z, width, 2.59, angle);
}

function plasterWall(
  k: Kit,
  x: number,
  z: number,
  w: number,
  d: number,
  link: boolean,
  picture: ReturnType<typeof gallery>,
) {
  const along = d > w;
  const width = Math.max(w, d);
  const angle = along ? -half : 0;
  const f = k.frame(x, z, angle);
  const prints = !link && !along && width > 7;
  const base = link ? 0x34504b : 0xab8572;
  k.box(x, 1.943, z, w, 3.89, d, base, link ? wood : prints ? galleryWall : plaster);
  for (const side of [-1, 1]) {
    f.box(0, 0.454, side * 0.103, width, 0.909, 0.086, p.rosewood, wood);
    f.box(0, 0.906, side * 0.14, width, 0.058, 0.068, p.brass, metal);
    f.box(0, 3.581, side * 0.131, width, 0.253, 0.114, p.rosewood, wood);
    f.box(0, 0.059, side * 0.15, width, 0.118, 0.119, p.copper, metal);
    const n = prints ? 4 : Math.ceil(width / 1.92);
    for (let i = 0; i <= n; i++) {
      const a = (i / n - 0.5) * width;
      f.box(a, 0.48, side * 0.155, 0.063, 0.75, 0.043, p.brass, metal);
      if (i === n || i === 0 || along) {
        f.box(a, 2.18, side * 0.141, 0.091, 2.48, 0.071, p.rosewood, wood);
      }
      if (prints ? i < n : i % 2 === 1) {
        const u = prints ? a + (width * 0.5) / n : a;
        f.box(u, 2.18, side * 0.19, 0.129, 0.49, 0.15, p.iron, metal);
        const [xx, zz] = f.point(u, side * 0.274);
        k.cyl(xx, 2.18, zz, 0.084, 0.375, p.cream, lamp);
        for (const dy of [-0.19, 0.19]) k.cyl(xx, 2.18 + dy, zz, 0.096, 0.044, p.brass, metal);
        const [lx, lz] = f.point(u, side * 0.4);
        k.glow(lx, 2.16, lz, p.lantern, 1.48, 1.51, 0.41);
        k.light(xx, zz, p.lantern, 2.71, 0.39);
      }
    }
    if (prints) {
      for (let i = 0; i < 3; i++) {
        const u = (i - 1) * 2.35;
        f.box(u, 2.077, side * 0.162, 1.69, 1.39, 0.078, p.rosewood, wood);
        f.box(u, 2.077, side * 0.207, 1.54, 1.24, 0.025, p.linen, cloth);
        picture(x + u, z, side, i);
        f.box(u, 1.37, side * 0.151, 0.318, 0.066, 0.012, p.brass, metal);
        for (const v of [-0.78, 0.78]) {
          f.box(u + v, 2.077, side * 0.216, 0.021, 1.289, 0.02, p.brass, metal);
        }
      }
    }
  }
}

function shell(k: Kit, pane: Pane) {
  const picture = gallery(k);
  for (const { x, z, w, d, style } of dateWalls) {
    const along = d > w;
    if (style === "fountain" || style === "column" || style === "end") continue;
    const width = Math.max(w, d);
    const angle = along ? (x > center ? -half : half) : z > 26 ? pi : 0;
    if (style === "brick" && along && z === 63.5 && x > center) {
      teaGallery(k, pane, x);
    } else if (style === "rail" || style === "bridge" || style === "lobby") {
      railing(k, pane, x, z, width, angle, style !== "rail");
    } else if (style === "cafe" || style === "shop") {
      const out = along
        ? (x < center ? 1 : -1) * (Math.abs(x - center) < 11 ? 1 : -1) * half
        : z < 23
          ? pi
          : 0;
      storefront(k, pane, x, z, width, out, style === "cafe");
    } else plasterWall(k, x, z, w, d, z <= 0 || z === 49 || z >= 78, picture);
  }
  k.sign(center, 1.85, -0.925, 2.46, 0.72, 0, "电梯维护中", "下层请经另一侧连廊", "#152f30", "#d7b077");
}

function bridges(k: Kit, pane: Pane) {
  for (const [start, end] of [
    [-1.09, 14.6],
    [45.9, 49],
  ]) {
    const span = end - start;
    const z = (start + end) * 0.5;
    for (const s of [-1, 1]) {
      const x = center + s * 3.3;
      k.box(x, 3.66, z, 0.228, 0.324, span, p.iron, metal);
      k.box(x - s * 0.146, 3.525, z, 0.091, 0.037, span, p.cream, lamp);
      k.box(center + s * 0.57, 4.21, z, 0.081, 0.102, span, p.brass, metal);
      pane(center + s * 1.64, 4.005, z, 3.5, span, 0, half);
    }
    const count = Math.ceil(span / 2.07);
    for (let j = 0; j <= count; j++) {
      const zz = start + (j * span) / count;
      for (const s of [-1, 1]) {
        k.pipe(center, 4.31, zz, center + s * 3.33, 3.73, zz, 0.071, p.brass);
        k.box(center + s * 3.23, 3.42, zz, 0.176, 0.449, 0.251, p.charcoal, metal);
        if (zz < 6 || zz > 46) k.box(center + s * 3.2, 1.85, zz, 0.118, 3.54, 0.116, p.iron, metal);
      }
      k.pipe(center - 3.27, 3.521, zz, center + 3.27, 3.521, zz, 0.059, p.charcoal);
      k.pipe(center - 0.863, 3.454, zz, center + 0.863, 3.454, zz, 0.03, p.cream, lamp);
      k.glow(center, 3.391, zz, p.lantern, 3, 0.9, 0.24);
      k.light(center, zz, 0xffc387, 4.2, 0.48);
    }
  }
  for (const z of [6.02, 14.56]) {
    for (const s of [-1, 1]) {
      k.box(center + s * 3.17, 1.8, z, 0.14, 3.59, 0.141, p.iron, metal);
      k.box(center + s * 3.17, 0.131, z, 0.235, 0.26, 0.232, p.brass, metal);
      k.shadow(center + s * 3.17, z, 0.72, 0.77);
      k.box(center + s * 3.17, 2.95, z, 0.113, 1.28, 0.141, p.brass, metal);
      k.pipe(center + s * 3.19, 2.61, z, center + s * 1.91, 3.59, z, 0.058, p.brass);
    }
  }
  k.sign(
    center,
    2.961,
    5.744,
    4.48,
    0.713,
    pi,
    "汀 岸 里　 ·　 空 中 花 园",
    "TING AN LANE    /    SKY GARDEN    /    3F",
    "#153836",
    "#ffcc8a",
    true,
  );
  k.sign(
    center,
    2.96,
    6.196,
    4.42,
    0.69,
    0,
    "住 宅 区　 ·　 北 门",
    "NORTH GATE   /   住宅客梯检修中",
    "#183c3f",
    "#e1d7ae",
  );
}

function shopHeaders(k:Kit, x:number, z:number, face:number, side:number) {
  const a = face < 0 ? pi : 0;
  const front = (text:string, sub:string, background:string, foreground:string) => k.sign(x, 2.407, z + face * 0.132, 2.777, 0.362, a, text, sub, background, foreground);
  const trading = front("营 业 中", side > 0 ? "未晚咖啡 · OPEN" : "木棉花房 · OPEN", side > 0 ? "#173f35" : "#673332", "#ffdda7");
  const shut = front("暂 停 营 业", "CLOSED", "#581d18", "#ffab76");
  const rear = (title:string, detail:string, colour:string, ink:string, alert = false) => k.sign(x, 2.59, z - face * 0.14, 2.84, 0.519, a + pi, title, detail, colour, ink, false, alert);
  const exit = rear(face > 0 ? "南区连廊" : "花园露台", face > 0 ? "南门 · 地面街区" : "北门 · 住宅区", "#14312f", "#ffdda7");
  const closed = face > 0 ? rear("卷 闸 已 落", "请绕行侧廊", "#5a1c16", "#ffaaa2", true) : null;
  k.actions.push((_time, _dt, round, chase) => {
    const blocked = face > 0 && (side > 0 ? round === 2 : round > 0);
    trading.visible = !chase;
    shut.visible = chase;
    exit.visible = !blocked;
    if (closed)closed.visible = blocked;
  });
}

function colonnade(k: Kit) {
  for (const side of [-1, 1]) {
    const x = sideX(side);
    const tint = side > 0 ? 0x25504a : 0x87473e;
    const accent = side > 0 ? 0xfeb871 : 0xff8291;
    k.box(x(11.5), 4.011, 23.5, 11.85, 0.276, 16.86, p.iron, metal);
    k.box(x(11.5), 3.841, 23.5, 10.27, 0.088, 15.29, 0xb28d71, wood);
    for (const dx of [6.5, 16.5]) {
      k.box(x(dx), 3.581, 23.5, 0.286, 0.639, 15.12, tint, wood);
      k.box(x(dx), 3.121, 23.5, 0.341, 0.06, 15.29, p.brass, metal);
      k.box(x(dx), 2.739, 23.5, 0.23, 0.529, 3.07, tint, wood);
      for (const dz of [19.2, 27.8]) k.light(x(dx), dz, accent, 4.7, 0.76);
    }
    for (const dx of [7.4, 9.54, 11.5, 13.47, 15.5]) {
      k.box(x(dx), 3.714, 23.5, 0.11, 0.196, 14.96, p.rosewood, wood);
    }
    for (const dz of [16, 31]) {
      const face = dz === 16 ? -1 : 1;
      const ry = face < 0 ? pi : 0;
      k.box(x(11.5), 3.47, dz, 10.1, 0.988, 0.302, tint, wood);
      k.box(x(11.5), 2.59, dz, 3.2, 0.81, 0.227, tint, wood);
      k.box(x(11.5), 3.933, dz + face * 0.204, 10.43, 0.116, 0.76, p.brass, metal);
      k.box(x(11.5), 3.812, dz + face * 0.391, 10.29, 0.035, 0.067, p.cream, lamp);
      const sign = side > 0 ? "未 晚   咖 啡" : "木 棉   花 房";
      const sub = side > 0 ? "WEIWAN   COFFEE     ·    09:00 — 23:30" : "KAPOK    /    FLORAL   STUDIO";
      k.sign(
        x(11.5),
        3.41,
        dz + face * 0.21,
        5.54,
        0.819,
        ry,
        sign,
        sub,
        side > 0 ? "#18342d" : "#773937",
        "#ffd493",
        true,
      );
      shopHeaders(k, x(11.5), dz, face, side);
      for (let j = 0; j < 36; j++) {
        const xx = x(6.55 + j * 0.282);
        const color = j % 3 === 0 ? 0xead0aa : tint;
        k.box(xx, 2.92, dz + face * 0.49, 0.282, 0.105, 1.21, color, 5, 0, face * 0.257);
        k.box(xx, 2.653, dz + face * 1.042, 0.282, 0.251, 0.052, color, 5);
      }
      for (const dx of [7.14, 9.88, 13.16, 15.92]) {
        k.pipe(x(dx), 2.68, dz + face * 0.056, x(dx), 2.724, dz + face * 1.04, 0.019, p.brass);
        k.light(x(dx), dz + face * 0.98, accent, 4.21, 0.69);
        k.glow(x(dx), 2.569, dz + face * 0.362, p.lantern, 1.69, 0.72, 0.16);
      }
    }
    for (const d of [17.9, 20.9, 23.55, 26.1, 29.1]) {
      for (const dx of [8.88, 14.14]) {
        const top = x(dx);
        k.pipe(top, 3.82, d, top, 2.87, d, 0.012, p.charcoal);
        k.pot(top, 2.843, d, 0.247, 0.226, p.brass, metal);
        k.cyl(top, 2.706, d, 0.169, 0.035, p.cream, lamp);
        k.glow(top, 2.651, d, p.lantern, 1.38, 1.2, 0.31);
        k.light(top, d, 0xffc588, 3.8, 0.69);
      }
    }
    for (const dx of [6.16, 16.84]) {
      const toward = side * (dx < 11 ? -1 : 1);
      k.box(x(dx), 3.812, 23.5, 0.121, 0.082, 15.97, p.cream, lamp);
      k.sign(
        x(dx) + toward * 0.184,
        3.135,
        23.5,
        3.41,
        0.67,
        toward * half,
        side > 0 ? "晚 咖　 ∙　 夜 酒" : "今 晚　 ∙　 有 花",
        side > 0 ? "COFFEE  /  WINE" : "FLOWER   SHOP",
        side > 0 ? "#123932" : "#60272e",
        "#ffd6a4",
      );
    }
    for (const dz of [18.41, 28.56]) {
      k.pipe(x(16.83), 4.21, dz, x(16.83), 0.08, dz, 0.061, p.zinc);
      k.box(x(16.83), 0.113, dz, 0.26, 0.213, 0.27, p.iron, metal);
    }
  }
}

function festoon(k: Kit) {
  for (const z of [15.62, 23.34, 31.45]) {
    let px = 0;
    let py = 0;
    for (let j = 0; j <= 24; j++) {
      const x = center + (j - 12) * 0.255 * 2;
      const h = 4.59 - 1.206 * Math.cos(((j - 12) * pi) / 24);
      if (j) k.pipe(px, py, z, x, h, z, 0.012, p.iron);
      if (j % 2 === 1) {
        k.pipe(x, h, z, x, h - 0.084, z, 0.015, p.iron);
        k.bud(x, h - 0.127, z, 0.086, 0.114, 0.086, p.cream, lamp);
        k.glow(x, h - 0.134, z, p.lantern, 0.591, 0.537, 0.245);
      }
      px = x;
      py = h;
    }
    for (const side of [-1, 1]) {
      k.pipe(center + side * 6.13, 3.84, z, center + side * 6.13, 4.7, z, 0.035, p.brass);
      k.light(center + side * 2.54, z, 0xffbb71, 4.6, 0.44);
    }
  }
  k.light(center, 29.71, 0xffcf91, 4.9, 0.95);
  k.light(center, 25, 0x91dae5, 4.3, 0.48);
}

export function architecture(k: Kit, pane: Pane) {
  deck(k);
  shell(k, pane);
  bridges(k, pane);
  colonnade(k);
  festoon(k);
}
