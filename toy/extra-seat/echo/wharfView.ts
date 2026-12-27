import * as T from "three";
import { bright, piece, pi, scene, paint } from "./art";
import { Room, half, oak, steel, on, shell, floor } from "./hoursKit";
import { type AfterHours } from "./afterHours";
import { type Wharf, shore, wharfBounds } from "./wharf";
import { wharfScreen } from "./wharfScreen";
import { wharfMachine } from "./wharfMachine";
import { wharfSeats } from "./wharfSeats";
import { wharfWater } from "./wharfWater";

const green = 0x316258;
const brass = 0xc49559;
const dark = 0x233337;
const wood = 0x915431;
function rail(k: Room, x: number, z: number, xx: number, zz: number) {
  const d = Math.hypot(xx - x, zz - z);
  const n = Math.max(2, Math.floor(d / 1.36));
  const dx = (xx - x) / n;
  const dz = (zz - z) / n;
  for (let i = 0; i <= n; i++) {
    const u = x + i * dx;
    const v = z + i * dz;
    k.cyl(u, 0.572, v, 0.053, 1.144, green, steel);
    k.cyl(u, 1.142, v, 0.064, 0.052, brass, steel);
    k.cyl(u, 0.089, v, 0.111, 0.147, dark, steel);
    k.shade(u, v, 0.41, 0.42);
    if (i % 3 === 1) {
      k.cyl(u, 1.272, v, 0.086, 0.206, 0xfdd79a, on);
      k.cyl(u, 1.399, v, 0.107, 0.044, green, steel);
      k.glow(u, 1.274, v, 1.65, 0.926, 0xffc272, 0.306);
      k.light(u, v, 0xffd28e, 2.65, 0.77);
    }
  }
  for (const h of [0.27, 0.565, 0.85, 1.116]) k.line(x, h, z, xx, h, zz, h > 1 ? 0.038 : 0.017, h > 1 ? 0x75543e : zinc, h > 1 ? oak : steel);
}
const zinc = 0x747e79;
function runner(k: Room) {
  for (let i = 0; i < 93; i++) {
    const z = 3.001 + i * 0.232;
    k.box(0, -0.067, z, 18.17, 0.133, 0.226, k.pick([0x9b8061, 0x8f7459, 0x86735c, 0x99785b]), oak);
    for (const d of [-1, 1]) for (const x of [1.434, 4.331, 7.896]) {
        k.cyl(x * d, 0.002, z, 0.013, 0.007, zinc, steel);
      }
  }
  for (let i = -2; i <= 2; i++) {
    k.box(i * 3.62, -0.265, 13.826, 0.218, 0.328, 21.87, dark, oak);
  }
  k.box(0, -0.154, 13.763, 18.02, 0.149, 21.751, dark, oak);
  k.box(0, -0.132, 1.031, 3.765, 0.264, 4.123, 0x665b50, floor);
  k.box(0, -0.132, 25.786, 3.847, 0.264, 2.799, 0x665b50, floor);
  k.box(0, 1.85, -0.621, 3.775, 3.75, 0.183, dark, oak);
  k.sign(0, 1.78, -0.513, 1.21, 0.48, "南区连廊", "汀岸里", "#163733", "#edcb86", 0);
  for (const s of [-1, 1]) {
    rail(k, s * 8.913, 3, s * 8.913, 24.49);
    rail(k, s * 1.866, 3, 8.904 * s, 3);
    rail(k, s * 1.891, 24.51, 8.91 * s, 24.51);
    for (const p of [1.094, 25.525]) {
      k.box(0, 3.046, p, 3.88, 0.355, 3.239, green, steel);
      k.box(0, 2.861, p, 2.469, 0.034, 0.16, 0xffe5ad, on);
      k.box(s * 1.802, 1.462, p, 0.176, 2.954, 3.238, green, steel);
      for (let i = 0; i < 11; i++) k.box(s * 1.691, 1.462, p - 1.29 + i * 0.256, 0.063, 2.942, 0.028, brass, steel);
      k.box(s * 1.682, 0.191, p, 0.108, 0.38, 3.23, dark, steel);
      k.box(s * 1.69, 2.553, p, 0.062, 0.05, 3.18, brass, steel);
      k.light(0, p, 0xffd289, 3.67, 0.734);
    }
    for (const z of [4.77, 20.62]) {
      for (let j = 0; j < 6; j++) k.box(s * 7.215, 0.48, z + 0.096 * j - 0.24, 2.16, 0.063, 0.087, wood, oak);
      for (let j = 0; j < 4; j++) k.box(s * 7.215, 0.641 + 0.116 * j, z + 0.348, 2.16, 0.091, 0.079, wood, oak, 0, 0.203);
      for (const dir of [-1, 1]) {
        const x = s * 7.215 + dir * 0.9;
        k.line(x, 0.03, z - 0.216, x, 0.546, z - 0.216, 0.044, green);
        k.line(x, 0.027, z + 0.229, x, 1.099, z + 0.34, 0.043, green);
        k.line(x, 0.43, z - 0.283, x, 0.439, z + 0.291, 0.03, green);
      }
      k.shade(7.2 * s, z, 3.26, 1.2);
    }
    for (const z of [3.168, 9.65, 16.147, 23.803]) {
      k.cyl(8.805 * s, 2.03, z, 0.06, 4.1, dark, steel);
      k.cyl(8.805 * s, 4.09, z, 0.112, 0.088, brass, steel);
    }
    for (let line = 0; line < 2; line++) {
      const x0 = s * (line ? 8.79 : 1.828);
      const x1 = s * 8.79;
      const z0 = line ? 9.605 : 3.039;
      const z1 = line ? 16.147 : 3.15;
      const sample = (t: number) => [
        x0 + (x1 - x0) * t,
        (line ? 4 : 3.246) + (line ? 0 : 0.74 * t) - 0.55 * Math.sin(pi * t),
        z0 + (z1 - z0) * t,
      ];
      let v = sample(0);
      for (let i = 1; i <= 22; i++) {
        const [x, y, z] = sample(i / 22);
        k.line(v[0], v[1], v[2], x, y, z, 0.013, 0x403729);
        v = [x, y, z];
        if (i % 2 === 1) {
          k.cyl(x, y - 0.083, z, 0.021, 0.19, dark, steel);
          k.orb(x, y - 0.204, z, 0.116, 0.154, 0.116, 0xffdd92, on);
          k.glow(x, y - 0.21, z, 0.675, 0.798, 0xffb863, 0.254);
        }
      }
    }
    k.box(s * 5.606, 0.029, 22.15, 2.537, 0.038, 0.066, 0xd5ad6d, steel);
    const shaft = k.sheet(
      s * 5.65,
      0.041,
      21.63,
      1.89,
      0.546,
      paint(420, 116, (c) => {
        c.fillStyle = "#f7ce84";
        c.beginPath();
        c.moveTo(20, 57);
        c.lineTo(109, 10);
        c.lineTo(109, 45);
        c.lineTo(393, 45);
        c.lineTo(393, 75);
        c.lineTo(109, 75);
        c.lineTo(109, 107);
        c.fill();
        c.clearRect(160, 29, 18, 70);
      }),
      s > 0 ? 0 : pi,
      -half,
      true,
    );
    shaft.renderOrder = 3;
  }
  for (let i = -3; i <= 3; i++) for (let j = 1; j <= 6; j++) {
      const x = i * 2.427;
      const z = j * 3.58;
      k.light(x, z, i < 0 ? 0xffc880 : 0xe5b7a2, 4.347, 0.533);
      k.light(x, z, 0xbcd6ec, 3.762, 0.214);
    }
  for (let i = 0; i < 4; i++) {
    const x = 7.162 + (i % 2) * 0.527;
    const z = 4.59 + Math.floor(i / 2) * 0.27;
    k.cyl(x, 0.593, z, 0.077, 0.166, 0xfff1cf, shell);
    k.cyl(x, 0.679, z, 0.076, 0.008, 0x743f24, shell);
    k.cyl(x, 0.71, z, 0.006, 0.134, 0xc8a87d, oak, 0.169);
  }
}
function gateHouse(k: Room) {
  k.box(0, 3.205, 24.44, 3.816, 0.821, 0.393, green, steel);
  k.sign(
    0,
    3.175,
    24.224,
    2.94,
    0.618,
    "候 船 厅　 /　 电 梯",
    "汀岸里　　　南侧入口",
    "#1f413d",
    "#f3c886",
  );
  const halves = [-1, 1].map((side) => {
    const door = new T.Group();
    piece(door, bright(0x304541), 0, 1.39, 0, 1.735, 2.82, 0.1);
    piece(door, bright(0xbb864c), side * 0.72, 1.285, -0.094, 0.057, 0.525, 0.047);
    for (let i = 0; i < 8; i++) piece(door, bright(0x293733), -0.76 + 0.206 * i, 1.392, -0.067, 0.016, 2.75, 0.023);
    for (const y of [0.25, 2.573]) piece(door, bright(0xa38b61), 0, y, -0.093, 1.67, 0.013, 0.013);
    k.root.add(door);
    door.position.z = 24.466;
    return door;
  });
  for (const s of [-1, 1]) {
    k.box(s * 1.742, 1.512, 24.162, 0.22, 3.08, 0.318, brass, steel);
    k.box(s * 1.718, 1.512, 23.98, 0.067, 2.797, 0.049, 0xffdda0, on);
    k.light(s * 1.736, 23.674, 0xffb86a, 3.176, 0.874);
  }
  k.box(0, 2.998, 26.454, 3.491, 0.394, 0.546, dark, steel);
  const board = k.sign(0, 1.541, 24.303, 1.192, 0.334, "放映后开放", "", "#203336", "#c7b387");
  return (a: Wharf) => {
    halves.forEach((obj, i) => {
      obj.position.x = (i * 2 - 1) * (0.861 + 1.735 * a.opened);
    });
    board.visible = a.open < 0.03;
  };
}
export function* wharfView() {
  wharfBounds();
  const k = new Room(0, shore);
  k.root.name = "西堤码头 · 放映";
  k.root.visible = false;
  scene.add(k.root);
  const horizon = wharfWater(k);
  runner(k);
  const gate = gateHouse(k);
  yield 0.531;
  const update = wharfScreen(k);
  yield 0.532;
  const machine = wharfMachine(k);
  yield 0.533;
  const people = wharfSeats(k);
  yield 0.534;
  k.bake();
  return {
    root: k.root,
    draw(h: AfterHours, w: Wharf, t: number) {
      k.draw(h, t);
      gate(w);
      horizon(w, t);
      update(w, t);
      machine(w.age, w.speed, w.light, w.joined);
      people(t, w.light, w.progress, !w.stayed);
    },
  };
}
