import * as T from "three";
import { paint, pi } from "./art";

type Pen = CanvasRenderingContext2D;
const wide = 664;
const high = 370;
function square(c: Pen, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
function disc(c: Pen, x: number, y: number, r: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, pi * 2);
  c.fill();
}
function art(
  title: string,
  subtitle: string,
  slug: string,
  base: string,
  fade: string,
  draw: (c: Pen) => void,
) {
  const map = paint(wide, high, (c, w, h) => {
    const blend = c.createLinearGradient(149, -4, w, h);
    blend.addColorStop(0, base);
    blend.addColorStop(1, fade);
    c.fillStyle = blend;
    c.fillRect(0, 0, w, h);
    draw(c);
    c.strokeStyle = "#ffebc554";
    c.lineWidth = 1.8;
    c.strokeRect(13, 13, w - 26, h - 26);
    c.fillStyle = "#f8ce8b";
    c.font = "bold 20px Microsoft YaHei";
    c.fillText(slug, 39, 53, 289);
    c.fillStyle = "#fff2d3";
    c.font = "bold 64px SimSun";
    c.fillText(title, 36, 166, 314);
    c.fillStyle = "#fff6d1";
    c.font = "bold 26px Microsoft YaHei";
    c.fillText(subtitle, 40, 233, 283);
    c.fillStyle = "#ffcf8c";
    c.fillRect(41, 283, 54, 4);
  });
  return new T.MeshBasicMaterial({ map, color: 0xe8e7d8 });
}
function apartment(c: Pen) {
  disc(c, 503, 144, 132, "#e29e61");
  disc(c, 501, 141, 108, "#fdb769");
  for (let j = 0; j < 6; j++) {
    const x = 352 + j * 52;
    const h = 117 + 78 * Math.cos(0.96 * j - 2.2);
    square(c, x, 318 - h, 53, h, "#9b4633");
    square(c, x + 13, 306 - h, 31, h, "#96402f");
  }
  for (let j = 0; j < 3; j++) {
    const x = 356 + j * 91;
    const y = 219 - [36, 128, 85][j];
    square(c, x, y, 74, 301, "#68352a");
    square(c, x + 57, y, 30, 301, "#442726");
    square(c, x + 7, y - 9, 37, 11, "#843621");
    for (let row = y + 9; row < 325; row += 13) for (let u = 0; u < 3; u++) {
        square(c, x + 7 + u * 16, row, 10, 7, (row + u * 17) % 7 < 3 ? "#ffe697" : "#b46b4a");
      }
  }
  square(c, 335, 305, 339, 82, "#522326");
  for (let j = 0; j < 24; j++) {
    const x = 335 + j * 15;
    disc(c, x, 306, 16 + (j % 5), "#522326");
    disc(c, x, 321, 2, "#f4a056");
  }
}
function road(c: Pen) {
  disc(c, 534, 113, 96, "#f5dd91");
  for (let i = 0; i < 21; i++) {
    const x = 324 + 17 * i;
    const height = 42 + 73 * (0.5 + 0.5 * Math.cos(i * 5.96)) * (0.3 + (i % 4) / 4);
    square(c, x, 204 - height, 23, height, "#3b786c");
    square(c, x + 3, 196 - height, 11, 9, "#3b786c");
  }
  square(c, 321, 195, 380, 89, "#28615e");
  c.save();
  c.translate(314, 193);
  c.rotate(-0.112);
  for (let i = 0; i < 3; i++) {
    const x = i * 147;
    square(c, x, 0, 145, 65, "#eadfaa");
    square(c, x, 49, 145, 9, "#cf5b3c");
    for (let j = 0; j < 5; j++) square(c, x + 6 + j * 28, 8, 21, 26, "#214951");
    square(c, x + 6, 65, 144, 8, "#183f42");
  }
  square(c, -20, 73, 495, 13, "#13353c");
  for (let i = 0; i < 4; i++) square(c, 14 + i * 142, 79, 18, 138, "#235354");
  c.restore();
  disc(c, 450, 350, 79, "#17433d");
  disc(c, 568, 342, 94, "#1a3f3d");
  disc(c, 668, 323, 76, "#164645");
}
function badge(c: Pen) {
  c.save();
  c.translate(506, 186);
  c.rotate(0.212);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(0, -94);
    c.rotate(side * 0.48);
    square(c, -11, -250, 22, 245, "#2f858f");
    square(c, -2, -250, 5, 245, "#51b4b8");
    c.restore();
  }
  square(c, -109, -111, 218, 258, "#133443");
  square(c, -102, -104, 204, 244, "#e6e2c7");
  square(c, -95, -89, 190, 61, "#128387");
  square(c, -17, -115, 34, 31, "#cdbb7a");
  c.fillStyle = "#f4f1cf";
  c.font = "bold 27px Microsoft YaHei";
  c.fillText("临 时 通 行", -75, -47);
  square(c, -83, -13, 68, 87, "#76a4a6");
  disc(c, -49, 14, 18, "#204a54");
  disc(c, -49, 67, 31, "#204a54");
  square(c, -84, 70, 72, 33, "#e6e2c7");
  for (let j = 0; j < 4; j++) square(c, -5, 1 + j * 17, j % 2 ? 61 : 82, 4, "#406970");
  for (let i = 0; i < 38; i++) square(c, -83 + i * 4.49, 93, 0.98 + (i % 3), 30, "#284e56");
  c.restore();
}
function flat(c: Pen) {
  const pale = "#f2ad64";
  square(c, 369, 53, 238, 298, "#5a2f34");
  square(c, 379, 65, 219, 264, pale);
  square(c, 388, 184, 198, 145, "#b96343");
  disc(c, 432, 135, 42, "#ffda85");
  square(c, 395, 165, 69, 20, pale);
  square(c, 402, 227, 121, 68, "#713a37");
  for (let i = 0; i < 4; i++) square(c, 386 + i * 52, 231, 42, 19, "#af5d3f");
  const color = "#492c36";
  for (let i = 0; i < 2; i++) {
    c.save();
    c.translate(466 + 72 * i, 222);
    c.rotate(i ? 0.061 : -0.027);
    disc(c, 0, -56, 21, color);
    c.beginPath();
    c.roundRect(-27, -38, 56, 98, 25);
    c.fillStyle = color;
    c.fill();
    for (const s of [-1, 1]) square(c, s * 13 - 7, 37, 15, 87, color);
    c.restore();
  }
  square(c, 360, 309, 261, 35, "#46252e");
  for (let i = 0; i < 3; i++) {
    const x = 547 + 26 * i;
    square(c, x, 222, 21, 80, "#794741");
    square(c, x - 2, 204, 23, 19, "#874736");
  }
  square(c, 546, 221, 72, 4, "#f5a465");
}

export function stationAds() {
  return [
    art("云 岸 里", "首付三十万", "城 东    /    新 房", "#63241e", "#bb5b39", apartment),
    art("一步到家", "距公司仅需 30 分钟", "轨 道 沿 线    /    现 房", "#12383c", "#4c9b76", road),
    art("春招专场", "欢迎加入大家庭", "棉 川 南    /    驻 场", "#142e45", "#325e83", badge),
    art("安家  成家", "双人同行", "住 进 你 的 新 生 活", "#522134", "#c8794e", flat),
  ];
}
