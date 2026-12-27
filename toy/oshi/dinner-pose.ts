import * as T from 'three';
import type { Puppet } from './actors';
import type { Role } from './entity';
import { box, paint, std } from './materials';
import { grip, localBone, wrap } from './home-grip';
import { mascot } from './crew';
import { edible } from './meal-model';
import { floorY } from './loft';
import { inBowl, isDrink } from './provisions';

// The rigs have different head origins. These are measured at rest (metres),
// not screen coordinates. The new socket is parented to the animated head.
const cheeks: Partial<Record<Role, [number, number, number]>> = {
  sui: [0.067, 0.004, 0.113],
  'sui-pony': [0.061, -0.001, 0.093],
  'sui-blue': [0.065, 0.076, 0.105],
  'sui-jirai': [0.055, 0.016, 0.071],
  'sui-cat': [0.055, 0.112, 0.09],
  shiori: [0.064, 0.02, 0.104],
  nana: [0.062, 0.02, 0.093],
  mofu: [0.062, 0.029, 0.104],
  nagisa: [0.062, 0.01, 0.114],
  mizuki: [0.064, 0.03, 0.094],
  rhea: [0.058, 0.024, 0.092],
  harei: [0.064, 0.029, 0.108],
  sumi: [0.064, 0.013, 0.113],
  seki: [0.068, 0.029, 0.109],
  hazel: [0.058, 0.018, 0.093],
  azi: [0.071, 0.02, 0.119],
  kloa: [0.059, 0.021, 0.083],
  viridis: [0.062, 0.025, 0.115],
  xingsha: [0.061, 0.03, 0.101],
  chu2u: [0.058, 0.029, 0.09],
  yua: [0.061, 0.01, 0.119],
  mitsuri: [0.073, 0.023, 0.143],
  liko: [0.063, 0.016, 0.082],
  izayoi: [0.049, 0.087, 0.104],
  sumire: [0.059, 0.02, 0.092],
  joi: [0.059, 0.017, 0.106],
  nightin: [0.064, 0.012, 0.095],
  michiya: [0.058, 0.02, 0.089],
  nailv: [0.059, 0.017, 0.085],
  otter: [0.101, 1.139, 0.215],
  manqu: [0.156, 0.511, 0.462],
};
const faceCache = new WeakMap<Puppet, ReturnType<typeof face>>();
const blush = new T.PlaneGeometry(0.081, 0.047);
const bead = new T.SphereGeometry(1, 10, 8);
const dew = new T.MeshStandardMaterial({ color: 0x8fdcff, emissive: 0x417a95, roughness: 0.19 });
const glint = new T.MeshBasicMaterial({ color: 0xe5ffff });
let gradient: T.Texture | undefined;
function face(b: Puppet) {
  const anchor = new T.Group();
  anchor.name = 'reaction-face';
  const joint = b.rig.get('Head');
  const [x, y, z] = cheeks[b.role] || [0.064, 0.011, 0.108];
  if (b.lips) {
    b.lips.add(anchor);
  } else if (joint) {
    joint.b.add(anchor);
    anchor.quaternion.copy(joint.rest).invert().multiply(joint.axis);
    const scale = joint.b.getWorldScale(new T.Vector3());
    anchor.scale.set(1 / scale.x, 1 / scale.y, 1 / scale.z);
    if (b.role === 'izayoi') {
      // This rig leans out of the centre of its large crescent ornament.
      anchor.position.set(-0.048, 0, 0).applyQuaternion(anchor.quaternion).multiply(anchor.scale);
    }
  } else b.pivot.add(anchor);
  if (!gradient) gradient = paint(128, 128, (c) => {
    const wash = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    wash.addColorStop(0, '#fa3656cd');
    wash.addColorStop(0.51, '#fe476396');
    wash.addColorStop(0.84, '#ff688c49');
    wash.addColorStop(1, '#fa456700');
    c.fillStyle = wash;
    c.fillRect(0, 0, 128, 128);
    c.lineWidth = 4.5;
    c.lineCap = 'round';
    c.strokeStyle = '#b8264896';
    for (let i = -1; i <= 1; i++) {
      c.beginPath();
      c.moveTo(69 + i * 20, 49);
      c.lineTo(59 + i * 20, 78);
      c.stroke();
    }
  });
  const material = new T.MeshBasicMaterial({ map: gradient, transparent: true, depthWrite: false });
  const drops = [-1, 1].map((d) => {
    const cheek = new T.Mesh(blush, material);
    cheek.position.set(d * x, y, z);
    cheek.rotation.y = d * 0.331;
    cheek.scale.setScalar(x / 0.069);
    anchor.add(cheek);
    const drop = new T.Group();
    const body = new T.Mesh(bead, dew);
    body.scale.set(0.012, 0.021, 0.011);
    const shine = new T.Mesh(bead, glint);
    shine.scale.set(0.0035, 0.007, 0.0028);
    shine.position.set(0.003, 0.007, 0.01);
    drop.add(body, shine);
    anchor.add(drop);
    return drop;
  });
  return { anchor, material, drops, x, y, z };
}
export function flushFace(b: Puppet, intensity: number, sweat: boolean | 'tear', time: number) {
  let fx = faceCache.get(b);
  if (!sweat && intensity <= 0) {
    if (fx) fx.anchor.visible = false;
    return;
  }
  if (!fx) {
    fx = face(b);
    faceCache.set(b, fx);
  }
  const { anchor, material, x, y, z } = fx;
  anchor.visible = true;
  material.opacity = T.MathUtils.clamp(intensity, 0, 1);
  material.visible = intensity > 0;
  if (b.lips) anchor.position.set(0, 0.008, -z - 0.008);
  const tears = sweat === 'tear';
  fx.drops.forEach((drop, i) => {
    drop.visible = !!sweat && (i === 0 || tears);
    if (!drop.visible) return;
    const phase = (time * (tears ? 0.94 : 1.21) + 0.413 * i) % 1;
    const k = Math.sin(phase * Math.PI);
    const d = i ? 1 : -1;
    drop.position.set(d * x * (tears ? 0.76 : 1.84), y + (tears ? 0.029 : 0.087) - phase * (tears ? 0.076 : 0.101), z + (tears ? 0.023 : 0.009));
    drop.rotation.z = d * (tears ? 0.085 : 0.236);
    drop.scale.setScalar((tears ? 0.89 : 1.31) * Math.sqrt(k));
  });
}

