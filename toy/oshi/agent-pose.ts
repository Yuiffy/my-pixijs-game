import { cutters, paired, twoHanded } from './loadout';
import * as T from 'three';
import type { Puppet } from './actors';
import type { Actor } from './entity';
import { moves } from './combat';
import { mascot } from './crew';
import { grasp, groundAngle } from './strike-pose';

const { smoothstep: ease, lerp } = T.MathUtils;
const { PI } = Math;
const point = new T.Vector3();
const sides = ['Right', 'Left'] as const;

// Cache a knuckle axis in the hand's own coordinate frame. Tripo's hands
// have different rest rotations and lengths even on the same Mixamo rig.
const direction = new T.Vector3();
const q = new T.Quaternion();
const restore = new T.Quaternion();
function palm(f: Puppet, prefix: 'Right' | 'Left') {
  const k = `${prefix}Hand`;
  const sign = prefix === 'Right' ? 1 : -1;
  const hand = f.rig.get(k)!;
  const tip = (key: string) => f.rig.get(k + key)!.b.getWorldPosition(new T.Vector3());
  const axis = tip('Index1').sub(tip('Pinky1')).normalize();
  const local = axis.clone().applyQuaternion(hand.b.getWorldQuaternion(q).invert());
  const fingers = ['Index', 'Middle', 'Ring', 'Pinky'];
  const bend = new T.Euler();
  function curl(held: boolean) {
    for (const key of fingers) {
      for (let i = 1; i <= 3; i++) {
        const angle = (i === 1 ? 0.81 : i === 2 ? 1.12 : 0.68) * sign;
        bend.setFromQuaternion(q.setFromAxisAngle(axis, held ? angle : 0));
        f.turn(k + key + i, bend.x, bend.y, bend.z);
      }
    }
    f.turn(`${k}Thumb1`, held ? 0.36 : 0, held ? -0.49 * sign : 0, held ? 0.32 * sign : 0);
    f.turn(`${k}Thumb2`, held ? 0.22 : 0, held ? -0.46 * sign : 0, held ? 0.32 * sign : 0);
  }
  curl(true);
  const center = tip('Middle1').lerp(tip('Middle3'), 0.49);
  const len = center.distanceTo(hand.b.getWorldPosition(point));
  hand.b.worldToLocal(center);
  const reach = center.clone().normalize();
  curl(false);
  let closed = false;
  function place(group: T.Group, weight = 1) {
    group.position.lerp(f.pivot.worldToLocal(hand.b.localToWorld(point.copy(center))), weight);
  }
  function set(holding: boolean) {
    if (closed !== holding) {
      closed = holding;
      curl(closed);
    }
    hand.b.quaternion.copy(hand.rest);
  }
  function align(group: T.Group, weight: number) {
    direction.set(0, 0, 1).applyQuaternion(group.getWorldQuaternion(q));
    direction.applyQuaternion(hand.b.getWorldQuaternion(q).invert());
    q.setFromUnitVectors(local, direction);
    const amount = weight * Math.min(1, 0.95 / Math.max(0.001, q.angleTo(restore.identity())));
    hand.b.quaternion.multiply(restore.slerp(q, amount));
    place(group);
  }
  function fit(group: T.Group, s: number, weight: number) {
    direction.set(0, 0, -s * 0.078);
    group.localToWorld(direction);
    hand.b.worldToLocal(direction).normalize();
    q.setFromUnitVectors(reach, direction);
    hand.b.quaternion.multiply(restore.identity().slerp(q, weight));
  }
  return { set, place, align, fit, len };
}

