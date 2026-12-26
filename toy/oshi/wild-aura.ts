import * as T from 'three';
import { BufferGeometryUtils } from 'three/addons';
import { type Wild, wildlife } from './wildlife';
import type { Actor } from './entity';
import { moves } from './combat';

const pi = Math.PI;
const turn = 2 * pi;
const templates = new Map<Wild, T.Group>();
const light = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
const metal = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.35, side: T.DoubleSide });
// All instances of one creature share the same small batched ornaments.
// Work in model heights, before the actual character's combat scale.
function ornaments(id: Wild) {
  const saved = templates.get(id);
  if (saved) return saved.clone();
  const group = new T.Group();
  const shade = wildlife[id].color;
  const geometry: T.BufferGeometry[] = [];
  function push(g: T.BufferGeometry, colour: string) {
    const u = g.index ? g.toNonIndexed() : g;
    const c = new T.Color(colour);
    const rgb = new T.BufferAttribute(new Float32Array(3 * u.attributes.position.count), 3);
    for (let i = 0; i < rgb.count; i++) rgb.setXYZ(i, c.r, c.g, c.b);
    u.setAttribute('color', rgb);
    geometry.push(u);
  }
  function part(name: string, glow = true) {
    const m = new T.Mesh(BufferGeometryUtils.mergeGeometries(geometry), glow ? light : metal);
    m.name = name;
    group.add(m);
    geometry.forEach((g) => g.dispose());
    geometry.length = 0;
    return m;
  }
  const gem = (r: number, h: number) => new T.OctahedronGeometry(r, 0).scale(1, h, 1);
  const circle = (r: number, w: number, length = turn) => new T.TorusGeometry(r, w, 5, 54, length);
  const drop = (r: number, depth: number) => new T.SphereGeometry(r, 8, 5).scale(0.78, depth, 0.57);
  const brass = '#bc8646';
  const cool = '#e9ffff';
  if (id === 'xingsha') {
    // A bronze escapement, twelve teeth and a minute hand that pulls
    // backwards in the second half of the encounter.
    for (const r of [0.41, 0.485]) push(circle(r, 0.012), brass);
    for (let j = 0; j < 12; j++) {
      const a = (turn * j) / 12;
      push(new T.BoxGeometry(0.036, 0.082, 0.023).translate(0, 0.45, 0).rotateZ(a), j % 3 ? brass : '#f9d78a');
      if (j % 3 === 0) push(gem(0.039, 1.88).translate(0, 0.548, 0).rotateZ(a), brass);
    }
    part('bezel', false);
    for (const r of [0.405, 0.492]) push(circle(r, 0.0032), shade);
    for (let i = 0; i < 60; i++) {
      const a = (turn * i) / 60;
      push(
        new T.BoxGeometry(i % 5 ? 0.003 : 0.012, i % 5 ? 0.023 : 0.061, 0.008).translate(0, 0.45, 0.017).rotateZ(a),
        i % 5 ? shade : cool,
      );
      if (i % 15 === 0) push(gem(0.019, 2.2).translate(0, 0.544, 0.024).rotateZ(a), shade);
    }
    part('orbit');
    push(new T.BoxGeometry(0.012, 0.56, 0.01).translate(0, 0.197, 0.031), cool);
    push(gem(0.024, 1.64).translate(0, 0.394, 0.031), '#ffa437');
    push(new T.BoxGeometry(0.019, 0.42, 0.012).translate(0, 0.148, 0.034).rotateZ(1.84), shade);
    part('hands');
    for (const s of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const x = s * (0.23 + 0.101 * i);
        const y = 0.26 - 0.097 * i;
        push(gem(0.023, 1.98).translate(x, y, 0.13), i % 2 ? '#cbaaff' : shade);
      }
    }
    part('motes');
  } else if (id === 'otter') {
    for (let i = 0; i < 3; i++) {
      const a = (i * turn) / 3;
      push(
        circle(0.41, 0.014, 1.58)
          .rotateZ(a)
          .rotateX(pi / 2),
        i === 0 ? cool : shade,
      );
      push(
        circle(0.379, 0.005, 1.61)
          .rotateZ(a + 0.4)
          .rotateX(pi / 2),
        shade,
      );
    }
    part('orbit');
    for (let i = 0; i < 11; i++) {
      const a = (i * turn) / 11;
      push(drop(0.061, 1.43).translate(0, 0.444, 0).rotateZ(a), i % 2 ? '#289dab' : '#327399');
      push(drop(0.044, 1.3).translate(0, 0.433, 0.028).rotateZ(a), i % 2 ? shade : '#a5c9ff');
    }
    part('crest');
    for (let i = 0; i < 16; i++) {
      const a = (i * turn) / 16;
      push(
        new T.IcosahedronGeometry(i % 3 ? 0.015 : 0.034, 0).translate(0.38, 0.043 * i, 0).rotateY(a),
        i % 2 ? shade : cool,
      );
    }
    part('motes');
  } else if (id === 'manqu') {
    // Two flanking sets of illuminated claws make the cat readable in
    // alleys without covering the coat, eyes or face.
    for (const side of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const x = side * (0.375 + 0.064 * j);
        const arc = new T.CatmullRomCurve3([
          new T.Vector3(x, 0.42, -0.034),
          new T.Vector3(x + side * 0.049, 0.34, 0.133),
          new T.Vector3(x, 0.18, 0.337),
          new T.Vector3(x - side * 0.043, 0.06, 0.367),
        ]);
        push(new T.TubeGeometry(arc, 11, 0.013, 5, false), j === 0 ? '#ff7740' : shade);
      }
    }
    part('claws');
    for (const side of [-1, 1]) for (let j = 0; j < 3; j++) {
        const x = side * (0.27 + 0.055 * j);
        push(
          gem(0.044, 2.43)
            .rotateZ(-side * 0.39)
            .translate(x, 0.27 - j * 0.07, 0),
          j % 2 ? '#ff6851' : shade,
        );
      }
    part('crest');
    for (let i = 0; i < 3; i++) push(
        circle(0.48, 0.009, 1.74)
          .rotateZ((i * turn) / 3)
          .rotateX(pi / 2),
        i % 2 ? '#f06734' : shade,
      );
    part('orbit');
  } else {
    for (let i = 0; i < 5; i++) {
      const a = (turn * i) / 5;
      push(circle(0.185, 0.006).scale(0.72, 1, 1).translate(0, 0.256, 0).rotateZ(a), shade);
      push(circle(0.148, 0.003).scale(0.72, 1, 1).translate(0, 0.278, 0.011).rotateZ(a), cool);
      push(gem(0.031, 1.84).translate(0, 0.412, 0.011).rotateZ(a), '#ff587a');
    }
    part('orbit');
    for (let j = 0; j < 15; j++) {
      const a = (j * turn) / 15;
      push(
        gem(0.023, j % 2 ? 1.2 : 2)
          .rotateZ(-0.6)
          .translate(0.29 + j * 0.009, j * 0.056 - 0.09, 0)
          .rotateY(a),
        j % 2 ? shade : '#f43f94',
      );
    }
    part('motes');
  }
  templates.set(id, group);
  return group.clone();
}

