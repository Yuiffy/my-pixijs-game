import type * as T from "three";
import { paint } from "./art";

type Ink = CanvasRenderingContext2D;
const white = "#f4fbf4";
const green = "#b3ded0";
const middle = 161;

function text(c: Ink, x: number, y: number, value: string, size: number, color: string, bold = false) {
  c.font = `${bold ? "bold " : ""}${size}px 'Microsoft YaHei', sans-serif`;
  c.fillStyle = color;
  c.fillText(value, x, y);
}
function path(c: Ink, color: string, d: string, width = 0) {
  if (width) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke(new Path2D(d));
  } else {
    c.fillStyle = color;
    c.fill(new Path2D(d));
  }
}
function dot(c: Ink, x: number, y: number, radius: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, radius, 0, Math.PI * 2);
  c.fill();
}

// Both contact photos are crops from the same trip. Keep Dad recognisable
// at the size of a contact thumbnail by carrying over his glasses and collar.
export function portrait(c: Ink, x: number, y: number, size: number, dad: boolean) {
  c.save();
  c.translate(x - size / 2, y - size / 2);
  c.scale(size / 100, size / 100);
  c.beginPath();
  c.roundRect(0, 0, 100, 100, 14);
  c.clip();
  const sky = c.createLinearGradient(0, 0, 0, 78);
  sky.addColorStop(0, dad ? "#71aeb4" : "#d7927b");
  sky.addColorStop(1, "#ffe0a3");
  c.fillStyle = sky;
  c.fillRect(0, 0, 100, 100);
  dot(c, dad ? 83 : 17, 26, 10, "#ffefbf");
  path(c, "#769b8d", "M0 46L25 30 73 52 87 42 101 48V77H0Z");
  path(c, "#42685a", "M0 49L16 54 44 48 71 62 89 52 100 50V81H0Z");
  path(c, "#e0bc75", "M0 63Q61 75 100 64V100H0Z");
  path(c, "#aa6247", "M39 55H61V79H39Z");
  path(c, dad ? "#29455b" : "#872e33", "M4 100Q6 83 18 78L38 69Q50 75 62 69L82 78Q94 83 96 100Z");
  if (dad) {
    path(c, "#e0b891", "M30 72L50 74 70 72 54 100H46Z");
    path(c, "#985854", "M45 75V97M55 75V97M36 82H64M41 91H59", 2);
    path(c, "#fff0cc", "M35 65L49 74 41 83 31 71ZM65 65L51 74 59 83 69 71Z");
    path(c, "#507285", "M26 76L40 100M74 76L60 100", 3);
  } else {
    path(c, "#b55648", "M34 63L66 63 69 72 50 92 31 72Z");
    path(c, "#f5c78b", "M34 68L55 84 47 100", 2);
    dot(c, 71, 25, 15, "#373037");
  }
  dot(c, 26, 46, 6, "#d58f6c");
  dot(c, 74, 46, 6, "#d58f6c");
  path(c, "#edb180", "M26 38Q23 14 50 14Q77 14 74 38L72 53Q69 65 55 70Q38 74 28 54Z");
  path(c, "#ffd29a", "M32 29H69Q73 54 55 65Q38 72 31 48Z");
  path(c, "#403b39", dad
    ? "M26 47C14 22 31 7 52 8Q80 8 74 46L68 29 60 23Q51 29 32 29Z"
    : "M26 47C11 31 25 7 46 8Q85 5 74 47Q63 36 58 22Q51 35 28 37Z");
  path(c, "#a8a39a", "M23 29L31 31 27 47 25 44ZM69 29L76 33 73 46Z");
  path(c, "#777570", dad ? "M31 22Q50 22 58 14M39 25Q55 24 61 16" : "M33 29Q50 23 54 12", 2);
  path(c, "#674437", "M32 39Q37 35 43 37M57 37Q63 35 68 39", 2.2);
  dot(c, 38, 45, 2.2, "#342422");
  dot(c, 62, 45, 2.2, "#342422");
  path(c, "#c68058", "M50 45L47 53H51", 1.6);
  path(c, dad ? "#905439" : "#a43c38", "M44 59Q50 63 56 59", 1.8);
  path(c, "#34383a", "M24 42H28M28 41Q37 37 47 41C49 54 28 54 28 41M47 43Q50 41 53 43M53 41Q62 37 72 41C72 54 51 54 53 41M72 42H76", 2);
  if (!dad) for (const side of [25, 75]) dot(c, side, 54, 3, "#ffde8c");
  c.restore();
}

function status(c: Ink) {
  text(c, 44, 20, "06:42", 14, white, true);
  for (let i = 0; i < 4; i++) c.fillRect(240 + 5 * i, 22 - i * 3, 3, 3 + i * 3);
  path(c, white, "M266 12H289V25H266ZM292 16V21", 1.6);
  c.fillRect(268.5, 14.5, 16, 8);
}

