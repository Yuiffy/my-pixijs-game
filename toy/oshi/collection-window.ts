import * as T from 'three';
import type { mall } from './mall';
import { basic, paint, std } from './materials';
import { compact } from './mobile-profile';
import { machinery } from './frontage-plan';

const pi = Math.PI;
// Spur wheels with a common pitch. Mesh only the rims, hubs and spokes.
// The outer wheels run backwards, with the phase at the pitch point
// shifted half a tooth relative to the driving wheel.
function wheel(teeth: number, pitch: number) {
  const rim = new T.Shape();
  const step = (2 * pi) / teeth;
  const tooth = pitch / teeth;
  for (let k = 0; k < teeth; k++) {
    for (const [offset, delta] of [[-0.332, -1.176], [-0.146, 1], [0.146, 1], [0.332, -1.176]]) {
      const angle = (k + offset) * step;
      const r = pitch + tooth * delta;
      if (!k && offset < -0.3) rim.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
      else rim.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
    }
  }
  rim.closePath();
  const arms = teeth >= 16 ? 6 : 4;
  for (let k = 0; k < arms; k++) {
    const cut = new T.Path();
    const a = (2 * pi * k) / arms;
    const b = a + (2 * pi) / arms;
    const outside = pitch - 2.94 * tooth;
    const inside = pitch * 0.281;
    cut.absarc(0, 0, outside, a + 0.103, b - 0.103, false);
    cut.absarc(0, 0, inside, b - 0.263, a + 0.263, true);
    cut.closePath();
    rim.holes.push(cut);
  }
  const axle = new T.Path();
  axle.absarc(0, 0, pitch * 0.123, 0, 2 * pi, true);
  rim.holes.push(axle);
  return new T.ExtrudeGeometry(rim, { depth: 0.146, bevelEnabled: false, curveSegments: compact ? 3 : 6 });
}

