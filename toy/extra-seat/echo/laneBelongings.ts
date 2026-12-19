import * as T from "three";
import { paint, pi, plane } from "./art";
import type { LaneBatch } from "./laneBatch";

const brass = 0xb5894b;
const chestnut = 0x522e22;
const trim = 0x3f251f;
const stitch = 0xb2905e;
const canvas = 0x905b3c;
const teal = 0x195961;
const black = 0x182227;

// The base of a travelling bag is stiff leather. Its canvas sides
// gather at the zipper and fold slightly where the straps pull.
function travelBag() {
  const p: number[] = [];
  const index: number[] = [];
  const rings = [
    [0, 0.01, 0.01],
    [0.003, 0.87, 0.89],
    [0.035, 0.963, 0.957],
    [0.085, 0.98, 0.992],
    [0.247, 1, 1],
    [0.454, 0.991, 0.97],
    [0.542, 1, 0.977],
    [0.749, 0.984, 0.938],
    [0.84, 0.96, 0.89],
    [0.923, 0.88, 0.777],
    [0.979, 0.77, 0.432],
    [1, 0.702, 0.145],
    [1, 0.02, 0.01],
  ];
  const rim = (v: number) => 0.5 * Math.sign(v) * Math.abs(v) ** 0.43;
  const count = 28;
  rings.forEach(([h, w, d], i) => {
    for (let j = 0; j < count; j++) {
      const a = (j * 2 * pi) / count;
      const x = w * rim(Math.cos(a));
      const squeeze = Math.sin(h * pi) * Math.sin(a * 5 + h * 7);
      const sag = 0.032 * Math.sin(h * pi) * Math.sin(4 * a) * Math.cos(9 * h);
      p.push(x + 0.012 * squeeze, h + sag, d * rim(Math.sin(a)) * (1 - 0.057 * squeeze));
      if (i > 0) {
        const v = (i - 1) * count + j;
        const next = (i - 1) * count + ((j + 1) % count);
        index.push(v, v + count, next, next, v + count, next + count);
      }
    }
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}

function canopy() {
  const p: number[] = [];
  const index: number[] = [];
  const rings = [
    [-0.248, 0.003],
    [-0.211, 0.016],
    [-0.185, 0.024],
    [-0.122, 0.029],
    [-0.059, 0.035],
    [0.031, 0.039],
    [0.097, 0.045],
    [0.119, 0.035],
    [0.158, 0.041],
    [0.194, 0.058],
    [0.211, 0.053],
    [0.21, 0.013],
  ];
  const count = 36;
  rings.forEach(([x, radius], i) => {
    for (let j = 0; j < count; j++) {
      const t = (j * 2 * pi) / count;
      const a = t + x * 1.96;
      const r = radius * (1 + 0.13 * Math.cos(t * 9));
      const end = i === 10 ? 0.008 * Math.sin(j * 1.968) : 0;
      p.push(x + end, Math.sin(a) * r, Math.cos(a) * r);
      if (i > 0) {
        const v = (i - 1) * count + j;
        const next = (i - 1) * count + ((j + 1) % count);
        index.push(v, v + count, next, next, v + count, next + count);
      }
    }
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}

function handle() {
  const path = new T.CatmullRomCurve3([
    new T.Vector3(-0.141, 0.878, 0),
    new T.Vector3(-0.126, 0.984, 0.005),
    new T.Vector3(-0.081, 1.082, 0.012),
    new T.Vector3(0.026, 1.101, 0.019),
    new T.Vector3(0.104, 1.066, 0.014),
    new T.Vector3(0.14, 0.885, 0),
  ]);
  return new T.TubeGeometry(path, 16, 0.017, 7);
}

function tag() {
  const map = paint(282, 191, (c, w, h) => {
    c.fillStyle = "#e6d9b2";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#97422e";
    c.fillRect(0, 0, w, 35);
    c.fillStyle = "#f9eac6";
    c.font = "bold 19px Microsoft YaHei";
    c.fillText("单 程     /     SINGLE", 15, 24);
    c.fillStyle = "#382f25";
    c.font = "bold 32px Microsoft YaHei";
    c.fillText("朱 村   →   棠 下", 24, 87);
    c.fillStyle = "#9b8768";
    c.fillRect(17, 104, 248, 2);
    c.font = "bold 35px KaiTi";
    c.fillStyle = "#364852";
    c.fillText("别忘了拿伞。", 29, 158);
  });
  return new T.MeshBasicMaterial({ map, color: 0xc9b296 });
}

export function belongings(b: LaneBatch, x: number, z: number) {
  const map = paint(96, 96, (c, w, h) => {
    const soft = c.createRadialGradient(w * 0.5, h * 0.5, 6, w * 0.5, h * 0.5, w * 0.5);
    soft.addColorStop(0, "#100e0cd9");
    soft.addColorStop(0.63, "#100e0c9f");
    soft.addColorStop(1, "#100e0c00");
    c.fillStyle = soft;
    c.fillRect(0, 0, w, h);
  });
  const contact = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false });
  plane(contact, x - 0.764, 0.485, z, 0.681, 0.479, 0, 0, -pi / 2, b.root);
  plane(contact, x - 0.041, 0.485, z, 0.662, 0.203, 0.376, 0, -pi / 2, b.root);
  const shell = travelBag();
  const leather = handle();
  const u = x - 0.764;
  const v = z + 0.018;
  b.shape(shell, u, 0.486, v, 0.552, 0.481, 0.335, canvas, 4);
  b.shape(shell, u, 0.493, v, 0.557, 0.073, 0.337, chestnut, 4);
  b.shape(shell, u, 0.592, v - 0.159, 0.274, 0.224, 0.074, 0x744631, 4);
  b.box(u, 0.758, v - 0.199, 0.231, 0.011, 0.013, chestnut);
  b.box(u, 0.758, v - 0.209, 0.19, 0.005, 0.008, brass, 1);
  b.box(u - 0.062, 0.744, v - 0.212, 0.01, 0.034, 0.016, brass, 1, 0, 0, -0.321);
  b.box(u, 0.972, v, 0.392, 0.021, 0.052, trim, 4);
  for (const side of [-1, 1]) {
    const q = u + side * 0.154;
    b.shape(leather, u, 0.011, v + side * 0.092, 1, 1, 1, chestnut, 4);
    b.box(q, 0.687, v - 0.161, 0.042, 0.331, 0.031, trim, 4);
    b.box(q, 0.684, v - 0.179, 0.027, 0.311, 0.012, 0x75432d, 4);
    b.box(q, 0.842, v - 0.163, 0.053, 0.02, 0.038, brass, 1);
    b.box(q, 0.886, v - 0.132, 0.042, 0.142, 0.032, chestnut, 4, 0, 0.506);
    b.box(q, 0.883, v - 0.168, 0.052, 0.047, 0.019, chestnut, 4, 0, 0.387);
    b.ball(q, 0.878, v - 0.18, 0.017, 0.017, 0.009, brass, 1);
    b.box(q, 0.496, v, 0.083, 0.022, 0.236, trim);
    for (let i = 0; i < 12; i++) b.box(q - 0.011 * side, 0.545 + i * 0.024, v - 0.186, 0.003, 0.011, 0.003, stitch);
  }
  b.rod(u + 0.139, 0.898, v - 0.179, u + 0.062, 0.821, v - 0.199, 0.004, stitch);
  b.box(u + 0.06, 0.828, v - 0.205, 0.157, 0.108, 0.009, trim, 4, 0, 0, 0.108);
  plane(tag(), u + 0.06, 0.828, v - 0.211, 0.145, 0.099, pi, -0.108, 0, b.root);

  // A damp folding umbrella laid across the neighbouring seat.
  const f = b.frame(x - 0.039, z, 0.376);
  b.shape(canopy(), x - 0.039, 0.537, z, 1, 1, 1, teal, 4, b.turn(0.376, 0, 0.056));
  f.rod(-0.286, 0.523, 0, -0.211, 0.524, 0, 0.013, black);
  f.rod(-0.256, 0.523, 0, -0.232, 0.524, 0, 0.017, brass);
  f.rod(0.105, 0.543, 0, 0.135, 0.543, 0, 0.044, 0x12393f, 4);
  f.rod(0.19, 0.543, 0, 0.231, 0.543, 0, 0.017, black);
  f.rod(0.211, 0.543, 0, 0.231, 0.543, 0, 0.024, brass);
  f.rod(0.231, 0.543, 0, 0.277, 0.543, 0, 0.02, chestnut);
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 12;
    const end = a + pi / 12;
    f.rod(
      0.277 + 0.045 * Math.sin(a),
      0.543,
      0.045 - 0.045 * Math.cos(a),
      0.277 + 0.045 * Math.sin(end),
      0.543,
      0.045 - 0.045 * Math.cos(end),
      0.018,
      chestnut,
      4,
    );
  }
  f.rod(0.254, 0.543, 0.09, 0.277, 0.543, 0.09, 0.018, chestnut, 4);
  f.rod(0.249, 0.543, 0.09, 0.255, 0.543, 0.09, 0.018, brass);
  const [q, r] = f.point(0.119, 0.027);
  b.ball(q, 0.574, r, 0.016, 0.009, 0.014, brass, 1);
}
