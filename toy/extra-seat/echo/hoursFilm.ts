import * as T from "three";
import { privateSupper } from "./hoursSupper";
import { bedside } from "./bedside";
import { awakeAt, lastBuzz } from "./wakeTime";
import { missedCall } from "./hoursCall";
import { introduceSomeone } from "./hoursEcho";
import { bright, paint, pi, piece, scene } from "./art";
import { ramp } from "./walker";
import { lastKnob, threshold, years } from "./schedule";
import { hallX, type Outcome } from "./afterHours";
import { Room, steel, plaster, shell, oak, floor, cloth, velvet, on } from "./hoursKit";
import type { Play } from "./play";

const ivory = 0xece5ce;
const ink = 0x233237;
const wood = 0x825e44;
const zinc = 0x727a76;
const gold = 0xb68e54;
const cutAt = 1.41;
const smooth = (t: number, start: number, end: number) => ramp((t - start) / (end - start));
const { lerp } = T.MathUtils;
type Frame = [number, number, number, number, number, number, number];
const start = new T.Vector3();
const look = new T.Vector3();
const goal = new T.Vector3();
const previous = new T.Quaternion();
const up = new T.Vector3(0, 1, 0);
const view = new T.Matrix4();
export function hoursCamera(p: Play, cam: T.PerspectiveCamera) {
  const h = p.story.hours;
  if (!h.end) return;
  const t = h.film;
  if (t < cutAt) {
    const x = hallX + (h.end === "rest" ? -4.25 : 4.25);
    const f = smooth(t, 0, 1.43);
    previous.copy(cam.quaternion);
    const z = h.end === "rest" ? threshold : lastKnob;
    goal.set(x, 1.36, z - 0.436);
    cam.position.lerp(goal, f);
    look.set(x, 1.36, z + 0.04);
    view.lookAt(cam.position, look, up);
    cam.quaternion.setFromRotationMatrix(view).slerp(previous, 1 - f);
    cam.fov = lerp(cam.fov, 47, f);
    return;
  }
  function between(a: Frame, b: Frame, alpha: number) {
    start.set(lerp(a[0], b[0], alpha) + hallX, lerp(a[1], b[1], alpha), lerp(a[2], b[2], alpha));
    look.set(lerp(a[3], b[3], alpha) + hallX, lerp(a[4], b[4], alpha), lerp(a[5], b[5], alpha));
    cam.fov =
      lerp(a[6], b[6], alpha) + Math.max(0, 1.34 - cam.aspect) * 13 + Math.max(0, 0.58 - cam.aspect) * 120;
  }
  if (h.end === "rest" && h.bedside >= 0) {
    const moment = h.bedside;
    const watch: Frame = [0.012, 1.259, 7.522, 0, 0.808, 7.65, 36];
    if (moment <= lastBuzz) {
      between([0.089, 1.326, 7.448, 0.024, 0.807, 7.654, 42], watch, smooth(moment, 0.15, lastBuzz - 0.57));
    } else {
      // Leave room to the left of the handset for the ending title.
      const offset = Math.min(0.226, 0.126 * cam.aspect);
      const end: Frame = cam.aspect <= 1
        ? [0.015, 1.369, 7.306, 0, 0.81, 7.478, 43]
        : [offset + 0.009, 1.35, 7.476, offset, 0.81, 7.65, 43];
      between(watch, end, smooth(moment, lastBuzz + 0.61, awakeAt));
    }
  } else if (h.end === "rest") {
    const supper: Frame = [0.122, 1.34, 6.862, 0, 0.86, 7.65, 44];
    const plate: Frame = [-0.089, 1.228, 6.775, 0.024, 0.925, 7.731, 43];
    if (t < 4.59) between([0.274, 1.41, 6.632, 0.025, 0.903, 7.723, 47], supper, smooth(t, 1.11, 4.59));
    else if (t < 7.95) between(supper, plate, smooth(t, 4.59, 7.95));
    else between(plate, [0.32, 1.32, 5.36, 0.264, 1.445, 8.65, 53], smooth(t, 7.95, 12.9));
  } else if (h.end === "loan") {
    const clock: Frame = [0.807, 1.365, 6.959, 0.813, 1.121, 7.843, 31.5];
    // Read the old 017 first when the player answered for Dad. The phone
    // and the long pull back after the disconnected call stay the same.
    const debt: Frame = h.clinic.held
      ? [0.168, 1.288, 7.396, 0.145, 0.805, 7.684, 32.6]
      : [0.128, 1.39, 7.269, 0.097, 0.811, 7.637, 34.4];
    if (t < 7.16) between([1.031, 1.254, 6.819, 0.826, 1.136, 7.86, 32.5], clock, smooth(t, 1.15, 7.16));
    else if (t < 10.7) between(clock, debt, smooth(t, 7.16, 10.7));
    else if (t < 16.22) between(debt, [0.078, 1.335, 7.303, 0.084, 0.812, 7.65, 36], smooth(t, 10.7, 16.22));
    else between(
        [0.078, 1.335, 7.303, 0.084, 0.812, 7.65, 36],
        [-0.55, 1.233, 4.394, 0.107, 1.377, 8.521, 55],
        smooth(t, 16.22, 21.08),
      );
  } else {
    const two: Frame = [0.1, 1.43, 6.67, 0.04, 0.89, 7.83, 41];
    const three: Frame = [-0.026, 1.39, 6.967, -0.07, 0.849, 7.548, 46];
    if (t < 4.3) between([0.042, 1.38, 6.49, 0.042, 0.932, 7.883, 44], two, smooth(t, 1.13, 4.3));
    else if (t < 10.17) between(two, three, smooth(t, 4.3, 8.8));
    else between(three, [0.389, 1.322, 5.77, 0.751, 1.075, 8.903, 54], smooth(t, 10.17, 19.6));
  }
  cam.position.copy(start);
  view.lookAt(start, look, up);
  cam.quaternion.setFromRotationMatrix(view);
}

