import * as T from 'three';
import type { View } from './view';
import type { Actor, Role } from './entity';
import { names } from './entity';
import { mascot } from './crew';
import { clamp, delta, dist } from './world';
import { Puppet } from './actors';
import { hasModel } from './models';
import { grip, localBone } from './home-grip';
import { clearGym, gymPose } from './gym-pose';
import { dateSpots, DateSpot, offset } from './outing-plan';
import { promenadeFurnishings } from './outing-props';
import { box, std } from './materials';

const v = new T.Vector3();
const pi = Math.PI;
const { smoothstep } = T.MathUtils;

function relax(b: Puppet) {
  b.arm.visible = false;
  b.offhand.visible = false;
  if (b.bag) b.bag.visible = false;
}

function anchor(b: Puppet, s: DateSpot, left: number, front: number, yaw = 0) {
  const p = offset(s, left, front);
  b.root.position.set(p.x, 0, p.z);
  b.root.rotation.set(0, pi - s.yaw + yaw, 0);
  b.pivot.rotation.set(0, 0, 0);
  b.pivot.position.set(0, 0, 0);
  b.shadow.position.set(p.x, 0.048, p.z);
}

function sit(b: Puppet, height: number, t: number) {
  b.shadow.visible = false;
  if (mascot(b.role)) {
    b.pivot.position.y = height + Math.cos(t * 2.7) * 0.012;
    b.pivot.rotation.x = -0.14;
    return;
  }
  b.pivot.position.y = height + 0.103 - (localBone(b, 'LeftUpLeg', v) ? v.y : b.size * 0.47);
  b.turn('Spine', 0.052 + 0.016 * Math.cos(t * 2.1));
  b.turn('Head', 0.053, Math.cos(t) * 0.13);
  for (const side of [-1, 1]) {
    const arm = side > 0 ? 'Left' : 'Right';
    b.turn(`${arm}UpLeg`, -1.49, 0, side * -0.06);
    b.turn(`${arm}Leg`, 1.52 + 0.09 * Math.sin(t * 2.4 + side));
    grip(b, arm, side * 0.124, height + 0.218, 0.316, side, -0.5, -0.42);
  }
}

// Tilt the whole body about the hip. Position the actual head joint above
// the other person's knees so taller and shorter skeletons share the pillow.
function nap(b: Puppet, t: number) {
  b.pivot.rotation.z = 1.53 + 0.012 * Math.sin(t * 1.8);
  b.turn('Head', 0.03, 0.29, 0.071);
  b.turn('Spine', 0.096, 0.1, -0.047);
  for (const side of [-1, 1]) {
    const arm = side > 0 ? 'Left' : 'Right';
    b.turn(`${arm}UpLeg`, -0.43 - 0.109 * side, 0, -0.04 * side);
    b.turn(`${arm}Leg`, 0.93 + 0.08 * side);
    b.turn(`${arm}Arm`, -0.38, 0, -0.21 * side);
    b.turn(`${arm}ForeArm`, -1.07, 0, -0.55 * side);
  }
  if (localBone(b, 'Head', v)) b.pivot.position.set(-v.x, 0.819 - v.y, -v.z);
}

