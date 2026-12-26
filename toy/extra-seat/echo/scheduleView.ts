import * as T from "three";
import { hallX } from "./afterHours";
import { bright, piece, pi } from "./art";
import { Room, steel, oak, velvet, floor, plaster, on } from "./hoursKit";
import { offset, threshold, doors, span, lastKnob, type Schedule } from "./schedule";
import { ramp } from "./walker";

const bronze = 0xb68d56;
const green = 0x1a3432;
const red = 0x8e2a20;
const painted = 0x59463a;
const notices = [
  ["工资自动划扣", "过门即满　五年　 /　 60 期"],
  ["还款日遇周末照扣", "过门即满　十年　 /　 120 期"],
  ["请保持手机畅通", "过门即满　十五年　 /　 180 期"],
  ["紧急联系人未接听", "过门即满　二十年　 /　 240 期"],
  ["请更新父亲的号码", "过门即满　二十五年　 /　 300 期"],
];
const requests = [
  ["只要见个面", "周宁　　　本人"],
  ["都见了两次了", "周宁　　　本人"],
  ["她妈说她愿意", "周宁　　　本人"],
  ["你跟她说，她听你的", "表妹　　　家属代办"],
  ["我也是为她好", "表妹　　　家属代办"],
];

// Three hundred mail slots. Each pair of cabinets covers five years.
// Only forward steps light the next receipt. Going back gives the time back.
function switches(k: Room) {
  const bulbs = new T.InstancedMesh(new T.BoxGeometry(0.012, 0.029, 0.061), new T.MeshBasicMaterial(), 300);
  const matrix = new T.Matrix4();
  const waiting = new T.Color(0x302519);
  const paid = new T.Color(0xff662d);
  const next = new T.Color(0xffd68a);
  let last = -1;
  for (let i = 0; i < doors; i++) for (const sign of [-1, 1]) {
      const z0 = span * i + 0.57;
      for (let v = 0; v < 6; v++) for (let j = 0; j < 5; j++) {
          const n = i * 60 + v * 10 + j * 2 + (sign < 0 ? 1 : 0);
          const x = 1.176 * sign;
          const y = 0.435 + 0.398 * j;
          const z = z0 + 0.617 * v;
          const metal = k.pick([0x434840, 0x655846, 0x665241, 0x544f44]);
          k.box(x, y, z, 0.118, 0.385, 0.607, metal, steel);
          k.box(1.098 * sign, y + 0.071, z, 0.048, 0.031, 0.41, 0x211816, steel);
          k.box(1.074 * sign, y + 0.102, z, 0.06, 0.019, 0.39, bronze, steel, 0, 0, 0.22 * sign);
          k.box(1.094 * sign, y - 0.07, z - 0.062, 0.036, 0.071, 0.155, 0xd1c29c);
          k.box(1.073 * sign, y - 0.076, z - 0.058, 0.017, 0.012, 0.074, 0x282118);
          if (n % 7 === 0 || n % 9 === 1) {
            k.box(
              sign * 1.004,
              y + 0.048,
              z + 0.012,
              0.184,
              0.011,
              0.315,
              n % 2 === 0 ? 0xb6371f : 0xf4e1b4,
              0,
              k.rnd() * 0.12,
              0,
              0.22 * sign,
            );
          }
          bulbs.setMatrixAt(n, matrix.makeTranslation(1.077 * sign, y - 0.075, z + 0.153));
        }
    }
  k.root.add(bulbs);
  return (s: Schedule) => {
    if (s.months === last) return;
    last = s.months;
    for (let n = 0; n < 300; n++) bulbs.setColorAt(n, n < last ? paid : n === last ? next : waiting);
    if (bulbs.instanceColor) bulbs.instanceColor.needsUpdate = true;
  };
}

