import { riverJets } from './river-jets';
import { datum, riverDatum } from './relief';
import { shoreline } from './shoreline';
import { surface } from './south-bank';
import { waterline } from './river-ground';
import * as T from 'three';
import { texture, box, boxGeo, basic, std, sign, blob } from './materials';
import { offset } from './district';
import { Game } from './game';
import { passage, ferry, piers } from './voyage';
import { clamp, Point } from './world';

const pi = Math.PI;
const warm = basic('#ffcc85');
const cyan = basic('#71fbe9');
const white = std('#c3d2dc');
const steel = std('#64737e');
const iron = std('#202e36');
const blue = std('#18506a');
const red = std('#9f3826');
const amber = std('#eeb648');
const hull = std('#194558');
function plane(g: T.Object3D, m: T.Material, x: number, y: number, z: number, w: number, h: number, angle = 0) {
  const obj = new T.Mesh(new T.PlaneGeometry(w, h), m);
  obj.rotation.y = angle;
  obj.position.set(x, y, z);
  g.add(obj);
  return obj;
}
// Keep the moving ship independent from the shore. Only batch the static
// local transforms of fittings that already share geometry and material.
function batchFittings(parent: T.Group) {
  const byMaterial = new Map<T.Material, T.Mesh[]>();
  for (const mesh of parent.children) {
    if (!(mesh instanceof T.Mesh) || mesh.geometry !== boxGeo || Array.isArray(mesh.material)) continue;
    if (!byMaterial.has(mesh.material)) byMaterial.set(mesh.material, []);
    byMaterial.get(mesh.material)!.push(mesh);
  }
  for (const [material, meshes] of Array.from(byMaterial)) {
    if (meshes.length < 3) continue;
    const batch = new T.InstancedMesh(boxGeo, material, meshes.length);
    meshes.forEach((mesh, i) => {
      mesh.updateMatrix();
      batch.setMatrixAt(i, mesh.matrix);
      parent.remove(mesh);
    });
    parent.add(batch);
  }
}
function liner() {
  const boat = new T.Group();
  const shape = new T.Shape();
  shape.moveTo(-10, -1.18);
  shape.lineTo(8.7, -1.18);
  shape.lineTo(11, 0.7);
  shape.lineTo(-10, 0.7);
  shape.closePath();
  const keel = new T.Mesh(
    new T.ExtrudeGeometry(shape, { depth: 5.78, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12 }),
    hull,
  );
  keel.position.z = -2.89;
  boat.add(keel);
  box(boat, white, 0, 0.72, 0, 20.45, 0.16, 6.26);
  box(boat, blue, -1, 1.84, 0, 15.3, 2.1, 5.33);
  box(boat, white, -1, 3.02, 0, 16.3, 0.26, 5.74);
  box(boat, steel, -1, 3.23, 0, 13.6, 0.2, 4.33);
  box(boat, white, 3, 4, 0, 5.82, 1.61, 4.54);
  box(boat, iron, 3, 4.1, 0, 5.92, 0.89, 4.61);
  box(boat, warm, 3, 4.72, 0, 6.06, 0.083, 4.82);
  box(boat, white, 3, 4.86, 0, 6.14, 0.19, 4.87);
  box(boat, steel, 2, 5.64, 0, 0.12, 1.76, 0.12);
  box(boat, cyan, 2, 6.52, 0, 0.18, 0.19, 0.16);
  for (let i = 0; i < 8; i++) box(boat, steel, -6 + 0.43 * i, 3.62, 1, 0.28, 0.59, 0.81);
  const name = basic('#fff', sign('柳 江\u3000·\u3000水 上 巴 士', '#ffeabe', '#0d4056'));
  const tire = new T.TorusGeometry(0.38, 0.11, 7, 18);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 11; i++) {
      const x = i * 1.32 - 7.66;
      box(boat, iron, x, 1.96, 2.69 * s, 1.26, 1.37, 0.052);
      box(boat, i % 4 ? warm : cyan, x, 2.06, 2.725 * s, 1.08, 1.04, 0.037);
      box(boat, steel, x, 2.06, 2.75 * s, 0.044, 1.11, 0.019);
    }
    box(boat, cyan, -1, 2.82, 2.79 * s, 15.7, 0.046, 0.045);
    box(boat, red, -1, 0.1, 3.035 * s, 18.7, 0.1, 0.075);
    for (let i = 0; i < 7; i++) {
      const m = new T.Mesh(tire, iron);
      m.position.set(i * 2.93 - 8.5, 0.42, s * 3.11);
      boat.add(m);
    }
    for (let i = 0; i < 10; i++) box(boat, steel, i - 8, 3.63, s * 2.31, 0.061, 0.85, 0.061);
    box(boat, white, -3.5, 4.05, s * 2.31, 9.3, 0.075, 0.075);
    for (const x of [-3, -4.6, -6.2]) {
      const m = new T.Mesh(new T.TorusGeometry(0.31, 0.08, 7, 18), red);
      m.position.set(x, 3.72, 2.36 * s);
      boat.add(m);
    }
    plane(boat, name, -2.56, 3.74, 2.52 * s, 6.52, 0.91, s < 0 ? pi : 0);
    for (let i = 0; i < 5; i++) box(boat, white, 1 + i, 4.11, s * 2.332, 0.052, 0.97, 0.05);
  }
  box(boat, blue, 0.01, 1.78, -2.82, 1.64, 2.07, 0.34);
  box(boat, iron, 0.01, 1.74, -3.02, 1.36, 1.94, 0.071);
  batchFittings(boat);
  return boat;
}
export class River {
  group = new T.Group();
  boat = liner();
  jets = riverJets(this.group);
  gangway = new T.Group();
  lights: T.Mesh[] = [];
  ocean: T.ShaderMaterial;
  kiosks: T.Group[] = [];
  constructor(scene: T.Scene) {
    const g = this.group;
    g.position.y = waterline + riverDatum;
    scene.add(g);
    g.add(this.boat, this.gangway);
    const sea = shoreline(g);
    this.ocean = sea;
    // Limit depth compression to distant faces. A single river-wide quad
    // interpolates the far clip adjustment right across the player and dock.
    const water = new T.Mesh(new T.PlaneGeometry(840, 321, 28, 12), sea);
    water.position.set(20, surface - g.position.y, 129.5);
    water.rotation.x = -pi / 2;
    g.add(water);
    box(g, iron, 0, -0.48, 152.83, 304, 0.96, 0.49);
    const boards = new T.MeshStandardMaterial({ map: texture('wood_table_001_diff_1k.jpg'), color: '#e4c8a4', roughness: 0.6 });
    boards.map!.repeat.set(9, 3);
    box(g, boards, 0, -0.31, 170.5, 48, 0.62, 11);
    for (const side of [-1, 1]) box(g, boards, side * 16, -0.31, 159, 8, 0.62, 12.08);
    for (let i = 0; i < 27; i++) box(g, iron, 0, 0.004, 165.25 + i * 0.409, 47.94, 0.009, 0.024);
    for (let i = 0; i < 16; i++) {
      for (const s of [-1, 1]) box(g, iron, s * 16, 0.004, 153.16 + i * 0.733, 7.96, 0.009, 0.024);
    }
    for (let i = 0; i < 13; i++) {
      const x = -24 + i * 4;
      if (Math.abs(x) < 6) continue;
      box(g, steel, x, 0.47, 175.8, 0.23, 1.2, 0.21);
      box(g, warm, x, 1.1, 175.8, 0.23, 0.16, 0.21);
    }
    for (let i = 0; i < 18; i++) {
      const x = i * 17 - 143;
      box(g, iron, x, 2.36, 151, 0.12, 4.72, 0.12);
      box(g, warm, x, 4.47, 151, 0.32, 0.84, 0.32);
      box(g, iron, x, 4.91, 151, 0.43, 0.09, 0.43);
      blob(g, '#ffad50', 7, 6, 0.44, true).position.set(x, 0.047, 151);
    }
    for (const p of passage) {
      const k = new T.Group();
      k.position.set(offset(p.x), p.y + datum(offset(p.x), p.z) - waterline - riverDatum, p.z);
      g.add(k);
      this.kiosks.push(k);
      const isPier = piers.includes(p);
      box(k, blue, 0, 0.86, 0, 1.2, 1.72, 0.67);
      box(k, iron, 0, 1.4, 0, 1.11, 0.46, 0.7);
      const mat = basic('#fff', sign(isPier ? '呼叫客船' : '免费船票', '#befffc', '#075568', 512, 144));
      for (const s of [-1, 1]) plane(k, mat, 0, 1.41, s * 0.36, 1.1, 0.38, s < 0 ? pi : 0);
      box(k, cyan, 0, 1.81, 0, 1.34, 0.1, 0.86);
      box(k, amber, 0, 0.8, 0, 0.87, 0.061, 0.72);
      blob(k, '#46ffd5', 3.6, 3.6, 0.61, true).position.y = 0.039;
    }
    const ring = new T.Mesh(new T.RingGeometry(4.38, 4.47, 64), cyan);
    ring.rotation.x = -pi / 2;
    ring.position.set(0, 0.044, 173);
    this.gangway.add(ring);
    box(this.gangway, steel, 0, 0.31, 177.13, 2.14, 0.11, 3.01).rotation.x = -0.26;
    for (let i = 0; i < 2; i++) box(this.gangway, cyan, i ? 1.1 : -1.1, 0.41, 177.13, 0.071, 0.052, 3.03).rotation.x = -0.26;
    batchFittings(g);
  }
  update(g: Game, mark: (p: Point, y: number, text: string, cls: string) => void) {
    this.group.visible = g.mode !== 'title' && (g.player.z > 24 || g.player.x > 140);
    if (!this.group.visible) return;
    const f = g.boat;
    const t = g.time;
    this.jets(t, g.save.quality, g.player.z > 39 || (g.player.x > 134 && g.player.z > 21));
    const progress = clamp(f.arrival / 18, 0, 1);
    const x = f.called ? (f.west ? -68 : 112) * progress ** 1.45 : 68 * Math.cos(t * 0.021);
    this.boat.position.set(x, -0.09 + Math.sin(t * 1.73) * 0.073, f.called ? 181 + progress * 14 : 209);
    this.boat.rotation.z = 0.008 * Math.sin(t * 1.31);
    this.boat.rotation.x = 0.024 * Math.sin(t * 1.56);
    this.gangway.visible = f.called && f.arrival <= 0;
    this.ocean.uniforms.t.value = t;
    this.ocean.uniforms.ship.value = x;
    this.ocean.uniforms.haze.value = g.weather === 2 ? 1 : g.weather === 1 ? 0.45 : 0;
    this.ocean.uniforms.storm.value = g.weather === 1 ? 1.42 : 0.89;
    if (g.player.z > 125 && !f.boarding && g.extractAt < 0) mark(
        ferry,
        2.94,
        f.called ? (f.arrival > 0 ? `靠岸\u3000${Math.ceil(f.arrival)}s` : '水上巴士 · E 登船') : '客运码头',
        'gate',
      );
  }
}
