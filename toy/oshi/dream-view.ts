import * as T from 'three';
import { actor, Game } from './game';
import { Puppet } from './actors';
import { bedroom, soft, tube, disc, night, shell, peach, sky } from './mini-room';
import { basic, blob, std } from './materials';
import { Point, point, range, angle, delta, clamp } from './world';
import { bedside, little, keys, origin, codes } from './mini-plan';
import { Instrument } from './instrument';
import { musicGoal } from './octave';
import { dreamGoal, keyOn } from './dream';

const pi = Math.PI;
function machine(stage: T.Scene) {
  const m = new T.Group();
  stage.add(m);
  const stripe = basic('#6afaff');
  const rubber = std('#151b26');
  tube(m, rubber, 0, 0.57, 0, 2.81, 0.8, 2.76, 64);
  tube(m, shell, 0, 1.09, 0, 2.86, 0.75, 2.95, 64);
  tube(m, stripe, 0, 1.04, 0, 2.934, 0.083, 2.934, 64);
  tube(m, peach, 0, 1.501, 0, 2.54, 0.08, 2.54, 64);
  tube(m, shell, 0, 1.57, 0, 2.4, 0.08, 2.4, 64);
  tube(m, rubber, 0, 1.78, -0.58, 0.83, 0.451);
  tube(m, stripe, 0, 1.84, -0.58, 0.855, 0.11);
  tube(m, shell, 0, 2.041, -0.58, 0.72, 0.15);
  soft(m, rubber, 0, 0.93, 2.788, 1.47, 0.641, 0.589, 0.18);
  for (const s of [-1, 1]) disc(m, stripe, 0.341 * s, 1.01, 3.101, 0.146, 0.145, 0.057);
  const brushes = new T.Group();
  for (const side of [-1, 1]) {
    const w = new T.Group();
    w.position.set(side * 2.33, 0.133, 1.334);
    brushes.add(w);
    for (let i = 0; i < 6; i++) {
      const r = new T.Group();
      r.rotation.y = (pi * i) / 3;
      w.add(r);
      soft(r, rubber, 0, 0, 0.56, 0.15, 0.135, 1.18, 0.061);
      soft(r, stripe, 0, 0, 1.05, 0.17, 0.14, 0.23, 0.04);
    }
    tube(w, night, 0, 0.064, 0, 0.41, 0.22);
  }
  m.add(brushes);
  blob(m, '#0b0b2c', 10, 10, 0.92).position.y = 0.071;
  m.traverse((o) => {
    if (o instanceof T.Mesh && o.material.isMeshStandardMaterial) o.castShadow = true;
  });
  return { m, stripe, brushes };
}
export class Bedroom {
  scene = new T.Scene();
  root = new T.Group();
  gizmos = bedroom(this.root);
  instrument = new Instrument(this.root);
  vacuum = machine(this.scene);
  giant = new Puppet(this.scene, 'sui');
  // The operator's anchor sits on the top of the cushion.
  operator = actor('sui', little(34.07, -8.16, 16.92), -5);
  private gaze = new T.Vector2(0, 0.25);
  usb = new T.Group();
  glow = new T.Group();
  constructor() {
    const { root, scene, usb, glow } = this;
    root.position.x = origin;
    scene.add(root, usb, glow);
    scene.fog = new T.FogExp2('#544264', 0.0063);
    scene.background = new T.Color('#665698');
    scene.add(new T.HemisphereLight('#ffe9d1', '#efb5c4', 1.32));
    const key = new T.DirectionalLight('#ffe2c5', 1.76);
    key.position.set(origin - 16, 68, 27);
    key.target.position.set(origin + 6, 0, -6);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, {
      left: -67,
      right: 67,
      top: 67,
      bottom: -67,
      near: 1,
      far: 149,
    });
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.normalBias = 0.07;
    key.shadow.bias = -0.00019;
    scene.add(key, key.target);
    const back = new T.DirectionalLight('#83acff', 1.15);
    back.position.set(0, 1, -1.8);
    scene.add(back);
    for (const [x, y, z, c, p] of [
      [9, 29, -36, 0x6ad2ff, 580],
      [30, 29, 3, 0xffb9a1, 740],
      [-41, 22, -4, 0xff925a, 390],
      [-11, 44, 13, 0xffcf84, 1450],
    ]) {
      const lamp = new T.PointLight(c, p, 73, 1.83);
      lamp.position.set(origin + x, y, z);
      scene.add(lamp);
    }
    soft(usb, peach, 0, 0.327, 0, 1.69, 0.633, 3.64, 0.24);
    soft(usb, night, 0, 0.336, 2.49, 1.23, 0.402, 1.37, 0.11);
    soft(usb, sky, 0, 0.656, -0.48, 1.13, 0.067, 0.42);
    for (const k of [-1, 1]) soft(usb, shell, k * 0.28, 0.568, 2.55, 0.24, 0.055, 0.53);
    usb.position.set(bedside.x, bedside.y, bedside.z);
    usb.rotation.y = 0.49;
    const base = new T.Mesh(
      new T.RingGeometry(1.36, 1.46, 36),
      new T.MeshBasicMaterial({
        color: '#ffdf7f',
        transparent: true,
        side: T.DoubleSide,
      }),
    );
    base.rotation.x = -pi / 2;
    glow.add(base);
    blob(glow, '#ffd18f', 4.1, 4.1, 0.74, true);
    const diamond = new T.Mesh(new T.OctahedronGeometry(0.37), basic('#fff39f'));
    diamond.scale.y = 1.46;
    diamond.position.y = 1.97;
    glow.add(diamond);
    this.seatGiant();
  }
  private seatGiant() {
    const { giant } = this;
    giant.root.scale.setScalar(24.4);
    giant.indoor = true;
    // Relax the fingers once. The frame update only needs to move the wrists.
    for (const side of [-1, 1]) {
      const hand = `${side === 1 ? 'Left' : 'Right'}Hand`;
      const curl = side === 1 ? 0.24 : 0.17;
      for (const [joint, close] of [
        ['Index', 0.18],
        ['Middle', 0.045],
        ['Ring', -0.078],
        ['Pinky', -0.26],
      ] as const) {
        giant.turn(
          `${hand + joint}1`,
          close * 0.58 - 0.045,
          side * (close * 0.28 - 0.043),
          side * (-close * 0.77 - 0.052),
        );
        giant.turn(`${hand + joint}2`, -curl * 0.62, -side * curl * 0.45, -side * curl * 0.63);
      }
      giant.turn(`${hand}Thumb1`, 0.153, side * 0.085, -side * 0.24);
    }
    giant.yaw = -0.87;
    this.operator.yaw = giant.yaw;
    giant.root.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
  }
  update(
    g: Game,
    dt: number,
    mark: (p: Point, h: number, t: string, cls: string) => void,
    aim = -1,
    bar = -1,
  ) {
    this.instrument.update(g, dt, bar, mark);
    const d = g.dream!;
    const t = g.time;
    const a = g.actors[1];
    const { m, stripe, brushes } = this.vacuum;
    const band = clamp(a.elapsed / (a.duration || 1), 0, 1);
    m.visible = a.act !== 'out';
    m.position.set(a.x, a.y + 0.025, a.z);
    m.rotation.y = pi - a.yaw + (a.tech === 'brush' && a.act === 'light' ? band * 2 * pi : 0);
    m.rotation.x = a.act === 'hurt' ? 0.08 * Math.sin(t * 28) : Math.sin(t * 3) * 0.012;
    if (a.blink > 0) stripe.color.setHex(0xffffff);
    else stripe.color.setHex(a.phase === 2 ? 0xff3322 : a.act === 'heavy' ? 0xffbc47 : 0x62faff);
    brushes.children.forEach((o) => {
      o.rotation.y = t * 13;
    });
    if (this.giant.outdated) {
      this.giant.dispose();
      this.giant = new Puppet(this.scene, 'sui');
      this.seatGiant();
    }
    const z = this.giant;
    const op = this.operator;
    z.update(op, t, Math.max(0.001, dt));
    z.shadow.visible = false;
    z.arm.visible = z.shadow.visible;
    // Offset the bind-pose soles to seat the thighs, leaving room for the
    // little player to pass under the gently swinging shoes.
    z.root.position.y = op.y - 0.8914 * z.root.scale.y;
    const facing = delta(op.yaw, angle(op, g.player));
    // Stop tracking behind the chair, where the signed angle wraps at pi.
    const look = clamp(facing, -0.86, 0.86) * (1 - T.MathUtils.smoothstep(Math.abs(facing), 1.82, 2.81));
    const dip = Math.atan2(34 - g.player.y, range(op, g.player));
    const follow = 1 - Math.exp(-dt * 4);
    this.gaze.x += (look - this.gaze.x) * follow;
    this.gaze.y += (clamp(dip * 0.74 - 0.13, 0.12, 0.53) - this.gaze.y) * follow;
    const breath = Math.sin(t * 1.28);
    z.turn('Head', this.gaze.y + breath * 0.033, -this.gaze.x * 0.81, 0.03 * Math.cos(t));
    z.turn('Spine', 0.154 + breath * 0.007, -this.gaze.x * 0.018);
    for (const s of [-1, 1]) {
      const side = s === 1 ? 'Left' : 'Right';
      z.turn(`${side}UpLeg`, -1.441 + s * 0.018, 0, s * 0.031);
      const swing = 0.061 * Math.sin(t * 1.72 + s * 1.46) + 0.028 * Math.sin(t * 0.62);
      z.turn(`${side}Leg`, 1.396 + s * 0.085 + swing);
      z.turn(`${side}Foot`, 0.02 - s * 0.056 - swing * 0.42);
      z.turn(`${side}Arm`, -0.459 - s * 0.036, -s * 0.283, -s * 0.299);
      z.turn(`${side}ForeArm`, 1.121, -s * 1.092, s * 1.12);
      z.turn(`${side}Hand`, 0.591, -s * 0.351, s * 0.669);
    }
    this.usb.visible = !d.plug && !d.music.race;
    const { lit, prop, stream, bars, lamps } = this.gizmos;
    prop.rotation.x -= dt * (2 + d.gust * 23);
    stream.visible = d.gust > 0.1;
    stream.children.forEach((o, i) => {
      const s = (t * 1.18 + i * 0.17) % 1;
      o.position.x = -7.3 + s * 29;
      o.position.z = -39 + ((i * 3.67) % 8) + 4.98 * s;
      const mat = (o as T.Mesh<T.BoxGeometry, T.MeshBasicMaterial>).material;
      mat.opacity = d.gust * (1 - s) * 0.55;
    });
    bars.children.forEach((o, i) => {
      o.scale.y = 0.46 + Math.sin(t * 2 + i * 1.3) ** 2 * 1.23 + Math.sin(t + i * 0.39) * 0.46;
    });
    lit.forEach(({ mat, cap, glyph }, i) => {
      const on = keyOn(d, i);
      lamps[i].visible = on;
      mat.color.setHex(on ? 0x44efac : 0xffb94e);
      mat.color.multiplyScalar(on ? 1 : 1.42 + Math.sin(t * 4.1) * 0.27);
      const press = d.pressed === i ? 0.078 : on ? 0.048 : 0;
      cap.position.y += (0.226 - press - cap.position.y) * Math.min(1, dt * 30);
      glyph.position.y = cap.position.y + 0.104;
      if (d.music.race) return;
      if (i === aim) mark(codes[i], 2.25, `↓ 落点 · ${keys[i]}${on ? ' ✓' : ''}`, 'goal keyAim');
      else if (range(g.player, codes[i]) < 23 && !on) mark(codes[i], 1.35, keys[i], 'goal');
    });
    const o = dreamGoal(g);
    this.glow.visible = !d.music.race && !musicGoal(g) && g.boss && !codes.some((c) => c === o);
    this.glow.position.set(o.x, o.y + 0.173, o.z);
    this.glow.rotation.y = t * 1.37;
    this.glow.children[2].position.y = 1.82 + Math.sin(t * 3) * 0.32;
    if (this.glow.visible && range(g.player, o) > 3) mark(o, 2.77, `✦\u3000${Math.ceil(range(g.player, o))} m`, 'goal');
    if (!g.boss && range(g.player, a) > 22) mark(point(a.x, a.z, a.y), 2.66, '夺回电池', 'goal');
  }
}
