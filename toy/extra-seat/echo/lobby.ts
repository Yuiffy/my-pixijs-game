import * as T from "three";
import { box, bright, floor, glow, half, label, light, pi, piece, pool, realtime, scene, tube } from "./art";
import { bulb } from "./landing";
import { mailbox } from "./plan";
import { holdPrint } from "./recollection";
import type { Play } from "./play";

export function arrivalHall(camera:T.Camera) {
  const first = scene.children.length;
  floor(-6, -2.12, 3.09, 3.14, 0x877f6d, 3);
  floor(-6.15, 1.72, 6.12, 4.58, 0xa4aa9e, 3);
  box(-6, 1.5, -3.68, 3.14, 3, 0.16, 0xa9a58f, 4);
  box(-6, 2.84, 4.01, 2.72, 0.36, 0.21, 0xd7d5be, 0);
  box(-6, 2.83, -0.63, 2.15, 0.34, 0.19, 0x64574a, 4);
  const doors = [-1, 1].map(side => {
    const x = -6 + side * 1.53;
    box(x, 1.5, -2.12, 0.14, 3, 3.15, 0xab9c83, 4);
    tube(x - side * 0.13, 0.94, -3.51, x - side * 0.13, 0.94, -0.81, 0.033, 0xb08c52);
    for (const z of [-0.88, -3.45])tube(x, 0.94, z, x - side * 0.13, 0.94, z, 0.024, 0xb08c52);
    for (const z of [-1.55, -2.67])box(x - side * 0.075, 1.5, z, 0.015, 3, 0.027, 0x373632);
    const width = side > 0 ? 1.82 : 2.13;
    box(-6 + side * (1.04 + width / 2), 1.5, -0.64, width, 3, 0.18, 0xd0c6ae, 0);
    box(-6 + side * 1.079, 1.34, -0.622, 0.112, 2.68, 0.307, 0x83663f, 4);
    box(-6 + side * 1.35, 1.33, 4.02, 0.082, 2.66, 0.34, 0x364747);
    const outer = -6.15 + side * 3.04;
    box(outer, 1.5, 1.7, 0.16, 3, 4.55, 0xd2c8ae, 0);
    box(outer - side * 0.078, 0.601, 1.7, 0.051, 1.202, 4.51, 0x5b8277, 0);
    box(outer - side * 0.096, 1.211, 1.7, 0.046, 0.043, 4.51, 0x295353);
    box(outer - side * 0.102, 0.087, 1.7, 0.055, 0.174, 4.51, 0x2b3432);
    const door = new T.Group();
    scene.add(door);
    piece(door, bright(0x7b7667), 0, 1.333, 0, 1.057, 2.664, 0.072);
    piece(door, bright(0x302e28), -side * 0.522, 1.333, 0, 0.012, 2.664, 0.079);
    return door;
  });
  light(-6, 2.86, -2.11, 0xffdfaa, 4.3);
  pool(-6, 2.21, 1.93, 0xb4e0de, 1.83, 4.6);
  pool(-8.16, 1.81, 1.71, 0xf9b878, 1.05, 2.26);
  label(-6, 2.83, -0.526, 0.47, 0.209, 0, "02", "", "#172729", "#ffb05c");
  const route = label(-6, 2.828, 3.88, 2.2, 0.273, pi, "← 乙　自助洗衣　甲 →", "", "#1e393a", "#d8e3cc");
  const exit = label(-6, 2.828, 3.88, 2.2, 0.273, pi, "← 自助洗衣　/　下楼", "", "#163d38", "#c7f1db");
  label(-4.71, 1.7, -0.74, 0.35, 0.61, pi, "2|↓", "", "#272723", "#ffbf67");
  label(-8.136, 1.923, 3.86, 1.03, 0.636, pi, "声 控 灯", "夜间请轻声", "#decda7", "#793833", 0.03);
  label(-3.95, 1.61, 3.868, 0.97, 0.39, pi, "← 203", "", "#1b3637", "#e5d8b0");
  for (let i = 0; i < 5; i++)box(-6, 0.004, -0.74 + i * 0.053, 2.12, 0.011, 0.027, 0x50453b, 4);

  const { x, z } = bulb;
  tube(x, 3, z, x, 2.56, z, 0.022, 0x38352e);
  tube(x, 2.62, z, x, 2.532, z, 0.059, 0x38352e);
  const glass = new T.MeshBasicMaterial();
  piece(scene, glass, x, 2.501, z, 0.14, 0.176, 0.14, 1);
  const halo = glow(x, 2.5, z, 0xffbe5b, 1.69, 1.54);
  box(-8.91, 1.205, 1.61, 0.439, 1.54, 2.726, 0x343a36, 4);
  const hinge = new T.Group();
  scene.add(hinge);
  hinge.position.set(mailbox.x, 1.467, mailbox.z + 0.32);
  piece(hinge, bright(0x9e5334), 0, 0, -0.32, 0.059, 0.442, 0.642);
  label(0.032, 0.034, -0.32, 0.435, 0.173, half, "203", "", "#853e2b", "#ffdfa2", 0, hinge);
  const note = label(-8.594, 1.337, mailbox.z, 0.265, 0.126, half, "小宁 收", "", "#ebd5a9", "#442b1d", -0.119);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
    if (i === 2 && j === 1) continue;
    const u = mailbox.z + (i - 2) * 0.656;
    const h = 1.467 + (1 - j) * 0.461;
    box(-8.695, h, u, 0.074, 0.439, 0.634, 0x729087, 0);
    box(-8.652, h - 0.062, u, 0.018, 0.043, 0.438, 0x1a2526);
    label(-8.647, h + 0.082, u, 0.261, 0.112, half, String(301 - j * 100 + i), "", "#b5ae90", "#36372e");
  }
  for (const z0 of [1.27, 3.07])box(-3.465, 0.218, z0, 0.434, 0.43, 0.081, 0x305251, 4);
  for (let i = 0; i < 4; i++)box(-3.31 - i * 0.122, 0.465, 2.175, 0.114, 0.075, 2.27, 0x986b45, 2);
  for (let i = 0; i < 3; i++)box(-3.292, 0.726 + i * 0.116, 2.175, 0.073, 0.108, 2.27, 0x895532, 2);
  tube(-8.647, 0.02, 3.438, -8.647, 0.49, 3.438, 0.21, 0x995035);
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4;
    tube(-8.647, 0.47, 3.438, -8.647 + 0.27 * Math.sin(a), 1.022 + 0.36 * Math.cos(a * 3), 3.438 + 0.27 * Math.cos(a), 0.044, i % 2 ? 0x44603b : 0x50682a);
  }
  const moving = new T.Group();
  for (const child of scene.children.slice(first))moving.add(child);
  scene.add(moving);
  const photo = holdPrint(camera);
  return (p:Play) => {
    photo(p);
    moving.visible = p.story.city && p.z < 19;
    if (!moving.visible) return;
    route.visible = !p.pair;
    exit.visible = p.pair;
    const a = p.story.landing;
    doors.forEach((d, i) => d.position.set(-6 + (i ? 1 : -1) * (0.529 + a.open * 1.06), 0, -0.63));
    glass.color.setHex(a.brightness > 0.1 ? 0xffedba : 0x867959);
    halo.material.opacity = 0.68 * a.brightness;
    realtime[4].set(x, 2.47, z, 5.2 * a.brightness);
    hinge.rotation.y = -1.39 * a.lever;
    note.visible = !a.taken;
  };
}
