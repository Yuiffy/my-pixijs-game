import * as T from "three";
import {
  box,
  ball,
  tube,
  bright,
  glow,
  half,
  label,
  light,
  line,
  paint,
  pi,
  piece,
  plane,
  pool,
  scene,
  vec,
} from "./art";
import { inspection } from "./sidePlan";
import { dist } from "./plan";
import type { Play } from "./play";

const y = -7.2;
const rust = 0x854733;
const steel = 0x374549;
const brass = 0xbb9158;

function toolChest() {
  for (const x of [19.72, 20.59]) {
    for (const z of [96.77, 97.18]) {
      tube(x, y + 0.081, z, x, y + 0.627, z, 0.034, steel);
      ball(x, y + 0.051, z, 0.096, 0.119, 0.052, 0x161c1e);
    }
    tube(x, y + 0.63, 96.7, x, y + 0.63, 97.24, 0.03, 0x9b9381);
  }
  for (const h of [0.168, 0.59, 0.862]) {
    box(20.16, y + h, 96.97, 1.13, 0.057, 0.6, 0xaf3c25);
    if (h !== 0.862) {
      box(20.16, y + h + 0.056, 96.69, 1.13, 0.11, 0.039, 0x982316);
      box(20.16, y + h + 0.056, 97.25, 1.13, 0.11, 0.039, 0x982316);
    }
  }
  box(20.16, y + 0.722, 96.97, 1.059, 0.212, 0.589, 0xa6371e);
  for (const x of [19.9, 20.42]) box(x, y + 0.721, 97.269, 0.264, 0.039, 0.036, brass);
  for (let i = 0; i < 4; i++) box(
      20.23,
      y + 0.236 + i * 0.059,
      96.97,
      0.48,
      0.058,
      0.41,
      i === 3 ? 0x93653a : 0x907863,
      2,
    );
  box(19.91, y + 0.901, 96.97, 0.46, 0.019, 0.454, 0xf2ecc9);
  for (let j = 0; j < 11; j++) box(19.91, y + 0.914, 96.81 + j * 0.029, 0.36, 0.003, 0.004, 0xa7a794);
  tube(19.704, y + 0.929, 96.81, 19.786, y + 0.927, 97.066, 0.011, 0xe89722);
  label(
    20.16,
    y + 0.417,
    97.251,
    0.94,
    0.18,
    0,
    "卷 尺  ·  验 房",
    "",
    "#233c3e",
    "#ffefbc",
  );
  const roll = new T.Group();
  roll.position.set(20.409, y + 0.975, 97.057);
  scene.add(roll);
  piece(roll, bright(0x1a2529), 0, 0, 0, 0.208, 0.171, 0.119, 1);
  piece(roll, bright(0xe19331), 0, 0.005, 0, 0.179, 0.152, 0.122, 1);
  piece(roll, bright(0x2a383c), 0, 0, 0, 0.081, 0.137, 0.081, 2).rotation.x =
    half;
  piece(roll, bright(0x272125), -0.101, -0.063, 0, 0.105, 0.031, 0.086);
  return roll;
}
function plaster() {
  // Bags of plaster with folded tops, scaffolding and a box of rejected fittings.
  for (let i = 0; i < 6; i++) {
    const shift = (i % 2) * 0.068;
    for (const dx of [-0.702, 0.702]) {
      box(
        21.34 + dx + shift,
        y + 0.136 + i * 0.216,
        100.12,
        1.24,
        0.204,
        0.74,
        0xd4c5a6,
        0,
        shift,
      );
      box(
        21.34 + dx + shift,
        y + 0.17 + i * 0.216,
        99.734,
        1.03,
        0.045,
        0.017,
        i % 3 ? 0x32787d : 0x9c3b26,
      );
      box(
        21.34 + dx + shift - 0.49,
        y + 0.134 + i * 0.216,
        99.744,
        0.073,
        0.171,
        0.034,
        0xbba88b,
      );
    }
  }
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) {
      const x = 27.63 + (j - 1) * 0.731;
      box(
        x,
        y + 0.057 + i * 0.107,
        95.77,
        0.703,
        0.098,
        0.988,
        i % 2 ? 0xc99f74 : 0x9e754e,
        2,
      );
      box(
        x - 0.239,
        y + 0.059 + i * 0.107,
        96.275,
        0.044,
        0.096,
        0.021,
        0x8b7460,
      );
    }
  for (const x of [26.85, 28.48]) {
    for (const z of [95.36, 96.39]) {
      tube(x, y, z, x, y + 2.596, z, 0.034, steel);
      for (let i = 0; i < 5; i++) tube(
          x,
          y + 0.437 + i * 0.47,
          z,
          x,
          y + 0.529 + i * 0.47,
          z,
          0.046,
          rust,
        );
    }
    tube(x, y + 1.47, 95.28, x, y + 1.47, 96.46, 0.03, brass);
  }
  for (const z of [95.36, 96.39]) {
    for (const h of [1.35, 2.42]) tube(26.73, y + h, z, 28.63, y + h, z, 0.022, steel);
    tube(26.85, y + 0.389, z, 28.48, y + 2.39, z, 0.018, brass);
    tube(26.85, y + 2.39, z, 28.48, y + 0.389, z, 0.018, brass);
  }
  box(27.66, y + 1.45, 95.87, 1.68, 0.082, 0.96, 0xb9875a, 2);
  for (let i = 0; i < 4; i++) tube(
      27.16 + 0.304 * i,
      y + 1.49,
      95.9,
      27.16 + 0.304 * i,
      y + 1.764,
      95.9,
      0.131,
      i % 2 ? 0xbeb793 : 0x889695,
    );
  for (const z of [104.37, 104.91]) {
    tube(27.48, y + 0.029, z, 27.48, y + 1.21, z, 0.045, 0xd29930);
    tube(28.94, y + 0.029, z, 28.94, y + 1.21, z, 0.045, 0xd29930);
    for (const h of [0.38, 1.12]) tube(27.48, y + h, z, 28.94, y + h, z, 0.036, 0xb88422);
  }
  label(
    28.24,
    y + 0.748,
    104.345,
    1.31,
    0.39,
    pi,
    "未 交 付",
    "临边危险",
    "#8c251c",
    "#f5e0bf",
  );
  for (let j = 0; j < 5; j++) {
    const x = 18.26 + j * 0.214;
    box(x, y + 0.896, 105.84, 0.201, 1.74, 0.88, 0x96734f, 2, 0.03, 0, 0.14);
    box(x, y + 1.347, 105.367, 0.203, 0.08, 0.067, 0x49372d);
  }
}