// A compressed interpretation of the red collection house by Qingyun
// market. The bay faces the gap between the mobile stalls, keeping both
// the stairs and the west approach clear. The window is a closed display.
export function collectionWindow(scene: T.Scene, ...[cube, quad, pool, put]: Parameters<typeof mall>) {
  const { x, z } = machinery;
  const claret = std('#992a20');
  const vermilion = std('#bd4027');
  const frame = std('#382827');
  const chalk = std('#efd69f');
  const bronze = std('#a16a34');
  const metal = std('#243037');
  const gold = std('#edac54');
  const bulb = basic('#ffd49a');
  const teal = std('#366365');
  const screen = basic('#94e1db');
  const box = (m: T.Material, u: number, y: number, v: number, w: number, h: number, d: number) => cube(m, x - u, y, z - v, w, h, d);
  const disc = (m: T.Material, u: number, y: number, v: number, r: number, d: number) => put(new T.CylinderGeometry(r, r, d, 16).rotateX(pi / 2).translate(x - u, y, z - v), m);
  const ring = (m: T.Material, u: number, y: number, v: number, r: number, thick: number) => put(new T.TorusGeometry(r, thick, 5, 22).translate(x - u, y, z - v), m);
  const face = basic(
    '#fff0d3',
    paint(864, 176, (c, w, h) => {
      c.fillStyle = '#862115';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#efbc75';
      c.strokeRect(6, 6, w - 12, h - 12);
      c.lineWidth = 4;
      c.strokeRect(13, 13, w - 26, h - 26);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#ffe1a4';
      c.font = 'bold 95px KaiTi, STKaiti, serif';
      c.fillText('柳 州 之 恋', w / 2, 64);
      c.font = 'bold 31px "Microsoft YaHei", sans-serif';
      c.fillText('老 物 件 工 业 收 藏 馆', w / 2, 136);
      for (const e of [-1, 1]) {
        for (const side of [-1, 1]) c.fillRect(w / 2 + e * 331 - 37, 69 + side * 17, 74, 4);
        c.font = 'bold 38px serif';
        c.fillText('★', w / 2 + e * 331, 70);
      }
    }),
  );
  // Relief panels rise just beyond the horizontal ledges on the existing
  // building. Stay below 30 cm at shoulder height.
  box(claret, 0, 1.637, 0.092, 5.633, 3.324, 0.167);
  box(claret, 0, 6.944, 0.376, 5.631, 7.222, 0.196);
  for (const s of [-1, 1]) {
    box(vermilion, s * 2.673, 1.637, 0.173, 0.303, 3.274, 0.182);
    box(vermilion, s * 2.677, 6.938, 0.503, 0.274, 7.262, 0.343);
    box(bronze, s * 2.664, 7.041, 0.671, 0.057, 7.044, 0.041);
  }
  box(frame, 0, 10.539, 0.436, 5.731, 0.217, 0.89);
  box(gold, 0, 10.426, 0.646, 5.608, 0.086, 0.353);
  box(frame, 0, 3.048, 0.464, 5.728, 0.192, 0.945);
  for (const s of [-1, 1]) box(bronze, s * 2.66, 3.046, 0.283, 0.271, 0.217, 0.562);
  box(bronze, 0, 3.746, 0.438, 5.632, 1.212, 0.347);
  quad(face, x, 3.747, z - 0.625, 5.511, 1.131, pi);
  box(bulb, 0, 2.943, 0.836, 5.266, 0.069, 0.126);
  box(frame, 0, 4.442, 0.485, 5.698, 0.154, 0.744);
  box(gold, 0, 4.408, 0.861, 5.611, 0.056, 0.041);
  for (let j = 0; j < 4; j++) {
    const y = 7.343 + j * 0.656;
    for (let k = 0; k < 6; k++) {
      const u = (k - 2.5) * 0.778;
      box(frame, u, y, 0.489, 0.796, 0.657, 0.073);
      box((j + k) % 4 ? teal : chalk, u, y, 0.553, 0.697, 0.578, 0.08);
      if (!compact) {
        box(frame, u, y, 0.603, 0.025, 0.59, 0.031);
        box(frame, u, y + 0.053, 0.603, 0.72, 0.031, 0.031);
      }
    }
  }
  box(frame, 0, 6.852, 0.541, 5.129, 0.156, 0.342);
  // Green-painted display doors, display sill, and two shallow still lifes.
  box(frame, 0, 1.665, 0.186, 4.873, 2.456, 0.04);
  for (const s of [-1, 1]) {
    box(teal, s * 2.169, 1.602, 0.212, 0.458, 2.328, 0.067);
    for (let j = 0; j < 10; j++) box(metal, s * 2.169, 0.551 + j * 0.228, 0.244, 0.371, 0.055, 0.019);
    box(bronze, s * 1.886, 1.647, 0.234, 0.106, 2.458, 0.074);
  }
  box(chalk, 0, 0.514, 0.234, 3.861, 0.131, 0.121);
  box(bronze, 0, 2.584, 0.23, 3.783, 0.097, 0.065);
  for (const s of [-1, 1]) {
    for (let k = 0; k < 4; k++) box(k % 2 ? claret : gold, s * (2.161 + (k - 1.5) * 0.103), 2.58, 0.271, 0.097, 0.336, 0.057);
  }
  // Cream portable television with legs, knobs, grille and twin aerial.
  box(bronze, -0.949, 0.793, 0.216, 1.502, 0.431, 0.071);
  box(chalk, -0.949, 1.538, 0.233, 1.328, 0.941, 0.072);
  box(metal, -1.056, 1.539, 0.269, 0.948, 0.789, 0.031);
  box(screen, -1.056, 1.535, 0.285, 0.848, 0.679, 0.017);
  for (const side of [-1, 1]) {
    disc(metal, -0.444, 1.761 + side * 0.114, 0.277, 0.084, 0.052);
    box(metal, -0.933 + side * 0.492, 1.046, 0.247, 0.077, 0.083, 0.063);
    put(new T.BoxGeometry(0.034, 0.642, 0.039).rotateZ(0.82 * side).translate(x + 0.909 + side * 0.239, 2.187, z - 0.234), chalk);
  }
  for (let j = 0; j < 5; j++) box(frame, -0.451, 1.193 + 0.063 * j, 0.277, 0.179, 0.018, 0.017);
  // Reels and a speaker grille inside a walnut recorder cabinet.
  box(bronze, 0.848, 1.482, 0.22, 1.478, 1.782, 0.056);
  box(metal, 0.848, 1.742, 0.248, 1.322, 1.067, 0.021);
  for (const e of [-1, 1]) {
    const u = 0.848 + e * 0.322;
    disc(chalk, u, 1.852, 0.265, 0.283, 0.034);
    disc(metal, u, 1.852, 0.282, 0.126, 0.024);
    for (let k = 0; k < 3; k++) {
      const a = (2 * pi * k) / 3;
      disc(frame, u + 0.194 * Math.cos(a), 1.852 + 0.194 * Math.sin(a), 0.284, 0.061, 0.018);
    }
  }
  for (let j = 0; j < 6; j++) box(frame, 0.848, 0.724 + j * 0.076, 0.254, 1.311, 0.041, 0.017);
  for (let j = 0; j < 7; j++) box(j === 1 ? vermilion : chalk, 0.454 + 0.132 * j, 1.392, 0.27, 0.108, 0.135, 0.052);
  pool(x, 0.019, z - 1.64, 7.72, 4.115, '#ee7831');
  const machine = new T.Group();
  // TerrainFrame projects moving roots once. Use local height here or the
  // sloped market road would lower the moving teeth a second time.
  machine.position.set(x, 0, z - 0.817);
  machine.name = 'Qingyun clockwork';
  const drive = 22;
  const pitch = 0.0535;
  const middle = 6.084;
  const gears = [[drive, 0], [14, 2.57], [12, -0.327]].map(([teeth, angle], i) => {
    const r = pitch * teeth;
    const separation = i ? (drive + teeth) * pitch : 0;
    const u = separation * Math.cos(angle);
    const y = middle + separation * Math.sin(angle);
    const mesh = new T.Mesh(wheel(teeth, r), i ? bronze : gold);
    mesh.position.set(u, y, 0);
    machine.add(mesh);
    disc(metal, -u, y, 0.74, r * 0.112, 0.536);
    disc(gold, -u, y, 0.923, r * 0.088, 0.036);
    ring(chalk, -u, y, 0.623, r * 0.817, 0.03);
    return { mesh, ratio: i ? -drive / teeth : 1, phase: i ? angle + (drive * angle + pi) / teeth : 0 };
  });
  scene.add(machine);
  return (eye: T.Vector3, time: number) => {
    machine.visible = eye.z < z && (eye.x - x) ** 2 + (eye.z - z) ** 2 < (compact ? 37 : 67) ** 2;
    if (!machine.visible) return;
    for (const { mesh, phase, ratio } of gears) mesh.rotation.z = time * 0.272 * ratio + phase;
  };
}
