import * as T from 'three';
import {
  at,
  bundle,
  books,
  porcelain,
  vines,
  pot,
  tile,
  oval,
  round,
  loop,
  rim,
  cherry,
  coal,
  bark,
  yolk,
} from './joinery';
import { basic, box, std, paint } from './materials';
import { aquarium, swim } from './home-aquarium';
import { type Use, pendulum, strokes } from './home-hobbies';
import { pictureFrame, framedPhoto } from './home-album';

import { trim } from './home-trim';

const jade = trim('#487b72', 1, true);
const cane = std('#bd824a');
const leaf = std('#4d9664');
const pebble = trim('#e3ceaf', 3, true);
const ink = std('#273d46');
const gold = new T.MeshStandardMaterial({ color: '#deae69', roughness: 0.294, metalness: 0.42 });
const shine = basic('#ffeda6');
const pi = Math.PI;
function moonlight(g: T.Group) {
  const seat = at(g, -0.089, 0, 0);
  for (const d of [-1, 1]) {
    for (const z of [-0.31, 0.331]) round(seat, rim, 0.363 * d, 0.142, z, 0.041, 0.284).rotation.z = -0.177 * d;
    tile(seat, pebble, d * 0.426, 0.536, 0, 0.153, 0.374, 0.938, 0.073);
    tile(seat, jade, d * 0.423, 0.699, 0.087, 0.166, 0.056, 0.797, 0.025);
  }
  tile(seat, bark, 0, 0.284, 0, 0.936, 0.118, 0.973);
  tile(seat, porcelain, 0, 0.426, 0.038, 0.847, 0.201, 0.871, 0.091);
  tile(seat, pebble, 0, 0.89, -0.359, 0.951, 1.022, 0.214, 0.098).rotation.x = -0.162;
  tile(seat, jade, 0, 0.704, -0.197, 0.664, 0.286, 0.18, 0.079).rotation.x = -0.217;
  for (const z of [-0.25, 0, 0.25]) oval(seat, cane, z, 1.127, -0.285, 0.023, 0.023, 0.026);
  const table = at(g, 0.507, 0, -0.061);
  round(table, rim, 0, 0.398, 0, 0.032, 0.745);
  round(table, rim, 0, 0.056, 0, 0.129, 0.072);
  round(table, cane, 0, 0.776, 0, 0.155, 0.046);
  round(table, gold, 0, 1.12, -0.046, 0.017, 0.721);
  round(table, shine, 0, 1.45, -0.046, 0.116, 0.212, true);
  round(table, cane, 0, 1.319, -0.046, 0.056, 0.059);
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6;
    round(table, pebble, 0.097 * Math.cos(a), 1.45, -0.046 + 0.097 * Math.sin(a), 0.006, 0.212);
  }
  round(table, gold, 0, 1.571, -0.046, 0.023, 0.054);
  bundle(g);
}
function plants(g: T.Group) {
  const rack = at(g, 0, 0, 0);
  for (const x of [-0.619, 0.619]) for (const z of [-0.266, 0.266]) {
      box(rack, bark, x, 0.413, z, 0.063, 0.826, 0.061);
      box(rack, gold, x, 0.064, z, 0.074, 0.116, 0.068);
    }
  for (let i = 0; i < 8; i++) box(rack, cane, (i - 3.5) * 0.171, 0.262, 0, 0.158, 0.042, 0.627);
  tile(rack, jade, 0, 0.779, 0, 1.378, 0.091, 0.698, 0.035);
  for (const j of [-1, 0, 1]) {
    pot(rack, 0.394 * j, 0.814, -0.046, 0.982);
    round(rack, rim, 0.364 * j, 0.369, 0.08, 0.118, 0.16, true);
    if (!j) vines(rack, -0.038, 0.44, 0.28, 0.404);
  }
  bundle(rack);
  const blooms = at(g, 0, 0, 0);
  blooms.name = 'blossom';
  for (let i = 0; i < 19; i++) {
    const offset = i * 2.39;
    const spray = at(
      blooms,
      0.173 * Math.cos(offset) + ((i % 3) - 1) * 0.386,
      1.134 + 0.12 * Math.sin(offset),
      0.013 + 0.132 * Math.sin(offset * 0.743),
      offset,
    );
    spray.rotation.x = -0.245;
    round(spray, leaf, 0, -0.111, 0, 0.005, 0.206);
    for (let j = 0; j < 6; j++) {
      const bud = at(spray, 0, 0, 0, (j * pi) / 3);
      oval(bud, porcelain, 0, 0.017, 0.026, 0.019, 0.013, 0.034).rotation.x = -0.446;
    }
    oval(spray, yolk, 0, 0.031, 0, 0.014);
  }
  bundle(blooms);
}
function gardenSwing(g: T.Group) {
  const frame = at(g, 0, 0, 0);
  for (const d of [-1, 1]) {
    for (const side of [-1, 1]) {
      const beam = box(frame, bark, d * 0.741, 1.096, 0.339 * side, 0.073, 2.238, 0.071);
      beam.rotation.x = -side * 0.312;
    }
    tile(frame, rim, d * 0.742, 0.118, 0, 0.138, 0.151, 1.519, 0.055);
    box(frame, gold, d * 0.742, 0.436, 0, 0.094, 0.052, 1.126);
  }
  tile(frame, bark, 0, 2.135, 0, 1.671, 0.12, 0.162, 0.035);
  for (let i = 0; i < 9; i++) box(frame, rim, (i - 4) * 0.18, 2.217, 0.028, 0.105, 0.059, 0.644);
  for (const s of [-1, 1]) {
    loop(frame, gold, s * 0.486, 2.092, 0, 0.059);
    vines(frame, s * 0.709, 2.218, 0.13, 0.446);
  }
  bundle(frame);
  const ropes = at(g, 0, 2.092, 0);
  ropes.name = 'ropes';
  const chair = at(ropes, 0, -1.545, 0);
  for (const d of [-1, 1]) {
    for (const side of [-1, 1]) {
      const post = round(chair, cane, 0.483 * d, 0.725, side * 0.164, 0.017, 1.568);
      post.rotation.x = -side * 0.216;
    }
    tile(chair, rim, 0.469 * d, 0.148, -0.009, 0.107, 0.077, 0.594);
  }
  tile(chair, cane, 0, -0.098, 0, 1.121, 0.116, 0.769, 0.042);
  tile(chair, jade, 0, -0.014, 0.01, 0.976, 0.143, 0.692, 0.071);
  for (let i = 0; i < 19; i++) {
    const x = 0.051 * (i - 9);
    round(chair, cane, x, 0.178, -0.314, 0.022, 0.508).rotation.x = -0.163;
  }
  for (const y of [0.039, 0.373]) tile(chair, bark, 0, y, -0.318 - y * 0.14, 1.04, 0.045, 0.061, 0.021);
  tile(chair, pebble, 0, 0.168, -0.222, 0.736, 0.417, 0.144, 0.063).rotation.x = -0.181;
  bundle(ropes);
}
function teaHouse(g: T.Group) {
  const m = at(g, 0, 0, -0.394);
  const top = 0.738;
  tile(m, bark, 0, top, 0, 1.832, 0.118, 0.889, 0.036);
  for (const side of [-1, 1]) {
    for (const d of [-1, 1]) box(m, bark, side * 0.767, 0.356, 0.307 * d, 0.086, 0.691, 0.076);
    tile(m, rim, side * 0.462, top + 0.064, 0.053, 0.714, 0.015, 0.464, 0.006);
    round(m, pebble, side * 0.48, top + 0.093, -0.084, 0.123, 0.047, true);
    for (let i = 0; i < 4; i++) oval(
        m,
        i % 2 ? yolk : porcelain,
        side * 0.48 + Math.cos((i * pi) / 2) * 0.065,
        top + 0.128,
        -0.084 + Math.sin((i * pi) / 2) * 0.058,
        0.046,
        0.029,
        0.043,
      );
    round(m, coal, side * 0.459, top + 0.081, 0.257, 0.096, 0.016);
    const chair = at(g, 0.463 * side, 0, 0.486);
    for (const d of [-1, 1]) for (const dir of [-1, 1]) box(chair, rim, d * 0.241, 0.222, dir * 0.244, 0.059, 0.409, 0.059);
    tile(chair, bark, 0, 0.396, 0, 0.681, 0.078, 0.678);
    tile(chair, jade, 0, 0.473, 0, 0.641, 0.09, 0.629);
    for (let j = -2; j <= 2; j++) box(chair, rim, 0.129 * j, 0.688, 0.327, 0.033, 0.548, 0.042);
    tile(chair, bark, 0, 0.942, 0.328, 0.703, 0.157, 0.061);
    tile(chair, cane, 0, 0.924, 0.286, 0.639, 0.037, 0.019);
  }
  oval(m, ink, 0, top + 0.16, 0, 0.148, 0.103, 0.147);
  round(m, gold, 0, top + 0.243, 0, 0.091, 0.024);
  oval(m, ink, 0, top + 0.279, 0, 0.029);
  loop(m, ink, 0.142, top + 0.168, 0, 0.071, 0.059);
  round(m, ink, -0.139, top + 0.203, 0, 0.026, 0.147, true).rotation.z = 0.826;
  pot(m, 0.696, top + 0.061, -0.26, 0.617, true);
  bundle(g);
}
// Small original gouaches, revealed in strips behind the moving brush.
let studies: T.MeshBasicMaterial[] | undefined;
function sketch(index: number) {
  return basic(
    '#ffffff',
    paint(384, 336, (c, w, h) => {
      const colors = [
        ['#facd89', '#f9efe1', '#ca6c4f', '#788f81', '#305f60', '#bd744e'],
        ['#344079', '#f6adb1', '#fff5cb', '#9779a0', '#524573', '#142445'],
        ['#9ccbc3', '#fff3cb', '#f7a663', '#6da296', '#437a72', '#2e574e'],
      ][index];
      const [, glow, sun, , , boats] = colors;
      const sky = c.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, colors[0]);
      sky.addColorStop(0.594, colors[1]);
      sky.addColorStop(1, colors[3]);
      c.fillStyle = sky;
      c.fillRect(0, 0, w, h);
      c.fillStyle = sun;
      c.beginPath();
      c.arc(121 + 64 * index, 109, 46, 0, Math.PI * 2);
      c.fill();
      for (let k = 0; k < 2; k++) {
        c.fillStyle = colors[3 + k];
        c.beginPath();
        c.moveTo(0, 192 + k * 22);
        for (let i = 0; i <= w; i += 3) {
          const v =
            Math.sin(0.022 * i + index + 3 * k) +
            0.29 * Math.cos(0.056 * i - 2 * index) +
            0.12 * Math.sin(0.092 * i + 2 * k);
          c.lineTo(i, 146 + 32 * k - 34 * v);
        }
        c.lineTo(w, 194 + k * 22);
        c.closePath();
        c.fill();
      }
      c.strokeStyle = boats;
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(0, 204);
      c.lineTo(w, 204);
      for (let x = 0; x < 384; x += 128) {
        c.moveTo(x, 213);
        c.quadraticCurveTo(x + 64, 109, x + 128, 213);
      }
      c.stroke();
      for (let i = 0; i < 189; i++) {
        c.globalAlpha = 0.138 + (0.33 * (i % 7)) / 7;
        c.fillStyle = colors[(i * 5) % 6];
        c.fillRect(181 + 205 * Math.sin(i * 2.316), 223 + 106 * ((i * 0.618) % 1), 12 + 23 * ((i * 0.126) % 1), 2.731);
      }
      c.globalAlpha = 1;
      c.fillStyle = boats;
      c.beginPath();
      c.moveTo(245, 264);
      c.lineTo(318, 264);
      c.lineTo(308, 274);
      c.lineTo(253, 274);
      c.fill();
      c.fillRect(256, 251, 39, 15);
      for (let k = 0; k < 4; k++) {
        c.fillStyle = glow;
        c.fillRect(258 + 9 * k, 253, 6, 6);
      }
      c.strokeStyle = '#fff5df';
      c.lineWidth = 21;
      c.strokeRect(0, 0, w, h);
    }),
  );
}
function easel(g: T.Group) {
  const brace = at(g, 0, 0, 0);
  for (const side of [-1, 1]) {
    box(brace, cane, side * 0.292, 0.885, 0.016, 0.059, 1.766, 0.062).rotation.z = side * 0.113;
    box(brace, bark, side * 0.191, 0.43, -0.174, 0.034, 0.951, 0.043).rotation.x = 0.43;
  }
  tile(brace, rim, 0, 1.741, 0, 0.248, 0.099, 0.164);
  tile(brace, cane, 0, 0.803, 0.096, 1.046, 0.076, 0.327);
  tile(brace, porcelain, 0, 1.243, 0.043, 0.945, 0.818, 0.059);
  for (let i = -3; i <= 3; i++) round(brace, [yolk, leaf, pebble, ink, cherry, jade, rim][i + 3], i * 0.093, 0.85, 0.178, 0.032, 0.022);
  bundle(brace);
  studies ??= [0, 1, 2].map(sketch);
  const layer = box(g, studies[0], 0, 1.251, 0.076, 0.92, 0.797, 0.006);
  layer.name = 'gouache';
  const paper = box(g, porcelain, 0, 1.25, 0.086, 0.931, 0.814, 0.01);
  paper.name = 'paper';
  paper.visible = false;
}
function consoleTable(g: T.Group) {
  const cabinet = at(g, 0, 0, 0);
  for (const x of [-0.54, 0.54]) for (const z of [-0.199, 0.199]) round(cabinet, gold, x, 0.244, z, 0.024, 0.482);
  tile(cabinet, bark, 0, 0.474, 0, 1.278, 0.218, 0.513);
  tile(cabinet, jade, 0, 0.473, 0.265, 1.197, 0.156, 0.029, 0.013);
  tile(cabinet, bark, 0, 0.159, 0, 1.254, 0.061, 0.491);
  tile(cabinet, trim('#273d46', 2), 0, 1.165, -0.065, 1.316, 0.833, 0.061, 0.026);
  for (const x of [-0.411, 0.411]) box(cabinet, rim, x, 0.69, -0.11, 0.05, 0.411, 0.046);
  books(cabinet, -0.137, 0.191, 0.06, 9, 1.26);
  vines(cabinet, 0.54, 0.648, 0.156, 0.43);
  pot(cabinet, 0.489, 0.59, 0.057, 0.615, true);
  for (const y of [0.788, 1.541]) box(cabinet, gold, 0, y, -0.03, 1.221, 0.012, 0.019);
  bundle(cabinet);
  pictureFrame(g);
}
export function buildInterest(g: T.Group, kind: number) {
  const builders = [moonlight, aquarium, plants, easel, gardenSwing, teaHouse, consoleTable];
  builders[kind - 9](g);
}
export function animateFurniture(g: T.Group, kind: number) {
  if (kind === 10) {
    const fish = g.getObjectByName('underwater')!;
    return (t: number, u?: Use) => swim(fish, t, u);
  }
  if (kind === 11) {
    const buds = g.getObjectByName('blossom')!;
    return (t: number, u?: Use) => {
      const k = u?.elapsed || 0;
      buds.rotation.z = 0.009 * Math.sin(t * 1.74);
      buds.position.y = Math.sin(t * 1.21) * 0.006 + 0.043 * T.MathUtils.smoothstep(k, 0, 4);
    };
  }
  if (kind === 12) {
    const canvas = g.getObjectByName('gouache') as T.Mesh;
    const paper = g.getObjectByName('paper')!;
    return (t: number, u?: Use) => {
      if (!u) {
        paper.visible = false;
        return;
      }
      const { view, fill } = strokes(u.spot, u.elapsed);
      canvas.material = u.drawing || studies![view];
      paper.visible = fill < 0.995;
      paper.scale.y = 0.814 * (1 - fill);
      paper.position.y = 1.25 - 0.407 * fill;
    };
  }
  if (kind === 13) {
    const ropes = g.getObjectByName('ropes')!;
    return (t: number, u?: Use) => {
      ropes.rotation.x = u ? pendulum(u.spot, u.elapsed) : 0.016 * Math.sin(t * 1.03);
    };
  }
  if (kind === 15) return framedPhoto(g);
  return undefined;
}