const { smoothstep: step } = T.MathUtils;
const head = new T.Vector3();
const left = new T.Vector3();
const right = new T.Vector3();
const origin = new T.Vector3();
const destination = new T.Vector3();
const wood = std('#994431');
const bamboo = std('#ffca82');
const lacquer = std('#156969');
const cream = std('#ffeace');
const silk = std('#ef694a');

const wheel = new T.CylinderGeometry(0.063, 0.063, 0.052, 12);
const rubber = std('#342c2b');
// The two mascots have no articulated wrists. Give them a wheeled serving
// cart with a low push bar rather than pretending they have human hands.
function trolley(b: Puppet, tray: T.Object3D) {
  const height = b.size * 0.46;
  box(tray, lacquer, 0, 0.146 - height, 0, 0.467, 0.058, 0.279);
  box(tray, bamboo, 0, 0.002, -0.279, 0.437, 0.035, 0.037);
  for (const d of [-1, 1]) {
    box(tray, bamboo, 0.208 * d, 0, -0.218, 0.03, 0.034, 0.14);
    for (const s of [-1, 1]) {
      box(tray, wood, 0.189 * d, 0.054 - height / 2, s * 0.102, 0.033, height - 0.093, 0.035);
      const tyre = new T.Mesh(wheel, rubber);
      tyre.rotation.z = Math.PI / 2;
      tyre.position.set(d * 0.189, 0.061 - height, s * 0.102);
      tray.add(tyre);
    }
  }
}

function carrier(owner: Puppet) {
  const tray = new T.Group();
  tray.name = 'dinner-tray';
  box(tray, wood, 0, 0, 0, 0.538, 0.041, 0.333);
  box(tray, bamboo, 0, 0.017, 0, 0.512, 0.017, 0.317);
  if (mascot(owner.role)) trolley(owner, tray);
  for (const s of [-1, 1]) {
    box(tray, wood, 0, 0.042, 0.164 * s, 0.531, 0.047, 0.014);
    box(tray, wood, s * 0.264, 0.042, 0, 0.018, 0.047, 0.325);
    box(tray, bamboo, s * 0.282, 0.034, 0, 0.055, 0.019, 0.138);
    box(tray, wood, s * 0.302, 0.031, 0, 0.032, 0.032, 0.14);
  }
  const lunches = [-1, 1].map((s) => {
    const b = new T.Group();
    b.position.set(s * 0.136, 0.028, 0);
    tray.add(b);
    box(b, s > 0 ? lacquer : silk, 0, 0.051, 0, 0.214, 0.103, 0.239);
    box(b, cream, 0, 0.101, 0, 0.219, 0.027, 0.244);
    box(b, s > 0 ? silk : lacquer, 0, 0.117, 0, 0.037, 0.008, 0.235);
    return b;
  });
  return { tray, lunches, food: undefined as T.Mesh | undefined, id: 0 };
}
const trays = new WeakMap<Puppet, ReturnType<typeof carrier>>();
export function stowTray(b: Puppet) {
  const tray = trays.get(b);
  if (tray) tray.tray.visible = false;
}
function reach(b: Puppet, side: -1 | 1, p: T.Vector3, tight = 0.3) {
  const limb = side < 0 ? 'Right' : 'Left';
  grip(b, limb, p.x, p.y, p.z, 0.78 * side, -1, -0.35);
  wrap(b, limb, tight);
}

