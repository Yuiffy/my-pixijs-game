import { anchor, cutters, paired as isPair, parasol, twoHanded } from './loadout';
import { datum } from './relief';
import * as T from 'three';
import { timing } from './combat';
import { arts } from './arts';
import { floor } from './world';
import type { Puppet } from './actors';
import type { Actor } from './entity';

const { lerp, smoothstep: ease } = T.MathUtils;
const pi = Math.PI;
const bladeLength = [1.12, 1.09, 0.95, 1.56, 1.27, 0.77, 0.744, 1.305, 1.34];
// Contact corner along the shaft, cutting-edge height and bevel allowance
// for each weapon. A blade can meet the ground at either the edge or point.
const corners = [
  [0.96, 0.09, 0.017],
  [1.25, 0.29, 0.017],
  [0.974, 0.043, 0.008],
  [1.36, -0.026, 0.031],
  [1.444, 0.39, 0.009],
  [0.663, 0.09, 0.025],
  [0.744, 0.061, 0.005],
  [1.305, 0.014, 0.002],
  [1.112, 0.417, 0.012],
];
export function groundAngle(n: number, height: number) {
  const [z, h, bevel] = corners[n];
  const y = height - bevel;
  const angle = Math.asin(T.MathUtils.clamp(y / Math.hypot(z, h), -1, 1)) - Math.atan2(h, z);
  if (n !== 0 && n !== 3 && n !== 5) return angle;
  const tip = n === 3 ? -0.126 : -0.055;
  return Math.min(
    angle,
    Math.asin(T.MathUtils.clamp(y / Math.hypot(bladeLength[n], tip), -1, 1)) - Math.atan2(tip, bladeLength[n]),
  );
}
// Treat a steep drop beside a table or balcony as an edge, not a grade.
function rise(x: number, z: number, ground: number) {
  const dy = floor(x, z, ground + 0.74) - ground;
  return Math.abs(dy) < 1 ? dy : 0;
}
// Sample over multiple steps to avoid snapping the hips as a toe crosses
// a single riser. Rotate both legs about the pelvis, keeping the feet on
// the same relative plane when the body faces uphill or downhill.
function incline(f: Puppet, ground: number) {
  const dx = Math.sin(f.root.rotation.y) * 0.8;
  const dz = Math.cos(f.root.rotation.y) * 0.8;
  const { x, z } = f.root.position;
  const k = (rise(x + dx, z + dz, ground) - rise(x - dx, z - dz, ground)) / 1.6;
  return T.MathUtils.clamp(k, -0.375, 0.375);
}
// Short weapons need a lower wrist downhill, especially when only one
// of the two daggers is over a lower tread.
function downhill(f: Puppet, ground: number, paired: boolean) {
  const dx = Math.sin(f.root.rotation.y);
  const dz = Math.cos(f.root.rotation.y);
  const { x, z } = f.root.position;
  const drop = (side: number) => -rise(x + dx + dz * side, z + dz - dx * side, ground);
  return T.MathUtils.clamp(paired ? Math.max(drop(0.235), drop(-0.235)) / 0.227 : drop(0) / 0.375, 0, 1);
}
// Extremities of the cutting edges including the bevel and half-width.
// A wide breaker head can span two stair treads when attacking sideways.
const edges = [
  [[0.963, 0.096, 0.024], [1.138, -0.058, 0.022], [0.9605, 0.09, 0.03], [1.13, -0.0555, 0.03]],
  [[1.256, 0.295, 0.06], [0.814, 0.367, 0.06], [1.25, 0.29, 0.066]],
  [[0.9735, 0.0425, 0.0415], [0.9065, 0.0425, 0.0415], [0.9235, 0.0305, 0.0305], [0.9735, -0.0425, 0.0415]],
  [[1.361, -0.02, 0.024], [1.608, -0.127, 0.022], [1.36, -0.026, 0.03], [1.6, -0.1263, 0.03]],
  [[1.444, 0.39, 0.1255], [1.076, 0.39, 0.1255]],
  [[0.666, 0.096, 0.024], [0.788, -0.058, 0.022], [0.663, 0.09, 0.03], [0.78, -0.0555, 0.03]],
  [[0.744, 0.061, 0.014], [0.657, -0.062, 0.014], [0.33, 0.133, 0.036]],
  [[1.305, 0.014, 0.014], [1.192, 0.057, 0.06], [0.43, 0.117, 0.1]],
  [[1.112, 0.417, 0.047], [0.84, 0.394, 0.045], [1.346, 0.064, 0.046], [1.203, 0.301, 0.04]],
];
// Align the visible strike to inclines and stair treads. The character and
// the damage circle remain on the collision ground supplied by the game.
function divePitch(f: Puppet, n: number, pos: T.Vector3, heading: number, ground: number) {
  const y = pos.y + f.pivot.position.y;
  const origin = f.pivot.localToWorld(point.copy(pos));
  const facing = f.root.rotation.y + heading;
  const dx = Math.sin(facing);
  const dz = Math.cos(facing);
  const plane = groundAngle(n, y);
  let flat = true;
  const gap = (pitch: number) => {
    const s = Math.sin(pitch);
    const c = Math.cos(pitch);
    let clear = Infinity;
    for (const [z, h, w] of edges[n]) {
      const d = z * c - h * s;
      const worldX = origin.x + dx * d;
      const worldZ = origin.z + dz * d;
      const level = Math.max(
        rise(worldX + dz * w, worldZ - dx * w, ground),
        rise(worldX - dz * w, worldZ + dx * w, ground),
      );
      if (level !== 0) flat = false;
      clear = Math.min(clear, y - z * s - h * c - level);
    }
    return clear;
  };
  gap(plane);
  if (flat) return plane;
  let lo = -0.58;
  let hi = 1.53;
  for (let i = 0; i < 10; i++) {
    const mid = (lo + hi) / 2;
    if (gap(mid) < 0.008) hi = mid;
    else lo = mid;
  }
  return lo;
}
// Use the same lower edge as the impact pose for the spray. Dual daggers
// create two contacts while the gameplay shock wave stays at the player.
export function strikeContacts(f: Puppet) {
  if (!f?.arm.visible || !edges[f.last]) return undefined;
  const edge = (group: T.Group) => {
    const tip = new T.Vector3();
    let gap = Infinity;
    for (const [z, h, w] of edges[f.last]) {
      for (const x of [0, w, -w]) {
        const v = group.localToWorld(point.set(x, h, z));
        // At a step the blade can strike the vertical face above the tread.
        const level = f.root.position.y;
        const surface = Math.max(
          rise(v.x, v.z, level),
          rise(v.x - 0.014, v.z, level),
          rise(v.x + 0.014, v.z, level),
          rise(v.x, v.z - 0.014, level),
          rise(v.x, v.z + 0.014, level),
        );
        const d = v.y - level - surface;
        if (d < gap - 0.001) {
          gap = d;
          tip.copy(v);
        }
      }
    }
    return tip;
  };
  return f.offhand.visible ? [edge(f.arm), edge(f.offhand)] : [edge(f.arm)];
}
const bladeRadius = [0.115, 0.38, 0.058, 0.17, 0.42, 0.115, 0.132, 0.137, 0.423];
// Keep the full forward edge clear of overpasses. Predict the jump apex
// so the weapon chambers to the side before its tip would meet the roof.
function clearAngle(n: number, ceil: number, angle: number) {
  if (angle >= 0 || !Number.isFinite(ceil)) return angle;
  const z = Math.max(bladeLength[n], corners[n][0]) + 0.022;
  const h = bladeRadius[n];
  const r = Math.hypot(z, h);
  const limit = Math.atan2(h, z) - Math.asin(T.MathUtils.clamp((ceil - 0.046) / r, -1, 1));
  return lerp(Math.max(limit, angle), angle, ease(ceil, r + 0.046, r + 0.294));
}

