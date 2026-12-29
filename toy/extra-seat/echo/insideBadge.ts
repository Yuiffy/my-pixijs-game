import * as T from "three";
import { box, glow, half, paint, pi, plane, pool, tube } from "./art";
import { arc, base as y, lathe, oval, porcelain, ring, tau } from "./insideCraft";
import { contact } from "./insideShade";
import type { Steam } from "./insideSteam";
import { block, clamp } from "./plan";
import { badgeReaders } from "./insideVisit";
import type { Play } from "./play";
import { ownResources } from "./firstFrame";

// Freeze the initial hand position on the frame of the interaction. Turning to
// go will leave the card on the post rather than drag it around with the view.
export function handOver(p: Play, object: T.Object3D, progress: number, distance = 0.284) {
  if (progress >= 1) return;
  const q = p.side.visit.hand;
  const hold = new T.Quaternion().setFromEuler(new T.Euler(q.pitch, q.yaw + pi, -0.106, "YXZ"));
  const begin = new T.Vector3(0.078, -0.189, -distance).applyQuaternion(hold);
  begin.x += q.x;
  begin.y += q.y;
  begin.z += q.z;
  const u = clamp(1.36 * progress - 0.36);
  const ease = u * u * (3 - 2 * u);
  object.position.lerp(begin, 1 - ease);
  object.position.y += 0.117 * Math.sin(pi * progress);
  object.quaternion.slerp(hold, 1 - ease);
}

function badge() {
  return new T.MeshBasicMaterial({
    side: T.DoubleSide,
    map: paint(284, 412, (c, w, h) => {
      c.fillStyle = "#e8e1c5";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#234656";
      c.fillRect(0, 0, w, 67);
      c.fillStyle = "#bff4e7";
      c.font = "bold 29px Microsoft YaHei";
      c.textAlign = "center";
      c.fillText("临 时 通 行 证", w / 2, 46);
      c.fillStyle = "#86b4bd";
      c.fillRect(87, 93, 110, 140);
      c.fillStyle = "#395058";
      c.beginPath();
      c.ellipse(142, 145, 29, 35, 0, 0, tau);
      c.fill();
      c.beginPath();
      c.ellipse(142, 228, 52, 43, 0, pi, 2 * pi);
      c.fill();
      c.font = "bold 46px Microsoft YaHei";
      c.fillText("周 宁", w / 2, 295);
      c.font = "25px monospace";
      c.fillText("ID   0203", w / 2, 342);
      c.fillStyle = "#53382e";
      for (let i = 0; i < 46; i++) c.fillRect(31 + i * 4.82, 362, 1.82 + Math.sin(i * 93), 26);
    }),
  });
}

function screen(active: boolean) {
  return new T.MeshBasicMaterial({
    map: paint(392, 296, (c, w, h) => {
      c.fillStyle = active ? "#5c231e" : "#15323b";
      c.fillRect(0, 0, w, h);
      c.textAlign = "center";
      c.fillStyle = active ? "#ffd8a5" : "#e4f7e8";
      c.font = "bold 51px Microsoft YaHei";
      c.fillText(active ? "已 在 岗" : "请 刷 卡", w / 2, 162);
      c.font = "30px Microsoft YaHei";
      c.fillText("考勤点  0203", w / 2, 47);
      c.fillText(active ? "同一工号重复考勤" : "夜班      23 : 51", w / 2, 245);
      c.fillRect(24, 75, w - 48, 2);
    }),
  });
}

export function timeClock(room: number) {
  const { x, z, slot } = badgeReaders[room];
  block(x - 0.188, x + 0.176, z - 0.304, z + 0.304, 1.582);
  contact(x, y + 0.017, z, 1.38, 1.18);
  const body = room ? 0x663322 : 0x224756;
  box(x, y + 0.059, z, 0.543, 0.103, 0.836, 0x262224);
  box(x, y + 0.603, z, 0.179, 1.11, 0.375, body, 3);
  for (const s of [-1, 1]) {
    box(x, y + 0.608, z + s * 0.184, 0.193, 1.101, 0.017, 0xc1a66e);
    box(x, y + 1.354, z + s * 0.303, 0.353, 0.462, 0.015, 0x987d51);
  }
  box(x, y + 1.364, z, 0.332, 0.618, 0.601, body, 3);
  box(x - 0.165, y + 1.429, z, 0.031, 0.417, 0.531, 0x0f191d);
  box(x - 0.199, y + 1.141, z, 0.175, 0.052, 0.374, 0x0f171c);
  box(x - 0.264, y + 1.153, z, 0.112, 0.062, 0.357, 0x546368);
  box(slot.x, y + 1.185, slot.z, 0.02, 0.003, 0.203, 0x07090b);
  const off = screen(false);
  const on = screen(true);
  const display = plane(off, x - 0.184, y + 1.429, z, 0.484, 0.361, -half);
  ownResources(display, off.map!, on.map!);
  const card = plane(badge(), x, y, z, 0.134, 0.194);
  const led = glow(x - 0.236, y + 1.286, z, 0xa4e7d2, 0.856, 0.32, 0.34);
  pool(x - 0.503, y + 1.347, z, room ? 0xff994c : 0x96dbed, 1.592, 1.783);
  return (p: Play) => {
    const { visit } = p.side;
    const now = p.region === room + 5 && visit.covers(room, 0);
    const done = visit.covers(room, 0) && (!now || visit.stamp < 0.26);
    display.material = done ? on : off;
    led.material.color.setHex(done ? 0xff6233 : 0xa4e7d2);
    led.material.opacity = 0.283 + 0.076 * Math.sin(3.72 * p.clock);
    card.visible = visit.covers(room, 0);
    if (!card.visible) return;
    const stamp = now ? visit.stamp : 0;
    card.position.set(slot.x, y + 1.236 + 0.27 * Math.min(0.29, stamp), slot.z);
    card.rotation.set(0, -half, 0);
    handOver(p, card, clamp((1 - stamp) / 0.76));
  };
}

