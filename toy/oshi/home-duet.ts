import * as T from 'three';
import { desserts } from './home-cakes';
import { mascot } from './crew';
import { grip, localBone, wrap } from './home-grip';
import { dance } from './dance';
import { floorY } from './loft';
import { bookForTwo, gleam, poseForPortrait } from './home-pictures';
import { hobbyPose } from './home-hobby-pose';
import { brew, pendulum } from './home-hobbies';
import { elapsedPaint } from './home-muse';
import { bench } from './outing-view';
import { at, cherry, coal, loop, oval, porcelain, round, tile, yolk, bark } from './joinery';
import { std } from './materials';
import type { Puppet } from './actors';
import type { ScenePlan } from './home-stories';

const pi = Math.PI;
const { smoothstep: ease } = T.MathUtils;
const tea = std('#a85920');
const celadon = std('#71bab1');
const teaLeaf = std('#457d32');
const hand = new T.Vector3();
const head = new T.Vector3();
const delta = new T.Vector3();
const joint = new T.Vector3();

// Remember the actual arrival pose of each skeleton. The same transition also
// works in reverse when a seated resident stands up to return to work.
export function snapshot(b: Puppet) {
  const parts = [b.root, b.pivot, ...Array.from(b.rig.values(), (j) => j.b)];
  const poses = parts.map((o) => ({ o, q: o.quaternion.clone(), p: o.position.clone(), s: o.scale.clone() }));
  return (weight: number) => {
    const k = 1 - weight;
    for (const { o, q, p, s } of poses) {
      o.quaternion.slerp(q, k);
      o.position.lerp(p, k);
      o.scale.lerp(s, k);
    }
  };
}
function stand(b: Puppet, x: number, z: number, yaw: number) {
  b.root.position.set(x, floorY(x), z);
  b.root.rotation.set(0, pi - yaw, 0);
  b.pivot.rotation.set(0, 0, 0);
  b.pivot.position.set(0, 0, 0);
  b.shadow.position.set(x, floorY(x) + 0.026, z);
}
function high(b: Puppet) {
  return localBone(b, 'Head', head) ? head.y : b.size * 0.79;
}
function reach(b: Puppet, side: number, x: number, y: number, z: number, flare = 1) {
  hand.set(x, y, z);
  b.root.worldToLocal(hand);
  grip(b, side === 1 ? 'Left' : 'Right', hand.x, hand.y, hand.z, side * flare, -0.93, -0.44);
}
function standClose(a: Puppet, b: Puppet, plan: ScenePlan, t: number, event: number, motion: boolean) {
  const { center: c } = plan;
  const small = mascot(b.role);
  const breath = Math.sin(1.82 * t);
  const spin = motion ? ease(event, 0, 2.81) * 2 * pi : 0;
  const step = motion ? t * 2.36 + spin : 0;
  const tilt = motion ? 0.21 * Math.sin(step * 0.51) + spin : 0.039 * Math.cos(t * 1.08);
  const radius = motion
    ? 0.302 + 0.022 * Math.cos(step)
    : small
      ? b.role === 'manqu'
        ? 0.329
        : 0.246
      : 0.13 + 0.005 * breath;
  const x = c.x + (motion ? 0.214 * Math.cos(step * 0.5) : 0);
  const z = c.z + (motion ? 0.241 * Math.sin(step) : 0);
  const axisX = Math.cos(tilt);
  const axisZ = Math.sin(tilt);
  const angle = pi / 2 + tilt;
  const shift = motion || small ? 0 : 0.048;
  stand(a, x - axisX * radius - axisZ * shift, z - axisZ * radius + axisX * shift, angle);
  stand(b, x + axisX * radius + axisZ * shift, z + axisZ * radius - axisX * shift, angle + pi);
  const low = Math.min(high(a), high(b));
  const pat = event < 1.43 ? Math.sin(2.161 * pi * event) ** 2 * Math.sin((pi * event) / 1.43) : 0;
  for (const [i, p] of [a, b].entries()) {
    if (mascot(p.role)) {
      p.pivot.rotation.x = (p.role === 'manqu' ? -0.147 : 0.081) + breath * 0.028;
      p.pivot.rotation.z = (motion ? 0.134 : 0.062) * breath;
      p.pivot.position.y = motion ? 0.144 * Math.abs(Math.sin(step)) : 0.014;
      continue;
    }
    if (small) {
      const curl = b.role === 'manqu';
      const down = curl ? 0.18 : 0;
      p.pivot.position.y = -down;
      p.turn('Spine', curl ? 0.481 : 0.133, 0, 0);
      p.turn('Spine2', curl ? 0.183 : 0.064);
      p.turn('Head', curl ? 0.181 : -0.107);
      for (const side of [-1, 1]) {
        const j = side === 1 ? 'Left' : 'Right';
        p.turn(`${j}UpLeg`, -down * 3.42);
        p.turn(`${j}Leg`, down * 7.11);
        p.turn(`${j}Foot`, -down * 3.66);
        grip(
          p,
          j,
          side * (curl ? 0.314 : 0.245),
          (curl ? 0.874 : 1.148) + 0.068 * pat + 0.047 * breath,
          (motion ? 0.554 : curl ? 0.572 : 0.486) + 0.06 * pat,
          side,
          -0.56,
          0.21,
        );
      }
    } else if (motion) {
      const phase = i ? -Math.sin(step) : Math.sin(step);
      p.pivot.position.y = -0.024 * Math.abs(phase);
      p.turn('Spine', -0.03, 0.086 * phase, -0.098 * phase);
      p.turn('Head', 0.115 * (high(p) > low ? 1 : -1), -0.017, 0.07 * phase);
      for (const side of [-1, 1]) {
        const leg = side > 0 ? 'Left' : 'Right';
        const walk = Math.max(0, phase * side);
        p.turn(`${leg}UpLeg`, -0.128 * walk, 0, side * (0.043 + 0.114 * walk));
        p.turn(`${leg}Leg`, 0.22 * walk);
      }
      const k = i ? -1 : 1;
      // Fingers meet at the same world point as the couple turns.
      reach(p, k, x + axisZ * 0.346, low - 0.153 + 0.046 * Math.cos(step), z - axisX * 0.346, 1.46);
      grip(p, k > 0 ? 'Right' : 'Left', -k * 0.191, low - (i ? 0.094 : 0.267), 0.542, -k, -0.46, 0.11);
    } else {
      const taller = high(p) > low + 0.015;
      p.pivot.rotation.z = 0.033 + 0.005 * breath;
      p.turn('Spine', 0.177, 0.091, 0.047);
      p.turn('Spine2', 0.054 + 0.014 * breath, 0.094, 0.017);
      p.turn('Neck', taller ? 0.047 : -0.081, -0.065, 0.147);
      p.turn('Head', (taller ? 0.166 : -0.152) + pat * 0.04, -0.193, 0.139);
    }
  }
  if (small || motion) return;
  // Place palms on the other character's actual back after both have
  // leaned in. The upper and lower pairs of arms pass at different heights.
  for (const [i, p] of [a, b].entries()) {
    const other = i ? a : b;
    if (!localBone(other, 'Spine2', joint)) joint.set(0, high(other) - 0.212, 0);
    for (const side of [-1, 1]) {
      const tap = !i && side === -1 ? pat : 0;
      hand.copy(joint);
      hand.x -= side * 0.077;
      hand.y += (i ? -0.113 : 0.021) + side * 0.034 + tap * 0.055;
      hand.z -= 0.115 + tap * 0.06;
      other.root.localToWorld(hand);
      p.root.worldToLocal(hand);
      grip(p, side === 1 ? 'Left' : 'Right', hand.x, hand.y, hand.z, side * 1.3, -0.69, 0.15);
    }
  }
}
function cups(parent: T.Object3D, color: T.Material) {
  const cup = at(parent, 0, 0, 0);
  round(cup, color, 0, 0, 0, 0.082, 0.136, true);
  round(cup, tea, 0, 0.069, 0, 0.073, 0.005);
  round(cup, porcelain, 0, -0.071, 0, 0.053, 0.012);
  loop(cup, color, 0.077, 0.008, 0, 0.043, 0.05).scale.z = 0.14;
  oval(cup, yolk, -0.013, 0.074, 0.017, 0.025, 0.002, 0.017);
  oval(cup, teaLeaf, 0.029, 0.074, 0.022, 0.015, 0.002, 0.009);
  return cup;
}
function toast(b: Puppet, cup: T.Group, i: number, s: ScenePlan, t: number, event: number, share: boolean) {
  const dir = i ? 1 : -1;
  const { x, z } = s.seats[i];
  const beat = ease(event, 0, 0.54) - ease(event, 0.68, 1.19);
  const sip = ease(event, 1.16 + i * 0.19, 1.89 + i * 0.19) - ease(event, 2.36 + i * 0.19, 3.15 + i * 0.19);
  stand(b, x - dir * (share ? 0.112 : 0.038), z, dir * (0.918 + 0.48 * beat));
  cup.visible = !share || !i;
  if (share && i) {
    b.pivot.rotation.x = 0.027 + 0.135 * beat - 0.178 * sip;
    b.pivot.position.y = 0.071 * beat;
    return;
  }
  const small = mascot(b.role);
  b.pivot.rotation.x = 0.038 + beat * 0.124 - sip * 0.078;
  b.turn('Head', 0.075 - 0.17 * sip + Math.sin(t * 2.4) * 0.019, dir * 0.369);
  const h = high(b);
  const hold = hand.set(-dir * 0.047, h - 0.363 + 0.238 * sip + 0.017 * Math.sin(t * 2 + i), 0.324 - 0.104 * sip);
  if (small) hold.set(0, h - 0.112 + 0.081 * sip, 0.371);
  b.root.localToWorld(hold);
  hold.lerp(joint.set(s.center.x - dir * 0.085, s.center.y + 1.255, s.center.z + 0.019), beat);
  cup.position.copy(hold);
  cup.rotation.set(0, pi - dir * (0.918 + 0.48 * beat), 0);
  cup.rotateX(-0.57 * sip);
  if (!small) {
    b.root.worldToLocal(hold);
    wrap(b, 'Left', 0.428);
    wrap(b, 'Right', 0.428);
    for (const side of [-1, 1]) grip(b, side === 1 ? 'Left' : 'Right', hold.x + side * 0.077, hold.y - 0.016, hold.z, side, -1, -0.53);
  }
}
// Align the neck with the lap and let the rest of the body descend to the mattress.
function settle(p: Puppet, t: number, mirror: number) {
  p.pivot.position.set(0, 0, 0);
  p.pivot.rotation.set(0.061, 0, mirror * (1.343 + 0.009 * Math.sin(t * 1.72)));
  p.pivot.rotateY(mirror * 0.293);
  for (const j of [-1, 1]) {
    const side = j === 1 ? 'Left' : 'Right';
    p.turn(`${side}UpLeg`, -0.25 - 0.09 * j, 0, -0.049 * j);
    p.turn(`${side}Leg`, 0.49 + 0.12 * j);
    p.turn(`${side}Foot`, 0.161);
  }
  p.turn('Spine', 0.064, 0.08 * mirror, 0.048 * mirror);
  p.turn('Spine2', 0.036, 0, 0.135 * mirror);
  p.turn('Head', 0.098, -0.159 * mirror, 0.051 * mirror);
  if (localBone(p, 'Head', head)) p.pivot.position.set(-head.x, 0.818 - head.y, -head.z);
  if (localBone(p, 'Spine1', joint)) {
    const { x, y, z } = joint;
    for (const side of [-1, 1]) {
      const arm = side === 1 ? 'Left' : 'Right';
      grip(
        p,
        arm,
        x + 0.143 * mirror + side * 0.029,
        y + 0.043 + side * mirror * 0.057,
        z + 0.157,
        side * 0.44,
        -1,
        0.297,
      );
    }
  }
}
function togetherOnSeat(a: Puppet, b: Puppet, s: ScenePlan, t: number, count: number, event: number) {
  const pillow = s.key === 'pillow';
  const film = s.key === 'film';
  const change = !film && (!pillow || !mascot(b.role));
  const swap = change && count % 2 === 1;
  const sitting = change && event < 0.73;
  const site = {
    ...s.center,
    yaw: s.yaw,
    name: '',
    act: sitting ? ('chat' as const) : pillow ? ('lap' as const) : ('lean' as const),
  };
  for (const [i, p] of [a, b].entries()) {
    const mirrored = swap && !sitting;
    bench(p, site, film ? t * 0.76 : t, i === 0 ? mirrored : !mirrored, mirrored ? -1 : 1);
    p.root.position.y += floorY(s.center.x) + s.center.y - 0.506;
    if (!pillow && mascot(p.role)) {
      // Their faces occupy the whole upper body. Rest the side of the head
      // against the near shoulder while keeping the tail on the cushion.
      const curled = p.role === 'manqu';
      p.pivot.scale.setScalar(curled ? 0.815 : 0.802);
      p.pivot.rotation.z = (sitting ? 0.034 : mirrored ? 0.073 : curled ? 0.49 : 0.487) + 0.016 * Math.sin(t * 1.78);
      p.pivot.position.x = sitting ? 0 : curled ? (mirrored ? 0.107 : 0.025) : 0.048;
      p.pivot.position.z = curled ? -0.068 : -0.04;
      p.pivot.position.y += curled ? 0.045 : -0.021;
    }
    if (pillow && !sitting && (swap ? !i : i) && !mascot(p.role)) settle(p, t, swap ? -1 : 1);
    if (film && i === 0) {
      p.turn('Head', -0.071, 0.017 + 0.032 * Math.sin(t * 2.03));
      const press = ease(event, 0, 0.246) - ease(event, 0.41, 0.83);
      grip(p, 'Right', -0.169, 0.726 + 0.213 * press, 0.327 + 0.169 * press, -1, -1, -0.65);
    }
    if (pillow && mascot(b.role) && i === 0 && event < 1.71) grip(p, 'Left', 0.016 + 0.081 * Math.sin(6.5 * event), 1.071, 0.301, 1, -0.47, -0.82);
  }
}
function dinner(parent: T.Object3D) {
  const table = at(parent, 0, 0, 0);
  const spoon = at(table, 0, 0, 0);
  round(spoon, bark, 0, -0.138, 0, 0.021, 0.421);
  oval(spoon, bark, 0, -0.353, 0, 0.061, 0.086, 0.023);
  const bowl = at(table, 0, 0, 0);
  round(bowl, celadon, 0, 0, 0, 0.149, 0.093, true);
  round(bowl, porcelain, 0, 0.051, 0, 0.14, 0.014);
  for (let i = 0; i < 11; i++) oval(
      bowl,
      [teaLeaf, yolk, cherry][i % 3],
      0.071 * Math.cos(i * 2.44),
      0.077 + 0.012 * Math.sin(i * 2.44),
      0.074 * Math.sin(i * 2.51),
      0.037,
      0.022,
      0.042,
    );
  const bits = Array.from({ length: 12 }, (_, i) => oval(table, [teaLeaf, yolk, cherry][i % 3], 0, 0, 0, 0.034, 0.022, 0.036),);
  return (a: Puppet, b: Puppet, t: number, event: number) => {
    const toss = ease(event, 0, 0.66) - ease(event, 1.82, 2.68);
    const lean = ease(event, 0.31, 0.94) - ease(event, 1.48, 2.16);
    const stir = t * 3.31;
    const smile = event > 2 && event < 3.53 ? Math.sin(((event - 2) * pi) / 1.53) : 0;
    stand(a, -2.076 + 0.103 * toss, 4.284, pi + 0.071 - 0.42 * smile);
    stand(b, -3.018 + 0.227 * toss, 4.253, pi - 0.231 - 0.557 * toss);
    a.turn('Spine', 0.19 + 0.044 * Math.cos(stir), 0.041 + 0.125 * Math.sin(stir));
    b.turn('Spine', 0.136 + 0.248 * toss, 0.098 + 0.116 * toss);
    a.turn('Head', 0.31 - smile * 0.27, -0.12 - 0.163 * toss - 0.65 * smile);
    b.turn('Head', 0.22 - 0.172 * smile, 0.056 + 0.438 * smile);
    spoon.position.set(
      -1.972 + 0.109 * Math.sin(stir) + 0.095 * toss,
      1.385 + 0.038 * Math.cos(stir) + 0.051 * toss,
      4.569 + 0.064 * Math.cos(stir),
    );
    delta.set(-2.143 + 0.126 * Math.sin(stir), 1.222 + 0.215 * toss, 4.863 + 0.121 * Math.cos(stir));
    delta.sub(spoon.position).normalize();
    spoon.quaternion.setFromUnitVectors(joint.set(0, -1, 0), delta);
    const handhold = spoon.position;
    reach(a, 1, handhold.x, handhold.y, handhold.z);
    reach(a, -1, -2.366, 1.271, 4.792);
    bowl.position.set(-3.031 + 0.529 * toss, 1.186 + 0.232 * toss + 0.017 * Math.sin(3.89 * t), 4.567 + 0.064 * toss);
    bowl.rotation.z = -1.204 * lean;
    for (const j of [-1, 1]) reach(b, j, bowl.position.x + j * 0.112, bowl.position.y - 0.026 - j * 0.076 * lean, bowl.position.z - 0.024);
    if (mascot(b.role)) {
      b.root.rotation.y = 0.76;
      b.pivot.rotation.x = 0.092 - 0.147 * toss;
      b.pivot.position.y = 0.126 * Math.max(0, Math.sin(toss * pi));
      // These models have no wrists. The cook takes both utensils.
      bowl.position.set(-2.4 + 0.132 * toss, 1.246 + 0.154 * toss, 4.557 + 0.126 * toss);
      reach(a, -1, bowl.position.x - 0.063, bowl.position.y - 0.041, bowl.position.z - 0.035);
    }
    bits.forEach((o, i) => {
      const k = (event - 0.827 - i * 0.058) / 0.49;
      o.visible = k > 0 && k < 1;
      if (o.visible) o.position.set(
          -2.41 + 0.316 * k + 0.08 * Math.sin(i * 2),
          1.434 - 0.168 * k + 0.091 * Math.sin(pi * k),
          4.637 + 0.243 * k + 0.09 * Math.cos(i * 2),
        );
    });
  };
}
function view(b: Puppet, s: ScenePlan, i: number, t: number, event: number) {
  const point = ease(event, 0.08, 0.59) - ease(event, 2, 2.69);
  const turn = ease(event, 2.44, 3.23) - ease(event, 4.12, 4.95);
  const { x, z } = s.seats[i];
  const side = i ? 1 : -1;
  stand(b, x, z, side * (0.07 + turn * 0.39));
  b.pivot.rotation.x = 0.087 - 0.107 * point;
  b.turn('Head', 0.11 - point * 0.298 + 0.034 * Math.cos(t), side * (0.11 + turn * 0.51));
  if (mascot(b.role)) b.pivot.rotation.z = 0.04 + 0.111 * turn;
  const height = floorY(x);
  for (const dir of [-1, 1]) {
    const raise = i && dir === 1 ? point : 0;
    reach(b, dir, x - 0.147 * dir, height + 1.106 + 0.624 * raise, -6.67 + 0.144 * turn + 0.094 * raise);
  }
}

