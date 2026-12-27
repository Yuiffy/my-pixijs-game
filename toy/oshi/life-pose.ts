import { atMeal } from './meal-pose';

import { hobbyPose, fold } from './home-hobby-pose';
import { dance } from './dance';
import { sportsPose, hideSports } from './sports-pose';
import type { RecHall } from './rec-hall';
import * as T from 'three';
import type { Puppet } from './actors';
import type { Spot } from './loft';
import { mascot } from './crew';
import { box, std } from './materials';
import { grip, localBone } from './home-grip';
import { gymPose, clearGym } from './gym-pose';
import { soakPose, washPose, hideToiletries } from './wash-pose';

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
    } else if (act === 'cook') {
      box(g, birch, 0, 0, 0.178, 0.026, 0.026, 0.42);
      box(g, mint, 0, 0, 0.41, 0.078, 0.024, 0.106);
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
    // Tilt just the shaft. The lower head remains flat through the stroke.
    const sweep = act === 'sweep';
    const x = sweep ? 0.36 * beat : 0.13 * Math.sin(t * 1.7);
    const z = sweep ? 0.61 - 0.08 * beat * beat : 0.64 + 0.196 * beat;
    g.position.set(x, 0, z);
    const rod = g.children[0];
    rod.rotation.set(0.23 - z, 0, x);
    rod.position.set(0, 0.64, 0).applyQuaternion(rod.quaternion);
    rod.position.y += 0.15;
  } else if (act === 'cook') {
    g.position.set(-0.268 + 0.082 * beat, 1.31 + 0.034 * Math.cos(t * 3.4), 0.56);
    g.rotation.set(0.201 + 0.055 * Math.cos(t * 3.4), -0.23 + 0.054 * beat, 0);
  } else if (act === 'drink' || act === 'ice') {
    const sip = T.MathUtils.smoothstep(0.5 - 0.5 * Math.cos(2.35 * t), 0.22, 0.88);
    g.position.set(-0.184 + 0.157 * sip, b.size * (0.604 + 0.203 * sip), 0.261 - 0.033 * sip);
    g.rotation.x = act === 'ice' ? -0.47 * sip : -1.16 * sip;
  }
}

export function hideTool(b: Puppet) {
  fold(b);
  clearGym(b);
  hideToiletries(b);
  hideSports(b);
  const g = tools.get(b);
  if (g) g.visible = false;
}

