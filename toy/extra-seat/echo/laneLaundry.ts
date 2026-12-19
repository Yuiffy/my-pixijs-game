import { yard } from "./laneRear";
import { roomDetails } from "./laneRoom";
import { LaneBatch } from "./laneBatch";
import { dryers, catBeds } from "./laneWashers";
import { alleyCat } from "./laneCat";
import * as T from "three";
import {
  box,
  bright,
  floor,
  half,
  label,
  light,
  paint,
  piece,
  plane,
  pool,
  scene,
  shadow,
} from "./art";
import { curb as base, laundryWalls, shell, furniture } from "./lanePlan";
import { dryer, decoys } from "./plan";
import type { Play } from "./play";

const jade = 0x27605f;
const steel = 0xa1afb0;

function building() {
  floor(21.06, 33.22, 10.12, 8.44, 0xc1b797, 3);
  floor(21.06, 41.22, 10.12, 7.57, 0x968e81, 1, false);
  for (const [l, r, n, s, h] of shell) {
    const w = r - l;
    const d = s - n;
    const x = (l + r) * 0.5;
    const z = (n + s) * 0.5;
    box(x, base + h * 0.5, z, w, h, d, 0xb9b7aa, 0);
    box(x, base + 0.57, z, w + 0.052, 1.14, d + 0.058, 0x417370, 3);
    box(x, base + 1.14, z, w + 0.061, 0.048, d + 0.061, steel);
    box(x, base + 0.096, z, w + 0.077, 0.192, d + 0.073, 0x215458);
  }
  for (const z of [34.1, 41.5]) {
    box(16.1, base + 9.35, z, 0.201, 13.3, 2.811, 0x86978d, 3);
    box(16.06, base + 2.702, z, 0.48, 0.38, 3.142, 0x1b322f);
    for (const side of [-1, 1]) {
      box(16.065, base + 1.33, z + side * 1.432, 0.262, 2.66, 0.108, jade);
      box(16.064, base + 0.087, z + side * 1.421, 0.346, 0.174, 0.17, steel);
    }
    box(16.034, base + 0.011, z, 0.396, 0.022, 2.823, steel);
  }
  for (const z of [31.5, 35.1]) {
    light(19.27, base + 2.88, z, 0xa4fff4, 3.53, true);
    light(22.97, base + 2.88, z, 0xffcd81, 5.24, true);
  }
  for (const x of [18.28, 22.54]) {
    box(x, base + 2.856, 37.418, 2.87, 0.546, 0.281, jade);
    pool(x, base + 2.11, 38.09, 0xffb268, 3.52, 4.32);
  }
  label(
    15.789,
    base + 2.791,
    34.1,
    3.416,
    0.576,
    -half,
    "暖风  ·  自助洗衣",
    "投币烘干    /    后巷取衣",
    "#123e40",
    "#afffe8",
  );
  label(
    15.795,
    base + 2.791,
    41.5,
    3.371,
    0.564,
    -half,
    "后巷取衣",
    "自助洗衣店内投币开闸",
    "#192926",
    "#fce5a0",
  );
  label(16.356, base + 2.784, 41.5, 3.319, 0.491, half, "老街   ↑", "直通地铁口", "#143e39", "#8dfbd0");
  pool(15.56, base + 2.25, 34.1, 0x67ffeb, 4.91, 5);
  pool(15.56, base + 2.25, 41.5, 0xffa763, 3.79, 4.56);
}

function awningGate() {
  const barrier = laundryWalls();
  const map = paint(512, 512, (c, w, h) => {
    c.fillStyle = "#3e5255";
    c.fillRect(0, 0, w, h);
    for (let n = 0; n < 32; n++) {
      const y = n * 16;
      const g = c.createLinearGradient(0, y, 0, y + 16);
      g.addColorStop(0, "#14171b");
      g.addColorStop(0.23, "#61777a");
      g.addColorStop(0.68, "#48575c");
      g.addColorStop(1, "#1c2f33");
      c.fillStyle = g;
      c.fillRect(0, y, w, 16);
    }
    c.fillStyle = "#cfaf73";
    c.fillRect(0, h - 18, w, 18);
    for (let i = -1; i < 18; i++) {
      c.fillStyle = "#272024";
      c.beginPath();
      c.moveTo(i * 32, h);
      c.lineTo(i * 32 + 12, h - 18);
      c.lineTo(i * 32 + 28, h - 18);
      c.lineTo(i * 32 + 16, h);
      c.fill();
    }
    c.fillStyle = "#e5dcb189";
    c.textAlign = "center";
    c.font = "bold 62px KaiTi";
    c.fillText("取 衣 通 道", 256, 239);
    c.font = "bold 30px Microsoft YaHei";
    c.fillText("投币时自动开门", 256, 312);
  });
  const gate = plane(
    new T.MeshBasicMaterial({ map, side: T.DoubleSide }),
    16.071,
    base + 1.265,
    41.5,
    2.844,
    2.53,
    -half,
  );
  const lamp = bright(0xd26e39).clone();
  for (const s of [-1, 1]) piece(scene, lamp, 15.913, base + 2.35, 41.5 + s * 1.35, 0.052, 0.159, 0.091);
  let raised = -1;
  return (dt: number, running: boolean) => {
    if (raised < 0) raised = running ? 1 : 0;
    if (running) raised = Math.min(1, raised + dt * 1.03);
    else raised = 0;
    barrier.h = running ? 0 : 3.27;
    gate.position.y = base + 1.265 + 2.58 * raised;
    gate.visible = raised < 1;
    lamp.color.setHex(running ? 0x87fdc9 : 0xe05629);
  };
}

function fixtures() {
  for (const [l, r, n, s, h] of furniture) {
    const w = r - l;
    const d = s - n;
    const x = (l + r) * 0.5;
    const z = (n + s) * 0.5;
    if (l === 23.47 || l === 23.32 || l === 22.536) continue;
    box(x, base + h * 0.5, z, w, h, d, 0x88725b, 2);
    shadow(x, z, w * 1.46, d * 1.49);
  }
  for (let j = 0; j < 3; j++) {
    const z = dryer.z - (2 - j) * 1.424;
    box(24.715, base + 1.092, z, 2.49, 2.184, 1.392, steel);
  }
  label(
    23.435,
    base + 2.346,
    32.715,
    4.161,
    0.373,
    -half,
    "投一枚硬币 · 暖风三分钟",
    "后巷取衣通道同时开启",
    "#54342c",
    "#ffdea1",
  );
}

export function laundry() {
  const gate = awningGate();
  building();
  fixtures();
  const b = new LaneBatch(base, "暖风自助洗衣");
  const spin = dryers(b);
  catBeds(b);
  roomDetails(b);
  const air = yard(b);
  b.bake();
  const cat = alleyCat();
  const index = decoys.indexOf(dryer);
  let previous = -1;
  return (clock: number, p?: Play) => {
    const dt = previous < 0 ? 0 : Math.max(0, clock - previous);
    previous = clock;
    const active = !!p?.dryer;
    gate(dt, active);
    b.root.visible = !p || (p.x > -8 && p.z > 12 && p.z < 60);
    spin(clock, dt, active, p?.decoys[index]?.remaining || 0);
    air(clock);
    cat(clock, dt, active, p);
  };
}
