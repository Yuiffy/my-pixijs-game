import * as T from 'three';
import type { Puppet } from './actors';
import { grip, localBone, wrap } from './home-grip';
import { flushFace } from './dinner-pose';
import { handpad } from './screen-rig';
import { mascot } from './crew';
import type { Posture, Reaction } from './sofa-cast';

const pads = new WeakMap<Puppet, T.Group>();
const q = new T.Vector3();
const { lerp, smoothstep } = T.MathUtils;
const arm = (side: number) => (side > 0 ? 'Left' : 'Right');
function pad(b: Puppet, seat: number) {
  let obj = pads.get(b);
  if (!obj || obj.name !== `handpad-${seat}`) {
    obj?.removeFromParent();
    pads.set(b, obj = handpad(seat));
    b.root.add(obj);
  }
  obj.visible = true;
  return obj;
}

export function putAway(b: Puppet) {
  const obj = pads.get(b);
  if (obj) obj.visible = false;
  flushFace(b, 0, false, 0);
}
export type Watch = {
  b: Puppet; id: string; x: number; pose: Posture; mood?: Reaction; amount: number;
  seat: number; t: number; aside: number; friend?: Watch; lie: number; resting: number;
  pad: boolean; turn: number; press: number; date: boolean;
};

// Tilt the whole rig about the pelvis. This preserves the seat contact even
// when the rig has very different leg lengths. Only stretch into a free place.
function relax(b: Puppet, tilt: number, depth: number, height: number) {
  b.pivot.rotation.set(0, 0, tilt);
  b.pivot.position.set(0, 0, 0);
  if (localBone(b, 'LeftUpLeg', q)) {
    b.pivot.position.set(-q.x + 0.087 * Math.cos(tilt), height - q.y + 0.087 * Math.sin(tilt), depth - q.z);
  } else b.pivot.position.set(b.size * 0.47 * Math.sin(tilt), height - b.size * 0.47 * Math.cos(tilt), depth);
}

function little(v: Watch) {
  const { b, t, amount: a, mood: m, date } = v;
  const scale = b.role === 'manqu' ? 0.81 : 0.766;
  b.pivot.scale.setScalar(scale);
  const roll = v.lie * v.resting;
  const bounce = 0.061 * a * Math.abs(Math.sin(t * 7.3));
  b.pivot.rotation.set(-0.1, v.turn, 0.083 * Math.sin(t * 1.71) + a * 0.179 * Math.cos(t * 6) - roll * 1.05);
  b.pivot.position.set(0, (date ? 0.5 : 0) + bounce + Math.abs(roll) * 0.223, 0.105);
  if (v.pad) {
    const obj = pad(b, v.seat);
    obj.position.set(0, b.pivot.position.y + (b.role === 'otter' ? 0.46 : 0.25), 0.37);
    obj.rotation.set(0.3, 0, 0.104 * Math.sin(6 * t));
  }
  if (m === '歪头') b.pivot.rotation.y += 0.17 * Math.sin(t * 2) * a;
}

