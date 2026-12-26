import * as T from "three";
import { bright, half, paint, piece, pi, plane, scene } from "./art";
import { furnishing } from "./reunionFurniture";
import { exits, panels } from "./plan";
import type { Play } from "./play";
import { ramp } from "./walker";
import { prop } from "./dawnHands";

// Same three places, at two times of day. The water glass in the doors keeps
// the waiting figures indoors and lets a little daylight fall onto the floor.
const trim = [0x764634, 0x356059, 0x923729];
const grain = [0x4f3027, 0x1c3536, 0x49251c];
const brass = 0xdca866;
const ink = [0xffb97a, 0x98e0d2, 0xffd478];

function arch(root: T.Group, i: number) {
  const k = furnishing(1.55);
  for (const sign of [-1, 1]) {
    const x = 1.321 * sign;
    k.cuboid(x, 1.317, -0.142, 0.158, 2.627, 0.177, grain[i]);
    k.cuboid(x, 1.318, -0.24, 0.114, 2.641, 0.036, trim[i]);
    k.cuboid(x, 0.146, -0.173, 0.179, 0.286, 0.188, 0x2d2521);
    k.cuboid(x + sign * 0.039, 1.375, -0.262, 0.019, 2.506, 0.01, brass);
    k.cuboid(x, 2.47, -0.136, 0.201, 0.193, 0.196, grain[i]);
    k.cuboid(x, 2.474, -0.24, 0.102, 0.109, 0.037, brass, 0, 0, 0, pi / 4);
    k.cuboid(x * 0.987, 1.234, 0.098, 0.15, 2.491, 0.082, trim[i]);
  }
  k.cuboid(0, 2.727, -0.066, 2.807, 0.506, 0.241, grain[i]);
  k.cuboid(0, 2.702, -0.213, 2.632, 0.389, 0.061, trim[i]);
  k.cuboid(0, 2.904, -0.187, 2.936, 0.067, 0.237, 0x2e201d);
  k.cuboid(0, 2.467, -0.196, 2.797, 0.043, 0.116, brass);
  root.add(prop(k));
  const enamel = new T.MeshBasicMaterial({
    map: paint(816, 140, (c, w, h) => {
      c.fillStyle = ["#362527", "#193836", "#512321"][i];
      c.fillRect(0, 0, w, h);
      c.fillStyle = ["#ffe6b6", "#d2eddb", "#ffdda0"][i];
      c.font = "bold 78px KaiTi,SimSun";
      c.textAlign = "center";
      c.fillText(exits[i].place, 258, 97);
      c.font = "bold 61px SimSun";
      c.fillText(exits[i].unit, 601, 95);
      c.fillRect(434, 26, 3, 86);
      c.strokeStyle = "#b79261";
      c.lineWidth = 4;
      c.strokeRect(7, 7, w - 14, h - 14);
      for (const x of [41, w - 41]) {
        c.beginPath();
        c.arc(x, 69, 7, 0, pi * 2);
        c.fill();
      }
    }),
  });
  plane(enamel, 0, 2.697, -0.248, 2.146, 0.353, pi, 0, 0, root);
  const spill = new T.MeshBasicMaterial({
    map: paint(388, 256, (c, w, h) => {
      const gradient = c.createLinearGradient(0, 0, 0, h);
      gradient.addColorStop(0, "#fff8e3");
      gradient.addColorStop(0.15, "#ffe6bbd6");
      gradient.addColorStop(1, "#ffd09700");
      c.fillStyle = gradient;
      c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = "destination-out";
      c.filter = "blur(6px)";
      for (let j = 0; j <= 4; j++) c.fillRect(j * 97 - 11, 0, 22, h);
      c.fillRect(0, 131, w, 21);
    }),
    color: ink[i],
    depthWrite: false,
    transparent: true,
    blending: T.AdditiveBlending,
  });
  plane(spill, 0, 0.015, -1.007, 2.722, 2, pi, 0, -half, root);
  return spill;
}
function leaf(side: number, i: number) {
  const k = furnishing(1.36);
  const w = 1.288;
  k.cuboid(0, 0.461, 0, w, 0.869, 0.097, grain[i]);
  k.cuboid(0, 0.467, -0.06, 1.057, 0.657, 0.037, trim[i], 0.017);
  k.cuboid(0, 0.457, -0.083, 0.917, 0.519, 0.018, grain[i]);
  if (i === 1) for (let j = 0; j < 6; j++) {
      k.cuboid(0, 0.286 + j * 0.065, -0.102, 0.87, 0.032, 0.025, 0x446962, 0, 0, 0.55);
    }
  if (i === 2) {
    k.cuboid(0, 0.458, -0.114, 0.337, 0.337, 0.024, 0x9c2417, 0, 0, 0, pi / 4);
    k.cuboid(0, 0.458, -0.135, 0.288, 0.288, 0.025, brass, 0, 0, 0, pi / 4);
    k.cuboid(0, 0.458, -0.15, 0.257, 0.257, 0.012, 0x931f13, 0, 0, 0, pi / 4);
  }
  for (const b of [-1, 1]) {
    k.cuboid(0.589 * b, 1.241, -0.043, 0.111, 2.411, 0.097, trim[i]);
    k.cuboid(0.538 * b, 1.618, -0.068, 0.021, 1.494, 0.078, brass);
    k.cuboid(0.434 * b, 1.629, -0.068, 0.027, 1.401, 0.038, grain[i]);
  }
  for (const y of [0.917, 2.368]) {
    k.cuboid(0, y, -0.056, w, 0.14, 0.109, trim[i]);
    k.cuboid(0, y - 0.032, -0.099, w - 0.089, 0.029, 0.033, brass);
  }
  for (const y of [1.069, 2.213]) {
    k.cuboid(0, y, -0.075, 1.046, 0.045, 0.056, grain[i]);
    if (i !== 1) for (const b of [-1, 1]) {
        k.cuboid(0.449 * b, y, -0.114, 0.118, 0.118, 0.032, brass, 0, 0, 0, pi / 4);
        k.cuboid(0.449 * b, y, -0.136, 0.072, 0.073, 0.021, trim[i], 0, 0, 0, pi / 4);
      }
  }
  if (i === 1) {
    for (let j = -2; j <= 2; j++) k.cuboid(0.149 * j, 1.637, -0.058, 0.018, 1.143, 0.023, 0x3f554f);
  }
  const x = -0.557 * side;
  k.cuboid(x, 1.046, -0.126, 0.092, 0.44, 0.027, 0x34251f);
  for (const y of [0.91, 1.193]) k.shape(x, y, -0.164, 0.065, 0.061, 0.098, brass);
  k.disk(x, 1.047, -0.199, 0.019, 0.286, i === 1 ? 0xa1b1a9 : brass);
  return prop(k);
}

