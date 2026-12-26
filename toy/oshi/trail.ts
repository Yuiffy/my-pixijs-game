import { altitude } from './relief';
import * as T from 'three';
import type { Game } from './game';
import { angle, dist, Point, range } from './world';
import { paint } from './materials';

// One instanced draw for the visible part of the walking route. The depth buffer hides arrows behind walls.
export class Trail {
  matrix = new T.Object3D();
  last: Point[] | null = null;
  mesh: T.InstancedMesh<T.PlaneGeometry, T.MeshBasicMaterial>;
  constructor(scene: T.Scene) {
    const map = paint(128, 128, (c) => {
      c.beginPath();
      c.moveTo(64, 21);
      c.lineTo(113, 69);
      c.lineTo(113, 98);
      c.lineTo(64, 61);
      c.lineTo(15, 98);
      c.lineTo(15, 69);
      c.closePath();
      c.shadowColor = '#091b26';
      c.shadowBlur = 12;
      c.lineWidth = 5;
      c.strokeStyle = '#052230';
      c.stroke();
      c.fillStyle = '#ffffff';
      c.fill();
    });
    const mat = new T.MeshBasicMaterial({
      map,
      transparent: true,
      opacity: 0.87,
      color: '#ffe37f',
      depthWrite: false,
    });
    this.mesh = new T.InstancedMesh(new T.PlaneGeometry(0.94, 1.13).rotateX(-Math.PI / 2), mat, 21);
    this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    scene.add(this.mesh);
  }
  update(g: Game, path: Point[]) {
    const { mesh, matrix } = this;
    const t = g.focus;
    mesh.visible =
      !!t && !g.practice && !g.dream && g.mode === 'raid' && g.save.arrows && !g.player.zipping && path.length > 1;
    if (!t || !mesh.visible) return;
    const chase = 'pursuit' in t;
    const evacuation = g.doors.some((d) => range(d, t) < 0.2);
    mesh.material.color.set(chase ? '#ff8395' : evacuation ? '#65ffe2' : '#ffe178');
    mesh.material.opacity = (g.lock >= 0 ? 0.34 : 0.87) + 0.066 * Math.sin(g.time * 5);
    if (path === this.last) return;
    this.last = path;
    let count = 0;
    // Sample from the destination back so the marks stay put as the avatar moves.
    for (let i = 1 + (path.length % 2); i < Math.min(path.length - 1, 43); i += 2) {
      const a = path[i - 1];
      const b = path[i + 1];
      const q = path[i];
      const dy = altitude(b) - altitude(a);
      matrix.position.set(q.x, altitude(q) + (Math.abs(dy) > 0.12 ? 0.226 : 0.078), q.z);
      matrix.rotation.set(Math.atan2(dy, dist(a, b)), -angle(a, b), 0, 'YXZ');
      matrix.scale.setScalar(i > 24 ? 1.32 : 1);
      matrix.updateMatrix();
      mesh.setMatrixAt(count++, matrix.matrix);
    }
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
  }
}