// Apply after Puppet.update. Seated anchors specify the cushion surface, beds
// use the centre of the mattress and point toward the foot of the bed.
export function activityPose(b: Puppet, spot: Spot, t: number, elapsed = t, games?: RecHall) {
  const { act, yaw } = spot;
  if (act === 'pool' || act === 'ping') return sportsPose(b, spot, games, elapsed);
  const body = spot.seat || { x: spot.x, y: 0, z: spot.z };
  const { root, pivot } = b;
  const beat = Math.sin(3.4 * t);
  const slow = Math.sin(t * 1.3);
  root.rotation.set(0, Math.PI - yaw, 0);
  root.position.set(body.x, body.y, body.z);
  b.shadow.visible = !spot.seat;
  if (atMeal(b, spot, elapsed)) return;
  if (hobbyPose(b, spot, elapsed)) return;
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
  if (act === 'soak') return soakPose(b, elapsed);
  if (spot.id === 'wash' || spot.id === 'homeWash') return washPose(b, elapsed, spot.id === 'homeWash');
  if (act === 'dance') return dance(b, t, games);
  if (gymPose(b, act, act === 'spar' ? t : elapsed, games)) return;
  if (act === 'drink') tool(b, spot.id === 'fridge' && Math.floor(elapsed / 5.35) % 2 ? 'ice' : 'drink', elapsed);
  else if (spot.id === 'cook') tool(b, 'cook', t);
  else if (['mop', 'sweep'].includes(act)) tool(b, act, t);
  const sleep = act === 'sleep';
  const curl = act === 'wardrobe' || act === 'cat';
  const sit = curl || act === 'sit' || act === 'pc' || act === 'wc';
  const jumping = act === 'wheel' || act === 'spar';
  const running = Math.sin(10 * t);
  if (sleep) {
    pivot.rotation.x = -Math.PI / 2;
    pivot.position.set(0, 0.18, b.size * 0.47);
    b.turn('Spine', 0.012 * slow, 0.071);
    b.turn('Head', -0.06, 0.29 + 0.085 * Math.sin(t * 0.31));
  } else if (sit) {
    if (localBone(b, 'LeftUpLeg', tracked)) pivot.position.y += 0.089 - tracked.y;
    else pivot.position.y = 0.095 - b.size * 0.473;
    if (curl) pivot.position.z = -0.12;
    if (act === 'sit' && spot.id.startsWith('sofa')) pivot.position.z = 0.155;
    if (act === 'pc') pivot.position.z = 0.077;
    b.turn('Spine', curl ? 0.58 + 0.035 * slow : act === 'pc' ? 0.27 : -0.056, 0.06 * slow);
    b.turn('Head', curl ? 0.35 : -0.06, 0.13 * slow);
  } else if (jumping) {
    pivot.position.y = Math.abs(running) * 0.068 - (act === 'wheel' ? 0.063 : 0);
    b.turn('Spine', 0.15, 0.31 * beat, 0);
  } else if (act === 'pet') {
    pivot.position.set(0, -0.331, 0);
    b.turn('Spine', 0.42);
    b.turn('Head', -0.19, 0.14 * slow);
  } else {
    if (act === 'dry') pivot.position.z = 0.56;
    if (act === 'look') pivot.position.z = 0.48;
    if (spot.id === 'cook') pivot.position.z = 0.175;
    const lean = act === 'wash' ? 0.43 : act === 'drink' ? 0.005 : act === 'look' ? 0.38 : act === 'cook' ? 0.31 : 0.12;
    b.turn('Spine', lean, 0.19 * beat);
    b.turn('Head', -0.4 * lean, act === 'look' ? 0.51 * Math.sin(t * 0.55) : slow * 0.069);
  }
  for (const side of [-1, 1]) {
    const arm = side > 0 ? 'Left' : 'Right';
    const wave = beat * side;
    let hip = -0.12;
    let knee = 0.18;
    let shoulder = -0.16;
    let elbow = -0.36;
    const spread = -0.27;
    if (sleep) {
      hip = side < 0 ? -0.15 : 0;
      knee = -hip * 1.82;
      shoulder = -0.11;
      elbow = -0.21;
    } else if (sit) {
      hip = curl ? -2.79 : -1.53;
      knee = curl ? 2.32 : 1.54 + 0.043 * side * slow;
      shoulder = curl ? -1.13 : act === 'pc' ? -0.78 + wave * 0.08 : -0.34;
      elbow = curl ? -0.91 : -0.72;
    } else if (jumping) {
      hip = -0.28 - 0.68 * running * side;
      knee = 0.36 + Math.max(0, Math.cos(10 * t) * side) * 0.88;
      shoulder = act === 'spar' ? -1.1 - 0.54 * wave : 0.62 * side * running;
      elbow = act === 'spar' ? -1.02 + 0.88 * wave : -0.82;
    } else if (act === 'pet') {
      hip = -1.24;
      knee = 1.91;
      shoulder = side > 0 ? 0.05 : -0.36 + 0.25 * beat;
    } else if (act === 'dry' || act === 'shower') {
      shoulder = -2.16 + 0.36 * wave;
      elbow = act === 'dry' ? -0.49 : -1.49;
    } else if (act === 'drink') {
      if (side < 0) {
        shoulder = -0.83 - 0.19 * beat;
        elbow = -1.92;
      }
    } else if (act === 'wash' || act === 'cook') {
      shoulder = -0.73 + 0.18 * wave;
      elbow = (act === 'wash' ? -1.49 : -0.76) + 0.22 * wave;
    } else if (act === 'sweep' || act === 'mop') {
      shoulder = -0.75 + 0.26 * wave;
      elbow = -0.61 - 0.49 * side;
    }
    b.turn(`${arm}UpLeg`, hip, 0, 0.026 * side);
    b.turn(`${arm}Leg`, knee);
    b.turn(`${arm}Arm`, shoulder, 0, spread * side);
    b.turn(`${arm}ForeArm`, elbow);
    if (sleep && side > 0) grip(b, arm, 0.042, 0.294, -0.19, 1, -0.2, 0);
    if (act === 'sit') grip(b, arm, 0.122 * side, 0.18, pivot.position.z + 0.269, side, -0.42, -1);
    if (act === 'look') grip(b, arm, 0.268 * side, 1.01, 0.89, side, -1, 0);
    if (act === 'dry') grip(b, arm, -0.1 + 0.129 * side, 1.703 + 0.147 * wave, 0.874, side, -1, -0.3);
    if (spot.id === 'cook') {
      const spoon = tools.get(b)!.position;
      if (side < 0) grip(b, arm, spoon.x, spoon.y, spoon.z, -1, -1, -0.2);
      else grip(b, arm, 0.35, 1.15, 0.49, 0.5, -1, -0.44);
    }
    if (curl && localBone(b, `${arm}Leg`, tracked)) {
      grip(b, arm, 0.03 * side, tracked.y - 0.07, tracked.z + 0.083, 0.74 * side, -1, 0.44);
    }
    if (act === 'pet' && side < 0) {
      grip(b, arm, -0.096 + 0.114 * beat, 0.859 + 0.044 * slow, 0.432, -0.6, -1, 0);
    }
    if (act === 'pc') {
      const press = Math.sin(t * 14);
      const target = side > 0 ? 0.12 + 0.051 * beat : -0.414 + 0.029 * slow;
      grip(b, arm, target, 0.91 - body.y + 0.013 * side * press, 0.524 + 0.023 * wave, side * 0.46, -1, -0.21);
    }
    if (act === 'mop' || act === 'sweep') {
      const g = tools.get(b)!;
      tracked
        .set(0, (side > 0 ? 0.685 : 0.562) * b.size - 0.15, 0)
        .applyQuaternion(g.children[0].quaternion)
        .add(g.position);
      tracked.y += 0.15;
      grip(b, arm, tracked.x, tracked.y, tracked.z, side * 0.55, -1, 0);
    }
    if (act === 'drink' && side < 0) {
      const prop = tools.get(b)!;
      tracked
        .set(0, prop.name === 'ice' ? -0.092 : -0.034, 0)
        .applyQuaternion(prop.quaternion)
        .add(prop.position);
      grip(b, arm, tracked.x, tracked.y, tracked.z, -1, -1, 0);
    }
  }
}
