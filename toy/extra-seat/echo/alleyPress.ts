import * as T from "three";
import { pi, scene, vec } from "./art";
import { dice, gradient, grain, haze, range, unlit } from "./reunionCraft";

type Ink = CanvasRenderingContext2D;
const apartments = ["201", "202", "204", "205", "206", "207", "208", "209"];
type Stamp =
  | "福"
  | "上联"
  | "下联"
  | "横批"
  | "开锁"
  | "消防"
  | "电表"
  | "危险"
  | "日光"
  | "夜光"
  | "干洗"
  | "签收"
  | "雨伞"
  | "柜门"
  | "禁烟"
  | "透气";
const designs: Stamp[] = [
  "福",
  "上联",
  "下联",
  "横批",
  "开锁",
  "消防",
  "电表",
  "危险",
  "日光",
  "夜光",
  "干洗",
  "签收",
  "雨伞",
  "柜门",
  "禁烟",
  "透气",
];
function type(
  c: Ink,
  word: string,
  color: string,
  y = 66,
  size = 91,
  x = 64,
  w = 108,
) {
  c.font = `bold ${String(
    size,
  )}px "KaiTi","STKaiti","Microsoft YaHei",sans-serif`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = color;
  c.fillText(word, x, y, w);
}
function enamel(c: Ink, title: string) {
  gradient(c, 0, 0, 128, 128, ["#162833", "#254854", "#15363c"], true);
  c.strokeStyle = "#889c91";
  c.lineWidth = 3;
  c.strokeRect(6, 9, 116, 110);
  type(c, title, "#d4d5b5", 66, 86, 64, 84);
  for (const x of [11, 117]) {
    c.fillStyle = "#061918";
    c.fillRect(x - 2, 60, 4, 7);
    c.fillStyle = "#64716a";
    c.fillRect(x - 1, 61, 2, 3);
  }
}
function spring(c: Ink, stamp: Stamp) {
  gradient(
    c,
    0,
    0,
    128,
    128,
    ["#541911", "#a2351f", "#97271a", "#79271e"],
    true,
  );
  c.strokeStyle = "#ca7b3d";
  c.lineWidth = 2;
  c.strokeRect(6, 6, 116, 116);
  const ink = "#d8a961";
  if (stamp === "上联" || stamp === "下联") {
    c.scale(1, 1 / 7);
    Array.from(stamp === "上联" ? "岁岁家中添喜气" : "年年门外报平安").forEach(
      (s, i) => type(c, s, ink, 102 + 116 * i, 94),
    );
  } else if (stamp === "横批") type(c, "人 寿 年 丰", ink, 66, 78);
  else {
    c.translate(64, 64);
    c.rotate(-pi / 4);
    c.translate(-64, -64);
    type(c, "福", ink, 66, 74);
    for (const q of [-1, 1]) {
      c.fillStyle = "#ebc968";
      c.beginPath();
      c.arc(64, 64 + q * 66, 5, 0, 2 * pi);
      c.fill();
    }
  }
}
function frosted(c: Ink, warm: boolean) {
  gradient(
    c,
    0,
    0,
    128,
    128,
    warm
      ? ["#663a29", "#a47850", "#6b5745", "#382924"]
      : ["#1d323b", "#49726e", "#3d6564", "#283e40"],
    true,
  );
  haze(c, 82, 34, 98, warm ? "#ffe2948f" : "#96ebe784");
  gradient(c, 0, 0, 128, 128, [
    "#17172477",
    "#11172100",
    "#11171d00",
    "#10161955",
  ]);
  for (let i = 0; i < 128; i += 5) {
    c.fillStyle = "#19293833";
    c.fillRect(i, 0, 1.3, 128);
    c.fillStyle = "#e8efe421";
    c.fillRect(i + 2, 0, 1, 128);
  }
  for (let j = 0; j < 117; j++) {
    const x = range(2, 126);
    const y = range(0, 122);
    c.fillStyle = "#0c172b29";
    c.fillRect(x, y, 1, range(3, 17));
    c.fillStyle = "#e1f8ff3c";
    c.fillRect(x - 0.8, y, 1.2, 1.7);
  }
}
function gauge(c: Ink, stamp: Stamp) {
  if (stamp === "电表") {
    gradient(c, 0, 0, 128, 128, ["#202522", "#1a211e", "#323731"], true);
    c.fillStyle = "#786747";
    c.fillRect(7, 9, 114, 39);
    type(c, "0 3 2 9 8", "#231c16", 30, 29);
    type(c, "kW · h", "#a9a389", 65, 18);
    c.fillStyle = "#929586";
    c.fillRect(12, 87, 103, 21);
    c.fillStyle = "#381817";
    c.fillRect(75, 87, 21, 21);
    return;
  }
  gradient(c, 0, 0, 128, 128, ["#625445", "#302e2a", "#222624"], true);
  for (let i = 0; i < 7; i++) {
    c.fillStyle = "#0e1618";
    c.fillRect(5, 7 + i * 17, 118, 12);
    c.fillStyle = "#89928e";
    c.fillRect(5, 5 + i * 17, 118, 2);
  }
}
function notice(c: Ink, stamp: Stamp) {
  c.fillStyle = stamp === "消防" ? "#8a2219" : "#b2a385";
  c.fillRect(0, 0, 128, 128);
  const ink = stamp === "消防" ? "#d4b892" : "#663120";
  c.lineWidth = 3;
  c.strokeStyle = ink;
  c.strokeRect(6, 6, 116, 116);
  switch (stamp) {
    case "开锁":
      type(c, "开 锁", ink, 32, 37);
      type(c, "疏 通", ink, 69, 37);
      type(c, "全 天 上 门", ink, 104, 19);
      break;
    case "消防":
      type(c, "消 火 栓", ink, 44, 46);
      type(c, "火 警   一 一 九", ink, 93, 25);
      break;
    case "禁烟":
      type(c, "楼 道 禁 烟", ink, 44, 44);
      type(c, "勿 堆 杂 物", ink, 96, 34);
      break;
    case "危险":
      type(c, "⚡", ink, 46, 62);
      type(c, "当 心 触 电", ink, 96, 31);
      break;
    case "干洗":
      type(c, "洗 护 须 知", ink, 24, 22);
      type(c, "深浅分开", ink, 48, 17);
      type(c, "口袋清空", ink, 72, 17);
      type(c, "贵重衣物请干洗", ink, 101, 16);
      break;
    case "雨伞":
      type(c, "寻 物", ink, 25, 27);
      type(c, "除夕落了一把", ink, 51, 16);
      type(c, "红色的长柄伞", ink, 73, 16);
      type(c, "请交二〇三", ink, 100, 19);
      break;
    default:
      type(c, "棉川  →  广州", ink, 27, 24);
      for (let x = 10; x < 117; x += range(2, 4)) {
        c.fillStyle = "#39281c";
        c.fillRect(x, 48, range(0.5, 2), 35);
      }
      type(
        c,
        stamp === "签收" ? "203   周宁 收" : "丰收街  ·  自提",
        ink,
        102,
        21,
      );
  }
}
function drawStamp(c: Ink, i: number) {
  if (i < 8) enamel(c, apartments[i]);
  else {
    const stamp = designs[i - 8];
    if (i < 12) spring(c, stamp);
    else if (stamp === "日光" || stamp === "夜光") frosted(c, stamp === "夜光");
    else if (stamp === "电表" || stamp === "透气") gauge(c, stamp);
    else {
      notice(c, stamp);
    }
  }
}
// Small household decals share one atlas and a single draw per floor.
export function facadePress() {
  const atlas = unlit(1024, 384, (c) => {
    for (let i = 0; i < 24; i++) {
      c.save();
      c.translate((i % 8) * 128, Math.floor(i / 8) * 128);
      c.beginPath();
      c.rect(0, 0, 128, 128);
      c.clip();
      c.save();
      drawStamp(c, i);
      c.restore();
      grain(c, 128, 128, 1700, 0.113);
      for (let j = 0; j < 9; j++) {
        c.fillStyle = dice() > 0.5 ? "#4b2c273a" : "#b0a78635";
        c.fillRect(range(-4, 126), range(-4, 120), range(2, 7), range(0.5, 2));
      }
      c.restore();
    }
  });
  const xyz: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  function put(
    id: number | Stamp,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    angle: number,
    rot = 0,
    pitch = 0,
  ) {
    const k = typeof id === "number" ? id : designs.indexOf(id) + 8;
    const u = (k % 8) * 128;
    const v = Math.floor(k / 8) * 128;
    const offset = xyz.length / 3;
    const e = new T.Euler(pitch, angle, rot, "YXZ");
    for (const [a, b] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]) {
      const q = vec((a - 0.5) * w, (b - 0.5) * h, 0).applyEuler(e);
      xyz.push(x + q.x, y + q.y, z + q.z);
      uv.push((u + 2 + a * 124) / 1024, 1 - (v + 126 - b * 124) / 384);
    }
    index.push(offset, offset + 1, offset + 2, offset + 2, offset + 3, offset);
  }
  function print() {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.setIndex(index);
    scene.add(new T.Mesh(g, atlas));
    xyz.length = 0;
    uv.length = 0;
    index.length = 0;
  }
  return { put, print };
}
export type FacadePress = ReturnType<typeof facadePress>["put"];