export function bench(b: Puppet, s: DateSpot, t: number, partner: boolean, mirror = 1) {
  const side = (partner ? 1 : -1) * mirror;
  const breath = Math.sin(t * 1.74);
  const tree = s.act === 'tree';
  const chat = tree || s.act === 'chat';
  const small = mascot(b.role);
  // Rigid mascots have no Head joint. Anchor the face, not the feet, to the lap.
  if (small && s.act === 'lap') {
    const curled = b.role === 'manqu';
    anchor(b, s, curled ? -0.308 : -0.406, 0.245);
    b.shadow.visible = false;
    // The curled tail and the oversized head share a single rigid mesh.
    // Puppet.update restores Manqu's stride scale when leaving the bench.
    if (curled) b.pivot.scale.setScalar(0.64);
    b.pivot.rotation.set(-0.38 + breath * 0.016, 0, curled ? 1.27 : 1.35);
    v.set(0, b.size * b.pivot.scale.y * (curled ? 0.65 : 0.805), 0).applyQuaternion(b.pivot.quaternion);
    b.pivot.position.set(-v.x, (curled ? 0.957 : 0.9) + breath * 0.005 - v.y, -v.z);
    return;
  }
  const left = chat ? side * 0.493 : s.act === 'lean' ? side * 0.305 : mirror * (-0.476 + (small ? 0.67 : 0));
  anchor(b, s, left, tree ? 0.965 : 0.043, chat ? -side * 0.275 : 0);
  sit(b, tree ? 0.564 : 0.506, t);
  if (small) {
    b.pivot.rotation.z = chat ? 0.08 * breath : 0.26 * mirror;
    return;
  }
  if (chat) {
    const speak = smoothstep(side * Math.sin(t * 1.16), 0.04, 0.76);
    b.turn('Spine', 0.065 + speak * 0.082, -side * 0.149);
    b.turn('Head', -0.064 + 0.079 * Math.sin(t * 5), -side * 0.415);
    grip(
      b,
      partner ? 'Right' : 'Left',
      -side * 0.17,
      0.759 + speak * (0.267 + 0.087 * breath),
      0.32 + 0.16 * speak,
      -side,
      -1,
      -0.55,
    );
  } else if (s.act === 'lap') {
    if (partner) {
      anchor(b, s, -0.383 * mirror, 0.221);
      nap(b, t);
    } else {
      b.turn('Head', 0.45, mirror * (0.17 + 0.06 * breath));
      b.turn('Spine', 0.15, 0.08 * mirror);
      grip(b, mirror > 0 ? 'Left' : 'Right', mirror * (0.052 + 0.058 * breath), 0.961 + 0.014 * breath, 0.302, mirror, -0.5, -1);
      grip(b, mirror > 0 ? 'Right' : 'Left', -0.234 * mirror, 0.78, 0.33, -mirror, -0.5, -1);
    }
  } else if (partner) {
    const lean = smoothstep(t, 0, 1.4);
    b.turn('Spine', 0.15 * lean, -0.035 * mirror, 0.56 * lean * mirror);
    b.turn('Spine2', 0.103, 0, 0.125 * lean * mirror);
    b.turn('Head', 0.153 + breath * 0.02, -0.095 * mirror, 0.224 * lean * mirror);
    grip(b, 'Right', -0.04, 0.78, 0.39, -1, -0.4, -1);
    grip(b, 'Left', 0.057, 0.74, 0.35, 1, -1, -0.38);
  } else {
    b.turn('Spine', -0.06, 0.068 * mirror, -0.07 * mirror);
    b.turn('Head', 0.07, (0.18 + breath * 0.035) * mirror, -0.08 * mirror);
  }
}

const cupGeo = new T.CylinderGeometry(0.076, 0.054, 0.133, 12);
const scoopGeo = new T.IcosahedronGeometry(0.062, 1);
const porcelain = std('#f4ede0');
const mango = std('#ef9444');
const spoon = std('#bf4f37');
const cups = new WeakMap<Puppet, T.Group>();
function hideCup(b: Puppet) {
  const cup = cups.get(b);
  if (cup) cup.visible = false;
}
function taste(b: Puppet, t: number) {
  if (mascot(b.role)) {
    b.pivot.rotation.x = 0.26 + 0.16 * Math.sin(3 * t);
    return;
  }
  let cup = cups.get(b);
  if (!cup) {
    cup = new T.Group();
    cup.add(new T.Mesh(cupGeo, porcelain));
    const scoop = new T.Mesh(scoopGeo, mango);
    scoop.scale.y = 0.57;
    scoop.position.y = 0.065;
    cup.add(scoop);
    box(cup, spoon, 0.046, 0.103, 0, 0.012, 0.139, 0.015).rotation.z = -0.33;
    cups.set(b, cup);
    b.root.add(cup);
  }
  const sip = smoothstep(Math.cos(t * 1.53), -0.37, 0.76);
  b.turn('Head', 0.153 - sip * 0.19);
  const y = localBone(b, 'Head', v) ? v.y : b.size * 0.81;
  cup.position.set(-0.117 + 0.1 * sip, y - 0.287 + 0.274 * sip, 0.37 - 0.13 * sip);
  cup.rotation.x = -0.69 * sip;
  cup.visible = true;
  for (const side of [-1, 1]) {
    grip(
      b,
      side === 1 ? 'Left' : 'Right',
      cup.position.x + side * 0.061,
      cup.position.y - 0.018,
      cup.position.z,
      side,
      -1,
      -0.31,
    );
  }
}

