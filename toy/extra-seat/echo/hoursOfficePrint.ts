import * as T from "three";
import { ownResources } from "./firstFrame";
import { paint, pi } from "./art";
import { type Room, shell, steel, flat, half } from "./hoursKit";
import { ramp } from "./walker";

const bone = 0xd3d2be;
const ink = 0x182933;
const smoke = 0x394954;
const edge = 0x7b8f92;
const dark = 0x0e1c21;
const linen = 0xd8cfb7;

function consoleFace(k: Room) {
  const display = (title: string, dim: string, stripe: string) => paint(480, 232, (c, w, h) => {
      c.fillStyle = "#131f29";
      c.fillRect(0, 0, w, h);
      c.fillStyle = stripe;
      c.fillRect(0, 0, w, 13);
      c.fillStyle = "#8fa4a7";
      c.font = "22px Microsoft YaHei";
      c.fillText("A3    /    设计部", 24, 51);
      c.fillText("21:47", 389, 51);
      c.fillStyle = "#e1f2df";
      c.font = "bold 52px Microsoft YaHei";
      c.fillText(title, 23, 123);
      c.fillStyle = stripe;
      c.font = "24px Microsoft YaHei";
      c.fillText(dim, 25, 188);
      c.strokeStyle = stripe;
      c.lineWidth = 4;
      c.strokeRect(398, 159, 43, 35);
      c.strokeRect(407, 150, 43, 35);
    });
  const maps = [
    display("最后一版", "已就绪", "#76e6cf"),
    display("正在打印", "还有任务等待中", "#f7d08e"),
    display("周六加班", "排班已签收", "#ed6752"),
  ];
  k.box(0.529, 1.161, 8.394, 0.529, 0.287, 0.065, smoke, shell, pi, -0.53);
  k.box(0.529, 1.179, 8.363, 0.51, 0.265, 0.008, dark, shell, pi, -0.53);
  const screen = k.sheet(0.516, 1.182, 8.357, 0.444, 0.216, maps[0], pi, -0.53);
  ownResources(screen, ...maps);
  k.box(0.786, 1.172, 8.409, 0.121, 0.248, 0.04, edge, shell, pi, -0.53);
  for (let i = 0; i < 4; i++) {
    const delta = (i - 1.5) * 0.043;
    k.box(
      0.798,
      1.181 + delta,
      8.378 + delta * 0.585,
      0.056,
      0.028,
      0.012,
      i === 3 ? 0x519382 : 0x273437,
      shell,
      pi,
      -0.53,
    );
  }
  const active = k.glow(0.529, 1.25, 8.27, 1.19, 0.892, 0x7ce4f1, 0.21);
  k.steps.push((h, t) => {
    screen.material.map = maps[h.choice === false ? 2 : h.started ? 1 : 0];
    screen.material.color.setScalar(h.choice ? 0.012 : 1);
    active.material.opacity = h.done ? 0 : h.started ? 0.05 : 0.22 + 0.044 * Math.cos(3.9 * t);
  });
}

