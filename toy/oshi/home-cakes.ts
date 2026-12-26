import * as T from 'three';
import type { Puppet } from './actors';
import type { ScenePlan } from './home-stories';
import { mascot } from './crew';
import { grip, localBone, wrap } from './home-grip';
import { seated } from './home-hobby-pose';
import { at, round, tile, oval, porcelain, rim, yolk } from './joinery';
import { std } from './materials';

const skin = std('#eeb456');
const filling = std('#a8553d');
const mint = std('#658343');
const plate = std('#a9dfcc');
const steel = std('#c3b6a1');
const jam = std('#dc525f');
const { smoothstep: ease } = T.MathUtils;
const { PI: pi } = Math;
const dst = new T.Vector3();
const origin = new T.Vector3();
const joint = new T.Vector3();
const tip = new T.Vector3();
const up = new T.Vector3(0, 1, 0);

function serving(parent: T.Group, i: number) {
  const dish = at(parent, 0, 0, 0);
  round(dish, i ? plate : porcelain, 0, 0, 0, 0.137, 0.024, true);
  round(dish, rim, 0, 0.008, 0, 0.139, 0.007);
  round(dish, i ? plate : porcelain, 0, 0.015, 0, 0.132, 0.012);
  const top = i ? jam : yolk;
  for (const [y, h, w, color] of [
    [0.046, 0.052, 0.153, skin],
    [0.073, 0.016, 0.154, filling],
    [0.096, 0.036, 0.153, skin],
    [0.123, 0.025, 0.153, porcelain],
  ] as const) tile(dish, color, 0, y, 0, w, h, w, 0.009);
  for (const side of [-1, 1]) {
    oval(dish, top, -0.031, 0.136, 0.029 * side, 0.029, 0.027, 0.026);
    oval(dish, mint, 0.024, 0.14, 0.019 * side, 0.034, 0.007, 0.011).rotation.y = side * 1.07;
  }
  const spoon = at(parent, 0, 0, 0);
  round(spoon, steel, 0, 0.037, 0, 0.0083, 0.217);
  oval(spoon, rim, 0, -0.045, 0, 0.015, 0.076, 0.012);
  oval(spoon, steel, 0, 0.172, 0, 0.032, 0.047, 0.009);
  const bite = at(spoon, 0, 0.174, 0);
  oval(bite, porcelain, 0, 0, 0, 0.032, 0.037, 0.028);
  oval(bite, top, 0, 0.016, 0, 0.028, 0.023, 0.03);
  dish.scale.setScalar(0.82);
  spoon.scale.setScalar(0.836);
  return { dish, spoon, bite };
}

