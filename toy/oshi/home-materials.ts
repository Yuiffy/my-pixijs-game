import { detail } from './mobile-profile';
import * as T from 'three';
import { Atmosphere, palette } from './home-atmosphere';
import { paint, std, texture, box, blob, basic } from './materials';
import { random } from './world';
import { HomeGlass } from './home-glass';
import { surfaces } from './home-surfaces';
import { floorY } from './loft';
import type { Save } from './game';

let woven:T.CanvasTexture | undefined;
export function weave() {
  if (woven) return woven;
  const grit = paint(256, 256, (c, w, h) => {
    const rnd = random(172);
    c.fillStyle = '#f0f0f0';
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 128; j++) {
      c.fillStyle = j % 2 === 0 ? '#ffffff53' : '#66482c24';
      c.fillRect(0, j * 2, w, 1);
      c.fillRect(j * 2, 0, 1, h);
    }
    for (let i = 0; i < 8500; i++) {
      c.fillStyle = rnd() < 0.5 ? '#44291a20' : '#ffffff61';
      c.fillRect(w * rnd(), h * rnd(), 1, 2.5);
    }
  });
  grit.wrapS = T.RepeatWrapping;
  grit.wrapT = T.RepeatWrapping;
  grit.repeat.set(2, 2);
  woven = grit;
  return grit;
}
function boards() {
  const map = paint(1024, 1024, (c, w, h) => {
    const rnd = random(178);
    c.fillStyle = '#bdad9e';
    c.fillRect(0, 0, w, h);
    for (let n = 0; n < 16; n++) {
      for (let k = -1; k < 2; k++) {
        const x = ((n * 179 + 23) % 512) + k * 512;
          const y = n * 64;
        c.fillStyle = ['#fffdf8', '#f1ece6', '#f9f8f7', '#f5f2ee', '#ebe4dd'][Math.floor(rnd() * 5)];
        c.fillRect(x + 1, y + 1, 510, 62.5);
        c.fillStyle = '#fff8e76d';
        c.fillRect(x + 1, y + 1, 510, 1);
        for (let i = 0; i < 45; i++) {
          const b = y + 1 + i * 1.38;
          const amp = Math.sin(i * 0.22) * Math.sin((i * Math.PI) / 45) * 10;
          c.strokeStyle = rnd() < 0.5 ? '#784e3010' : '#a87a4d10';
          c.lineWidth = 0.4 + rnd() * 1.2;
          c.beginPath();
          c.moveTo(x + 1, b);
          c.bezierCurveTo(x + 126, b + amp, x + 380, b - amp * 0.84, x + 510, b);
          c.stroke();
        }
        for (let i = 0; i < 74; i++) {
          c.fillStyle = rnd() < 0.5 ? '#efd8b424' : '#58260f0a';
          c.fillRect(x + rnd() * 437, y + 2 + 61 * rnd(), rnd() * 72, 0.72);
        }
      }
    }
  });
  map.wrapS = T.RepeatWrapping;
  map.wrapT = T.RepeatWrapping;
  map.repeat.set(2.26, 3.34);
  const normal = texture('wood_table_001_nor_gl_1k.jpg', false);
  normal.repeat.copy(map.repeat);
  return new T.MeshStandardMaterial({
    map,
    normalMap: normal,
    normalScale: new T.Vector2(0.14, 0.19),
    roughness: 0.61,
  });
}
function plaster() {
  const n = texture('rough_plaster_03_nor_gl_1k.jpg', false);
  n.repeat.set(3.34, 1);
  return new T.MeshStandardMaterial({ normalMap: n, normalScale: new T.Vector2(0.17, 0.17), roughness: 0.96 });
}
// A small collection of surfaces shared by both floors. Keeping colour separate
// from weave and grain lets each preset tint the actual materials as a set.
export class HomeMaterials {
  readonly a = new Atmosphere();
  readonly floor = boards();
  readonly wall = plaster();
  readonly trim = std('#315951');
  readonly oak = std('#a87a5c');
  readonly weave = weave();
  readonly fabric = new T.MeshStandardMaterial({ map: this.weave, roughness: 0.94 });
  readonly accent = this.fabric.clone();
  readonly flax = new T.MeshStandardMaterial({ map: this.weave, color: '#ffefdb', roughness: 0.93 });
  readonly lamp = basic('#ffdfa5');
  readonly warm = basic('#fff6ce');
  readonly metal = new T.MeshStandardMaterial({ color: '#ce9d60', metalness: 0.29, roughness: 0.34 });
  private glass = new HomeGlass();
  private surfaces = surfaces(this.floor, this.wall);
  private last = -1;
  private readonly hemi = new T.HemisphereLight();
  private readonly sun = new T.DirectionalLight();
  private readonly skyColor = new T.Color();
  private readonly sunset = new T.Color('#ffae78');
  private readonly morning = new T.Color('#fff6dc');
  private readonly moon = new T.Color('#98bbfd');
  private readonly effects: ((a: Atmosphere, t: number) => void)[] = [];
  constructor(scene: T.Scene) {
    scene.add(this.hemi, this.sun, this.sun.target);
    this.sun.shadow.mapSize.set(1536, 1536);
    Object.assign(this.sun.shadow.camera, { left: -10, right: 10, top: 9, bottom: -9, near: 0.2, far: 41 });
    this.sun.shadow.camera.updateProjectionMatrix();
    this.sun.shadow.bias = -0.00025;
    this.sun.shadow.normalBias = 0.026;
  }
  update(s: Save, t: number, x: number) {
    const { a } = this;
    a.update(s, t);
    if (s.homeFinish !== this.last) {
      this.last = s.homeFinish;
      const tones = palette[this.last];
      [this.wall, this.trim, this.fabric, this.accent, this.floor, this.oak].forEach((m, i) => m.color.set(tones[i]));
    }
    this.surfaces(s);
    this.glass.update(t, a.rain);
    const q = a.tones;
    this.skyColor.copy(this.moon).lerp(this.sunset, q.y).lerp(this.morning, q.x);
    const level = 0.15 + 1.5 * a.daylight + 0.48 * a.lamp;
    this.hemi.intensity = 0.65 + 0.56 * a.lamp + 0.53 * a.daylight;
    this.hemi.color.set('#c8dcff').lerp(this.morning, 0.28 + 0.48 * a.lamp);
    this.hemi.groundColor.set('#bb7c5d').lerp(this.morning, 0.34 * a.lamp);
    this.sun.intensity = level;
    this.sun.castShadow = !!detail(s.quality);
    this.sun.color.copy(this.skyColor).lerp(a.light, 0.19 * a.lamp);
    // Snap the shadow focus to small zones to avoid shimmering during walks.
    const f = 4 * Math.round(x / 4);
      const h = floorY(f);
    this.sun.position.set(f - 7, h + 12, -14);
    this.sun.target.position.set(f, h, 0);
    this.lamp.color.copy(a.light).multiplyScalar(0.2 + 1.59 * a.lamp);
    this.warm.color
      .set('#fff5df')
      .lerp(a.light, 0.29)
      .multiplyScalar(0.29 + 1.14 * a.lamp);
    for (const effect of this.effects) effect(a, t);
  }
  tick(f: (a: Atmosphere, t: number) => void) {
    this.effects.push(f);
  }