// Where the office expects a second check-in there is a little dinner waiting.
// It is the same enamel flask and blue-rimmed bowl as the room back home.
export function tableByWindow(steam: Steam) {
  const x = -14.158;
  const z = 121.826;
  const top = y + 0.803;
  const wood = 0x885738;
  const teal = 0x305e60;
  const straw = 0xf4c582;
  const brass = 0xb57944;
  block(x - 0.441, x + 0.441, z - 0.962, z + 0.962, 0.847);
  contact(x, y + 0.018, z, 2.172, 3.685);
  box(x, top - 0.043, z, 0.88, 0.083, 1.92, wood, 2);
  for (const s of [-1, 1]) {
    for (const j of [-1, 1]) box(x + s * 0.344, y + 0.366, z + j * 0.874, 0.086, 0.732, 0.087, 0x643822, 2);
    box(x + s * 0.346, y + 0.217, z, 0.054, 0.066, 1.69, 0x5a3020);
    box(x + s * 0.346, y + 0.655, z, 0.046, 0.138, 1.699, 0x5a3020);
  }
  box(x, top + 0.007, z, 0.886, 0.014, 0.728, 0xa53221);
  for (const s of [-1, 1]) {
    box(x, top + 0.015, z + s * 0.316, 0.884, 0.004, 0.024, 0xbb893f);
    box(x + s * 0.447, top - 0.146, z, 0.019, 0.321, 0.728, 0x812e23);
    box(x + s * 0.451, top - 0.257, z, 0.019, 0.026, 0.71, 0xc48743);
  }
  const u = x - 0.149;
  const v = z + 0.565;
  lathe(
    u,
    top,
    v,
    [
      [0.155, 0],
      [0.16, 0.018],
      [0.04, 0.068],
      [0.021, 0.142],
      [0.013, 0.513],
    ],
    brass,
  );
  lathe(
    u,
    top,
    v,
    [
      [0.253, 0.423],
      [0.255, 0.455],
      [0.154, 0.731],
      [0.156, 0.741],
    ],
    straw,
    36,
  );
  for (let j = 0; j < 18; j++) {
    const s = Math.sin((tau * j) / 18);
    const c = Math.cos((tau * j) / 18);
    tube(
      u + s * 0.253,
      top + 0.433,
      v + c * 0.253,
      u + s * 0.154,
      top + 0.735,
      v + c * 0.154,
      0.003,
      0xffeda9,
    );
  }
  ring(u, top + 0.43, v, 0.251, 0.008, brass, 24);
  ring(u, top + 0.736, v, 0.149, 0.009, brass, 24);
  pool(u + 0.353, top + 0.45, v, 0xffac56, 3.6, 3.114);
  pool(u, top + 0.801, v, 0xffbf7a, 2.11, 2.241);
  glow(u + 0.257, top + 0.524, v, 0xffad46, 1.94, 1.379, 0.527);
  const bottle = z - 0.544;
  lathe(
    u,
    top,
    bottle,
    [
      [0.077, 0],
      [0.105, 0.052],
      [0.092, 0.413],
      [0.058, 0.471],
      [0.058, 0.508],
    ],
    teal,
  );
  for (const h of [0.052, 0.4, 0.469]) ring(u, top + h, bottle, h > 0.41 ? 0.059 : 0.099, 0.009, brass);
  arc(
    [
      [u, top + 0.13, bottle + 0.096],
      [u, top + 0.183, bottle + 0.161],
      [u, top + 0.349, bottle + 0.156],
      [u, top + 0.373, bottle + 0.087],
    ],
    0.016,
    teal,
  );
  lathe(
    u,
    top,
    bottle,
    [
      [0.045, 0.501],
      [0.051, 0.546],
      [0, 0.554],
    ],
    0xca9563,
  );
  const bx = x + 0.036;
  porcelain(
    bx,
    top + 0.016,
    z,
    [
      [0.072, 0, 0xded6be],
      [0.074, 0.036, 0xc4ceba],
      [0.128, 0.096, 0xedddc3],
      [0.139, 0.139, teal],
      [0.14, 0.15, 0xf3edd3],
      [0.143, 0.16, teal],
      [0.131, 0.16, 0xf3dfbe],
      [0.107, 0.097, 0xf3dfbe],
      [0, 0.096, 0xd59143],
    ],
    22,
  );
  oval(bx, top + 0.141, z, 0.238, 0.017, 0.238, 0xd88c3f);
  for (let j = 0; j < 7; j++) oval(
      bx + 0.069 * Math.sin(j * 1.71),
      top + 0.151,
      z + 0.084 * Math.cos(j),
      0.041,
      0.017,
      0.023,
      j % 2 ? 0xeedeb9 : 0x44853e,
      j,
    );
  steam.add(bx, top + 0.169, z, 0.487);
  for (const side of [-1, 1]) tube(
      x - 0.129,
      top + 0.035,
      z - 0.218 + side * 0.017,
      x + 0.233,
      top + 0.039,
      z - 0.245 + side * 0.012,
      0.007,
      0xeac88e,
    );
}
