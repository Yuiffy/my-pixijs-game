import * as T from 'three';
import { Batch, blend, pigment, place, group, tau, uniforms, V } from './paint';
import { clamp, dice, mix } from './island';
import { hiker } from './walk';
import { held } from './things';
import { traveler, shadowMat } from './hikers';
import { sky } from './sky';
import { miJing } from './whale';
import { balloon } from './sites';
import { pennant } from './craft';
import type { Identity } from './session';

const { sin, cos, PI, abs } = Math;
const elevation = 30;
function garden(scene: T.Scene, grass: T.Material, m: T.Material) {
  const b = new Batch();
  const g = new Batch();
  const rand = dice(891);
  const land = (x: number, z: number): V => {
    const dx = Math.max(0, abs(x) - 3);
    return [x, elevation - 0.011 - dx * dx * 0.037 - Math.max(z - 1, 0) ** 2 * 0.316 - Math.max(-z - 2, 0) * 0.29, z];
  };
  for (let x = -12; x < 12; x++) {
    for (let z = -7; z < 10; z++) {
      const top = land(x, z);
      const bot = land(x + 1, z + 1);
      const left = land(x, z + 1);
      const right = land(x + 1, z);
      b.tri(top, left, bot, blend(0x8bae34, 0xbcdf4e, 0.52 + 0.47 * rand()));
      b.tri(top, right, bot, blend(0x84b632, 0xc3e15b, 0.26 + 0.74 * rand()));
    }
  }
  for (let i = 0; i < 3600; i++) {
    const x = (rand() - 0.5) * 15;
    const z = rand() * 9 - 5;
    const y = land(x, z)[1] - 0.026;
    const t = 0.108 + rand() ** 4 * 0.284;
    const h = t * (abs(x) < 3.92 && z > -1.56 && z < 1.36 ? 0.37 : 1.16);
    const leaves = [0x6cab36, 0xb7d946, 0xd8eb54, 0x559725, 0x98c837];
    const c = leaves[Math.floor(rand() * 5)];
    g.tri([x, y, z], [x + t * 0.61, y, z], [x - h * 0.15, y + h, z + 0.09], c, undefined, 0xdffa61);
    if (h > 0.3) {
      g.tri([x, y, z], [x + h * 0.29, y, z], [x + h * 0.69, y + h * 0.62, z + 0.08], c);
    }
    if (h > 0.269 && rand() > 0.46) {
      const hue = [0xfffdf7, 0xffcb21, 0xfff6f3, 0xff7848, 0xfaafce, 0x9a81e8][i % 6];
      const py = y + h;
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * tau + h * 4;
        const px = x + cos(a) * 0.088;
        const fy = py + sin(a) * 0.068;
        const pz = z + sin(a) * 0.063;
        g.tri(
          [x, py, z],
          [px - sin(a) * 0.05, fy - cos(a) * 0.04, pz],
          [px + sin(a) * 0.05, fy + cos(a) * 0.04, pz],
          hue,
        );
      }
      g.oval(x, py + 0.011, z - 0.028, 0.04, 0.04, 0.036, 0xffb632, 5, 3);
    }
  }
  b.mesh(m, scene);
  g.mesh(grass, scene);
}
function islets(scene: T.Scene, m: T.Material) {
  const rand = dice(266);
  const b = new Batch();
  const pine = (x: number, y: number, z: number, s: number) => {
    b.pole(x, y - 1.1, z, s * 1.86, 0.143 * s, 0.101 * s, 0x6b4236, 6);
    b.pole(x, y + s * 0.45, z, s * 2.62, s, 0.031, 0x1d8056, 6);
    b.pole(x, y + s * 1.21, z, s * 1.97, s * 0.83, 0, 0x6fb446, 6);
  };
  for (let i = 0; i < 28; i++) {
    const x = -195 + rand() * 390;
    const z = 57 + rand() * 159;
    const s = 5 + rand() * 23;
    const height = s * (i % 2 ? 0.922 : 0.63);
    b.pole(x, -3, z, height + 2.2, s * 1.5, s, 0x678184, 9);
    b.oval(x, height - 0.67, z, s * 1.13, s * 0.177, s * 1.13, blend(0x59a959, 0x96c243, rand()), 11, 4);
    for (let j = 0; j < s * 0.79; j++) {
      pine(x + (rand() - 0.5) * s * 1.67, height + s * 0.092, z + (rand() - 0.5) * s, 0.58 + rand() * 1.74);
    }
  }
  // Lighthouse on a nearby cliff. The little pennants rhyme with the path in the valley.
  b.pole(1.51, -2, 37, 28.49, 14.42, 9.39, 0x667586, 11);
  b.oval(1, 26.8, 37, 10.61, 2.36, 10.3, 0x83b64c, 14, 6);
  for (let i = 0; i < 18; i++) {
    const a = i * 2.4;
    const r = rand() * 3 + 4.84;
    pine(1 + r * sin(a), 28.31 - r * 0.084, 37 + r * cos(a), 0.67 + rand() * 0.97);
  }
  for (let i = 0; i < 5; i++) {
    b.pole(-4.2, 28 + 1.81 * i, 36, 1.82, 1.75 - i * 0.16, 1.59 - i * 0.16, i % 2 ? 0xe75237 : 0xfff4db, 12);
  }
  b.pole(-4.2, 36.95, 36, 0.36, 1.54, 1.57, 0x334859, 12);
  b.pole(-4.2, 37.23, 36, 1.78, 1, 1, 0xffc844, 12);
  b.pole(-4.2, 38.96, 36, 1.45, 1.58, 0.091, 0xf25431, 12);
  pennant(b, -4.2, 40.08, 36, 0.94);
  for (const [x, y, z, s, c] of [
    [32, 33, 42, 1.86, 0xff6b3b],
    [-21, 34, 42, 1.29, 0xf49422],
    [53, 53, 83, 1.64, 0xdb4232],
  ]) {
    balloon(b, x, y, z, s, c);
  }
  b.mesh(m, scene);
}
export function meadow() {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(46, 1, 0.082, 1600);
  const u = uniforms();
  const m = pigment(u);
  u.lightDir.value.set(-0.66, 0.618, 0.7).normalize();
  const weather = sky(scene, u);
  garden(scene, pigment(u, 'grass'), m);
  islets(scene, m);
  const whale = miJing(scene, m, u);
  const root = group(scene);
  const shadow = shadowMat();
  const people = [hiker('', 1, 1), hiker('', 3, 0), hiker('', 0, 0)];
  const models = people.map((p) => traveler(root, m, shadow, p.color, p.hat));
  const peopleSpots = [
    [-2.09, 1.015, -0.267],
    [2.104, 1.126, 0.623],
    [0, -0.09, 0.013],
  ];
  const trip = [held('juice'), held('horn'), held('snout', 0)];
  const recent = { t: -10, a: 0 };
  let dressing = false;
  const mirror = document.getElementById('mirror')!;
  const stand = document.getElementById('turntable')!;
  return {
    camera,
    scene,
    overBird(x: number, y: number) {
      const ray = new T.Raycaster();
      ray.setFromCamera(new T.Vector2((x * 2) / window.innerWidth - 1, 1 - (y * 2) / window.innerHeight), camera);
      return ray.ray.intersectsSphere(new T.Sphere(new T.Vector3(root.position.x, elevation + 1.14, 0.09), 1.056));
    },
    preview(t: number) {
      recent.t = t;
    },
    turn(dx: number) {
      recent.a += dx;
    },
    draw(t: number, dt: number, aspect: number, identity: Identity, editing: boolean) {
      const portrait = aspect <= 1;
      const r = clamp((aspect - 1) / 0.69);
      const height = editing ? 1.41 : portrait ? 1.11 : 1.585;
      if (dressing !== editing) {
        recent.a = 0;
        dressing = editing;
        if (!editing) {
          camera.clearViewOffset();
        }
      }
      let h = portrait ? 6.45 / aspect : Math.max(10.26 / aspect, mix(7, 5.55, r));
      if (editing) {
        // Offset the lens rather than moving the model off its patch of
        // ground. Both the Bili safe area and an on-screen keyboard can
        // change the actual preview rectangle.
        const rect = mirror.getBoundingClientRect();
        const available = Math.max(48, rect.height - stand.offsetHeight - 3);
        const w = window.innerWidth;
        const vh = window.innerHeight;
        h = Math.max((2.948 * vh) / available, (3.729 * vh) / Math.max(64, rect.width));
        camera.setViewOffset(w, vh, w * 0.5 - rect.x - rect.width * 0.5, vh * 0.5 - rect.y - available * 0.5, w, vh);
      }
      const width = aspect * h;
      const d = h / (2 * Math.tan((camera.fov * PI) / 360));
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      place(camera, 0, elevation + height, -d);
      const rise = editing ? -0.356 : portrait ? h * 0.025 : -0.036 * h;
      camera.lookAt(0, elevation + height + rise, 0);
      root.position.x = editing || portrait ? 0 : Math.min(width * 0.173, 2.81);
      whale.root.visible = !editing;
      const goal = identity.color;
      const shades = [goal === 1 ? 2 : 1, goal === 3 ? 4 : 3, goal];
      if (!editing && abs(recent.a) > 0) {
        recent.a *= Math.exp(-dt * 3.64);
      }
      people.forEach((p, i) => {
        const [x, z, turn] = peopleSpots[i];
        p.color = shades[i];
        if (i === 2) {
          p.hat = identity.hat;
          p.wing = identity.wing;
          p.down = identity.down;
        } else {
          p.wing = i === 0 ? 0 : 1;
          p.down = i === 0 ? 0 : 1;
        }
        if (
          p.color !== models[i].color ||
          p.hat !== models[i].hat ||
          p.down !== models[i].down ||
          p.wing !== models[i].wing
        ) {
          models[i].dispose();
          models[i] = traveler(root, m, shadow, p.color, p.hat, p.wing, p.down);
        }
        const model = models[i];
        model.root.visible = !editing || i === 2;
        if (!model.root.visible) {
          model.shadow.visible = false;
          return;
        }
        const wave = i === 2 && (t - recent.t < 0.91 || (t % 9 > 2.86 && t % 9 < 4.99));
        p.body.x = x;
        p.body.z = z;
        p.body.y = elevation + (i === 1 ? 0.314 : i === 0 ? 0.065 : 0.054);
        p.body.facing = PI + turn + (i === 2 ? recent.a + 0.198 : 0) + sin(t * 0.72 + i * 4) * 0.094;
        p.hand = trip[i];
        p.until = 1e6;
        p.mood = wave ? 0 : i === 1 ? 6 : -1;
        if (i === 2 && t % 9 > 5.5 && t % 9 < 6.82) {
          p.aim = p.body.facing;
          p.mood = 9;
          p.until = t - (t % 9) + 6.82 + 8 * i;
        }
        if (editing) {
          p.hand = null;
          p.body.facing = PI + 0.125 + recent.a;
          p.body.y = elevation + 0.024;
          p.body.z = 0;
          p.mood = t - recent.t < 0.39 ? 3 : -1;
        }
        model.update(p, t + 8 * i, false);
        const scale = i === 2 ? 1 : portrait ? 0.881 : 0.938;
        model.root.scale.set(i === 0 ? -scale : scale, scale, scale);
        if (editing) {
          model.showPlumage(t);
        } else {
          model.bound(t, i);
        }
        model.shadow.visible = true;
        place(model.shadow, x + 0.16, elevation + 0.005, z + 0.109);
        model.shadow.rotation.x = -PI / 2;
        model.shadow.scale.set(1.14, 1, 1);
      });
      const far = portrait ? 94 : 53;
      const whaleH = far * 0.848;
      const drift = sin(t * 0.16) * 0.024;
      // On a phone inside the Toy player the upper row belongs to the
      // platform. Arrange the logo and the narwhal side by side below it.
      const inset = portrait && SUMMIT_BOX && document.documentElement.classList.contains('tallBar');
      const whaleX = (inset ? 0.225 : portrait ? 0.118 : 0.15) + drift;
      const size = inset ? Math.min(0.497, aspect * 0.848) : Math.min(0.677, aspect * 1.235);
      whale.root.scale.setScalar(portrait ? size : mix(0.411, 0.497, r));
      whale.pose(
        whaleX * whaleH * aspect,
        elevation + height + whaleH * (inset ? 0.191 : portrait ? 0.203 : 0.235) + 0.396 * sin(t * 0.76),
        far - d,
        -2.528 + 0.053 * sin(t * 0.42),
        t,
      );
      whale.root.rotation.z = -0.207 + 0.067 * sin(t * 0.64);
      whale.root.rotation.x = 0.014 + 0.036 * sin(t * 0.51);
      weather({ x: 0, z: 0 }, t, dt, false);
    },
  };
}
