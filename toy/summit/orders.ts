import * as T from 'three';
import { brewer, callers, cableSend, cableReceive, ground, mix, smooth } from './island';
import { objectShape } from './craft';
import { drinks, held, preferences, refill, transit } from './things';
import type { Trip } from './walk';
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
  b.pole(0, 0, 0, 0.283, 0.653, 0.78, 0xcb843e, 12);
  b.pole(0, 0.202, 0, 0.091, 0.797, 0.808, 0x9e4d2b, 12);
  b.pole(0, 0.291, 0, 0.012, 0.714, 0.71, 0xfbd57c, 12);
  for (const s of [-1, 1]) {
    for (const v of [-1, 1]) {
      b.tube([s * 0.655, 0.23, v * 0.34], [s * 0.52, 3.03, v * 0.25], 0.039, 0.033, wood, 5);
      b.tube([s * 0.52, 3.03, v * 0.25], [0, 4.45, 0], 0.033, 0.029, cord, 5);
    }
    b.box(s * 0.331, 0.135, 0, 0.141, 0.196, 1.411, cream);
  }
  b.oval(0, 4.45, 0, 0.21, 0.22, 0.228, 0xdf4537, 9, 6);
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
  const glass = (parent: T.Object3D, x: number, y: number, z: number, size: number) => {
    const row = cups.map((o) => {
      const c = place(o.clone(), x, y, z);
      c.scale.setScalar(size);
      parent.add(c);
      return c;
    });
    return (index: number) => row.forEach((c, k) => {
        c.visible = index === k;
      });
  };
  const base = basket().mesh(m);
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
    const trolley = base.clone();
    trolley.userData.reach = 122;
    scene.add(trolley);
    const cargo = glass(trolley, 0, 0.815, 0, 1.516);
    return { cup, trolley, cargo, x, y };
  });
  const guests = callers.map(({ x, z }, i) => {
    const y = ground(x, z + 1.32);
    const color = [0xbd3f32, 0xf8b341, 0x2a7d9b][i];
    b.pole(x, y - 0.58, z + 1.36, 1.631, 0.735, 0.768, 0x784336, 11);
    b.pole(x, y + 0.88, z + 1.36, 0.214, 0.954, 0.973, 0xc4763f, 12);
    b.pole(x, y + 1.084, z + 1.36, 0.034, 0.915, 0.899, 0xffdf9e, 12);
    b.pole(x, y + 1.117, z + 1.187, 0.029, 0.537, 0.534, cream, 16);
    b.pole(x, y + 1.146, z + 1.187, 0.014, 0.469, 0.462, color, 16);
    b.pole(x, y - 0.56, z + 2.66, 1.24, 0.49, 0.51, wood, 9);
    const onTable = glass(scene, x, y + 1.607, z + 1.187, 1.42);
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
    const heart = new Batch();
    for (const s of [-1, 1]) heart.oval(s * 0.147, 0.047, 0, 0.206, 0.329, 0.111, 0xff5561, 10, 6, 0, -s * 0.65);
    const thanks = heart.mesh(m, scene);
    return { x, y, z, body, expressions, onTable, bubble, want, thanks };
  });
  // An empty-handed north-shore player can show a requested cup to friends.
  const signal = glass(scene, -37, high + 2.3, cableSend[0].z, 3.72);
  let prior = -1;
  let wishes: number[] = [];
  return (t: Trip) => {
    if (t.seed !== prior) {
      prior = t.seed;
      wishes = preferences(t.seed);
    }
    const now = t.elapsed;
    const flag = now - t.flagAt < 6 ? t.flag : -1;
    signal(flag);
    rack.forEach(({ cup, trolley, x, y, cargo }, i) => {
      cup.visible = now - t.rack[i] >= refill;
      cup.position.y = y + 0.711 + (flag === i ? 0.62 + 0.22 * sin(now * 6) : 0.027 * sin(now * 2 + i));
      cup.rotation.y = 0.25 * sin(now * 2 + i);
      const n = t.rails[i];
      const f = n < 0 ? 0 : smooth(0, transit, now - t.depart[i]);
      const z = mix(cableSend[i].z, cableReceive[i].z, f);
      place(trolley, x, high - 4.45 - 2.1 * sin(PI * f), z);
      trolley.rotation.x = 0.041 * sin(now * 4 + i) * sin(f * PI);
      cargo(n);
    });
    guests.forEach(({ x, y, z, body, expressions, onTable, bubble, want, thanks }, i) => {
      const served = t.tables[i] === wishes[i];
      const wrong = !served && t.tables[i] >= 0;
      const phase = now * 2.69 + (i * tau) / 3;
      place(body, x, y + 0.376 + (served ? 0.278 * Math.max(0, sin(phase * 1.48)) : 0.028 * sin(phase)), z + 2.635);
      body.rotation.y = PI + (wrong ? 0.418 * sin(phase * 3) : 0.089 * sin(phase));
      body.rotation.z = served ? 0.128 * sin(phase) : 0;
      expressions[0].visible = !served;
      expressions[1].visible = served;
      onTable(t.tables[i]);
      place(bubble, x + 0.39, y + 4.459 + 0.093 * sin(phase), z + 2.131);
      bubble.visible = !served;
      bubble.rotation.z = wrong ? 0.075 * sin(phase * 3) : 0;
      want(wishes[i]);
      thanks.visible = served;
      place(thanks, x, y + 3.64 + 0.112 * sin(phase), z + 2.08);
    });
  };
}