function finishLine() {
  for (const dx of [-1.11, 0, 1.11]) {
    box(23.26 + dx, y + 0.45, 111.24, 1.104, 0.914, 0.971, 0x8f6646, 2);
    box(23.26 + dx, y + 0.513, 110.731, 1.02, 0.743, 0.052, 0xa5815a, 2);
    box(23.26 + dx, y + 0.751, 110.683, 0.31, 0.041, 0.041, steel);
  }
  box(23.26, y + 0.946, 111.24, 3.48, 0.077, 1.073, 0xe1dac3, 1);
  box(23.24, y + 0.982, 111.178, 1.2, 0.049, 0.673, 0x969d97);
  box(23.24, y + 1.015, 111.178, 1.12, 0.018, 0.61, 0x354845);
  line(
    [
      [23.24, y + 1, 111.571],
      [23.24, y + 1.35, 111.571],
      [23.24, y + 1.362, 111.31],
      [23.24, y + 1.22, 111.27],
    ],
    0.026,
    0xa5aca6,
  );
  for (let i = 0; i < 10; i++) {
    const x = 21.84 + i * 0.097;
    tube(
      x,
      y + 1.014,
      111.25,
      x,
      y + 1.27,
      111.25,
      0.038,
      i % 2 ? 0xad7359 : 0xeae2d1,
    );
  }
  tube(28.27, y + 0.03, 109.38, 28.27, y + 0.636, 109.38, 0.318, 0xad8961);
  for (let i = 0; i < 22; i++) {
    const a = i * 2.399;
    const h = 1.12 + (i % 7) * 0.14;
    const x = 28.27 + 0.281 * Math.sin(a);
      const z = 109.38 + 0.261 * Math.cos(a);
    tube(28.27, y + 0.58, 109.38, x, y + h, z, 0.014, 0x455336);
    ball(x, y + h, z, 0.19, 0.17, 0.17, i % 2 ? 0x645830 : 0x465d41);
  }
  label(
    25.82,
    y + 1.62,
    111.836,
    1.36,
    0.873,
    pi,
    "交 付 日",
    "先交房，后装修",
    "#30504f",
    "#e8cf9d",
  );
  label(
    20.399,
    y + 1.53,
    104,
    0.79,
    1.07,
    -half,
    "儿 童 房",
    "实际尺寸以交付为准",
    "#715039",
    "#fbe5c2",
  );
}
function heightChart() {
  const map = paint(384, 1024, (ctx, w, h) => {
    ctx.fillStyle = "#d8c398";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1700; i++) {
      ctx.fillStyle = i % 2 ? "#ffffff14" : "#7053310f";
      ctx.fillRect((i * 763.83) % w, (i * 653.3) % h, 1, i % 129);
    }
    ctx.fillStyle = "#503625";
    ctx.font = "24px Consolas";
    for (let i = 0; i <= 100; i++) {
      const k = h - 49 - i * 9;
      ctx.fillRect(0, k, i % 10 === 0 ? 69 : i % 5 ? 22 : 48, i % 10 ? 1 : 3);
      if (i % 10 === 0) ctx.fillText(String(78 + i), 78, k + 8);
    }
    for (const [i, prefix] of [
      "周宁 · 三岁",
      "四岁半",
      "一年级",
      "七岁生日",
    ].entries()) {
      const k = [821, 687, 588, 507][i];
      ctx.fillStyle = i < 3 ? "#3a5a63" : "#9a331d";
      ctx.font = "36px KaiTi,SimSun";
      ctx.fillRect(0, k, 357, 4);
      ctx.fillText(prefix, 145, k - 9, 203);
    }
  });
  plane(
    new T.MeshBasicMaterial({ map }),
    20.548,
    y + 1.28,
    103.78,
    0.473,
    1.27,
    half,
  );
  box(20.64, y + 1.205, 103.426, 0.27, 0.043, 0.069, 0xdec187);
}
function measuringLine() {
  const tape = paint(768, 32, (ctx, w, h) => {
    ctx.fillStyle = "#faca47";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 100; i++) {
      ctx.fillStyle = "#352710";
      ctx.fillRect((i * w) / 100, 0, i % 10 ? 1 : 2, i % 10 ? 7 : 15);
      if (i % 10 === 0) {
        ctx.font = "bold 14px Consolas";
        ctx.fillText(String(i), (i * w) / 100 + 3, 26);
      }
    }
  });
  tape.wrapS = T.RepeatWrapping;
  const segments = inspection.slice(1).map(() => {
    const texture = tape.clone();
    texture.needsUpdate = true;
    const stripe = new T.Mesh(
      new T.PlaneGeometry(1, 0.051),
      new T.MeshBasicMaterial({ map: texture, side: T.DoubleSide }),
    );
    scene.add(stripe);
    return stripe;
  });
  const studs = inspection.slice(1).map((d, i) => {
    tube(d.x, y + 0.027, d.z, d.x, y + 0.959, d.z, 0.026, 0xa27a44);
    tube(d.x, y + 0.016, d.z, d.x, y + 0.053, d.z, 0.147, steel);
    const lamp = piece(
      scene,
      bright(0xffc362),
      d.x,
      y + 0.96,
      d.z,
      0.094,
      0.136,
      0.094,
      2,
    );
    label(
      d.x,
      y + 0.798,
      d.z - 0.036,
      0.294,
      0.214,
      pi,
      String(i + 1),
      "",
      "#a44729",
      "#f3db9d",
    );
    const halo = glow(d.x, y + 0.98, d.z, 0xffab44, 1.48, 1.68, 0.28);
    return { lamp, halo };
  });
  const right = vec(1, 0, 0);
  const bobbin = new T.Group();
  scene.add(bobbin);
  piece(bobbin, bright(0xe6a83d), 0, 0, 0, 0.134, 0.118, 0.072, 1);
  piece(bobbin, bright(0x253336), 0, 0, 0, 0.118, 0.12, 0.083, 1);
  return (p: Play) => {
    const task = p.side;
    bobbin.visible = task.measuring;
    bobbin.position.set(
      p.x - 0.22 * Math.cos(p.yaw) + 0.53 * Math.sin(p.yaw),
      p.y - 0.256 + Math.tan(p.pitch * 0.63) * 0.37,
      p.z + 0.22 * Math.sin(p.yaw) + 0.53 * Math.cos(p.yaw),
    );
    segments.forEach((mesh, i) => {
      mesh.visible = task.measured || i <= task.hook;
      const { lamp, halo } = studs[i];
      const lit = i < task.hook || task.measured;
      lamp.material = bright(lit ? 0xa0ffbd : 0xf5bc52);
      halo.visible = i === task.hook && !task.measured;
      halo.material.opacity = 0.51 + 0.14 * Math.cos(p.clock * 4.8);
      if (!mesh.visible) return;
      const q = inspection[i];
      const a = vec(q.x, y + 0.96, q.z);
      const b = lit
        ? vec(inspection[i + 1].x, y + 0.96, inspection[i + 1].z)
        : bobbin.position;
      const length = a.distanceTo(b);
      mesh.scale.x = length;
      mesh.material.map!.repeat.x = length;
      mesh.position.lerpVectors(a, b, 0.5);
      if (length > 0.001) mesh.quaternion.setFromUnitVectors(
          right,
          vec(0, 0, 0).subVectors(b, a).normalize(),
        );
      mesh.material.color.setHex(
        task.tension > 0.9 && !lit ? 0xff5f3a : 0xffffff,
      );
    });
  };
}

