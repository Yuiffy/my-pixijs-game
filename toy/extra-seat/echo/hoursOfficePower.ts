import * as T from "three";
import { ownResources } from "./firstFrame";
import { paint, pi, vec } from "./art";
import { furnishing } from "./reunionFurniture";
import { stops, hallX } from "./afterHours";
import { type Room, flat, oak, steel, shell, half } from "./hoursKit";
import { ramp } from "./walker";

const frame = 0x364448;
const nickel = 0x839491;
const ivory = 0xd2cdbb;
const wax = 0xb23d2a;
const cord = 0xefaa22;
const dark = 0x162427;

function yellowLead(k: Room) {
  // Keep the yellow mains lead on the near side of the second bank of
  // desks, visible as one unbroken line from the printer to its outlet.
  const floor = [
    [-0.666, 8.255],
    [-1.04, 8.223],
    [-1.317, 8.254],
    [-1.522, 8.341],
    [-1.668, 8.527],
    [-1.711, 8.834],
    [-1.752, 9.27],
    [-1.736, 10.09],
    [-1.752, 10.84],
    [-1.781, 11.223],
    [-1.873, 11.557],
    [-2.113, 11.828],
    [-2.52, 12.114],
    [-3.064, 12.38],
    [-3.461, 12.653],
    [-3.856, 12.917],
    [-4.193, 13.057],
    [-4.473, 13.119],
  ];
  for (let i = 1; i < floor.length; i++) {
    const [x, z] = floor[i - 1];
    const [a, b] = floor[i];
    k.line(x, 0.012, z, a, 0.012, b, 0.027, 0x291e12, flat);
    if (i === 2 || i === 9 || i === 15) k.light(a, b, 0xf9b046, 0.55, 0.39);
  }
  const group = new T.Group();
  const yellow = new T.MeshBasicMaterial({ color: cord });
  const rubber = new T.MeshBasicMaterial({ color: 0x283238 });
  const brass = new T.MeshBasicMaterial({ color: 0xd19b53 });
  const shape = new T.CylinderGeometry(1, 1, 1, 20);
  function part(dx: number, side: number, length: number, radius: number, material: T.Material) {
    const m = new T.Mesh(shape, material);
    m.rotation.z = half;
    m.scale.set(radius, length, radius);
    m.position.set(dx, 0, side);
    group.add(m);
  }
  part(0, 0, 0.066, 0.052, yellow);
  part(0.028, 0, 0.02, 0.043, rubber);
  part(0.047, 0, 0.038, 0.029, yellow);
  for (const s of [-1, 1]) part(-0.065, 0.014 * s, 0.064, 0.0065, brass);
  k.root.add(group);
  const sections = 9;
  const wire = new T.InstancedMesh(
    new T.CylinderGeometry(0.022, 0.022, 1, 10),
    yellow,
    sections + floor.length,
  );
  wire.frustumCulled = false;
  k.root.add(wire);
  const curve = new T.CubicBezierCurve3(
    vec(-4.473, 0.031, 13.119),
    vec(-4.741, 0.025, 13.12),
    vec(0, 0, 0),
    vec(0, 0, 0),
  );
  const end = vec(0, 0, 0);
  const start = vec(-0.39, 0.222, 8.664);
  const axis = vec(0, 1, 0);
  const direction = vec(0, 0, 0);
  const pose = new T.Object3D();
  function segment(index: number) {
    direction.subVectors(end, start);
    pose.position.lerpVectors(start, end, 0.5);
    pose.scale.set(1, direction.length() + 0.013, 1);
    pose.quaternion.setFromUnitVectors(axis, direction.normalize());
    pose.updateMatrix();
    wire.setMatrixAt(index, pose.matrix);
    start.copy(end);
  }
  floor.forEach(([x, z], i) => {
    end.set(x, 0.031, z);
    segment(sections + i);
  });
  // The printer draws current in short surges. Follow the reflection along
  // the existing rubber cable as the pulse drains into the socket.
  const tint = new T.Color();
  const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  k.steps.push((h) => {
    yellow.color.setHex(h.done ? 0x96622b : cord);
    const travel = ((h.clock % 2.9) / 1.84) * (floor.length + 5);
    for (let i = 0; i < wire.count; i++) {
      const at = i < sections ? floor.length + i / 2 : i - sections;
      const wave = h.started && !h.done && h.quiet && !reduced
        ? Math.exp(-0.51 * (at - travel) ** 2) : 0;
      wire.setColorAt(i, tint.setRGB(1 + wave * 0.65, 1 + wave * 1.39, 1 + wave * 37));
    }
    if (wire.instanceColor) wire.instanceColor.needsUpdate = true;
    const fall = h.choice ? ramp((h.age - h.releaseAt) / 0.52) : 0;
    const loosen = h.choice ? 1 : h.charging === "release" ? h.held : 0;
    group.position.set(-4.896 + 0.047 * loosen - 0.035 * fall, 0.471 - 0.389 * fall, 13.12 + 0.09 * fall);
    group.rotation.z = -1.48 * fall;
    group.updateMatrix();
    curve.v3.set(0.052, 0, 0).applyMatrix4(group.matrix);
    curve.v2.copy(curve.v3);
    curve.v2.x += 0.009 - 0.035 * fall;
    curve.v2.y -= 0.13 * (1 - fall);
    start.copy(curve.v0);
    for (let i = 0; i < sections; i++) {
      curve.getPoint((i + 1) / sections, end);
      segment(i);
    }
    wire.instanceMatrix.needsUpdate = true;
  });
}

