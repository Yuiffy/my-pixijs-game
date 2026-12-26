import * as T from "three";
import { paint, pi } from "./art";

const tau = pi * 2;
type Brush = CanvasRenderingContext2D;
function round(c: Brush, x: number, y: number, r: number, ink: string) {
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fillStyle = ink;
  c.fill();
}
function letters(
  c: Brush,
  size: number,
  text: string,
  x: number,
  y: number,
  color: string,
  font = "SimSun",
) {
  c.fillStyle = color;
  c.font = `bold ${size}px ${font}`;
  c.fillText(text, x, y);
}
function finish(map: T.CanvasTexture, tint = 0xf3dfbb) {
  map.anisotropy = 4;
  return new T.MeshBasicMaterial({ map, color: tint });
}

// Separate artwork for the little eatery across from the house model. From
// afar only the platter stands out, at the counter the order slip is legible.
function supper() {
  return finish(
    paint(632, 520, (c, w, h) => {
      const bg = c.createLinearGradient(-30, 0, 579, 288);
      bg.addColorStop(0, "#8a2c22");
      bg.addColorStop(1, "#461e18");
      c.fillStyle = bg;
      c.fillRect(0, 0, w, h);
      c.strokeStyle = "#eb9960";
      c.lineWidth = 3;
      c.strokeRect(10, 10, w - 20, h - 20);
      letters(c, 54, "白切鸡", 34, 113, "#ffdd9f");
      letters(c, 27, "半 只   ¥ 48", 39, 158, "#ffcb95", "Microsoft YaHei");
      letters(c, 52, "老火汤", 36, 367, "#ffe8af");
      letters(c, 27, "一 盅   ¥ 12", 39, 411, "#ffc58a", "Microsoft YaHei");
      c.save();
      c.translate(411, 199);
      c.rotate(-0.28);
      round(c, 8, 11, 175, "#311c17");
      for (const [r, color] of [
        [174, "#fff6db"],
        [162, "#bf8c6c"],
        [158, "#f2dfb9"],
        [139, "#e9cda7"],
      ] as const) round(c, 0, 0, r, color);
      for (let j = 0; j < 20; j++) {
        c.rotate(0.312);
        round(c, 143, 0, 2.4, "#bc906d");
        round(c, 139, 4, 1.5, "#bc906d");
        round(c, 112, 0, 20, j % 2 ? "#5c8044" : "#8c9a49");
      }
      for (let j = -2; j <= 2; j++) {
        c.save();
        c.translate(j * 43, -6);
        c.rotate(j * 0.157);
        for (let k = 0; k < 6; k++) {
          const y = k * 31 - 74;
          if (Math.hypot(j * 43, y) > 103) continue;
          c.beginPath();
          c.roundRect(-25, y, 47, 34, 11);
          c.fillStyle = "#ae5535";
          c.fill();
          c.beginPath();
          c.roundRect(-24, y - 4, 46, 32, 9);
          c.fillStyle = "#ffdc93";
          c.fill();
          c.beginPath();
          c.roundRect(-22, y - 6, 46, 23, 9);
          c.fillStyle = "#ef9e4f";
          c.fill();
          c.fillStyle = "#ffda72";
          c.fillRect(-13, y + 1, 21, 4);
          round(c, -4 + j * 2, y + 14, 3, "#b05b30");
        }
        c.restore();
      }
      for (let j = 0; j < 22; j++) {
        c.rotate(1.719);
        const r = 16 + j * 2.26;
        c.fillStyle = j % 2 ? "#687835" : "#a9b942";
        c.fillRect(r, 0, 15, 6);
        if (j % 4 === 1) round(c, r, 11, 3, "#bc3019");
      }
      c.restore();
      round(c, 508, 414, 72, "#321b15");
      round(c, 503, 405, 69, "#f3dab8");
      round(c, 503, 405, 57, "#572e19");
      for (let i = 0; i < 55; i++) {
        const a = i * 2.48;
        round(
          c,
          503 + Math.cos(a) * i * 0.81,
          405 + Math.sin(a) * i * 0.81,
          4 + (i % 5),
          i % 2 ? "#b18b44" : "#5e602d",
        );
      }
      c.fillStyle = "#ffce8a";
      c.fillRect(36, 206, 161, 2);
      letters(c, 47, "云吞面", 36, 252, "#ffdf9b");
      letters(c, 27, "一 碗   ¥ 15", 39, 294, "#ffcb95", "Microsoft YaHei");
      letters(c, 23, "棉 川 家 常 菜     除 夕 营 业 至 八 点", 37, 483, "#f9bf87");
    }),
  );
}

export function bill(pair = false) {
  return finish(
    paint(320, 404, (c, w, h) => {
      c.fillStyle = "#f6ecc4";
      c.fillRect(0, 0, w, h);
      for (let y = 70; y < 380; y += 47) {
        c.fillStyle = "#b7916f";
        c.fillRect(16, y, w - 32, 1.4);
      }
      letters(c, 29, "棉川家常菜", 22, 57, "#861b10");
      letters(c, 22, "台  3", 233, 55, "#a33b2b");
      letters(c, 30, pair ? "散  客       两 位" : "周  家       三 位", 24, 110, "#382b1e", "KaiTi");
      letters(c, 31, pair ? "云吞面    ×２" : "鸡  半  只", 31, 155, "#382b1e", "KaiTi");
      letters(c, 31, pair ? "两碗都走葱" : "汤  三  盅", 28, 201, "#382b1e", "KaiTi");
      letters(c, 26, pair ? "下回再来呀" : "给小宁留双筷子", 27, 295, "#7b3226", "KaiTi");
      c.translate(229, 334);
      c.rotate(-0.19);
      c.strokeStyle = "#b33026";
      c.lineWidth = 3;
      c.strokeRect(-54, -23, 104, 49);
      letters(c, 29, "已  付", -43, 13, "#ab2b1a");
    }),
    0xe4d7c8,
  );
}

