import * as T from "three";
import { paint, pi } from "./art";
import { stationAds } from "./laneStationAds";

type Pen = CanvasRenderingContext2D;
type Draw = (c: Pen, w: number, h: number) => void;
export type StationPanel = T.MeshBasicMaterial;
const white = "#f1fce8";
const lemon = "#ffda71";
const cyan = "#9bffef";
const line = "#117d89";
const ink = "#112930";
const deep = "#0d1e26";

function card(w: number, h: number, draw: Draw) {
  return new T.MeshBasicMaterial({ map: paint(w, h, draw), fog: true });
}
function words(
  c: Pen,
  text: string,
  x: number,
  y: number,
  size: number,
  color = white,
  font = "Microsoft YaHei",
  width = 1080,
) {
  c.fillStyle = color;
  c.font = `600 ${size}px ${font}`;
  c.fillText(text, x, y, width);
}
function circle(c: Pen, x: number, y: number, r: number, color: string) {
  c.beginPath();
  c.arc(x, y, r, 0, 2 * pi);
  c.fillStyle = color;
  c.fill();
}
function rect(c: Pen, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
function dash(c: Pen, points: number[][], size: number, color: string) {
  c.beginPath();
  c.lineJoin = "round";
  c.lineCap = "round";
  c.lineWidth = size;
  c.strokeStyle = color;
  points.forEach(([x, y], i) => {
    if (i) c.lineTo(x, y);
    else c.moveTo(x, y);
  });
  c.stroke();
}
function train(c: Pen, x: number, y: number, r: number, bg: string, fg: string) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  circle(c, 0, 0, 1, bg);
  c.beginPath();
  c.roundRect(-0.56, -0.7, 1.12, 1.104, 0.206);
  c.fillStyle = fg;
  c.fill();
  rect(c, -0.427, -0.461, 0.854, 0.424, bg);
  rect(c, -0.245, -0.605, 0.49, 0.062, bg);
  for (const s of [-1, 1]) {
    circle(c, s * 0.324, 0.194, 0.085, bg);
    dash(
      c,
      [
        [s * 0.253, 0.342],
        [s * 0.509, 0.673],
      ],
      0.087,
      fg,
    );
  }
  rect(c, -0.353, 0.519, 0.706, 0.062, fg);
  c.restore();
}
function direction(c: Pen, x: number, y: number, a: number, s: number, color: string) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(s, s);
  dash(
    c,
    [
      [-0.93, 0],
      [0.83, 0],
    ],
    0.248,
    color,
  );
  dash(
    c,
    [
      [0.127, -0.705],
      [0.83, 0],
      [0.127, 0.705],
    ],
    0.248,
    color,
  );
  c.restore();
}