export function balcony() {
  const roll = toolChest();
  plaster();
  heightChart();
  finishLine();
  const track = measuringLine();
  for (const z of [97.75, 103.56, 109.13]) {
    light(22.77, y + 2.769, z, z < 102 ? 0xffd687 : 0xffeece, 4.6, true);
    pool(28.01, y + 1.9, z, 0x729fcb, 3.6, 5.71);
  }
  for (const x of [21.3, 25.63, 27.4]) {
    tube(x, y + 2.728, 95.07, x, y + 2.728, 111.8, 0.041, 0x4d5c60);
    for (let i = 0; i < 9; i++) box(x, y + 2.833, 96 + i * 1.73, 0.173, 0.235, 0.063, 0x676c6b);
  }
  for (const z of [100.17, 105.39]) {
    line(
      [
        [21, y + 2.94, z],
        [22.41, y + 2.42, z - 0.24],
        [24.3, y + 2.31, z + 0.18],
        [27.46, y + 2.857, z],
      ],
      0.017,
      0x222121,
    );
  }
  label(
    23.34,
    y + 1.76,
    100.955,
    2.3,
    0.716,
    pi,
    "验房   ·   01 — 03",
    "照编号把卷尺扣上",
    "#305048",
    "#fae5b1",
  );
  label(
    25.83,
    y + 1.62,
    106.401,
    2.43,
    0.87,
    pi,
    "样 板 间",
    "本层最小的一间房",
    "#93452e",
    "#f4e8c9",
  );
  const barrier = new T.Group();
  scene.add(barrier);
  piece(barrier, bright(0x4c4030), 0, 1.25, 0, 0.101, 2.51, 2.093);
  for (let i = 0; i < 17; i++) piece(
      barrier,
      bright(i % 2 ? 0x755633 : 0x564634),
      0,
      0.14 * i + 0.11,
      0,
      0.132,
      0.125,
      2.046,
    );
  for (const s of [-1, 1]) label(
      0.074 * s,
      1.58,
      0,
      1.51,
      0.485,
      s * half,
      "验 房 出 口",
      "先核对三道刻线",
      "#603622",
      "#ffdeb1",
      0,
      barrier,
    );
  return (p: Play) => {
    roll.visible = !p.side.measuring && !p.side.measured;
    barrier.position.set(18, y + 2.622 * p.side.slide, 109.1);
    barrier.visible = p.side.slide < 1;
    if (p.side.measured || p.side.measuring || dist(p, inspection[0]) < 26) track(p);
  };
}