function activity(b: Puppet, s: DateSpot, time: number, partner: boolean, alone = false) {
  const t = time + (partner ? 0.38 : 0);
  const side = partner ? 1 : -1;
  if (s.act === 'pull' || s.act === 'dip') {
    anchor(b, s, side * (s.act === 'pull' ? 0.92 : 0.82), 0);
    if (mascot(b.role)) {
      b.pivot.position.y = Math.abs(Math.sin(3.31 * t)) * 0.45;
    } else gymPose(b, s.act, t);
  } else if (s.act === 'snack') {
    anchor(b, s, alone ? 0.61 : side * 0.55, 1.39, alone ? pi - 0.15 : -side * 0.61);
    taste(b, t);
  } else if (alone) {
    const tree = s.act === 'tree';
    anchor(b, s, tree ? 0.61 : 0.24, tree ? 0.26 : 0.068);
    sit(b, tree ? 2.074 : 0.506, t);
    b.turn('Head', 0.2 * Math.sin(0.74 * t), 0.33 * Math.sin(0.58 * t));
  } else bench(b, s, time, partner);
}

function speech(s: DateSpot, t: number, first: boolean) {
  if (first && t < 3.6) return '下次还来这里，好不好？';
  if (t > 12) return '';
  switch (s.act) {
    case 'chat':
      return t < 6.5 ? '从地下街走过来，一辆车都不用躲。' : '那条往北的路，你也记住啦？';
    case 'tree':
      return '再坐一会儿吧。树影在动呢。';
    case 'lap':
      return '让我躺一会儿……';
    case 'lean':
      return '呼……';
    case 'snack':
      return `这份${s.name.slice(1)}我喜欢！`;
    default:
      return '看看谁做的多！';
  }
}

// Orbit both people rather than the player's standing anchor. Maintain mouse
// control and pull back for the high bar. A kiosk has a solid back panel.
function frame(view: View, s: DateSpot, elapsed: number) {
  const { camera, game } = view;
  const snack = s.act === 'snack';
  const tree = s.act === 'tree';
  const gym = s.act === 'pull' || s.act === 'dip';
  const at = offset(s, 0, snack ? 1.36 : tree ? 0.96 : 0.11, gym ? 1.23 : snack ? 1.07 : 0.93);
  const start = s.yaw + pi;
  const limit = snack || tree ? 1.52 : pi;
  const yaw = start + clamp(delta(start, game.yaw), -limit, limit);
  const radius = gym ? 3.85 : snack ? 3.26 : 2.96;
  const tilt = clamp(game.pitch, -0.11, 1.16);
  const reach = radius * Math.cos(tilt);
  const blend = smoothstep(elapsed, 0, 0.52);
  v.set(at.x - Math.sin(yaw) * reach, at.y + Math.sin(tilt) * radius, at.z + Math.cos(yaw) * reach);
  camera.position.lerp(v, blend);
  camera.rotation.set(-tilt, -yaw, 0, 'YXZ');
  camera.updateMatrixWorld();
}

export class OutingView {
  private frame = new T.Frustum();
  private projection = new T.Matrix4();
  private bounds = new T.Sphere(new T.Vector3(), 2.65);
  readonly guests = new Map<Role, Puppet>();
  private park?: T.Group;
  private owner?: Actor;
  constructor(private scene: T.Scene) {}

