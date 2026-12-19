import * as T from 'three';
import { BufferGeometryUtils } from 'three/addons';
import type { Game } from './game';
import { soft, tube, disc, label } from './mini-room';
import { basic, paint, std, sign, box } from './materials';
import { bars, musicStart, origin } from './mini-plan';
import { syllables, musicGoal } from './octave';
import type { Point } from './world';

const colors = ['#fa7077', '#ff9f59', '#f0cd57', '#9ada77', '#58dfbb', '#53c6df', '#7b99ef', '#b894fc'];
const pi = Math.PI;
function stamp(i: number) {
  const m = basic(
    '#ffffff',
    paint(256, 256, (c) => {
      c.fillStyle = '#372844';
      c.strokeStyle = '#372844';
      c.lineWidth = 4;
      c.beginPath();
      c.arc(128, 128, 116, 0, 2 * pi);
      c.stroke();
      c.font = '900 103px Arial';
      c.textAlign = 'center';
      c.fillText(String(i + 1), 128, 139);
      c.font = 'bold 47px Georgia';
      c.fillText(syllables[i], 128, 194);
      for (const s of [-1, 1]) {
        c.beginPath();
        c.arc(128 + s * 80, 125, 5, 0, pi * 2);
        c.fill();
      }
    }),
  );
  m.alphaTest = 0.52;
  return m;
}
// The fittings never move. Keep the screws, frame and feet to one draw per finish.
function hardware(root: T.Group) {
  const brass = std('#d39751');
  brass.metalness = 0.36;
  brass.roughness = 0.29;
  const walnut = std('#713c37');
  const rubber = std('#302338');
  const cream = basic('#ffe1a2');
  const g = new T.Group();
  const sx = musicStart.x - origin;
  const { z } = musicStart;
  soft(g, walnut, sx, 8.65, -22.94, 2.98, 0.7, 6.47, 0.13);
  soft(g, brass, sx, 8.815, -22.94, 3, 0.09, 6.5, 0.04);
  soft(g, rubber, sx, 8.93, z, 2.7, 0.16, 5.96, 0.07);
  for (const s of [-1, 1]) {
    soft(g, brass, sx, 8.97, z + s * 2.85, 2.6, 0.13, 0.087, 0.04);
    for (let n = 0; n < 2; n++) box(g, cream, sx + 0.54 + n * 0.43, 9.018, z + s * 0.343, 0.13, 0.012, 0.84).rotation.y = -s * 0.54;
    const slant = box(g, walnut, -26.86, 12.9, z + s * 1.72, 23.12, 0.55, 0.39);
    slant.rotation.z = Math.atan2(1.125, 2.9);
    box(g, brass, -26.86, 12.9, z + s * 1.919, 23.12, 0.13, 0.02).rotation.z = slant.rotation.z;
  }
  const badge = basic('#fff', sign('♪  八 音 盒', '#ffdc94', '#302639', 512, 128));
  label(g, badge, sx, 8.655, -19.697, 2.29, 0.51);
  for (let i = 0; i < bars.length; i++) {
    const q = bars[i];
    const x = q.x - origin;
    const { y } = q;
    const { width: w, depth: d } = q;
    soft(g, rubber, x, y - 0.55, z, w - 0.09, 0.36, d - 0.18, 0.12);
    soft(g, brass, x, y - 0.52, z, w - 0.07, 0.098, d - 0.13, 0.044);
    for (const s of [-1, 1]) {
      const end = z + s * (d / 2 - 0.52);
      tube(g, walnut, x, y + 0.006, end, 0.204, 0.065, 0.23, 16);
      disc(g, brass, x, y + 0.051, end, 0.177, 0.106, 0.177, 12);
      box(g, rubber, x, y + 0.152, end, 0.195, 0.021, 0.027).rotation.y = 0.54;
      if ([0, 3, 7].includes(i)) {
        const pole = z + s * 1.97;
        tube(g, brass, x, (y - 0.72) / 2, pole, 0.256, y - 0.72, 0.318, 16);
        tube(g, walnut, x, 0.19, pole, 0.38, 0.38, 0.43, 18);
        tube(g, walnut, x, y - 1.07, pole, 0.38, 0.69, 0.297, 18);
      }
    }
  }
  for (const material of [brass, walnut, rubber, cream, badge]) {
    const chunks: T.BufferGeometry[] = [];
    g.children.forEach((mesh) => {
      if (!(mesh instanceof T.Mesh) || mesh.material !== material) return;
      mesh.updateMatrix();
      const geo = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
      chunks.push(geo.applyMatrix4(mesh.matrix));
    });
    const merged = BufferGeometryUtils.mergeGeometries(chunks);
    const mesh = new T.Mesh(merged, material);
    mesh.castShadow = material === walnut || material === rubber;
    mesh.receiveShadow = true;
    root.add(mesh);
    chunks.forEach((shape) => shape.dispose());
  }
}
function makeCap(root: T.Group, q: (typeof bars)[number], i: number) {
  const key = new T.Group();
  const wood = std(colors[i]);
  wood.roughness = 0.39;
  wood.emissive.set(colors[i]);
  const band = basic('#fff2b5');
  key.position.set(q.x - origin, q.y, q.z);
  const cap = soft(key, wood, 0, -0.211, 0, q.width, 0.422, q.depth, 0.155);
  cap.castShadow = true;
  cap.receiveShadow = true;
  const ink = stamp(i);
  label(key, ink, 0, 0.013, 0, 1.98, 1.98).rotation.set(-pi / 2, -pi / 2, 0, 'YXZ');
  for (const s of [-1, 1]) {
    box(key, band, 0, 0.006, s * (q.depth / 2 - 0.93), q.width - 0.4, 0.014, 0.058);
  }
  box(key, band, -q.width / 2 + 0.014, -0.22, 0, 0.055, 0.075, q.depth - 0.69);
  root.add(key);
  return { key, wood, band };
}
function ghostNote(root: T.Group) {
  const g = new T.Group();
  const gold = basic('#ffe387');
  const light = basic('#ffffdd');
  disc(g, gold, -0.09, 0.24, 0, 0.251, 0.18, 0.17).rotation.z = 0.32;
  tube(g, gold, 0.104, 0.64, 0, 0.049, 0.87);
  disc(g, gold, 0.255, 0.934, 0, 0.255, 0.111, 0.09).rotation.z = -0.58;
  disc(g, light, -0.16, 0.275, 0, 0.073, 0.058, 0.175);
  const r = new T.Mesh(new T.TorusGeometry(0.39, 0.026, 6, 28), gold);
  r.rotation.x = -pi / 2;
  g.add(r);
  root.add(g);
  return g;
}
export class Instrument {
  keys: ReturnType<typeof makeCap>[];
  ghost: T.Group;
  constructor(root: T.Group) {
    hardware(root);
    this.keys = bars.map((b, i) => makeCap(root, b, i));
    this.ghost = ghostNote(root);
  }
  update(g: Game, dt: number, aim: number, mark: (q: Point, h: number, t: string, css: string) => void) {
    const { music } = (g.dream!);
    const target = musicGoal(g);
    this.keys.forEach(({ key, wood, band }, i) => {
      const q = bars[i];
      const pulse = Math.sin(7 * g.time - i * 0.31) * 0.15;
      const on = music.notes[i];
      const wanted = target === q;
      const pressed = i === music.pressed;
      wood.emissiveIntensity = pressed ? 0.63 : on ? 0.33 : wanted ? 0.17 + pulse : 0;
      band.color
        .setHex(on ? 0x76fff6 : wanted || aim === i ? 0xfff5c3 : 0x51364d)
        .multiplyScalar(wanted ? 1.42 + pulse : 1);
      key.position.y += (q.y - (pressed ? 0.057 : 0) - key.position.y) * Math.min(1, dt * 39);
      if (aim === i) mark(q, 1.12, `↓ 落点 · ${syllables[i]}${on ? ' ✓' : ''}`, 'goal keyAim');
      else if (wanted && aim < 0 && g.save.arrows) mark(q, 1.08, `♫ ${i + 1} · ${syllables[i]}`, 'goal');
    });
    const trail = g.save.octaveTrail;
    const f = (g.time - music.started) * 16;
    const note = this.ghost;
    note.visible =
      g.save.arrows &&
      music.race &&
      music.started >= 0 &&
      music.finish < 0 &&
      music.previous.length === 8 &&
      trail.length > 0 &&
      f * 3 < trail.length;
    if (note.visible) {
      const from = Math.floor(f) * 3;
      const to = Math.min(trail.length - 3, from + 3);
      const at = (i: number) => T.MathUtils.lerp(trail[from + i], trail[to + i], f % 1) * 0.01;
      note.position.set(at(0), at(1) + 0.18, at(2) - 0.74);
      note.rotation.y = -pi / 2 + 0.47 * Math.sin(g.time * 6);
    }
  }
}
