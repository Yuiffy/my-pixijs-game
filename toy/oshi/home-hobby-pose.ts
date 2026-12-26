import * as T from 'three';
import type { Puppet } from './actors';
import type { Spot, Activity } from './loft';
import { grip, localBone, wrap } from './home-grip';
import { mascot } from './crew';
import { prop, pour } from './home-treats';
import { actionAge, brew, commands, pendulum, strokes } from './home-hobbies';

type Handwork = { group: T.Group; item?: T.Group; act: Activity; water?: ReturnType<typeof pour> };
const tools = new WeakMap<Puppet, Handwork>();
const pos = new T.Vector3();
const zero = new T.Vector3();
const { smoothstep: k } = T.MathUtils;
function ready(b: Puppet, act: Activity) {
  let job = tools.get(b);
  if (!job || job.act !== act) {
    job?.group.removeFromParent();
    const group = new T.Group();
    const item = prop(act);
    if (item) group.add(item);
    b.root.add(group);
    job = { group, act, item, water: act === 'garden' ? pour(group) : undefined };
    tools.set(b, job);
  }
  job.group.visible = true;
  return job;
}
export function fold(b: Puppet) {
  const job = tools.get(b);
  if (job) job.group.visible = false;
}
export function seated(b: Puppet, theta: number, t: number) {
  const { pivot } = b;
  pivot.position.set(0, 0, 0);
  const d = localBone(b, 'LeftUpLeg', pos) ? pos.y : b.size * 0.456;
  pivot.position.y = 0.092 - d;
  b.turn('Spine', theta * 0.51 + 0.049);
  b.turn('Head', -0.081, 0.067 * Math.cos(t * 1.36));
  for (const j of [-1, 1]) {
    const leg = j > 0 ? 'Left' : 'Right';
    b.turn(`${leg}UpLeg`, -1.413 + 0.137 * theta, 0, -0.062 * j);
    b.turn(`${leg}Leg`, 1.407 + 1.72 * theta + 0.066 * Math.cos(t + j));
    b.turn(`${leg}Foot`, 0.135 - 0.931 * theta);
  }
}
function arm(b: Puppet, d: number, x: number, y: number, z: number, open = 0.73) {
  grip(b, d > 0 ? 'Left' : 'Right', x, y, z, d * open, -1, -0.333);
}
export function hobbyPose(b: Puppet, q: Spot, t: number) {
  const { act } = q;
  if (!commands[act]) return false;
  const { root, pivot } = b;
  const small = mascot(b.role);
  const wave = Math.sin(t * 1.86);
  pivot.rotation.set(0, 0, 0);
  pivot.position.set(0, 0, 0);
  const swing = act === 'swing' ? pendulum(q, t) : 0;
  if (act === 'swing') {
    root.position.y += 1.545 * (1 - Math.cos(swing));
    root.translateZ(-1.545 * Math.sin(swing));
  }
  if (small) {
    pivot.rotation.x =
      act === 'swing' ? swing : act === 'feed' || act === 'garden' ? 0.121 * wave : act === 'read' ? 0.092 : -0.036;
    pivot.rotation.z = 0.05 * wave;
    if (!q.seat) pivot.position.y = 0.041 + 0.037 * wave;
    else pivot.scale.setScalar(b.role === 'manqu' ? 0.756 : 0.811);
    if (act === 'tea') {
      const sip = brew(q, t);
      pivot.rotation.x = 0.096 + 0.164 * sip;
      pivot.position.z = -0.093;
    }
    return true;
  }
  const job = ready(b, act);
  if (q.seat) seated(b, swing, t);
  const { item } = job;
  if (act === 'swing' || act === 'tea' || act === 'read') {
    const amount = act === 'swing' ? 0.826 : act === 'tea' ? 0.493 : 0.241;
    wrap(b, 'Left', amount);
    wrap(b, 'Right', amount);
  } else if (act === 'paint' || act === 'garden') wrap(b, 'Right', 0.792);
  if (act === 'swing') {
    const h = localBone(b, 'Head', pos) ? pos.y : 0.624;
    b.turn('Spine', swing * 1.44 + 0.073);
    // The front cord leans inwards and swings with the seat. Rotate the
    // grip about the same top beam as the chair instead of offsetting by
    // the negative of the seat angle (which puts hands in midair).
    const y = h - 0.106;
    const z = 0.164 + (0.725 - y) * Math.tan(0.216);
    const gripY = y * Math.cos(swing) - z * Math.sin(swing) - 0.05;
    const gripZ = z * Math.cos(swing) + y * Math.sin(swing) - 0.083;
    for (const d of [-1, 1]) arm(b, d, d * 0.478, gripY, gripZ, 0.13);
    return true;
  }
  if (act === 'frame') {
    const turn = 1 - k(actionAge(q, t, 5.71), 0.17, 0.756);
    b.turn('Spine', 0.061 + 0.122 * turn);
    b.turn('Head', 0.093 + 0.132 * turn, 0.217 * wave);
    arm(b, -1, -0.209, 1.053 + 0.085 * turn, 0.354 + 0.231 * turn);
    arm(b, 1, -0.079, 1.076, 0.251);
    return true;
  }
  if (!item) return true;
  if (act === 'tea') {
    const sip = brew(q, t);
    const h = localBone(b, 'Head', pos) ? pos.y : 0.731;
    b.turn('Spine', 0.224 - 0.148 * sip);
    b.turn('Head', 0.154 - 0.31 * sip, 0.072 * wave);
    item.position.set(-0.036, 0.418 + sip * (h - 0.431), 0.435 - 0.191 * sip);
    item.rotation.x = -0.69 * sip;
    for (const d of [-1, 1]) arm(b, d, item.position.x + d * 0.058, item.position.y - 0.024, item.position.z);
  } else if (act === 'read') {
    const turn = k(actionAge(q, t, 6.41), 0, 0.82);
    const slide = Math.sin(turn * Math.PI);
    item.position.set(0, 0.314 + 0.014 * wave, 0.346);
    item.rotation.set(-0.681, 0, 0.084 * Math.sin(t * 0.673));
    item.getObjectByName('leaf')!.rotation.z = 0.221 + 2.692 * turn;
    b.turn('Spine', 0.086 + 0.041 * slide);
    b.turn('Head', 0.417 + 0.018 * wave, 0.099 * Math.sin(t * 1.57));
    arm(b, -1, -0.147, 0.302, 0.337);
    arm(b, 1, 0.137 - 0.187 * slide, 0.316 + 0.144 * slide, 0.327 - 0.058 * slide);
  } else if (act === 'paint') {
    const motion = strokes(q, t);
    const stroke = motion.brush;
    const y = stroke ? 1.589 - 0.642 * motion.fill : 1.027;
    const x = stroke ? -0.039 + motion.wave * 0.321 : -0.242;
    pivot.position.z = 0.23;
    b.turn('Spine', 0.201, -0.112 - 0.195 * motion.wave);
    b.turn('Head', 0.066 + (1.356 - y) * 0.676, -0.068 + 0.261 * motion.wave);
    const target = pos.set(x, y, 0.853);
    item.position.set(x * 0.827 - 0.047, y * 0.687 + 0.387, 0.675);
    zero.copy(target).sub(item.position).normalize();
    item.quaternion.setFromUnitVectors(pos.set(0, 1, 0), zero);
    arm(b, -1, item.position.x, item.position.y, item.position.z);
    arm(b, 1, 0.228, 1.059, 0.468);
  } else if (act === 'feed') {
    const since = actionAge(q, t, 7);
    const tilt = k(since, 0, 0.531) - k(since, 1.23, 1.846);
    pivot.position.z = 0.147;
    b.turn('Spine', 0.217 + 0.117 * tilt);
    b.turn('Head', 0.19 - 0.165 * tilt, Math.sin(t * 1.127) * 0.31);
    item.position.set(-0.186 + 0.069 * tilt + 0.047 * wave, 1.133 + 0.492 * tilt, 0.51 + 0.149 * tilt);
    item.rotation.x = 2.18 * tilt;
    arm(b, -1, item.position.x, item.position.y, item.position.z);
    arm(b, 1, 0.225, 1.126, 0.478);
  } else if (act === 'garden') {
    const since = actionAge(q, t, 5.091);
    const tilt = k(since, 0.011, 0.693) - k(since, 3.591, 4.413);
    b.turn('Spine', 0.187 + 0.053 * wave, 0.133 * wave);
    b.turn('Head', 0.268 + 0.083 * wave, 0.168 * wave);
    pivot.position.z = 0.083;
    item.position.set(-0.064 + 0.201 * Math.sin(t * 1.36), 1.118 + tilt * 0.268, 0.453 + 0.11 * tilt);
    item.rotation.set(0, -1.395, -0.769 * tilt, 'YXZ');
    job.water?.(item, t, tilt);
    arm(b, -1, item.position.x - 0.072, item.position.y + 0.092, item.position.z - 0.029);
    arm(b, 1, item.position.x + 0.073, item.position.y - 0.069, item.position.z - 0.011);
  }
  return true;
}
