import { fieldBindings } from './bindings';
import * as T from 'three';
import { grip } from './home-grip';
import type { Puppet } from './actors';
import type { Actor, Role } from './entity';

const { smoothstep, lerp } = T.MathUtils;

const angles = new T.Euler();
const target = new T.Quaternion();
const inv = new T.Quaternion();

// World-aligned rotations in the bind pose work for the full-sized actors
// and the independently cloned, smaller skeletons that ride in the pack.
export class Rig extends Map<string, { b: T.Object3D; rest: T.Quaternion; axis: T.Quaternion }> {
  private angle = 0;
  private speed = 0;
  private wasActive = false;

  ears(time: number, dt: number, run: number, stride: number, active: boolean) {
    if (!this.has('LeftEar')) return;
    if (active && !this.wasActive) this.speed += 3.5;
    this.wasActive = active;
    const targetAngle = 0.024 * Math.sin(time * 3.6) + 0.075 * run + 0.1 * stride;
    for (let remaining = Math.min(0.1, dt); remaining > 0;) {
      const step = Math.min(remaining, 1 / 120);
      this.speed += ((targetAngle - this.angle) * 330 - this.speed * 12) * step;
      this.angle = T.MathUtils.clamp(this.angle + this.speed * step, -0.23, 0.23);
      remaining -= step;
    }
    const flick = Math.sin(time * 4.7) * 0.027;
    this.turn('LeftEar', this.angle, 0, this.angle * 0.32 + flick);
    this.turn('RightEar', this.angle * 0.94, 0, -this.angle * 0.32 + flick);
  }
  bind(b: T.Object3D) {
    if (!b.name.startsWith('mixamorig') || !b.parent) return;
    this.set(b.name.slice('mixamorig'.length), {
      b,
      rest: b.quaternion.clone(),
      axis: b.parent.getWorldQuaternion(new T.Quaternion()).invert(),
    });
  }
  turn(key: string, x: number, y = 0, z = 0, weight = 1) {
    const j = this.get(key);
    if (!j) return;
    target
      .setFromEuler(angles.set(x, y, z))
      .premultiply(j.axis)
      .multiply(inv.copy(j.axis).invert())
      .multiply(j.rest);
    j.b.quaternion.slerp(target, weight);
  }
}

// Track the launching foot once. A continuous run cycles through more than two
// strides in midair, but the airborne silhouette should keep its leading knee.
export function jumpPose() {
  let leadingFoot = 0;
  let pace = 0;
  let airborne = false;
  return (body: Puppet, a: Actor, dt: number) => {
    if (a.riding || a.zipping || a.act === 'roll' || a.act === 'down' || !(a.jumping || a.landTime > 0)) {
      if (leadingFoot) {
        body.turn('LeftFoot', 0);
        body.turn('RightFoot', 0);
      }
      airborne = false;
      leadingFoot = 0;
      return;
    }
    const run = Math.min(1, a.pace / 6);
    if (!leadingFoot || (a.jumping && !airborne)) {
      leadingFoot = Math.sin(a.walk) < 0 ? -1 : 1;
      pace = run;
    }
    airborne = a.jumping;
    pace = lerp(pace, run, Math.min(1, dt * 8));
    const travel = pace;
    const air = (7.9 - a.vy) / 15.8;
    const land = Math.max(0, 1 - a.landTime / 0.16);
    const weight = a.jumping ? smoothstep(air, 0, 0.16) : 1 - smoothstep(land, 0.36, 1);
    const tuck = a.jumping ? smoothstep(air, 0, 0.31) * (1 - smoothstep(air, 0.56, 0.98)) : 0;
    const sink = a.jumping ? 0 : Math.sin(Math.PI * land ** 0.64);
    const idle = a.act === 'idle';
    const drop = sink * (0.066 + 0.093 * sink + 0.017 * travel);
    body.root.position.y = lerp(body.root.position.y, a.y - drop, weight);
    if (idle) {
      body.pivot.rotation.x = lerp(body.pivot.rotation.x, travel * 0.074, weight);
      body.turn('Spine', 0.08 + 0.12 * tuck + 0.3 * sink, -leadingFoot * travel * tuck * 0.18, 0, weight);
      body.turn('Head', -0.13 * tuck - 0.16 * sink, 0, 0, weight);
    }
    for (const side of [-1, 1]) {
      const limb = side > 0 ? 'Left' : 'Right';
      const lead = side * leadingFoot;
      const reach = lead * travel;
      const high = 0.81 + travel * (0.79 * lead - 0.15);
      body.turn(`${limb}UpLeg`, -0.25 - 0.21 * reach - high * tuck - 0.54 * sink, 0, side * (0.09 + 0.06 * tuck), weight);
      body.turn(`${limb}Leg`, 0.39 + 0.98 * tuck + 0.98 * sink, 0, 0, weight);
      const ankle = (0.21 * reach - 0.14 - travel * 0.074) * (1 - tuck) - 0.44 * sink;
      body.turn(`${limb}Foot`, ankle * weight);
      // A midair strike still owns the upper body and weapon.
      if (!idle) continue;
      body.turn(
        `${limb}Arm`,
        -0.27 + tuck * (reach * 0.92 - 0.22) + 0.28 * sink,
        0,
        side * (-0.16 + tuck * (0.58 - 0.46 * travel)),
        weight,
      );
      body.turn(`${limb}ForeArm`, -0.43 - tuck * (0.24 - 0.22 * reach) - sink * 0.28, 0, 0, weight);
    }
  };
}