function signals(k: Room) {
  const status = new T.MeshBasicMaterial({ color: 0x7ebacc });
  const indicators = new T.InstancedMesh(new T.CylinderGeometry(0.5, 0.5, 1, 22), status, 3);
  const mat = new T.Matrix4();
  indicators.setMatrixAt(
    0,
    mat
      .makeRotationZ(half)
      .scale(vec(0.126, 0.014, 0.126))
      .setPosition(-4.916, 0.641, 13.12),
  );
  indicators.setMatrixAt(1, mat.makeScale(0.096, 0.108, 0.096).setPosition(-5.211, 1.026, 13.12));
  indicators.setMatrixAt(
    2,
    mat
      .makeRotationX(half)
      .scale(vec(0.087, 0.026, 0.087))
      .setPosition(-0.548, 1.067, 8.448),
  );
  k.root.add(indicators);
  const halo = k.glow(-4.848, 0.645, 13.12, 0.641, 0.67, 0x77e3d4, 0.25);
  const lamp = k.glow(-5.18, 1.046, 13.12, 0.88, 0.77, 0x78e8d6, 0.28);
  k.steps.push((h, t) => {
    const red = h.started && !h.done && !h.quiet;
    const live = h.started && !h.done;
    const color = red ? 0xff3727 : 0x4cefb4;
    const intensity = live ? (red ? 0.61 + 0.12 * Math.cos(t * 19) : 0.48) : 0.01;
    status.color.setHex(live ? color : 0x35444a);
    for (const sprite of [halo, lamp]) {
      sprite.material.opacity = intensity;
      sprite.material.color.setHex(color);
    }
  });
}

export function socket(k: Room) {
  // No chair and a recessed top at this desk. Even at standing height the
  // last bend of the cord and the safety lamp can both be seen from +X.
  const { z } = stops.release;
  const x = stops.release.x - hallX;
  k.box(-5.49, 0.831, z, 0.994, 0.054, 1.745, 0x847863, oak);
  k.box(-5.509, 0.783, z, 0.936, 0.041, 1.711, frame, steel);
  k.shade(-5.468, z, 1.7, 2.06, 0.82);
  for (const sign of [-1, 1]) {
    const at = z + sign * 0.801;
    k.box(-5.478, 0.399, at, 0.821, 0.767, 0.051, nickel, steel);
    k.box(-5.469, 0.087, at, 0.817, 0.126, 0.066, frame, steel);
  }
  k.box(-5.523, 0.515, z, 0.817, 0.419, 0.834, frame, steel);
  k.box(-5.111, 0.515, z, 0.347, 0.547, 0.712, ivory, shell);
  for (const side of [-1, 1]) for (const dy of [-0.208, 0.208]) {
      k.cyl(x + 0.016, 0.515 + dy, z + side * 0.286, 0.014, 0.01, nickel, steel, 0, half);
    }
  k.cyl(x + 0.016, 0.641, z, 0.083, 0.02, dark, shell, 0, half);
  k.cyl(x + 0.014, 0.471, z, 0.092, 0.021, dark, shell, 0, half);
  k.cyl(x + 0.027, 0.471, z, 0.073, 0.01, 0x9c9c82, shell, 0, half);
  for (const sign of [-1, 1]) k.box(x + 0.035, 0.471, z + 0.014 * sign, 0.008, 0.027, 0.014, dark);
  k.sign(x + 0.023, 0.534, z - 0.219, 0.173, 0.087, "电源", "", "#403722", "#ffdb7b", half);
  k.cyl(-5.211, 0.918, z, 0.091, 0.114, dark, shell);
  k.cyl(-5.211, 0.973, z, 0.082, 0.024, nickel, steel);
  k.cyl(-5.211, 1.086, z, 0.052, 0.016, dark, shell);
  k.box(-5.782, 1.006, z, 0.268, 0.292, 1.216, frame, shell);
  for (let i = 0; i < 14; i++) k.box(-5.633, 1.022, z - 0.491 + i * 0.075, 0.027, 0.119, 0.032, i === 7 ? cord : 0x7a8987, steel);
  for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
      k.box(
        -5.331,
        0.869 + 0.018 * i,
        z + side * 0.518,
        0.414,
        0.016,
        0.274,
        i % 2 ? 0x968e79 : ivory,
        flat,
        0.091 * Math.sin(i),
      );
    }
  k.light(-4.85, z, 0xd7e3c1, 1.78, 0.83);
  tickets(k);
  yellowLead(k);
  signals(k);
}

