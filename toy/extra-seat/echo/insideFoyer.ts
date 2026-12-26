import * as T from "three";
import { ball, box, glow, paint, pi, plane, pool, scene, tube } from "./art";
import { arc, base as y, lathe, oval, ring } from "./insideCraft";
import { contact } from "./insideShade";
import { drawings } from "./insideVisit";
import { familyPage } from "./insideCrayon";
import type { Play } from "./play";
import { block, clamp } from "./plan";

const walnut = 0x653f2d;
const brass = 0xbe9450;
const red = 0xac291d;

function childShoes(x: number, z: number) {
  for (const s of [-1, 1]) {
    const u = x + s * 0.076;
    const v = z + s * 0.051;
    contact(u, y + 0.02, v, 0.312, 0.454);
    oval(u, y + 0.044, v, 0.125, 0.065, 0.229, 0xe4c286, s * 0.14);
    oval(u, y + 0.076, v, 0.116, 0.082, 0.223, red, s * 0.14);
    lathe(
      u,
      y,
      v + 0.047,
      [
        [0.049, 0.062],
        [0.055, 0.092],
        [0.048, 0.184],
        [0.055, 0.214],
        [0.048, 0.214],
        [0.044, 0.064],
      ],
      red,
      14,
    );
    ring(u, y + 0.195, v + 0.047, 0.052, 0.005, 0xffca67);
    oval(u, y + 0.098, v + 0.047, 0.083, 0.014, 0.083, 0x211919);
    ball(u, y + 0.169, v - 0.004, 0.023, 0.026, 0.011, 0xffcc77);
  }
}

function vase(x: number, z: number) {
  const height = y + 0.822;
  lathe(
    x,
    height,
    z,
    [
      [0.066, 0],
      [0.086, 0.08],
      [0.087, 0.205],
      [0.063, 0.253],
      [0.037, 0.31],
      [0.039, 0.335],
    ],
    0x9da698,
    18,
  );
  for (let j = 0; j < 4; j++) ring(x, height + 0.111 + j * 0.009, z, 0.087, 0.003, j % 2 ? 0x2e4853 : brass);
  for (let j = 0; j < 5; j++) {
    const d = 0.142 * (j - 2);
    const h = height + 0.865 + 0.138 * Math.sin(5 * j);
    const t = z + Math.cos(j * 5.43) * 0.083;
    arc(
      [
        [x, height + 0.31, z],
        [x + d * 0.52, h - 0.29, t - 0.018],
        [x + d, h, t],
      ],
      0.005,
      0x603f2b,
      6,
    );
    for (let k = 0; k < 5; k++) {
      const u = x + d * (1 - k * 0.108);
      const v = h - 0.039 * k;
      const r = k % 2 ? 0.019 : 0.029;
      oval(u, v, t, r, r * 1.166, r, k % 2 ? 0xde8a45 : 0xe6b683, k, 0, 6);
    }
  }
}

