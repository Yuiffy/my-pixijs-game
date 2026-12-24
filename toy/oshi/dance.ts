import * as T from 'three';
import type { Puppet } from './actors';
import clips from './dances.json';

const tracks = clips.map((c) => new Int16Array(Uint8Array.from(atob(c.data), (x) => x.charCodeAt(0)).buffer));
type Take = { index: number; start: number; last: number; from?: number };
const dancers = new WeakMap<Puppet, Take>();
const floors = new WeakMap<object, Take>();
const stride = 45;
const q = new T.Quaternion();
const inv = new T.Quaternion();
const dir = new T.Vector3();
const goal = new T.Vector3();
const origin = new T.Vector3();
const samples = new Float32Array(stride);
const prev = new Float32Array(stride);

function frame(track: Int16Array, t: number, dst: Float32Array) {
  const at = Math.min(track.length / stride - 1, t * 30);
  const a = Math.floor(at) * stride;
  const b = Math.min(track.length - stride, a + stride);
  for (let i = 0; i < stride; i++) dst[i] = T.MathUtils.lerp(track[a + i], track[b + i], at % 1) / 32767;
}
export function danceName(b: Puppet) {
  const take = dancers.get(b);
  return take ? clips[take.index].title : '';
}
// FK rotations drive the torso. Retarget limb directions so a different bind
// pose or a shorter forearm doesn't change the choreography.
export function dance(b: Puppet, t: number, floor: object = b) {
  let take = floors.get(floor);
  const fresh = !take || t < take.last || t - take.last > 0.04;
  if (!take || fresh || t - take.start >= tracks[take.index].length / (stride * 30)) {
    const from = take?.index;
    const index =
      from === undefined
        ? Math.floor(Math.random() * tracks.length)
        : (from + 1 + Math.floor(Math.random() * (tracks.length - 1))) % tracks.length;
    take = { index, start: t, last: t, from: fresh ? undefined : from };
    floors.set(floor, take);
  }
  dancers.set(b, take);
  take.last = t;
  const time = t - take.start;
  frame(tracks[take.index], time, samples);
  if (take.from !== undefined && time < 0.38) {
    frame(tracks[take.from], Infinity, prev);
    const fade = T.MathUtils.smoothstep(time, 0, 0.38);
    for (let i = 0; i < stride; i++) samples[i] = T.MathUtils.lerp(prev[i], samples[i], fade);
  }
  const { root, pivot, rig } = b;
  pivot.rotation.set(0, 0, 0);
  pivot.position.set(samples[42], 0, samples[44]);
  root.updateWorldMatrix(true, false);
  const torso = (name: string, index: number) => {
    const joint = rig.get(name);
    if (!joint) return;
    joint.b.parent!.getWorldQuaternion(inv).invert();
    q.fromArray(samples, index).normalize().premultiply(root.quaternion);
    joint.b.quaternion.copy(inv).multiply(q).multiply(inv.copy(joint.axis).invert()).multiply(joint.rest);
  };
  torso('Hips', 0);
  torso('Spine', 4);
  for (const key of ['Spine1', 'Spine2', 'Neck', 'LeftShoulder', 'RightShoulder']) b.turn(key, 0);
  torso('Head', 8);
  let low = Infinity;
  for (const side of ['Left', 'Right']) {
    const base = side === 'Left' ? 12 : 27;
    const aim = (a: string, c: string, i: number) => {
      const bone = rig.get(side + a)?.b;
      const end = rig.get(side + c)?.b;
      if (!bone || !end) return;
      b.turn(side + a, 0);
      bone.getWorldPosition(origin);
      end.getWorldPosition(dir).sub(origin).normalize();
      bone.parent!.getWorldQuaternion(inv).invert();
      goal
        .fromArray(samples, base + i)
        .normalize()
        .applyQuaternion(root.quaternion)
        .applyQuaternion(inv);
      bone.quaternion.premultiply(q.setFromUnitVectors(dir.applyQuaternion(inv), goal));
    };
    aim('Arm', 'ForeArm', 0);
    aim('ForeArm', 'Hand', 3);
    aim('UpLeg', 'Leg', 6);
    aim('Leg', 'Foot', 9);
    aim('Foot', 'ToeBase', 12);
    for (const key of ['Foot', 'ToeBase']) {
      const bone = rig.get(side + key)?.b;
      if (bone) low = Math.min(
          low,
          bone.getWorldPosition(origin).y - root.position.y - (key === 'Foot' ? 0.082 : 0.036) * (b.size / 1.8),
        );
    }
  }
  pivot.position.y = Number.isFinite(low) ? -low : samples[43];
  b.shadow.visible = true;
  b.shadow.position.set(root.position.x + samples[42], 0.026, root.position.z + samples[44]);
}