// Calibrated in metres against the meshes. Kneeling height, shoe pitch (radians)
// and the depth of the back vary with boots, tails and hair.
const fit: Record<Role, { size: number; drop: number; toe: number; back: number }> = {
  cookie: { size: 1.62, drop: 0.471, toe: 0.11, back: 0.168 },
  sui: { size: 1.81, drop: 0.537, toe: -0.019, back: 0.145 },
  'sui-pony': { size: 1.81, drop: 0.537, toe: -0.019, back: 0.145 },
  'sui-jirai': { size: 1.81, drop: 0.508, toe: -0.019, back: 0.16 },
  'sui-blue': { size: 1.79, drop: 0.47, toe: 0, back: 0.17 },
  'sui-cat': { size: 1.76, drop: 0.5, toe: 0, back: 0.23 },
  shiori: { size: 1.81, drop: 0.558, toe: 0.021, back: 0.157 },
  mofu: { size: 1.81, drop: 0.572, toe: 0.073, back: 0.099 },
  nana: { size: 1.81, drop: 0.616, toe: -0.015, back: 0.036 },
  nagisa: { size: 1.81, drop: 0.602, toe: 0.012, back: 0.226 },
  mizuki: { size: 1.81, drop: 0.541, toe: -0.01, back: 0.108 },
  azi: { size: 1.83, drop: 0.574, toe: 0.084, back: 0.253 },
  chu2u: { size: 1.68, drop: 0.51, toe: -0.04, back: 0.162 },
  harei: { size: 1.75, drop: 0.544, toe: -0.023, back: 0.116 },
  hazel: { size: 1.72, drop: 0.559, toe: 0.015, back: 0.116 },
  izayoi: { size: 1.77, drop: 0.369, toe: -0.1, back: 0.512 },
  joi: { size: 1.75, drop: 0.484, toe: -0.131, back: 0.187 },
  kloa: { size: 1.84, drop: 0.555, toe: -0.071, back: 0.207 },
  liko: { size: 1.79, drop: 0.604, toe: 0.002, back: 0.301 },
  manqu: { size: 1.14, drop: 0, toe: 0, back: 0.32 },
  michiya: { size: 1.8, drop: 0.606, toe: -0.056, back: 0.227 },
  mitsuri: { size: 1.86, drop: 0.609, toe: 0.045, back: 0.329 },
  nailv: { size: 1.74, drop: 0.586, toe: -0.017, back: 0.223 },
  nightin: { size: 1.71, drop: 0.59, toe: 0.005, back: 0.111 },
  rhea: { size: 1.82, drop: 0.516, toe: 0.027, back: 0.259 },
  seki: { size: 1.77, drop: 0.605, toe: 0.048, back: 0.109 },
  sumi: { size: 1.79, drop: 0.551, toe: -0.016, back: 0.191 },
  sumire: { size: 1.75, drop: 0.612, toe: -0.038, back: 0.122 },
  viridis: { size: 1.72, drop: 0.541, toe: 0.04, back: 0.12 },
  xingsha: { size: 1.82, drop: 0.551, toe: 0.025, back: 0.139 },
  yua: { size: 1.84, drop: 0.604, toe: 0.116, back: 0.269 },
  imp: { size: 1.22, drop: 0, toe: 0, back: 0 },
  otter: { size: 1.36, drop: 0, toe: 0, back: 0.257 },
};
export const actorSize = (role: Role) => fit[role].size;