function partition(k: Room, i: number) {
  const z = (i + 1) * span;
  for (const s of [-1, 1]) {
    k.box(1.071 * s, 1.38, z, 0.117, 2.79, 0.315, green, oak);
    for (const a of [-1, 1]) k.box(s * 1.019, 1.37, z + a * 0.13, 0.083, 2.73, 0.039, bronze, steel);
    k.box(1.005 * s, 1.347, z, 0.036, 2.62, 0.05, 0xff6038, on);
    k.box(1.189 * s, 2.311, z - span / 2, 0.29, 0.092, span, painted, oak);
  }
  k.box(0, 2.691, z, 2.1, 0.342, 0.326, painted, oak);
  k.box(0, 2.547, z, 2.004, 0.021, 0.303, 0xffd09e, on);
  k.box(0, 0.016, z, 2.112, 0.012, 0.081, bronze, steel);
  k.light(0, z, 0xff5b34, 2.41, 0.692);
  k.light(0, z - 1.97, 0xffdd96, 2.97, 0.962);
  k.glow(0, 2.41, z - 0.19, 2.38, 0.966, 0xff6b4c, 0.34);
  k.sign(0, 2.634, z + 0.185, 1.416, 0.226, "回　家　 ↑", "", "#163832", "#bce2c0", 0);
  const slip = new T.Group();
  k.root.add(slip);
  piece(slip, bright(0x281c19), 0, 0, 0, 1.991, 0.664, 0.108);
  for (const s of [-1, 1]) {
    piece(slip, bright(0xa9885a), 0, s * 0.322, -0.052, 1.99, 0.033, 0.018);
    piece(slip, bright(0x786548), s * 0.74, 0.819, 0, 0.012, 1.19, 0.014);
  }
  const leaf = (msg: string[], color: string, txt: string) => {
    const a = k.sign(0, 0, -0.057, 1.915, 0.549, msg[0], msg[1], color, txt);
    slip.add(a);
    return a;
  };
  const bill = leaf(notices[i], "#d7c5a8", "#39231e");
  const form = leaf(requests[i], "#681917", "#ffdf95");
  const back = k.sign(0, 0, 0.059, 1.915, 0.552, "连廊　 ↑", "203　南边二巷", "#173939", "#c1ddca", 0);
  slip.add(back);
  return (s: Schedule) => {
    bill.visible = s.loan;
    form.visible = !s.loan;
    const d = Math.abs(z - s.distance);
    const lift = ramp((2.434 - d) / 1.274);
    slip.position.set(0, 1.556 + 1.02 * lift, z);
    slip.rotation.x = -0.69 * lift;
  };
}
function endOfHall(k: Room) {
  const z = lastKnob - threshold;
  k.box(0, 1.425, z + 0.097, 2.61, 2.96, 0.191, green, oak);
  k.box(0, 1.26, z - 0.097, 1.665, 2.52, 0.071, 0x582522, oak);
  for (const sign of [-1, 1]) {
    k.box(0.862 * sign, 1.267, z - 0.112, 0.091, 2.544, 0.148, bronze, steel);
    k.box(0.737 * sign, 1.199, z - 0.162, 0.021, 2.309, 0.02, bronze, steel);
    k.box(0.962 * sign, 1.26, z - 0.085, 0.073, 2.485, 0.061, 0xff8255, on);
  }
  k.cyl(0, 1.158, z - 0.23, 0.089, 0.121, bronze, steel, 0, pi / 2);
  k.box(0.087, 1.17, z - 0.307, 0.247, 0.044, 0.042, bronze, steel);
  k.box(0, 2.494, z - 0.136, 1.79, 0.078, 0.18, bronze, steel);
  k.light(0, z - 0.47, 0xff946a, 2.725, 1);
  const a = k.sign(
    0,
    1.747,
    z - 0.149,
    1.23,
    0.497,
    "云岸里　1804",
    "收 件 人　　周 先 生",
    "#202e2b",
    "#fec791",
  );
  const b = k.sign(
    0,
    1.747,
    z - 0.149,
    1.23,
    0.497,
    "二 号 桌",
    "介 绍 人　　周 先 生",
    "#63231c",
    "#ffc277",
  );
  return (s: Schedule) => {
    a.visible = s.loan;
    b.visible = !s.loan;
  };
}

function interior() {
  const k = new Room(1, hallX + offset, threshold);
  k.root.name = "已代办";
  k.root.position.x = offset;
  const depth = lastKnob - threshold + 0.19;
  k.box(0, -0.18, depth / 2, 2.6, 0.348, depth, 0x443e39, floor);
  k.box(0, 0.008, depth / 2, 1.5, 0.014, depth, 0x71211a, velvet);
  k.box(0, 2.865, depth / 2, 2.74, 0.236, depth, 0x4a3930, plaster);
  for (const d of [-1, 1]) {
    k.box(1.36 * d, 1.4, depth / 2, 0.28, 2.81, depth, green, oak);
    k.box(0.678 * d, 0.017, depth / 2, 0.033, 0.012, depth, bronze, steel);
    k.box(0.624 * d, 0.017, depth / 2, 0.01, 0.012, depth, bronze, steel);
    k.box(d * 1.095, 0.147, depth / 2, 0.248, 0.296, depth, green, steel);
    k.box(d * 0.978, 0.078, depth / 2, 0.068, 0.022, depth, 0xff4425, on);
  }
  for (let i = 0; i < doors; i++) {
    const z = (i + 0.5) * span;
    k.box(0, 2.689, z, 1.103, 0.124, 0.319, green, steel);
    k.box(0, 2.62, z, 1.031, 0.015, 0.262, 0xffedd8, on);
    k.glow(0, 2.547, z, 1.84, 0.56, 0xffc28f, 0.125);
    for (const s of [-1, 1]) k.box(s * 0.14, 0.023, z, 0.37, 0.01, 0.064, bronze, steel, s * 0.722);
  }
  const slots = switches(k);
  const gates = Array.from({ length: doors }, (_, i) => partition(k, i));
  const last = endOfHall(k);
  k.steps.push((h) => {
    const s = h.schedule;
    slots(s);
    for (const update of gates) update(s);
    last(s);
  });
  return k.bake();
}

export function scheduleView(k: Room) {
  const door = new T.Group();
  const x = offset;
  const z = threshold;
  k.root.add(door);
  piece(door, bright(0x69261e), x, 1.345, z, 2.36, 2.74, 0.166);
  for (const d of [-1, 1]) {
    piece(door, bright(0xa47749), x + d * 0.894, 1.49, z - 0.112, 0.034, 2.28, 0.036);
    piece(door, bright(0xb68854), x, 1.414 + d * 1.019, z - 0.105, 1.81, 0.023, 0.033);
    k.box(x + d * 1.981, 1.757, 24.84, 1.864, 3.671, 0.56, red, plaster);
    k.box(x + d * 1.119, 1.35, 24.887, 0.107, 2.739, 1.134, green, oak);
  }
  piece(door, bright(0xbf9055), x, 1.045, z - 0.152, 0.816, 0.104, 0.136);
  k.box(x, 3.125, 24.79, 2.184, 1.026, 0.574, red, plaster);
  const ticket = k.sign(x, 1.78, z - 0.098, 1.338, 0.566, "下一场", "照安排走", "#672417", "#f8d79c");
  door.add(ticket);
  const hall = interior();
  k.root.add(hall.root);
  k.steps.push((h, t) => {
    const s = h.schedule;
    door.position.y = s.open * 3.17;
    door.visible = s.open < 0.994;
    hall.root.visible = s.active;
    if (s.active) hall.draw(h, t);
  });
}
