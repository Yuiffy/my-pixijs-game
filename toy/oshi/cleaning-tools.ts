import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons';
import type { Puppet } from './actors';
import type { Actor } from './game';
import { mascot } from './crew';
import { grip, wrap } from './home-grip';
import { type Part, Sculpture, type V } from './fan-mesh';
import { type Utensil, utensils } from './cleaning-rack';
import { fittedPiece } from './home-sight';
import { floorY, rise } from './loft';
import { basic, sign } from './materials';
import { clamp, point } from './world';

const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.49, metalness: 0.04 });
const cached = new Map<string, T.BufferGeometry>();
const mint = 0x40b3a3;
const juniper = 0x176a61;
const dark = 0x27424a;
const brass = 0xd5924e;
const chalk = 0xfff4db;
const lemon = 0xffc340;
const red = 0xd65443;
const silver = 0xc8d8df;
const cross: V = [0, 0, Math.PI / 2];
const flat: V = [Math.PI / 2, 0, 0];

function tile(p: Part, tint: number, xyz: V, size: V, r = 0.012) {
  p.add(new RoundedBoxGeometry(...size, 1, r), tint, xyz);
}
function prop(key: string, build: (p: Part) => void) {
  if (!cached.has(key)) {
    const pack = new Sculpture();
    build(pack.joint(key, [0, 0, 0]));
    const { geometry } = pack.bake();
    geometry.deleteAttribute('skinWeight');
    geometry.deleteAttribute('skinIndex');
    cached.set(key, geometry);
  }
  const item = new T.Mesh(cached.get(key)!, material);
  item.name = `cleaning-${key}`;
  item.castShadow = true;
  return item;
}
function pad(kind: Utensil) {
  return prop(kind, (p) => {
    if (kind === 'wipe') {
      for (let i = 0; i < 3; i++) tile(p, i === 1 ? chalk : lemon, [0, -0.004 * i, 0.012 * (i - 1)], [0.195, 0.151, 0.014], 0.006);
      for (const x of [-0.075, 0.075]) tile(p, red, [x, 0, 0], [0.012, 0.155, 0.041]);
      tile(p, brass, [0, -0.019, -0.034], [0.145, 0.05, 0.015]);
    } else if (kind === 'sweep') {
      tile(p, brass, [0, 0.129, 0], [0.401, 0.066, 0.085], 0.025);
      for (let i = -10; i <= 10; i++) {
        p.add(new T.BoxGeometry(0.018, 0.097, 0.051), i % 3 ? chalk : 0xf4c783, [0.0196 * i, 0.055, 0], [0, 0, i * 0.015]);
      }
      p.spool(juniper, [0, 0.157, 0], [0.023, 0.043, 0.057]);
      for (const x of [-0.12, 0.12]) p.oval(silver, [x, 0.131, -0.044], [0.009, 0.009, 0.004]);
    } else {
      tile(p, chalk, [0, 0.031, 0], [0.468, 0.04, 0.159], 0.018);
      tile(p, mint, [0, 0.063, 0], [0.451, 0.04, 0.145], 0.016);
      for (let i = -10; i <= 10; i++) {
        p.oval(i % 2 ? silver : chalk, [0.022 * i, 0.021, 0], [0.014, 0.015, 0.091], undefined, 7);
      }
      p.spool(juniper, [0, 0.082, 0], [0.036, 0.036, 0.074], cross);
    }
  });
}
function shaft(kind: Utensil) {
  return prop(`handle-${kind}`, (p) => {
    const hue = kind === 'sweep' ? juniper : mint;
    const h = kind === 'sweep' ? 1.367 : 1.439;
    p.spool(kind === 'sweep' ? chalk : silver, [0, h / 2, 0], [0.015, 0.015, h]);
    for (const y of [0.055, 0.71, h - 0.18]) p.spool(hue, [0, y, 0], [0.021, 0.02, y < 0.2 ? 0.11 : 0.29]);
    p.spool(brass, [0, h - 0.059, 0], [0.021, 0.021, 0.012]);
    p.torus(hue, [0, h + 0.014, 0], 0.024, 0.008);
  });
}
function serviceCart() {
  return prop('rover', (p) => {
    p.spool(dark, [0, 0.068, 0], [0.191, 0.187, 0.111], undefined, 24);
    p.spool([mint, chalk], [0, 0.137, 0], [0.17, 0.197, 0.086], undefined, 24);
    p.torus(juniper, [0, 0.106, 0], 0.19, 0.011, flat);
    p.spool(juniper, [0, 0.198, 0], [0.054, 0.054, 0.051]);
    p.oval(lemon, [0, 0.228, 0], [0.027, 0.005, 0.027]);
    for (const s of [-1, 1]) p.oval(chalk, [s * 0.037, 0.08, 0.191], [0.013, 0.016, 0.008]);
  });
}
export function utilityShelf(scene: T.Scene) {
  const rack = new T.Group();
  rack.name = 'cleaning-rack';
  rack.position.set(40.17, rise, -2.935);
  rack.rotation.y = Math.PI / 2;
  rack.add(
    prop('cabinet', (p) => {
      for (const x of [-0.764, 0.764]) tile(p, juniper, [x, 0.025, 0.121], [0.163, 0.05, 0.218]);
      tile(p, juniper, [0, 1.978, 0.097], [1.577, 0.283, 0.122], 0.031);
      tile(p, juniper, [0, 0.944, -0.005], [1.735, 1.841, 0.079], 0.032);
      for (let i = -1; i <= 1; i++) {
        tile(p, 0x348073, [i * 0.55, 0.901, 0.04], [0.519, 1.69, 0.037]);
        tile(p, brass, [i * 0.55, 1.44, 0.08], [0.079, 0.057, 0.125]);
      }
      for (const i of [-1.5, -0.5, 0.5, 1.5]) tile(p, 0xb2724c, [i * 0.55, 0.943, 0.112], [0.031, 1.83, 0.285]);
      for (const y of [0.061, 1.844]) tile(p, brass, [0, y, 0.121], [1.746, 0.077, 0.331], 0.028);
      tile(p, 0xffeeb3, [0, 1.796, 0.236], [1.599, 0.026, 0.043]);
      for (const y of [0.46, 1.05]) tile(p, brass, [0.55, y, 0.136], [0.525, 0.045, 0.308]);
      for (const x of [0.413, 0.548, 0.68]) {
        p.spool(x < 0.5 ? chalk : mint, [x, 0.631, 0.158], [0.05, 0.052, 0.27]);
        p.spool(chalk, [x, 0.779, 0.158], [0.032, 0.049, 0.044]);
        tile(p, red, [x, 0.829, 0.158], [0.075, 0.056, 0.068]);
        p.spool(chalk, [x, 0.644, 0.158], [0.054, 0.054, 0.099]);
        p.oval(juniper, [x, 0.644, 0.214], [0.031, 0.031, 0.007]);
      }
      for (let i = 0; i < 3; i++) tile(p, [chalk, mint, chalk][i], [0.55, 0.136 + i * 0.068, 0.148], [0.39, 0.069, 0.25], 0.032);
    }),
  );
  const hooks = utensils.map((kind, i) => {
    const hook = new T.Group();
    hook.position.set((i - 1) * 0.55, 0.101, 0.178);
    rack.add(hook);
    const head = pad(kind);
    hook.add(head);
    if (kind === 'wipe') {
      head.position.y = 1.32;
      head.scale.setScalar(1.71);
    } else {
      const rod = shaft(kind);
      rod.position.y = kind === 'sweep' ? 0.169 : 0.094;
      hook.add(rod);
    }
    return hook;
  });
  const plaque = new T.Mesh(
    new T.PlaneGeometry(1.53, 0.243),
    basic('white', sign('清 洁 用 具', '#fff5cf', '#16514a', 640, 101)),
  );
  plaque.position.set(0, 1.978, 0.161);
  rack.add(plaque);
  scene.add(rack);
  fittedPiece(scene, rack);
  return (held: ReadonlySet<Utensil>, enabled: boolean) => {
    rack.visible = enabled;
    hooks.forEach((o, i) => {
      o.visible = !held.has(utensils[i]);
    });
  };
}
type Kit = ReturnType<typeof createKit>;
function createKit(b: Puppet, kind: Utensil) {
  const group = new T.Group();
  group.name = `kit-${kind}`;
  const head = pad(kind);
  const rover = mascot(b.role) ? serviceCart() : undefined;
  const rod = kind === 'wipe' ? rover && shaft('mop') : shaft(kind);
  group.add(head);
  if (rod) group.add(rod);
  if (rover) group.add(rover);
  b.root.add(group);
  return { group, head, rod, rover };
}
const hands = new WeakMap<Puppet, Partial<Record<Utensil, Kit>>>();
export function stow(b: Puppet) {
  const row = hands.get(b);
  if (row) for (const k of utensils) if (row[k]) row[k]!.group.visible = false;
}
const pin = new T.Vector3();
const up = new T.Vector3(0, 1, 0);
const v = new T.Vector3();
const palm = new T.Vector3();
function fingers(b: Puppet, side: 'Left' | 'Right', p: T.Vector3, strength: number) {
  const signum = side === 'Left' ? 1 : -1;
  b.turn(`${side}Arm`, -0.58, 0, -signum * 0.32);
  b.turn(`${side}ForeArm`, -0.75);
  grip(b, side, p.x, p.y, p.z, signum * 0.79, -0.94, -0.24);
  wrap(b, side, strength);
}
export function shelfPose(b: Puppet, tool: Utensil, t: number) {
  const amount = Math.sin(clamp((t - 0.08) / 0.86, 0, 1) * Math.PI);
  if (mascot(b.role)) {
    b.pivot.rotation.x += 0.19 * amount;
    return;
  }
  b.turn('Spine', 0.151 * amount, -0.118 * amount);
  b.turn('Head', 0.067 * amount);
  const hand = tool === 'wipe' ? 1.32 : 1.11;
  fingers(
    b,
    'Right',
    palm.set(-0.26 + 0.25 * amount, b.size * 0.48 * (1 - amount) + hand * amount, 0.199 + 0.431 * amount),
    0.35 + 0.53 * amount,
  );
}
// Props and hand targets are solved in the same body frame. Keep the head
// level as the handle pivots; the stride and stair height still come from the game.
export function cleanPose(b: Puppet, a: Actor, kind: Utensil, time: number, power: number, reach: number) {
  let items = hands.get(b);
  if (!items) {
    items = {};
    hands.set(b, items);
  }
  items[kind] ||= createKit(b, kind);
  const { group, rod, head, rover } = items[kind];
  group.visible = true;
  const sweep = kind === 'sweep';
  const beat = Math.sin(time * (sweep ? 4.71 : 3.58));
  const sway = Math.cos(time * 3.58);
  const f = power;
  const { size } = b;
  const yaw = b.root.rotation.y;
  const floor = -b.root.position.y;
  const nearWall = clamp(reach, 0.29, 0.75);
  const wall = kind === 'wipe';
  if (rover) {
    // Animals have no hand bones. They guide a little wheeled scrubber.
    rover.position.set(-0.074 * beat * f, floor, wall ? 0.51 + (nearWall - 0.724) * f : 0.51);
    head.position.set(rover.position.x, floor + 0.014, rover.position.z + 0.203);
    if (wall) {
      head.position.y += 0.218 + (1.161 + 0.112 * sway) * f;
      head.rotation.z = beat * 0.44;
    }
    if (rod) {
      rod.position.set(rover.position.x, floor + 0.079, rover.position.z + 0.169);
      rod.rotation.x = wall ? 0 : -0.7;
      rod.scale.y = wall ? (head.position.y - rod.position.y) / 1.439 : 0.117;
    }
    b.pivot.rotation.x += f * 0.13;
  } else if (kind === 'wipe') {
    b.turn('Spine', 0.09 + f * (0.16 - 0.103 * sway), 0.21 * beat * f);
    b.turn('Head', -0.053 - 0.13 * f * sway, -0.14 + 0.11 * beat * f);
    const x = -0.27 + (0.194 + 0.147 * beat) * f;
    const y = size * 0.514 * (1 - f) + (1.398 + 0.124 * sway) * f;
    const z = 0.174 + (nearWall - 0.205) * f;
    head.position.set(x, y, z);
    head.rotation.set(-1.24 * (1 - f), 0, -0.22 + 0.38 * beat * f);
    fingers(b, 'Right', palm.set(x, y, z - 0.039), 0.37);
    b.turn('LeftArm', -0.17 - 0.14 * f, 0, -0.46);
    b.turn('LeftForeArm', -0.26 - 0.39 * f);
  } else if (rod) {
    const idleX = -0.296;
    const x = idleX + f * ((sweep ? 0.322 * beat : 0.071 * sway) - idleX);
    const z = 0.241 + f * ((sweep ? 0.666 - 0.041 * beat * beat : 0.617 + 0.159 * beat) - 0.241);
    const foot = floor + 0.014 + 0.181 * (1 - f) + floorY(a.x + Math.sin(yaw) * z + Math.cos(yaw) * x) - floorY(a.x);
    head.position.set(x, foot, z);
    head.rotation.y = (sweep ? -0.356 * beat : 0.048 * sway) * f;
    pin.set(x, foot + (sweep ? 0.158 : 0.094), z);
    v.set(-0.039 + 0.063 * f, size * 0.704, 0.316 + 0.071 * f)
      .sub(pin)
      .normalize();
    rod.position.copy(pin);
    rod.quaternion.setFromUnitVectors(up, v);
    b.turn('Spine', 0.087 + 0.136 * f + (sweep ? 0.019 : 0.069) * beat * f, 0.164 * f * (sweep ? beat : sway), -0.018 * f);
    b.turn('Head', -0.097 + 0.262 * f, 0.144 * beat * f);
    fingers(b, 'Left', palm.copy(pin).addScaledVector(v, (size * 0.714 - pin.y) / v.y), 0.91);
    fingers(b, 'Right', palm.copy(pin).addScaledVector(v, (size * 0.582 - pin.y) / v.y), 0.96);
  }
  return point(
    a.x + Math.cos(yaw) * head.position.x + Math.sin(yaw) * head.position.z,
    a.z - Math.sin(yaw) * head.position.x + Math.cos(yaw) * head.position.z,
  );
}
