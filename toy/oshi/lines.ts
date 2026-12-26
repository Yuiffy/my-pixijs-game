import { altitude } from './relief';
import * as T from 'three';
import type { Game } from './game';
import { point, Point, range, visible } from './world';
import { basic, blob, std, sign, box } from './materials';
import { track, zips } from './zip';
import { kit } from './equipment';

const pi = Math.PI;
export class Lines {
  trolley = new T.Group();
  spans = new T.Group();
  private cableFade = { value: 5.8 };
  constructor(scene: T.Scene) {
    const { add, done } = kit();
    const iron = '#344450';
    const wire = 0.031;
    const bead = 0.065;
    const amber = '#f9a648';
    for (let i = 0; i < zips.length; i++) {
      const s = zips[i];
      const nodes = [];
      for (let j = 0; j <= 28; j++) {
        const q = track(i, j / 28);
        nodes.push(new T.Vector3(q.x, altitude(q) + 1.91, q.z));
      }
      const path = new T.CatmullRomCurve3(nodes);
      add(new T.TubeGeometry(path, 44, wire, 6, false), iron, 0, 0, 0);
      for (let j = 1; j < 11; j++) {
        const p = path.getPoint(j / 11);
        add(new T.SphereGeometry(bead, 8, 5), amber, p.x, p.y, p.z, true);
      }
      for (const j of [0, 1]) {
        const q = j ? s.end : s;
        const h = j ? 2.28 : 3.95;
        const stand = new T.Group();
        stand.position.set(q.x, altitude(q), q.z);
        stand.rotation.y = pi - s.heading;
        this.spans.add(stand);
        const posts = kit();
        for (const d of [-1, 1]) {
          posts.add(new T.CylinderGeometry(0.086, 0.111, h + 0.22, 10), iron, d * 1.04, h * 0.5, 0);
          posts.add(new T.CylinderGeometry(0.114, 0.113, 0.55, 8), amber, d * 1.04, 0.52, 0, true);
        }
        stand.add(posts.done());
        box(stand, std(iron), 0, h + 0.111, 0, 2.34, 0.2, 0.26);
        if (j === 0) {
          const label = basic('#fff', sign(`滑索\u3000→\u3000${s.name}`, '#ffe89d', '#203143', 512, 107));
          for (const f of [-1, 1]) {
            const board = new T.Mesh(new T.PlaneGeometry(2.75, 0.55), label);
            board.position.set(0, h + 0.43, f * 0.067);
            board.rotation.y = f === 1 ? 0 : pi;
            stand.add(board);
          }
          const paint = new T.Mesh(new T.RingGeometry(1.34, 1.4, 40), basic(amber));
          paint.rotation.x = -pi * 0.5;
          paint.position.y = 0.038;
          stand.add(paint);
          blob(stand, amber, 3.7, 3.7, 0.42, true).position.y = 0.028;
        }
      }
    }
    // Taper each cable towards its centreline near the camera. Opaque
    // materials keep distant spans and reflections in their usual draw order.
    const cables = done();
    for (const part of cables.children) {
      const { material } = part as T.Mesh<T.BufferGeometry, T.Material>;
      material.onBeforeCompile = (shader) => {
        shader.uniforms.cableFade = this.cableFade;
        shader.uniforms.radius = { value: material instanceof T.MeshBasicMaterial ? bead : wire };
        shader.vertexShader = `uniform float cableFade, radius;\n${shader.vertexShader}`.replace(
          '#include <project_vertex>',
          `vec3 edge = normal * radius;
          float depth = -(modelViewMatrix * vec4(transformed - edge, 1.0)).z;
          transformed -= edge * (1.0 - smoothstep(cableFade - 2.1, cableFade, depth));
          #include <project_vertex>`,
        );
      };
    }
    this.spans.add(cables);
    scene.add(this.spans, this.trolley);
    const metal = std(iron);
    const led = basic(amber);
    box(this.trolley, metal, 0, 1.91, 0, 0.167, 0.227, 0.31);
    box(this.trolley, led, 0, 1.868, 0, 0.188, 0.074, 0.268);
    box(this.trolley, metal, 0, 1.77, 0, 0.57, 0.049, 0.057);
    for (const x of [-1, 1]) box(this.trolley, led, x * 0.19, 1.769, 0, 0.145, 0.053, 0.063);
    this.trolley.visible = false;
  }
  update(g: Game, camera: T.Vector3, mark: (p: Point, h: number, t: string, c: string) => void) {
    const p = g.player;
    this.spans.visible = !g.dream && !g.practice;
    this.trolley.visible = p.zipping;
    if (this.spans.visible) {
      // Keep the cable visible at the trolley while riding a zip line.
      const dx = p.x - camera.x;
      const dz = p.z - camera.z;
      const boom = Math.hypot(dx, dz, altitude(p) + 1.4 - camera.y);
      this.cableFade.value = p.zipping ? 3.9 : Math.max(4, boom + 1.45);
      for (let i = 0; i < 2 * zips.length; i++) {
        const stand = this.spans.children[i];
        const v = stand.position;
        const x = v.x - camera.x;
        const z = v.z - camera.z;
        const t = (x * dx + z * dz) / Math.max(0.01, dx * dx + dz * dz);
        stand.visible =
          t < -0.08 ||
          t > 0.94 ||
          Math.hypot(x - t * dx, z - t * dz) > 1.39 ||
          Math.abs(camera.y - v.y - 2.1) > 3.4;
      }
    }
    if (p.zipping) {
      this.trolley.position.set(p.x, p.y, p.z);
      this.trolley.rotation.y = pi - p.yaw;
    } else if (this.spans.visible && !p.riding) {
      for (const s of zips) if (p.y > 2.8 && range(p, s) < 17 && visible(p, s)) mark(point(s.x, s.z, s.y), 2.06, `H · 滑往${s.name}`, 'goal');
    }
  }
}
