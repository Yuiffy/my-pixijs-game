import * as T from 'three';
import type { Puppet } from './actors';
import type { Actor, Role } from './entity';

const { smoothstep, lerp } = T.MathUtils;

const angles = new T.Euler();
const target = new T.Quaternion();
const inv = new T.Quaternion();

// World-aligned rotations in the bind pose work for the full-sized actors
// and the independently cloned, smaller skeletons that ride in the pack.
export class Rig extends Map<string, { b: T.Object3D; rest: T.Quaternion; axis: T.Quaternion }> {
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
      body.turn(
        `${limb}UpLeg`,
        -0.25 - 0.21 * reach - high * tuck - 0.54 * sink,
        0,
        side * (0.09 + 0.06 * tuck),
        weight,
      );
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
  sui: { size: 1.81, drop: 0.631, toe: -0.019, back: 0.145 },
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
export function passenger(model: T.Group, carrier: Role, rider: Role) {
  const rig = new Rig();
  const shoulder = new T.Vector3();
  let joined: number | undefined;
  const group = new T.Group();
  const seat = perch[carrier] ?? (1.382 * fit[carrier].size) / 1.81;
  const scale = carrier === 'cookie' ? 0.402 : 0.526;
  model.scale.setScalar(rider === 'manqu' ? scale * 0.51 : scale);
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
  group.add(model);
  function update(time: number, stride: number, packed: boolean) {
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
  return Object.assign(group, { rig, update });
}
