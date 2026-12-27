import * as T from "three";
import { queueStub } from "./clinicArt";
import { hallX, stops } from "./afterHours";
import { cloth, half, oak, on, shell, steel, velvet, type Room } from "./hoursKit";
import { banquetTables, place, setting, sprig, type Setting } from "./hoursBanquetTables";
import { book, nameSlip, silkPanel, standLabel } from "./hoursBanquetInk";

const pi = Math.PI;
const brass = 0xdeb164;
const blackwood = 0x3b1c1a;
const paper = 0xffebbc;
const scarlet = 0xbc1827;
const red = 0x861222;

// A guest walking behind the desk sees the other side of the folded card.
// Use one draw per printed name, with paper-coloured edges.
const stock = new T.BoxGeometry(1, 1, 0.002);
const stockUV = stock.getAttribute("uv");
for (let i = 0; i < 16; i++) stockUV.setXY(i, 0.23, 0.91);

function banquetWall(k: Room) {
  const screen = silkPanel();
  for (const s of [-1, 1]) {
    const cx = 4.271 * s;
    k.light(cx, 17.95, 0xff9863, 2.84, 0.67);
    k.box(cx, 1.31, 18.767, 4.56, 2.346, 0.049, 0x552022, velvet);
    k.sheet(cx, 1.269, 18.733, 3.47, 2.051, screen);
    for (const side of [-1, 1]) {
      const x = cx + side * 1.998;
      for (let i = -3; i <= 3; i++) {
        k.cyl(
          x + i * 0.077,
          1.28,
          18.648 + 0.039 * Math.cos(2.11 * i),
          0.067,
          2.389,
          i % 2 ? 0x8c1b2a : 0xb1212d,
          velvet,
        );
      }
      k.box(x, 1.014, 18.538, 0.534, 0.071, 0.043, brass, cloth);
      k.cyl(x, 0.868, 18.481, 0.014, 0.31, brass, steel);
      k.vase(x, 0.641, 18.481, 0.051, 0.146, brass, cloth);
      for (let i = 0; i < 6; i++) k.line(
          x - 0.039 + i * 0.015,
          0.574,
          18.481,
          x - 0.04 + i * 0.016,
          0.452,
          18.479,
          0.005,
          brass,
          cloth,
        );
    }
    k.box(cx, 2.429, 18.598, 4.566, 0.094, 0.169, 0x641524, velvet);
    for (let i = 0; i < 2; i++) {
      const start = cx - 1.75 + i * 1.75;
      for (let j = 0; j < 21; j++) {
        const u = j / 21;
        const v = (j + 1) / 21;
        const lo = 2.415 - 0.255 * Math.sin(u * pi);
        const hi = 2.415 - 0.255 * Math.sin(v * pi);
        k.line(start + 1.75 * u, lo, 18.612, start + 1.75 * v, hi, 18.612, 0.052, scarlet, velvet);
        k.line(
          start + 1.75 * u,
          lo - 0.051,
          18.583,
          start + 1.75 * v,
          hi - 0.051,
          18.583,
          0.0072,
          brass,
          cloth,
        );
      }
    }
  }
}

function service(k: Room, f: Setting, w: number, d: number, top: number, tone: number) {
  const { x, z, box } = f;
  const rotated = f.yaw === half;
  k.shade(x, z, rotated ? d * 1.56 : w * 1.49, rotated ? w * 1.49 : d * 1.67, 0.96);
  box(0, top * 0.48, 0, w - 0.124, top * 0.921, d - 0.119, blackwood, oak);
  box(0, top * 0.5, 0, w - 0.055, top - 0.089, d - 0.058, tone, velvet);
  box(0, top - 0.042, 0, w, 0.055, d, 0x631918, oak);
  box(0, top - 0.016, 0, w, 0.009, d, brass, steel);
  box(0, top - 0.006, 0, w - 0.008, 0.012, d - 0.009, tone, cloth);
  for (const side of [-1, 1]) {
    box(0, top - 0.15, (d * 0.5 - 0.009) * side, w - 0.032, 0.028, 0.012, brass, cloth);
    box(0, 0.085, (d * 0.5 - 0.009) * side, w - 0.044, 0.019, 0.016, brass, cloth);
    for (let i = 0; i < 30; i++) {
      const n = (i + 0.5) / 30;
      box(
        (n - 0.5) * (w - 0.054),
        top * 0.482,
        (d * 0.5 - 0.032) * side,
        w * 0.021,
        top - 0.167,
        0.026,
        tone,
        velvet,
        Math.sin(n * 7.15) * 0.202,
      );
    }
  }
}

