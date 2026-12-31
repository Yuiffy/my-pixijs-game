import { OPEN, zone } from './atlas';
import { skimming } from './skim';
import { currentAt, riverAt } from './brook';
import { dropSpot } from './drift';
import * as T from 'three';
import { place, Batch, tau, tint, group } from './paint';
import { Trip, Hiker, palette } from './walk';
import { coneTarget } from './wildplay';
import { objectShape } from './craft';
import { disposeObject } from './hikers';
import { aimPoint, throwPower, landing, held, dropPosition, inCup } from './things';
import { pearlGoal, ground, smooth, mix, clamp, distance, Point, prizes, dice } from './island';

const { sin, cos, PI } = Math;
const cream = 0xfff3cc;
const gold = 0xffca40;
const coral = 0xff4727;

function leafRaft() {
  const b = new Batch();
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12;
    const c = ((i + 1) * tau) / 12;
    b.tri(
      [0, 0, 0],
      [cos(a), 0.17 * cos(a) ** 2, sin(a) * 0.86],
      [cos(c), 0.17 * cos(c) ** 2, sin(c) * 0.86],
      i % 2 ? 0x8bcc3a : 0x6cb948,
    );
  }
  b.tube([-0.98, 0.141, 0], [0, 0, 0], 0.042, 0.073, 0xdde55c, 5);
  b.tube([0, 0, 0], [1.22, 0.24, 0], 0.073, 0.047, 0xa1c741, 5);
  b.oval(0.72, 0.21, 0.24, 0.14, 0.17, 0.14, 0xff8165, 6, 3);
  return b;
}
function clearing(scene: T.Scene, material: T.Material) {
  const items = new Map<number, T.Mesh>();
  const magic = new Map<string, T.Group>();
  const puff = new Batch();
  puff.oval(0, 0, 0, 1.81, 0.428, 1.81, 0x92ddec, 16);
  for (let j = 0; j < 7; j++) {
    const a = (j / 7) * tau;
    puff.oval(cos(a) * 1.18, 0.22, sin(a) * 1.18, 0.812, 0.499, 0.893, 0xf1ffff, 8, 4);
  }
  const shot = objectShape(held('pearl')).mesh(material, scene);
  const thrown = objectShape(held('cone')).mesh(material, scene);
  let seed: number;
  let day: number | undefined;
  return (t: Trip, around: Point) => {
    const time = t.elapsed;
    for (const [id, o] of items) {
      if (t.trek?.day !== day || t.seed !== seed || !t.drops.some((g) => g.uid === id && distance(around, dropSpot(t, g)) < 94)) {
        disposeObject(o);
        items.delete(id);
      }
    }
    seed = t.seed;
    day = t.trek?.day;
    const lob = t.trek?.toss;
    thrown.visible = !!lob && time - lob.at < 0.83;
    if (lob && thrown.visible) {
      const f = clamp((time - lob.at) / 0.83);
      place(
        thrown,
        mix(lob.from.x, lob.x, f),
        mix(lob.y, ground(lob.x, lob.z) + 2.16, f) + 3.9 * sin(PI * f),
        mix(lob.from.z, lob.z, f),
      );
      thrown.rotation.x = -f * tau * 1.55;
    }
    for (const g of t.drops) {
      if (distance(around, dropSpot(t, g)) > 90) {
        continue;
      }
      let o = items.get(g.uid);
      if (!o) {
        o = objectShape(g).mesh(material, scene);
        items.set(g.uid, o);
      }
      const q = dropPosition(t, g);
      const age = time - g.born;
      const spin = g.item === 'snout' ? 0.87 : 0.49;
      const up = age < g.duration ? 0 : 1;
      place(o, q.x, q.y + up * (0.084 * sin(time * 2.2 + g.uid) + (g.item === 'snout' ? 0.165 : -0.091)), q.z);
      o.rotation.y =
        g.item === 'snout' && up ? -Math.atan2(around.x - q.x, around.z - q.z) + 0.26 * sin(time * spin) : time * spin;
      o.rotation.z = Math.min(1, age / g.duration) * tau + sin(time * 2) * 0.113;
      if (g.raft) {
        let leaf = o.getObjectByName('raft');
        const size = g.item === 'tea' || g.item === 'juice' ? 1.68 : g.item === 'tarts' ? 1.56 : 1;
        o.scale.setScalar(size);
        if (q.afloat) {
          leaf ??= leafRaft().mesh(material, o);
          leaf.name = 'raft';
          leaf.visible = true;
          const base = g.item === 'tarts' ? 0.117 : g.item === 'tea' || g.item === 'juice' ? 0.568 : 0.439;
          leaf.scale.setScalar(1.21 / size);
          place(leaf, 0, -base / size, 0);
          o.position.y = q.y - 0.439 + base;
          o.rotation.z = 0.056 * sin(time * 2.1 + g.uid);
        } else if (leaf) leaf.visible = false;
      }
    }
    const clouds = t.puffs.filter((c) => time - c.born < 17 && distance(c, around) < 72);
    for (const [id, o] of magic) {
      if (!clouds.some((c) => c.id === id)) {
        disposeObject(o);
        magic.delete(id);
      }
    }
    for (const q of clouds) {
      let o = magic.get(q.id);
      if (!o) {
        o = group(scene);
        puff.mesh(material, o);
        const ring = new Batch();
        ring.pole(0, 0.36, 0, 0.04, 0.87, 0.93, palette[q.color], 9);
        ring.pole(0, 0.44, 0, 0.18, 0.41, 0.34, gold, 6);
        ring.mesh(material, o);
        magic.set(q.id, o);
      }
      const a = time - q.born;
      place(o, q.x, ground(q.x, q.z) + 0.18 + 0.14 * sin(time * 4.2), q.z);
      o.scale.setScalar(smooth(0, 0.52, a) * smooth(17, 16, a));
      o.rotation.y = time * 0.38;
    }
    const s = t.shot;
    shot.visible = !!s && time - s.born < 0.84;
    if (s && shot.visible) {
      const f = clamp((time - s.born) / 0.834);
      const top = ground(pearlGoal.x, pearlGoal.z) + 2.96;
      place(shot, mix(s.x, pearlGoal.x, f), mix(s.y, top, f) + 3.94 * sin(f * PI), mix(s.z, pearlGoal.z, f));
    }
  };
}
interface Pool {
  add: (x: number, y: number, z: number, radius: number, c: number | string, squash?: number) => void;
}
// Older WebGL 1 contexts may lack ANGLE_instanced_arrays. Batch the same
// octahedra on the CPU there, retaining visible signals and throw previews.
function plainPool(scene: T.Scene) {
  const shape = new T.OctahedronGeometry(1);
  const source = shape.getAttribute('position');
  const total = source.count * 824;
  const positions = new T.Float32BufferAttribute(new Float32Array(total * 3), 3).setUsage(T.DynamicDrawUsage);
  const colors = new T.Float32BufferAttribute(new Float32Array(total * 3), 3).setUsage(T.DynamicDrawUsage);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', positions);
  geometry.setAttribute('color', colors);
  const dots = new T.Mesh(geometry, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
  dots.frustumCulled = false;
  scene.add(dots);
  const col = new T.Color();
  let n = 0;
  return {
    add(x: number, y: number, z: number, r: number, c: number | string, f = 1) {
      if (n >= total || r <= 0.0001) {
        return;
      }
      col.set(c);
      for (let j = 0; j < source.count; j++) {
        positions.setXYZ(n, x + r * source.getX(j), y + r * f * source.getY(j), -z + r * source.getZ(j));
        colors.setXYZ(n, col.r, col.g, col.b);
        n++;
      }
    },
    flush() {
      dots.visible = n > 0;
      geometry.setDrawRange(0, n);
      if (n > 0) {
        positions.needsUpdate = true;
        colors.needsUpdate = true;
      }
      n = 0;
    },
  };
}
function pool(scene: T.Scene) {
  const dots = new T.InstancedMesh(new T.OctahedronGeometry(1), new T.MeshBasicMaterial({ side: T.DoubleSide }), 824);
  const object = new T.Object3D();
  const col = new T.Color();
  dots.frustumCulled = false;
  dots.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(dots);
  let n = 0;
  return {
    add(x: number, y: number, z: number, r: number, c: number | string, f = 1) {
      if (r <= 0.0001 || n >= 824) {
        return;
      }
      place(object, x, y, z);
      object.scale.set(r, r * f, r);
      object.updateMatrix();
      dots.setMatrixAt(n, object.matrix);
      dots.setColorAt(n, col.set(c));
      n++;
    },
    flush() {
      dots.count = n;
      dots.visible = n > 0;
      dots.instanceMatrix.needsUpdate = true;
      if (dots.instanceColor) {
        dots.instanceColor.needsUpdate = true;
      }
      n = 0;
    },
  };
}
function signal(t: Trip, pooler: Pool) {
  const f = t.flare;
  if (!f || f.end < t.elapsed) {
    return;
  }
  const age = 30 - f.end + t.elapsed;
  const h = ground(f.x, f.z) + 2.86;
  const k = Math.min(1, age / 1.41);
  const amp = Math.min(1, f.end - t.elapsed);
  const rise = (1 - (1 - k) ** 2) * 82;
  for (let j = 0; j < 64; j++) {
    const a = j * 2.41 + age;
    const w = (j / 64 + age * 0.035) % 1;
    const drift = sin(w * 4 + age) * 0.22 + sin(w * 19 - age) * w;
    const r = (0.123 + 1.46 * w + sin(j) * w * 0.37) * amp * smooth(0, 0.78, age);
    pooler.add(f.x + drift + sin(a) * w, h + rise * w, f.z + cos(a) * w, r, j % 3 === 0 ? 0xff8352 : 0xff342b, 1.7);
  }
  for (let j = 0; j < 30; j++) {
    const a = (j / 30) * tau;
    const s = (age * 0.49) % 1;
    pooler.add(f.x + cos(a) * s * 5, h - 2.68, f.z + sin(a) * s * 5, 0.094 * amp * sin(s * PI), 0xff6326);
    const r = sin(s * PI) * 7.61;
    if (age > 1.3) {
      pooler.add(f.x + cos(a) * r, h + rise + sin(a) * r - s * 3.41, f.z + sin(a) * r, 0.53 * amp, 0xffdd64);
    }
  }
  pooler.add(f.x, h + rise, f.z, (0.125 + 1.86 * k) * amp, 0xfff2b5);
}
function trace(t: Trip, p: Hiker, pooler: Pool, yaw: number, power: number) {
  const b = p.body;
  const isPearl = p.hand?.item === 'pearl';
  const cone = p.hand?.item === 'cone';
  if (!p.hand || b.ride || (!isPearl && !cone && power < 0)) {
    return;
  }
  const strength = throwPower(power);
  let q = landing(p, yaw, strength);
  const projection = aimPoint(b, yaw, strength);
  const flower = cone && coneTarget(t, b, projection);
  const yes = !!flower || (isPearl && inCup(b, projection, strength));
  if (yes) q = flower || pearlGoal;
  const y = ground(q.x, q.z) + (flower ? 2.16 : yes ? 2.96 : 0.57);
  for (let j = 1; j <= 16; j++) {
    const u = j / 16;
    const s = sin(PI * u);
    const height = mix(b.y + 1.35, y, yes ? u : smooth(0, 1, u)) + s * 3.9;
    pooler.add(mix(b.x, q.x, u), height, mix(b.z, q.z, u), 0.057 + j * 0.0014, yes ? gold : 0xfffbed);
  }
  for (let j = 0; j < 20; j++) {
    const a = (j / 20) * tau + t.elapsed;
    pooler.add(q.x + 0.42 * cos(a), y, q.z + 0.42 * sin(a), 0.084, yes ? 0xffbf28 : cream);
  }
}
function people(t: Trip, party: Hiker[], p: Hiker, pooler: Pool, eye: boolean, less: boolean) {
  for (const q of party) {
    const b = q.body;
    const u = t.elapsed;
    if (!q.here || distance(b, p.body) > 58 || (q === p && eye)) {
      continue;
    }
    const water = b.fly && skimming(b, ground(b.x, b.z), t);
    if (water) {
      const count = q === p ? 16 : 6;
      const time = less ? 0 : u;
      for (let i = 0; i < count; i++) {
        const f = (time * 2.48 + i * 0.618) % 1;
        const k = i % 2 ? 1 : -1;
        const wave = riverAt(water.s - f * 4.67, water.side + k * (0.34 + f * 1.32));
        pooler.add(wave.x, wave.h + 0.22, wave.z, 0.28 - f * 0.15, i % 3 ? 0xe1fffa : 0x96f2ff, 0.64);
        if (!less) {
          const h = 0.21 + Math.sin(Math.PI * f) * (0.29 + 0.52 * b.run);
          pooler.add(wave.x, wave.h + h, wave.z, 0.102 - f * 0.063, 0xefffff, 1.25);
        }
      }
    }
    const wade = !b.air && !b.ride && t.trek?.day === OPEN && currentAt(t.trek, u, b.x, b.z);
    if (wade) {
      const count = q === p ? 16 : 5;
      for (let i = 0; i < count; i++) {
        const a = (tau * i) / count;
        const f = less ? 0.5 : (u * 0.95 + 0.053 * (i % 3)) % 1;
        const radius = 0.77 + f * 0.63;
        const x = b.x + radius * cos(a) + wade.dx * f * 0.36;
        const z = b.z + radius * sin(a) + wade.dz * f * 0.36;
        const crest = 0.16 - 0.092 * f;
        pooler.add(x, wade.h + 0.19 + 0.065 * sin(a * 3), z, crest, 0xc3fffb, 0.54);
      }
    } else if (b.run > 0.67 && !b.air && !b.ride) {
      for (let i = 0; i < 4; i++) {
        const f = (u * 2.07 + i * 0.25) % 1;
        const r = 0.091 * (1 - f);
        pooler.add(
          b.x - sin(b.facing) * f * 1.91 + sin(i * 4) * 0.16,
          b.y + 0.06 + 0.34 * f,
          b.z - cos(b.facing) * f * 1.91,
          r,
          cream,
        );
      }
    }
    if (b.rush > u && b.air) {
      for (let i = 0; i < 8; i++) {
        const a = i * 2.4 + u * 3;
        pooler.add(b.x + 0.83 * cos(a), b.y + 0.51 + i * 0.14, b.z + 0.83 * sin(a), 0.056, gold, 1.36);
      }
    }
    const bite = u - q.biting;
    if (bite >= 0 && bite < 1.521) {
      for (let i = 0; i < 13; i++) {
        const f = clamp(bite * 1.17 - i * 0.047);
        const a = i * 2.39;
        const r = 0.47 + 0.45 * sin(f * PI);
        pooler.add(
          b.x + r * cos(a),
          b.y + 1.54 + f * 1.5,
          b.z + r * sin(a),
          sin(PI * f) * 0.117,
          i % 2 ? gold : cream,
          1.61,
        );
      }
    }
    if (q.mood === 3 && q.until > u) {
      const size = 0.025 + 0.003 * sin(6 * u);
      for (let i = 0; i < 23; i++) {
        const a = (i / 23) * tau;
        const x = 16 * sin(a) ** 3;
        const y = 13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a);
        pooler.add(
          b.x + x * size * cos(b.facing),
          b.y + 2.68 + y * size,
          b.z - x * size * sin(b.facing),
          0.092,
          0xff425d,
        );
      }
    }
    if (q.mood === 9 && q.until > u) {
      const age = 1.32 - (q.until - u);
      for (const delay of [0, 0.28]) {
        const f = (age - delay) / 0.92;
        if (f < 0 || f > 1) {
          continue;
        }
        const r = 0.62 + f * 2.16;
        for (let i = 0; i < 19; i++) {
          const a = (tau * i) / 19;
          pooler.add(
            b.x + r * cos(a),
            b.y + 1.48 + 0.42 * f + 0.12 * sin(a * 2),
            b.z + r * sin(a),
            0.063 * (1 - f),
            i % 3 === 1 ? 0xffeadb : 0xff7197,
            1.3,
          );
        }
      }
    }
    if (q.mood === 4 && q.until > u) {
      for (let i = 0; i < 4; i++) {
        const d = ((u * 2.2 + i * 0.45) % 1.86) + 1.01;
        pooler.add(
          b.x + sin(q.aim) * d + cos(q.aim) * 0.46,
          b.y + 1.08,
          b.z + cos(q.aim) * d - sin(q.aim) * 0.46,
          0.061,
          palette[q.color],
        );
      }
    }
  }
}
function weather(t: Trip, p: Point, pooler: Pool, small: boolean) {
  const time = t.elapsed;
  const rand = dice(43);
  const day = t.trek?.day === 7 ? zone(p.x, p.z) : t.trek?.day;
  const autumn = day === 3 || (p.z > 380 && p.z < 530);
  const cold = p.z >= 530 || day === 5;
  const glow = (p.z > 211 && p.z < 381) || day === 4 || day === 2;
  const color = autumn ? 0xffcd64 : cold ? 0xfffeee : day === 4 ? 0x62fffb : glow ? 0xfff583 : cream;
  const amount = cold ? 192 : glow || autumn ? 76 : 37;
  for (let j = 0; j < (small ? amount / 2 : amount); j++) {
    const x = rand() * 42 + time * (cold ? 0.6 : 0.41);
    const z = rand() * 42 + sin(j * 0.61 + time * 0.55);
    const px = x - Math.floor((x - p.x + 21) / 42) * 42;
    const pz = z - Math.floor((z - p.z + 21) / 42) * 42;
    const phase = rand() * 9;
    const y =
      ground(px, pz) +
      (cold ? 10 - ((time + phase) % 10) : autumn ? 7 - ((time * 1.53 + phase) % 7) : 2 + sin(phase + time) * 1.74);
    pooler.add(
      px + 0.311 * cos(time + j),
      y,
      pz,
      0.036 * (0.73 + 0.46 * sin(phase + time * 2.1)),
      color,
      autumn ? 2.81 : 1,
    );
  }
  for (const [x, z, h] of [
    [6, 447.7, 2.29],
    [6, 303.71, 2.4],
    [-2.14, -3, 0.65],
  ]) {
    if (Math.abs(p.z - z) > 52) {
      continue;
    }
    const y = ground(x, z) + h;
    for (let j = 0; j < 11; j++) {
      const f = (time * 0.57 + j * 0.092) % 1;
      pooler.add(
        x + sin(2 * time + j) * f * 0.47,
        y + 2.15 * f,
        z + cos(3 * time + j) * 0.34,
        0.101 * sin(f * PI),
        z < 0 ? gold : cream,
        1.77,
      );
    }
  }
  for (const item of t.drops) {
    if (item.item !== 'snout') continue;
    const d = dropSpot(t, item);
    if (distance(p, d) > 48) {
      continue;
    }
    for (let j = 0; j < 6; j++) {
      const a = j * 2.4 + time;
      const f = (time * 0.51 + j / 6) % 1;
      pooler.add(
        d.x + cos(a) * 0.59,
        ground(d.x, d.z) + 0.42 + f * 1.13,
        d.z + sin(a) * 0.59,
        0.054 * sin(f * PI),
        j % 2 ? 0xff7393 : cream,
        2,
      );
    }
  }
}
function bursts(t: Trip, pooler: Pool) {
  const show = t.elapsed - t.finish;
  const g = t.elapsed - t.surprise;
  const at = prizes[t.lastPrize];
  const rand = dice(28);
  const splash = t.elapsed - t.fruit.scored;
  if (splash >= 0 && splash < 2.23) {
    const ball = t.fruit;
    const base = ground(ball.x, ball.z);
    for (let i = 0; i < 73; i++) {
      const a = rand() * tau;
      const r = rand() * 4.85 * splash;
      const y = base + 1.23 + splash * (3.6 + rand() * 8.61) - 5.94 * splash * splash;
      if (y > base) {
        pooler.add(
          ball.x + cos(a) * r,
          y,
          ball.z + sin(a) * r,
          0.034 + rand() * 0.127,
          [0xffc51e, 0xff761c, 0xfff4c5, 0x89cd47][i % 4],
          1.51,
        );
      }
    }
  }
  if (at && g >= 0 && g < 2.51) {
    const y = ground(at.x, at.z);
    for (let i = 0; i < 62; i++) {
      const a = rand() * tau;
      const r = rand() * 3.652 * g;
      const z = y + 1.05 + g * (6 + rand() * 5) - 6.17 * g * g;
      if (z > y) {
        pooler.add(at.x + cos(a) * r, z, at.z + sin(a) * r, 0.057, tint(i % 2 ? coral : gold, 1.17), 1.46);
      }
    }
  }
  if (!t.lit || show > 48) {
    return;
  }
  if (show < 3.4) {
    const y = ground(0, 680) + 3.54;
    for (const delay of [0, 0.34, 0.65]) {
      const s = (show - delay) / 2.62;
      if (s < 0 || s > 1) {
        continue;
      }
      for (let k = 0; k < 51; k++) {
        const a = (tau * k) / 51;
        const radius = 1.16 + 29 * s;
        pooler.add(
          radius * cos(a),
          y + 13 * s,
          681.4 + radius * sin(a),
          0.176 * (1 - s),
          k % 2 ? 0xff7197 : cream,
          1.3,
        );
      }
    }
  }
  for (let i = 0; i < 7; i++) {
    const a = i * 2.71;
    const x = cos(a) * 41;
    const z = 674 + sin(a) * 36;
    const y = 166 + rand() * 29;
    const f = (show * 0.26 + i * 0.178) % 1;
    const c = [coral, gold, cream, 0x8dffee, 0x9bd4fd, 0xfe89bc, 0xff914f][i];
    if (f < 0.31) {
      pooler.add(x, mix(144, y, f / 0.31), z, 0.36, cream, 2.3);
    } else {
      const s = (f - 0.31) / 0.69;
      const r = s * 18.4;
      for (let j = 0; j < 64; j++) {
        const u = j / 32 - 1;
        const radius = r * Math.sqrt(1 - u * u);
        pooler.add(
          x + radius * sin(j * 2.4),
          y + u * r - 11 * s * s,
          z + radius * cos(j * 2.4),
          0.369 * (1 - s),
          j % 4 ? c : cream,
          1.53,
        );
      }
    }
  }
}
export function effects(scene: T.Scene, material: T.Material, instancing: boolean) {
  const flecks = instancing ? pool(scene) : plainPool(scene);
  const animate = clearing(scene, material);
  return (
    t: Trip,
    p: Hiker,
    party: Hiker[],
    yaw: number,
    power: number,
    eye: boolean,
    small: boolean,
    less: boolean,
  ) => {
    animate(t, p.body);
    trace(t, p, flecks, yaw, power);
    signal(t, flecks);
    people(t, party, p, flecks, eye, less);
    if (!less) {
      weather(t, p.body, flecks, small);
      bursts(t, flecks);
    }
    flecks.flush();
  };
}