const point = new T.Vector3();
const shoulder = new T.Vector3();
const elbow = new T.Vector3();
const along = new T.Vector3();
const dest = new T.Vector3();
const aim = new T.Vector3();
const from = new T.Vector3();
const rotation = new T.Quaternion();

// Two-bone arm solve. The secondary hand follows the pommel instead of hovering
// beside the handle when the axe or breaker passes over the head.
export function grasp(f: Puppet, s: number, weight: number, reach = 0.063) {
  const side = s < 0 ? 'Right' : 'Left';
  const arm = f.rig.get(`${side}Arm`)!;
  const fore = f.rig.get(`${side}ForeArm`)!;
  const hand = f.rig.get(`${side}Hand`)!;
  arm.b.getWorldPosition(shoulder);
  fore.b.getWorldPosition(elbow);
  const upper = shoulder.distanceTo(elbow);
  const lower = elbow.distanceTo(hand.b.getWorldPosition(dest)) + reach;
  f.arm.localToWorld(dest.set(0, 0, -s * 0.078));
  along.subVectors(dest, shoulder);
  const d = Math.max(0.02, along.length());
  along.normalize();
  const run = T.MathUtils.clamp((upper ** 2 - lower ** 2 + d ** 2) / (2 * d), -upper, upper);
  elbow.set(s * 0.78, -0.72, -0.28).applyQuaternion(f.pivot.getWorldQuaternion(rotation));
  elbow.addScaledVector(along, -elbow.dot(along)).setLength(Math.sqrt(Math.max(0, upper ** 2 - run ** 2)));
  elbow.add(shoulder).addScaledVector(along, run);
  const direct = (joint: typeof arm, child: typeof hand, goal: T.Vector3) => {
    joint.b.parent!.worldToLocal(aim.copy(goal)).sub(joint.b.position).normalize();
    from.copy(child.b.position).applyQuaternion(joint.rest).normalize();
    joint.b.quaternion.slerp(rotation.setFromUnitVectors(from, aim).multiply(joint.rest), weight);
  };
  direct(arm, fore, elbow);
  direct(fore, hand, dest);
}

