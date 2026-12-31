import * as T from 'three';
import { brewer, callers, cableSend, cableReceive, clamp, ground, mix, smooth } from './island';
import { objectShape } from './craft';
import { drinks, held, preferences, refill, transit } from './things';
import type { Hiker, Trip } from './walk';
import { Batch, place, tau } from './paint';
import { birdBody, birdFace, eyes } from './bird';

const { PI, sin } = Math;
const wood = 0x815443;
const brass = 0xffb842;
const cream = 0xfff2c5;
const cord = 0x474054;
const paints = [0xa3653d, 0xea6923, 0x4e9c66];

// A stretch of rope between four old pines. Every basket is independent,
// and there is always the option of walking across with a cup instead.
function ropes(b: Batch) {
  const south = cableSend[0].z;
  const north = cableReceive[0].z;
  const high = ground(-37, south) + 5.31;
  for (const z of [south, north]) {
    for (const s of [-1, 1]) {
      const x = -37 + 6.66 * s;
      const root = z === south ? z + 1.9 : z - 1.9;
      const y = ground(x, root);
      b.tube([x, y - 0.6, root], [x + s * 0.32, y + 13, root], 0.632, 0.168, wood, 10);
      for (let j = 0; j < 4; j++) {
        b.pole(
          x + s * 0.28,
          y + 6.2 + j * 2.1,
          root,
          6.3 - j * 0.57,
          3.49 - j * 0.64,
          0.106,
          [0x236754, 0x2b7f64, 0x419769, 0x68a85d][j],
          8,
        );
      }
      b.tube([x, high - 2, root], [x - s * 1.9, high + 0.31, z], 0.256, 0.107, wood);
      for (let k = 0; k < 3; k++) b.pole(x + s * 0.14, high - 0.54 + k * 0.209, root, 0.175, 0.574, 0.579, k === 1 ? cream : 0xc44630);
    }
    b.tube([-43.1, high, z], [-30.9, high, z], 0.141, 0.124, wood);
  }
  for (const { x } of cableSend) {
    const at = (k: number): [number, number, number] => [x, high - 2.1 * sin((PI * k) / 24), mix(south, north, k / 24)];
    for (let j = 0; j < 24; j++) b.tube(at(j), at(j + 1), 0.039, 0.039, cord, 5, false);
    for (const z of [south, north]) b.oval(x, high, z, 0.212, 0.296, 0.276, brass, 8, 5);
  }
  return high;
}
function basket() {
  const b = new Batch();
  const rigging = new Batch();
  b.pole(0, 0, 0, 0.283, 0.653, 0.78, 0xcb843e, 12);
  b.pole(0, 0.202, 0, 0.091, 0.797, 0.808, 0x9e4d2b, 12);
  b.pole(0, 0.291, 0, 0.012, 0.714, 0.71, 0xfbd57c, 12);
  for (const s of [-1, 1]) {
    for (const v of [-1, 1]) {
      rigging.tube([s * 0.655, 0, v * 0.34], [s * 0.52, 2.8, v * 0.25], 0.039, 0.033, wood, 5);
      rigging.tube([s * 0.52, 2.8, v * 0.25], [0, 4.22, 0], 0.033, 0.029, cord, 5);
    }
    b.box(s * 0.331, 0.135, 0, 0.141, 0.196, 1.411, cream);
  }
  rigging.oval(0, 4.22, 0, 0.21, 0.22, 0.228, 0xdf4537, 9, 6);
  return { b, rigging };
}

// Small enamel tags hung between the ropes. A cup drops onto an empty
// tray, a full tray has a lift arrow, and a wrong order can be taken back.
function tag(kind: 'load' | 'unload' | 'wrong') {
  const b = new Batch();
  b.oval(0, 0, 0, 0.73, 0.73, 0.065, cream, 16, 4);
  b.oval(0, 0, -0.05, 0.65, 0.65, 0.061, kind === 'wrong' ? 0xe9432a : 0x156853, 16, 4);
  if (kind === 'wrong') {
    for (const s of [-1, 1]) b.box(0, 0, -0.123, 0.862, 0.198, 0.043, cream, 0, (s * PI) / 4);
  } else {
    const load = kind === 'load';
    for (const s of [-1, 1]) {
      b.box(s * 0.126, load ? -0.357 : 0.357, -0.145, 0.138, 0.445, 0.072, brass, 0, (load ? -s : s) * 0.88);
    }
  }
  return b;
}
function cupMark() {
  const b = new Batch();
  b.pole(0, -0.075, -0.13, 0.397, 0.139, 0.192, cream, 7);
  b.box(0, 0.347, -0.13, 0.442, 0.067, 0.06, cream);
  b.box(-0.071, 0.448, -0.13, 0.063, 0.188, 0.06, cream, 0, 0.35);
  return b;
}

