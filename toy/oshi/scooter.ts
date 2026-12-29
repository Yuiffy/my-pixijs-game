import { detail } from './mobile-profile';
import { datum } from './relief';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons';
import type { Game } from './game';
import { kit } from './equipment';
import { basic, blob, sign } from './materials';
import { garage, road } from './mobility';
import { Point, range, visible } from './world';

const pi = Math.PI;
const ink = '#18242c';
const rubber = '#15191c';
const rim = '#a2aeb3';
const cream = '#f7eed2';
const red = '#ff3025';
export function tire() {
  const { add, done } = kit();
  add(new T.TorusGeometry(0.184, 0.064, 9, 29).rotateY(pi / 2), rubber, 0, 0, 0);
  add(new T.TorusGeometry(0.142, 0.023, 7, 24).rotateY(pi / 2), rim, 0, 0, 0);
  add(new T.CylinderGeometry(0.078, 0.078, 0.149, 17).rotateZ(pi / 2), ink, 0, 0, 0);
  for (let j = 0; j < 6; j++) add(new T.BoxGeometry(0.029, 0.034, 0.278).rotateX((j * pi) / 6), rim, 0, 0, 0);
  return done();
}
export function frame(color: string) {
  const { add, done, panel } = kit();
  const rod = (c: string, r: number, a: number[], b: number[]) => {
    const start = new T.Vector3(...a);
    const end = new T.Vector3(...b);
    const center = start.clone().lerp(end, 0.5);
    const shape = new T.CylinderGeometry(r, r, start.distanceTo(end), 9);
    shape.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), end.sub(start).normalize()),
    );
    add(shape, c, center.x, center.y, center.z);
  };
  panel(ink, 0, 0.286, 0.08, 0.45, 0.21, 0.96, 0.06);
  panel(color, 0, 0.325, 0.091, 0.462, 0.114, 1.061, 0.039);
  panel(ink, 0, 0.4, 0.216, 0.429, 0.053, 0.531, 0.02);
  panel(color, 0, 0.539, -0.288, 0.442, 0.402, 0.78, 0.118);
  panel(cream, 0, 0.57, -0.342, 0.451, 0.13, 0.66, 0.043);
  panel(ink, 0, 0.745, -0.242, 0.462, 0.152, 0.768, 0.074);
  panel('#563f37', 0, 0.768, -0.24, 0.463, 0.12, 0.763, 0.06);
  panel(ink, 0, 0.517, -0.708, 0.319, 0.269, 0.104, 0.049);
  panel(red, 0, 0.581, -0.762, 0.282, 0.064, 0.04, 0.017, true);
  add(new RoundedBoxGeometry(0.464, 0.684, 0.143, 2, 0.052).rotateX(-0.19), color, 0, 0.657, 0.47);
  add(new RoundedBoxGeometry(0.379, 0.529, 0.106, 2, 0.038).rotateX(-0.19), cream, 0, 0.671, 0.559);
  for (const side of [-1, 1]) {
    rod(ink, 0.033, [side * 0.081, 0.246, 0.61], [side * 0.08, 0.994, 0.369]);
    rod(rim, 0.026, [side * 0.09, 0.248, -0.6], [side * 0.146, 0.499, -0.256]);
    rod(rim, 0.029, [side * 0.117, 0.254, -0.59], [side * 0.15, 0.553, -0.652]);
    rod(ink, 0.02, [side * 0.233, 1.054, 0.384], [side * 0.371, 1.3, 0.385]);
    add(new T.SphereGeometry(0.088, 13, 8).scale(1, 0.81, 0.27), ink, side * 0.372, 1.31, 0.383);
    add(new T.SphereGeometry(0.074, 11, 6).scale(1, 0.81, 0.16), '#88b1bc', side * 0.372, 1.31, 0.367);
    rod(rubber, 0.034, [side * 0.229, 1.081, 0.348], [side * 0.424, 1.081, 0.321]);
    panel('#ff7b29', side * 0.175, 0.896, 0.527, 0.044, 0.112, 0.046, 0.017, true);
  }
  rod(rim, 0.032, [-0.306, 1.081, 0.36], [0.306, 1.081, 0.36]);
  panel(color, 0, 1.057, 0.417, 0.366, 0.216, 0.261, 0.084);
  add(new T.CylinderGeometry(0.097, 0.1, 0.087, 16).rotateX(pi / 2), rim, 0, 1.071, 0.525);
  add(new T.CylinderGeometry(0.082, 0.082, 0.017, 16).rotateX(pi / 2), '#fcffff', 0, 1.071, 0.574, true);
  panel('#37f2eb', 0, 1.149, 0.372, 0.127, 0.029, 0.055, 0.014, true);
  return done();
}
export class Bikes {
  models = garage().rides.map(() => new T.Group());
  wheels: T.Group[][] = [];
  beam: T.Mesh;
  lamp = new T.PointLight('#e6f9ff', 0, 10, 1.15);
  constructor(scene: T.Scene) {
    const colors = ['#59bead', '#efaf41', '#cf4233', '#bbc7c7'].map(frame);
    const wheel = tire();
    const plate = basic('#eaffee', sign('五星街', '#164649', '#b3ffcd', 256, 98));
    this.beam = blob(scene, '#beedff', 3.1, 7, 0.53, true);
    this.beam.visible = false;
    scene.add(this.lamp);
    for (let i = 0; i < this.models.length; i++) {
      const g = this.models[i];
      const bike = colors[i % colors.length].clone();
      g.add(bike);
      scene.add(g);
      const tag = new T.Mesh(new T.PlaneGeometry(0.252, 0.099), plate);
      tag.position.set(0, 0.466, -0.764);
      tag.rotation.y = pi;
      g.add(tag);
      const pair = [wheel.clone(), wheel.clone()];
      this.wheels.push(pair);
      pair.forEach((w, j) => {
        w.position.set(0, 0.249, j === 0 ? 0.61 : -0.6);
        g.add(w);
      });
      blob(g, '#030913', 1.72, 3.15, 0.9).position.y = 0.028;
      g.visible = false;
    }
  }
  update(g: Game, mark: (p: Point, y: number, text: string, cls: string) => void) {
    this.beam.visible = false;
    this.lamp.intensity = 0;
    g.mob.rides.forEach((v) => {
      const item = this.models[v.id];
      const r = range(g.player, v);
      item.visible = !g.dream && r < 45;
      if (!item.visible) return;
      const here = v.id === g.mob.index;
      const pos = here ? g.player : v;
      item.position.set(pos.x, pos.y, pos.z);
      const dz = -Math.cos(v.yaw) * 0.6;
      const dx = Math.sin(v.yaw) * 0.6;
      const tread = (s:number) => {
        const x = pos.x + dx * s;
        const z = pos.z + dz * s;
        return road(x, z, pos.y) + datum(x, z);
      };
      const pitch = Math.atan2(tread(-1) - tread(1), 1.2);
      item.rotation.set(pitch, pi - v.yaw, here ? g.mob.lean : -0.074, 'YXZ');
      this.wheels[v.id].forEach((w) => {
        w.rotation.x = v.wheels;
      });
      if (here) {
        const x = Math.sin(v.yaw);
        const z = -Math.cos(v.yaw);
        this.beam.rotation.set(pitch - pi * 0.5, pi - v.yaw, 0, 'YXZ');
        this.beam.visible = true;
        const probe = road(pos.x + 3.14 * x, pos.z + 3.14 * z, pos.y - 3.14 * Math.tan(pitch));
        this.beam.position.set(pos.x + 3.14 * x, probe + 0.049, pos.z + 3.14 * z);
        this.lamp.intensity = detail(g.save.quality) ? 6 : 0;
        this.lamp.position.set(pos.x + x * 1.6, pos.y + 1.02, pos.z + z * 1.6);
      } else if (v.power > 0 && g.mob.index < 0 && r < 14 && visible(g.player, v)) mark(v, 1.57, 'H · 小电驴', 'scoot');
    });
  }
}
