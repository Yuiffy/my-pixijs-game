import * as T from 'three';
import type { Puppet } from './actors';
import type { Spot } from './loft';
import type { RecHall } from './rec-hall';
import { grip, localBone } from './home-grip';
import { box, std } from './materials';

const { smoothstep, lerp, clamp } = T.MathUtils;
const wood = std('#eabd81');
const black = std('#202634');
const red = std('#c52630');
const chalk = std('#49c0d6');
const shaft = new T.CylinderGeometry(0.008, 0.017, 1.52, 12);
const rubber = new T.CylinderGeometry(0.094, 0.094, 0.015, 24);
const props = new WeakMap<Puppet, T.Group>();
const bone = new T.Vector3();
function implement(b: Puppet, kind: string) {
  let g = props.get(b);
  if (!g) {
    g = new T.Group();
    props.set(b, g);
    b.root.add(g);
  }
  if (g.name !== kind) {
    g.name = kind;
    g.clear();
    if (kind === 'pool') {
      const cue = new T.Mesh(shaft, wood);
      cue.rotation.x = Math.PI / 2;
      g.add(cue);
      box(g, black, 0, 0, -0.54, 0.031, 0.031, 0.43);
      box(g, chalk, 0, 0, 0.755, 0.018, 0.018, 0.025);
      box(g, red, 0, 0, -0.3, 0.031, 0.031, 0.024);
    } else {
      box(g, wood, 0, 0, 0, 0.043, 0.2, 0.03);
      for (const sign of [-1, 1]) {
        const disc = new T.Mesh(rubber, sign > 0 ? red : black);
        disc.position.set(0, 0.142, sign * 0.0075);
        disc.rotation.x = Math.PI / 2;
        disc.scale.x = 0.93;
        g.add(disc);
      }
    }
  }
  g.visible = true;
  g.scale.z = 1;
  return g;
}
export function hideSports(b: Puppet) {
  const g = props.get(b);
  if (g) g.visible = false;
}