const wrist = new T.Vector3();
const finger = new T.Vector3();
const liftHand = new T.Quaternion();
const palm = new T.Quaternion();
const across = new T.Vector3();
const sideAxis = new T.Vector3();
const roll = new T.Quaternion();

function support(b: Puppet, side: -1 | 1, p: T.Vector3) {
  const arm = side < 0 ? 'Right' : 'Left';
  grip(b, arm, p.x, p.y, p.z, 0.98 * side, -1, -0.31);
  const hand = b.rig.get(`${arm}Hand`)?.b;
  const tip = b.rig.get(`${arm}HandMiddle3`)?.b;
  const index = b.rig.get(`${arm}HandIndex1`)?.b;
  const little = b.rig.get(`${arm}HandPinky1`)?.b;
  if (!hand || !tip) return;
  // Rotate the wrist to lay the fingers under the handle. Measuring the
  // animated palm avoids assuming a shared rest axis across the cast.
  hand.getWorldPosition(wrist);
  tip.getWorldPosition(finger);
  hand.getWorldQuaternion(palm).invert();
  finger.sub(wrist).applyQuaternion(palm).normalize();
  destination.copy(p);
  destination.x -= 0.048 * side;
  destination.y += 0.016;
  destination.z += 0.076;
  destination.applyMatrix4(b.root.matrixWorld).sub(wrist).applyQuaternion(palm).normalize();
  liftHand.setFromUnitVectors(finger, destination);
  if (index && little) {
    index.getWorldPosition(across);
    little.getWorldPosition(sideAxis);
    across.sub(sideAxis).applyQuaternion(palm).applyQuaternion(liftHand);
    across.addScaledVector(destination, -across.dot(destination)).normalize();
    sideAxis.set(side, 0, 0).applyQuaternion(b.root.quaternion).applyQuaternion(palm);
    sideAxis.addScaledVector(destination, -sideAxis.dot(destination)).normalize();
    roll.setFromUnitVectors(across, sideAxis);
    liftHand.premultiply(palm.identity().slerp(roll, 0.82));
  }
  hand.quaternion.multiply(liftHand);
  wrap(b, arm, 0.43);
}