// Someone left two Saturday tickets tucked between print proofs. They
// share the dark river and sunset gold of the poster on the monitors.
function tickets(k: Room) {
  const map = paint(290, 418, (c, w, h) => {
    c.fillStyle = "#d2d0bb";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#38515b";
    c.fillRect(24, 27, 246, 6);
    for (let i = 0; i < 4; i++) c.fillRect(24, 47 + i * 12, 202 - i * 19, 3);
    c.fillStyle = "#b65b3e";
    c.fillRect(28, 136, 213, 43);
    c.strokeStyle = "#476166";
    c.lineWidth = 2;
    c.strokeRect(24, 118, 234, 244);
    for (const i of [0, 1]) {
      c.save();
      c.translate(147, 181 + i * 111);
      c.rotate(i ? 0.092 : -0.084);
      c.fillStyle = "#352a2c6e";
      c.fillRect(-127, -50, 257, 106);
      c.fillStyle = "#e2b273";
      c.fillRect(-127, -55, 254, 106);
      c.fillStyle = "#253e49";
      c.fillRect(-127, -55, 49, 106);
      c.fillStyle = "#eeb463";
      c.beginPath();
      c.arc(-101, -15, 15, 0, 2 * pi);
      c.fill();
      c.fillRect(-119, 8, 36, 2);
      c.fillRect(-107, 16, 22, 2);
      c.fillStyle = "#4e342c";
      c.font = "bold 24px SimSun";
      c.fillText("周六 19:30", -68, -17);
      c.font = "20px SimSun";
      c.fillText(`一排  ${12 + i} 座`, -66, 22);
      for (let n = 0; n < 8; n++) c.fillRect(68, -45 + 12 * n, 2, 5);
      for (let n = 0; n < 11; n++) c.fillRect(78 + 3 * n, -31, n % 3 === 0 ? 2 : 1, 63);
      c.restore();
    }
  });
  k.sheet(-5.331, 0.969, 13.636, 0.265, 0.397, map, half, -half);
}

function roster(signed: boolean) {
  return paint(624, 396, (c, w, h) => {
    c.fillStyle = "#d7cbaa";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#543e35";
    c.font = "bold 39px SimSun";
    c.fillText("周末值班登记", 49, 72);
    c.fillRect(47, 100, 528, 4);
    for (let i = 0; i < 6; i++) c.fillRect(47, 126 + i * 43, 528, 2);
    for (const x of [47, 176, 341, 575]) c.fillRect(x, 126, 2, 215);
    c.font = "bold 28px SimSun";
    c.fillText("周六", 71, 157);
    c.fillText("设计部", 215, 157);
    c.fillText("周宁", 368, 157);
    if (signed) {
      c.save();
      c.translate(488, 174);
      c.rotate(-0.26);
      c.fillStyle = "#993728";
      c.strokeStyle = c.fillStyle;
      c.lineWidth = 6;
      c.beginPath();
      c.arc(0, 0, 66, 0, 2 * pi);
      c.stroke();
      c.font = "bold 34px SimSun";
      c.fillText("已签收", -52, 11);
      c.restore();
    }
  });
}

