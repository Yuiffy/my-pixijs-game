import * as T from 'three';
import { Game } from './game';
import { basic, box, std, blob, sign } from './materials';
import { range, clamp, Point } from './world';
import { beacon, label, inTransit } from './courier';

const pi = Math.PI;
const paint = '#ff8054';

export class Drone {
  root = new T.Group();
  body = new T.Group();
  cargo = new T.Group();
  beacon = new T.Group();
  cable = new T.Group();
  rotors: T.Group[] = [];
  constructor(scene: T.Scene) {
    const { root, body, cargo, beacon: target, cable } = this;
    scene.add(root);
    root.add(body, cargo, target, cable);
    root.visible = false;
    const black = std('#15212c');
    const orange = std('#e55229');
    const white = std('#e3e7e9');
    const glow = basic('#ffb27e');
    const led = basic('#58e7fd');
    const tag = basic('#ffffff', sign('五星夜运', '#fff6d6', '#da3319', 384, 128));
    box(body, black, 0, 0.08, 0, 1.36, 0.47, 0.68);
    box(body, orange, 0, 0.21, 0, 1.4, 0.31, 0.75);
    box(body, white, 0, 0.388, 0, 0.8, 0.08, 0.65);
    box(body, black, 0, -0.23, 0, 0.46, 0.27, 0.39);
    box(body, led, 0, -0.22, 0.21, 0.19, 0.08, 0.05);
    box(cargo, orange, 0, 0.58, 0, 1.46, 1.02, 1.04);
    box(cargo, black, 0, 1.06, 0, 1.49, 0.146, 1.08);
    box(cargo, white, 0, 0.956, 0, 1.48, 0.074, 1.07);
    box(cargo, glow, 0, 0.17, 0, 1.48, 0.063, 1.08);
    for (const i of [-1, 1]) {
      box(body, tag, 0, 0.186, i * 0.38, 0.78, 0.23, 0.01).rotation.y = i < 0 ? pi : 0;
      box(cargo, tag, 0, 0.58, i * 0.525, 0.91, 0.32, 0.012).rotation.y = i < 0 ? pi : 0;
      box(body, black, 0.49 * i, -0.25, 0, 0.05, 0.53, 0.06);
      box(body, black, 0.49 * i, -0.518, 0, 0.06, 0.06, 1.18);
      box(body, glow, 0.503 * i, -0.52, 0, 0.065, 0.065, 0.26);
      box(cargo, black, 0.57 * i, 0.582, 0, 0.135, 1.17, 1.12);
      box(cargo, white, 0.74 * i, 0.48, 0, 0.026, 0.21, 0.53);
      for (const j of [-1, 1]) {
        const arm = new T.Group();
        arm.rotation.y = Math.atan2(i * 1.27, j * 0.86);
        body.add(arm);
        box(arm, black, 0, 0.09, 0.835, 0.162, 0.148, 1.5);
        box(arm, orange, 0, 0.09, 1.4, 0.172, 0.156, 0.085);
        const rotor = new T.Group();
        rotor.position.set(i * 1.27, 0.354, j * 0.86);
        body.add(rotor);
        this.rotors.push(rotor);
        box(rotor, black, 0, -0.146, 0, 0.23, 0.31, 0.26);
        box(rotor, j > 0 ? led : glow, 0, -0.306, 0, 0.19, 0.065, 0.212);
        box(rotor, black, 0, 0.047, 0, 0.11, 0.037, 1.33);
        box(rotor, white, 0, 0.048, 0, 1.28, 0.033, 0.09);
        const blur = new T.Mesh(
          new T.CircleGeometry(0.66, 28),
          new T.MeshBasicMaterial({
            transparent: true,
            color: 0xc6ecff,
            depthWrite: false,
            opacity: 0.13,
            side: T.DoubleSide,
          }),
        );
        blur.rotation.x = pi / 2;
        rotor.add(blur);
        box(cable, black, 0.44 * i, 0, 0.25 * j, 0.011, 1, 0.011);
      }
    }
    const band = new T.Mesh(
      new T.RingGeometry(2.41, 2.54, 56),
      new T.MeshBasicMaterial({
        color: paint,
        side: T.DoubleSide,
        transparent: true,
        opacity: 0.94,
        depthWrite: false,
      }),
    );
    band.rotation.x = -pi / 2;
    target.add(band);
    blob(target, paint, 6.8, 6.8, 0.74, true);
    for (let i = 0; i < 12; i++) {
      const f = (i * pi) / 6;
      box(target, glow, Math.sin(f) * 2.63, 0.08, Math.cos(f) * 2.63, 0.23, 0.097, 0.072).rotation.y = f;
    }
    const column = new T.Mesh(
      new T.CylinderGeometry(0.33, 1.5, 12, 32, 1, true),
      new T.MeshBasicMaterial({
        transparent: true,
        side: T.DoubleSide,
        depthWrite: false,
        blending: T.AdditiveBlending,
        color: paint,
        opacity: 0.135,
      }),
    );
    column.position.y = 6;
    target.add(column);
  }
  update(g: Game, mark: (p: Point, h: number, html: string, cls: string) => void) {
    const { root, body, cargo, cable, beacon: target } = this;
    const d = g.parcel;
    const p = beacon(g);
    const visible = inTransit(g);
    const t = g.time - d.landing;
    root.visible = visible;
    if (p && range(p, g.player) < 92) mark(p, d.stage === 'stolen' ? 3.12 : 2.53, `✦ ${label(g)}\u3000${Math.round(range(p, g.player))} m`, 'drop');
    if (!visible) return;
    root.position.set(d.drop.x, d.drop.y, d.drop.z);
    const x = -(Math.max(0, -t - 6) ** 2) * 0.64 + Math.max(0, t - 1.1) ** 2;
    const y = 6.25 + Math.max(0, -t - 5) * 2.5 + Math.max(0, t - 0.48) ** 2 * 1.46 + Math.sin(t * 4) * 0.05;
    const z = x * 0.23;
    body.position.set(x, y, z);
    body.rotation.set(0.04 * Math.sin(t * 5), t * 0.28, -0.11 * Math.cos(t * 0.78));
    body.visible = t < 6;
    this.rotors.forEach((r, i) => {
      r.rotation.y = g.time * 47 * (i % 2 ? 1 : -1);
    });
    const height = y - 1.86;
    const offset = height * clamp(-t / 5, 0, 1);
    cargo.position.set(x < 0 ? x : 0, offset, z < 0 ? z : 0);
    cable.visible = t < 0;
    cable.position.set(x, (y + offset + 1) / 2, z);
    cable.scale.y = y - offset - 1;
    target.position.y = 0.048;
    target.rotation.y = g.time * 0.54;
    target.scale.z = 0.94 + Math.sin(g.time * 4) * 0.056;
    target.scale.x = target.scale.z;
  }
}
