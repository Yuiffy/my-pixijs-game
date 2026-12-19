import * as T from "three";
import { half, label, paint, pi, plane, pool } from "./art";
import { LaneBatch } from "./laneBatch";
import { fuseCards } from "./laneCards";
import { curb } from "./lanePlan";
import type { LaneSectors } from "./laneSectors";

const black = 0x182629;
const iron = 0x465653;
const nickel = 0x889996;
const red = 0xa93626;
const brass = 0x997849;
const wood = 0x78412b;
const ivory = 0xdcd4ad;

function bulletin(kitty: boolean) {
  const map = paint(904, 497, (c, w, h) => {
    const board = c.createLinearGradient(0, 0, 80, h);
    board.addColorStop(0, "#344f45");
    board.addColorStop(1, "#193439");
    c.fillStyle = board;
    c.fillRect(0, 0, w, h);
    c.lineWidth = 2;
    c.strokeStyle = "#b69661";
    c.strokeRect(10, 10, w - 20, h - 20);
    function text(t: string, x: number, y: number, size: number, color: string, font = "KaiTi") {
      c.font = `bold ${size}px ${font}`;
      c.fillStyle = color;
      c.fillText(t, x, y);
    }
    function oval(x: number, y: number, u: number, v: number, color: string, a = 0) {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(x, y, u, v, a, 0, 2 * pi);
      c.fill();
    }
    function sheet(
      x: number,
      y: number,
      a: number,
      ww: number,
      hh: number,
      color: string,
      draw: () => void,
    ) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.fillStyle = "#20161080";
      c.fillRect(4, 6, ww, hh);
      c.fillStyle = color;
      c.fillRect(0, 0, ww, hh);
      draw();
      oval(ww * 0.5, 9, 6, 6, "#ab4731");
      oval(ww * 0.5 - 2, 7, 2, 2, "#ffce9e");
      c.restore();
    }
    text("南 边 二 巷", 33, 65, 38, "#f2dfa9", "SimSun");
    text(kitty ? "洗 衣 店 留 言" : "街 坊 布 告 栏", 641, 59, 28, "#a5c3a0", "SimSun");
    c.fillStyle = "#789980";
    c.fillRect(33, 81, 837, 2);
    if (kitty) {
      sheet(48, 113, -0.042, 336, 329, "#ebdec1", () => {
        c.fillStyle = "#324951";
        c.fillRect(19, 20, 298, 247);
        oval(166, 223, 124, 26, "#1b373c");
        oval(189, 171, 87, 54, "#b16931");
        const amber = "#e08b42";
        for (let i = 0; i < 4; i++) oval(188 + i * 25, 145, 6, 25, "#7e402a", -0.266);
        oval(178, 213, 57, 16, "#f7d7a4");
        c.fillStyle = amber;
        c.beginPath();
        c.moveTo(71, 149);
        c.lineTo(66, 82);
        c.lineTo(119, 113);
        c.lineTo(147, 106);
        c.lineTo(198, 66);
        c.lineTo(198, 159);
        c.fill();
        oval(133, 151, 68, 55, amber);
        oval(140, 178, 49, 29, "#fbdeb4");
        for (const dir of [-1, 1]) {
          oval(136 + dir * 28, 145, 11, 9, "#253637");
          oval(133 + dir * 28, 141, 3, 3, "#fff7c9");
          oval(133 + dir * 15, 110, 5, 16, "#965434", dir * 0.282);
          oval(133 + dir * 29, 214, 21, 11, "#fae5be");
        }
        oval(136, 173, 8, 5, "#9f4b3d");
        c.strokeStyle = "#cc7737";
        c.lineWidth = 17;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(250, 192);
        c.bezierCurveTo(309, 176, 265, 99, 219, 121);
        c.stroke();
        text("小满   今年三岁", 52, 307, 32, "#74442c");
      });
      sheet(423, 115, 0.029, 419, 211, "#f3e8c5", () => {
        text("给街坊们", 27, 55, 34, "#743322");
        text("天冷了，给小满烘条毯子。", 25, 105, 27, "#463d33");
        text("它怕水，别抱出来。", 27, 145, 28, "#3c3830");
        text("阿 婆", 313, 184, 26, "#813529");
      });
      sheet(447, 338, -0.032, 352, 117, "#e6b991", () => {
        text("后巷夜里有热糖水", 23, 53, 31, "#673622");
        text("自己盛，碗洗干净就行。", 24, 94, 23, "#583426");
      });
    } else {
      sheet(41, 116, -0.033, 366, 317, "#ebddab", () => {
        c.strokeStyle = "#af5d39";
        c.strokeRect(13, 14, 339, 289);
        text("拼 桌 年 夜 饭", 42, 79, 40, "#812919");
        text("除夕晚六点半", 51, 138, 32, "#412b21");
        text("一个人也可以来。", 53, 187, 31, "#412b21");
        text("多添双筷子的事。", 51, 231, 29, "#573026");
        text("棉川家常菜", 179, 284, 25, "#8a3421");
      });
      sheet(438, 102, 0.033, 191, 204, "#c8d9c8", () => {
        text("转 租", 35, 65, 40, "#264a49", "SimSun");
        text("单间带阳台", 22, 109, 24, "#203334");
        text("拎包入住", 31, 148, 27, "#233b37");
        for (let j = 1; j < 7; j++) {
          c.fillStyle = "#455949";
          c.fillRect(j * 26, 162, 1, 42);
        }
      });
      sheet(661, 104, -0.026, 199, 258, "#8a2e21", () => {
        text("福", 36, 146, 125, "#f5c16a", "SimSun");
        text("平 安 顺 意", 26, 215, 28, "#f4c771", "SimSun");
      });
      sheet(419, 323, -0.027, 279, 122, "#d5b894", () => {
        text("小满又去洗衣店了", 21, 51, 24, "#492b20");
        text("谁有旧毯子？", 25, 96, 28, "#813221");
      });
    }
    let n = 37;
    const random = () => {
      n = (n * 16807) % 2147483647;
      return n / 2147483647;
    };
    for (let i = 0; i < 3000; i++) {
      c.fillStyle = i % 2 ? "#151d2224" : "#fffde824";
      c.fillRect(random() * w, random() * h, 2 + random() * 4, 1 + random() * 2);
    }
  });
  return new T.MeshBasicMaterial({ map, color: 0xe2d6b6 });
}

