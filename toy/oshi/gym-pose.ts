import * as T from 'three';
import type { Puppet } from './actors';
import type { RecHall } from './rec-hall';
import { grip, localBone } from './home-grip';

const { smoothstep, lerp } = T.MathUtils;
const tracked = new T.Vector3();
const sides = [-1, 1];
const active = new WeakSet<Puppet>();

// The sole contacts the inside arc of the tread, not a flat plane.
function plant(b: Puppet, flight = 0, wheel = false) {
  let lowest = Infinity;
  for (const key of ['LeftFoot', 'RightFoot']) {
    if (!localBone(b, key, tracked)) continue;
    const rise = wheel ? 1.485 - Math.sqrt(Math.max(0, 1.485 ** 2 - tracked.z ** 2)) : 0;
    lowest = Math.min(lowest, tracked.y - rise - b.size * 0.061);
  }
  if (Number.isFinite(lowest)) b.pivot.position.y += flight - lowest;
}

function wheelRun(b: Puppet, elapsed: number) {
  const phase = 10.4 * elapsed;
  const drive = Math.sin(phase);
  b.turn('Spine', 0.21, -0.19 * drive, 0.036 * drive);
  b.turn('Head', -0.17, 0.12 * drive);
  for (const sign of sides) {
    const arm = sign > 0 ? 'Left' : 'Right';
    const knee = 0.26 + 1.15 * Math.max(0, sign * Math.cos(phase - 0.5));
    const hip = -0.21 - 0.72 * sign * drive;
    b.turn(`${arm}UpLeg`, hip, 0, sign * 0.012);
    b.turn(`${arm}Leg`, knee);
    b.turn(`${arm}Foot`, -(hip + knee) * 0.59);
    b.turn(`${arm}Arm`, 0.08 + 0.65 * sign * drive, 0, -0.17 * sign);
    b.turn(`${arm}ForeArm`, -1.46 + 0.18 * sign * drive);
  }
  plant(b, 0.048 * drive * drive, true);
}

// On the way down the leading hand changes automatically. One hand is
// planted for the entire interval while the other reaches past it.
function climbPole(b: Puppet, elapsed: number) {
  const phase = (elapsed / 0.44) % 18;
  const progress = Math.min(8, phase, 18 - phase);
  const i = Math.floor(progress);
  const f = progress - i;
  const reach = smoothstep(f, 0.04, 0.75);
  const lift = smoothstep(f, 0.24, 0.98);
  const lead = i % 2 ? -1 : 1;
  const stride = lead * (2 * reach - 1);
  b.turn('Spine', 0.115, 0.12 * stride, 0.055 * stride);
  b.turn('Head', phase < 9 ? -0.36 : 0.13, -0.12 * stride);
  b.pivot.position.z = -0.008;
  const shoulder = localBone(b, 'LeftArm', tracked) ? tracked.y : b.size * 0.76;
  const step = Math.min(0.201, (3.46 - shoulder - 0.28) / 8);
  b.pivot.position.y = 0.14 + (i + lift) * step;
  for (const sign of sides) {
    const arm = sign > 0 ? 'Left' : 'Right';
    const swing = sign === lead;
    const target = i + (swing ? 2 * reach - 1 : 0);
    const release = swing ? Math.sin(Math.PI * reach) : 0;
    const hand = shoulder + 0.25 + target * step;
    grip(b, arm, sign * (0.036 + release * 0.087), hand, 0.29 - release * 0.055, sign, -1, 0);
    const knee = 0.85 + 0.39 * stride * sign;
    b.turn(`${arm}UpLeg`, -knee - 0.28, 0, sign * 0.056);
    b.turn(`${arm}Leg`, knee + 0.25);
    b.turn(`${arm}Foot`, 0.22, -sign * 0.41);
  }
}