// Otter and Manqu have no skeleton to grip a weapon. Keep their recognisable
// silhouette, crouch before the pounce and point the snout into contact.
function mascotPose(f: Puppet) {
  const long = f.role === 'manqu';
  return {
    body(a: Actor) {
      const { pivot } = f;
      const t = a.elapsed;
      if (a.act === 'roll') {
        const u = t / a.duration;
        const up = Math.sin(PI * u);
        pivot.rotation.set(0.08 + 0.17 * up, 0, -0.24 * up);
        pivot.position.y = 0.045 + up * (long ? 0.29 : 0.24);
        return;
      }
      if (a.act === 'hurt') {
        const k = (0.5 + 0.5 * ease(t, 0, 0.054)) * (1 - ease(t, 0.065, 0.24));
        const dazed = a.duration > 0.5 ? ease(t, 0.08, 0.3) * (1 - ease(t / a.duration, 0.81, 1)) : 0;
        pivot.rotation.set(-0.37 * k + 0.26 * dazed, 0, 0.16 * k - 0.09 * dazed);
        pivot.position.set(0, long ? 0.045 + 0.117 * k + 0.071 * dazed : 0.073 + 0.07 * k, -0.11 * k);
        return;
      }
      if (a.act !== 'light' && a.act !== 'heavy') return;
      const m = moves[a.tech];
      const lift = ease(t, 0, 0.24);
      const swing = ease(t, m.wind - 0.21, m.wind);
      const release = 1 - ease(t, m.wind + 0.035, m.wind + 0.5 * m.end);
      const coil = lift * (1 - swing);
      const impact = swing * release;
      const jump = Math.sin(PI * swing);
      pivot.rotation.set(
        -0.31 * coil + (long ? 0.25 : 0.46) * impact,
        a.tech === 'spring' ? 2 * PI * ease(t, 0.08, m.wind) : a.tech === 'spin' ? 2 * PI * ease(t, 0.16, m.wind) : 0.09 * coil,
        0.06 * coil,
      );
      pivot.position.set(
        0,
        (long ? 0.052 : 0.055) + jump * (a.wild && long ? 0.73 : 0.27) + (a.wild && long ? -0.049 : 0.064) * coil + (long ? 0.02 : 0.055) * impact,
        -0.14 * coil + (long ? 0.63 : 0.675) * impact,
      );
    },
    grip() {
      f.arm.visible = false;
      f.offhand.visible = false;
    },
  };
}