export function wildAura(root: T.Group, form: Wild, size: number) {
  const g = ornaments(form);
  root.add(g);
  g.scale.setScalar(size);
  const orbit = g.getObjectByName('orbit')!;
  const hands = g.getObjectByName('hands');
  const crest = g.getObjectByName('crest');
  const motes = g.getObjectByName('motes');
  const claws = g.getObjectByName('claws');
  const clock = form === 'xingsha';
  const cat = form === 'manqu';
  if (clock) {
    orbit.position.set(0, 0.725, -0.195);
    g.getObjectByName('bezel')!.position.copy(orbit.position);
    hands!.position.copy(orbit.position);
  } else if (form === 'sui') orbit.position.set(0, 0.59, -0.187);
  if (crest) crest.position.set(0, cat ? 0.72 : 0.65, cat ? -0.215 : -0.254);
  return (a: Actor, time: number) => {
    const wind =
      a.act === 'light' || a.act === 'heavy'
        ? Math.min(1, a.elapsed / moves[a.tech].wind) * Math.max(0, 1 - (a.elapsed - moves[a.tech].wind) * 3.8)
        : 0;
    if (hands) hands.rotation.z = (a.phase === 2 ? 1 : -1) * (time * 0.64 + wind * 3.25);
    if (motes) {
      motes.rotation.y = clock ? 0 : time * 1.85;
      motes.position.y = (clock ? 0.55 : 0.12) + Math.sin(time * 3.5) * 0.039 + 0.064 * wind;
    }
    if (claws) {
      claws.position.z = wind * 0.22;
      claws.scale.setScalar(0.78 + wind * 0.37);
    }
    if (cat || form === 'otter') {
      orbit.rotation.y = -time * 2.1 - wind * 2;
      orbit.position.y = 0.083 + 0.042 * wind;
      orbit.scale.setScalar(1 + 0.36 * wind);
    } else if (!clock) {
      orbit.rotation.z = time * 0.49 + wind * 1.22;
      orbit.scale.setScalar(0.91 + 0.31 * wind);
    }
    if (crest) crest.rotation.z = cat ? 0 : time * 0.41;
  };
}
