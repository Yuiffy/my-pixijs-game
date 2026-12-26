import { datum } from './relief';
import * as T from 'three';
import type { Event } from './game';
import { clamp } from './world';

const tau = Math.PI * 2;
const limit = 256;
export class Sparks {
  mesh: T.InstancedMesh;
  dummy = new T.Object3D();
  queue: { p: T.Vector3; v: T.Vector3; life: number; color: T.Color }[] = [];
  constructor(scene: T.Scene) {
    const mat = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending });
    const mesh = new T.InstancedMesh(new T.OctahedronGeometry(1), mat, limit);
    this.mesh = mesh;
    mesh.frustumCulled = false;
    mesh.count = 0;
    scene.add(mesh);
  }
  spawn(e: Event, contacts?: T.Vector3[]) {
    const field = e.type === 'tape' || e.type === 'lime' || e.type === 'carrot' || e.type === 'clock' || e.type === 'tide' || e.type === 'petal';
    const reward = e.type === 'thunder' || e.type === 'jackpot';
    const big = field || reward ||
      e.type === 'plunge' ||
      e.type === 'counter' ||
      e.type === 'burst' ||
      e.type === 'art' ||
      e.type === 'parry' ||
      e.type === 'break' ||
      e.type === 'boom';
    if (!big && e.type !== 'hit' && e.type !== 'pick' && e.type !== 'trait' && e.type !== 'keycap') return;
    for (let i = 0; i < (big ? 33 : 12); i++) {
      const theta = Math.random() * tau;
      const speed = 1.45 + Math.random() * (big ? 6 : 3.4);
      const a = Math.sin(theta);
      const b = Math.cos(theta);
      // Redistribute the same 33 particles. Two thirds fan out at the physical
      // contact points while the rest mark the centre of the area hit.
      const reach = field ? (e.radius ?? 1) * (0.72 + 0.28 * Math.random()) : 0.31;
      const tip = contacts?.length && i % 3 !== 0 ? contacts[((i % 3) - 1) % contacts.length] : null;
      const along = e.tape ? ((i / 32) * 2 - 1) * (e.radius ?? 1) : 0;
      const p = tip
        ? new T.Vector3(tip.x + a * 0.032, tip.y + Math.random() * 0.047, tip.z + b * 0.032)
        : new T.Vector3(
            e.p.x + (e.tape ? along * e.tape.dx : a * reach),
            e.p.y + (field || e.type === 'plunge' || e.type === 'keycap' ? 0.05 : 0.9) + Math.random() * 0.51,
            e.p.z + (e.tape ? along * e.tape.dz : b * reach),
          );
      const v = new T.Vector3(a * speed, tip ? 1.1 + Math.random() * 5.1 : (Math.random() - 0.27) * 7, b * speed);
      const color = new T.Color(
        field || reward || e.type === 'trait' || e.type === 'art' || e.type === 'plunge' || e.type === 'keycap'
          ? e.color
          : e.type === 'parry'
            ? '#92f9ff'
            : i % 3 === 0
              ? '#fffcec'
              : '#ffad30',
      );
      if (tip && i % 2 === 0) color.set('#ffd274');
      this.queue.push({ p, v, life: 0.23 + Math.random() * 0.28, color });
    }
  }
  step(dt: number) {
    let count = 0;
    for (const s of this.queue) {
      s.life -= dt;
      if (s.life <= 0 || count >= limit) continue;
      s.v.y -= dt * 15;
      s.p.addScaledVector(s.v, dt);
      const t = clamp(s.life * 4, 0, 1);
      this.dummy.position.copy(s.p);
      this.dummy.scale.set(0.012 * t, 0.012 * t, 0.055 * t * s.v.length());
      this.dummy.lookAt(s.p.x + s.v.x, s.p.y + s.v.y, s.p.z + s.v.z);
      this.dummy.position.y += datum(s.p.x, s.p.z);
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(count, this.dummy.matrix);
      this.mesh.setColorAt(count, s.color);
      this.queue[count++] = s;
    }
    this.queue.length = count;
    this.mesh.count = count;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
}