// Build the action around the exact damage instant, leaving a short pause at
// contact even if rendering misses the frame when simulation crossed wind.
export function agentPose(f: Puppet) {
  if (mascot(f.role)) return mascotPose(f);
  const hand = palm(f, 'Right');
  const other = palm(f, 'Left');
  const ref = (k: string) => f.rig.get(k)!.b.getWorldPosition(new T.Vector3());
  const shoulder = ref('RightArm');
  const forearm = ref('RightForeArm');
  const reach = shoulder.z + shoulder.distanceTo(forearm) + forearm.distanceTo(ref('RightHand')) + hand.len;
  const heel = sides.map((side) => f.rig.get(`${side}Foot`)!.b.getWorldPosition(point).y);
  let active = false;
  let feet = false;
  let aim = false;
  let cut = false;
  let thrust = false;
  let shield = false;
  let delay = false;
  let over = false;
  let w = 0;
  let wind = 0;
  let follow = 0;
  let extension = 0;
  let side = 1;
  let hurt = 0;
  let stun = 0;
  // Use the lower boot as the support point. Rest heights include thick soles,
  // platform boots and digitigrade shoes, so the same pose works across rigs.
  function brace(bend: number, step: number, width: number, weight: number, air = 0) {
    let high = -Infinity;
    for (let i = 0; i < 2; i++) {
      const leg = sides[i];
      const s = 2 * i - 1;
      const up = -bend + s * step;
      f.turn(`${leg}UpLeg`, up, 0, s * width, weight);
      f.turn(`${leg}Leg`, 2 * bend, 0, 0, weight);
      f.turn(`${leg}Foot`, (0.07 - bend - s * step) * weight);
      const foot = f.rig.get(`${leg}Foot`)!.b.getWorldPosition(point);
      high = Math.max(high, heel[i] - f.root.worldToLocal(foot).y);
    }
    f.root.position.y = lerp(f.root.position.y, currentY + high + 0.007 + air, weight);
    feet = true;
  }
  let currentY = 0;
  function body(a: Actor, time: number) {
    const motion = a.act === 'light' || a.act === 'heavy';
    const recoil = a.act === 'hurt';
    const dodge = a.act === 'roll';
    active = motion || recoil || dodge;
    if (!active) {
      if (feet) {
        f.turn('LeftFoot', 0);
        f.turn('RightFoot', 0);
        feet = false;
      }
      return;
    }
    currentY = a.y;
    const t = a.elapsed;
    const phase = T.MathUtils.clamp(t / a.duration, 0, 1);
    f.pivot.rotation.set(0, 0, 0);
    f.pivot.position.set(0, 0, 0);
    hurt = 0;
    stun = 0;
    if (dodge) {
      // AI roll is a short lateral evade. Plant the outside boot, then drive
      // low across the travel direction with the face turned to the attacker.
      const arc = Math.sin(PI * phase);
      const push = Math.sin(2 * PI * phase);
      const turn = (a.sequence + a.elite) % 2 ? 1 : -1;
      brace(0.17 + 0.38 * arc, 0.55 * arc, 0.07 + 0.13 * arc, 1, Math.max(0, arc - 0.54) * 0.19);
      f.turn('Spine', 0.06 + 0.48 * arc, 0.57 * turn * arc, -turn * 0.14 * arc);
      f.turn('Spine2', -0.11 * arc, 0.24 * turn * arc);
      f.turn('Head', -0.24 * arc, 0.34 * turn * arc);
      for (let i = 0; i < 2; i++) {
        const s = (i * 2 - 1) * turn;
        f.turn(
          `${sides[i]}Arm`,
          -0.34 + arc * (s * 0.89 - 0.17) - s * push * 0.4,
          -0.2 * s * arc,
          (2 * i - 1) * (-0.19 + 0.58 * arc),
        );
        f.turn(`${sides[i]}ForeArm`, -0.36 - 0.71 * arc);
      }
      return;
    }
    if (recoil) {
      hurt = (0.5 + 0.5 * ease(t, 0, 0.054)) * (1 - ease(t, 0.049, 0.29));
      const dazed = a.duration > 0.52;
      stun = dazed ? ease(t, 0.062, 0.29) * (1 - ease(phase, 0.78, 1)) : 0;
      const flinch = Math.sin(phase * PI);
      const breath = 0.035 * stun * Math.sin(time * 8);
      brace(0.16 + 0.18 * hurt + 0.42 * stun, 0.04 + 0.19 * hurt + 0.26 * stun, 0.065 + 0.065 * flinch, 1);
      f.turn(
        'Spine',
        0.052 - 0.34 * hurt + 0.42 * stun + breath,
        0.24 * hurt - 0.14 * stun,
        -0.14 * hurt + 0.08 * stun,
      );
      f.turn('Spine2', -0.13 * hurt + 0.13 * stun, -0.13 * hurt);
      f.turn('Head', -0.24 * hurt + 0.18 * stun - 0.3 * breath, 0.22 * hurt, -0.11 * stun);
      for (let i = 0; i < 2; i++) {
        const s = 2 * i - 1;
        f.turn(`${sides[i]}Arm`, -0.31 + 0.44 * stun + 0.22 * s * hurt, 0, s * (-0.19 + 0.35 * hurt - 0.1 * stun));
        f.turn(`${sides[i]}ForeArm`, -0.43 - 0.6 * hurt + 0.21 * stun);
      }
      return;
    }
    const m = moves[a.tech];
    aim = a.tech === 'flare' || a.tech === 'pulse';
    shield = a.tech === 'shield';
    delay = a.tech === 'delay';
    thrust =
      !aim &&
      (shield ||
        a.tech === 'mirror' ||
        a.tech === 'rush' ||
        a.tech === 'ambush' ||
        a.tech === 'knife' ||
        a.tech === 'charge' ||
        a.tech === 'snatch' ||
        a.tech === 'taffy' ||
        a.tech === 'shell');
    over = a.tech === 'slam' || a.tech === 'finale' || a.tech === 'toll' || a.tech === 'midnight';
    cut = !thrust && !aim && !over;
    side = a.tech === 'cross' || a.tech === 'counter' || a.tech === 'hour' ? -1 : 1;
    const draw = m.wind - (aim ? m.wind * 0.75 : delay ? 0.197 : m.heavy ? 0.225 : 0.181);
    const release = m.wind + 0.032;
    const end = release + Math.min(0.22, m.end * 0.37);
    w =
      ease(t, 0, Math.min(0.23, m.wind * 0.35)) * (1 - ease(t, m.wind + Math.min(0.27, m.end * 0.29), a.duration));
    wind = 1 - ease(t, draw, aim ? m.wind * 0.56 : m.wind - 0.007);
    follow = ease(t, release, end);
    extension = (1 - wind) * (1 - (aim ? 0.35 : cut ? 0.25 : 0.72) * follow);
    const cross = (follow - wind) * side;
    const spin = a.tech === 'spin' || a.tech === 'sweep';
    const rotation = spin ? ease(t, m.wind - (a.tech === 'spin' ? 0.56 : 0.75), m.wind - 0.025) : 0;
    const whirling = Math.sin(PI * rotation);
    f.pivot.rotation.y = 2 * PI * rotation;
    // Let short daggers reach with the shoulder instead of scaling the blades.
    const extra = paired(a.weapon) ? T.MathUtils.clamp(0.77 - reach, 0.09, 0.3) : a.weapon === 2 ? 0.062 : 0;
    if (!aim) f.pivot.position.z = extra * w * extension;
    const dash = thrust ? ease(a.pace, 0.25, 4) * (1 - ease(t, m.wind - 0.164, m.wind - 0.069)) : 0;
    const step = (aim ? 0.12 : 0.12 + 0.19 * extension + 0.09 * wind) * (1 - 0.7 * whirling);
    const plunge = a.tech === 'slam' && a.weapon === cutters;
    const bend = 0.19 + (plunge ? 0.26 * extension : 0) + 0.087 * whirling + (aim ? 0.09 : 0.12 + 0.09 * extension + wind * (delay ? 0.24 : 0.07));
    const lean =
      0.06 +
      (paired(a.weapon) ? 0.19 * extension : 0) +
      (aim
        ? 0.06
        : (shield ? 0.48 : over ? 0.43 : 0.31) * extension + (delay ? 0.26 : shield ? 0.16 : -0.075) * wind);
    const twist = aim ? 0.13 : cut ? 0.49 * cross + 0.14 * extension : 0.22 * extension - 0.28 * wind;
    brace(bend, step, 0.106, w * (1 - 0.78 * dash));
    f.turn('Spine', lean, twist * 0.71, delay ? -0.13 * wind : 0, w);
    f.turn('Spine2', -0.04, twist * 0.29, 0, w);
    f.turn('Head', -0.66 * lean, -0.82 * twist, 0, w);
    const pulse = aim ? Math.sin(PI * follow) : 0;
    const prep = aim ? -0.65 : shield ? -0.6 : over ? -1.96 : delay ? 0.23 : cut ? -0.84 : 0.09;
    const strike = aim ? -1.18 : shield ? -1.15 : plunge ? -0.66 : paired(a.weapon) ? -1.59 : -1.34;
    const sweep = cut ? cross * 0.98 : 0;
    f.turn(
      'RightArm',
      lerp(prep, strike, extension) - 0.12 * pulse,
      sweep + 0.08 * extension,
      0.19 - 0.25 * wind + 0.06 * extension,
      w,
    );
    f.turn('RightForeArm', lerp(delay ? -0.64 : -1.07, aim ? -0.45 : -0.23, extension) - 0.24 * pulse, 0, 0, w);
    if (paired(a.weapon) && !aim) {
      const start = thrust ? -0.9 : -0.43;
      const finish = thrust ? 0.68 : plunge ? -0.56 : -1.43;
      f.turn('LeftArm', lerp(start, finish, extension), thrust ? 0.23 : -sweep, 0.1 - 0.33 * extension, w);
      f.turn('LeftForeArm', -0.56 + 0.21 * extension, 0, 0, w);
      return;
    }
    const guard = shield || aim;
    f.turn(
      'LeftArm',
      guard ? -0.79 : -0.45 + 0.97 * extension,
      guard ? -0.78 : -0.2 * extension,
      guard ? -0.32 : -0.16 + 0.34 * extension,
      w,
    );
    f.turn('LeftForeArm', guard ? -1.19 : -0.69 - 0.35 * wind, 0, 0, w);
  }
  function grip(a: Actor) {
    const group = f.arm;
    const { visible } = group;
    const both = active && a.act !== 'roll' && a.act !== 'hurt' && twoHanded(a.weapon);
    const dual = f.offhand.visible;
    hand.set(visible);
    other.set(visible && (dual || both));
    if (!visible) return;
    hand.place(group);
    const off = f.offhand;
    if (dual) other.place(off);
    if (!active) {
      group.rotation.set(-0.55, -0.41, 0.2, 'YXZ');
      if (dual) off.rotation.set(-0.36, 0.59, -0.2, 'YXZ');
      return;
    }
    let gripWeight = w;
    if (a.act === 'roll') {
      const arc = Math.sin((PI * a.elapsed) / a.duration);
      gripWeight = arc;
      group.rotation.set(-0.55 + 0.32 * arc, -0.41 - 1.51 * arc, 0.2, 'YXZ');
      if (dual) off.rotation.set(-0.36 + 0.18 * arc, 0.59 + 1.37 * arc, -0.2, 'YXZ');
    } else if (a.act === 'hurt') {
      gripWeight = Math.max(hurt, stun);
      const depth = groundAngle(a.weapon, group.position.y + f.root.position.y - a.y - 0.115);
      group.rotation.set(
        Math.min(depth, -0.55 - 0.37 * hurt + 0.9 * stun),
        -0.41 - 0.35 * hurt - 0.2 * stun,
        0.2,
        'YXZ',
      );
      if (dual) off.rotation.set(-0.36 - 0.2 * hurt + 0.81 * stun, 0.59 + 0.39 * stun, -0.2, 'YXZ');
    } else {
      const pos = group.position;
      const ground = a.tech === 'slam' || a.tech === 'toll' || a.tech === 'midnight';
      if (both) {
        // The second hand catches the pommel on the way up. Keep the head
        // outside the face during the windup and land the striking edge first.
        const y = ground ? 0.94 : 1.06;
        const z = a.weapon === 1 ? 0.36 : 0.314;
        const startY = over ? 1.64 : thrust ? 1.25 : 1.12;
        const ox = cut ? (follow - wind) * 0.153 : -0.031;
        const oy = lerp(y, startY, wind) + 0.073 * follow;
        const oz = lerp(z, over ? 0.35 : 0.287, wind) - 0.095 * follow;
        pos.lerp(point.set(ox, oy, oz), w);
        const pitch = ground ? groundAngle(a.weapon, pos.y + f.root.position.y - a.y) : 0.049;
        const tilt = lerp(pitch, over ? -1.89 : thrust ? -1.46 : -0.45, wind) - follow * 0.29;
        const turn = cut ? (follow - wind) * side * 1.24 : -0.08 * wind + 0.022;
        group.rotation.set(lerp(-0.55, tilt, w), lerp(-0.41, turn, w), 0.2 + w * (PI - 0.2), 'YXZ');
        grasp(f, -1, w, hand.len);
        grasp(f, 1, w, other.len);
        hand.fit(group, -1, w);
        other.fit(group, 1, w);
        if (w < 0.999) hand.place(group, 1 - ease(w, 0.85, 1));
        return;
      }
      // Aim along the committed heading at a typical mid-range or close contact.
      // Looking at the victim here would visually track a successful sidestep.
      const target = (aim ? 6.7 : 1.53) - f.pivot.position.z;
      const heading = Math.atan2(-pos.x, target - pos.z);
      const pitch = Math.atan2(pos.y - (aim ? 1.06 : shield ? 1.09 : 1.014), Math.hypot(target - pos.z, pos.x));
      const raise = aim
        ? -0.98
        : over
          ? -1.96
          : delay
            ? 0.36
            : shield
              ? -1.29
              : thrust
                ? -0.65
                : -(side > 0 ? 0.65 : 0.24);
      const sweep = aim ? -0.33 : over ? -0.22 : thrust ? (shield ? -0.37 : -0.87) : delay ? -1.74 : -1.52 * side;
      const out = aim
        ? -0.19 * Math.sin(PI * follow)
        : cut
          ? 0.24 * side * follow
          : over
            ? 0.42 * follow
            : -0.4 * follow;
      const stab = ground && dual;
      const height = f.root.position.y - a.y;
      const lower = (y: number) => groundAngle(a.weapon, y + height);
      const impact = stab ? lower(pos.y) : pitch;
      const tilt = lerp(impact, raise, wind) + (stab ? -0.14 * follow : out);
      const turn = lerp(heading, sweep, wind) + (cut ? 1.18 * side : thrust ? -0.47 : 0) * follow;
      group.rotation.set(
        lerp(-0.55, tilt, w),
        lerp(-0.41, turn, w),
        0.2 + w * (cut ? -side * 1.57 - 0.2 : 2.94),
        'YXZ',
      );
      if (dual) {
        const guard = aim || thrust;
        off.rotation.set(
          lerp(-0.36, stab ? lerp(lower(off.position.y), -1.72, wind) - 0.22 * follow : guard ? -0.83 : 0.15 - 0.79 * wind, w),
          lerp(0.59, guard ? 1.1 : 1.21 * (wind - follow) - 0.04, w),
          -0.2 + w * (stab ? PI + 0.2 : 0.93),
          'YXZ',
        );
      }
    }
    hand.align(group, gripWeight);
    if (dual) other.align(off, gripWeight);
  }
  return { body, grip };
}