// Keep the lower foot planted when the knees flex. The GLB models have
// different shin lengths, so sample the rig rather than guessing from height.
function legs(b: Puppet, depth: number, lead: number, split: number, step: number) {
  let sole = Infinity;
  for (const side of [-1, 1]) {
    const name = side > 0 ? 'Left' : 'Right';
    const advance = lead * side;
    const knee = depth + Math.max(0, advance * 0.48) + Math.max(0, step * side) * 0.67;
    const thigh = -knee * 0.52 - advance;
    b.turn(`${name}UpLeg`, thigh, side * 0.09, split * side);
    b.turn(`${name}Leg`, knee);
    b.turn(`${name}Foot`, -thigh - knee, 0, -split * side);
    if (localBone(b, `${name}Foot`, bone)) sole = Math.min(sole, bone.y);
  }
  if (Number.isFinite(sole)) b.pivot.position.y += clamp(0.059 * b.size - sole, -0.28, 0.11);
}
function poolPose(b: Puppet, spot: Spot, game: RecHall) {
  const active = spot.id === game.anchor;
  const rail = game.railPoint;
  const lean = active ? smoothstep(game.crouch, 0, 1) : 0;
  const walk = active ? game.stride : 0;
  const cycle = game.walk * 6.8;
  const step = Math.sin(cycle) * walk;
  const angle = Math.PI / 2 - game.aim;
  const tangent =
    (Math.abs(rail.z) >= 1.239 ? (Math.sign(-rail.z) * Math.PI) / 2 : rail.x > 0 ? 0 : Math.PI) +
    (game.travel < 0 ? Math.PI : 0);
  const facing = active
    ? angle + Math.atan2(Math.sin(tangent - angle), Math.cos(tangent - angle)) * walk
    : Math.PI - spot.yaw;
  b.root.rotation.y = facing;
  b.root.position.set(active ? 62 + rail.x : spot.x, 0, active ? -3.75 + rail.z : spot.z);
  b.pivot.position.set(0.1 * lean, 0, 0);
  b.pivot.rotation.set(0, 0, 0);
  b.turn('Spine', 0.11 + lean * 0.93, -lean * 0.24, -lean * 0.08);
  b.turn('Spine1', lean * 0.24, 0.09 * lean);
  b.turn('Neck', -0.31 * lean);
  b.turn('Head', -0.53 * lean, 0.16 * lean);
  legs(b, 0.16 + 0.28 * lean, 0.26 * lean + 0.37 * step, 0.079 + 0.15 * lean, step);
  const cue = implement(b, 'pool');
  const follow = game.swing / 0.32;
  const draw = follow ? 0.15 * follow : -0.099 + 0.077 * Math.sin(game.elapsed * 7.1);
  const distance = game.rolling ? game.reach : Math.hypot(game.balls[0].x - rail.x, game.balls[0].z - rail.z);
  const end = clamp(distance, 0.57, 1.42);
  // A long reach needs an extension: keep the grip at the hip and the tip at the ball.
  const extra = lean * Math.max(0, distance - end);
  cue.scale.z = 1 + extra / 1.52;
  const z = lerp(0.04, end - 0.82 + draw, lean);
  cue.position.set(-0.29 * (1 - lean), lerp(1.13, 0.922, lean), z + extra * 0.5);
  cue.rotation.set(lerp(-1.38, 0.081 / cue.scale.z, lean), 0, 0.07 * (1 - lean));
  // The bridge hand stays still while the grip hand moves down the shot line.
  const bridge = clamp(end - 0.23, 0.39, 0.78);
  grip(b, 'Left', 0.27 * (1 - lean), lerp(0.81, 0.903, lean), lerp(0.13 - 0.16 * step, bridge, lean), 0.9, -0.38, -0.06);
  const gripZ = clamp(z - 0.48, -0.13, 0.47);
  grip(b, 'Right', cue.position.x, lerp(1, 0.926 + (z - gripZ) * 0.081, lean), lerp(0.04, gripZ, lean), -0.55, 0.28, -1);
}
function pingPose(b: Puppet, spot: Spot, game: RecHall, t: number) {
  const dir = /[24]$/.test(spot.id) ? -1 : 1;
  const near = dir === game.dir;
  // Contact is at phases 0/2 and 1. Wind up, strike, transfer weight
  // onto the outside leg, then spring back into the split step.
  const phase = game.rally ? game.phase : 0;
  const d = near ? (phase > 1 ? phase - 2 : phase) : phase - 1;
  const index = 2 * game.score + (near ? (phase > 1 ? 2 : 0) : 1);
  const lane = game.lane(index);
  const fore = lane * dir > 0;
  const hand = fore ? -1 : 1;
  const team = near ? game.partners : game.rivals;
  const paired = team.length > 1;
  const turn = Math.floor(index / 2) % 2;
  const hitter = !paired || team[turn] === spot.id;
  const live = game.rally && hitter ? 1 : 0;
  const side = team[0] === spot.id ? -1 : 1;
  // Fade back to a recovery position before the other partner moves in.
  // Both arcs meet the neutral stance at the turn boundary.
  const ready = paired ? smoothstep(Math.abs(d), 0.31, 0.99) : 0;
  const retreat = paired ? (hitter ? ready * 0.42 : 0.84 - ready * 0.42) : 0;
  const wing = paired ? side * (hitter ? 0.72 * ready : 1.06 - 0.34 * ready) : 0;
  const pre = live * smoothstep(d, -0.83, -0.25) * (1 - smoothstep(d, -0.2, 0));
  const meet = live * smoothstep(d, -0.26, 0) * (1 - smoothstep(d, 0, 0.22));
  const follow = live * smoothstep(d, 0, 0.25) * (1 - smoothstep(d, 0.25, 0.64));
  const reach = live * smoothstep(d, -0.82, -0.29) * (1 - smoothstep(d, 0.16, 0.79));
  const split = Math.sin(7.5 * t);
  const shift = reach * (lane + dir * hand * (fore ? 0.34 : 0.21));
  const cross = hand * (pre * 0.71 - follow * 0.77);
  b.root.rotation.y = Math.PI - spot.yaw;
  b.root.position.set(spot.x + dir * (0.065 * meet - 0.08 * pre - retreat), 0, 3.8 + shift + wing);
  b.pivot.position.set(hand * (pre * 0.047 - 0.044 * follow), 0, -0.04);
  b.pivot.rotation.set(0, 0, 0);
  b.turn('Spine', 0.31 + 0.13 * pre - 0.18 * follow, cross, 0.085 * hand * reach);
  b.turn('Spine1', 0.04, cross * 0.24);
  b.turn('Head', -0.28, -cross * 0.74 + 0.32 * dir * wing);
  const shuffle = live * Math.sin(11 * d) * Math.sin(Math.PI * reach);
  legs(
    b,
    0.63 + 0.26 * pre - 0.28 * follow + 0.048 * split,
    0.09 + 0.09 * (fore ? 1 : -1) * pre,
    0.235 + 0.1 * reach + 0.032 * shuffle,
    shuffle * 0.36,
  );
  const paddle = implement(b, 'ping');
  paddle.position.set(
    -0.18 + pre * (fore ? -0.41 : 0.46) + meet * (fore ? -0.16 : 0.39) + follow * (fore ? 0.37 : -0.28),
    1 + 0.025 * split - 0.26 * pre + 0.29 * follow,
    0.34 - 0.34 * pre + 0.15 * meet + 0.064 * follow,
  );
  paddle.rotation.set(
    0.21 + 0.24 * meet + 0.51 * follow,
    -0.41 * hand * pre + 0.27 * hand * follow,
    hand * (0.73 * pre - 0.52 * follow),
  );
  const h = paddle.position;
  grip(b, 'Right', h.x, h.y, h.z, -1, -1, -0.47);
  grip(b, 'Left', 0.28 + 0.14 * pre, 1.03 + 0.12 * pre - 0.21 * follow, 0.29 + 0.12 * pre, 1, -1, -0.5);
}

export function sportsPose(b: Puppet, spot: Spot, games: RecHall | undefined, elapsed: number) {
  const game = games?.table(spot.act);
  if (!game) return;
  if (spot.act === 'pool') poolPose(b, spot, game);
  else pingPose(b, spot, game, elapsed);
  b.shadow.position.set(b.root.position.x, 0.028, b.root.position.z);
}