function bars(b: Puppet, dip: boolean, elapsed: number) {
  const phase = (elapsed / (dip ? 2.04 : 2.56)) % 1;
  // A short pause at extension, then a controlled eccentric return.
  const load = smoothstep(phase, 0.035, 0.399) - smoothstep(phase, 0.48, 0.955);
  b.turn('Spine', dip ? 0.14 + load * 0.28 : -0.023 + 0.065 * load);
  b.turn('Head', dip ? -0.09 - load * 0.14 : -0.19);
  b.pivot.position.z = dip ? -0.065 : -0.136 - 0.033 * load;
  if (!dip) {
    const lift = b.role === 'sui-cat' ? 0.6 : 0.32;
    for (const side of sides)b.turn(side > 0 ? 'LeftShoulder' : 'RightShoulder', 0, 0, side * lift * (1 - 0.32 * load));
  }
  if (localBone(b, 'LeftArm', tracked)) {
    const full = Math.min(dip ? 0.43 : 0.46, b.size * (dip ? 0.228 : 0.245));
    const y = dip ? 1.32 + lerp(full, 0.102, load) : 2.26 - lerp(full, 0.012, load);
    b.pivot.position.y += y - tracked.y;
  }
  for (const sign of sides) {
    const arm = sign > 0 ? 'Left' : 'Right';
    b.turn(`${arm}UpLeg`, -0.315 - 0.11 * load + 0.063 * sign, 0, -0.105 * sign);
    b.turn(`${arm}Leg`, 1.09 + 0.061 * sign + 0.18 * load);
    b.turn(`${arm}Foot`, 0.31);
    if (dip) grip(b, arm, 0.368 * sign, 1.32, -0.02, sign * 0.25, 0.2, -1);
    else grip(b, arm, 0.309 * sign, 2.26, -0.02, sign, -1, -0.62);
  }
}

function boxing(b: Puppet, elapsed: number, games?: RecHall) {
  const human = games?.game === 'spar';
  const count = (elapsed * 4) / Math.PI;
  const phase = human ? 1 - games.swing / 0.32 : count % 1;
  const punch = smoothstep(phase, 0, 0.29) - smoothstep(phase, 0.47, 0.91);
  const jab = (human ? games.score : Math.floor(count)) % 2 ? 1 : -1;
  const bob = 0.027 * Math.cos(7 * elapsed);
  b.pivot.position.z = 0.12;
  b.turn('Spine', 0.21 + 0.14 * punch, 0.14 - 0.54 * jab * punch);
  b.turn('Head', -0.12, -0.12 + 0.44 * jab * punch);
  for (const sign of sides) {
    const arm = sign > 0 ? 'Left' : 'Right';
    b.turn(`${arm}UpLeg`, -0.39 - 0.27 * sign - bob, 0, sign * 0.08);
    b.turn(`${arm}Leg`, 0.52 + bob * 2 + 0.06 * sign);
    b.turn(`${arm}Foot`, -0.13 + 0.21 * sign);
  }
  plant(b);
  const guard = localBone(b, 'Head', tracked) ? tracked.y - 0.095 : 1.2;
  for (const sign of sides) {
    const arm = sign > 0 ? 'Left' : 'Right';
    const extend = sign === jab ? punch : 0;
    grip(b, arm, sign * (0.142 - 0.112 * extend), lerp(guard, 1.39, extend), 0.251 + 0.41 * extend, sign * 0.46, -1, -0.22);
  }
}

export function gymPose(b: Puppet, act: string, elapsed: number, games?: RecHall) {
  if (act === 'pole') climbPole(b, elapsed);
  else if (act === 'dip' || act === 'pull') bars(b, act === 'dip', elapsed);
  else if (act === 'wheel') wheelRun(b, elapsed);
  else if (act === 'spar') boxing(b, elapsed, games);
  else return false;
  active.add(b);
  return true;
}

export function clearGym(b: Puppet) {
  if (!active.delete(b)) return;
  b.turn('LeftShoulder', 0);
  b.turn('RightShoulder', 0);
  b.turn('LeftFoot', 0);
  b.turn('RightFoot', 0);
}