function roomShell(k: Room, end: Outcome) {
  const rest = end === "rest";
  const loop = end === "loop";
  const span = rest ? 2.78 : 4.85;
  const far = rest ? 10.36 : 12.38;
  const color = loop ? 0x844a35 : rest ? 0xb4aaa0 : 0xababaa;
  k.box(
    0,
    -0.06,
    7.73,
    span * 2,
    0.12,
    12.89,
    loop ? 0x604130 : rest ? 0x947859 : 0x9faaa8,
    rest ? oak : floor,
  );
  k.box(0, 3.46, 7.73, span * 2, 0.2, 12.89, 0xbeb4a9, plaster);
  for (const s of [-1, 1]) {
    k.box(span * s, 1.74, 7.73, 0.187, 3.51, 12.98, color, plaster);
    k.box((span - 0.114) * s, 0.087, 7.73, 0.117, 0.174, 12.98, ink, oak);
    k.box((span - 0.114) * s, 3.262, 7.73, 0.21, 0.13, 12.98, wood, oak);
    k.box((span - 0.28) * s, 1.686, far, 0.71, 3.468, 0.164, color, plaster);
    k.light(s * (span - 0.368), 8.651, loop ? 0x91483c : rest ? 0xfeb465 : 0x87acbd, 3.57, 0.66);
  }
  const street = loop ? k.picture("rain-glass.webp") : k.picture("first-light.webp");
  const win = k.sheet(0, 1.916, far + 0.082, 2 * span, 2.758, street);
  if (!loop) {
    const mapped = win.geometry.clone();
    win.geometry = mapped;
    const uv = mapped.getAttribute("uv");
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i) * 0.88 + 0.08;
      const v = uv.getY(i) * 0.312 + (rest ? 0.346 : 0.677);
      uv.setXY(i, u, v);
    }
  }
  win.material.color.setHex(loop ? 0xb1aaa1 : rest ? 0xffebbe : 0xb2bfd0);
  k.box(0, 0.355, far - 0.04, 2 * span, 0.75, 0.19, color, plaster);
  k.box(0, 0.735, far - 0.154, 2 * span, 0.103, 0.326, rest ? wood : ink, steel);
  k.box(0, 3.27, far - 0.047, 2 * span, 0.186, 0.19, ink, steel);
  const count = rest ? 2 : 3;
  for (let i = -count; i <= count; i++) {
    const x = (i * (span - 0.614)) / count;
    k.box(x, 1.975, far - 0.026, 0.064, 2.49, 0.104, ink, steel);
    k.box(x, 1.975, far - 0.082, 0.02, 2.491, 0.023, zinc, steel);
    k.shade(x, far - 0.661, 0.6, 1.74, 0.57);
  }
  for (const h of [0.792, rest ? 1.392 : 2.64, 3.109]) k.box(0, h, far - 0.099, 2 * span, 0.064, 0.114, ink, steel);
  for (let i = -2; i <= 2; i++) k.light(
      i * 0.34 * span,
      far - 0.27,
      loop ? 0x77b5da : rest ? 0xffcb79 : 0xbcddff,
      rest ? 4.32 : 3.362,
      0.83,
    );
  const beam = k.glow(
    rest ? 1.13 : -1.28,
    2.1,
    far - 0.55,
    6.62,
    5.02,
    rest ? 0xffbd67 : 0x99bbd3,
    rest ? 0.376 : 0.083,
  );
  if (rest) {
    const curtain = new T.Group();
    k.root.add(curtain);
    for (const side of [-1, 1]) for (let i = 0; i < 15; i++) {
        const u = i / 14;
        const x = side * (2.413 - 0.92 * u);
        const z = far - 0.29 + 0.079 * Math.sin(i * 1.93);
        const c = new T.Color(0xa3784e).lerp(new T.Color(0xead298), 0.5 + 0.48 * Math.cos(i * 1.93));
        piece(curtain, new T.MeshBasicMaterial({ color: c }), x, 1.765, z, 0.103, 2.849, 0.096, 2);
      }
    k.steps.push((h) => {
      const t = h.film;
      curtain.scale.x = 1.004 + 0.021 * Math.sin(2.09 * t);
      curtain.rotation.z = 0.016 * Math.sin(1.21 * t);
      beam.material.opacity = 0.161 + 0.172 * smooth(t, 10, 15) + 0.012 * Math.cos(t * 2.07);
    });
  } else if (!loop) {
    k.steps.push((h) => {
      const n = 0.14 + 0.64 * smooth(h.film, 16.2, 20);
      win.material.color.setRGB(n * 0.53, n * 0.78, n);
      beam.material.opacity = n * 0.2;
    });
  }
}
function ordinaryTable(k: Room, end: Outcome) {
  const rest = end === "rest";
  const loop = end === "loop";
  const t = 7.65;
  const w = loop ? 0.729 : rest ? 0.766 : 1.114;
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
      const x = (w - 0.115) * a;
      const z = t + 0.45 * b;
      k.box(x, 0.363, z, 0.083, 0.746, 0.073, rest ? 0x77472f : ink, oak);
      k.shade(x, z, 0.44, 0.54);
      k.box(x, 0.06, z, 0.092, 0.088, 0.081, zinc, steel);
    }
  if (loop) {
    k.cyl(0, 0.743, t, 0.78, 0.082, 0x652d23, oak);
    k.cyl(0, 0.784, t, 0.787, 0.012, 0x996344, oak);
  } else {
    k.box(0, 0.739, t, w * 2, 0.102, 1.356, rest ? 0x9a6135 : 0x4d443a, oak);
    k.box(0, 0.685, t, w * 2 - 0.067, 0.035, 1.314, wood, oak);
  }
  k.shade(0, t, w * 3.46, 2.18, 0.95);
  k.light(0.053, t, rest ? 0xffd592 : loop ? 0xffc085 : 0xc9e4ee, 2.28, 0.98);
  k.light(0.671, t + 0.31, rest ? 0xffe4b4 : loop ? 0xcd8971 : 0xc6d3c6, 2.473, 0.79);
  k.light(-0.63, t - 0.217, rest ? 0xffecad : loop ? 0xffdb94 : 0x7897ae, 2.54, 0.721);
  if (rest || loop) {
    k.line(0, 3.42, t, 0, 2.523, t, 0.013, ink);
    k.vase(0, 2.454, t, 0.314, 0.223, 0x455749, steel);
    k.cyl(0, 2.344, t, 0.335, 0.03, gold, steel);
    k.cyl(0, 2.316, t, 0.289, 0.027, 0xffe2ae, on);
    k.glow(0, 2.312, t, 2.545, 1.502, 0xffbb65, 0.349);
  }
}
function seat(k: Room, x: number, z: number, c: number = wood) {
  k.box(x, 0.456, z, 0.44, 0.096, 0.434, c, oak);
  k.box(x, 0.475, z, 0.404, 0.098, 0.417, 0x665043, cloth);
  k.shade(x, z, 0.89, 1.04);
  for (const s of [-1, 1]) {
    for (const d of [-1, 1]) k.box(x + s * 0.184, 0.236, z + 0.184 * d, 0.043, 0.443, 0.039, c, oak);
    k.box(x + s * 0.184, 0.742, z + 0.198, 0.04, 0.537, 0.045, c, oak);
  }
  for (let j = 0; j < 5; j++) k.box(x - 0.108 + j * 0.054, 0.69, z + 0.195, 0.021, 0.37, 0.026, c, oak);
  k.box(x, 0.955, z + 0.197, 0.431, 0.133, 0.058, c, oak);
}
function atHome(k: Room) {
  seat(k, 0.155, 8.636);
  k.box(-2.319, 0.443, 8.69, 0.644, 0.87, 2.924, wood, oak);
  k.box(-2.326, 0.923, 8.685, 0.703, 0.122, 3.015, 0xb8a787, plaster);
  for (let i = 0; i < 5; i++) {
    k.box(-1.987, 0.46, 7.517 + i * 0.576, 0.04, 0.735, 0.549, 0xac7b58, oak);
    k.box(-1.954, 0.69, 7.49 + i * 0.576, 0.063, 0.035, 0.194, brassColor, steel);
  }
  k.cyl(-2.316, 1.175, 9.261, 0.247, 0.384, ivory, shell);
  k.cyl(-2.315, 1.367, 9.261, 0.248, 0.035, ink, steel);
  k.orb(-2.315, 1.396, 9.261, 0.51, 0.143, 0.51, ivory, shell);
  k.cyl(-2.31, 1.467, 9.261, 0.068, 0.028, ink);
  for (let j = 0; j < 5; j++) {
    k.vase(-2.255, 1.051 + j * 0.035, 8.41, 0.125, 0.094, ivory);
  }
  for (let i = 0; i < 7; i++) {
    const x = 0.9 + i * 0.062;
    k.box(
      x,
      0.974,
      10.031,
      0.054,
      0.29 + 0.071 * k.rnd(),
      0.206,
      k.pick([0x7c3431, 0x33685f, 0x69513a, 0xa78a67]),
      oak,
    );
  }
  for (let n = 0; n < 3; n++) {
    const x = -1.38 + 0.537 * n;
    k.vase(x, 0.913, 10.091, 0.151, 0.265, k.pick([0xb35831, 0x707f73, ivory]));
    for (let i = 0; i < 18; i++) {
      const a = k.rnd() * 2 * pi;
      const b = 0.118 + 0.092 * k.rnd();
      k.orb(
        x + Math.sin(a) * b,
        1.151 + 0.111 * k.rnd(),
        10.089 + Math.cos(a) * b,
        0.063,
        0.053,
        0.318,
        k.pick([0x4b7742, 0x6f894b, 0x87a257]),
        a,
        k.rnd() - 0.51,
      );
    }
  }
  k.light(-2.147, 8.3, 0xffba67, 2.51, 0.85);
  const air = new T.BufferGeometry();
  const dots = [];
  for (let i = 0; i < 412; i++) dots.push(k.rnd() * 4.07 - 1.97, 0.44 + 2.52 * k.rnd(), 8.832 + 0.68 * k.rnd());
  air.setAttribute("position", new T.Float32BufferAttribute(dots, 3));
  const dust = new T.Points(
    air,
    new T.PointsMaterial({
      color: 0xffda9d,
      size: 0.012,
      transparent: true,
      opacity: 0.44,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  k.root.add(dust);
  k.steps.push((h) => {
    dust.position.set(0.251 * Math.sin(h.film * 0.62), 0.084 * Math.sin(h.film), 0);
  });
}
const brassColor = 0xc6a062;
function ledger(k: Room) {
  const x = 0.815;
  const y = 1.12;
  const z = 7.85;
  k.box(x, 1.043, z + 0.08, 0.413, 0.49, 0.054, 0x4a3433, oak);
  k.box(x, 0.826, z + 0.03, 0.477, 0.071, 0.278, 0x494449, oak);
  k.box(x, y, z + 0.029, 0.381, 0.37, 0.053, ivory, cloth);
  k.box(x, y + 0.16, z - 0.005, 0.387, 0.06, 0.028, 0x722f28, oak);
  for (let i = 0; i < 12; i++) k.line(
      x - 0.164 + i * 0.03,
      y + 0.143,
      z - 0.007,
      x - 0.164 + i * 0.03,
      y + 0.206,
      z + 0.062,
      0.004,
      ink,
    );
  k.light(x, z, 0xf4c787, 1.144, 0.707);
  const leaf = paint(550, 482, () => {});
  const front = k.sheet(x, y - 0.023, z - 0.01, 0.38, 0.322, leaf);
  const c = leaf.image.getContext("2d")!;
  let old = -1;
  const loose = new T.Mesh(
    new T.PlaneGeometry(0.37, 0.321),
    new T.MeshBasicMaterial({ map: leaf, side: T.DoubleSide }),
  );
  k.root.add(loose);
  const pile = new T.Group();
  k.root.add(pile);
  for (let n = 0; n < 9; n++) {
    const s = piece(
      pile,
      bright(n % 2 ? 0xb6ad96 : 0xcec5ad),
      x + 0.008 * Math.cos(n * 1.4),
      (n + 0.5) * 0.015,
      z - 0.245,
      0.335,
      0.015,
      0.316,
    );
    s.rotation.y = Math.sin(2.56 * n) * 0.107;
  }
  pile.position.y = 0.79;
  k.steps.push((h) => {
    const f = smooth(h.film, 1.98, 6.69);
    const period = years * 12 + Math.floor(f * (360 - years * 12));
    const last = period === 360;
    if (period !== old) {
      old = period;
      c.fillStyle = "#eee4c9";
      c.fillRect(0, 0, 550, 482);
      c.fillStyle = "#60382d";
      c.font = "bold 42px SimSun";
      c.textAlign = "center";
      c.fillText("扣款日　 /　 每月十五", 275, 72);
      c.font = "bold 196px Consolas,monospace";
      c.fillStyle = last ? "#ac3221" : "#26373c";
      c.fillText(String(period).padStart(3, "0"), 275, 268);
      c.font = "40px Microsoft YaHei";
      c.fillStyle = "#6a5642";
      c.fillText(`第 ${Math.ceil(period / 12)} 年\u3000共 360 期`, 275, 354);
      c.fillStyle = last ? "#a63220" : "#223c3f";
      c.fillRect(30, 384, 490, 83);
      c.fillStyle = "#efe0aa";
      c.font = "bold 41px SimSun";
      c.fillText(last ? "全部结清" : "已代扣", 275, 441);
      leaf.needsUpdate = true;
    }
    const a = (h.film * 6.5) % 1;
    loose.visible = !last && period > years * 12;
    loose.position.set(x, y - 0.023 - 0.225 * a * a, z - 0.028 - 0.127 * Math.sin(pi * a) - 0.1 * a);
    loose.rotation.set(-a * 1.35, pi, 0, "YXZ");
    pile.scale.y = 0.025 + f * 0.812;
    front.material.color.setScalar(0.73 + 0.14 * Math.cos(2 * pi * Math.sqrt(period)));
  });
  seat(k, -0.99, 8.537, 0x424944);
  k.box(2.9, 0.346, 11.12, 0.716, 0.686, 0.784, 0xbb956f, oak);
  k.box(2.9, 0.694, 11.12, 0.704, 0.016, 0.182, 0x8c714b, cloth);
}
function moreTables(k: Room) {
  seat(k, 0.116, 8.722, 0x763927);
  let key = 0;
  for (let j = 0; j < 2; j++) for (const x of [-3.68, -1.837, 0, 1.837, 3.68]) {
      const z = 8.53 + j * 2.13;
      if (!j && x === 0) continue;
      key++;
      k.cyl(x, 0.744, z, 0.634, 0.087, 0x7b3e25, oak);
      k.cyl(x, 0.784, z, 0.637, 0.021, gold, steel);
      k.cyl(x, 0.384, z, 0.054, 0.703, 0x535a57, steel);
      k.cyl(x, 0.042, z, 0.317, 0.067, ink, steel);
      k.shade(x, z, 1.85, 2.33);
      seat(k, x, z + 0.789, 0x763927);
      for (const side of [-1, 1]) {
        k.vase(x + 0.228 * side, 0.868, z, 0.069, 0.132, ivory);
        k.cyl(x + 0.228 * side, 0.936, z, 0.064, 0.008, ink);
        k.cyl(x + 0.228 * side, 0.807, z, 0.117, 0.021, ivory, shell);
      }
      k.box(x, 1.053, z + 0.12, 0.281, 0.19, 0.031, 0x712c22, oak);
      k.line(x, 0.79, z + 0.12, x, 1.02, z + 0.12, 0.011, gold);
      k.sign(x, 1.053, z + 0.1, 0.271, 0.181, String(2 + key).padStart(2, "0"), "", "#742117", "#e8b870");
      k.light(x, z, 0xffc482, 1.802, 0.71);
      k.orb(x, 2.666, z, 0.413, 0.383, 0.415, 0xc0321e, velvet);
      k.line(x, 2.639, z, x, 3.49, z, 0.013, ink);
      k.cyl(x, 2.46, z, 0.096, 0.095, 0xffb565, on);
      k.glow(x, 2.413, z, 1.764, 1.21, 0xff652c, 0.23);
    }
}
type Shot = { room: Room; move: (time: number, p: Play) => void };
function set(end: Outcome): Shot {
  const k = new Room(end === "rest" ? 0 : end === "loan" ? 1 : 2);
  k.root.name = `散场 / ${end}`;
  roomShell(k, end);
  ordinaryTable(k, end);
  if (end === "rest") atHome(k);
  if (end === "loan") ledger(k);
  if (end === "loop") moreTables(k);
  const move = end === "loan" ? missedCall(k) : end === "loop" ? introduceSomeone(k) : privateSupper(k);
  k.bake();
  return { room: k, move };
}
export function hoursFilm() {
  // Attach the lazy sets to the date district before it leaves the scene.
  // The chapter's texture and geometry cleanup will then include these shots.
  const film = new T.Group();
  film.name = "散场";
  scene.add(film);
  const shots = new Map<Outcome | "wake", Shot>();
  let current: Shot | undefined;
  return (p: Play) => {
    const h = p.story.hours;
    film.visible = !!h.end && h.inside && h.film >= cutAt;
    if (!film.visible || !h.end) return;
    const id = h.bedside >= 0 ? "wake" : h.end;
    let shot = shots.get(id);
    if (!shot) {
      shot = id === "wake" ? bedside() : set(id);
      shots.set(id, shot);
      film.add(shot.room.root);
    }
    if (current !== shot) {
      if (current) current.room.root.visible = false;
      current = shot;
      shot.room.root.visible = true;
    }
    shot.room.draw(h, p.clock);
    shot.move(id === "wake" ? h.bedside : h.film, p);
  };
}
export function cutStrength(p: Play) {
  const h = p.story.hours;
  if (!h.end) return 0;
  const doorway = 1 - smooth(Math.abs(h.film - cutAt), 0.036, 0.513);
  return Math.max(doorway, 1 - smooth(Math.abs(h.bedside), 0.045, 0.62));
}
