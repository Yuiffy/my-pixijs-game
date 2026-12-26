import * as T from 'three';
import { at, oval, round, bundle, porcelain, cherry, bark, coal, tile, yolk } from './joinery';
import { basic, box, std } from './materials';
import { type Use, actionAge } from './home-hobbies';

const aqua = basic('#c0f4ff');
const green = std('#148765');
const teal = std('#1d4750');
const sand = std('#f8cd8e');
const fin = std('#ffa447');
const glass = new T.MeshBasicMaterial({ transparent: true, opacity: 0.116, color: '#48dce0', depthWrite: false });
const white = basic('#ffefd2');
const scales = [cherry, orange(), white, basic('#ff7552'), basic('#f4cb66'), white];
function orange() {
  return basic('#ff9c35');
}
export function aquarium(parent: T.Group) {
  const fixed = at(parent, 0, 0, 0);
  tile(fixed, bark, 0, 0.35, 0, 1.713, 0.68, 0.641);
  for (const side of [-1, 1]) {
    tile(fixed, teal, 0.418 * side, 0.372, 0.326, 0.811, 0.541, 0.035, 0.013);
    round(fixed, sand, 0.064 * side, 0.419, 0.356, 0.027, 0.034).rotation.x = Math.PI / 2;
    box(fixed, glass, 0.85 * side, 1.108, 0, 0.014, 0.721, 0.594);
    for (const z of [-0.296, 0.296]) box(fixed, coal, 0.85 * side, 1.096, z, 0.021, 0.79, 0.019);
  }
  box(fixed, teal, 0, 1.105, -0.304, 1.711, 0.786, 0.022);
  box(fixed, sand, 0, 0.729, 0, 1.707, 0.034, 0.613);
  box(fixed, glass, 0, 1.115, 0.291, 1.697, 0.718, 0.017);
  box(fixed, glass, 0, 1.433, 0, 1.697, 0.019, 0.57);
  for (const y of [0.688, 1.48]) tile(fixed, coal, 0, y, 0, 1.772, 0.069, 0.677, 0.013);
  box(fixed, aqua, 0, 1.444, 0.285, 1.666, 0.017, 0.042);
  for (let i = 0; i < 30; i++) {
    const x = 0.707 * Math.cos(2.154 * i);
    const stem = oval(
      fixed,
      i % 3 === 1 ? teal : green,
      x,
      0.788,
      -0.176 + 0.057 * Math.cos(i * 1.781),
      0.018,
      0.211 + 0.167 * Math.sin(1.413 * i),
      0.033,
    );
    stem.rotation.z = (i % 2 ? 0.237 : -0.275) + Math.sin(i * 0.631) * 0.165;
    oval(
      fixed,
      [bark, coal, porcelain][i % 3],
      Math.sin(2.123 * i) * 0.713,
      0.744,
      0.119 * Math.cos(i),
      0.048 + 0.063 * Math.abs(Math.sin(i)),
      0.032 + 0.033 * Math.sin(2 * i),
      0.058,
    );
  }
  bundle(fixed);
  const life = at(parent, 0, 0, 0);
  life.name = 'underwater';
  for (let i = 0; i < 9; i++) {
    const fish = at(life, 0, 0, 0);
    const body = scales[i % scales.length];
    oval(fish, body, 0, 0, 0, 0.102, 0.048, 0.036);
    oval(fish, i % 2 ? fin : white, 0.023, 0.013, 0.003, 0.036, 0.041, 0.034);
    oval(fish, fin, -0.046, 0.042, 0, 0.032, 0.031, 0.006).rotation.z = 0.37;
    for (const d of [-1, 1]) oval(fish, coal, 0.063, 0.014, d * 0.028, 0.007);
    const tail = at(fish, -0.077, 0, 0);
    tail.name = 'tail';
    for (const d of [-1, 1]) oval(tail, body, -0.038, 0.016 * d, 0, 0.048, 0.018, 0.009).rotation.z = -d * 0.612;
    fish.scale.setScalar(0.61 + 0.324 * (0.5 + 0.5 * Math.sin(i * 11.48)));
  }
  for (let i = 0; i < 21; i++) oval(life, aqua, 0, 0, 0, 0.006 + 0.005 * (i % 3));
  for (let i = 0; i < 13; i++) oval(life, yolk, 0, 0, 0, 0.011);
  swim(life, 1.32);
}
export function swim(life: T.Object3D, time: number, active?: Use) {
  const elapsed = active ? actionAge(active.spot, active.elapsed, 7) : 9;
  const burst = T.MathUtils.smoothstep(elapsed, 0.52, 1.89) - T.MathUtils.smoothstep(elapsed, 3.05, 5.14);
  const f = life.children;
  for (let i = 0; i < 9; i++) {
    const fish = f[i];
      const t = time * (0.54 + 0.129 * Math.cos(i * 1.9)) + i * 3.714;
    const dir = Math.cos(t);
    const x = 0.689 * Math.sin(t);
    const k = burst * (i === 3 ? 0.31 : 0.828);
    fish.position.set(
      x * (1 - k) + 0.22 * Math.sin(45.2 * i) * k,
      1.118 + 0.201 * Math.sin(t * 1.82) * (1 - k) + (0.223 - 0.091 * (i % 3)) * k,
      0.054 + 0.111 * Math.cos(t + 0.92 * i),
    );
    const turn = Math.atan2(0.18 * Math.sin(t), dir);
    fish.rotation.set(0, turn, 0.249 * Math.cos(t * 1.82) + 0.037 * Math.sin(7 * t));
    fish.children[5].rotation.y = 0.56 * Math.sin(time * 7.67 + i) + 0.227 * burst;
  }
  for (let i = 9; i < 30; i++) {
    const a = (time * 0.376 + i * 0.46) % 1;
    f[i].position.set(
      (i % 2 ? -0.707 : 0.644) + 0.037 * Math.sin(2 * time + i * 6.49),
      0.765 + 0.669 * a,
      0.112 * Math.cos(i * 4.22),
    );
  }
  for (let i = 30; i < f.length; i++) {
    const age = elapsed - 0.567 - (i - 30) * 0.046;
    f[i].visible = age > 0 && age < 2.549;
    if (f[i].visible) f[i].position.set(
        0.186 * Math.sin(i * 2.31),
        1.533 - 0.168 * Math.sqrt(age) - 0.106 * age,
        0.068 + 0.11 * Math.cos(i * 2.39),
      );
  }
}
