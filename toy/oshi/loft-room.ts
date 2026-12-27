import { mediaConsole } from './screen-rig';
import { diningRoom } from './dining-room';
import { fittedPiece } from './home-sight';
import { loftDetail, cookingSteam } from './loft-details';
import type { HomeMaterials } from './home-materials';
import type { RecHall } from './rec-hall';
import * as T from 'three';
import { Reflector } from 'three/addons';
import { panel } from './joinery';
import { basic, blob, box, boxGeo, paint, sign, std } from './materials';
import { wings, equipment, rise, stairZ, footBath } from './loft';
import { displayCase } from './display-case';
import { finishes } from './loft-decor';
import { displaySurface } from './loft-display';
import type { Save } from './game';

const pi = Math.PI;
const milk = std('#fff1d5');
const brass = std('#d8924f');
const wood = std('#905539');
const oak = std('#ce9768');
const dark = std('#202d36');
const steel = std('#85939a');
const pearl = std('#e1ebe3');
const tile = std('#82acb0');
const fern = std('#226465');
const sea = std('#3c8987');
const rust = std('#b74831');
const blue = std('#275699');
const lemon = basic('#ffdf92');
const mint = basic('#8bfdde');
const light = basic('#fff2cc');
const hot = basic('#ff5e3e');
const clothes = [rust, sea, brass, pearl, blue];
// Three's scene-wide matrix pass also descends into invisible groups.
// Only skip whole sections already hidden by the room or mirror checks.
// A parent may move while hidden, so refresh every child on the first
// visible frame. Explicit updateWorldMatrix calls still work for bounds.
class LoftSection extends T.Group {
  override updateMatrixWorld(force?: boolean) {
    if (this.visible) super.updateMatrixWorld(force);
    else this.matrixWorldNeedsUpdate = true;
  }
}
function node(parent: T.Object3D, x: number, y: number, z: number, g = new T.Group()) {
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
function rounded(g: T.Object3D, m: T.Material, x: number, y: number, z: number, w: number, h: number, d: number, r = 0.06) {
  const part = new T.Mesh(panel(w, h, d, r), m);
  part.position.set(x, y, z);
  g.add(part);
  return part;
}
const pipes = new Map<string, T.CylinderGeometry>();
function rod(g: T.Object3D, m: T.Material, x: number, y: number, z: number, r: number, h: number, ax = 'y', top = r) {
  const key = [top, r, h].join('/');
  if (!pipes.has(key)) pipes.set(key, new T.CylinderGeometry(top, r, h, 20));
  const part = new T.Mesh(pipes.get(key)!, m);
  part.position.set(x, y, z);
  g.add(part);
  if (ax === 'x') part.rotation.z = pi / 2;
  if (ax === 'z') part.rotation.x = pi / 2;
  return part;
}
function ball(g: T.Object3D, m: T.Material, x: number, y: number, z: number, r: number) {
  const part = new T.Mesh(new T.SphereGeometry(r, 16, 12), m);
  part.position.set(x, y, z);
  g.add(part);
  return part;
}
function board(
  g: T.Object3D,
  text: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  yaw = 0,
  bg = '#12333f',
  fg = '#ffe8ba',
) {
  const part = new T.Mesh(new T.PlaneGeometry(w, h), basic('white', sign(text, fg, bg, 512, Math.round((512 * h) / w))));
  part.position.set(x, y, z);
  part.rotation.y = yaw;
  g.add(part);
  return part;
}
const loftBays = [[21.7, 2.88], [29.832, 1.912]];
function floor(g: T.Object3D, m:HomeMaterials) {
  const { parquet, masonry } = finishes(g, wings, m);
  const trim = wings.map(() => m.trim);
  for (let i = 0; i < wings.length - 1; i++) {
    const w = wings[i + 1] - wings[i];
    const x = wings[i] + w / 2;
    const plate = node(g, x, 0, 0);
    box(plate, i === 2 ? tile : parquet, 0, -0.09, 0, w, 0.18, 14);
    box(plate, milk, 0, 3.92, 0, w, 0.17, 14);
    box(plate, masonry, 0, 1.95, 7, w, 3.9, 0.19);
    box(plate, trim[i], 0, 0.69, 6.88, w, 1.38, 0.12);
    box(plate, brass, 0, 1.42, 6.85, w, 0.05, 0.16);
    for (const z of [-3.8, 3.8]) {
      box(plate, dark, 0, 3.78, z, w - 0.71, 0.08, 0.38);
      box(plate, m.warm, 0, 3.73, z, w - 0.8, 0.06, 0.25);
    }
    for (const z of [-0.91, 0.91]) {
      box(plate, fern, 0, 0.01, z, w, 0.012, 0.085);
      box(plate, brass, 0, 0.01, z * 1.13, w, 0.012, 0.032);
    }
    box(plate, trim[i], 0, 3.62, -6.9, w, 0.57, 0.18);
    if (i === 1) {
      box(plate, dark, -1.32, 0.98, -6.89, 6.37, 0.083, 0.12);
      for (let k = 0; k < 21; k++) box(plate, dark, -4.45 + k * 0.31, 0.49, -6.89, 0.034, 0.98, 0.042);
      box(plate, milk, 3.22, 1.89, -6.91, 2.63, 3.81, 0.18);
      box(plate, fern, 1.85, 1.91, -5.65, 0.17, 3.79, 2.69);
      box(plate, fern, -1.32, 3.27, -4.4, 6.35, 0.94, 0.17);
      for (const j of [-1, 1]) {
        box(plate, fern, -1.3 + j * 2.24, 0.45, -4.4, 1.85, 0.9, 0.16);
        for (const k of [1.37, 2.99]) box(plate, dark, -1.3 + j * k, 1.64, -4.4, 0.074, 3.3, 0.17);
      }
    } else if (i === 0) {
      // Two real openings look past the cabinet at the same bank as downstairs.
      for (const [left, right] of [[20, 20.26], [23.14, 28.876], [30.788, 31]]) {
        box(plate, masonry, (left + right) * 0.5 - x, 1.872, -7, right - left, 3.744, 0.18);
      }
      box(plate, m.trim, 0, 0.455, -6.94, w, 0.91, 0.181);
      box(plate, m.oak, 0, 0.932, -6.91, w, 0.081, 0.224);
      for (const [ax, span] of loftBays) {
        for (const j of [-1, 1])box(plate, dark, ax - x + (j * span) / 2, 2.14, -6.942, 0.078, 2.45, 0.113);
        box(plate, dark, ax - x, 2.945, -6.947, span, 0.052, 0.094);
        box(plate, dark, ax - x, 2.14, -6.942, 0.055, 2.45, 0.109);
        box(plate, m.lamp, ax - x, 3.357, -6.827, span, 0.032, 0.046);
      }
    } else if (i === 2) {
      box(plate, masonry, 0, 1.87, -7, w, 3.74, 0.18);
      box(plate, trim[i], 0, 0.94, -6.85, w, 1.88, 0.12);
    } else {
      box(plate, trim[i], 0, 0.47, -6.91, w, 0.93, 0.15);
      for (let k = 0; k <= 6; k++) box(plate, dark, w * (k / 6 - 0.5), 2.08, -6.91, 0.072, 2.76, 0.11);
      box(plate, lemon, 0, 0.94, -6.91, w, 0.03, 0.15);
    }
  }
  wings.forEach((x, i) => {
    if (i === 0) {
      for (const sideDir of [-1, 1]) {
        const edge = stairZ + sideDir * 1.23;
        box(g, m.trim, x, 1.91, (edge + sideDir * 7) / 2, 0.2, 3.83, 7 - sideDir * edge);
        box(g, wood, x, 1.91, edge, 0.28, 3.83, 0.1);
      }
      board(g, '↙   1 F', x + 0.12, 2.18, stairZ - 1.98, 1.22, 0.37, pi / 2);
      return;
    }
    if (i === wings.length - 1) {
      box(g, m.trim, x, 1.91, 0, 0.2, 3.83, 14);
      return;
    }
    for (const j of [-1, 1]) {
      box(g, masonry, x, 1.91, j * 4.37, 0.19, 3.82, 5.25);
      box(g, trim[i], x, 0.54, j * 4.37, 0.21, 1.08, 5.25);
      box(g, wood, x, 1.48, j * 1.75, 0.3, 2.96, 0.14);
      box(g, lemon, x, 1.42, j * 1.67, 0.16, 2.83, 0.038);
    }
    box(g, dark, x, 3.36, 0, 0.28, 1.02, 3.66);
    box(g, brass, x, 2.93, 0, 0.3, 0.035, 3.38);
  });
  for (let x = 27; x < 62; x += 4) for (const i of [-1, 1]) box(g, brass, x, 0.013, i * 0.17, 0.51, 0.012, 0.09).rotation.y = i * 0.73;
}
function screen(g: T.Group, w: number, y: number, z: number, updates: Update[], games: RecHall, tv = false) {
  const h = w * 0.563;
  rounded(g, dark, 0, y, z, w, h, 0.09, 0.042);
  const display = displaySurface(tv, games);
  updates.push(display.update);
  box(g, display.material, 0, y, z + 0.05, w * 0.963, h * 0.937, 0.009);
  box(g, mint, w * 0.43, y - h * 0.455, z + 0.058, 0.038, 0.018, 0.012);
}
// Inset diamonds, broken selvage and alternating warp. A single woven plane
// stays clear of the movement and camera blockers on the way to the screen.
function sittingRug(g: T.Group, m: HomeMaterials) {
  const map = paint(768, 448, (ctx, w, h) => {
    ctx.fillStyle = '#dfbc97';
    ctx.fillRect(0, 0, w, h);
    for (const [i, c] of ['#4a655c', '#f4dbb4', '#ae674b', '#4a655c'].entries()) {
      ctx.strokeStyle = c;
      ctx.lineWidth = i === 0 ? 8 : 3;
      const d = 10 + i * 6;
      ctx.strokeRect(d, d, w - d * 2, h - d * 2);
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(31, 31, w - 62, h - 62);
    ctx.clip();
    for (let i = -6; i <= 6; i++) for (let j = -4; j <= 4; j++) {
      if ((i + j) % 2) continue;
      ctx.save();
      ctx.translate(w / 2 + i * 64, h / 2 + j * 52);
      ctx.scale(1, 0.81);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = j % 2 ? '#ebcda9' : '#edd4b3';
      ctx.fillRect(-42, -42, 84, 84);
      ctx.strokeStyle = '#e2bc99';
      ctx.lineWidth = 2;
      ctx.strokeRect(-35, -35, 70, 70);
      if (!j || !i) {
        ctx.fillStyle = j ? '#b77b60' : '#819185';
        ctx.fillRect(-13, -13, 26, 26);
        ctx.fillStyle = '#f5d6a6';
        ctx.fillRect(-7, -7, 14, 14);
      }
      ctx.restore();
    }
    ctx.restore();
    for (let i = 0; i < w; i += 3) {
      ctx.fillStyle = '#361c0f17';
      ctx.fillRect(i, 0, 1, h);
      ctx.fillStyle = '#fff7e138';
      ctx.fillRect(0, i, w, 1);
    }
  });
  const rug = new T.Mesh(new T.PlaneGeometry(3.87, 2.27), new T.MeshStandardMaterial({ map, roughness: 1 }));
  rug.rotation.x = -pi / 2;
  rug.position.set(0.11, 0.021, 1.684);
  g.add(rug);
  const remote = node(g, -1.84, 0.82, 0.28);
  remote.rotation.y = 0.095;
  rounded(remote, dark, 0, 0, 0, 0.074, 0.026, 0.214, 0.009);
  rod(remote, m.accent, 0, 0.013, 0.076, 0.012, 0.007, 'y');
  for (const d of [-1, 1]) box(remote, pearl, d * 0.017, 0.014, 0.022, 0.019, 0.006, 0.039);
}
function living(g:T.Group, id:string, updates:Update[], games:RecHall, m:HomeMaterials) {
  if (id === 'sofa') {
    sittingRug(g, m);
    // Four loose cushions. Their seams line up with the four real seat anchors.
    rounded(g, m.oak, 0, 0.146, 0, 3.81, 0.094, 1.04);
    rounded(g, m.trim, 0, 0.286, 0, 3.87, 0.246, 1.12);
    rounded(g, m.trim, 0, 0.692, -0.48, 3.76, 0.813, 0.177);
    for (let j = -1.5; j <= 1.5; j++) {
      const x = j * 0.87;
      rounded(g, m.fabric, x, 0.447, 0.079, 0.862, 0.15, 0.9);
      rounded(g, m.trim, x, 0.451, 0.522, 0.797, 0.012, 0.014, 0.006);
      const seatId = ['sofa3', 'sofa0', 'sofa1', 'sofa2'][j + 1.5];
      const contact = blob(g, '#100702', 0.89, 0.696, 0.57);
      contact.position.set(x, 0.526, 0.216);
      const foot = blob(g, '#1b1210', 1.03, 0.76, 0.38);
      foot.position.set(x, 0.026, 0.753);
      updates.push((_, o) => {
        const couple = o.has('film');
        const seated = couple ? j === 0.5 || j === 1.5 : o.has(seatId);
        contact.visible = seated;
        foot.visible = seated;
        contact.position.x = couple ? 0.435 + 0.304 * Math.sign(j - 1) : x;
        foot.position.x = contact.position.x;
      });
      const pillow = node(g, x, 0.839, -0.345);
      pillow.rotation.x = -0.155;
      rounded(pillow, m.fabric, 0, 0, 0, 0.86, 0.696, 0.251, 0.11);
      for (const i of [-1, 1]) {
        rod(pillow, m.trim, i * 0.171, 0.054, 0.124, 0.02, 0.013, 'z');
      }
    }
    for (const i of [-1, 1]) {
      for (const j of [-1, 1]) rod(g, brass, i * 1.73, 0.074, j * 0.412, 0.048, 0.139, 'y');
      rounded(g, m.trim, i * 1.848, 0.547, 0, 0.223, 0.518, 1.125, 0.099);
      const side = node(g, i * 1.661, 0.765, -0.048);
      side.rotation.z = -i * 0.277;
      side.rotation.x = -0.228;
      const cloth = i === 1 ? m.accent : m.flax;
      rounded(side, cloth, 0, 0, 0, 0.217, 0.53, 0.487, 0.1);
      for (const h of [0.074, 0.112]) rounded(side, m.trim, 0, h, 0, 0.22, 0.019, 0.49, 0.008);
    }
  }
  if (id === 'tv') {
    g.rotation.y = pi;
    screen(g, 3.16, 1.63, 0.018, updates, games, true);
    mediaConsole(g, games, updates);
    box(g, wood, 0, 0.3, 0, 3.21, 0.5, 0.69);
    for (const j of [-1, 0, 1]) {
      box(g, oak, j * 1.04, 0.3, 0.35, 1, 0.41, 0.03);
      box(g, brass, j * 1.04, 0.39, 0.38, 0.36, 0.026, 0.03);
    }
  }
  if (id === 'pc') {
    box(g, wood, 0, 0.79, -0.49, 1.83, 0.11, 0.95);
    for (const i of [-1, 1]) box(g, dark, i * 0.79, 0.39, -0.49, 0.081, 0.77, 0.91);
    box(g, dark, 0, 1.02, -0.68, 0.071, 0.46, 0.055);
    screen(g, 1.14, 1.352, -0.64, updates, games);
    box(g, dark, 0, 0.862, -0.18, 0.59, 0.04, 0.216);
    const keys = node(g, 0, 0, 0);
    for (let row = 0; row < 4; row++) {
      const cap = [mint, light, light, lemon][row];
      const z = -0.248 + row * 0.045;
      for (let i = 0; i < 13; i++) {
        if (row === 3 && i > 3 && i < 9) continue;
        box(keys, i === 0 && row === 0 ? hot : cap, (i - 6) * 0.042, 0.89, z, 0.037, 0.013, 0.037);
      }
      if (row === 3) box(keys, mint, 0, 0.89, z, 0.203, 0.013, 0.037);
    }
    batch(keys);
    for (const i of [-1, 1]) {
      rounded(g, dark, 0.755 * i, 0.99, -0.655, 0.19, 0.34, 0.19);
      rod(g, mint, 0.755 * i, 1, -0.55, 0.066, 0.022, 'z');
      rod(g, dark, 0, 0.095, 0.39, 0.038, 0.75, 'x').rotation.y = (i * pi) / 4;
    }
    rounded(g, dark, 0.432, 0.85, -0.137, 0.233, 0.016, 0.259, 0.008);
    ball(g, pearl, 0.395, 0.868, -0.078, 0.066).scale.set(0.75, 0.68, 1.2);
    rod(g, steel, 0, 0.232, 0.39, 0.064, 0.38);
    rounded(g, dark, 0, 0.46, 0.39, 0.63, 0.147, 0.58);
    rounded(g, fern, 0, 0.97, 0.7, 0.62, 0.97, 0.153);
    rounded(g, brass, 0, 1.23, 0.612, 0.36, 0.16, 0.078);
  }
  if (id === 'bed') {
    rounded(g, wood, 0, 0.23, 0, 1.57, 0.41, 2.41);
    rounded(g, sea, 0, 0.64, 1.13, 1.6, 0.91, 0.2);
    rounded(g, milk, 0, 0.478, 0, 1.58, 0.23, 2.22);
    rounded(g, pearl, 0, 0.64, 0.76, 1.09, 0.16, 0.43);
    rounded(g, m.fabric, 0, 0.594, -0.48, 1.61, 0.106, 1.4);
    rounded(g, brass, 0, 0.64, 0.21, 1.61, 0.08, 0.14);
  }
  if (id === 'closet') {
    g.rotation.y = pi;
    box(g, oak, 0, 1.23, -0.55, 1.71, 2.42, 0.06);
    for (const i of [-1, 1]) {
      box(g, wood, 0.81 * i, 1.23, 0, 0.09, 2.45, 1.16);
      box(g, wood, 0, i * 1.158 + 1.222, 0, 1.71, 0.117, 1.16);
    }
    rounded(g, brass, 0, 0.21, 0, 1.55, 0.23, 1.07);
    rod(g, steel, 0, 2.18, 0, 0.031, 1.6, 'x');
    for (let i = 0; i < 4; i++) rounded(g, clothes[i], -0.67 + 0.13 * i, 1.88, 0, 0.116, 0.65, 0.59);
  }
  if (id === 'pet') {
    rounded(g, brass, 0, 0.09, 0, 1.25, 0.18, 1.06);
    rounded(g, pearl, 0, 0.18, 0, 1, 0.06, 0.83);
    board(g, '满 区', 0, 0.097, 0.544, 0.47, 0.128);
  }
  if (id === 'balcony') {
    rod(g, steel, 0, 2.21, 0, 0.032, 1.68, 'x');
    for (const i of [-1, 1]) rod(g, steel, 0.78 * i, 1.1, 0, 0.04, 2.2);
  }
}
type Update = (t: number, occupied: ReadonlySet<string>) => void;
function basin(g: T.Group, x: number, z: number, y: number) {
  rounded(g, pearl, x, y, z, 1.24, 0.15, 0.76);
  rounded(g, steel, x, y + 0.078, z, 0.96, 0.053, 0.58);
  rounded(g, tile, x, y + 0.089, z, 0.89, 0.052, 0.5);
  rod(g, steel, x, y + 0.23, z - 0.31, 0.034, 0.38);
  rod(g, steel, x, y + 0.42, z - 0.2, 0.035, 0.29, 'z');
  rod(g, steel, x, y + 0.38, z - 0.08, 0.038, 0.12);
}
function bathChair(vanity: T.Group, updates: Update[]) {
  const g = node(vanity, footBath.x - vanity.position.x, 0, footBath.z - vanity.position.z);
  g.rotation.y = -pi / 2;
  const shadow = blob(g, '#28160e', 1.8, 2.83, 0.69);
  shadow.position.set(0, 0.021, 0.28);
  rounded(g, wood, 0, 0.306, 0, 0.84, 0.086, 0.63, 0.025);
  rounded(g, sea, 0, footBath.seat - 0.053, 0, 0.79, 0.106, 0.6, 0.05);
  for (const side of [-1, 1]) {
    for (const z of [-0.24, 0.24]) {
      const h = z < 0 ? 0.92 : 0.3;
      rod(g, oak, side * 0.35, h / 2, z, 0.038, h);
      rod(g, brass, side * 0.35, 0.055, z, 0.04, 0.058);
    }
  }
  rounded(g, wood, 0, 0.771, -0.255, 0.86, 0.285, 0.09);
  rounded(g, fern, 0, 0.767, -0.191, 0.742, 0.239, 0.089);
  rounded(g, milk, 0.242, 0.926, -0.219, 0.193, 0.039, 0.237, 0.015);
  rounded(g, milk, 0.242, 0.794, -0.108, 0.193, 0.271, 0.038, 0.016);
  box(g, sea, 0.242, 0.692, -0.086, 0.192, 0.018, 0.009);
  const tub = node(g, 0, 0, footBath.basin);
  const rim = (r: number, thickness: number, y: number, material: T.Material) => {
    const part = new T.Mesh(new T.TorusGeometry(r, thickness, 6, 40), material);
    part.rotation.x = -pi / 2;
    part.position.y = y;
    tub.add(part);
    return part;
  };
  for (let i = 0; i < 28; i++) {
    const angle = (i * pi) / 14;
    const plank = box(
      tub,
      i % 3 === 0 ? wood : oak,
      0.36 * Math.sin(angle),
      0.141,
      0.36 * Math.cos(angle),
      0.084,
      0.277,
      0.03,
    );
    plank.rotation.set(0.107, angle, 0, 'YXZ');
  }
  rim(0.369, 0.016, 0.066, brass);
  rim(0.383, 0.016, 0.217, brass);
  rim(0.375, 0.019, 0.273, wood);
  rod(tub, tile, 0, 0.113, 0, 0.34, 0.215, 'y', 0.362);
  const ripples = [-1, 1].map((side) => {
    const ripple = rim(0.12, 0.004, 0.223, pearl);
    ripple.position.set(side * 0.104, 0.223, 0.032);
    return ripple;
  });
  updates.push((time, occupied) => {
    ripples.forEach((ripple, i) => {
      ripple.visible = occupied.has('soak');
      ripple.scale.setScalar(1 + 0.47 * Math.sin(time * 3.1 + i * pi));
    });
  });
}
function wet(g: T.Group, id: string, updates: Update[]) {
  if (id === 'kitchen' || id === 'wash') {
    const kitchen = id === 'kitchen';
    const w = kitchen ? 4.71 : 1.72;
    if (kitchen) g.rotation.y = pi;
    box(g, fern, 0, 0.43, 0, w, 0.86, 0.943);
    rounded(g, milk, 0, 0.89, 0, w, 0.1, 0.995);
    const count = kitchen ? 6 : 2;
    for (let i = 0; i < count; i++) {
      const x = w * ((i + 0.5) / count - 0.5);
      box(g, sea, x, 0.44, 0.477, w / count - 0.041, 0.693, 0.032);
      box(g, brass, x, 0.736, 0.52, 0.24, 0.035, 0.036);
    }
    basin(g, kitchen ? -1.34 : 0, 0, 0.99);
    if (kitchen) {
      box(g, dark, 1, 0.96, 0, 1.72, 0.058, 0.75);
      for (const x of [0.61, 1.35]) {
        rod(g, hot, x, 1, 0, 0.265, 0.044);
        rod(g, x === 0.61 ? dark : steel, x, 1.1, 0, 0.23, 0.18, 'y', 0.293);
        rod(g, x === 0.61 ? rust : brass, x, 1.19, 0, 0.263, 0.02);
        box(g, wood, x, 1.145, 0.434, 0.07, 0.06, 0.37);
      }
      box(g, steel, 1, 2.23, -0.23, 0.93, 1.07, 0.47);
      rounded(g, dark, 1, 1.98, 0, 1.84, 0.24, 0.85);
      box(g, light, 1, 1.84, 0.12, 1.42, 0.045, 0.33);
    } else {
      rounded(g, steel, 0, 1.88, -0.49, 1.52, 1.37, 0.052);
      const mirror = new Reflector(new T.PlaneGeometry(1.445, 1.3), {
        textureWidth: 384,
        textureHeight: 384,
        color: 0xc8d0d3,
        clipBias: 0.004,
      });
      mirror.position.set(0, 1.88, -0.454);
      g.add(mirror);
      box(g, light, 0, 2.58, -0.428, 1.48, 0.049, 0.05);
      rod(g, rust, -0.746, 1.031, 0, 0.074, 0.21);
      for (const i of [-1, 1]) box(g, i === 1 ? mint : milk, -0.741 + i * 0.039, 1.211, 0, 0.02, 0.27, 0.022).rotation.z = -i * 0.143;
      bathChair(g, updates);
    }
  }
  if (id === 'wc' || id === 'bath') for (const key of id === 'wc' ? ['wc', 'squat'] : ['bath']) {
      const room = node(g, key === 'wc' ? -0.84 : key === 'squat' ? 0.84 : 0, 0, 0);
      box(room, fern, 0, 1.14, -1.17, 1.68, 2.28, 0.08);
      for (const j of [-1, 1]) box(room, sea, j * 0.81, 1.14, 0, 0.058, 2.28, 2.36);
      box(room, pearl, 0, 0.034, 0, 1.58, 0.067, 2.28);
      if (key === 'wc') {
        rod(room, milk, 0, 0.258, -0.16, 0.232, 0.39, 'y', 0.327).scale.z = 1.3;
        rod(room, steel, 0, 0.458, -0.143, 0.236, 0.018).scale.z = 1.25;
        rounded(room, pearl, 0, 0.546, -0.67, 0.73, 0.69, 0.29);
        rod(room, steel, 0, 0.896, -0.66, 0.063, 0.025);
      } else if (key === 'squat') {
        rounded(room, steel, 0, 0.082, -0.155, 0.48, 0.049, 0.78);
        rod(room, steel, 0, 0.46, -1.07, 0.036, 0.78);
      } else {
        rod(room, steel, 0, 1.26, -1.03, 0.036, 1.73);
        rod(room, steel, 0, 2.08, -0.69, 0.038, 0.68, 'z');
        rod(room, steel, 0, 2.05, -0.37, 0.235, 0.092);
        const drops = node(room, 0, 0, 0);
        for (let k = 0; k < 8; k++) rod(drops, mint, 0.16 * Math.sin(k), 1.19, -0.37 + 0.16 * Math.cos(k), 0.006, 1.3);
        updates.push((t, o) => {
          drops.visible = o.has(key);
          drops.position.y = -((t * 1.84) % 0.34);
        });
      }
      const shutter = node(room, 0, 0, 1.17);
      box(shutter, fern, 0, -1.06, 0, 1.56, 2.13, 0.046);
      const signPlate = board(shutter, '有人', 0, -0.83, 0.092, 0.436, 0.162, 0, '#a74127');
      for (let i = -6; i <= 6; i++)box(shutter, sea, i * 0.115, -1.06, 0.033, 0.062, 2.103, 0.028);
      for (const side of [-1, 1])box(shutter, wood, side * 0.766, -1.06, 0.033, 0.054, 2.2, 0.07);
      box(shutter, brass, 0.501, -1.145, 0.081, 0.029, 0.387, 0.064);
      const shade = node(room, 0, 2.2, 1.089);
      box(shade, fern, 0, -1.06, 0, 0.69, 2.13, 0.047);
      shade.position.x = -0.434;
      board(room, key === 'wc' ? '坐 便' : key === 'squat' ? '蹲 位' : '淋 浴', 0, 2.36, 1.18, 1.57, 0.3);
      updates.push((t, o) => {
        const occupied = o.has(key);
        signPlate.visible = occupied;
        shutter.scale.x = occupied ? 1 : 0.49;
        shutter.position.x = occupied ? 0 : 0.401;
        shade.visible = !occupied;
        shade.position.x = -0.628;
        shade.scale.x = 0.45;
        shutter.position.y = 2.2;
      });
    }
}
function gym(g: T.Group, id: string, updates: Update[]) {
  if (id === 'wheel') {
    rounded(g, dark, 0, 0.1, 0, 3.16, 0.19, 1.82);
    const hoop = node(g, 0, 1.79, 0);
    for (const j of [-1, 1]) {
      const rim = new T.Mesh(new T.TorusGeometry(1.53, 0.079, 8, 60), j === 1 ? lemon : steel);
      hoop.add(rim);
      rim.position.z = j * 0.783;
    }
    for (let i = 0; i < 48; i++) {
      const a = (2 * pi * i) / 48;
      box(hoop, i % 6 ? fern : brass, 1.53 * Math.sin(a), -1.53 * Math.cos(a), 0, 0.19, 0.09, 1.55).rotation.z = a;
    }
    updates.push((t, o) => {
      if (o.has('wheel')) hoop.rotation.z = -t * 2.81;
    });
  }
  if (id === 'cat') {
    rounded(g, wood, 0, 0.086, 0, 2.06, 0.17, 1.76);
    for (const j of [-1, 1]) {
      rod(g, oak, 0.69 * j, 0.87, -0.24, 0.109, 1.51);
      for (let i = 0; i < 11; i++) rod(g, milk, 0.69 * j, 0.25 + 0.116 * i, -0.24, 0.114, 0.042);
      rod(g, brass, j * 0.58, 0.831 + j * 0.267, 0.43, 0.421, 0.124);
    }
    rounded(g, milk, 0, 1.611, 0.1, 1.99, 0.15, 1.4);
    rounded(g, brass, 0, 1.828, -0.53, 1.99, 0.389, 0.17);
    for (const i of [-1, 1]) rod(g, brass, 0.74 * i, 2.16, -0.53, 0.21, 0.37, 'y', 0.018);
  }
  if (id === 'pole') {
    rod(g, steel, 0, 1.91, 0, 0.05, 3.82);
    for (const j of [0.086, 3.74]) rod(g, brass, 0, j, 0, 0.281, 0.151);
  }
  if (id === 'bars') {
    rounded(g, fern, 0, 0.022, 0, 3.93, 0.054, 2.14);
    for (const i of [-1, 1]) {
      rod(g, dark, -0.89 + 0.941 * i, 1.13, 0, 0.056, 2.26);
      rod(g, brass, 1.29 + 0.368 * i, 1.32, 0, 0.045, 1.77, 'z');
      for (const j of [-1, 1]) rod(g, dark, 1.29 + 0.368 * i, 0.66, j * 0.69, 0.047, 1.32);
    }
    rod(g, steel, -0.89, 2.26, 0, 0.037, 1.94, 'x');
  }
  if (id === 'dance') {
    rounded(g, dark, 0, 1.59, 0, 4.36, 3.02, 0.3);
    const mirror = new Reflector(new T.PlaneGeometry(4.07, 2.79), {
      textureWidth: 512,
      textureHeight: 512,
      color: 0xbecadf,
      clipBias: 0.004,
    });
    mirror.rotation.y = pi;
    mirror.position.set(0, 1.59, -0.17);
    g.add(mirror);
    for (const j of [-1, 1]) box(g, mint, 2.12 * j, 1.59, -0.162, 0.033, 2.86, 0.04);
  }
}
function sport(g: T.Group, id: string, updates: Update[], games: RecHall) {
  if (id === 'spar') {
    rod(g, dark, 0, 0.083, 0, 0.345, 0.166);
    rod(g, steel, 0, 0.58, 0, 0.062, 1.01);
    const bag = node(g, 0, 0.623, 0);
    rod(bag, rust, 0, 0.717, 0, 0.307, 1.417);
    for (const h of [0.13, 1.3]) rod(bag, dark, 0, h, 0, 0.322, 0.139);
    const target = rod(bag, milk, -0.31, 0.77, 0, 0.151, 0.017, 'x');
    updates.push((t, o) => {
      if (games.game === 'spar') {
        target.material = Math.abs(games.phase - 0.7) < 0.19 ? mint : milk;
        bag.rotation.z = -0.25 * Math.sin((games.swing / 0.32) * pi);
        return;
      }
      target.material = milk;
      bag.rotation.z = o.has('spar') ? -0.19 * Math.sin(t * 4) ** 6 : 0;
    });
  }
  if (id !== 'pool' && id !== 'ping') return;
  const pool = id === 'pool';
  const targets: T.Mesh[] = [];
  for (const i of [-1, 1]) for (const j of [-1, 1]) rod(g, pool ? wood : dark, 1.21 * i, 0.36, 0.548 * j, pool ? 0.112 : 0.05, 0.72);
  box(g, pool ? wood : dark, 0, 0.708, 0, 2.99, 0.136, 1.589);
  box(g, pool ? fern : blue, 0, 0.779, 0, 3, 0.039, 1.61);
  if (pool) {
    for (const j of [-1, 1]) {
      rounded(g, wood, 0, 0.82, j * 0.816, 3.14, 0.147, 0.117);
      rounded(g, wood, j * 1.501, 0.82, 0, 0.121, 0.147, 1.66);
      for (let i = -1; i <= 1; i++) rod(g, dark, i * 1.421, 0.849, j * 0.742, 0.088, 0.069);
    }
    for (let i = 0; i < 4; i++) for (let j = 0; j <= i; j++) targets.push(ball(g, clothes[(i + j) % 5], 0.53 + 0.091 * i, 0.847, 0.099 * (j - i * 0.5), 0.047));
  } else {
    for (const j of [-1, 1]) {
      box(g, milk, 0, 0.801, j * 0.767, 2.97, 0.006, 0.025);
      box(g, milk, j * 1.479, 0.801, 0, 0.028, 0.007, 1.54);
    }
    box(g, milk, 0, 0.801, 0, 2.97, 0.005, 0.014);
    for (const side of [-1, 1]) rod(g, dark, 0, 0.883, 0.82 * side, 0.018, 0.206);
    for (let i = 0; i < 5; i++) box(g, dark, 0, 0.804 + i * 0.033, 0, 0.008, 0.006, 1.64);
    for (let i = -22; i <= 22; i++) box(g, dark, 0, 0.884, i * 0.037, 0.008, 0.158, 0.005);
    box(g, milk, 0, 0.972, 0, 0.031, 0.026, 1.65);
  }
  const shot = ball(g, light, -1, 0.85, 0, pool ? 0.047 : 0.038);
  const dots = pool ? Array.from({ length: 16 }, () => ball(g, mint, 0, 0.851, 0, 0.012)) : [];
  const pieces = [shot, ...targets];
  const rest = pieces.map((obj) => obj.position.clone());
  updates.push(() => {
    const table = games.table(id);
    if (table?.game === id) {
      if (pool) {
        pieces.forEach((mesh, i) => {
          const b = table.balls[i];
          mesh.position.set(b.x, 0.847, b.z);
          mesh.visible = !b.hidden;
        });
        const cue = table.balls[0];
        dots.forEach((dot, i) => {
          const x = cue.x + Math.cos(games.aim) * (i + 1) * 0.087;
          const z = cue.z + Math.sin(games.aim) * (i + 1) * 0.087;
          dot.visible = table === games && !games.rolling && Math.abs(x) < 1.44 && Math.abs(z) < 0.75;
          dot.position.set(x, 0.85, z);
        });
      } else {
        const { x, y, z } = table.flight;
        shot.position.set(x, y, z);
        shot.material = table === games && games.rally && games.incoming ? mint : light;
      }
      return;
    }
    dots.forEach((dot) => {
      dot.visible = false;
    });
    pieces.forEach((mesh, i) => {
      mesh.visible = true;
      mesh.position.copy(rest[i]);
    });
    shot.material = light;
    shot.position.set(-1, 0.85, 0);
  });
}
// Batch only the rigid architecture. Keep interactive pieces in their own groups.
function batch(group: T.Group) {
  const batches = new Map<T.Material, T.Mesh[]>();
  // The loft can be unlocked after the parent has already been rendered.
  // Instanced matrices are local. Avoid adding the storey height twice.
  group.updateWorldMatrix(true, true);
  const fromWorld = group.matrixWorld.clone().invert();
  group.traverse((part) => {
    if (!(part instanceof T.Mesh) || part.geometry !== boxGeo || Array.isArray(part.material)) return;
    const list = batches.get(part.material) || [];
    list.push(part);
    batches.set(part.material, list);
  });
  for (const [mat, list] of Array.from(batches)) {
    if (list.length < 5) continue;
    const inst = new T.InstancedMesh(boxGeo, mat, list.length);
    list.forEach((part, i) => {
      inst.setMatrixAt(i, new T.Matrix4().multiplyMatrices(fromWorld, part.matrixWorld));
      part.removeFromParent();
    });
    group.add(inst);
  }
}
function build(parent:T.Group, games:RecHall, m:HomeMaterials, scene:T.Scene) {
  const shell = node(parent, 0, 0, 0);
  floor(shell, m);
  for (const [x, w] of loftBays)m.window(parent, x, -6.824, w, 3.413);
  m.window(parent, 34.18, -4.21, 6.01, 3.44, true);
  m.window(parent, 53, -6.68, 9.7, 3.43);
  m.window(parent, 62, -6.68, 7.76, 3.43);
  batch(shell);
  shell.traverse(o => { if (o instanceof T.Mesh)o.receiveShadow = true; });
  // The landing wall and shell stay visible through the stairwell.
  const furniture = node(parent, 0, 0, 0, new LoftSection());
  const casing = node(furniture, 0, 0, 0, new LoftSection());
  const spin = displayCase(casing);
  fittedPiece(scene, casing);
  const locked = node(parent, 34.18, 0, -4.4);
  box(locked, fern, 0, 1.41, 0, 2.71, 2.82, 0.13);
  board(locked, '待 开 通  /  阳 台', 0, 1.75, 0.084, 1.84, 0.34);
  const items = new Map<string, T.Group>();
  const updates: Update[] = [];
  const empty = new Set<string>();
  loftDetail(furniture, 'loft', m, updates);
  // Keep one fill on the non-culled shell. Hiding the TV cabinet when it is
  // behind the camera must not switch off the light on the viewers' faces.
  const spill = new T.PointLight(0xffffff, 0, 5.1, 2);
  spill.position.set(35.4, 1.79, 5.467);
  parent.add(spill);
  const palette = [0xb4e8ff, 0xffeac2, 0xdfcbff, 0xffdc91, 0xffe5b5, 0x96c9ff, 0x99aaff, 0xffbdbe, 0x96eeff, 0xffdbc5];
  const vapor = cookingSteam(furniture, 44.175, 1.196, 6.235);
  updates.push((t, o) => vapor(t, o.has('cook')));

  return (save: Save, t: number, occupied: ReadonlySet<string> | undefined, px: number) => {
    furniture.visible = px > 10;
    const { tv } = games;
    const on = furniture.visible && save.homeTech.tv && tv.audience.length && Math.abs(px - 35.4) < 12;
    if (on) {
      const brightness = tv.event === 'scare' ? 1.75 : tv.kind === 'horror' ? 0.8 : tv.kind === 'drama' ? 2.23 : 2.67;
      spill.color.setHex(palette[tv.channel] ?? 0xdbe8ff);
      spill.intensity = brightness + 0.15 * Math.sin(tv.time * 3.4) + 0.063 * Math.sin(tv.time * 7.6);
    } else spill.intensity = 0;
    if (!furniture.visible) return;
    spin(t);
    locked.visible = !save.homeTech.balcony;
    for (const [id, x, z, w, d] of equipment) {
      if (id === 'loft') continue;
      const open = !!save.homeTech[id];
      const group = items.get(id);
      if (group) {
        group.visible = open;
        continue;
      }
      if (!open) continue;
      // Fixed wall joinery must not turn with the TV face or other equipment.
      const assembly = node(furniture, 0, 0, 0, new LoftSection());
      const g = node(assembly, x, 0, z);
      items.set(id, assembly);
      const shadow = blob(g, '#100701', w * 1.73, d * 1.76, 0.63);
      shadow.position.y = 0.019;
      if (id === 'balcony') {
         loftDetail(assembly, 'terrace', m, updates);
         loftDetail(g, 'balcony', m, updates);
      } else loftDetail(assembly, id, m, updates);
      living(g, id, updates, games, m);
      wet(g, id, updates);
      diningRoom(g, id, updates, m);
      gym(g, id, updates);
      sport(g, id, updates, games);
      fittedPiece(scene, assembly);
      g.traverse(o => { if (o instanceof T.Mesh && o.material instanceof T.MeshStandardMaterial) { o.castShadow = true; o.receiveShadow = true; } });

    }
    for (const tick of updates) tick(t, occupied || empty);
  };
}
export function upperFloor(scene:T.Scene, games:RecHall, m:HomeMaterials) {
  const upper = node(scene, 0, rise, 0, new LoftSection());
  upper.visible = false;
  let render: ReturnType<typeof build> | undefined;
  return (save: Save, t: number, occupied: ReadonlySet<string> | undefined, px: number) => {
    upper.visible = !!save.homeTech.loft;
    if (!upper.visible) return;
    if (!render) render = build(upper, games, m, scene);
    render(save, t, occupied, px);
  };
}
