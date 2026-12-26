import * as T from 'three';
import { basic, box } from './materials';
import type { Atmosphere } from './home-atmosphere';
import { random } from './world';
import { bankX, bankRadius } from './home-panorama';
import { bundle } from './joinery';

type V = T.Vector3;
const tau = Math.PI * 2;
const vector = (x: number, y: number, z: number) => new T.Vector3(x, y, z);

// A small foreground bank gives the far skyline real camera parallax. Each
// branch and its streamers are one indexed mesh. The top vertices are fixed,
// and only the free ends bow in the wind.
function willows(g: T.Group) {
  const rnd = random(18184);
  const secs = { value: 0 };
  const strength = { value: 1 };
  const color = { value: new T.Color() };
  const mat = new T.ShaderMaterial({
    uniforms: { seconds: secs, gust: strength, tint: color },
    side: T.DoubleSide,
    vertexShader: `
      uniform float seconds,gust;
      attribute vec3 leaf;
      attribute float flex;
      varying vec3 vColor;
      void main(){
        vec3 p=position;
        float t=seconds*1.83;
        float wave=.62*sin(p.x*.67+t-p.y*.51)+.381*sin(t*1.37+p.z+p.y*.66);
        p.x+=flex*gust*(.116+wave*.171);
        p.z+=flex*.116*gust*sin(t*.86+p.x);
        vColor=leaf;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `
      uniform vec3 tint;
      varying vec3 vColor;
      void main(){
        gl_FragColor=vec4(vColor*tint,1.);
        #include <colorspace_fragment>
      }`,
  });
  const trunk = new T.Color('#463928');
  const twig = new T.Color('#4b582f');
  const hues = ['#577b34', '#739448', '#394e2b', '#91ac58', '#476b32'].map((c) => new T.Color(c));
  for (const [x, z, top, radius] of [
    [-12, -14, 2.8, 2.5],
    [-5.2, -12.5, 2.16, 2.03],
    [6.71, -12.8, 3.42, 2.417],
    [15.73, -13.21, 1.98, 2.15],
    [24.812, -13.08, 3.67, 2.821],
    [39.29, -12.87, 3.68, 2.744],
    [46.93, -13.06, 2.718, 2.1],
    [58.127, -13.27, 3.193, 2.343],
    [69.71, -12.82, 2.817, 2.713],
  ]) {
    const xyz: number[] = [];
    const css: number[] = [];
    const bend: number[] = [];
    const index: number[] = [];
    const add = (p: V, c: T.Color, w: number, bright = 1) => {
      xyz.push(p.x, p.y, p.z);
      css.push(c.r * bright, c.g * bright, c.b * bright);
      bend.push(w);
    };
    const strip = (a: V, b: V, r: number, s: number, c: T.Color, wa = 0, wb = 0, lit = 1) => {
      const j = bend.length;
      const u = b.clone().sub(a);
      const norm = vector(u.y, -u.x, 0.005).normalize();
      add(a.clone().addScaledVector(norm, -r), c, wa, lit);
      add(a.clone().addScaledVector(norm, r), c, wa, lit * 0.763);
      add(b.clone().addScaledVector(norm, s), c, wb, lit * 0.676);
      add(b.clone().addScaledVector(norm, -s), c, wb, lit * 0.82);
      index.push(j, j + 1, j + 2, j, j + 2, j + 3);
    };
    const root = vector(x, -3.58, z);
    const fork = vector(x + 0.169, top - 2.716, z + 0.184);
    strip(root, fork, 0.232, 0.118, trunk);
    for (let i = 0; i < 12; i++) {
      const a = tau * i * 0.382;
      const d = radius * (0.44 + 0.556 * rnd());
      const crest = top + (rnd() - 0.7) * 1.032 - d * 0.176;
      const joint = vector(x + d * 0.351 * Math.sin(a), crest - 1.205, z + d * 0.304 * Math.cos(a));
      const tip = vector(x + d * 0.769 * Math.sin(a), crest - 0.093, z + d * 0.824 * Math.cos(a));
      strip(fork, joint, 0.096, 0.044, trunk);
      strip(joint, tip, 0.046, 0.021, trunk);
      for (let k = 0; k < 7; k++) {
        const b = a + (rnd() - 0.5) * 1.16;
        const drop = 0.746 + 1.739 * rnd();
        const dist = d * (0.738 + 0.418 * rnd());
        const start = vector(x + dist * Math.sin(b), crest - 0.317 * rnd(), z + dist * Math.cos(b));
        strip(tip, start, 0.017, 0.007, twig);
        const out = vector(0.34 * Math.sin(b), 0.197, 0.42 * Math.cos(b));
        let p = start;
        const n = 7 + Math.floor(5 * drop);
        const bright = 0.618 + 0.57 * rnd();
        const m = hues[(k + 2 * i) % 5];
        for (let j = 1; j <= n; j++) {
          const t = j / n;
          const q = start.clone().addScaledVector(out, 1 - Math.exp(-5 * t));
          q.y -= drop * t;
          const wa = (j - 1) / n;
          strip(p, q, 0.008, 0.006, twig, wa * wa, t * t);
          const side = j % 2 ? 1 : -1;
          const v = vector(side * (0.107 + rnd() * 0.129), -0.124 - 0.08 * rnd(), Math.sin(j) * 0.163);
          const end = q.clone().add(v);
          const mid = q.clone().addScaledVector(v, 0.406);
          mid.y += 0.048;
          strip(q, mid, 0.003, 0.041, m, t * t, t * t, bright);
          strip(mid, end, 0.041, 0, m, t * t, t * t, bright);
          p = q;
        }
      }
    }
    const geo = new T.BufferGeometry();
    geo.setIndex(index);
    geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
    geo.setAttribute('leaf', new T.Float32BufferAttribute(css, 3));
    geo.setAttribute('flex', new T.Float32BufferAttribute(bend, 1));
    geo.computeBoundingSphere();
    geo.boundingSphere!.radius += 0.61;
    g.add(new T.Mesh(geo, mat));
  }
  const light = new T.Color('#fffde9');
  const warm = new T.Color('#efb17c');
  const dark = new T.Color('#40597a');
  return (a: Atmosphere, t: number) => {
    secs.value = t;
    strength.value = 0.81 + 0.39 * Math.sin(t * 0.193) + a.rain * 0.647;
    color.value.copy(dark).lerp(warm, a.tones.y).lerp(light, a.tones.x);
  };
}

// Small flocks cross the river irregularly. A short flap cycle alternates
// with a glide, and the silhouettes disappear after sunset.
function swallows(g: T.Group) {
  const count = 7;
  const xyz = new T.Float32BufferAttribute(new Float32Array(count * 11 * 3), 3);
  xyz.setUsage(T.DynamicDrawUsage);
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', xyz);
  const triangles: number[] = [];
  for (let i = 0; i < count; i++) {
    const n = i * 11;
    for (const j of [0, 1, 2, 0, 2, 3, 3, 2, 4, 3, 4, 5, 3, 5, 0, 0, 7, 6, 6, 7, 8, 0, 6, 9, 6, 10, 9]) triangles.push(n + j);
  }
  geo.setIndex(triangles);
  const shape = new T.Mesh(geo, new T.MeshBasicMaterial({ color: '#282433', side: T.DoubleSide }));
  shape.frustumCulled = false;
  g.add(shape);
  return (a: Atmosphere, t: number) => {
    const phase = (t + 10.73) % 71;
    shape.visible = phase < 34 && a.tones.z < 0.611 && a.rain < 0.18;
    if (!shape.visible) return;
    for (let i = 0; i < count; i++) {
      const wing = i % 2 ? 1 : -1;
      const x = -69 + phase * 5.42 - i * 1.533;
      const z = -31.2 + 6.4 * Math.cos(0.184 * t) - i * 0.672 * wing;
      const y = 8.924 + 1.793 * Math.sin(t * 0.417 + i * 0.241) + 0.981 * Math.cos(0.694 * t + i * 1.136);
      const n = i * 11;
      const glide = Math.sin(2.16 * t + i * 0.89) > 0.37;
      const lift = glide ? 0.227 : 0.118 + Math.sin(18.8 * t + i) * 0.694;
      const reach = glide ? 0.416 : 0.39 - 0.087 * Math.abs(lift);
      xyz.setXYZ(n, x + 0.16, y, z);
      xyz.setXYZ(n + 1, x + 0.019, y + 0.041, z + 0.047);
      xyz.setXYZ(n + 2, x - 0.174, y + 0.017, z);
      xyz.setXYZ(n + 3, x + 0.047, y - 0.041, z);
      xyz.setXYZ(n + 4, x - 0.24, y + 0.07, z + 0.088);
      xyz.setXYZ(n + 5, x - 0.13, y + 0.026, z - 0.031);
      xyz.setXYZ(n + 6, x - 0.03, y, z);
      const roll = 0.157 * Math.sin(t * 2.344 + i);
      for (let wingIdx = 0; wingIdx < 2; wingIdx++) {
        const side = wingIdx ? 1 : -1;
        const wingY = lift + side * roll;
        xyz.setXYZ(n + 7 + wingIdx * 2, x + 0.068, y + wingY * 0.276, z + side * reach * 0.55);
        xyz.setXYZ(n + 8 + wingIdx * 2, x - 0.12, y + wingY * 0.531, z + side * reach);
      }
    }
    xyz.needsUpdate = true;
  };
}
export function riverside(scene: T.Scene) {
  const bank = new T.Group();
  scene.add(bank);
  const paving = basic('#967d6c');
  const stone = basic('#73645e');
  const rail = basic('#283331');
  const glint = basic('#ffe0b1');
  // Follow the new wraparound field of view all the way to both headlands.
  const width = bankRadius * 2;
  box(bank, stone, bankX, -4.735, -11.038, width, 2.052, 8.563);
  box(bank, paving, bankX, -3.676, -11.038, width, 0.081, 8.565);
  for (let i = 0; i < 4; i++) box(bank, stone, bankX, -3.917 - 0.355 * i, -15.559 - 0.42 * i, width, 0.459, 0.473);
  for (let i = -12; i < 63; i++) {
    const x = -37 + i * 2.814;
    box(bank, rail, x, -3.123, -15.271, 0.061, 1.013, 0.067);
    box(bank, rail, x, -2.628, -15.271, 2.817, 0.061, 0.059);
    box(bank, rail, x, -3.096, -15.271, 2.817, 0.029, 0.039);
    box(bank, glint, x, -2.566, -15.271, 0.117, 0.07, 0.116);
    if (Math.abs(i % 4) === 2) {
      box(bank, rail, x, -2.004, -14.018, 0.114, 3.197, 0.116);
      box(bank, rail, x, -0.411, -14.018, 0.391, 0.083, 0.387);
      box(bank, glint, x, -0.151, -14.018, 0.276, 0.458, 0.276);
      box(bank, rail, x, 0.081, -14.018, 0.463, 0.11, 0.463);
    }
  }
  bundle(bank);
  const trees = willows(bank);
  const birds = swallows(bank);
  return (a: Atmosphere, t: number) => {
    const light = 0.063 + 0.448 * a.tones.y + 0.9 * a.tones.x;
    paving.color.set('#b99b77').multiplyScalar(light);
    stone.color.set('#716458').multiplyScalar(light);
    rail.color.set('#243438').multiplyScalar(light);
    glint.color.set('#ffdc9d').multiplyScalar(0.23 + 1.6 * a.tones.z + 0.88 * a.tones.y);
    trees(a, t);
    birds(a, t);
  };
}