function post(b: LaneBatch, x: number, z: number, a: number, id: number) {
  const f = b.frame(x, z, a);
  const tint = id % 2 === 0 ? iron : 0x495a56;
  f.box(0, 1.432, 0.091, 1.326, 1.156, 0.166, black);
  f.box(0, 1.447, 0.181, 1.223, 1.049, 0.061, tint, 1);
  for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) {
      const u = (i - 1) * 0.395;
      const y = 0.921 + (k + 0.5) * 0.347;
      const loose = i === 2 && k === 1;
      f.box(u, y, 0.209, 0.373, 0.319, 0.039, (i + k) % 3 ? nickel : 0x966d48, 1);
      f.box(u, y + 0.048, 0.235, 0.279, 0.047, 0.017, black, 1);
      f.box(u, y + 0.081, 0.243, 0.286, 0.021, 0.032, 0xa7b0a7, 1, 0.153);
      f.box(u - 0.086, y - 0.067, 0.236, 0.118, 0.066, 0.017, ivory);
      f.box(u + 0.081, y - 0.062, 0.237, 0.054, 0.029, 0.042, black);
      if (loose) {
        f.box(u, y + 0.023, 0.253, 0.22, 0.126, 0.012, 0xe6c99c, 0, 0.279, 0.089);
        f.box(u + 0.069, y + 0.036, 0.261, 0.068, 0.047, 0.012, 0xb94525, 0, 0.279, 0.089);
      }
    }
  f.box(0, 2.063, 0.154, 1.439, 0.084, 0.311, iron, 1, 0.126);
  const [q, v] = f.point(0, 0.194);
  f.box(0, 2.229, 0.081, 0.837, 0.284, 0.181, iron);
  label(
    q,
    2.223,
    v,
    0.807,
    0.244,
    a,
    id === 1 ? "三 栋" : "二 栋",
    "",
    "#20484c",
    "#def4d6",
    0,
    b.root,
  );
}