function history(c: Ink) {
  c.fillStyle = "#163e3a";
  c.fillRect(0, 0, 322, 608);
  status(c);
  path(c, white, "M30 46L21 55 30 64", 2.6);
  text(c, middle, 57, "家里", 28, white, true);
  for (const x of [279, 287, 295]) dot(c, x, 55, 2, white);
  c.fillStyle = "#eef2e9";
  c.fillRect(0, 84, 322, 524);
  c.fillStyle = "#d6e4db";
  c.fillRect(0, 84, 322, 39);
  text(c, 94, 104, "近 11 个月通话记录", 17, "#23524a", true);
  text(c, 247, 104, "通话时长", 16, "#315f55");
  // Outgoing in chronological order. Dad initiates the seventh call.
  const calls = [
    ["4月5日", "妈", "16:28"], ["5月12日", "爸", "12:51"],
    ["7月3日", "妈", "08:16"], ["8月22日", "妈", "05:37"],
    ["10月1日", "爸", "03:05"], ["11月16日", "妈", "01:40"],
  ];
  calls.forEach(([date, who, duration], i) => {
    const y = 161 + i * 76;
    portrait(c, 43, y, 48, who === "爸");
    c.save();
    c.textAlign = "left";
    text(c, 82, y - 10, who, 24, "#182e2c", true);
    text(c, 82, y + 16, date, 16, "#47615b");
    c.translate(138, y - 12);
    path(c, "#2c8c6d", "M-5 5L5 -5M-4 -5H5V4", 2.4);
    c.restore();
    text(c, 247, y, duration, 31, i === calls.length - 1 ? "#9d442e" : "#1c453d", true);
    c.fillStyle = "#c5d4cc";
    c.fillRect(81, y + 37, 221, 1);
  });
}

function receiver(c: Ink, x: number, accept: boolean) {
  c.save();
  c.translate(x, 479);
  dot(c, 0, 0, 34, accept ? "#23be77" : "#e4524b");
  if (accept) c.rotate(-2.36);
  path(c, white, "M-19 4C-19 -12 19 -12 19 4Q19 8 15 8L9 6Q7 5 8 0Q0 -3 -8 0Q-7 5 -9 6L-15 8Q-19 8 -19 4Z");
  c.restore();
  text(c, x, 542, accept ? "接听" : "挂断", 18, white);
}

function callBackground(c: Ink) {
  const dusk = c.createLinearGradient(0, 0, 0, 608);
  dusk.addColorStop(0, "#12332e");
  dusk.addColorStop(0.45, "#214d46");
  dusk.addColorStop(1, "#081b1e");
  return dusk;
}

function timer(c: Ink, seconds: number) {
  const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
  const remainder = String(seconds % 60).padStart(2, "0");
  text(c, middle, 305, `${minutes}:${remainder}`, 36, white, true);
}

function voice(c: Ink, live: boolean) {
  c.fillStyle = callBackground(c);
  c.fillRect(0, 0, 322, 608);
  path(c, "#23534c", "M0 348L40 324 85 350 154 336 192 359 264 314 322 342V388H0Z");
  path(c, "#1b453e", "M0 322L106 361 143 357 202 367 271 337 322 324V393H0Z");
  path(c, "#153b37", "M0 341L45 351 103 376 155 371 197 380 262 367 322 342V398H0Z");
  path(c, "#082b29", "M0 351Q59 371 132 389L78 392 0 389ZM322 356Q246 375 226 394L322 390Z");
  path(c, "#427168", "M56 399H133M142 408H194M167 400H233M116 417H145", 1.2);
  status(c);
  text(c, middle, 61, "微信语音", 17, green);
  portrait(c, middle, 150, 112, true);
  text(c, middle, 250, "爸", 43, white, true);
  if (live) {
    timer(c, 0);
    for (const x of [61, 261]) dot(c, x, 479, 29, "#ffffff20");
    path(c, white, "M56 469A5 5 0 0 1 66 469V479A5 5 0 0 1 56 479ZM51 479A10 10 0 0 0 71 479M61 489V494M56 494H66", 2);
    path(c, white, "M247 474H252L259 468V490L252 484H247Z");
    path(c, white, "M264 473Q271 479 264 485M269 469Q280 479 269 489", 2.3);
    text(c, 61, 542, "静音", 17, white);
    text(c, 261, 542, "免提", 17, white);
    receiver(c, middle, false);
  } else {
    text(c, middle, 304, "邀请你语音通话", 22, white);
    receiver(c, 78, false);
    receiver(c, 244, true);
  }
}

const ticks = new WeakMap<T.CanvasTexture, number>();

/** Repaint just the clock on the connected screen, including on replay. */
export function setCallTime(texture: T.CanvasTexture, seconds: number): void {
  const time = Math.max(0, Math.min(5999, Math.floor(seconds)));
  if (!Number.isFinite(time) || ticks.get(texture) === time) return;
  const canvas: HTMLCanvasElement = texture.image;
  const c = canvas.getContext("2d")!;
  c.fillStyle = callBackground(c);
  c.fillRect(93, 280, 136, 50);
  timer(c, time);
  texture.needsUpdate = true;
  ticks.set(texture, time);
}

export function yearCalls(): [T.CanvasTexture, T.CanvasTexture, T.CanvasTexture] {
  const screen = (draw: (c: Ink) => void) => paint(644, 1216, c => {
    c.scale(2, 2);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineCap = "round";
    c.lineJoin = "round";
    draw(c);
  });
  const live = screen(c => voice(c, true));
  ticks.set(live, 0);
  return [screen(history), screen(c => voice(c, false)), live];
}