// All objects are owned by a single house, reused on each visit.
function push(a: Puppet, b: Puppet, s: ScenePlan, t: number) {
  const q = s.prop!;
  const seat = q.seat!;
  stand(b, seat.x, seat.z, q.yaw);
  b.root.position.y += seat.y;
  b.shadow.visible = false;
  hobbyPose(b, q, t);
  const theta = pendulum(q, t);
  const pull = Math.sin(t * 2.47);
  const touch = ease(pull, -0.126, 0.738);
  const axis = q.yaw;
  const distance = 1.06 + Math.max(0, theta) * 0.447;
  stand(a, seat.x - Math.sin(axis) * (distance + 0.083), seat.z + Math.cos(axis) * (distance + 0.083), axis);
  const follow = Math.cos(2.47 * t);
  const weight = 0.086 + 0.068 * touch - 0.077 * follow;
  a.turn('Spine', weight);
  a.turn('Head', 0.146 - weight * 0.65, -0.066 * Math.cos(0.83 * t));
  for (const side of [-1, 1]) {
    const limb = side === 1 ? 'Left' : 'Right';
    a.turn(`${limb}UpLeg`, -weight * (side > 0 ? 0.97 : 0.22), 0, 0.076 * side);
    a.turn(`${limb}Leg`, 0.091 + weight * 0.64);
    // Contact is on the top slat, in the rocking chair's local coordinates.
    const z = distance - 0.381 * Math.cos(theta) - 1.172 * Math.sin(theta);
    const y = 2.092 + 0.381 * Math.sin(theta) - 1.172 * Math.cos(theta);
    grip(
      a,
      limb,
      side * (0.224 + 0.108 * touch),
      0.974 + (y - 0.979) * touch,
      0.314 + (z - 0.322) * touch,
      side,
      -1,
      -0.56,
    );
  }
}
function studio(a: Puppet, b: Puppet, s: ScenePlan, t: number, action: number, count: number) {
  const q = s.prop!;
  const clock = elapsedPaint(t, action, count);
  const v = Math.floor(count / 2) % 3;
  const side = s.side || 1;
  const model = s.seats[1];
  stand(a, q.x, q.z, q.yaw);
  hobbyPose(a, q, clock);
  const glance = clock > 9 ? 1 : ease(Math.cos(clock * 1.85), 0.61, 0.991);
  a.turn('Head', 0.117, -side * 0.67 * glance);
  const wave = Math.sin(t * 3.521);
  stand(b, model.x, model.z, s.yaw + pi + side * 0.476);
  if (mascot(b.role)) {
    b.pivot.rotation.z = side * (0.119 + wave * 0.047);
    b.pivot.rotation.y = 0.19 * Math.sin(t * 0.691);
    b.pivot.position.y = (v === 1 ? 0.062 : 0.017) * Math.abs(wave);
    return;
  }
  const h = high(b);
  b.turn('Spine', 0.056, side * 0.097, side * (0.046 + 0.013 * wave));
  b.turn('Head', -0.073, side * 0.173, -side * (0.174 + 0.022 * wave));
  for (const d of [-1, 1]) {
    const limb = d > 0 ? 'Left' : 'Right';
    b.turn(`${limb}UpLeg`, d === side ? -0.107 : 0.04, 0, d * 0.062);
    b.turn(`${limb}Leg`, d === side ? 0.178 : 0.079);
    if (v === 0 && d === side) grip(b, limb, d * (0.291 + 0.051 * wave), h - 0.071, 0.131, d * 1.083, -0.83, -0.227);
    else if (v === 1) grip(b, limb, d * 0.053, h - 0.217, 0.267, d, -1, -0.419);
    else if (v === 2 && d === -side) grip(b, limb, d * 0.29, h + 0.164, 0.126, d, -1, -0.319);
    else grip(b, limb, d * 0.179, h - 0.486, 0.107, d, -1, -0.6);
  }
}
export class Duet {
  private root = new T.Group();
  private breakfast = at(this.root, 0, 0, 0);
  private cups = [cups(this.breakfast, porcelain), cups(this.breakfast, celadon)];
  private kitchenette = at(this.root, 0, 0, 0);
  private meal = dinner(this.kitchenette);
  private read = bookForTwo(this.root);
  private cakes = desserts(this.root);
  private glint = gleam(this.root);
  private remote = at(this.root, 0, 0, 0);
  private frame?: [(k: number) => void, (k: number) => void];
  private fadeStart = 0;
  private fadeSpan = 0.68;
  private mid = false;
  constructor(parent: T.Scene) {
    this.root.userData.residentProp = true;
    parent.add(this.root);
    tile(this.remote, coal, 0, 0, 0, 0.068, 0.026, 0.173, 0.009);
    oval(this.remote, cherry, 0, 0.016, 0.058, 0.012, 0.005, 0.012);
    for (const d of [-1, 1]) tile(this.remote, porcelain, 0.015 * d, 0.014, 0.026, 0.014, 0.006, 0.022, 0.002);
    this.root.visible = false;
  }
  stowRemote() {
    this.remote.visible = false;
  }
  hide() {
    this.root.visible = false;
    this.frame = undefined;
    this.mid = false;
  }
  transition(a: Puppet, b: Puppet, t: number, seconds: number) {
    this.frame = [snapshot(a), snapshot(b)];
    this.fadeStart = t;
    this.fadeSpan = seconds;
  }
  before(a: Puppet, b: Puppet, t: number, action: number) {
    if (this.mid && t - action >= 0.73) {
      this.transition(a, b, t, 0.79);
      this.mid = false;
    }
  }
  pose(a: Puppet, b: Puppet, s: ScenePlan, t: number, action: number, count: number, leaving = false) {
    const { key } = s;
    const event = t - action;
    if (t < 0.05 && !this.frame) this.transition(a, b, 0, key === 'pillow' ? 0.95 : 0.674);
    if (!leaving && event < 0.73 && (key === 'lean' || (key === 'pillow' && !mascot(b.role)))) this.mid = true;
    this.root.visible = !leaving;
    this.breakfast.visible = key === 'drinks' && t > 0.41;
    this.kitchenette.visible = key === 'supper' && t > 0.41;
    this.remote.visible = key === 'film' && t > 0.46;
    this.read.book.visible = key === 'reading' && t > 0.41;
    this.cakes.root.visible = key === 'cakes' && t > 0.435;
    this.glint(s, event);
    if (!leaving) {
      if (key === 'pillow' || key === 'lean' || key === 'film') {
        togetherOnSeat(a, b, s, t, count, event);
        if (key === 'film') {
          const remote = a.rig.get('RightHand')?.b;
          if (remote) {
            remote.getWorldPosition(this.remote.position);
            this.remote.position.z += 0.045;
            this.remote.position.y += 0.023;
            this.remote.rotation.x = -0.17 - 0.226 * (ease(event, 0, 0.24) - ease(event, 0.41, 0.83));
          } else this.remote.visible = false;
        }
      } else if (key === 'hug' || key === 'sway') standClose(a, b, s, t, event, key === 'sway');
      else if (key === 'breeze') push(a, b, s, t);
      else if (key === 'muse') studio(a, b, s, t, action, count);
      else if (key === 'cakes') this.cakes.act(a, b, s, t, event, count);
      else if (key === 'supper') this.meal(a, b, t, event);
      else if (key === 'reading') this.read(a, b, s, t, event);
      else if (key === 'portrait') poseForPortrait(a, b, s, t, count);
      else for (const [i, p] of [a, b].entries()) {
          if (key === 'drinks') toast(p, this.cups[i], i, s, t, event, mascot(b.role));
          else if (key === 'tea' && s.tea) {
            const q = s.tea[i];
            const seat = q.seat!;
            const clock = t + i * 0.728;
            q.pressedAt = action < 0 || event > 4.163 ? undefined : action + i * 0.912;
            stand(p, seat.x, seat.z, q.yaw);
            p.root.position.y += seat.y;
            p.shadow.visible = false;
            hobbyPose(p, q, clock);
            const look = (1 - brew(q, clock)) * (0.321 + 0.138 * Math.sin(t * 1.4));
            if (mascot(p.role)) p.pivot.rotation.y = look;
            else p.turn('Head', 0.086 * Math.sin(clock * 2.42), i ? look : -look);
          } else if (key === 'lights') view(p, s, i, t, event);
          else if (key === 'duet') {
            const pt = s.seats[i];
            stand(p, pt.x, pt.z, pi);
            if (mascot(p.role)) {
              p.pivot.position.y = 0.12 * Math.abs(Math.sin(t * 3.6));
              p.pivot.rotation.z = 0.246 * Math.sin(t * 3.6);
            } else dance(p, t + count * 10, s);
          }
        }
    }
    if (this.frame) {
      const k = ease(t - this.fadeStart, 0, this.fadeSpan);
      if (k >= 1) this.frame = undefined;
      else for (const f of this.frame) f(k);
    }
  }
}
