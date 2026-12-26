import * as T from 'three';
import type { Puppet } from './actors';

// Solve the two links in the plane selected by the elbow hint. The grip
// sits partway into the palm; driving the wrist directly misses thin bars.
const origin = new T.Vector3();
const elbow = new T.Vector3();
const hand = new T.Vector3();
const goal = new T.Vector3();
const direction = new T.Vector3();
const out = new T.Vector3();
const joint = new T.Vector3();
const before = new T.Vector3();
const after = new T.Vector3();
const turn = new T.Quaternion();
const parent = new T.Quaternion();

export function localBone(b: Puppet, key: string, target: T.Vector3) {
  const bone = b.rig.get(key)?.b;
  if (!bone) return false;
  b.root.worldToLocal(bone.getWorldPosition(target));
  return true;
}

function aim(bone: T.Object3D, source: T.Vector3, oldTip: T.Vector3, newTip: T.Vector3) {
  bone.parent!.getWorldQuaternion(parent).invert();
  before.subVectors(oldTip, source).applyQuaternion(parent).normalize();
  after.subVectors(newTip, source).applyQuaternion(parent).normalize();
  bone.quaternion.premultiply(turn.setFromUnitVectors(before, after));
}

export function grip(
  b: Pick<Puppet, 'rig' | 'root' | 'size'>,
  arm: string,
  x: number,
  y: number,
  z: number,
  hintX: number,
  hintY: number,
  hintZ: number,
) {
  const upper = b.rig.get(`${arm}Arm`)?.b;
  const lower = b.rig.get(`${arm}ForeArm`)?.b;
  const palm = b.rig.get(`${arm}Hand`)?.b;
  if (!upper || !lower || !palm) return;
  upper.getWorldPosition(origin);
  lower.getWorldPosition(elbow);
  palm.getWorldPosition(hand);
  const a = origin.distanceTo(elbow);
  const c = elbow.distanceTo(hand) + b.size * 0.043;
  if (!a || !c) return;
  goal.set(x, y, z).applyMatrix4(b.root.matrixWorld);
  direction.subVectors(goal, origin);
  const d = T.MathUtils.clamp(direction.length(), Math.abs(a - c) + 0.001, a + c - 0.0001);
  direction.normalize();
  out.set(hintX, hintY, hintZ).applyQuaternion(b.root.getWorldQuaternion(parent));
  out.addScaledVector(direction, -out.dot(direction)).normalize();
  const reach = (a * a + d * d - c * c) / (2 * d);
  joint
    .copy(origin)
    .addScaledVector(direction, reach)
    .addScaledVector(out, Math.sqrt(Math.max(0, a * a - reach * reach)));
  aim(upper, origin, elbow, joint);
  lower.getWorldPosition(elbow);
  palm.getWorldPosition(hand);
  aim(lower, elbow, hand, goal);
}

type Digit = { b: T.Object3D; rest: T.Quaternion };
const carrying = new WeakMap<Puppet, Digit[]>();
const fingers = ['Index', 'Middle', 'Ring', 'Pinky'];
export function wrap(b: Puppet, sideName: 'Left' | 'Right', gain: number) {
  const side = sideName === 'Left' ? -1 : 1;
  const id = `${sideName}Hand`;
  if (!b.rig.has(`${id}Index1`)) return;
  if (!carrying.has(b)) {
    const joints: Digit[] = [];
    for (const [key, q] of b.rig) if (/Hand(Thumb|Index|Middle|Ring|Pinky)[123]$/.test(key)) joints.push(q);
    carrying.set(b, joints);
  }
  // Grip with curled fingers instead of pressing a flat palm through a cord.
  for (const finger of fingers) {
    const k = id + finger;
    const g = gain * side * (finger === 'Index' ? 0.89 : 1);
    b.turn(`${k}1`, 0, 0, g * 0.56);
    b.turn(`${k}2`, 0, 0, g * 0.966);
    b.turn(`${k}3`, 0, 0, g * 0.683);
  }
  b.turn(`${id}Thumb1`, 0.211 * gain, -0.264 * gain * side, 0.154 * gain * side);
}
const secondary = [
  'Neck',
  'Hips',
  'Spine1',
  'LeftShoulder',
  'RightShoulder',
  'LeftFoot',
  'RightFoot',
  'LeftHand',
  'RightHand',
];
// Called after recording the last pose. Puppet.update authors the main
// joints but some clips additionally turn hips, neck, ankles and fingers.
export function releasePose(b: Puppet) {
  for (const key of secondary) {
    const bone = b.rig.get(key);
    if (bone) bone.b.quaternion.copy(bone.rest);
  }
  const list = carrying.get(b);
  if (list) for (const j of list) if (!j.b.quaternion.equals(j.rest)) j.b.quaternion.copy(j.rest);
}
