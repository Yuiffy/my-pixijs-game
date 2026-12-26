import * as T from 'three';
import type { Puppet } from './actors';
import type { ScenePlan } from './home-stories';
import { grip, localBone } from './home-grip';
import { bench } from './outing-view';
import { floorY } from './loft';
import { mascot } from './crew';
import { prop } from './home-treats';
import { random } from './world';

const hand = new T.Vector3();
const up = new T.Vector3();
const tau = Math.PI * 2;
function level(p: Puppet, part: string, fallback: number) {
  return localBone(p, part, up) ? up.y : fallback;
}
function reach(p: Puppet, d: number, x: number, y: number, z: number, upward = false) {
  p.root.worldToLocal(hand.set(x, y, z));
  grip(
    p,
    d > 0 ? 'Left' : 'Right',
    hand.x,
    hand.y,
    hand.z,
    d * (upward ? 1.16 : 0.92),
    upward ? 0.231 : -0.827,
    -0.466,
  );
}
// A single page moves from the right edge to the left under the nearer hand.
export function bookForTwo(parent: T.Group) {
  const book = prop('read')!;
  parent.add(book);
  const leaf = book.getObjectByName('leaf')!;
  book.scale.setScalar(1.27);
  book.rotation.order = 'YXZ';
  book.rotation.set(-0.738, Math.PI, 0);
  return Object.assign(
    (a: Puppet, b: Puppet, s: ScenePlan, t: number, event: number) => {
      const c = s.center;
      const turn = T.MathUtils.smoothstep(event, 0.18, 0.91);
      const swipe = Math.sin(Math.PI * turn);
      const small = mascot(b.role);
      const pause = Math.sin(t * 0.851);
      const y = c.y + 0.394 + 0.018 * Math.sin(t * 1.68);
      const x = c.x + (small ? 0.15 : 0) + pause * 0.019;
      const z = c.z - 0.393;
      book.position.set(x, y, z);
      book.rotation.z = pause * 0.038;
      leaf.visible = turn > 0 && turn < 1;
      leaf.rotation.z = 0.232 + 2.694 * turn;
      const site = { ...c, yaw: 0, act: 'chat' as const, name: '' };
      for (const [i, p] of [a, b].entries()) {
        const sign = i ? -1 : 1;
        bench(p, site, t, !!i);
        p.root.position.y += c.y - 0.506;
        p.root.position.x = c.x + sign * (small && i ? 0.342 : 0.307);
        p.root.rotation.set(0, Math.PI + sign * 0.26, 0);
        if (mascot(p.role)) {
          p.pivot.scale.setScalar(p.role === 'manqu' ? 0.75 : 0.81);
          p.pivot.rotation.x = 0.173 + 0.056 * Math.sin(t * 1.27);
          p.pivot.rotation.z = 0.171;
          continue;
        }
        const glance = event > 1.68 && event < 4.67 ? Math.sin(((event - 1.68) * Math.PI) / 2.99) : 0;
        p.turn('Spine', 0.176 + 0.057 * swipe, 0.061 * sign, -sign * 0.055);
        p.turn(
          'Head',
          0.352 - 0.325 * glance + 0.04 * Math.sin(2.1 * t + i),
          0.143 * sign + 0.452 * glance * sign,
          sign * 0.067,
        );
        const hold = small || !i;
        if (hold) {
          reach(p, -sign, x + 0.178, y - 0.063, z + 0.039);
          if (small) reach(p, sign, x - 0.14, y - 0.078, z + 0.042);
          else reach(p, sign, c.x + 0.154, c.y + 0.197, c.z - 0.261);
        } else {
          const lift = T.MathUtils.smoothstep(event, 0, 0.273) - T.MathUtils.smoothstep(event, 0.944, 1.316);
          reach(
            p,
            sign,
            x - 0.16 + 0.298 * turn * lift,
            y - 0.052 + lift * 0.07 + swipe * 0.119,
            z + 0.019 + swipe * 0.058,
          );
          reach(p, -sign, c.x - 0.389, c.y + 0.2, c.z - 0.347);
        }
      }
    },
    { book },
  );
}
export function poseForPortrait(a: Puppet, b: Puppet, s: ScenePlan, t: number, count: number) {
  const pose = count % 4;
  const c = s.center;
  const y = floorY(c.x);
  const toy = mascot(b.role);
  const rest = pose === 1;
  const hero = pose === 3;
  const arc = pose === 2;
  const small = b.role === 'manqu';
  const gap = toy ? (small ? 0.412 : 0.312) : rest ? 0.212 : hero ? 0.207 : 0.269;
  for (const [i, p] of [a, b].entries()) {
    const sign = i ? -1 : 1;
    const pulse = Math.sin(t * 2.2 + i * 0.927);
    const wave = Math.sin(6.12 * t + i * 0.518);
    const yaw = sign * (hero ? -0.95 : rest ? 0.192 : 0.102);
    const base = p.root.position;
    base.set(c.x - sign * gap, y, c.z + (hero ? sign * 0.044 : 0));
    p.root.rotation.set(0, yaw, 0);
    p.pivot.position.set(0, 0, 0);
    p.pivot.rotation.set(0, 0, 0);
    p.shadow.position.set(base.x, y + 0.027, base.z);
    if (mascot(p.role)) {
      p.pivot.position.y = 0.02 + (rest ? 0.021 : 0.117) * Math.abs(wave);
      p.pivot.rotation.z = rest ? 0.246 : hero ? -0.099 : 0.114 * pulse;
      p.pivot.rotation.y = hero ? -0.273 : 0.119 * Math.sin(t * 1.8);
      continue;
    }
    const h = level(p, 'Head', p.size * 0.836);
    const knee = rest || arc ? 0 : Math.sin(t * 0.89 + i) * 0.029;
    p.turn('Spine', hero ? -0.105 : 0.038 + knee, -yaw * 0.21, sign * (hero ? 0.075 : rest ? -0.054 : -0.019));
    p.turn('Head', -0.091 + 0.026 * pulse, -yaw * 0.631, sign * (hero ? -0.055 : rest ? -0.184 : -0.092));
    for (const d of [-1, 1]) {
      const limb = d === 1 ? 'Left' : 'Right';
      const forward = d * sign < 0;
      p.turn(`${limb}UpLeg`, forward ? -0.125 : 0.034, 0, d * (hero ? -0.162 : -0.055));
      p.turn(`${limb}Leg`, forward ? 0.17 : 0.017);
    }
    if (arc && !toy) {
      reach(p, sign, c.x - sign * 0.021, y + Math.min(1.728, h + 0.252), c.z + 0.196, true);
      reach(p, -sign, c.x - sign * 0.054, y + 1.115, c.z + 0.283);
    } else if (rest) {
      reach(p, sign, c.x + sign * (toy ? 0.094 : 0.151), y + (toy ? 1.081 : 1.24), c.z - 0.176);
      reach(p, -sign, base.x - sign * 0.324, y + 0.837 + 0.026 * pulse, c.z + 0.127);
    } else if (hero) {
      reach(p, -sign, base.x - sign * 0.064, y + 1.121, c.z + 0.227);
      reach(p, sign, base.x - sign * 0.151, y + 1.236, c.z + 0.063);
    } else {
      reach(p, -sign, base.x - sign * (0.399 + 0.095 * wave), y + h + 0.032 + 0.034 * pulse, c.z + 0.168);
      p.turn(`${sign > 0 ? 'Right' : 'Left'}Hand`, 0.369, 0.392 * wave, sign * 0.293);
      if (!toy) reach(p, sign, c.x - sign * 0.034, y + 0.798, c.z + 0.15);
      else reach(p, sign, c.x + 0.132, y + 1.032, c.z + 0.076);
    }
  }
}
// A short, world-space sparkle when the posing partner changes places.
export function gleam(parent: T.Group) {
  const rng = random(708);
  const geometry = new T.BufferGeometry();
  const loc = new T.Float32BufferAttribute(new Float32Array(18 * 3), 3);
  geometry.setAttribute('position', loc);
  const mat = new T.PointsMaterial({ color: '#fff4b7', transparent: true, size: 0.016, depthWrite: false });
  const flecks = new T.Points(geometry, mat);
  flecks.frustumCulled = false;
  parent.add(flecks);
  const points = Array.from({ length: 18 }, (_, n) => [rng() * 0.8 + 0.49, n * 2.31 + rng() * 0.72, rng() * 0.35]);
  return (plan: ScenePlan, t: number) => {
    flecks.visible = plan.key === 'portrait' && t >= 0.298 && t < 1.414;
    if (!flecks.visible) return;
    const k = (t - 0.298) / 1.116;
    const { x, z } = plan.center;
    flecks.position.set(x, 1.37 + floorY(x), z);
    points.forEach(([r, a, f], i) => loc.setXYZ(i, Math.cos(a) * r * (0.61 + k * 0.349), Math.sin(a) * r * 0.54 + k * 0.31 - 0.081, k * f),);
    mat.opacity = 0.81 * Math.sin(k * tau * 0.5);
    loc.needsUpdate = true;
  };
}