// At the same sound cue, one parent waves while the other brings
// something to the door. The silhouettes carry the cue with audio off.
function atTheDoor(i: number) {
  const k = furnishing(1);
  const dark = 0x211916;
  if (i === 0) {
    k.circlet(0, -0.051, 0, 0.057, 0.012, dark, 0);
    for (const sign of [-1, 1]) {
      const x = sign * 0.052;
      k.circlet(x * 0.67, -0.117, 0, 0.029, 0.013, dark, 0);
      k.cuboid(x, -0.207, 0, 0.028, 0.151, 0.018, dark, 0, 0, 0, sign * 0.186);
      k.cuboid(x * 1.46, -0.267, 0, 0.057, 0.032, 0.023, dark);
      k.cuboid(x * 1.43, -0.225, 0, 0.051, 0.018, 0.023, dark);
    }
  } else if (i === 1) {
    k.filament([[-0.051, -0.041, 0], [-0.03, 0.004, 0], [0.036, 0, 0], [0.05, -0.049, 0], [0, -0.117, 0]], 0.011, dark);
    for (const sign of [-1, 1]) {
      k.filament([[0, -0.117, 0], [sign * 0.17, -0.205, 0], [sign * 0.191, -0.246, 0], [0, -0.253, 0]], 0.012, dark);
    }
  } else {
    k.vessel(0, 0, 0, [[0, 0], [0.067, 0], [0.069, 0.026], [0.119, 0.061], [0.163, 0.146], [0, 0.146]], dark, 24);
    k.shape(-0.019, 0.14, 0, 0.208, 0.064, 0.138, dark);
    for (const u of [0.034, 0.073]) k.cuboid(u, 0.217, 0, 0.017, 0.304, 0.018, dark, 0, 0, 0, -0.42);
  }
  return prop(k);
}

function carryToPane(body: T.Group, i: number) {
  const upper = i === 2 ? 1.269 : 1.817;
  const grip = new T.Group();
  const thing = atTheDoor(i);
  const shade = bright(0x211b19);
  const sleeve = furnishing(1);
  sleeve.filament([[0.135, 1.5, 0], [0.225, 1.36, 0], [0.294, 1.385, -0.02]], 0.076, 0x211916);
  body.add(prop(sleeve), grip);
  grip.position.set(0.266, 1.385, -0.045);
  const hand = new T.Group();
  const h = upper - grip.position.y;
  const arm = piece(grip, shade, 0.023, h * 0.5, 0, 0.088, Math.abs(h) + 0.043, 0.09, 1);
  arm.rotation.z = -Math.atan(0.052 / h);
  hand.position.set(0.052, h, -0.043);
  piece(hand, shade, -0.007, -0.008, 0.018, 0.132, 0.077, 0.092, 1);
  grip.add(hand);
  hand.add(thing);
  return (f: number, time: number) => {
    const draw = ramp((f - 0.112) / 0.563);
    grip.rotation.z = (1 - draw) * (i === 2 ? -1.1 : 0.93);
    hand.rotation.z = -grip.rotation.z;
    thing.rotation.z = i === 2 ? 0 : (0.15 + 0.24 * (1 - draw)) * Math.sin(time * 6.73);
  };
}

