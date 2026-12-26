import * as T from "three";
import { enamel, jade, paint, pi, Pottery, saucer, seed, shadow, tau } from "./coffeeProp";

function sugarCrust() {
  const random = seed(37933);
  return paint(448, 448, (c) => {
    const bread = c.createRadialGradient(241, 165, 27, 224, 224, 226);
    bread.addColorStop(0, "#ffc54b");
    bread.addColorStop(0.61, "#e79228");
    bread.addColorStop(0.86, "#bf6018");
    bread.addColorStop(1, "#913b0d");
    c.fillStyle = bread;
    c.fillRect(0, 0, 448, 448);
    c.save();
    c.translate(224, 224);
    c.rotate(0.779);
    for (let pass = 0; pass < 2; pass++) {
      c.rotate(pi / 2);
      for (let j = -4; j <= 4; j++) {
        for (let i = 0; i < 3; i++) {
          c.strokeStyle = ["#86401784", "#ffdf77e3", "#aa5c1d"][i];
          c.lineWidth = [13, 9, 3][i];
          c.beginPath();
          for (let y = -242; y <= 242; y += 6) {
            c.lineTo(63 * j + 12 + 3.4 * Math.sin(y * 0.07 + j) + 4 * (random() - 0.5) + i * 2, y);
          }
          c.stroke();
        }
      }
    }
    c.restore();
    for (let j = 0; j < 15086; j++) {
      c.fillStyle = j % 3 === 0 ? "#79331842" : "#fff1b239";
      c.fillRect(448 * random(), 448 * random(), 0.4 + random() * 3, 0.4 + random() * 3);
    }
  });
}
function crumbTexture() {
  const random = seed(17);
  return paint(320, 146, (c) => {
    c.fillStyle = "#ffe6ad";
    c.fillRect(0, 0, 320, 146);
    for (let j = 0; j < 3966; j++) {
      const x = 320 * random();
      const y = 146 * random();
      const r = 0.3 + random() ** 4 * 3.1;
      c.fillStyle = j % 3 === 0 ? "#9f641e4d" : "#fffde33d";
      c.beginPath();
      c.ellipse(x, y, r, r * 1.33, random() * pi, 0, tau);
      c.fill();
    }
    const base = c.createLinearGradient(0, 112, 0, 146);
    base.addColorStop(0, "#ffe8a000");
    base.addColorStop(1, "#87421db7");
    c.fillStyle = base;
    c.fillRect(0, 112, 320, 34);
  });
}

function grid(w: number, h: number, point: (s: number, t: number) => number[]) {
  const shape = new T.PlaneGeometry(1, 1, w, h);
  const { position, uv } = shape.attributes;
  for (let i = 0; i < position.count; i++) {
    const [x, y, z, u, v] = point(uv.getX(i), uv.getY(i));
    position.setXYZ(i, x, y, z);
    uv.setXY(i, u, v);
  }
  shape.computeVertexNormals();
  return shape;
}

const ease = (x: number, a: number, b: number) => T.MathUtils.smoothstep(x, a, b);

// All particles follow the physical crack. Releasing the key and resuming
// halfway through must neither restart the fall nor create extra crumbs.
function crumbs(dish: T.Object3D) {
  const random = seed(2434);
  const flakes = new T.InstancedMesh(new T.IcosahedronGeometry(1), enamel(0xffffff, 0.948), 45);
  const dots = Array.from({ length: flakes.count }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    const edge = random() * 0.115 - 0.057;
    const a = random() * tau;
    const radius = 0.067 + 0.024 * random();
    const start = 0.248 + random() * 0.395;
    const life = 0.143 + random() * 0.087;
    const height = 0.078 + 0.05 * Math.sin(start * 3.65);
    const x = i % 3 === 1 ? edge : Math.cos(a) * radius;
    const z = i % 3 === 1 ? 0.017 * random() - 0.008 : Math.sin(a) * radius;
    const width = 0.0014 + random() ** 3 * 0.0023;
    const floor = width * 0.48 + 0.0076 + Math.max(0, radius - 0.077) * 0.24 * (i % 3 === 1 ? 0 : 1);
    flakes.setColorAt(i, new T.Color([0xc5752b, 0xffca61, 0xe8a34a, 0xeec58e][i % 4]));
    return { side, edge, a, start, life, height, x, z, width, floor };
  });
  flakes.frustumCulled = false;
  flakes.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const particle = new T.Object3D();
  dish.add(flakes);
  return (p: number) => {
    flakes.visible = p > 0.248;
    if (!flakes.visible) return;
    dots.forEach(({ side, edge, a, start, life, height, x, z, width, floor }, i) => {
      const age = T.MathUtils.clamp((p - start) / life, 0, 1);
      const size = width * ease(age, 0, 0.09);
      const drift = 1 - (1 - age) ** 2;
      const y = height + (floor - height) * age * age + 0.016 * Math.sin(pi * age);
      particle.position.set(edge + (x - edge) * drift, y, side * 0.012 * (1 - drift) + z * drift);
      particle.scale.set(size * 1.42, size * 0.56, size);
      particle.rotation.set(2.18 * (1 - age), a, 2 * pi * age);
      particle.updateMatrix();
      flakes.setMatrixAt(i, particle.matrix);
    });
    flakes.instanceMatrix.needsUpdate = true;
  };
}

