import { wildlife } from './wildlife';
import { altitude, datum } from './relief';
import { shore } from './river-ground';
import * as T from 'three';
import { Actor } from './game';
import { moves } from './combat';
import { eye, point, trace, clamp } from './world';
import { gradient } from './materials';

const disc = gradient();

const bands = 42;
// Ground warning is clipped by the same walls as the hit test.
export class Danger {
  root = new T.Group();
  strip = new T.BufferGeometry();
  pos = new T.BufferAttribute(new Float32Array((bands + 1) * 9), 3);
  mat = new T.MeshBasicMaterial({
    color: 0xffab48,
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    vertexColors: true,
    blending: T.AdditiveBlending,
  });
  flare = new T.Sprite(new T.SpriteMaterial({ map: disc, blending: T.AdditiveBlending, depthWrite: false }));
  constructor(scene: T.Scene) {
    const indices = [];
    const c = [];
    for (let i = 0; i <= bands; i++) {
      const k = i * 3;
      c.push(0.07, 0.07, 0.07, 0.31, 0.31, 0.31, 1, 1, 1);
      if (i < bands) indices.push(k, k + 1, k + 4, k, k + 4, k + 3, k + 1, k + 2, k + 5, k + 1, k + 5, k + 4);
    }
    this.strip.setAttribute('position', this.pos);
    this.strip.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    this.strip.setIndex(indices);
    const mesh = new T.Mesh(this.strip, this.mat);
    mesh.frustumCulled = false;
    this.root.add(mesh, this.flare);
    scene.add(this.root);
    this.root.visible = false;
  }
  update(a: Actor) {
    const m = moves[a.tech];
    const t = clamp(a.elapsed / m.wind, 0, 1);
    const left = m.wind - a.elapsed;
    const active = left < 0.25 && !m.red;
    const col = m.red ? 0xff2916 : active ? 0x8cfbff : 0xffab48;
    this.mat.color.setHex(col);
    this.mat.opacity = 0.34 + 0.55 * t;
    this.flare.material.color.setHex(col);
    this.flare.position.set(a.x, altitude(a) + (a.wild ? wildlife[a.wild].height * 0.72 : a.boss ? 2.15 : 1.26), a.z);
    this.flare.scale.setScalar(active ? 1.54 : 0.22 + t * 0.63);
    const step = m.step * clamp(left / Math.min(0.34, m.wind * 0.42), 0, 1);
    const start = eye(a, 0.55);
    for (let i = 0; i <= bands; i++) {
      const theta = a.yaw + m.arc * ((2 * i) / bands - 1);
      const x = Math.sin(theta);
      const z = -Math.cos(theta);
      const d = m.reach + step * Math.max(0.1, Math.cos(theta - a.yaw));
      const p = point(a.x + x * d, a.z + z * d, start.y);
      const r = d * trace(start, p);
      const set = (n: number, k: number) => {
        const u = a.x + x * k;
        const v = a.z + z * k;
        const y = Math.abs(a.y - shore(a.z, a.x)) < 0.08 ? shore(v, u) : a.y;
        this.pos.setXYZ(i * 3 + n, u, y + datum(u, v) + 0.065, v);
      };
      set(0, 0.05);
      set(1, r - 0.095);
      set(2, r);
    }
    this.pos.needsUpdate = true;
    this.root.visible = true;
  }
  dispose() {
    this.root.removeFromParent();
    this.strip.dispose();
    this.mat.dispose();
    this.flare.material.dispose();
  }
}