function behindPane(side: number, i: number) {
  const body = new T.Group();
  const silhouette = bright(0x211b19);
  piece(body, silhouette, 0, 1.24, 0, 0.482, 0.776, 0.243, 1);
  piece(body, silhouette, 0, 1.505, 0, 0.503, 0.162, 0.208, 1);
  piece(body, silhouette, 0, 1.64, 0, 0.116, 0.191, 0.121, 2);
  piece(body, silhouette, 0, 1.763, 0, 0.217, 0.298, 0.236, 1);
  piece(body, silhouette, 0, 1.841, 0, 0.229, 0.166, 0.231, 1);
  if (side > 0) piece(body, silhouette, 0.103, 1.813, 0.055, 0.139, 0.131, 0.126, 1);
  const carry = side < 0 ? carryToPane(body, i) : null;
  const wave = new T.Group();
  if (!carry) body.add(wave);
  wave.position.set(-side * 0.169, 1.526, 0);
  piece(wave, silhouette, 0, 0.143, -0.041, 0.101, 0.341, 0.099, 1);
  piece(wave, silhouette, 0, 0.318, -0.047, 0.083, 0.129, 0.046, 1);
  for (let j = -2; j <= 1; j++) piece(wave, silhouette, j * 0.022 + 0.012, 0.373, -0.043, 0.021, 0.112 - j * j * 0.008, 0.019, 1);
  piece(wave, silhouette, 0.042, 0.313, -0.046, 0.029, 0.076, 0.03, 1).rotation.z = -0.64;
  return (parent: T.Group, f: number, time: number) => {
    if (!body.parent) parent.add(body);
    body.visible = f > 0;
    const step = ramp(f * 2.73);
    body.position.set(side * (0.17 - 0.157 * step), -0.057 + 0.032 * Math.sin(time * 2.464 + i), 0.246);
    body.scale.setScalar((side > 0 ? 0.93 : 1) * (0.672 + step * 0.326));
    if (carry) carry(f, time);
    else wave.rotation.z = side * (2.613 - 2.18 * ramp((f - 0.218) / 0.439) + 0.067 * Math.cos(time * 5.24));
  };
}
export function frontDoor(i: number) {
  const door = exits[i];
  const frame = new T.Group();
  const root = new T.Group();
  root.position.set(door.x, -7.2, door.z);
  scene.add(root);
  root.add(frame);
  const spill = arch(frame, i);
  const tint = ["#dcb684", "#79bbb2", "#e59148"][i];
  const paper = paint(300, 384, (c, w, h) => {
    c.fillStyle = tint;
    c.fillRect(0, 0, w, h);
    const gold = c.createLinearGradient(0, 0, 0, h);
    gold.addColorStop(0, "#120e1694");
    gold.addColorStop(0.48, "#f9d7a929");
    gold.addColorStop(0.84, "#91624442");
    gold.addColorStop(1, "#150c0e9e");
    c.fillStyle = gold;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#eae1bb39";
    for (let x = 0; x < w; x += 9) c.fillRect(x, 0, 1.5, h);
    c.fillStyle = "#2b180e14";
    for (let x = 0; x < w; x += 9) c.fillRect(x - 1.6, 0, 1.3, h);
    c.fillStyle = "#d296625c";
    for (let j = 0; j < 2201; j++) c.fillRect((j * 438.336) % w, (j * 923.113) % h, 0.87, 0.97);
  });
  const glass = new T.MeshBasicMaterial({
    map: paper,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });
  const back = new T.MeshBasicMaterial({ map: paper });
  const leaves = [-1, 1].map((s) => {
    const panel = new T.Group();
    frame.add(panel);
    panel.add(leaf(s, i));
    plane(back, 0, 1.636, 0.516, 1.209, 1.497, pi, 0, 0, panel);
    plane(glass, 0, 1.636, 0.004, 1.096, 1.497, pi, 0, 0, panel);
    const figure = behindPane(s, i);
    return (spread: number, f: number, time: number) => {
      panel.visible = spread < 1;
      panel.position.set(s * (0.645 + spread * 1.348), 0, spread * 0.433);
      figure(panel, f, time);
    };
  });
  const slab = panels[i + 7];
  return (p: Play) => {
    root.visible = p.z > 133 && p.z < 169;
    if (!root.visible) return;
    const waiting = p.echoes.meal;
    const sliding = ramp(slab.slide / 0.902);
    const reply = waiting.looking === i ? waiting.listening / 1.424 : 0;
    const f = sliding > 0 ? 1 - ramp(sliding * 2) : reply;
    const rhythm = 0.027 * Math.cos(p.clock * 3.382 + i);
    back.color.setScalar(0.421 + 0.817 * ramp(f * 2.36) + rhythm);
    glass.color.setScalar(0.443 + 0.546 * ramp(f * 2.32));
    spill.opacity = 0.117 + 0.19 * f + 0.31 * sliding + rhythm;
    leaves.forEach((update) => update(sliding, f, p.clock));
  };
}
