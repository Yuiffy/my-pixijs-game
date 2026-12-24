import * as T from 'three';
import type { Puppet } from './actors';
import type { Spot } from './loft';
import { mascot } from './crew';
import { box, std } from './materials';
import { grip, localBone } from './home-grip';

const tools = new WeakMap<Puppet, T.Group>();
const birch = std('#efbf77');
const mint = std('#4baea7');
const white = std('#fff2cc');
const red = std('#d64444');
const tracked = new T.Vector3();

// Tools live in local coordinates of the actor, separate from shared GLB assets.
function tool(b: Puppet, act: string, t: number) {
  let g = tools.get(b);
  if (!g) {
    g = new T.Group();
    tools.set(b, g);
    b.root.add(g);
  }
  if (g.name !== act) {
    g.clear();
    g.name = act;
    if (act === 'mop' || act === 'sweep') {
      box(g, mint, 0, 0.78, 0, 0.036, 1.42, 0.036);
      box(g, birch, 0, 0.15, 0, 0.41, 0.07, 0.11);
      for (let i = -5; i <= 5; i++) box(g, act === 'sweep' ? birch : white, i * 0.038, 0.087, 0, 0.032, 0.14, act === 'sweep' ? 0.06 : 0.21);
    } else if (act === 'pool') {
      box(g, birch, 0, 0, 0, 0.026, 0.026, 1.66);
      box(g, mint, 0, 0, -0.63, 0.038, 0.038, 0.44);
    } else if (act === 'ping') {
      box(g, birch, 0, -0.12, 0, 0.038, 0.16, 0.028);
      box(g, red, 0, 0, 0, 0.166, 0.18, 0.036);
    } else if (act === 'brush') {
      box(g, mint, -0.09, 0, 0, 0.23, 0.025, 0.025);
      box(g, white, 0, 0, -0.024, 0.049, 0.029, 0.041);
    } else if (act === 'towel') {
      box(g, white, 0, 0, 0, 0.31, 0.18, 0.044);
      box(g, mint, 0, -0.04, 0, 0.32, 0.02, 0.05);
    } else if (act === 'basin') {
      box(g, mint, 0, 0.06, 0, 0.49, 0.1, 0.44);
      box(g, white, 0, 0.115, 0, 0.55, 0.03, 0.49);
      box(g, mint, 0, 0.131, 0, 0.5, 0.01, 0.44);
    } else if (act === 'ice') {
      box(g, birch, 0, -0.07, 0, 0.029, 0.16, 0.03);
      box(g, white, 0, 0.044, 0, 0.076, 0.14, 0.06);
      box(g, red, 0, 0.066, 0, 0.08, 0.105, 0.066);
    } else if (act === 'drink') {
      box(g, mint, 0, 0, 0, 0.09, 0.17, 0.09);
      box(g, white, 0, 0.07, 0, 0.092, 0.027, 0.092);
    }
  }
  const beat = Math.sin(3.4 * t);
  g.visible = true;
  g.rotation.set(0, 0, 0);
  if (act === 'mop' || act === 'sweep') {
    g.position.set(beat * 0.41, 0, 0.59 + 0.071 * beat);
    g.rotation.set(-0.29, 0, 0.36 * beat);
  } else if (act === 'pool') {
    g.position.set(-0.27, 0.93, 0.38 + 0.22 * beat);
    g.rotation.x = 0.045;
  } else if (act === 'ping') {
    g.position.set(-0.37 + 0.17 * beat, 1.22 + 0.16 * beat, 0.47 + 0.22 * beat);
    g.rotation.z = beat;
  } else if (act === 'brush') {
    g.position.set(0.074 * Math.sin(t * 15), b.size * 0.75, 0.27);
  } else if (act === 'towel') {
    g.position.set(0, b.size * 0.74 + 0.072 * beat, 0.31);
  } else if (act === 'basin') {
    g.position.set(0, 0, 0.39);
  } else if (act === 'drink' || act === 'ice') {
    g.position.set(-0.086, b.size * 0.73 + 0.09 * beat, 0.265);
    g.rotation.x = -0.5 - 0.55 * beat;
  }
}