export function signingDesk(k: Room) {
  const x = stops.assign.x - hallX;
  const z = 16.78;
  k.shade(x, z, 2.74, 1.68, 0.86);
  k.box(x, 0.767, z, 2.092, 0.071, 1.061, 0x916044, oak);
  for (const d of [-1, 1]) {
    k.box(x + 0.941 * d, 0.372, z, 0.091, 0.744, 0.972, 0x5d4837, oak);
    k.box(x + 0.939 * d, 0.033, z, 0.104, 0.065, 0.988, nickel, steel);
  }
  k.box(x, 0.416, z + 0.317, 1.856, 0.633, 0.079, 0x80624c, oak);
  for (const dx of [-0.539, 0.539]) k.cyl(x + dx, 1.04, z + 0.27, 0.017, 0.48, nickel, steel);
  k.box(x, 1.311, z + 0.272, 1.297, 0.277, 0.089, frame, steel);
  k.sign(x, 1.311, z + 0.223, 1.244, 0.239, "周末排班　签收处", "", "#752f2a", "#ffddab");
  for (let i = 0; i < 5; i++) {
    k.box(
      x + 0.742,
      0.834 + i * 0.06,
      z - 0.064,
      0.378,
      0.058,
      0.537,
      i % 2 ? 0x976a50 : 0xaa8466,
      flat,
      0.016 * i,
    );
    k.box(x + 0.747, 0.836 + i * 0.06, z - 0.341, 0.25, 0.023, 0.006, ivory);
  }
  k.box(x - 0.718, 0.841, z - 0.112, 0.297, 0.078, 0.179, frame, shell);
  k.box(x - 0.718, 0.884, z - 0.112, 0.249, 0.012, 0.139, wax, shell);
  k.box(x, 0.911, z - 0.188, 0.751, 0.472, 0.052, 0x353837, shell, pi, -1.218);
  const forms = [roster(false), roster(true)];
  const form = k.sheet(x, 0.938, z - 0.198, 0.67, 0.426, forms[0], pi, -1.218);
  ownResources(form, ...forms);
  k.box(x - 0.405, 0.816, z - 0.088, 0.024, 0.022, 0.236, dark, shell, -0.123);
  k.box(x - 0.393, 0.816, z - 0.204, 0.019, 0.019, 0.042, nickel, steel, -0.123);
  const seal = furnishing(1.59);
  seal.disk(0, 0.006, 0, 0.066, 0.012, 0x6c251c);
  seal.disk(0, 0.036, 0, 0.071, 0.049, 0x525453);
  seal.disk(0, 0.063, 0, 0.067, 0.013, 0xb68a5c);
  seal.disk(0, 0.127, 0, 0.037, 0.127, wax);
  seal.shape(0, 0.189, 0, 0.095, 0.103, 0.095, wax);
  seal.disk(0, 0.112, 0, 0.04, 0.008, 0x692529);
  const stamp = new T.Mesh(seal.finish(), new T.MeshBasicMaterial({ vertexColors: true }));
  k.root.add(stamp);
  k.steps.push((h) => {
    const signed = h.choice === false;
    form.material.map = forms[Number(signed)];
    form.material.color.setScalar(h.choice ? 0.26 : h.charging === "assign" ? 0.85 + 0.15 * h.held : 0.85);
    const time = h.age - h.releaseAt;
    const holding = h.charging === "assign" ? h.held : 0;
    const motion = signed ? 1 - ramp((time - 0.18) / 0.69) : holding;
    const ink = signed ? 0 : ramp(motion / 0.25);
    const land = signed ? motion : ramp((motion - 0.36) / 0.623);
    const up = signed ? Math.sin(motion * pi) : Math.sin(ink * pi) + Math.sin(land * pi);
    stamp.position.set(
      x - 0.551 - 0.167 * ink + (0.362 + 0.167 * ink) * land,
      0.804 + 0.086 * ink + (0.144 - 0.086 * ink) * land + 0.208 * up,
      z + 0.184 - 0.296 * ink - (0.358 - 0.296 * ink) * land,
    );
    stamp.rotation.set(-0.352 * land, 0, -0.165 * up);
  });
  k.light(x, z - 0.242, 0xffc797, 2.14, 0.67);
  k.sign(-4.021, 1.833, 18.766, 2.22, 0.55, "设计部", "印 前　 /　 校 样", "#17282e", "#aec5b4");
}