function badge(
  k: Room,
  f: Setting,
  x: number,
  z: number,
  y: number,
  size: number,
  title: string,
  bottom: string,
) {
  f.box(x, y, z, size + 0.033, size * 0.394 + 0.033, 0.041, brass, steel);
  const [u, v] = f.at(x, z + 0.029);
  k.sheet(u, y, v, size, size * 0.394, standLabel(title, bottom), f.yaw);
}
function slot(f: Setting, x: number, z: number, y: number, w: number) {
  f.box(x, y + 0.014, z, w + 0.028, 0.028, 0.116, blackwood, oak);
  f.box(x, y + 0.032, z, w + 0.016, 0.008, 0.103, brass, steel);
  f.box(x, y + 0.039, z, w, 0.014, 0.034, 0x5a2216, oak);
  f.box(x, y + 0.047, z, w - 0.02, 0.003, 0.01, 0x291516, cloth);
  for (const side of [-1, 1]) f.cyl(x + (w * 0.5 - 0.018) * side, y + 0.041, z + 0.035, 0.0064, 0.005, brass, steel);
}
function lightStand(k: Room, f: Setting, x: number, z: number, y: number) {
  f.cyl(x, y + 0.023, z, 0.092, 0.046, brass, steel);
  f.cyl(x, y + 0.132, z, 0.018, 0.218, brass, steel);
  f.oval(x, y + 0.263, z, 0.12, 0.143, 0.121, 0x9f1b26, shell);
  f.vase(x, y + 0.397, z, 0.103, 0.144, 0xffdea3, on);
  f.cyl(x, y + 0.476, z, 0.103, 0.016, 0xdeaf70, steel);
  f.cyl(x, y + 0.329, z, 0.077, 0.017, brass, steel);
  const [u, v] = f.at(x, z);
  k.light(u, v, 0xffb761, 1.65, 0.84);
}

function register(k: Room) {
  const f = setting(k, stops.desk.x - hallX, 8.88, pi);
  const y = 0.948;
  service(k, f, 2.416, 1.398, y, red);
  k.light(0, 8.54, 0xffdfab, 2.15, 1.19);
  for (const side of [-1, 1]) {
    lightStand(k, f, side * 0.983, 0.389, y);
    sprig(k, ...point(f, side * 0.922, y, -0.298), 0.471, 13);
  }
  badge(k, f, 0, 0.693, 0.513, 0.749, "签到台", "春　茗　阁");
  f.box(-0.482, y + 0.013, 0.24, 0.487, 0.027, 0.311, 0x693126, oak);
  f.box(-0.482, y + 0.036, 0.24, 0.473, 0.026, 0.293, 0xe4bf8a, cloth);
  const [bookX, bookZ] = f.at(-0.482, 0.24);
  k.sheet(bookX, y + 0.0525, bookZ, 0.467, 0.288, book(), pi, -half);
  f.rod(-0.209, y + 0.017, 0.244, -0.155, y + 0.017, 0.404, 0.009, 0x303638);
  f.rod(-0.155, y + 0.017, 0.404, -0.149, y + 0.017, 0.426, 0.006, brass);
  for (let i = 0; i < 6; i++) {
    const x = 0.393 + 0.093 * i;
    f.box(x, y + 0.033 + i * 0.004, 0.179, 0.135, 0.049, 0.237, scarlet, cloth, 0.26);
    f.box(x, y + 0.062 + i * 0.004, 0.179, 0.139, 0.011, 0.04, brass, cloth, 0.26);
  }
  // A row of unused card stock at the rear of the registry.
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.277;
    f.box(x, y + 0.031, -0.263, 0.244, 0.059, 0.141, paper, cloth);
    f.box(x, y + 0.033, -0.263, 0.053, 0.069, 0.147, scarlet, cloth);
  }
  return { f, y, x: 0, z: 0.53, w: 0.416 };
}
function point(f: Setting, x: number, y: number, z: number): [number, number, number] {
  const [u, v] = f.at(x, z);
  return [u, y, v];
}