export function hideTool(b: Puppet) {
  const g = tools.get(b);
  if (g) g.visible = false;
}

// Apply after Puppet.update. Seated anchors specify the cushion surface, beds
// use the centre of the mattress and point toward the foot of the bed.
export function activityPose(b: Puppet, spot: Spot, t: number, elapsed = t) {
  const { act, yaw } = spot;
  const body = spot.seat || { x: spot.x, y: 0, z: spot.z };
  const { root, pivot } = b;
  const beat = Math.sin(3.4 * t);
  const slow = Math.sin(t * 1.3);
  root.rotation.y = Math.PI - yaw;
  root.position.set(body.x, body.y, body.z);
  b.shadow.visible = !spot.seat;
  // Spring between the two circular pads, then vault onto the top shelf.
  // Keep the body clear of the protruding shelf until the final landing.
  const climb = act === 'cat' && elapsed < 2.18;
  if (climb) {
    const from = [
      [0, 0, 1.43],
      [-0.58, 0.626, 0.58],
      [0.58, 1.16, 0.58],
      [0, body.y, 0],
    ];
    const phase = Math.min(2.999, elapsed / 0.725);
    const i = Math.floor(phase);
    const s = phase - i;
    const spring = Math.sin(Math.PI * s);
    const blend = T.MathUtils.smoothstep(s, 0, 1);
    const pos = (axis: number) => T.MathUtils.lerp(from[i][axis], from[i + 1][axis], blend);
    const face = T.MathUtils.smoothstep(s, 0.42, 1);
    const settle = i === 2 ? T.MathUtils.smoothstep(s, 0.61, 1) : 0;
    const depth = (i === 2 ? 0.58 * (1 - T.MathUtils.smoothstep(s, 0.34, 0.91)) : pos(2)) + 0.34 * spring;
    root.position.set(body.x + pos(0), pos(1) + spring * 0.39, body.z + depth);
    root.rotation.y = i === 0 ? -2.41 - 2.26 * face : i === 1 ? 1.61 - 2.08 * face : -0.47 * (1 - blend);
    pivot.position.y = -0.31 + 0.16 * spring - 0.42 * settle;
    b.turn('Spine', 0.83 - 0.33 * spring);
    b.turn('Head', -0.41);
    for (const side of [-1, 1]) {
      const limb = side > 0 ? 'Left' : 'Right';
      b.turn(`${limb}UpLeg`, -1.36 + 0.56 * side * spring - 1.37 * settle);
      b.turn(`${limb}Leg`, 1.72 - 0.25 * spring + 0.62 * settle);
      b.turn(`${limb}Arm`, -0.53 - 1.11 * spring, 0, -0.16 * side);
      b.turn(`${limb}ForeArm`, -0.77 + 0.46 * spring);
    }
    if (mascot(b.role)) pivot.position.y = 0;
    return;
  }
  if (mascot(b.role)) {
    pivot.position.y = Math.abs(beat) * (act === 'wheel' ? 0.21 : 0.028);
    pivot.rotation.z = act === 'sleep' ? 0.14 : slow * 0.12;
    return;
  }
  const wash = spot.id === 'wash' ? ['brush', 'towel', 'basin'][Math.floor(elapsed / 4) % 3] : '';
  if (wash) tool(b, wash, t);
  else if (act === 'drink') tool(b, spot.id === 'fridge' && t % 10 > 5 ? 'ice' : 'drink', t);
  else if (['mop', 'sweep', 'pool', 'ping'].includes(act)) tool(b, act, t);
  const sleep = act === 'sleep';
  const curl = act === 'wardrobe' || act === 'cat';
  const sit = curl || act === 'sit' || act === 'pc' || act === 'wc';
  const lifting = act === 'pull' || act === 'dip' || act === 'pole';
  const jumping = act === 'wheel' || act === 'dance' || act === 'spar';
  const running = Math.sin(10 * t);
  const cycle = (1 - Math.cos(elapsed * 2.66)) / 2;
  const stride = Math.sin(elapsed * 5.87);
  const height = 1.68 * T.MathUtils.smoothstep((1 - Math.cos(elapsed * 0.99)) / 2, 0, 1);
  if (sleep) {
    pivot.rotation.x = -Math.PI / 2;
    pivot.position.set(0, 0.17 + slow * 0.009, b.size * 0.5);
    b.turn('Head', -0.06, 0.29);
  } else if (sit) {
    if (localBone(b, 'LeftUpLeg', tracked)) pivot.position.y += 0.089 - tracked.y;
    else pivot.position.y = 0.095 - b.size * 0.473;
    if (curl) pivot.position.z = -0.12;
    if (act === 'pc') pivot.position.z = 0.077;
    b.turn('Spine', curl ? 0.58 + 0.035 * slow : act === 'pc' ? 0.27 : -0.056, 0.06 * slow);
    b.turn('Head', curl ? 0.35 : -0.06, 0.13 * slow);
  } else if (lifting) {
    const pole = act === 'pole';
    b.turn('Spine', act === 'dip' ? 0.27 : 0.06, 0, pole ? 0.051 * stride : 0);
    b.turn('Head', pole ? -0.4 : -0.13);
    pivot.position.z = pole ? -0.065 : act === 'dip' ? -0.069 : -0.19;
    if (pole) {
      pivot.position.y = 0.13 + height + 0.056 * Math.abs(stride);
    } else if (localBone(b, 'LeftArm', tracked)) {
      // Adjust to each skeleton's actual shoulder height rather than its hair.
      const target = act === 'dip' ? 1.72 - 0.29 * cycle : 1.91 + 0.31 * cycle;
      pivot.position.y += target - tracked.y;
    }
  } else if (jumping) {
    pivot.position.y = Math.abs(running) * (act === 'dance' ? 0.17 : 0.068) - (act === 'wheel' ? 0.063 : 0);
    b.turn('Spine', 0.15, 0.31 * beat, act === 'dance' ? 0.18 * slow : 0);
  } else if (wash) {
    b.turn('Spine', wash === 'basin' ? 0.32 : 0.14);
    b.turn('Head', wash === 'basin' ? 0.41 : 0.034);
  } else if (act === 'pet') {
    pivot.position.set(0, -0.36, spot.id === 'pet' ? -0.16 : 0);
    b.turn('Spine', 0.29);
    b.turn('Head', -0.27, 0.14 * slow);
  } else {
    const lean = act === 'pool' ? 0.72 : act === 'wash' ? 0.43 : act === 'drink' ? -0.09 : 0.12;
    b.turn('Spine', lean, 0.19 * beat);
    b.turn('Head', -0.4 * lean, slow * 0.069);
  }
  for (const side of [-1, 1]) {
    const arm = side > 0 ? 'Left' : 'Right';
    const wave = beat * side;
    let hip = -0.12;
    let knee = 0.18;
    let shoulder = -0.16;
    let elbow = -0.36;
    let spread = -0.27;
    if (sleep) {
      hip = side < 0 ? -0.15 : 0;
      knee = -hip * 1.82;
      shoulder = -0.11;
      elbow = -0.21;
    } else if (sit) {
      hip = curl ? -2.79 : -1.53;
      knee = curl ? 2.32 : 1.54 + 0.13 * wave;
      shoulder = curl ? -1.13 : act === 'pc' ? -0.78 + wave * 0.08 : -0.34;
      elbow = curl ? -0.91 : -0.72;
    } else if (lifting) {
      hip = act === 'pole' ? -0.94 + 0.58 * stride * side : -0.48;
      knee = act === 'pole' ? 1.12 - 0.58 * stride * side : 1.12 - 0.37 * wave;
      shoulder = act === 'dip' ? 0.51 : act === 'pole' ? -1.88 + 0.57 * wave : -2.67 + 0.5 * slow;
      elbow = act === 'dip' ? -0.55 + 0.39 * slow : -0.56 - 0.48 * slow;
      spread = act === 'pole' ? -0.34 : -0.06;
    } else if (jumping) {
      hip = -0.28 - 0.68 * running * side;
      knee = 0.36 + Math.max(0, Math.cos(10 * t) * side) * 0.88;
      shoulder = act === 'dance' ? -1.66 + wave : act === 'spar' ? -1.1 - 0.54 * wave : 0.62 * side * running;
      elbow = act === 'spar' ? -1.02 + 0.88 * wave : -0.82;
      if (act === 'dance') spread = 0.57;
    } else if (act === 'pet') {
      hip = -1.24;
      knee = 1.91;
      shoulder = side > 0 ? 0.05 : -0.36 + 0.25 * beat;
    } else if (act === 'dry' || act === 'shower') {
      shoulder = -2.16 + 0.36 * wave;
      elbow = act === 'dry' ? -0.49 : -1.49;
    } else if (wash === 'basin') {
      if (side < 0) {
        hip = -0.99 - 0.17 * beat;
        knee = 1.19;
      }
    } else if (wash === 'towel') {
      shoulder = -0.78 - 0.14 * beat;
      elbow = -1.91;
    } else if (act === 'drink' || wash === 'brush') {
      if (side < 0) {
        shoulder = -0.83 - 0.19 * beat;
        elbow = -1.92;
      }
    } else if (act === 'wash' || act === 'cook') {
      shoulder = -0.73 + 0.18 * wave;
      elbow = (act === 'wash' ? -1.49 : -0.76) + 0.22 * wave;
    } else if (act === 'pool' || act === 'ping') {
      shoulder = side > 0 ? -1.14 : -0.52 - 0.43 * beat;
      elbow = side > 0 ? -0.2 : -1.1 + 0.38 * beat;
    } else if (act === 'sweep' || act === 'mop') {
      shoulder = -0.75 + 0.26 * wave;
      elbow = -0.61 - 0.49 * side;
    }
    b.turn(`${arm}UpLeg`, hip, 0, 0.026 * side);
    b.turn(`${arm}Leg`, knee);
    b.turn(`${arm}Arm`, shoulder, 0, spread * side);
    b.turn(`${arm}ForeArm`, elbow);
    if (act === 'pull') grip(b, arm, 0.309 * side, 2.26, -0.02, side, -1, -0.62);
    if (act === 'dip') grip(b, arm, 0.368 * side, 1.32, -0.02, side * 0.25, 0.2, -1);
    if (act === 'pole' && localBone(b, `${arm}Arm`, tracked)) {
      const y = tracked.y + 0.132 + 0.155 * stride * side;
      grip(b, arm, 0.034 * side, y, 0.29, 0.5 * side, -1, 0);
    }
    if (curl && localBone(b, `${arm}Leg`, tracked)) {
      grip(b, arm, 0.03 * side, tracked.y - 0.07, tracked.z + 0.083, 0.74 * side, -1, 0.44);
    }
    if (act === 'pet' && side < 0) {
      grip(b, arm, -0.12 + 0.11 * beat, 1.04 + 0.046 * slow, 0.39, -0.6, -1, 0);
    }
    if (act === 'pc') {
      grip(b, arm, side > 0 ? 0.12 : -0.28, 0.91 - body.y + 0.012 * wave, 0.49, side * 0.46, -1, -0.21);
    }
    if (act === 'mop' || act === 'sweep') {
      const g = tools.get(b)!;
      tracked
        .set(0, (side > 0 ? 0.63 : 0.48) * b.size, 0)
        .applyQuaternion(g.quaternion)
        .add(g.position);
      grip(b, arm, tracked.x, tracked.y, tracked.z, side * 0.55, -1, 0);
    }
    if (wash === 'brush' && side < 0) {
      grip(b, arm, -0.13 + 0.074 * Math.sin(t * 15), b.size * 0.75, 0.27, -1, -1, 0);
    }
    if (wash === 'towel') grip(b, arm, side * 0.14, b.size * 0.74 + 0.072 * beat, 0.31, side, -1, 0);
    if (act === 'drink' && side < 0) {
      const prop = tools.get(b)!;
      grip(b, arm, prop.position.x, prop.position.y - 0.05, prop.position.z, -1, -1, 0);
    }
  }
}
