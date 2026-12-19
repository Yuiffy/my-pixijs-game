import * as T from "three";
// eslint-disable-next-line import/extensions
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { box, bright, glow, half, pi, plane, pool, scene, tube } from "./art";
import { clamp } from "./plan";
import { reunionDoors } from "./reunionPlan";
import {
  bevel,
  bronze,
  dice,
  gradient,
  grain,
  range,
  textPlate,
  unlit,
  walnut,
  wall,
  type ReunionFrame,
} from "./reunionCraft";

const jamb = 0x452d25;
const height = 2.34;
function panelTexture(index: number) {
  return unlit(512, 960, (c, w, h) => {
    const wood = index === 2;
    const steel = index === 1;
    const fill = () => {
      gradient(
        c,
        0,
        0,
        w,
        h,
        steel
          ? ["#3b4748", "#5f6b69", "#343d42", "#222c32", "#384644"]
          : wood
            ? ["#291414", "#54221b", "#6b2920", "#451810", "#311616"]
            : ["#253434", "#3c5250", "#3e5556", "#344848", "#263631"],
      );
    };
    fill();
    if (steel) {
      for (let i = 0; i < 5400; i++) {
        c.fillStyle = dice() > 0.5 ? "#bfd9ec12" : "#06132814";
        c.fillRect(range(-256, 512), dice() * h, dice() * w, dice() + 0.5);
      }
      gradient(
        c,
        0,
        0,
        w,
        h,
        ["#c5e4d638", "#acc4ce14", "#90ecff04", "#311d1855", "#15181aae"],
        true,
      );
    } else {
      for (let i = 0; i < 10800; i++) {
        c.fillStyle = dice() > 0.5 ? "#06080713" : "#dbbd9414";
        c.fillRect(
          dice() * w,
          dice() * h,
          range(0.32, 1.94),
          dice() ** 2 * h * 0.45,
        );
      }
      for (const [y, hh] of [
        [61, 407],
        [499, 386],
      ]) {
        c.fillStyle = "#0811115f";
        c.fillRect(48, y, w - 96, hh);
        c.strokeStyle = wood ? "#c19348" : "#866f4c";
        c.lineWidth = 3.4;
        c.strokeRect(56, y + 8, w - 112, hh - 16);
        c.save();
        c.beginPath();
        c.rect(67, y + 18, w - 134, hh - 36);
        c.clip();
        fill();
        for (let i = 0; i < 2400; i++) {
          c.fillStyle = dice() > 0.5 ? "#05041412" : "#916d3c12";
          c.fillRect(
            dice() * w,
            y + dice() * hh,
            range(0.54, 1.2),
            dice() ** 2 * h * 0.32,
          );
        }
        c.restore();
        c.strokeStyle = "#09131253";
        c.lineWidth = 3;
        c.strokeRect(72, y + 22, w - 144, hh - 44);
      }
      if (wood) {
        for (let i = 0; i < 2; i++) {
          const y = i ? 690 : 263;
          c.save();
          c.translate(w / 2, y);
          c.strokeStyle = "#c6884c";
          c.lineWidth = 5;
          c.rotate(pi / 4);
          c.strokeRect(-86, -86, 172, 172);
          for (let j = 0; j < 4; j++) {
            c.rotate(half);
            c.strokeRect(79, 79, 32, 32);
            c.strokeRect(63, 63, 32, 32);
          }
          c.rotate(-pi / 4);
          c.fillStyle = "#c59a62";
          c.font = "64px SimSun";
          c.textAlign = "center";
          c.textBaseline = "middle";
          c.fillText(i ? "春" : "福", 0, 0);
          c.restore();
        }
      }
    }
    grain(c, w, h, 18000, 0.09);
    gradient(
      c,
      0,
      0,
      w,
      h,
      ["#1334310c", "#f9ebd70a", "#11241711", "#0905007f"],
      true,
    );
  });
}
function hardware(
  group: T.Group,
  x: number,
  w: number,
  index: number,
  s: number,
) {
  const parts: T.BufferGeometry[] = [];
  function add(g: T.BufferGeometry, c: number) {
    const color = new T.Color(c);
    const { count } = g.getAttribute("position");
    const data = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) color.toArray(data, i * 3);
    g.setAttribute("color", new T.BufferAttribute(data, 3));
    parts.push(g);
  }
  function rect(
    a: number,
    y: number,
    z: number,
    width: number,
    h: number,
    d: number,
    c: number,
  ) {
    add(bevel(width, h, d, 0.009).translate(a, y, z), c);
  }
  rect(
    x,
    height * 0.5,
    0,
    w,
    height - 0.026,
    0.068,
    index === 1 ? 0x46403e : 0x291f19,
  );
  const b = index === 2 ? 0xad793e : 0x685337;
  for (const side of [1, -1]) {
    const z = side * 0.041;
    for (const a of [-1, 1]) {
      rect(
        x + w * 0.489 * a,
        height * 0.5,
        z,
        0.019,
        height,
        0.012,
        index === 1 ? 0x939a96 : b,
      );
    }
    if (index === 1) {
      rect(x, 0.155, z, w, 0.083, 0.014, 0x2b3433);
      continue;
    }
    const handle = x + s * (w * 0.5 - 0.127);
    if (index === 0) {
      rect(handle, 1.083, z, 0.086, 0.357, 0.045, 0x222626);
      rect(handle, 1.172, z * 1.65, 0.065, 0.12, 0.004, 0x091112);
      rect(handle + s * 0.064, 1.043, z * 2.3, 0.188, 0.033, 0.036, 0xbb985e);
      rect(handle, 1.043, z * 1.66, 0.049, 0.048, 0.072, 0x65573f);
      rect(handle, 0.966, z * 1.64, 0.022, 0.042, 0.018, 0x866946);
      add(
        new T.CylinderGeometry(0.032, 0.032, 0.024, 18)
          .rotateX(half)
          .translate(x, 1.483, z * 1.25),
        0x99704a,
      );
      add(
        new T.CylinderGeometry(0.011, 0.011, 0.032, 18)
          .rotateX(half)
          .translate(x, 1.483, z * 1.3),
        0x091010,
      );
    } else {
      rect(handle, 1.126, z, 0.132, 0.8, 0.032, 0x4f3020);
      for (const y of [0.897, 1.345]) {
        rect(handle, y, z * 2, 0.053, 0.053, 0.144, b);
      }
      rect(handle, 1.126, z * 3.58, 0.048, 0.5, 0.048, 0xcd9c5c);
    }
    for (let i = 0; i < 3; i++) {
      rect(
        x - s * (w * 0.5 - 0.021),
        0.31 + i * 0.82,
        z,
        0.046,
        0.133,
        0.026,
        0x191717,
      );
    }
  }
  const merged = mergeGeometries(parts);
  group.add(
    new T.Mesh(merged, new T.MeshBasicMaterial({ vertexColors: true })),
  );
  parts.forEach((p) => p.dispose());
}
function buildDoor(index: number) {
  const { x, z, width } = reunionDoors[index];
  const halfWidth = width * 0.5;
  const texture = panelTexture(index);
  const mat = index === 1 ? 0x536263 : jamb;
  for (const s of [-1, 1]) {
    box(
      x + s * (halfWidth + 0.014),
      height * 0.5,
      z,
      0.102,
      height,
      0.26,
      mat,
      index === 1 ? 5 : 2,
    );
    box(
      x + s * (halfWidth + 0.039),
      height * 0.5,
      z,
      0.026,
      height,
      0.274,
      index === 1 ? 0xb6b4a4 : bronze,
    );
    for (const j of [-1, 1]) {
      box(
        x + s * (halfWidth + 0.088),
        height * 0.5,
        z + j * 0.093,
        0.13,
        height,
        0.052,
        mat,
        2,
      );
    }
  }
  box(x, height + 0.017, z, width + 0.31, 0.14, 0.255, mat, 2);
  box(x, 0.014, z, width, 0.027, 0.242, mat);
  for (const k of [-1, 1]) {
    box(x, 0.028, z + k * 0.073, width, 0.008, 0.012, bronze);
  }
  const leaves = (index === 0 ? [-1] : [-1, 1]).map((s) => {
    const w = (index === 0 ? width : halfWidth) - 0.0013;
    const group = new T.Group();
    scene.add(group);
    const center = s * w * 0.5;
    const hinge = x - s * halfWidth;
    group.position.set(hinge, 0, z);
    for (const dir of [-1, 1]) {
      plane(
        texture,
        center,
        height * 0.5,
        0.035 * dir,
        w - 0.004,
        height - 0.043,
        dir === 1 ? 0 : pi,
        0,
        0,
        group,
      );
    }
    hardware(group, center, w, index, s);
    if (!index) {
      const number = unlit(384, 154, (c, W, H) => {
        gradient(c, 0, 0, W, H, ["#526057", "#213434", "#263632"], true);
        c.lineWidth = 8;
        c.strokeStyle = "#aa946c";
        c.strokeRect(7, 7, W - 14, H - 14);
        c.fillStyle = "#dbc396";
        c.font = "bold 116px Cambria";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText("2 0 3", W / 2, H * 0.53);
        grain(c, W, H, 3300);
      });
      plane(number, center, 1.78, 0.046, 0.414, 0.166, 0, 0, 0, group);
      plane(number, center, 1.765, -0.046, 0.389, 0.156, pi, 0, 0, group);
    }
    return (p: number) => {
      const t = clamp(p);
      if (index === 1) group.position.x = hinge - s * t * (w + 0.034);
      else {
        group.rotation.y = -s * t * half;
      }
    };
  });
  return (p: number) => {
    leaves.forEach((f) => f(p));
  };
}
function landingSigns() {
  const z = 45.839;
  box(100, 2.613, z, 1.97, 0.364, 0.123, 0x252928);
  box(100, 2.603, z - 0.065, 1.907, 0.311, 0.027, 0x111b1c);
  const first = textPlate(
    100,
    2.609,
    z - 0.086,
    1.1,
    0.217,
    pi,
    "春 茗 阁",
    "#ebbb72",
    "#331b13",
  );
  const next = textPlate(
    100,
    2.609,
    z - 0.086,
    1.62,
    0.199,
    pi,
    "汀岸里 · 露台",
    "#9dfbe6",
    "#193839",
  );
  const light = glow(100, 2.599, z - 0.146, 0xff7933, 2.48, 0.63, 0.42);
  const bulbs = [0, 1, 2].map((j) => {
    const mesh = new T.Mesh(
      new T.SphereGeometry(0.031, 12, 8),
      bright(0xf7ba64),
    );
    mesh.position.set(101.033, 1.182 + 0.071 * j, 45.839);
    scene.add(mesh);
    return mesh;
  });
  box(101.033, 1.221, 45.902, 0.139, 0.448, 0.099, 0x404446);
  tube(101.033, 1.093, 45.869, 101.033, 1.093, 45.835, 0.047, 0xc6afa0);
  const guide = [30.85, 36.55, 42.25].map((pos) => {
    box(98.731, 0.448, pos, 0.06, 0.258, 0.636, 0x212825);
    const a = textPlate(
      98.767,
      0.448,
      pos,
      0.535,
      0.179,
      half,
      "↑　宴 席",
      "#e2b480",
      "#3f261d",
    );
    const b = textPlate(
      98.767,
      0.448,
      pos,
      0.535,
      0.179,
      half,
      "↑　露 台",
      "#93e1ce",
      "#183831",
    );
    const aura = glow(98.82, 0.457, pos, 0xff9c36, 0.83, 0.53, 0.33);
    return { a, b, aura };
  });
  return (second: boolean) => {
    first.visible = !second;
    next.visible = second;
    const value = second ? 0x61ede0 : 0xff9a38;
    light.material.color.setHex(value);
    for (const bulb of bulbs) bulb.material = bright(value);
    guide.forEach(({ a, b, aura }) => {
      a.visible = !second;
      b.visible = second;
      aura.material.color.setHex(value);
    });
  };
}
function fallShaft() {
  const pitch = bright(0x030305);
  plane(pitch, 100, -2.173, 69.513, 2.43, 10.458, pi);
  plane(pitch, 100, -7.215, 68.137, 2.428, 2.94, 0, 0, -half);
  plane(pitch, 100, -3.654, 66.765, 2.411, 7.33);
  plane(pitch, 100, 2.991, 68.149, 2.418, 2.899, 0, 0, half);
  for (const side of [-1, 1]) {
    plane(
      pitch,
      100 + side * 1.112,
      -3.654,
      68.149,
      2.933,
      7.333,
      -side * half,
    );
    tube(
      100 + side * 1.036,
      -6.912,
      68.174,
      100 + side * 1.036,
      0.013,
      68.174,
      0.027,
      0x665135,
    );
  }
  // A handful of drifting red paper scraps gives the black shaft a scale.
  const scraps = new T.InstancedMesh(
    new T.BoxGeometry(0.027, 0.003, 0.061),
    new T.MeshBasicMaterial({ color: 0x74261a }),
    19,
  );
  scraps.visible = false;
  scraps.boundingSphere = new T.Sphere(new T.Vector3(100, -2.31, 68.22), 5.39);
  scene.add(scraps);
  const m = new T.Object3D();
  return (clock: number, open: boolean) => {
    scraps.visible = open;
    if (!open) return;
    for (let i = 0; i < scraps.count; i++) {
      const a = i * 2.399 + clock * 0.266;
      m.position.set(
        100 + 0.797 * Math.sin(a),
        0.632 - ((clock * (0.863 + 0.226 * Math.cos(i)) + i * 5.482) % 6.939),
        68.265 + 0.675 * Math.cos(a * 1.453),
      );
      m.rotation.set(a * 4.87, clock * 2.77 + i, a * 3.392);
      m.updateMatrix();
      scraps.setMatrixAt(i, m.matrix);
    }
    scraps.instanceMatrix.needsUpdate = true;
  };
}
export function thresholds(): ReunionFrame {
  const jambs = [
    { r: 4.1, h: 3.03, c: 0xd6cfbd },
    { r: 2.21, h: 3.12, c: 0x8b8b7b },
    { r: 9.06, h: 4.28, c: 0x9e7455 },
  ];
  reunionDoors.forEach(({ x, z, width }, i) => {
    const { r, h, c } = jambs[i];
    const span = r - width * 0.5;
    for (const s of [-1, 1]) {
      wall(
        x + s * (width * 0.5 + span * 0.5),
        z,
        span,
        0.164,
        h,
        c,
        i === 2 ? 2 : 0,
        walnut,
      );
    }
    box(
      x,
      height + (h - height) * 0.5,
      z,
      width + 0.035,
      h - height,
      0.164,
      c,
      i === 2 ? 2 : 0,
    );
  });
  const moving = reunionDoors.map((d, i) => buildDoor(i));
  const landing = landingSigns();
  pool(100, 2.418, 45.317, 0xe8975e, 1.76, 1.65);
  pool(100, 2.64, 65.92, 0xebaf74, 2.8, 3.56);
  textPlate(
    100,
    2.645,
    66.64,
    1.47,
    0.257,
    pi,
    "福 满 堂",
    "#e8c88a",
    "#4a211d",
  );
  textPlate(
    100,
    2.42,
    66.639,
    0.764,
    0.098,
    pi,
    "喜 宴 · 茶 市",
    "#c69f6a",
    "#34241e",
  );
  for (const s of [-1, 1]) {
    wall(100 + s * 1.215, 68.23, 0.21, 2.83, 3.03, 0x101211);
  }
  box(100, 1.54, 69.61, 2.68, 3.33, 0.12, 0x060809);
  // A shallow sill gives way to a dark, unlit shaft on the other side.
  box(100, -0.053, 67.005, 2.19, 0.103, 0.393, 0x252428, 2);
  const fall = fallShaft();
  return (clock, progress, second = false) => {
    fall(clock, progress[2] > 0);
    moving.forEach((door, i) => door(progress[i] || 0));
    landing(second);
  };
}