function floorPlan() {
  return finish(
    paint(580, 488, (c, w, h) => {
      const bg = c.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, "#13343c");
      bg.addColorStop(1, "#156264");
      c.fillStyle = bg;
      c.fillRect(0, 0, w, h);
      c.lineWidth = 2;
      c.strokeStyle = "#90b9a5";
      c.strokeRect(11, 11, w - 22, h - 22);
      letters(c, 39, "云 岸 里", 36, 69, "#ffe2a3");
      letters(c, 21, "小 三 房  ·  建 筑 面 积 约 89 ㎡", 219, 67, "#f9dfa9");
      c.fillStyle = "#eae5cd";
      c.fillRect(35, 90, 509, 320);
      c.fillStyle = "#d4c099";
      c.fillRect(308, 100, 228, 175);
      c.fillStyle = "#adc7bd";
      c.fillRect(183, 280, 121, 121);
      c.fillStyle = "#adccc5";
      c.fillRect(43, 280, 133, 121);
      for (const [x, y, a, b] of [
        [35, 90, 509, 9],
        [35, 90, 8, 320],
        [35, 401, 509, 10],
        [536, 90, 8, 320],
        [35, 275, 270, 7],
        [179, 95, 8, 125],
        [179, 252, 8, 150],
        [304, 95, 9, 149],
        [304, 272, 9, 133],
        [310, 271, 77, 9],
        [433, 271, 105, 9],
        [118, 276, 69, 7],
        [183, 94, 6, 48],
      ]) {
        c.fillStyle = "#293f3f";
        c.fillRect(x, y, a, b);
      }
      for (const [x, y, ww] of [
        [54, 109, 89],
        [198, 111, 68],
        [326, 110, 106],
      ]) {
        c.fillStyle = "#c38553";
        c.fillRect(x - 4, y - 4, ww + 8, 95);
        c.fillStyle = "#faf2d4";
        c.fillRect(x, y, ww, 87);
        c.fillStyle = "#aeaa80";
        c.fillRect(x, y + 27, ww, 56);
        c.fillStyle = "#e3d6b1";
        c.fillRect(x + 5, y + 5, ww * 0.81, 14);
      }
      c.fillStyle = "#738c78";
      c.fillRect(372, 365, 143, 27);
      c.fillRect(487, 341, 28, 25);
      c.fillStyle = "#d8b782";
      c.fillRect(396, 325, 72, 28);
      round(c, 464, 222, 17, "#9d834d");
      for (const [x, y, t] of [
        [70, 246, "主卧"],
        [213, 246, "次卧"],
        [330, 246, "儿童房"],
        [85, 345, "厨房"],
        [216, 345, "卫浴"],
        [402, 312, "客厅"],
      ] as const) {
        letters(c, 21, t, x, y, "#2b4c49", "Microsoft YaHei");
      }
      letters(c, 25, "孩 子 的 房 间    ·    朝 南", 36, 452, "#ffdda0");
      letters(c, 20, "A-03", 450, 452, "#b7e1cc", "Georgia");
    }),
    0xdaeee4,
  );
}
function loan() {
  return finish(
    paint(352, 456, (c, w, h) => {
      c.fillStyle = "#f1eee3";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#225252";
      c.fillRect(11, 11, w - 22, 58);
      letters(c, 30, "月 供 试 算", 27, 53, "#efe3b2");
      letters(c, 23, "周 先 生", 28, 109, "#244747");
      letters(c, 21, "89 ㎡", 251, 109, "#244747");
      const rows = [
        ["预  算", "¥ 1,480,000"],
        ["月  供", "¥ 5,039"],
        ["月收入", "¥ 7,600"],
      ];
      for (const [i, [title, value]] of Array.from(rows.entries())) {
        c.fillStyle = "#668e8b";
        c.fillRect(23, 132 + i * 48, 306, 1);
        letters(c, 23, title, 28, 168 + i * 48, "#2c4a4c");
        letters(c, 23, value, 163, 168 + i * 48, "#2c4a4c", "Georgia");
      }
      c.fillStyle = "#668e8b";
      c.fillRect(23, 276, 306, 1);
      c.beginPath();
      c.ellipse(219, 211, 71, 19, -0.08, 0, tau);
      c.strokeStyle = "#9b3825";
      c.stroke();
      c.translate(42, 357);
      c.rotate(-0.128);
      letters(c, 31, "首付，爸妈帮你凑", 0, 0, "#802d28", "KaiTi");
      letters(c, 29, "别动那笔养老钱", 23, 58, "#224258", "KaiTi");
    }),
    0xe8f2e6,
  );
}

export function shopCards() {
  return { supper: supper(), bill: bill(), floorPlan: floorPlan(), loan: loan() };
}
export type ShopCards = ReturnType<typeof shopCards>;