// Match the pose to the same elapsed-time thresholds used by damage resolution.
// contact has already advanced by the time the renderer sees a hit-stop frame.
export function strikes() {
  let direction = 1;
  let twoHands = false;
  let active = false;
  let contactWeight = 0;
  let weight = 0;
  let sweep = 0;
  let lift = 0;
  let extension = 0;
  let swing = 1;
  let heavy = false;
  let whirl = false;
  let smash = false;
  let thrust = false;
  let paired = false;
  let descending = 0;
  let dive = false;
  let crossing = 0;
  let brace = 0;
  let haul = false;
  let cast = false;
  const held = { Left: false, Right: false };
  let foot = false;
  let roof = Infinity;
  let duck = 0;
  let level = 0;
  function body(f: Puppet, a: Actor, ground: number, head = Infinity) {
    const art = a.act === 'art' ? arts[a.weapon] : null;
    const counter = a.act === 'riposte';
    dive = a.act === 'plunge';
    active = !a.riding && !a.zipping && (dive || !!art || counter || a.act === 'light' || a.act === 'heavy');
    const planted = active && (dive ? a.landed : !a.jumping && a.landTime <= 0);
    if (foot && !planted && !a.jumping && !a.landTime) {
      f.turn('LeftFoot', 0);
      f.turn('RightFoot', 0);
    }
    foot = planted;
    if (!active) return;
    const n = a.weapon;
    crossing = art && n === cutters ? ease(a.elapsed, art.times[1] + 0.044, art.times[2] - 0.02) : 0;
    brace = art && n === parasol ? ease(a.elapsed, 0, 0.12) * (1 - ease(a.elapsed, art.times[0] - 0.18, art.times[0] - 0.012)) : 0;
    haul = !!art && n === anchor;
    cast = haul && a.elapsed <= art!.times[0] + 0.024;
    level = ground;
    roof = Infinity;
    if (dive && a.jumping && Number.isFinite(head)) {
      // v²/(2g) estimates the remaining rise for the visual pose only.
      const crest = Math.min(head, Math.max(a.jumpHigh - datum(a.x, a.z), a.y + Math.max(0, a.vy) ** 2 / (2 * 21)));
      roof = head + 1.65 - crest;
    }
    duck = 1 - ease(roof, 1.72, 3.34);
    paired = isPair(n);
    const down = dive ? downhill(f, ground, paired) : 0;
    heavy = dive || !!art || counter || a.act === 'heavy';
    twoHands = twoHanded(n);
    thrust = paired || counter || (!art && a.combo === 2);
    smash = !!art && n === 4;
    whirl = !!art && (n === 2 || (haul && !cast));
    descending = a.jumping && !dive ? ease(-a.vy, -1, 5.8) : 0;
    const overhead = dive || (twoHands && (!haul || cast)) || (a.act === 'heavy' && !paired);
    const now = a.elapsed;
    let plantWeight = +planted;
    if (dive) {
      // In flight the height change controls the downswing. Landing resets
      // elapsed, so the short recovery stays independent of the fall height.
      direction = 1;
      sweep = 0;
      if (a.landed) {
        weight = 1 - ease(now, 0.055, a.duration);
        contactWeight = 1 - ease(now, 0.08, 0.86 * a.duration);
        lift = 0;
      } else {
        const clearance = Math.max(0, a.y - ground);
        const remaining = a.vy >= 0 ? Infinity : clearance / Math.max(4, -a.vy);
        const impact = 1 - ease(remaining, 0, 0.216);
        // Divide the remaining downswing between the available frames even for a late press.
        weight = Math.max(ease(now, 0, 0.127), now / Math.max(0.001, now + remaining));
        contactWeight = lerp(0.18 * ease(-a.vy, 1.4, 6.1), 1, impact);
        lift = weight * (1 - contactWeight) * (0.85 + 0.15 * ease(-a.vy, -5, 0.5));
        plantWeight = weight * (1 - ease(remaining, 0.006, 0.111));
        f.turn('RightUpLeg', -0.54 - 0.73 * lift, 0, -0.154, weight);
        f.turn('RightLeg', 0.42 + 1.13 * lift, 0, 0, weight);
        f.turn('LeftUpLeg', 0.14 - 0.42 * lift, 0, 0.15, weight);
        f.turn('LeftLeg', 0.34 + 0.84 * lift, 0, 0, weight);
      }
      extension = weight * contactWeight;
    } else {
      // Resolve the strike nearest this frame, allowing one 60 Hz tick of overshoot.
      const first = art ? art.times[0] : counter ? 0.393 : timing(a) * a.duration;
      const last = art ? art.times[art.times.length - 1] : first;
      const end = a.duration - last;
      const contact = art?.times.findIndex((k) => now <= k + 0.024) ?? 0;
      const k = contact < 0 ? art!.times.length - 1 : contact;
      const at = art ? art.times[k] : first;
      const prev = k ? art!.times[k - 1] : 0;
      const next = art?.times[k + 1] ?? a.duration;
      const before = at - prev;
      const after = next - at;
      const out = now > at + 0.024;
      const progress = ease(now, prev + (k ? 0.024 : 0), at - 0.008);
      weight = ease(now, 0, first * 0.48) * (1 - ease(now, last + end * 0.39, a.duration));
      swing = (art ? k % 2 : a.combo === 1 ? 1 : 0) ? -1 : 1;
      direction = swing * (k ? 2 * ease(now, prev + 0.022, at - 0.011) - 1 : 1);
      const early = ease(now, Math.max(prev + (k ? 0.025 : 0), at - Math.min(0.173, before * 0.5)), at - 0.007);
      const follow = ease(now, at + 0.025, at + Math.min(0.164, after * 0.56));
      const reload = k ? ease(now, prev + 0.024, prev + before * 0.52) : 1;
      // A quick second swing continues from the follow-through of the first.
      contactWeight = out ? 1 - follow : 1 - (1 - early) * reload;
      extension = weight * contactWeight;
      sweep = (out ? follow : -(1 - early) * reload) * swing * weight;
      lift = overhead ? weight * (!out ? (1 - early) * reload : 0) : 0;
      if (brace) {
        // Hold the open canopy forward until the spring retracts, then thrust.
        sweep *= 1 - brace;
        weight = Math.max(weight, brace);
        extension = lerp(extension, 0.49, brace);
      }
      if (whirl) f.pivot.rotation.y = pi * 2 * (haul ? progress : k + progress);
    }
    if (!a.jumping || dive) {
      f.pivot.rotation.x = 0;
      f.pivot.rotation.z = 0;
      if (!whirl) f.pivot.rotation.y = 0;
    }
    if (plantWeight > 0) {
      // Bend both knees and lower the pelvis by the resulting loss in leg length.
      // The jump pose owns the lower body during flight and the landing spring.
      const compression = dive ? 0.21 + (a.landed ? 0.15 * Math.sin(pi * ease(now, 0, 0.19)) : 0) : 0;
      const stride = weight * (0.66 + 0.34 * contactWeight + compression);
      const front = -0.13 - (heavy ? 0.76 : 0.66) * stride;
      const rear = -0.13 + (heavy ? 0.58 : 0.49) * stride;
      const shin = 0.16 - 0.2 * stride;
      const trail = 0.16 + (heavy ? 0.56 : 0.48) * stride;
      const leg = heavy && n === 1 ? 1 : -1;
      const frontDrop = 0.335 * (1 - Math.cos(front)) + 0.368 * (1 - Math.cos(shin));
      const rearDrop = 0.335 * (1 - Math.cos(rear)) + 0.368 * (1 - Math.cos(trail));
      const spring = smash && art && now < art.times[0] ? Math.sin((pi * now) / art.times[0]) * 0.48 : 0;
      const sink = spring + 0.006 - 0.013 * stride - Math.max(frontDrop, rearDrop) + (dive ? 0.006 : 0);
      f.root.position.y = lerp(f.root.position.y, a.y, plantWeight);
      f.pivot.position.y = lerp(f.pivot.position.y, sink, plantWeight);
      f.pivot.position.z =
        plantWeight *
        extension *
        (dive ? 0.1 - (paired ? 0.12 * down : 0) : paired ? 0.32 : n === 2 ? 0.22 : twoHands ? 0.018 : 0.066);
      const slope = dive ? incline(f, ground) * plantWeight * extension : 0;
      const tilt = Math.atan(slope);
      // The hip pivot is 0.826 m above and 0.016 m behind the root.
      if (slope) f.pivot.position.y += slope * (f.pivot.position.z - 0.016) + (0.826 + sink) * (Math.hypot(1, slope) - 1);
      for (const s of [-1, 1]) {
        const side = s > 0 ? 'Left' : 'Right';
        const hip = s === leg ? front : rear;
        const knee = s === leg ? shin : trail;
        f.turn(`${side}UpLeg`, hip - 0.038 - tilt, 0, s * (0.05 + stride * 0.13), plantWeight);
        f.turn(`${side}Leg`, knee - hip - 0.048, 0, 0, plantWeight);
        f.turn(`${side}Foot`, 0.073 - knee, 0, 0, plantWeight);
      }
    }
    const twist =
      sweep * (overhead ? 0.27 : 0.93) +
      extension * (dive && paired ? 0 : paired ? 0.46 * direction : twoHands ? 0.16 : n === 3 ? 0.09 : 0.45);
    const lean =
      0.052 + extension * (dive ? 0.53 : paired ? 0.37 : smash ? 0.49 : heavy ? 0.31 : 0.19) - lift * 0.16;
    f.turn('Spine', lean, twist * 0.65, 0);
    f.turn('Spine2', 0, twist * 0.35);
    f.turn('Head', -lean * 0.64 + 0.12 * descending, -twist * 0.78);
    for (const s of [-1, 1]) {
      const side = s > 0 ? 'Left' : 'Right';
      const swingArm = paired ? (dive ? 1 : lerp(0.5 - s * direction * 0.5, s > 0 ? 0.88 : 1, crossing)) : +(s < 0);
      const draw = overhead ? lift : Math.abs(sweep);
      const windup = overhead ? -2.24 + 0.93 * duck : -0.45;
      const main =
        lerp(-0.45, windup, draw) -
        extension * (1.05 - 0.31 * descending - down * (paired ? 0.62 : n === 2 ? 0.27 : 0.11));
      const turn = s * ((dive && paired ? 0.07 : 0.31) * extension) + (!overhead ? sweep * 0.82 : 0);
      const free = -(paired ? 0.74 : 0.24) + 0.46 * extension - 0.74 * lift;
      f.turn(
        `${side}Arm`,
        lerp(free, main, swingArm),
        turn * swingArm,
        s * lerp(-0.19 + 0.37 * extension + 0.12 * weight, -0.19 - 0.13 * extension + 0.25 * draw, swingArm),
      );
      f.turn(
        `${side}ForeArm`,
        lerp(-0.28 - 0.69 * weight, -0.49 - 0.55 * lift + 0.39 * extension - 0.41 * draw, swingArm),
      );
    }
  }
  function grip(f: Puppet, a: Actor) {
    const n = a.weapon;
    const dual = active && twoHands && f.arm.visible;
    for (const s of [-1, 1]) {
      const side = s < 0 ? 'Right' : 'Left';
      const holding = !f.indoor && f.arm.visible && (s < 0 || dual || f.offhand.visible);
      if (held[side] !== holding) {
        held[side] = holding;
        const curl = holding ? -s : 0;
        for (const finger of ['Index', 'Middle', 'Ring', 'Pinky']) {
          const k = `${side}Hand${finger}`;
          f.turn(`${k}1`, 0, 0, curl * 0.58);
          f.turn(`${k}2`, 0, 0, curl * 0.94);
          f.turn(`${k}3`, 0, 0, curl * 0.74);
        }
        f.turn(`${side}HandThumb1`, 0.34 * Math.abs(curl), -0.35 * curl, 0.13 * curl);
      }
      if (!holding || (s > 0 && dual)) continue;
      const group = s < 0 ? f.arm : f.offhand;
      const finger = f.rig.get(`${side}HandMiddle2`);
      if (finger) {
        finger.b.getWorldPosition(point);
        f.pivot.worldToLocal(point);
        group.position.lerp(point, 0.83);
      }
      if (!active) continue;
      const swingArm = paired ? lerp(0.5 - s * direction * 0.5, s > 0 ? 0.88 : 1, crossing) : 1;
      const pos = group.position;
      const idleX = s < 0 ? -0.55 : -0.36;
      const idleY = s < 0 ? -0.41 : 0.59;
      if (dual) {
        // Use the lower corner of the hammer head as the ground contact.
        const light = !heavy;
        const raise = lift * (light ? 0.63 : 1);
        const forward = n === 4 || n === anchor ? 0.255 : 0.328;
        const low = dive ? 0.945 : smash ? 0.86 : n === 4 || n === anchor ? 1.05 : 1.13;
        const handHeight = low + (0.59 - 0.33 * duck) * raise - 0.13 * (1 - contactWeight) * (1 - lift);
        const target = point.set(
          -0.034 - 0.12 * duck * raise + sweep * (light ? 0.109 : 0.063),
          handHeight,
          lerp(forward, 0.217, raise),
        );
        pos.lerp(target, weight);
        const bottom = pos.y + f.pivot.position.y;
        const pitch = dive
          ? divePitch(f, n, pos, 0.028, level)
          : cast ? groundAngle(n, bottom + f.root.position.y - a.y) : smash
            ? Math.asin(Math.min(1, (bottom - 0.015) / 1.495)) - 0.264
            : n === 4 || n === anchor
              ? 0.112
              : 0.07;
        const angle = dive
          ? lerp(idleX, lerp(-1.99, pitch, contactWeight), weight)
          : cast ? lerp(idleX, lerp(-1.96, pitch, contactWeight), weight)
          : lerp(idleX, pitch, weight) - raise * 2.07 + descending * extension * 0.46;
        group.rotation.set(
          clearAngle(n, roof - bottom, angle),
          lerp(idleY, 0.028, weight) - duck * raise * 0.75 + sweep * (light ? 0.63 : 0.32),
          0.2 + weight * (pi - 0.2),
          'YXZ',
        );
        grasp(f, -1, weight);
        grasp(f, 1, weight);
        continue;
      }
      if (dive) {
        const heading = paired ? s * 0.155 : Math.atan2(-pos.x, bladeLength[n]);
        const pitch = divePitch(f, n, pos, heading, level);
        const liftAngle = lerp(-1.8, pitch, contactWeight);
        const angle = clearAngle(n, roof - pos.y - f.pivot.position.y, lerp(idleX, liftAngle, weight));
        group.rotation.set(angle, lerp(idleY, heading, weight) + s * duck * lift * 0.9, pi * weight, 'YXZ');
        continue;
      }
      const vertical = a.act === 'heavy' && !paired;
      const pitched = paired ? -0.183 + crossing * (s > 0 ? 0.32 : -0.015) : n === 2 ? -0.07 : heavy ? 0.079 : -0.067 * direction;
      const heading = Math.atan2(-pos.x, bladeLength[n] * (n === 3 ? 0.67 : 0.95));
      const reach = thrust ? 0.51 : vertical ? 0.38 : 1.59;
      const yaw = lerp(idleY, heading, weight) + sweep * reach;
      const angle =
        lerp(idleX, pitched, weight) -
        lift * 1.92 +
        Math.abs(sweep) * (vertical ? 0.26 : 0.055) +
        descending * extension * 0.57;
      group.rotation.set(
        lerp(lerp(idleX + weight * 0.57, angle, swingArm), -0.11, brace),
        lerp(lerp(idleY + s * weight * 0.82, yaw, swingArm), 0.14, brace),
        vertical ? pi * weight : -direction * weight * pi * 0.42,
        'YXZ',
      );
    }
  }
  return { body, grip };
}