export function fallen(body: Puppet, a: Actor, time: number) {
  // The simulation only decrements down while incapacitated. Sparring instead
  // freezes the countdown at two seconds until the round resets.
  const elapsed = a.duration >= a.down ? a.duration - a.down : 1;
  const amount = smoothstep(elapsed, 0, 0.4) * smoothstep(a.down, 0.02, 0.55);
  const sway = Math.sin(time * 2.01 + a.id);
  const { pivot } = body;
  if (a.role === 'manqu') {
    // Roll onto both the hair and the curled tail, keeping the face visible.
    const tilt = 1.22 * amount;
    pivot.rotation.set(-0.24 * amount, 0.025 * sway * amount, tilt);
    pivot.position.set(0.51 * Math.sin(tilt), amount * (0.126 + 0.046 * amount), 0);
    return;
  }
  if (a.role === 'otter') {
    const tilt = 1.55 * amount;
    pivot.rotation.set(-tilt, 0, 0.06 * sway * amount);
    pivot.position.set(0, 0.222 * amount, 0.67 * Math.sin(tilt));
    return;
  }
  const { drop, toe } = fit[a.role];
  pivot.position.y = -drop * (1 - Math.cos((amount * Math.PI) / 2));
  body.turn('Spine', 0.53 + 0.037 * sway, 0.035, -0.055, amount);
  body.turn('Spine2', 0.12, 0.05, -0.04, amount);
  body.turn('Head', -0.1 + 0.097 * sway, -0.17, 0.11, amount);
  body.turn('RightArm', -0.47, 0, 0.235, amount);
  body.turn('RightForeArm', -2.04, 0.42, 1.66, amount);
  body.turn('LeftArm', -0.63, 0, -0.17, amount);
  body.turn('LeftForeArm', -0.41, -0.01, -0.51, amount);
  body.turn('LeftUpLeg', -0.35, 0, 0.035, amount);
  body.turn('LeftLeg', 2.1 + toe, 0, 0, amount);
  body.turn('RightUpLeg', -0.31, 0, -0.035, amount);
  body.turn('RightLeg', 2.06 + toe, 0, 0, amount);
}

const perch: Partial<Record<Role, number>> = {
  cookie: 1.29,
  mofu: 1.48,
  manqu: 0.872,
  otter: 1.133,
};