// The first thing inside 1804 is a family entrance. Finding a second copy
// next to the cheap doorway is a second chance to save the same drawing.
function foyer(i: number, under: T.MeshBasicMaterial, sheet: T.MeshBasicMaterial) {
  const { x, z } = drawings[i];
  const w = 2.28;
  const u = x - 0.159;
  const v = z - 0.18;
  block(u - w / 2, u + w / 2, v - 0.24, v + 0.26, 0.827);
  contact(u, y + 0.014, v, 3.53, 1.48, 0.8);
  box(u, y + 0.452, v, w, 0.636, 0.466, walnut, 2);
  box(u, y + 0.799, v, w + 0.08, 0.045, 0.532, 0xbf9466, 2);
  box(u, y + 0.794, v - 0.265, w + 0.069, 0.012, 0.006, brass);
  for (let k = 0; k < 3; k++) {
    const side = u + (k - 1) * 0.754;
    box(side, y + 0.453, v - 0.242, 0.74, 0.61, 0.024, 0x8f6647, 2);
    for (let j = 0; j < 9; j++) box(side - 0.302 + j * 0.075, y + 0.416, v - 0.259, 0.037, 0.426, 0.013, 0x604531, 2);
    box(side, y + 0.685, v - 0.266, 0.148, 0.014, 0.019, brass);
    for (const s of [-1, 1]) box(side + s * 0.308, y + 0.085, v, 0.069, 0.167, 0.384, 0x39271e, 2);
  }
  childShoes(x + 0.139, v - 0.444);
  vase(u - 0.822, v);
  // Two adult key rings and one much shorter cord.
  const height = y + 1.63;
  box(x - 0.858, height + 0.263, z + 0.101, 0.563, 0.095, 0.073, walnut, 2);
  for (let j = -1; j <= 1; j++) {
    const key = x - 0.858 + j * 0.171;
    const h = j === 0 ? 0.096 : 0.031;
    tube(key, height + 0.262, z + 0.073, key, height + 0.27, z + 0.003, 0.012, brass);
    arc(
      [
        [key, height + 0.254, z + 0.029],
        [key - 0.014, height + h, z],
        [key + 0.027, height + 0.143, z],
        [key, height + 0.263, z + 0.029],
      ],
      0.005,
      j === 0 ? 0xc12116 : 0x4a3233,
    );
    const m = j === 0 ? brass : 0xb7b7a5;
    oval(key, height + h, z, 0.052, 0.048, 0.012, m);
    box(key - 0.011, height + h - 0.042, z, 0.014, 0.071, 0.012, m, 5, 0, -0.226);
    box(key - 0.024, height + h - 0.069, z, 0.021, 0.014, 0.012, m, 5, 0, -0.226);
  }
  // Rolled floor plan on the shelf. The child's picture hides the contract.
  for (let j = 0; j < 3; j++) {
    const color = [0xe4dec4, 0xb7734e, 0xdecda7][j];
    box(x, y + 0.829 + j * 0.017, v, 0.416, 0.016, 0.296, color, 5, -0.14 + j * 0.084);
  }
  tube(x + 0.32, y + 0.903, v, x + 0.827, y + 0.904, v + 0.064, 0.046, 0xd4d6c6);
  const paper = new T.Mesh(new T.PlaneGeometry(1.116, 0.744, 18, 12), sheet);
  const p = paper.geometry.getAttribute("position");
  for (let j = 0; j < p.count; j++) {
    const fold = Math.abs(p.getX(j));
    p.setZ(j, 0.012 * (1 - fold) + 0.025 * Math.max(0, -p.getY(j) * 3) ** 7);
  }
  scene.add(paper);
  const print = plane(under, x, height, z + 0.055, 1.1, 0.733, pi);
  box(x, height, z + 0.113, 1.226, 0.863, 0.104, walnut, 2);
  box(x, height, z + 0.066, 1.159, 0.797, 0.018, brass);
  ball(x + 0.283, height + 0.353, z - 0.025, 0.028, 0.028, 0.021, red);
  box(x, height + 0.601, z + 0.041, 0.91, 0.042, 0.265, brass);
  box(x, height + 0.577, z + 0.013, 0.822, 0.021, 0.111, 0xffd7a1);
  pool(x, height + 0.479, z - 0.23, 0xffc279, 2.037, 2.244);
  pool(x, y + 0.911, v - 0.37, 0xffba72, 1.516, 2.68);
  const halo = glow(x, height + 0.55, z - 0.177, 0xffb258, 1.435, 0.406, 0.447);
  return (g: Play) => {
    const { visit } = g.side;
    const fold = visit.drawing ? (visit.taken === i ? visit.fold : 0) : 1;
    print.visible = visit.drawing;
    paper.visible = fold > 0;
    if (paper.visible) {
      const f = 1 - fold;
      paper.rotation.set(-f * 0.62, pi + f * 0.57, -0.033 + f * 0.129, "YXZ");
      paper.position.set(x - f * 0.405, height - f * f * 1.243, z - f * 0.726);
      paper.scale.setScalar(clamp(1.89 * fold));
    }
    halo.material.opacity = 0.391 + 0.046 * Math.sin(3.36 * g.clock) + 0.1 * Math.max(0, g.echoes.flash);
  };
}

export function doorways() {
  const paper = new T.MeshBasicMaterial({ map: familyPage(), color: 0xfff3dc, side: T.DoubleSide });
  const contract = new T.MeshBasicMaterial({
    map: paint(624, 416, (c, w, h) => {
      c.fillStyle = "#e1d8c1";
      c.fillRect(0, 0, w, h);
      c.strokeStyle = "#785642";
      c.lineWidth = 2;
      c.strokeRect(24, 24, w - 48, h - 48);
      c.fillStyle = "#563929";
      c.font = "bold 42px SimSun";
      c.textAlign = "center";
      c.fillText("云岸里  ·  儿童房", 312, 97);
      c.font = "bold 33px SimSun";
      c.fillText("业主　周宁　　　　18 层 04 户", 312, 177);
      c.fillText("拟入住人　周宁的孩子", 238, 298);
      c.fillRect(78, 220, 468, 2);
      c.fillStyle = "#ac332c";
      c.font = "bold 34px KaiTi";
      c.rotate(-0.19);
      c.strokeStyle = "#ac332c";
      c.lineWidth = 7;
      c.strokeRect(349, 341, 155, 67);
      c.fillText("已预留", 425, 389);
    }),
    color: 0xffe7c6,
  });
  const boards = drawings.map((d, i) => foyer(i, contract, paper));
  return (g: Play) => boards.forEach((draw) => draw(g));
}