export function posture(v: Watch) {
  const { b, pose, t, amount: a, mood: m, date, pad: playing } = v;
  const obj = pads.get(b);
  if (obj) obj.visible = false;
  if (mascot(b.role)) return little(v);
  const rest = v.resting;
  const side = v.aside;
  const chuckle = a * Math.sin(13.84 * t);
  const shake = a * Math.sin(22 * t);
  const belly = m === '捧腹';
  const joy = m === '笑出声';
  const teary = m === '抹眼泪' || m === '鼻酸';
  const shy = m === '捂脸';
  const duck = m === '躲起来';
  const lean = m === '抱住';
  const comfort = m === '安慰';
  const sweet = m === '心动' || m === '靠近' || m === '脸颊吻';
  const kiss = m === '脸颊吻';
  const curl = pose === '抱膝' && !playing && !date;
  const legs = pose === '叠腿' && !date;
  const tilt = v.lie * rest;
  const lay = Math.abs(tilt);
  const slouch = pose === '靠枕' || pose === '斜躺';
  const breath = Math.sin(t * 1.93);
  let turn = v.turn + 0.041 * Math.sin(t * 0.92);
  let forward = 0.018 * breath;
  let roll = (slouch ? -0.1 : 0.042) * (v.x > 35 ? -1 : 1);
  let nod = -0.069 + 0.027 * breath;
  if (playing) {
    forward += 0.173 + 0.066 * v.press;
    roll += 0.094 * Math.sin(t * 1.7);
    if (m === '欢呼') forward -= 0.32 * a;
    if (m === '懊恼') nod += 0.28 * a;
  } else if (curl) forward += 0.1;
  else if (slouch) forward -= 0.21 * (1 - lay);
  if (belly || joy) {
    forward += (belly ? 0.4 : -0.16) * a + 0.095 * chuckle;
    nod += -0.22 * a + 0.117 * chuckle;
    roll += a * Math.sin(5 * t) * 0.1;
  } else if (teary || shy || duck) {
    forward += (duck ? 0.284 : 0.152) * a + 0.021 * shake;
    nod += (shy ? 0.263 : 0.127) * a;
    turn += (duck ? -0.31 : 0.083) * a;
  } else if (lean || comfort || sweet) {
    turn = lerp(turn, side * (kiss ? 1.06 : lean ? 0.57 : 0.673), a);
    nod += a * (lean ? 0.24 : comfort ? 0.174 : -0.057);
    roll = lerp(roll, -side * (lean ? 0.3 : kiss ? 0.186 : 0.093), a);
    forward += (lean ? 0.19 : 0.05) * a + (lean ? 0.018 * shake : 0);
  }
  const sitting = date ? 0.5 : 0;
  const depth = date ? 0.02 : (curl ? -0.016 : slouch ? 0.171 : 0.155);
  const lift = 0.111 + sitting + lay * 0.044 + (curl ? 0.014 : 0);
  // A whole cushion lets the viewer lie on their side and curl their legs.
  // With a neighbour on either side the backrest still supports a recline.
  const leanIn = (date ? 0.62 : 1) * a * (lean ? 0.178 : comfort ? 0.084 : kiss ? 0.178 : sweet ? 0.044 : 0);
  relax(b, -1.55 * tilt - side * leanIn, depth, lift);
  b.pivot.position.x += tilt * 0.167 + side * leanIn * 0.26;
  if (kiss) b.pivot.position.x += side * (date ? 0.027 : 0.092) * a;
  if (lean) b.pivot.position.x += side * (date ? 0.029 : curl ? 0.183 : 0.149) * a;
  b.turn('Spine', forward * 0.74, turn * 0.336, roll);
  b.turn('Spine1', forward * 0.24, turn * 0.132, roll * 0.17);
  b.turn('Head', nod - forward * 0.49, turn * 0.68, 0.163 * tilt - roll * 0.25);
  for (const i of [-1, 1]) {
    const s = arm(i);
    const cross = legs && i === 1;
    // A few rigs have especially long shins. Fold them farther back
    // so the shoes settle at cushion height instead of entering the seat.
    const hip = curl ? -2.806 : cross ? -1.851 : -1.512;
    const knee = curl ? (b.role === 'seki' || b.role === 'sumire' ? 2.271 : b.role === 'sui-cat' ? 2.619 : 2.462) :
      cross ? 1.353 : slouch ? 1.327 : 1.543;
    b.turn(`${s}UpLeg`, lerp(hip, -0.812 + 0.105 * i, lay), cross ? -0.301 : 0, cross ? -0.113 : (curl ? 0.096 : 0.023) * i);
    b.turn(`${s}Leg`, lerp(knee, 1.4, lay) + 0.027 * Math.sin(t * 2 + i));
    b.turn(`${s}Foot`, curl ? -0.109 : cross ? 0.25 : 0.018);
  }
  if (!date && !curl && lay < 0.55) {
    let bringForward = 0;
    for (const link of ['LeftLeg', 'RightLeg']) {
      if (localBone(b, link, q)) bringForward = Math.max(bringForward, 0.579 - q.z);
    }
    b.pivot.position.z += Math.min(0.228, bringForward) * (1 - lay);
  }
}