function mains(b: LaneBatch, x: number, z: number, a: number) {
  const f = b.frame(x, z, a);
  f.box(0, 1.612, 0.093, 1.067, 1.344, 0.184, 0x56655a, 1);
  f.box(0, 1.614, 0.185, 0.97, 1.293, 0.039, 0xaba78a, 1);
  f.box(0, 1.904, 0.211, 0.636, 0.437, 0.031, iron, 1);
  f.box(0, 1.891, 0.231, 0.559, 0.355, 0.019, 0x283837, 1);
  for (let i = 0; i < 2; i++) {
    const u = (i - 0.5) * 0.261;
    f.box(u, 1.898, 0.242, 0.188, 0.268, 0.021, 0x98a092, 1);
    f.box(u, 1.941, 0.256, 0.136, 0.091, 0.022, black);
    f.box(u, 1.858, 0.257, 0.043, 0.021, 0.019, i ? 0x9fc47b : 0xe19151, 2);
    f.rod(u, 1.024, 0.101, u, 0.307, 0.104, 0.027, nickel);
    f.box(u, 0.716, 0.101, 0.087, 0.049, 0.072, iron);
    f.box(u, 0.496, 0.084, 0.09, 0.117, 0.076, 0xb4af8d);
  }
  const [p, q] = f.point(0, 0.221);
  label(p, 1.423, q, 0.521, 0.26, a, "有 电", "", "#98643b", "#f3d982", 0, b.root);
  for (let i = 0; i < 4; i++) f.box(0, 1.073 + i * 0.037, 0.212, 0.567, 0.013, 0.013, iron);
  f.rod(0, 2.26, 0.124, 0, 2.63, 0.125, 0.057, iron);
  f.rod(0, 2.632, 0.125, 0.736, 2.768, 0.125, 0.047, iron);
}

function door(b: LaneBatch, x: number, z: number, a: number) {
  const f = b.frame(x, z, a);
  f.box(0, 1.267, 0.053, 1.694, 2.534, 0.096, black);
  f.box(0, 1.26, 0.107, 1.523, 2.468, 0.038, 0x2d4d47, 1);
  for (let j = 0; j < 10; j++) {
    const u = (j - 4.5) * 0.149;
    f.box(u, 1.338, 0.152, 0.031, 2.207, 0.037, iron, 1);
    f.rod(u - 0.073, 1.813, 0.152, u + 0.073, 1.981, 0.152, 0.013, 0x838d81);
    f.rod(u - 0.076, 0.701, 0.152, u + 0.076, 0.89, 0.152, 0.013, 0x838d81);
  }
  for (const side of [-1, 1]) {
    f.box(side * 0.799, 1.232, 0.117, 0.111, 2.503, 0.147, nickel, 1);
    f.box(side * 0.718, 1.206, 0.128, 0.049, 2.361, 0.137, black, 1);
    f.box(side * 0.051, 1.228, 0.157, 0.039, 2.428, 0.046, steel, 1);
    f.rod(side * 0.089, 1.014, 0.203, side * 0.089, 1.343, 0.203, 0.019, brass);
    f.box(side * 0.974, 1.357, 0.022, 0.217, 1.912, 0.044, 0x87281e);
    const [u, v] = f.point(side * 0.974, 0.048);
    const paper = paint(128, 880, (c, w, h) => {
      c.fillStyle = "#8f2018";
      c.fillRect(0, 0, w, h);
      c.strokeStyle = "#d59541";
      c.strokeRect(4, 6, w - 8, h - 12);
      c.fillStyle = "#f1c472";
      c.font = "bold 97px KaiTi";
      c.textAlign = "center";
      const verse = side < 0 ? "四季平安" : "一家和气";
      Array.from(verse).forEach((letter, i) => c.fillText(letter, w * 0.5, 151 + i * 201));
      for (let i = 0; i < 5; i++) {
        c.beginPath();
        c.arc(w * 0.5, 34 + i * 202, 10, 0, 2 * pi);
        c.fill();
      }
    });
    plane(new T.MeshBasicMaterial({ map: paper }), u, 1.372, v, 0.189, 1.791, a, 0, 0, b.root);
  }
  for (const h of [0.178, 0.665, 1.842, 2.419]) f.box(0, h, 0.164, 1.476, 0.082, 0.057, iron, 1);
  f.box(0, 2.54, 0.157, 1.771, 0.181, 0.193, 0x414939, 1);
  f.box(0, 2.696, 0.154, 1.813, 0.081, 0.354, iron, 1);
  const [u, v] = f.point(0.473, 0.201);
  label(u, 2.208, v, 0.439, 0.217, a, "103", "", "#1e4640", "#cee1c8", 0, b.root);
  const [a0, b0] = f.point(-0.414, 0.19);
  f.box(-0.413, 1.504, 0.183, 0.417, 0.426, 0.031, red, 0, 0, 0.759);
  label(a0 + 0.03, 1.503, b0, 0.361, 0.364, a, "福", "", "#92231c", "#e9b260", 0, b.root);
  f.box(0, 0.711, 0.166, 0.148, 0.213, 0.081, 0x8c7849);
}

