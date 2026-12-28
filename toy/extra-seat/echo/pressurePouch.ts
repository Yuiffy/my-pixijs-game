import * as T from "three";
import { half, paint, pi, plane } from "./art";
import { prop } from "./dawnHands";
import { ramp } from "./walker";
import { furnishing, type Furnishing } from "./reunionFurniture";
import type { FamilyYears } from "./pressureYears";

// The player aims at the opening. The paper itself extends a little
// farther back on the cabinet, leaving the phone loop within reach.
export const lip = 0.064;

export function wristLoop(shell: Furnishing) {
  const thread = 0x9d2519;
  shell.filament([
    [-0.038, 0.014, -0.097], [-0.045, 0.008, -0.109], [-0.073, 0.005, -0.115],
    [-0.088, 0.005, -0.134], [-0.077, 0.005, -0.157], [-0.051, 0.005, -0.16],
    [-0.034, 0.005, -0.14], [-0.04, 0.005, -0.115], [-0.043, 0.014, -0.097],
  ], 0.0031, thread, 28);
  shell.cuboid(-0.043, 0.009, -0.109, 0.012, 0.008, 0.012, 0xd5a15d, 0.002, 0.11);
  shell.disk(-0.077, 0.005, -0.157, 0.0074, 0.007, 0xa11e13);
  shell.disk(-0.077, 0.009, -0.157, 0.0034, 0.002, 0xf1b363);
}

function label(pouch: T.Group) {
  const map = paint(256, 144, (c, w, h) => {
    c.fillStyle = "#e9d4a6";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#805032";
    c.lineWidth = 2;
    c.strokeRect(7, 7, w - 14, h - 14);
    c.textAlign = "center";
    c.fillStyle = "#63321c";
    c.font = 'bold 31px "Microsoft YaHei",sans-serif';
    c.fillText("物 品 暂 存", 128, 49);
    c.fillRect(22, 60, 212, 2);
    c.textAlign = "left";
    c.font = '22px "Microsoft YaHei",sans-serif';
    c.fillText("姓名", 25, 92);
    c.fillText("经手", 25, 122);
    for (const y of [94, 124]) c.fillRect(83, y, 139, 1);
    c.translate(191, 91);
    c.rotate(-0.31);
    c.strokeStyle = "#9d271bb3";
    c.lineWidth = 4;
    c.strokeRect(-38, -18, 76, 36);
    c.fillStyle = c.strokeStyle;
    c.font = 'bold 24px "Microsoft YaHei",sans-serif';
    c.fillText("接送", -25, 8);
  });
  plane(new T.MeshBasicMaterial({ map }), 0, 0.0405, 0.066, 0.164, 0.092, pi, -0.025, -half, pouch);
}

export function openPouch(pouch: T.Group) {
  pouch.position.x -= lip;
  const b = furnishing(1.38);
  // Two paper faces and folded gussets. Keep the slit deep enough for the
  // whole phone, and keep the loose tie away from the red wrist loop.
  b.cuboid(0, 0.004, 0, 0.234, 0.007, 0.301, 0xb47843, 0.003);
  b.cuboid(0, 0.008, 0.027, 0.228, 0.002, 0.232, 0x533324);
  for (const side of [-1, 1]) {
    b.cuboid(side * 0.109, 0.021, 0.043, 0.012, 0.029, 0.207, 0x94562a, 0.002);
    b.cuboid(side * 0.115, 0.021, 0.043, 0.003, 0.005, 0.207, 0x6c4023);
  }
  b.cuboid(0, 0.019, 0.145, 0.228, 0.028, 0.007, 0x80491e);
  b.cuboid(0, 0.037, 0.043, 0.234, 0.006, 0.214, 0xbf8148, 0.002);
  b.cuboid(0, 0.04, -0.06, 0.231, 0.004, 0.013, 0xd49452, 0.001);
  for (let j = 0; j < 2; j++) {
    const z = j ? -0.106 : -0.025;
    const y = j ? 0.011 : 0.044;
    b.disk(0.079, y, z, 0.014, 0.005, 0x8a3024);
    b.disk(0.079, y + 0.004, z, 0.0046, 0.004, 0xe7b75a);
  }
  b.filament([
    [0.079, 0.048, -0.025], [0.098, 0.046, -0.028], [0.118, 0.034, -0.037],
    [0.124, 0.009, -0.057], [0.136, 0.004, -0.081], [0.125, 0.003, -0.106],
  ], 0.0022, 0xefcd96, 16);
  pouch.add(prop(b));
  label(pouch);
}

// Drive the paper action from the real hold. Cancelling midway eases
// the phone back out, without changing the decision or its duration.
export function depositPhone(pouch: T.Group, phone: T.Group) {
  let last: FamilyYears | undefined;
  let time = 0;
  let depth = 0;
  return (a: FamilyYears) => {
    const pulling = a.holding === "pouch";
    const effort = pulling ? a.held : 0;
    const target = a.packed ? 1 - effort : effort;
    const step = last === a && a.time >= time ? (a.time - time) * 5.8 : 1;
    depth += Math.max(-step, Math.min(step, target - depth));
    last = a;
    time = a.time;
    if (a.year !== 2 || a.callLog >= 0 || (!a.mobile && !a.packed) || !depth) return false;
    const reach = 1 - ramp(depth / 0.47);
    const slide = 1 - ramp((depth - 0.33) / 0.67);
    phone.position.set(
      pouch.position.x + 0.056 + 0.123 * slide + 0.36 * reach,
      0.869 + 0.085 * reach,
      pouch.position.z + 0.014 * slide + 0.045 * reach,
    );
    phone.rotation.set(0, -half + reach * 0.14, 0, "YXZ");
    return true;
  };
}