function mainBoard() {
  return card(1152, 162, (c, w, h) => {
    rect(c, 0, 0, w, h, deep);
    rect(c, 0, h - 7, w, 7, line);
    train(c, 77, 79, 53, "#208886", white);
    words(c, "双 人 同 行", 158, 85, 57);
    words(c, "TWO  PASSENGERS", 161, 128, 24, "#accec7", "Arial");
    rect(c, 505, 28, 2, 101, "#33535a");
    words(c, "朱村方向", 539, 78, 37, white);
    words(c, "To Zhucun", 542, 118, 24, "#a5bfc1", "Arial");
    rect(c, 740, 23, 385, 107, "#070f15");
    words(c, "末班车", 755, 86, 38, lemon);
    words(c, "23:51", 909, 97, 62, "#ffa63b", "Consolas");
    for (let i = 24; i < 129; i += 5) rect(c, 740, i, 385, 1, "#18070542");
  });
}
function guide(title: string, sub: string, a: number, way: boolean) {
  return card(760, 144, (c, w, h) => {
    rect(c, 0, 0, w, h, way ? ink : deep);
    rect(c, 0, h - 7, w, 7, way ? line : "#a87433");
    direction(c, 74, 68, a, 42, way ? cyan : lemon);
    words(c, title, 147, 75, 54, way ? white : lemon, "Microsoft YaHei", 556);
    words(c, sub, 150, 117, 23, "#b5d2cd", "Arial", 560);
    if (way) train(c, w - 74, 69, 43, line, white);
    else {
      rect(c, w - 127, 24, 99, 87, lemon);
      words(c, "B", w - 105, 95, 76, ink, "Arial");
    }
  });
}
function stationName(terminal: boolean) {
  return card(486, 198, (c, w, h) => {
    rect(c, 0, 0, w, h, "#e1e9da");
    rect(c, 0, h - 26, w, 26, line);
    train(c, 76, 86, 51, "#165b63", "#eef1de");
    words(c, terminal ? "朱 村" : "棠 下", 152, 97, 78, ink);
    words(c, terminal ? "Zhucun" : "Tangxia", 156, 145, 33, "#296063", "Arial");
  });
}
function lineMap(terminal: boolean) {
  return card(956, 247, (c, w, h) => {
    rect(c, 0, 0, w, h, "#eef1e5");
    rect(c, 0, 0, w, 56, ink);
    train(c, 40, 28, 21, line, white);
    words(c, terminal ? "朱村站   /   出站" : "棠下站   /   朱村方向", 80, 40, 33);
    words(c, terminal ? "Zhucun    Exit" : "Tangxia    To Zhucun", 489, 40, 25, "#9abfbd", "Arial");
    const names = ["棠下", "黄村", "朱村"];
    const subs = ["Tangxia", "Huangcun", "Zhucun"];
    rect(c, 64, 145, 827, 12, terminal ? "#85928e" : line);
    c.textAlign = "center";
    names.forEach((name, i) => {
      const x = 168 + i * 317;
      const here = i === (terminal ? 2 : 0);
      circle(c, x, 151, 19, here ? "#b3342d" : "#638078");
      circle(c, x, 151, 10, here ? lemon : white);
      words(c, name, x, 122, 42, here ? "#9b3325" : ink);
      words(c, subs[i], x, 207, 24, "#395d5a", "Arial");
      if (i < 2) direction(c, x + 155, 151, 0, 18, white);
    });
  });
}
function fareMachine(quiet: boolean) {
  return card(492, 352, (c, w, h) => {
    rect(c, 0, 0, w, h, "#10262e");
    rect(c, 0, 0, w, 47, line);
    words(c, "单程票   /   Single Journey", 17, 33, 23);
    words(c, "23:51", 387, 35, 28, white, "Consolas");
    rect(c, 18, 60, w - 36, 130, "#19373e");
    dash(
      c,
      [
        [74, 98],
        [142, 98],
        [203, 153],
        [364, 153],
        [408, 112],
      ],
      7,
      "#4d969e",
    );
    for (const [x, y] of [
      [74, 98],
      [203, 153],
      [364, 153],
      [408, 112],
    ]) {
      circle(c, x, y, 12, "#9cced0");
      circle(c, x, y, 7, "#315956");
    }
    rect(c, 18, 199, w - 36, 91, "#0a1a23");
    words(c, quiet ? "暂停服务" : "余 额 不 足", 46, 258, 42, quiet ? "#f69956" : "#ffd458");
    words(c, quiet ? "OUT OF SERVICE" : "RETRY", 315, 263, 18, "#ffd2a1", "Arial");
    words(c, "请到客服中心办理   /   Service Centre", 24, 329, 22, "#9acdc8");
    for (let i = 0; i < h; i += 4) rect(c, 0, i, w, 1, "#07121436");
  });
}
function pressure(on: number) {
  return card(512, 129, (c, w, h) => {
    const active = on === 2;
    const color = active ? cyan : lemon;
    rect(c, 0, 0, w, h, "#07161c");
    rect(c, 0, h - 5, w, 5, active ? "#5adab6" : "#79562b");
    for (let j = 0; j < 2; j++) {
      const x = 44 + j * 55;
      const tint = j < on ? cyan : "#8a7a61";
      circle(c, x, 38, 14, tint);
      rect(c, x - 17, 57, 34, 39, tint);
      rect(c, x - 11, 92, 22, 15, tint);
    }
    words(c, active ? "请通行" : on ? "等一人" : "候车", 155, 83, 48, color);
    words(c, `${on} / 2`, 328, 87, 54, color, "Consolas");
    for (let i = 0; i < 126; i += 4) rect(c, 0, i, w, 1, "#07121442");
  });
}
function counterBoard(claimed: boolean) {
  return card(394, 114, (c, w, h) => {
    rect(c, 0, 0, w, h, "#07171e");
    circle(c, 43, 57, 15, claimed ? cyan : lemon);
    words(c, claimed ? "已 领 取" : "待 领 取", 83, 76, 49, claimed ? cyan : lemon);
    for (let i = 0; i < h; i += 4) rect(c, 0, i, w, 1, "#07121432");
  });
}
export function platformPrint() {
  return {
    hall: mainBoard(),
    street: guide("南边二巷", "Nanbian Lane", -0.5 * pi, false),
    ride: guide("上车   01 车厢", "Boarding   Car 01", pi, true),
    arrival: guide("下车   03 车厢", "Alighting   Car 03", pi, true),
    bay: guide("01   静音车厢", "Quiet Carriage", 0.5 * pi, true),
    off: guide("03   下车", "Alighting   Zhucun", 0.5 * pi, true),
    project: guide("云岸里   开放日", "Open House", -0.5 * pi, false),
    left: guide("双人闸   进站", "Two passengers", pi, true),
    right: guide("双人闸   进站", "Two passengers", 0, true),
    inlet: stationName(false),
    end: stationName(true),
    trip: lineMap(false),
    after: lineMap(true),
    machine: [fareMachine(false), fareMachine(true)],
    pressure: [pressure(0), pressure(1), pressure(2)],
    claim: [counterBoard(false), counterBoard(true)],
    panels: stationAds(),
  };
}
export type MetroPrint = ReturnType<typeof platformPrint>;