// Anchor the shoulder line above the zipper. The models have different heights,
// tails and headwear, so using a shared origin makes their hands clip through the flap.
export type Seat = 'pack' | 'cradle' | 'back' | 'left' | 'right';
export function passenger(model: T.Group, carrier: Role, rider: Role, position: Seat = 'pack', source: T.Object3D = model) {
  const rig = new Rig();
  const shoulder = new T.Vector3();
  let joined: number | undefined;
  const group = new T.Group();
  const seat = perch[carrier] ?? (1.382 * fit[carrier].size) / 1.81;
  const scale = carrier === 'cookie' ? 0.402 : 0.526;
  model.scale.setScalar(position === 'pack' ? (rider === 'manqu' ? scale * 0.51 : scale) : actorSize(rider));
  model.rotation.y = -Math.PI / 2;
  model.updateMatrixWorld(true);
  model.traverse((o) => {
    rig.bind(o);
    o.frustumCulled = false;
  });
  const left = rig.get('LeftArm');
  const right = rig.get('RightArm');
  if (left && right) {
    left.b.getWorldPosition(shoulder);
    shoulder.lerp(right.b.getWorldPosition(new T.Vector3()), 0.5);
  } else shoulder.y = model.scale.y * (rider === 'manqu' ? 0.59 : 0.76);
  // Keep the passenger at field scale, pivoting about the hips instead of the feet.
  // Some of the animal models have no skeleton, in which case centre the mass.
  if (position !== 'pack') {
    const hips = rig.get('Hips');
    if (hips) hips.b.getWorldPosition(shoulder);
    else shoulder.set(0, model.scale.y * 0.47, 0);
    model.position.sub(shoulder);
  }
  group.add(model);
  const sideSeat = position === 'left' ? 1 : position === 'right' ? -1 : 0;
  const skeleton = { rig, root: group, size: actorSize(rider) };
  const anchor = new T.Vector3();
  const wrist = new T.Vector3();
  const front = position === 'cradle';
  const hint = new T.Vector3();
  const inverse = new T.Quaternion();
  // Palm goals and elbow planes are defined in the moving carrier's chest frame.
  let fixed = false;
  function tighten() {
    if (position !== 'back' || fixed) return;
    group.add(fieldBindings(source, model, group, rider));
    fixed = true;
  }
  function embrace(host: Puppet) {
    if (!rig.size) {
      tighten();
      return;
    }
    const neck = host.rig.get('Neck')?.b || host.rig.get('Head')?.b;
    if (!neck) return;
    host.harness.worldToLocal(neck.getWorldPosition(anchor));
    inverse.copy(group.quaternion).invert();
    function reach(side: number, x: number, y: number, z: number, hx: number, hy: number, hz: number) {
      wrist.set(x, y, z).add(anchor).sub(group.position).applyQuaternion(inverse);
      hint.set(hx, hy, hz).applyQuaternion(inverse);
      const arm = side === 1 ? 'Left' : 'Right';
      rig.turn(`${arm}Hand`, 0, 0, 0);
      grip(skeleton, arm, wrist.x, wrist.y, wrist.z, hint.x, hint.y, hint.z);
    }
    if (front) {
      // Inside forearm passes behind the neck; outside hand rests on the lapel.
      reach(1, -0.077, 0.005, -0.16, -0.96, 0.52, -0.78);
      reach(-1, 0.112, -0.068, 0.157, 0.94, 0.22, 0.84);
    } else if (sideSeat) {
      reach(-sideSeat, sideSeat * 0.105, -0.01, 0.116, -sideSeat, 0.63, 0);
      reach(sideSeat, sideSeat * 0.166, -0.153, 0.096, sideSeat * 0.56, -1, 0.45);
    } else {
      for (const side of [-1, 1]) reach(side, side * 0.126, -0.138, 0.158, side, 0.62, 0.31);
      tighten();
    }
  }
  function lifeSize(time: number, dt: number, stride: number) {
    const sway = Math.sin(time * 2.08 + sideSeat);
    const breath = Math.sin(time * 3.6 + sideSeat);
    const rise = Math.abs(stride) * 0.021 + breath * 0.007;
    const animal = !rig.size;
    if (front) {
      group.position.set(animal ? 0 : -0.03, (animal ? 1.22 : 1.01) + rise, animal ? 0.52 : 0.33);
      group.rotation.set(0.04 * stride, Math.PI / 2, (animal ? 1.24 : 0.76) + 0.015 * sway, 'ZXY');
    } else {
      const x = sideSeat * (animal ? 0.38 : 0.324);
      group.position.set(x, (animal ? 1.25 : 1.02) + rise, animal ? -0.45 : sideSeat ? -0.275 : -0.328);
      group.rotation.set(0.165 + 0.024 * stride, -0.56 * sideSeat, 0.024 * stride + 0.09 * sideSeat);
    }
    if (!rig.size) return;
    rig.ears(time, dt, Math.abs(stride), stride, false);
    rig.turn('Spine', front ? 0.14 : 0.06, 0.025 * sway);
    if (front) rig.turn('Spine2', 0.09, 0.88, 0.025);
    rig.turn('Head', 0.06 + 0.055 * breath, front ? -0.06 : sideSeat ? 0.19 * sideSeat : -0.24, 0.09 * sway);
    for (const sign of [-1, 1]) {
      const k = sign === 1 ? 'Left' : 'Right';
      const outside = sign === sideSeat;
      const reach = front ? sign > 0 : !outside;
      rig.turn(`${k}Arm`, reach ? -1.2 : -0.49, reach ? -0.21 * sign : 0, -sign * 0.23);
      rig.turn(`${k}ForeArm`, reach ? 0.46 : -1.25, 0, -0.37 * sign);
      rig.turn(
        `${k}UpLeg`,
        (front ? -0.78 : sideSeat ? (outside ? -1.16 : -0.53) : -1.05) + sign * 0.07 * stride,
        0,
        sign * (front ? 0.025 : sideSeat ? (outside ? 0.33 : -0.09) : 0.36),
      );
      rig.turn(`${k}Leg`, (front ? 1.46 : sideSeat && !outside ? 1.06 : 1.53) + sign * (0.072 * breath + 0.19 * stride));
    }
  }
  function update(time: number, dt: number, stride: number, packed: boolean) {
    if (position !== 'pack') return lifeSize(time, dt, stride);
    const sway = Math.sin(time * 2.16);
    const breath = Math.sin(time * 3.85);
    const bob = Math.abs(stride) * 0.008 + breath * 0.003;
    joined ??= time;
    // Greet the player shortly after boarding and again now and then.
    const cycle = (time - joined) % 7;
    const wave = smoothstep(cycle, 0.22, 0.83) * (1 - smoothstep(cycle, 1.6, 2.17));
    const height = packed ? 1.354 : seat;
    const depth = (packed ? 0.191 : fit[carrier].back) + (rider === 'izayoi' ? 0.017 : 0);
    group.position.set(shoulder.x, height - shoulder.y + bob, shoulder.z - depth);
    group.rotation.y = Math.PI + sway * 0.075;
    if (!rig.size) {
      group.rotation.y += sway * 0.16;
      group.rotation.z = breath * 0.028 + stride * 0.055 + wave * Math.sin(time * 11) * 0.09;
      return;
    }
    rig.ears(time, dt, Math.abs(stride), stride, false);
    const hello = Math.sin(time * 13.24) * wave;
    rig.turn('Head', -0.087 + 0.063 * breath, 0.25 * sway, 0.094 * sway + 0.084 * wave);
    rig.turn('Spine2', 0.046 + 0.024 * breath, 0.04 * sway, 0.039 * stride);
    for (const side of [-1, 1]) {
      const k = side === 1 ? 'Left' : 'Right';
      const hand = side === -1 ? wave : 0;
      const tilt = side === -1 ? hello : 0;
      rig.turn(`${k}Arm`, lerp(packed ? -0.26 : -0.39, -0.15, hand), 0, side * lerp(-0.18, 0.55, hand));
      rig.turn(
        `${k}ForeArm`,
        lerp(packed ? -0.96 : -0.52, -0.6, hand) - Math.sin(hand * Math.PI) * 0.49,
        0,
        side * (lerp(-0.63, 1.33, hand) + tilt * 0.28),
      );
      rig.turn(`${k}Hand`, lerp(packed ? 0.34 : 0.15, 0, hand), 0, side * 0.23 * tilt);
      rig.turn(`${k}UpLeg`, packed ? -0.043 : -0.94 + 0.17 * side * sway, 0, side * 0.044);
      rig.turn(`${k}Leg`, packed ? 0.069 : 0.94 + side * (0.18 * breath + 0.24 * stride));
    }
  }
  return Object.assign(group, { rig, update, embrace });
}