  render(view: View, dt: number) {
    const g = view.game;
    const p = g.player;
    const o = g.outing;
    if (p !== this.owner) {
      this.guests.forEach((b) => b.dispose());
      this.guests.clear();
      this.owner = p;
    }
    if (this.park) this.park.visible = false;
    this.guests.forEach((b) => {
      b.root.visible = false;
      b.shadow.visible = false;
    });
    if (g.mode === 'title' || g.dream || p.z > -82) return;
    this.park ??= promenadeFurnishings(this.scene);
    this.park.visible = true;
    const guest = (a: Actor) => {
      if (!hasModel(a.role)) return;
      let b = this.guests.get(a.role);
      if (!b) {
        b = new Puppet(this.scene, a.role);
        b.yaw = a.yaw;
        b.indoor = true;
        this.guests.set(a.role, b);
      }
      clearGym(b);
      hideCup(b);
      b.carry(o.bond === 'ride' ? 'cookie' : null, 'cradle');
      b.update(a, g.time, dt);
      relax(b);
      return b;
    };
    if (o.role) {
      const hero = view.bodies[0];
      if (!hero) return;
      clearGym(hero);
      hideCup(hero);
      relax(hero);
      const partner = o.partner && guest(o.partner);
      if (o.bond === 'carry' && partner) {
        partner.root.visible = false;
        partner.shadow.visible = false;
      }
      if (o.bond === 'ride') {
        hero.root.visible = false;
        hero.shadow.visible = false;
      }
      if (o.bond === 'hand' && partner && o.partner) {
        const mid = new T.Vector3().lerpVectors(hero.root.position, partner.root.position, 0.5);
        mid.y += 0.48 * Math.min(hero.size, partner.size);
        const left = hero.root.worldToLocal(mid.clone());
        const right = partner.root.worldToLocal(mid);
        const sign = left.x > 0 ? 1 : -1;
        grip(hero, sign > 0 ? 'Left' : 'Right', left.x, left.y, left.z + 0.12, sign, -1, -0.6);
        grip(partner, sign > 0 ? 'Right' : 'Left', right.x, right.y, right.z + 0.12, -sign, -1, -0.6);
      }
      if (!o.site) {
        for (const spot of dateSpots) {
          if (dist(spot, p) < 17) view.mark(spot, spot.act === 'snack' ? 3 : 2.43, spot.name, 'shop');
        }
        if (o.bond === 'free' && partner && o.partner) view.mark(o.partner, partner.size + 0.29, names[o.role], 'goal');
      } else if (partner) {
        const t = g.time - o.since;
        frame(view, o.site, t);
        hero.root.visible = true;
        const swap = o.site.act === 'lap' && o.restingHero && !mascot(partner.role);
        activity(hero, o.site, t, swap);
        activity(partner, o.site, t, !swap);
        if (o.site.act === 'lap' && mascot(partner.role)) {
          const pet = Math.sin(t * 1.74);
          const curled = partner.role === 'manqu';
          grip(hero, 'Left', 0.18 + 0.065 * pet, (curled ? 1.226 : 1.127) + 0.005 * pet, 0.22, 1, -0.5, -1);
        }
        const line = swap && t < 6 ? '累了吧？躺一会儿，我陪着你。' : swap ? '' : speech(o.site, t, o.first);
        if (line) view.mark(o.site, o.site.act === 'pull' ? 2.98 : o.site.act === 'snack' ? 2.38 : 1.94, line, 'goal');
      }
    } else if (g.finale.active) {
      this.frame.setFromProjectionMatrix(
        this.projection.multiplyMatrices(view.camera.projectionMatrix, view.camera.matrixWorldInverse),
      );
      for (const { person, site, slot } of o.visitors) {
        const d = dist(p, person);
        if (g.called.includes(person.role) || d > 41) continue;
        this.bounds.center.set(person.x, site.act === 'tree' ? 2 : 1, person.z);
        if (d > 6 && !this.frame.intersectsSphere(this.bounds)) continue;
        const b = guest(person);
        if (!b) continue;
        if (!slot) activity(b, site, g.time + person.id, true, true);
        else if (slot === 1 && site.act === 'snack') taste(b, g.time + person.id);
        if (d < 20) {
          const high = !slot && site.act === 'tree';
          view.mark(person, high ? 4.1 : 2.45, `${names[person.role]}`, 'goal');
        }
      }
    }
  }
}