function output(k: Room) {
  // White paper gathers on a lower trolley, not in the walkable aisle.
  k.box(-0.924, 0.231, 8.524, 0.513, 0.049, 0.636, smoke, steel);
  k.box(-0.924, 0.262, 8.524, 0.49, 0.021, 0.613, edge, shell);
  for (const x of [-1.11, -0.745]) for (const z of [8.292, 8.751]) {
      k.cyl(x, 0.124, z, 0.016, 0.194, edge, steel);
      k.cyl(x, 0.053, z, 0.047, 0.03, dark, shell, 0, half);
    }
  const map = paint(352, 244, (c, w, h) => {
    c.fillStyle = "#eee7ce";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#294450";
    c.font = "bold 32px SimSun";
    c.fillText("周 末 排 班", 24, 53);
    c.fillRect(23, 68, 304, 3);
    for (let i = 0; i < 8; i++) c.fillRect(24, 85 + i * 17, 297, 1.5);
    for (const x of [23, 82, 141, 202, 261, 321]) c.fillRect(x, 86, 1, 119);
    c.fillStyle = "#974237";
    c.font = "bold 25px SimSun";
    c.fillText("周宁", 26, 139);
    c.strokeStyle = "#b34b38";
    c.lineWidth = 6;
    c.beginPath();
    c.arc(259, 150, 43, 0, pi * 2);
    c.stroke();
  });
  const stack = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial({ color: 0xffffff }), 87);
  const plane = new T.PlaneGeometry(0.378, 0.273, 6, 9);
  const pos = plane.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, 0.014 * Math.sin(21 * pos.getY(i)) - 0.011 * Math.cos(14 * pos.getX(i)));
  const flying = new T.InstancedMesh(plane, new T.MeshBasicMaterial({ map, side: T.DoubleSide }), 4);
  stack.frustumCulled = false;
  flying.frustumCulled = false;
  k.root.add(stack, flying);
  const pose = new T.Object3D();
  const page = new T.Color();
  const level = (count: number) => 0.274 + count * 0.0215;
  for (let i = 0; i < 87; i++) {
    pose.position.set(
      -0.915 + 0.02 * Math.sin(i * 0.81),
      level(i) + 0.009,
      8.49 + 0.025 * Math.cos(i * 0.58),
    );
    pose.rotation.set(0, Math.sin(9.41 * i) * 0.086 + 0.16 * Math.sin(4.51 * i), 0);
    pose.scale.set(0.382, 0.0212, 0.287);
    pose.updateMatrix();
    stack.setMatrixAt(i, pose.matrix);
    page.setHex(i % 2 ? 0xd6ccb3 : 0xb3b6ac).multiplyScalar(0.73 + 0.09 * Math.cos(i * 0.38));
    stack.setColorAt(i, page);
  }
  pose.scale.setScalar(1);
  stack.count = 0;
  flying.count = 0;
  k.steps.push((h) => {
    if (!h.started) {
      stack.count = 0;
      flying.count = 0;
      return;
    }
    const { clock } = h;
    // While the red lamp is on the feed accelerates. Do not start the
    // next sheet halfway down the chute on the first turn of the roller.
    const cycle = clock / 2.9;
    const feed = clock * 1.81 + (Math.floor(cycle) + ramp(((clock % 2.9) - 1.84) / 1.06)) * 3;
    const settled = h.done ? ramp((h.age - h.releaseAt) / 0.67) : 0;
    const turns = feed + (Math.ceil(feed) + 2 - feed) * settled;
    const issued = h.done && clock === 0 ? (h.choice ? 9 : 76) : Math.max(0, Math.floor(turns) - 2);
    stack.count = Math.min(87, issued);
    const y = level(stack.count);
    const moving = h.done ? 0 : Math.min(3, Math.floor(turns) + 1);
    flying.count = moving + Number(issued > 0);
    for (let j = 0; j < flying.count; j++) {
      if (j === moving) {
        pose.position.set(-0.916, y + 0.022, 8.504);
        pose.rotation.set(-half, pi + 0.066, 0, "YXZ");
      } else {
        const f = ((turns % 1) + j) / 3;
        // Feed out, clear the retaining lip sideways, then descend onto
        // the trolley. Later sheets have to float UP to reach the pile.
        const guide = ramp((f - 0.175) / 0.478);
        const land = ramp((f - 0.608) / 0.389);
        const bend = Math.sin(land * pi);
        pose.position.set(
          -0.08 - 0.834 * guide,
          1.041 + (y - 1.019) * land + 0.063 * bend,
          8.559 - 0.195 * ramp(f / 0.277) + 0.14 * land,
        );
        pose.rotation.set(
          -half + 0.27 * bend * Math.cos(turns * 2.8),
          pi + 0.151 * bend,
          0.393 * bend,
          "YXZ",
        );
      }
      pose.updateMatrix();
      flying.setMatrixAt(j, pose.matrix);
    }
    flying.instanceMatrix.needsUpdate = true;
  });
}