// The halves share a torn edge. The scored sugar lid and the soft crumb
// have separate profiles, so both are visible when looking along the tray.
export function pineappleBun(tray: T.Group) {
  const dish = new Pottery();
  saucer(dish, 0.108, jade);
  const platter = dish.bake(tray);
  platter.position.set(0.073, 0.021, 0.018);
  platter.rotation.y = 0.238;
  const shell = enamel(0xffffff, 0.521, sugarCrust());
  const crumb = enamel(0xffffff, 0.874, crumbTexture());
  shell.side = T.DoubleSide;
  crumb.side = T.DoubleSide;
  const shade = shadow(platter, 0.165, 0.155, 0.55);
  shade.position.y = 0.00845;
  const scatter = crumbs(platter);
  const halves: T.Group[] = [];
  const spread: T.Mesh[] = [];
  const broken = (s: number, h: number) => 0.0021 * Math.sin(34 * s + 1.5 * h) + 0.0012 * Math.cos(14 * h - 24 * s);
  for (const side of [-1, 1]) {
    const half = new T.Group();
    halves.push(half);
    platter.add(half);
    const lid = grid(32, 24, (s, t) => {
      const a = pi * s;
      const radius =
        t < 0.32
          ? 0.887 + 0.113 * Math.sin(((t / 0.32) * pi) / 2)
          : Math.cos(((t - 0.32) / 0.68) * pi * 0.499);
      const x = Math.cos(a) * radius;
      const z = Math.sin(a) * radius;
      const h = t < 0.32 ? t : 0.32 + 0.68 * Math.sin((((t - 0.32) / 0.68) * pi) / 2);
      const cut = Math.abs(z) < 0.09 ? broken(x, h) * (1 - Math.abs(z) / 0.09) : 0;
      const p = 0.68 * Math.sin(14 * x + 11 * z);
      const q = Math.cos(16 * z - 11 * x);
      const crack = (Math.abs(p) ** 5 + Math.abs(q) ** 12) * t;
      return [
        x * 0.065,
        h * 0.068 + 0.0011 * Math.sin(14 * s) * Math.sin(5 * t) - 0.0011 * crack,
        side * z * 0.063 + cut,
        0.5 + x * 0.5,
        0.5 + side * z * 0.5,
      ];
    });
    half.add(new T.Mesh(lid, shell));
    const inside = grid(45, 16, (s, t) => {
      const u = 2 * s - 1;
      const cap = 0.32 + 0.68 * Math.sqrt(1 - u * u);
      const low = 0.32 * (1 - Math.max(0, 1 - Math.max(0, Math.abs(u) - 0.887) ** 2 / 0.01277) ** 0.5);
      const h = low + t * (cap - low);
      return [0.065 * u, 0.068 * h, broken(u, h), s, h];
    });
    half.add(new T.Mesh(inside, crumb));
    const butter = new T.Mesh(new T.BoxGeometry(0.062, 0.008, 0.024), enamel(0xffdb72, 0.52));
    butter.position.set(0.004, 0.029, side * 0.007);
    butter.rotation.z = -0.047;
    half.add(butter);
    spread.push(butter);
  }

  let previous = -1;
  function draw(progress: number) {
    const p = T.MathUtils.clamp(progress, 0, 1);
    if (previous === p) return;
    previous = p;
    const pick = ease(p, 0.116, 0.436) * (1 - ease(p, 0.689, 0.976));
    const tear = ease(p, 0.28, 0.719);
    const pull = tear * (1 - ease(p, 0.78, 0.98));
    const release = ease(p, 0.787, 1);
    const lift = pick * 0.062;
    for (let i = 0; i < halves.length; i++) {
      const s = i ? 1 : -1;
      const half = halves[i];
      half.position.set(
        0.002 * s * release + 0.005 * pull * s,
        0.008 + lift + 0.003 * s * pick,
        s * (0.0113 * release + 0.032 * pull),
      );
      half.rotation.set(0.247 * pull * s, -0.098 * tear * s, 0.059 * s * pick);
      spread[i].scale.z = 0.63 + 0.37 * tear;
      spread[i].position.z = s * (0.012 - 0.005 * tear);
    }
    scatter(p);
    shade.material.opacity = 0.49 - 0.36 * pick;
  }
  return { halves, draw };
}