// The same gingham as on the south shore, in the requested flavour's
// colour. Keep the small plate visible when the guest is seen from behind.
function napkin(color: number) {
  const b = new Batch(true);
  b.box(0, 0, 0, 1.33, 0.025, 1.29, cream);
  for (let x = -2; x <= 2; x++) {
    for (let z = -2; z <= 2; z++) if ((x + z) % 2 === 0) b.box(x * 0.26, 0.018, z * 0.255, 0.26, 0.013, 0.255, color);
  }
  b.pole(0, 0.028, 0, 0.028, 0.457, 0.491, cream, 12);
  b.pole(0, 0.056, 0, 0.013, 0.381, 0.379, color, 12);
  return b;
}
export function party(i: number, material: T.Material, scene: T.Object3D) {
  const mesh = new Batch(true);
  const tint = [0xf76a52, 0xeeac31, 0x4687d3][i];
  birdBody(mesh, tint, true, [0xffefe3, 0xfff7e9, 0xe3f1ff][i]);
  for (const side of [-1, 1]) {
    mesh.oval(0.732 * side, 1.131, 0.142, 0.179, 0.331, 0.262, 0x3b4057, 9, 5, 0, side * 0.34);
    mesh.oval(0.772 * side, 0.974, 0.357, 0.121, 0.193, 0.206, 0x262738, 8, 5);
  }
  const body = mesh.mesh(material, scene);
  const face = new Batch(true);
  birdFace(face, [1, 2, 3][i]);
  const head = place(face.mesh(material, body), 0, 1.411, 0);
  const expressions = [false, true].map((happy) => {
    const t = new Batch(true);
    eyes(t, happy);
    return t.mesh(material, head);
  });
  return { body, expressions };
}
export function highTea(scene: T.Scene, m: T.Material, b: Batch) {
  const high = ropes(b);
  const cups = drinks.map((drink) => objectShape(held(drink)).mesh(m));
  const miniatures = drinks.map((drink) => objectShape(held(drink), true).mesh(m));
  // The coconut sits on its rounded base, slightly above a tall glass's origin.
  const baseHeight = (i: number) => (drinks[i] === 'milk' ? 0.251 : 0.32);
  const glass = (parent: T.Object3D, x: number, y: number, z: number, size: number, grounded = false) => {
    const row = (size < 1.2 ? miniatures : cups).map((o, i) => {
      const c = place(o.clone(), x, y + (grounded ? size * baseHeight(i) : 0), z);
      c.scale.setScalar(size);
      parent.add(c);
      return c;
    });
    return (index: number, scale = 1) => {
      row.forEach((c, k) => {
        c.visible = index === k;
        if (c.visible && grounded && c.scale.x !== scale * size) {
          c.scale.setScalar(scale * size);
          c.position.y = y + c.scale.y * baseHeight(k);
        }
      });
    };
  };
  const { b: tray, rigging } = basket();
  const base = tray.mesh(m);
  const wires = place(rigging.mesh(m), 0, 0.23, 0);
  const insert = tag('load').mesh(m);
  const empty = cupMark().mesh(m);
  const lift = tag('unload').mesh(m);
  const retry = tag('wrong').mesh(m);
  const mistake = new Batch();
  mistake.oval(0, 0, 0, 0.78, 0.765, 0.1, 0xee5037, 16, 6);
  mistake.oval(0, 0, -0.053, 0.72, 0.705, 0.114, cream, 16, 6);
  const misplaced = mistake.mesh(m);
  const mats = paints.map((c) => {
    const cloth = napkin(c).mesh(m);
    // A new room can swap the fabric after scene culling has been set up.
    cloth.geometry.computeBoundingSphere();
    return cloth;
  });
  const rack = brewer.map(({ x, z }, i) => {
    const y = ground(x, z);
    const dye = paints[i];
    // The cup is sitting on a gingham napkin on the grass.
    b.box(x, y + 0.05, z, 1.95, 0.086, 1.54, cream);
    for (let j = -3; j <= 3; j++) {
      for (let k = -2; k <= 2; k++) if ((j + k) % 2 === 0) b.box(x + j * 0.26, y + 0.094, z + k * 0.275, 0.259, 0.012, 0.276, dye);
    }
    const cup = place(cups[i].clone(), x, y + 0.67, z);
    cup.scale.setScalar(1.86);
    scene.add(cup);
    const trolley = base.clone(false);
    trolley.userData.reach = 122;
    scene.add(trolley);
    const lines = wires.clone();
    const load = insert.clone();
    const unload = lift.clone();
    const outline = empty.clone();
    load.add(outline);
    const deposit = glass(load, 0, 0.072, -0.249, 0.723);
    const collect = glass(unload, 0, -0.257, -0.249, 0.723);
    trolley.add(lines, load, unload);
    const cargo = glass(trolley, 0, 0.302, 0, 1.516, true);
    return { cup, trolley, cargo, lines, load, unload, outline, deposit, collect, x, y };
  });
  const guests = callers.map(({ x, z }, i) => {
    const y = ground(x, z + 1.32);
    const color = [0xbd3f32, 0xf8b341, 0x2a7d9b][i];
    b.pole(x, y - 0.58, z + 1.36, 1.631, 0.735, 0.768, 0x784336, 11);
    b.pole(x, y + 0.88, z + 1.36, 0.214, 0.954, 0.973, 0xc4763f, 12);
    b.pole(x, y + 1.084, z + 1.36, 0.034, 0.915, 0.899, 0xffdf9e, 12);
    const mat = place(mats[0].clone(), x, y + 1.133, z + 1.36);
    scene.add(mat);
    b.pole(x, y - 0.56, z + 2.66, 1.24, 0.49, 0.51, wood, 9);
    const onTable = glass(scene, x, y + 1.202, z + 1.36, 1.42, true);
    const { body, expressions } = party(i, m, scene);
    body.rotation.y = PI;
    body.scale.setScalar(1.176);

    // A wordless thought bubble with a full 3D miniature of their order.
    const puff = new Batch(true);
    puff.oval(0, 0, 0, 1.08, 1.044, 0.125, color, 22, 8);
    puff.oval(0, 0, 0, 1.013, 0.977, 0.148, 0xfff8df, 22, 8);
    puff.oval(-0.281, -1.036, 0, 0.159, 0.149, 0.099, cream, 8, 5);
    puff.oval(-0.446, -1.278, 0, 0.096, 0.092, 0.083, cream, 8, 5);
    const bubble = puff.mesh(m, scene);
    bubble.userData.billboard = true;
    const want = glass(bubble, 0, -0.186, -0.212, 1.5);
    // Cross out the actual misplaced cup. Crossing out the request itself
    // reads as "I don't want this" when the real table is behind the player.
    const error = place(misplaced.clone(), -1.994, 0, -0.051);
    const mistaken = glass(error, 0, -0.164, -0.268, 1.158);
    const cross = place(retry.clone(), -0.468, -0.527, -0.439);
    cross.scale.setScalar(0.546);
    error.add(cross);
    bubble.add(error);
    const heart = new Batch();
    for (const s of [-1, 1]) heart.oval(s * 0.147, 0.047, 0, 0.206, 0.329, 0.111, 0xff5561, 10, 6, 0, -s * 0.65);
    const thanks = heart.mesh(m, scene);
    thanks.userData.billboard = true;
    return { x, y, z, body, expressions, onTable, bubble, want, thanks, mat, error, mistaken };
  });
  // An empty-handed north-shore player can show a requested cup to friends.
  const signal = glass(scene, -37, high + 2.3, cableSend[0].z, 3.72);
  let prior = -1;
  let wishes: number[] = [];
  return (t: Trip, me: Hiker, camera: T.Vector3, less = false) => {
    if (t.seed !== prior) {
      prior = t.seed;
      wishes = preferences(t.seed);
      guests.forEach(({ mat }, i) => {
        mat.geometry = mats[wishes[i]].geometry;
      });
    }
    const now = t.elapsed;
    // Echo a call from the far shore on the empty trays as well as above
    // the crossbar. Stop asking as soon as a partner dispatches that cup.
    const flag = now - t.flagAt < 6 && !t.rails.includes(t.flag) ? t.flag : -1;
    signal(flag);
    const carrying = me.hand ? drinks.indexOf(me.hand.item) : -1;
    const preview = carrying >= 0 ? carrying : flag;
    const thirdPerson = (camera.x - me.body.x) ** 2 + (camera.z + me.body.z) ** 2 > 0.01;
    rack.forEach(({ cup, trolley, x, y, cargo, lines, load, unload, outline, deposit, collect }, i) => {
      cup.visible = now - t.rack[i] >= refill;
      const liftY = flag === i ? 0.62 + (less ? 0 : 0.22 * sin(now * 6)) : 0;
      cup.position.y = y + 0.123 + baseHeight(i) * 1.86 + liftY;
      cup.rotation.y = less ? 0 : 0.25 * sin(now * 2 + i);
      const n = t.rails[i];
      const age = now - t.depart[i];
      const f = n < 0 ? 0 : smooth(0, transit, age);
      const z = mix(cableSend[i].z, cableReceive[i].z, f);
      // Winch the tray clear of the bird before it descends into the ravine.
      const rise = n < 0 ? 0 : 1.55 * smooth(0, 0.43, Math.min(age, transit - age));
      lines.scale.y = (4.22 - rise) / 4.22;
      place(trolley, x, high - 4.45 - 2.1 * sin(PI * f) + rise, z);
      trolley.rotation.x = less ? 0 : 0.041 * sin(now * 4 + i) * sin(f * PI);
      cargo(n);
      const dist = camera.distanceTo(trolley.position);
      // Facing a table puts the third-person camera directly in the
      // previous basket. Cull its ropes and the cup inside it together.
      const behind = thirdPerson && (camera.x - x) ** 2 + (camera.z + z) ** 2 < 3.61;
      trolley.visible = !behind && dist < 122;
      if (!trolley.visible) return;
      const close = thirdPerson ? clamp((dist - 2.87) / 2.9) : clamp((dist - 0.7) / 4);
      const size = close * clamp((35 - dist) / 6);
      load.visible = n < 0 && size > 0 && (carrying >= 0 || !me.hand);
      unload.visible = n >= 0 && age >= transit + 0.15 && size > 0 && !me.hand;
      if (!load.visible && !unload.visible) return;
      const angle = Math.atan2(camera.x - x, camera.z + z);
      const bob = less ? 0 : 0.079 * sin(now * 3.6);
      if (load.visible) {
        load.rotation.y = angle;
        const height = thirdPerson ? 2.226 : Math.min(2.226, 0.83 + 0.13 * dist);
        place(load, 0, height + (preview >= 0 ? bob : 0), 0);
        load.scale.setScalar(size * (preview >= 0 ? 1.12 : 0.94));
        outline.visible = preview < 0;
        deposit(preview);
      }
      if (unload.visible) {
        unload.rotation.y = angle;
        place(unload, 0, 3.47 + bob, 0);
        unload.scale.setScalar(size * 0.78);
        collect(n);
      }
    });
    guests.forEach(({ x, y, z, body, expressions, onTable, bubble, want, thanks, error, mistaken }, i) => {
      const served = t.tables[i] === wishes[i];
      const wrong = !served && t.tables[i] >= 0;
      const phase = less ? 0 : now * 2.69 + (i * tau) / 3;
      place(body, x, y + 0.376 + (served ? 0.278 * Math.max(0, sin(phase * 1.48)) : 0.028 * sin(phase)), z + 2.635);
      body.rotation.y = PI + (wrong ? 0.418 * sin(phase * 3) : 0.089 * sin(phase));
      body.rotation.z = served ? 0.128 * sin(phase) : 0;
      expressions[0].visible = !served;
      expressions[1].visible = served;
      // At eye level an order floating high above a bird is out of frame.
      // Draw its miniature just in front of the guest as we lean in.
      const dx = camera.x - x;
      const dz = camera.z + z + 2.131;
      const distance = Math.hypot(dx, dz);
      const depth = thirdPerson ? 1 : 0.68 + 0.32 * smooth(2, 6, distance);
      const close = thirdPerson ? clamp((distance - 2.15) / 2.17) : clamp(distance * depth * 0.113);
      const size = close * clamp((42 - distance) / 6);
      const rise = thirdPerson ? 2.798 : Math.min(2.798, distance * depth * 0.247);
      // Offset in the camera's horizontal plane, also when circling a table.
      const offset = ((wrong ? 0.851 : 0.39) * size) / Math.max(1, distance);
      const front = mix(-camera.z, z + 2.131, depth);
      const center = mix(camera.x, x, depth);
      onTable(t.tables[i], thirdPerson ? 1 : clamp((distance - 0.7) * 0.34, 0.39, 1));
      place(bubble, center + dz * offset, y + 1.661 + rise + size * 0.093 * sin(phase), front + dx * offset);
      bubble.visible = !served && size > 0.02;
      bubble.scale.setScalar(size);
      error.visible = wrong;
      if (wrong) mistaken(t.tables[i]);
      bubble.rotation.z = wrong ? 0.075 * sin(phase * 3) : 0;
      want(wishes[i]);
      thanks.visible = served;
      place(thanks, center, y + 1.661 + rise * 0.76 + size * 0.112 * sin(phase), front);
      thanks.scale.setScalar(size * (1.16 + 0.12 * sin(phase * 2)));
    });
  };
}