export function printRoom(k: Room) {
  k.shade(0, 8.85, 3.39, 2.69, 0.92);
  k.shade(0.17, 8.978, 2.43, 1.75, 0.95);
  k.light(0.07, 8.045, 0xcfede2, 2.52, 0.81);
  k.light(-0.91, 8.91, 0x79bbc1, 1.71, 0.55);

  // A battered A3 copier on four castors. The scan bed, toner drawer,
  // fuser slot, rollers, paper sizes and side bins have distinct depths.
  for (const x of [-0.439, 0.779]) for (const z of [8.66, 9.345]) {
      k.cyl(x, 0.077, z, 0.067, 0.086, dark, shell, 0, half);
      k.box(x, 0.15, z, 0.103, 0.083, 0.083, edge, steel);
    }
  k.box(0.162, 0.199, 8.978, 1.484, 0.112, 0.882, ink, shell);
  k.box(0.162, 0.542, 8.978, 1.465, 0.63, 0.868, bone, shell);
  for (let i = 0; i < 3; i++) {
    const y = 0.343 + 0.198 * i;
    k.box(0.134, y, 8.524, 1.34, 0.188, 0.052, 0xbfc6be, shell);
    k.box(0.136, y + 0.049, 8.491, 0.46, 0.064, 0.027, smoke, shell);
    k.box(0.136, y + 0.07, 8.477, 0.47, 0.032, 0.024, edge, steel);
    k.box(-0.424, y, 8.488, 0.141, 0.063, 0.018, 0x777f77, flat);
    k.box(-0.42, y + 0.003, 8.475, 0.114, 0.041, 0.009, 0xe6ddc5);
  }
  k.box(0.167, 0.942, 8.981, 1.473, 0.213, 0.872, ink, shell);
  k.box(-0.092, 1.058, 8.932, 0.844, 0.166, 0.869, dark);
  k.box(-0.094, 1.044, 8.484, 0.679, 0.091, 0.032, 0x070c10);
  for (let i = 0; i < 5; i++) k.cyl(-0.312 + i * 0.112, 1.083, 8.464, 0.025, 0.073, edge, steel, 0, half);
  k.box(-0.079, 0.991, 8.42, 0.654, 0.026, 0.416, smoke, shell);
  k.box(-0.081, 1.007, 8.23, 0.654, 0.033, 0.019, edge, steel);
  k.box(0.568, 1.054, 8.975, 0.649, 0.266, 0.844, bone, shell);
  k.box(0.117, 1.185, 8.939, 1.564, 0.097, 0.989, bone, shell);
  k.box(0.152, 1.241, 8.969, 1.415, 0.025, 0.878, 0x35565c, shell);
  k.box(0.154, 1.293, 8.985, 1.459, 0.088, 0.884, 0xc3ccc6, shell);
  k.box(0.527, 1.396, 8.97, 0.458, 0.137, 0.649, edge, shell);
  k.box(0.474, 1.461, 8.96, 0.483, 0.056, 0.658, bone, shell);
  k.box(0.04, 1.438, 8.955, 0.646, 0.033, 0.523, smoke, shell, 0, 0, -0.17);
  k.box(0.053, 1.458, 8.956, 0.587, 0.034, 0.469, 0xe2dbce, flat, 0, 0, -0.17);
  for (let i = 0; i < 9; i++) k.box(0.899, 0.691 + 0.024 * i, 9.146, 0.02, 0.011, 0.358, smoke, steel);
  k.box(0.962, 0.834, 9.044, 0.144, 0.026, 0.492, edge, shell, 0, 0, 0.26);
  k.box(1.066, 0.891, 9.046, 0.183, 0.02, 0.369, smoke, shell, 0, 0, 0.617);

  // Printer status and taped-up stock labels.
  for (let i = 0; i < 4; i++) {
    k.box(
      0.698 + 0.041 * i,
      0.683,
      8.488,
      0.025,
      0.061,
      0.012,
      [0x327f93, 0xac4d60, 0xc9ab46, 0x1e2b31][i],
      shell,
    );
  }
  for (let i = 0; i < 3; i++) {
    const y = 0.343 + 0.198 * i;
    k.box(-0.418, y + 0.01, 8.468, 0.081, 0.005, 0.005, edge);
    k.box(-0.398, y - 0.003, 8.468, 0.042, 0.004, 0.005, edge);
  }
  k.box(-0.55, 1.067, 8.475, 0.137, 0.14, 0.043, smoke, shell);
  k.cyl(-0.548, 1.067, 8.469, 0.056, 0.042, ink, shell, half);
  for (let i = 0; i < 8; i++) k.box(0.414 + 0.049 * i, 1.389, 8.643, 0.025, 0.069, 0.008, ink);
  // Extra reams, a partly unwrapped pack and cut-down stationery boxes.
  for (let i = 0; i < 5; i++) {
    k.box(
      -0.909,
      0.104 + i * 0.196,
      9.18,
      0.517,
      0.187,
      0.573,
      i % 2 ? 0x947859 : 0xb59b73,
      flat,
      0.016 * i,
    );
    k.box(-0.909, 0.103 + i * 0.196, 8.89, 0.042, 0.183, 0.007, 0x9e7755);
    k.box(-0.91, 0.158 + i * 0.196, 8.876, 0.215, 0.053, 0.01, linen);
    k.box(-0.905, 0.166 + i * 0.196, 8.868, 0.154, 0.007, 0.004, smoke);
    k.box(-0.879, 0.148 + i * 0.196, 8.868, 0.089, 0.005, 0.004, smoke);
  }
  k.shade(-0.911, 9.184, 1.14, 1.28, 0.87);
  consoleFace(k);
  output(k);
}