// Hands are aimed only after both torsos have moved. Cues can reach a real
// neighbouring shoulder rather than a fixed point in the air.
const offset = new T.Vector3();
function contact(v: Watch, name: string, out: T.Vector3) {
  const p = v.friend?.b.rig.get(name)?.b;
  if (!p) return false;
  v.b.root.worldToLocal(p.getWorldPosition(out));
  return true;
}
export function hands(v: Watch) {
  const { b, mood: m, amount: a, aside: side, t, pose, date } = v;
  if (mascot(b.role)) return;
  const root = date ? 0.5 : 0;
  const { press } = v;
  const controller = v.pad ? pad(b, v.seat) : undefined;
  if (controller) {
    controller.position.set(Math.sin(t * 2.63) * 0.058, root + 0.297 + 0.047 * press + (m === '欢呼' ? 0.36 * a : 0), 0.47 - 0.044 * press);
    controller.rotation.set(0.218 + 0.148 * press, -0.16 * Math.cos(t * 1.72), 0.214 * Math.sin(t * 3.77));
  }
  for (const i of [-1, 1]) {
    const s = arm(i);
    let x = i * 0.138;
    let y = root + 0.187;
    let z = 0.387;
    let elbow = i * 0.61;
    let bend = -1;
    let back = -0.34;
    if (controller) {
      offset.set(i * 0.074, 0.001, -0.018).applyQuaternion(controller.quaternion).add(controller.position);
      grip(b, s, offset.x, offset.y, offset.z, i, -1, -0.55);
      wrap(b, s, 0.66);
      continue;
    }
    if (pose === '抱膝' && !date && localBone(b, `${s}Leg`, q)) {
      x = i * 0.076;
      y = q.y - 0.035;
      z = q.z + 0.097;
    }
    if (Math.abs(v.lie) > 0.001) {
      const lay = Math.abs(v.lie) * v.resting;
      x = lerp(x, 0.551 * v.lie, lay);
      y = lerp(y, (i === Math.sign(v.lie) ? 0.278 : 0.115), lay);
      z = lerp(z, i === Math.sign(v.lie) ? 0.125 : 0.329, lay);
    }
    if (date && a === 0 && b.role === 'cookie' && s === 'Right') continue;
    let tx = x;
    let ty = y;
    let tz = z;
    if (m === '捧腹' || m === '笑出声') {
      const belly = m === '捧腹';
      tx = (belly ? -0.046 : 0.091) * i;
      ty = root + (belly ? 0.267 + i * 0.037 : 0.367 + i * 0.163) + 0.025 * Math.sin(t * 13.84);
      tz = belly ? 0.457 : 0.35;
    } else if (m === '躲起来' || m === '捂脸' || (m === '抹眼泪' && i === 1) || (m === '鼻酸' && i === -1) || (m === '抱住' && i !== side)) {
      if (localBone(b, 'Head', q)) {
        const wipe = m === '抹眼泪';
        const peek = m === '抱住';
        const lift = b.role === 'sui-cat' ? 0.077 : b.role === 'sui-blue' ? 0.045 : b.role === 'sui' ? -0.021 : 0;
        tx = q.x + i * (wipe ? 0.078 + 0.038 * Math.sin(6 * t) : peek ? -0.019 : 0.047);
        ty = q.y + lift + (wipe ? 0.031 : m === '鼻酸' ? -0.022 : 0.057);
        tz = q.z + (b.role === 'cookie' ? 0.283 : peek ? 0.159 : 0.182);
        elbow = i * 0.69;
        back = 0.14;
      }
    } else if ((m === '抱住' || m === '安慰' || m === '脸颊吻') && i === side && contact(v, `${arm(-side)}Arm`, q)) {
      tx = q.x - i * (m === '抱住' ? 0.012 : 0.029);
      ty = q.y + (m === '安慰' ? 0.052 * Math.abs(Math.sin(5 * t)) : -0.046);
      tz = q.z + (m === '安慰' ? -0.086 : m === '抱住' ? 0.086 : 0.071);
      bend = -0.441;
      back = m === '安慰' ? -1.16 : 0.35;
    } else if (m === '靠近' || m === '心动') {
      tx = 0.043 * i;
      ty = root + 0.423 + 0.022 * Math.cos(4 * t);
      tz = 0.325;
    }
    grip(b, s, lerp(x, tx, a), lerp(y, ty, a), lerp(z, tz, a), elbow, bend, back);
    const hold = m === '抱住' && side === i;
    wrap(b, s, 0.164 + (hold ? 0.67 : m === '抹眼泪' ? 0.517 : m === '捂脸' ? -0.07 : 0.086) * a);
  }
  const blush = m === '脸颊吻' || m === '捂脸' || m === '心动' || m === '靠近';
  flushFace(b, (blush ? 0.72 : m === '捧腹' || m === '抱住' ? 0.382 : 0.127) * a, a > 0.26 && m === '抹眼泪' ? 'tear' : false, t);
}

export function sharedDesk(b: Puppet, front: boolean, t: number, weight: number) {
  if (mascot(b.role)) {
    b.pivot.scale.setScalar(0.62);
    b.pivot.position.z = -weight * 0.067;
    b.pivot.rotation.y = 0.083 * Math.cos(t * 3);
    return;
  }
  const tick = Math.sin(t * 11);
  const change = smoothstep(Math.sin(t * 1.53), 0.47, 0.96);
  // Align the pelvis, not the model origin. Some rigs have long tails and
  // an offset root. Their hips must stay over the other guest's thighs.
  if (localBone(b, 'Hips', q)) {
    b.pivot.position.x += ((front ? 0.08 : 0.016) - q.x) * weight;
    b.pivot.position.z += ((front ? -0.046 : -0.082) - q.z) * weight;
    b.pivot.position.y += ((front ? 0.086 : 0.126) - q.y) * weight;
  }
  b.turn('Spine', front ? 0.184 : 0.097, (front ? 0.047 : -0.103) * weight, (front ? -0.04 : 0.228) * weight);
  b.turn('Head', front ? 0.128 : -0.066, change * (front ? 0.652 : -0.611), 0.042 * tick);
  for (const i of [-1, 1]) {
    const s = arm(i);
    b.turn(`${s}UpLeg`, front ? -1.076 : -1.526, 0, i * (front ? 0.026 : 0.197));
    b.turn(`${s}Leg`, front ? 1.264 : 1.621);
    if (front) grip(b, s, i * 0.116 + 0.086, 0.194 + tick * i * 0.012, 0.321 + 0.028 * Math.cos(t * 5 + i), i * 0.56, -1, 0.04);
    else if (i < 0) grip(b, s, -0.376, 0.373 + 0.009 * tick, 0.472, -1, -1, -0.33);
    else grip(b, s, 0.258 + 0.063 * change, 0.342 + 0.33 * change, 0.164 + 0.188 * change, 1, -1, -0.4);
    wrap(b, s, front ? 0.293 + 0.097 * tick * i : 0.294);
  }
}