function dais(k: Room) {
  const f = setting(k, stops.assign.x - hallX, 16.78, pi);
  const y = 1.011;
  service(k, f, 2.054, 1.061, y, scarlet);
  k.light(2.12, 16.54, 0xffce87, 2.63, 1.02);
  for (const s of [-1, 1]) {
    f.cyl(0.319 * s, y + 0.183, -0.297, 0.014, 0.355, brass, steel);
    sprig(k, ...point(f, 0.832 * s, y, 0.157), 0.497, 15);
    f.cyl(s * 0.515, y + 0.011, -0.148, 0.052, 0.022, blackwood, oak);
    f.rod(s * 0.515, y + 0.014, -0.148, s * 0.515, y + 0.318, -0.168, 0.009, 0x2b2420);
    f.rod(s * 0.515, y + 0.318, -0.168, s * 0.534, y + 0.378, -0.293, 0.012, 0x312724);
    f.oval(s * 0.537, y + 0.382, -0.316, 0.047, 0.044, 0.083, 0x171618, steel, 0, 0.36);
  }
  badge(k, f, 0, -0.297, 1.425, 0.857, "主婚台", "春　茗　阁");
  const card = standLabel("新 娘", "姓　名　＿＿＿＿");
  slot(f, 0.282, 0.269, y, 0.415);
  k.sheet(...point(f, 0.282, y + 0.136, 0.254), 0.406, 0.181, card, pi, -0.161).geometry = stock;
  // The back of the groom's sleeve identifies the slot until the name enters it.
  f.box(-0.243, y + 0.134, 0.241, 0.428, 0.194, 0.014, 0x62141d, cloth, 0, -0.16);
  const empty = k.sheet(
    ...point(f, -0.243, y + 0.134, 0.256),
    0.412,
    0.183,
    standLabel("新 郎", "姓　名　＿＿＿＿"),
    pi,
    -0.16,
  );
  k.steps.push((h) => {
    empty.visible = h.choice !== false;
  });
  return { f, y, x: -0.243, z: 0.276, w: 0.411 };
}