  // Pleated curtains have folded fronts and backs and a small breeze at the hem.
  window(g: T.Object3D, x: number, z: number, w: number, h: number, balcony = false) {
    const sideDrape = (side: number) => {
      const cloth = new T.PlaneGeometry(1, h, 142, 10);
      const p = cloth.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const a = (p.getX(i) + 0.5) * Math.PI * 26;
        const v = p.getY(i) / h + 0.5;
        p.setZ(i, (0.076 + 0.023 * (1 - v)) * Math.sin(a) + 0.022 * Math.cos(a * 2.04));
        p.setY(i, p.getY(i) + (1 - v) * 0.028 * Math.cos(a + 0.33));
      }
      cloth.computeVertexNormals();
      const mat = this.fabric.clone();
      mat.side = T.DoubleSide;
      const panel = new T.Mesh(cloth, mat);
      g.add(panel);
      panel.castShadow = true;
      panel.receiveShadow = true;
      const lining = panel.clone();
      const sheet = this.flax.clone();
      sheet.side = T.DoubleSide;
      sheet.transparent = true;
      sheet.opacity = 0.42;
      sheet.depthWrite = false;
      lining.material = sheet;
      lining.castShadow = false;
      g.add(lining);
      this.tick((a, t) => {
        const open = balcony ? 0 : a.curtain;
        const wind = Math.sin(t * 1.6 + side * x) + 0.24 * Math.sin(t * 3.82);
        const spread = 0.49 + (w * 0.5 - 0.48) * open;
        const swish = 0.093 * wind * (1 - open);
        mat.color.copy(this.fabric.color).lerp(this.flax.color, 0.25);
        panel.scale.x = spread;
        panel.scale.z = balcony ? 1 : 0.47;
        lining.scale.z = balcony ? 1 : 0.37;
        panel.position.set(x + side * (w - spread) * 0.5, h * 0.5 + 0.084, balcony ? z + 0.107 : z + 0.004);
        panel.rotation.z = swish * 0.089;
        lining.scale.x = Math.min(w * 0.51, spread + 0.25 + swish);
        lining.position.set(x + side * (w - lining.scale.x) * 0.5, h * 0.5 + 0.082, balcony ? z - 0.082 : z - 0.083);
        lining.rotation.z = -swish * 0.18;
        lining.rotation.x = swish * 0.055;
      });
    };
    sideDrape(-1);
    sideDrape(1);
    box(g, this.oak, x, h + 0.147, z + 0.033, w + 0.013, 0.239, 0.39);
    box(g, this.lamp, x, h + 0.032, z + 0.218, w - 0.086, 0.014, 0.013);
    if (balcony) {
      for (const side of [-1, 1]) this.glass.pane(g, x + side * 2.228, z - 0.207, 1.644, 2.786, 0.948);
      return;
    }
    this.glass.pane(g, x, z - 0.203, w, h - 0.096, x < 20 ? 0.805 : 0.94);
    // Feathered pattern of the actual mullions on the wood floor.
    const pattern = paint(768, 400, (c, width, height) => {
      const gradient = c.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, '#ffffff00');
      gradient.addColorStop(0.17, '#ffffffce');
      gradient.addColorStop(0.84, '#ffffff50');
      gradient.addColorStop(1, '#ffffff00');
      c.globalAlpha = 0.96;
      c.shadowColor = '#fff7cf';
      c.shadowBlur = 9;
      c.fillStyle = gradient;
      for (let i = 0; i < 6; i++) {
        c.save();
        c.transform(1, 0, 0.21, 1, 60, 0);
        const k = (width - 151) / 6;
        c.fillRect(i * k, 0, k - 6, height);
        c.restore();
      }
    });
    const sweep = new T.Mesh(
      new T.PlaneGeometry(w, 4.9),
      new T.MeshBasicMaterial({ map: pattern, transparent: true, depthWrite: false, blending: T.AdditiveBlending }),
    );
    sweep.rotation.x = -Math.PI / 2;
    sweep.position.set(x + 0.17, 0.022, z + 2.28);
    g.add(sweep);
    this.tick((a) => {
      sweep.material.color.copy(this.skyColor);
      sweep.material.opacity = (0.048 + 0.55 * a.daylight) * (1 - a.curtain);
      sweep.scale.x = 1 - a.curtain * 0.84;
      sweep.visible = sweep.material.opacity > 0.005;
    });
  }
  // Raked light at the ceiling edge and the baseboard.
  cove(g: T.Object3D, x: number, z: number, w: number, yaw: number) {
    const o = new T.Group();
    o.position.set(x, 0, z);
    o.rotation.y = yaw;
    g.add(o);
    box(o, this.oak, 0, 3.637, 0.041, w, 0.18, 0.116);
    box(o, this.metal, 0, 3.538, 0.04, w, 0.023, 0.111);
    box(o, this.lamp, 0, 3.505, 0.047, w - 0.04, 0.031, 0.035);
    box(o, this.trim, 0, 0.087, 0.048, w, 0.174, 0.091);
    const halo = blob(o, '#ffcca0', w * 1.21, 1.47, 0.35, true);
    halo.position.set(0, 3.494, 0.02);
    halo.rotation.x = 0;
    this.tick((a) => {
      halo.material.opacity = 0.56 * a.lamp;
      halo.material.color.copy(a.light);
    });
    return o;
  }
}