// Keep each plate on its owner's lap. Reach for the other character only
// after they turn in, then withdraw the empty spoon before the next bite.
export function desserts(parent: T.Group) {
  const root = at(parent, 0, 0, 0);
  const dishes = [serving(root, 0), serving(root, 1)];
  const act = (a: Puppet, b: Puppet, s: ScenePlan, t: number, elapsed: number, count: number) => {
    const toy = mascot(b.role);
    const feed = toy || count % 2 ? 0 : 1;
    const ready = ease(elapsed, 0, 0.353);
    const reach = ease(elapsed, 0.314, 1.283) - ease(elapsed, 1.796, 2.719);
    const accept = ease(elapsed, 0.437, 1.357) - ease(elapsed, 1.764, 2.399);
    const smile = ease(elapsed, 1.47, 1.654) - ease(elapsed, 2.142, 2.694);
    for (const [i, p] of [a, b].entries()) {
      const dir = i ? 1 : -1;
      const active = i === feed;
      const pose = active ? reach : accept;
      const yaw = -pi / 2 + dir * (0.157 + pose * (active ? 0.341 : 0.493));
      p.root.position.set(s.center.x, 0.627, s.center.z + dir * (toy ? 0.424 : 0.334));
      p.root.rotation.set(0, pi - yaw, 0);
      p.pivot.rotation.set(0, 0, 0);
      p.pivot.position.set(0, 0, 0);
      p.shadow.visible = false;
      if (mascot(p.role)) {
        p.pivot.position.z = -0.065;
        p.pivot.position.y = (p.role === 'manqu' ? -0.023 : -0.093) + smile * 0.042;
        p.pivot.scale.setScalar(p.role === 'manqu' ? 0.747 : 0.734);
        p.pivot.rotation.x = 0.033 + 0.243 * accept - 0.135 * smile;
        p.pivot.rotation.z = 0.036 * Math.cos(t * 2.53) + 0.073 * accept;
      } else {
        seated(p, 0, t);
        p.turn('Spine', 0.064 + 0.155 * pose, dir * (-0.091 - 0.214 * pose), dir * 0.042 * pose);
        p.turn(
          'Head',
          0.134 - pose * 0.123 + (!active ? smile * Math.sin(t * 12) * 0.119 : 0),
          -dir * (0.393 + 0.178 * pose),
          -0.05 * dir,
        );
      }
    }
    for (const [i, p] of [a, b].entries()) {
      const dir = i ? 1 : -1;
      const active = i === feed;
      const { dish, spoon, bite } = dishes[i];
      const small = i && toy;
      dish.visible = !small;
      spoon.visible = !small;
      if (small) continue;
      const other = i ? a : b;
      const bob = 0.014 * Math.sin(t * 1.86 + i);
      const dip = active ? ease(elapsed, 0, 0.164) - ease(elapsed, 0.219, 0.426) : 0;
      const gather = active ? 0 : accept;
      origin.set(dir * (0.124 + 0.086 * gather), 0.243 + bob, 0.269);
      grip(p, i ? 'Left' : 'Right', origin.x + dir * 0.027, origin.y - 0.014, origin.z, dir * 0.63, -1, -0.5);
      if (localBone(p, i ? 'LeftHand' : 'RightHand', dst)) {
        origin.copy(dst);
        origin.y += 0.008;
        origin.x -= dir * 0.024;
        origin.z += 0.057;
      }
      p.root.localToWorld(origin);
      dish.position.copy(origin);
      dish.quaternion.copy(p.root.quaternion);
      joint.set(dir * (-0.062 + 0.172 * gather), 0.414 + bob - 0.052 * dip, 0.309 + 0.093 * gather);
      p.root.localToWorld(joint);
      // Resolve the mouth from the current skeleton, including the seated tilt.
      const model = other.role;
      if (mascot(model)) {
        const otter = model === 'otter';
        dst.set(-0.048, (otter ? 0.687 : 0.345) + smile * 0.04, otter ? 0.347 : 0.484);
      } else {
        if (!localBone(other, 'Head', dst)) dst.set(0, 0.63, 0);
        dst.x += (i ? 1 : -1) * 0.122;
        dst.z += 0.136;
        dst.y += model === 'cookie' ? 0.027 : -0.006;
      }
      other.root.localToWorld(dst);
      const k = active ? reach : 0;
      tip.copy(origin);
      tip.x -= 0.036;
      tip.y += 0.189 - 0.083 * dip;
      tip.z -= dir * 0.009;
      tip.lerp(dst, k);
      dst.copy(tip).sub(joint);
      const distance = dst.length();
      joint.addScaledVector(dst, Math.max(0, 1 - 0.144 / Math.max(distance, 0.01)) * k);
      p.root.worldToLocal(joint);
      grip(p, i ? 'Right' : 'Left', joint.x, joint.y, joint.z, -dir, -0.861, -0.393);
      wrap(p, i ? 'Right' : 'Left', 0.818);
      p.root.localToWorld(joint);
      spoon.position.copy(joint);
      spoon.quaternion.setFromUnitVectors(up, tip.sub(joint).normalize());
      bite.visible = active && ready > 0.4 && elapsed < 1.691;
    }
  };
  return { root, act };
}