function family(k: Room) {
  const f = setting(k, -5.39, stops.release.z, half);
  const y = 0.784;
  service(k, f, 1.778, 1.207, y, 0x853536);
  k.light(-5.195, 13.12, 0xffe0a7, 2.54, 1.16);
  f.box(0, y + 0.005, 0, 1.743, 0.009, 0.783, 0xe3c494, cloth);
  for (const s of [-1, 1]) {
    f.rod(0.243 * s, y, -0.425, 0.243 * s, 1.342, -0.425, 0.011, brass);
    f.cyl(0.243 * s, y + 0.014, -0.425, 0.059, 0.026, blackwood, oak);
  }
  badge(k, f, 0, -0.425, 1.33, 0.705, "家属桌", "春　茗　阁");
  place(f, -0.302, 0.013, y + 0.01);
  place(f, 0.502, 0.034, y + 0.01, false);
  // Both names remain readable above the ticket lifted in the foreground.
  const slotDepth = 0.274;
  slot(f, -0.302, slotDepth, y + 0.009, 0.357);
  k.sheet(
    ...point(f, -0.302, y + 0.138, slotDepth - 0.014),
    0.347,
    0.162,
    standLabel("爸", "家　属"),
    half,
    -0.177,
  ).geometry = stock;
  // His brown reading glasses rest folded beside the cold tea.
  f.box(-0.664, y + 0.015, 0.203, 0.231, 0.011, 0.157, 0xa29e98, cloth, 0.123);
  f.box(-0.664, y + 0.021, 0.203, 0.225, 0.003, 0.15, 0xc5c1b6, cloth, 0.148);
  for (const s of [-1, 1]) {
    const cx = -0.664 + 0.034 * s;
    for (let j = 0; j < 12; j++) {
      const a = (j * pi) / 6;
      const b = ((j + 1) * pi) / 6;
      f.rod(
        cx + 0.031 * Math.sin(a),
        y + 0.027,
        0.211 + 0.024 * Math.cos(a),
        cx + 0.031 * Math.sin(b),
        y + 0.027,
        0.211 + 0.024 * Math.cos(b),
        0.0029,
        0x47221b,
      );
    }
    f.rod(cx + s * 0.03, y + 0.03, 0.211, cx - 0.08 * s, y + 0.034, 0.183, 0.0028, 0x603120);
  }
  const saved = k.sheet(...point(f, -0.652, y + 0.023, 0.273), 0.246, 0.136, queueStub(true), half + 0.079, -half);
  k.steps.push(h => { saved.visible = h.clinic.held });
  f.rod(-0.673, y + 0.029, 0.214, -0.655, y + 0.029, 0.214, 0.0029, brass);
  f.cyl(-0.664, y + 0.017, -0.064, 0.087, 0.011, 0x8f4225, oak);
  f.vase(-0.664, y + 0.078, -0.064, 0.067, 0.119, 0x365169, shell);
  f.cyl(-0.664, y + 0.138, -0.064, 0.067, 0.005, 0xdfc293, shell);
  f.cyl(-0.664, y + 0.14, -0.064, 0.058, 0.004, 0x854221, shell);
  for (let i = 0; i < 7; i++) {
    const a = (i * pi) / 7;
    const b = ((i + 1) * pi) / 7;
    f.rod(
      -0.719 - 0.036 * Math.sin(a),
      y + 0.081 + 0.04 * Math.cos(a),
      -0.064,
      -0.719 - 0.036 * Math.sin(b),
      y + 0.081 + 0.04 * Math.cos(b),
      -0.064,
      0.007,
      0x365169,
      shell,
    );
  }
  sprig(k, ...point(f, 0.68, y, -0.286), 0.349, 11);
  // Two chopsticks slide into the empty setting when he chooses this table.
  const sticks = new T.InstancedMesh(
    new T.CylinderGeometry(0.0056, 0.0036, 0.272, 8),
    new T.MeshBasicMaterial({ color: 0x6d301c }),
    2,
  );
  const transform = new T.Object3D();
  for (const s of [-1, 1]) {
    transform.rotation.set(1.697, half, s * 0.022, "YXZ");
    transform.position.set(0, 0.042, -s * 0.011);
    transform.updateMatrix();
    sticks.setMatrixAt(s < 0 ? 0 : 1, transform.matrix);
  }
  const [x, z] = f.at(0.619, 0.034);
  k.root.add(sticks);
  k.steps.push((h) => {
    sticks.visible = h.choice === true;
    if (sticks.visible) {
      const u = h.releaseAt < 0 ? 1 : Math.min(1, (h.age - h.releaseAt) / 0.57);
      sticks.position.set(x + 0.109 * (1 - u) ** 2, y + 0.021 * Math.sin(pi * u), z);
    }
  });
  return { f, y: y + 0.009, x: 0.163, z: slotDepth, w: 0.357 };
}

export function banquet(k: Room) {
  banquetTables(k);
  banquetWall(k);
  const paperMap = nameSlip();
  const holders = [register(k), dais(k), family(k)];
  holders.forEach(({ f, x, z, w, y }, i) => {
    slot(f, x, z, y, w);
    const height = w * 0.458;
    const pos = point(f, x, y + 0.042 + height * 0.494, z - 0.014);
    const slip = k.sheet(...pos, w, height, paperMap, f.yaw, -0.156);
    slip.geometry = stock;
    const halo = k.glow(
      ...point(f, x, y + 0.196, z + 0.017),
      0.884,
      0.732,
      i === 2 ? 0xffdb93 : 0xffab52,
      0.21,
    );
    k.steps.push((h, t) => {
      slip.visible = i === 0 ? !h.started || (h.carried && h.clock < 0.23) : i === 1 ? h.choice === false : h.choice === true;
      if (i === 0 && slip.visible) {
        const rise = h.started ? h.clock / 0.23 : 0;
        slip.position.set(pos[0], pos[1] + rise * 0.33, pos[2] - rise ** 2 * 0.64);
        slip.rotation.x = -0.156 + rise * 0.59;
      }
      if (i !== 0 && slip.visible) {
        const u = h.releaseAt < 0 ? 1 : Math.min(1, (h.age - h.releaseAt) / 0.379);
        slip.position.y = pos[1] + 0.088 * (1 - u) ** 2;
      }
      halo.visible = i === 0 ? !h.started : h.carried;
      halo.material.opacity = (0.094 + 0.027 * Math.cos(t * 2.74)) * (i === 2 && h.stamped ? 0.46 : 1);
    });
  });
}
