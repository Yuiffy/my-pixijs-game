import * as T from 'three';
import { RoundedBoxGeometry, BufferGeometryUtils } from 'three/addons';
import { basic, blob, paint } from './materials';
import { random } from './world';
import { colors } from './achievements';

export const lootTint = ['#ffad4f', '#76ffac', '#7bc7ff', '#eb91ff'];
// One shaded and one emissive surface per prop. The instances share geometry and materials.
export function kit() {
  const g = new T.Group();
  const faces: T.BufferGeometry[][] = [[], []];
  const add = (shape: T.BufferGeometry, c: string, x: number, y: number, z: number, lit = false) => {
    const geo = shape.index ? shape.toNonIndexed() : shape;
    geo.translate(x, y, z);
    const rgb = new T.Color(c).toArray();
    const n = geo.getAttribute('position').count;
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) a.set(rgb, i * 3);
    geo.setAttribute('color', new T.BufferAttribute(a, 3));
    faces[+lit].push(geo);
  };
  const panel = (
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
    lit = false,
  ) => {
    add(r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d), c, x, y, z, lit);
  };
  const done = (fabric = false) => {
    for (const [i, geo] of Array.from(faces.entries())) {
      if (!geo.length) continue;
      const mat = i
        ? new T.MeshBasicMaterial({ vertexColors: true })
        : new T.MeshStandardMaterial({
            vertexColors: true,
            map: fabric ? weave : null,
            roughness: fabric ? 0.92 : 0.51,
            metalness: fabric ? 0 : 0.23,
          });
      g.add(new T.Mesh(BufferGeometryUtils.mergeGeometries(geo), mat));
    }
    return g;
  };
  return { panel, add, done };
}
const weave = paint(128, 128, (c) => {
  const rand = random(269);
  c.fillStyle = '#deded9';
  c.fillRect(0, 0, 128, 128);
  for (let x = 0; x < 128; x += 2) for (let y = 0; y < 128; y += 2) {
      c.fillStyle = `rgba(255,255,254,${rand()})`;
      c.fillRect(x, y, 1, 2);
      c.fillStyle = `rgba(12,18,24,${rand() * 0.35})`;
      c.fillRect(x + (y % 4 === 0 ? 1 : 0), y, 1, 1);
    }
});
const ink = '#142330';
const strap = '#202c33';
const silver = '#a2b2b2';
const proto: T.Group[] = [];
function rucksack(index: number) {
  const { cloth: patina, trim: signal } = colors[index];
  const { add, panel, done } = kit();
  // Metres in the cookie's standing pose. The pouch sits between shoulders and waist.
  panel(patina, 0, 1.142, -0.199, 0.247, 0.272, 0.134, 0.035);
  panel(ink, 0, 1.033, -0.205, 0.243, 0.074, 0.134, 0.029);
  panel(patina, 0, 1.082, -0.26, 0.216, 0.124, 0.07, 0.025);
  panel(ink, 0, 1.116, -0.292, 0.188, 0.011, 0.012, 0.004);
  panel(signal, -0.084, 1.104, -0.303, 0.013, 0.033, 0.017, 0.003);
  panel(silver, -0.084, 1.117, -0.309, 0.008, 0.007, 0.021, 0.002);
  panel(ink, 0, 1.209, -0.232, 0.24, 0.112, 0.101, 0.025);
  panel(patina, 0, 1.22, -0.233, 0.243, 0.106, 0.108, 0.025);
  panel(signal, 0, 1.217, -0.286, 0.084, 0.041, 0.009, 0.004);
  panel('#ffe29a', 0, 1.217, -0.291, 0.048, 0.009, 0.004, 0, true);
  for (const s of [-1, 1]) {
    panel(patina, s * 0.125, 1.086, -0.195, 0.062, 0.141, 0.103, 0.023);
    panel(ink, s * 0.126, 1.113, -0.195, 0.064, 0.026, 0.107, 0.009);
    panel(strap, s * 0.077, 1.198, -0.288, 0.025, 0.118, 0.008, 0.003);
    panel(silver, s * 0.077, 1.156, -0.294, 0.034, 0.032, 0.012, 0.004);
    panel(ink, s * 0.077, 1.156, -0.301, 0.022, 0.016, 0.006);
    const loop = new T.CatmullRomCurve3([
      new T.Vector3(0, 1.224, -0.185),
      new T.Vector3(0, 1.272, -0.126),
      new T.Vector3(0, 1.294, -0.067),
      new T.Vector3(0, 1.29, -0.024),
      new T.Vector3(0, 1.253, 0.034),
      new T.Vector3(0, 1.183, 0.06),
      new T.Vector3(0.002 * s, 1.1, 0.074),
      new T.Vector3(0.021 * s, 1.051, 0.026),
      new T.Vector3(0.022 * s, 1.032, -0.068),
      new T.Vector3(0.008 * s, 1.04, -0.155),
    ]);
    add(new T.TubeGeometry(loop, 28, 0.008, 6).scale(2, 1, 1), strap, s * 0.092, 0, 0);
    panel(silver, s * 0.092, 1.166, 0.066, 0.036, 0.025, 0.011, 0.004);
    panel(ink, s * 0.092, 1.166, 0.072, 0.024, 0.012, 0.006);
  }
  for (let i = 0; i < 2; i++) panel(strap, 0, 1.049 + 0.029 * i, -0.295, 0.104, 0.012, 0.006);
  const zip = new T.TorusGeometry(0.082, 0.0045, 6, 28).rotateX(Math.PI / 2).scale(1, 1, 0.61);
  add(zip, strap, 0, 1.277, -0.202);
  const lining = new T.CylinderGeometry(0.082, 0.082, 0.003, 28).scale(1, 1, 0.61);
  add(lining, ink, 0, 1.278, -0.202);
  add(new T.TorusGeometry(0.032, 0.007, 6, 16), strap, 0, 1.256, -0.151);
  add(new T.CylinderGeometry(0.027, 0.026, 0.082, 10), silver, -0.124, 1.164, -0.193);
  add(new T.CylinderGeometry(0.018, 0.018, 0.028, 10), signal, -0.124, 1.218, -0.193);
  return done(true);
}
let charm: T.Group;
function starlight() {
  const g = new T.Group();
  const shape = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI * 0.2;
    const r = i % 2 ? 0.051 : 0.099;
    const x = Math.sin(a) * r;
    const y = Math.cos(a) * r - 0.111;
    if (i) shape.lineTo(x, y);
    else shape.moveTo(x, y);
  }
  shape.closePath();
  const mesh = new T.Mesh(
    new T.ExtrudeGeometry(shape, { depth: 0.019, bevelSize: 0.008, bevelThickness: 0.005, bevelSegments: 2 }),
    basic('#ffd467'),
  );
  const key = new T.Mesh(new T.TorusGeometry(0.036, 0.009, 6, 16), basic('#cafffd'));
  g.add(mesh, key);
  g.scale.setScalar(0.52);
  g.position.set(-0.084, 1.1, -0.317);
  return g;
}
export function pack(index = 0) {
  const g = (proto[index] ??= rucksack(index)).clone();
  const star = (charm ??= starlight()).clone();
  g.add(star);
  star.visible = false;
  return { g, star };
}
const cases: T.Group[] = [];
export function chest(kind: number, dual = false, spent = false) {
  const slot = spent ? 5 : dual ? 4 : kind;
  if (cases[slot]) return cases[slot].clone();
  const { panel, done } = kit();
  const stripe = spent ? '#7c8e96' : dual ? '#ffd369' : lootTint[kind];
  panel('#313c44', 0, 0.253, 0, 0.957, 0.46, 0.632, 0.049);
  panel('#4e606a', 0, 0.483, 0, 0.979, 0.175, 0.645, 0.041);
  panel(stripe, 0, 0.421, 0, 0.981, 0.033, 0.648, 0, true);
  for (const s of [-1, 1]) {
    panel(ink, s * 0.363, 0.297, 0, 0.109, 0.558, 0.671);
    panel(silver, s * 0.364, 0.485, 0, 0.092, 0.184, 0.679);
    panel(stripe, s * 0.363, 0.558, 0, 0.075, 0.044, 0.615, 0, true);
    for (const j of [-1, 1]) {
      panel(ink, s * 0.317, 0.36, 0.35 * j, 0.102, 0.135, 0.052);
      panel(stripe, s * 0.317, 0.364, 0.382 * j, 0.069, 0.04, 0.019, 0, true);
      panel('#7e8c8d', s * 0.42, 0.095, 0.261 * j, 0.138, 0.13, 0.134);
    }
    panel(ink, 0, 0.232, s * 0.32, 0.34, 0.145, 0.03);
    panel(silver, 0, 0.235, s * 0.349, 0.204, 0.058, 0.046);
  }
  if (dual && !spent) {
    for (const j of [-1, 1]) {
      panel(stripe, j * 0.112, 0.579, 0, 0.052, 0.012, 0.321, 0, true);
      panel(stripe, j * 0.112, 0.581, 0, 0.16, 0.013, 0.061, 0, true);
    }
  } else if (kind === 1) {
    panel(stripe, 0, 0.574, 0, 0.24, 0.011, 0.07, 0, true);
    panel(stripe, 0, 0.576, 0, 0.073, 0.011, 0.24, 0, true);
  } else {
    for (let i = 0; i < kind + 1; i++) panel(stripe, (i - kind / 2) * 0.083, 0.573, 0, 0.055, 0.011, 0.164, 0, true);
  }
  const g = done();
  blob(g, stripe, 2.7, 2.7, 0.42, true).position.y = 0.035;
  blob(g, '#050b11', 2.2, 1.66, 0.91).position.y = 0.026;
  cases[slot] = g;
  return g.clone();
}