// Both people reach for one shared dish. While it changes hands the
// tray, lunch boxes and the food travel through different coordinate spaces.
export function bringTray(b: Puppet, id: number, remaining: number, t: number, guest?: Puppet, age = 0) {
  let job = trays.get(b);
  if (!job) {
    job = carrier(b);
    b.root.add(job.tray);
    trays.set(b, job);
  }
  const { tray, lunches } = job;
  tray.visible = true;
  if (id !== job.id) {
    job.food?.removeFromParent();
    job.food = edible(id);
    job.id = id;
    tray.add(job.food);
  }
  const food = job.food!;
  const animal = mascot(b.role);
  const pace = Math.sin(t * 2.9);
  const arm = step(age, 0.107, 0.627) - step(age, 0.96, 1.414);
  const pass = step(age, 0.503, 1.372);
  const counter = localBone(b, 'Head', head) ? head.y - 0.381 : b.size * 0.59;
  const small = b.role === 'sui-blue' || b.role === 'izayoi';
  if (animal) {
    const ahead = b.role === 'manqu' ? 0.694 : 0.55;
    const x = b.root.position.x + Math.sin(b.root.rotation.y) * ahead;
    tray.position.set(0, b.size * 0.46 + floorY(x) - b.root.position.y, ahead);
  } else if (small) tray.position.set(0, counter + 0.116 + 0.018 * arm, 0.285 + 0.048 * arm);
  else tray.position.set(0, counter + 0.024 * arm, (b.role === 'sui-cat' ? 0.326 : 0.361) + 0.064 * arm);
  tray.rotation.set(0, pace * 0.034, 0);
  if (!animal) {
    left.set(0.346, -0.031, -0.012).applyQuaternion(tray.quaternion).add(tray.position);
    right.set(-0.346, -0.031, -0.012).applyQuaternion(tray.quaternion).add(tray.position);
    support(b, 1, left);
    support(b, -1, right);
  }
  lunches[0].visible = remaining >= 2;
  lunches[1].visible = remaining >= 3;
  const plate = inBowl(id);
  const y = plate ? 0.029 : id === 1 ? 0.062 : isDrink(id) ? 0.13 : id === 8 ? 0.171 : 0.162;
  food.scale.setScalar(remaining > 1 && plate ? 0.75 + 0.25 * pass : 1);
  food.position.set(remaining > 1 ? 0.124 : 0, y + (remaining >= 3 ? 0.121 : 0), 0);
  food.rotation.set(0, 0, 0);
  if (!guest) return;
  const size = mascot(guest.role) ? guest.size * 0.46 : localBone(guest, 'Head', head) ? head.y - 0.433 : guest.size * 0.59;
  destination.set(plate ? 0.061 : -0.143, size + (plate ? 0 : id === 1 ? 0.038 : isDrink(id) ? 0.11 : 0.149), plate ? 0.382 : 0.312);
  guest.root.localToWorld(destination);
  tray.worldToLocal(destination);
  food.position.lerp(destination, pass);
  food.position.y += Math.sin(pass * Math.PI) * 0.13;
  origin.copy(food.position);
  tray.localToWorld(origin);
  guest.root.worldToLocal(origin);
  if (!mascot(guest.role)) {
    const grab = step(age, 0.023, 0.644);
    const d = plate ? 0.13 : 0.049;
    const offset = plate ? 0.039 : id === 1 ? -0.011 : -0.043;
    right.set(-0.27, size - 0.253, 0.26).lerp(origin, grab);
    right.x -= d * grab;
    right.y += offset * grab;
    left.copy(right);
    left.x += 2 * d * grab + 0.54 * (1 - grab);
    reach(guest, -1, right);
    reach(guest, 1, left);
    guest.turn('Head', 0.162 + 0.111 * Math.sin(age * Math.PI * 1.7));
  }
}

export function urgency(b: Puppet, t: number, walking: boolean, variation: number) {
  const wave = Math.sin(t * 4.9 + variation * 2.4);
  const stepBeat = Math.sin(t * (9.7 + variation * 0.36));
  const weight = step(t, 0, 0.51);
  const stomp = Math.max(0, stepBeat) ** 2;
  const breath = Math.sin(t * 7.3 + variation) * 0.041;
  if (mascot(b.role)) {
    b.pivot.rotation.x += (0.189 + 0.076 * wave) * weight;
    b.pivot.rotation.z += 0.082 * stepBeat;
    if (!walking) b.pivot.position.y += 0.048 * stomp;
    return;
  }
  b.turn('Spine', 0.239 + 0.055 * wave + breath, 0.067 * wave, 0.029 * stepBeat, weight);
  b.turn('Spine1', 0.11 + breath, 0, 0.024 * wave, weight);
  b.turn('Head', walking ? -0.177 : 0.108 + 0.159 * wave, 0.293 * Math.sin(2.82 * t), 0.114 * wave, weight);
  if (!walking) {
    const shift = 0.029 * stepBeat * weight;
    b.pivot.position.x += shift;
    b.pivot.position.y -= (0.045 - 0.013 * Math.abs(stepBeat)) * weight;
    for (const d of [-1, 1]) {
      const leg = d < 0 ? 'Right' : 'Left';
      const tap = Math.max(0, d * stepBeat) ** 3;
      b.turn(`${leg}UpLeg`, -0.243 - tap * 0.312, 0, -shift * 1.37 + 0.025 * d, weight);
      b.turn(`${leg}Leg`, 0.382 + tap * 0.451, 0, 0, weight);
      b.turn(`${leg}Foot`, -0.142 + tap * 0.023, 0, 0, weight);
    }
  }
  if (!localBone(b, 'Hips', origin)) origin.set(0, b.size * 0.51, 0);
  const depth = b.role === 'nana' ? 0.172 : 0.196;
  right.copy(origin).add(left.set(0.04, 0.128 + breath * 0.56, depth + 0.031));
  reach(b, -1, right, 0.16);
  if (variation % 3 === 0 && !walking) {
    localBone(b, 'Head', head);
    head.add(left.set(0.086, 0.036, 0.13));
    reach(b, 1, head, 0.48);
  } else if (variation % 3 === 1 || walking) {
    left.set(0.306, origin.y + 0.098, 0.206 + 0.068 * stepBeat);
    reach(b, 1, left, 0.54);
  } else {
    left.copy(origin).add(right.set(-0.062, 0.064, depth));
    reach(b, 1, left, 0.22);
  }
}