const steel = 0x586465;
function notices(b: LaneBatch, x: number, z: number, a: number, kitty: boolean) {
  const f = b.frame(x, z, a);
  f.box(0, 1.553, 0.075, 2.349, 1.364, 0.147, wood);
  f.box(0, 1.555, 0.155, 2.27, 1.288, 0.034, brass, 1);
  const [q, v] = f.point(0, 0.181);
  plane(bulletin(kitty), q, 1.55, v, 2.216, 1.216, a, 0, 0, b.root);
  for (const side of [-1, 1]) {
    f.box(side * 1.17, 1.523, 0.107, 0.049, 1.417, 0.158, iron, 1);
    f.box(side * 1.16, 1.556, 0.19, 0.033, 1.416, 0.041, nickel, 1);
    f.rod(side * 1.118, 2.132, 0.104, side * 1.117, 2.263, 0.363, 0.014, black);
  }
  f.box(0, 2.309, 0.186, 2.533, 0.083, 0.417, 0x50584a, 1, 0.147);
  f.box(0, 2.269, 0.373, 2.514, 0.076, 0.042, black);
  f.box(0, 2.239, 0.339, 2.141, 0.024, 0.071, 0xddad6e, 2);
  pool(x - Math.sign(x) * 0.433, curb + 1.976, z, 0xe5aa72, 1.593, 2.473);
}
function pipe(b: LaneBatch, x: number, z: number, a: number, width: number) {
  const f = b.frame(x, z, a);
  const h = 4.293;
  f.rod(0, 0.082, 0.074, 0, h, 0.076, width, nickel);
  for (let i = 0; i < 4; i++) {
    f.box(0, 0.441 + i * 0.873, 0.1, 0.177, 0.039, 0.127, iron, 1);
    f.box(0, 0.411 + i * 0.873, 0.119, 0.147, 0.041, 0.076, 0x73553c);
  }
  f.rod(0, 0.431, 0.077, 0, 0.201, 0.142, width * 0.736, iron);
  f.rod(0, 0.201, 0.146, 0, 0.137, 0.197, width * 0.814, steel);
  f.box(0, 0.068, 0.141, width * 2.6, 0.097, 0.177, black);
}
export function neighborhood(sectors: LaneSectors) {
  for (const side of [-1, 1]) {
    const x = side * 16;
    const a = -side * half;
    const b = new LaneBatch(curb, side > 0 ? "二巷 · 留言板" : "二巷 · 三栋信箱");
    sectors.include(b.root, x - 0.54, x + 0.54, curb - 0.087, curb + 4.41, 29, 45);
    for (const z of [30.133, 32.219, 43.538]) pipe(b, x, z, a, 0.046);
    // Mount the two voice relays clear of the apartment meters.
    for (const dz of [-0.266, 0.266]) {
      b.rod(x - side * 0.044, 3.033, 31 + dz, x - side * 0.397, 3.033, 31 + dz, 0.032, steel);
      b.box(x - side * 0.052, 3.019, 31 + dz, 0.103, 0.139, 0.108, black);
    }
    b.rod(
      x - side * 0.119,
      2.816,
      side > 0 ? 35.567 : 29.146,
      x - side * 0.119,
      2.816,
      side > 0 ? 40.018 : 44.858,
      0.013,
      iron,
    );
    if (side < 0) {
      mains(b, x, 33.057, a);
      notices(b, x, 35.297, a, false);
      post(b, x, 37.649, a, 1);
      door(b, x, 40.141, a);
      pipe(b, x, 41.736, a, 0.039);
      mains(b, x, 42.653, a);
    } else {
      post(b, x, 36.344, a, 2);
      notices(b, x, 38.528, a, true);
    }
    fuseCards(b.root);
    b.bake();
  }
}
