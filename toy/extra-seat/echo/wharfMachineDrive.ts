import * as T from "three";
// eslint-disable-next-line import/extensions
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { paint, pi } from "./art";
import { half, shell, steel, type Room } from "./hoursKit";

const tau = 2 * pi;
const brass = 0xd5a055;
const alloy = 0xbab69f;
const iron = 0x222c2e;
const spindle = 7.855;
// Keep the lower alignment ring visible even when walking right up to
// the take-up spool. The nearest point on the rear plate is z = 7.835.
export const reelHeight = 1.47;
const reelScale = 0.883;
type Axle = { x: number; y: number; r: number };

// Procedural reflections come from the lamphouse and the sky. The spokes
// rotate under the fixed highlights.
function finish(power: { value: number }) {
  return new T.ShaderMaterial({
    vertexColors: true,
    uniforms: { power },
    vertexShader: `
      varying vec3 tint,N,P;
      void main(){
        tint=color;
        N=normalize((vec4(normalMatrix*normal,0.)*viewMatrix).xyz);
        P=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
      }`,
    fragmentShader: `
      varying vec3 tint,N,P;
      uniform float power;
      void main(){
        vec3 n=normalize(N);
        vec3 ray=reflect(normalize(P-cameraPosition),n);
        float light=clamp(dot(n,normalize(vec3(-.45,.9,-.4))),0.,1.);
        vec3 c=tint*(vec3(.40,.44,.47)+vec3(.71,.67,.48)*light);
        c+=pow(max(0.,dot(ray,normalize(vec3(-.23,.88,-.42)))),41.)*vec3(.33,.48,.62);
        c+=vec3(.83,.43,.19)*(.33+.67*power)*pow(max(0.,dot(ray,normalize(vec3(.4,.16,.78)))),29.);
        c*=.98+.017*cos(709.*P.y+32.*P.x);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  });
}

// One draw per axle. Front and back plates have real openings through to
// the film winding, and the bearing remains stationary behind the hub.
function batch() {
  const parts: T.BufferGeometry[] = [];
  function add(geo: T.BufferGeometry, tone: number) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const { count } = g.attributes.position;
    const values = new Float32Array(count * 3);
    const tint = new T.Color(tone);
    for (let j = 0; j < count; j++) tint.toArray(values, j * 3);
    g.setAttribute("color", new T.BufferAttribute(values, 3));
    parts.push(g);
  }
  function disk(r: number, d: number, z: number, c: number, n = 38) {
    add(new T.CylinderGeometry(r, r, d, n).rotateX(half).translate(0, 0, z), c);
  }
  function rim(r: number, z: number, d: number, c: number) {
    add(new T.TorusGeometry(r, d, 5, 48).translate(0, 0, z), c);
  }
  function bake() {
    const geometry = mergeGeometries(parts);
    for (const part of parts) part.dispose();
    return geometry;
  }
  return { add, disk, rim, bake };
}

function reel(r: number, metal: number) {
  const f = batch();
  const plate = new T.Shape();
  plate.absarc(0, 0, 0.17, 0, tau, false);
  for (let i = 0; i < 6; i++) {
    const hole = new T.Path();
    const a = (tau * i) / 6;
    hole.absarc(0.098 * Math.cos(a), 0.098 * Math.sin(a), 0.0415, 0, tau, true);
    plate.holes.push(hole);
  }
  const sidewall = new T.ExtrudeGeometry(plate, {
    depth: 0.003,
    curveSegments: 9,
    bevelEnabled: true,
    bevelThickness: 0.001,
    bevelSize: 0.0013,
    bevelSegments: 1,
  });
  for (const s of [-1, 1]) {
    f.add(sidewall.clone().translate(0, 0, 0.017 * s - 0.0015), metal);
    f.rim(0.165, 0.019 * s, 0.0018, alloy);
  }
  sidewall.dispose();
  f.disk(r, 0.023, 0, 0x3c241e, 64);
  for (let i = 0; i < 7; i++) f.rim(r - 0.004 * i, -0.0117, 0.00072, i % 2 ? 0x6e4230 : 0x291b19);
  f.disk(0.055, 0.028, 0, iron);
  f.disk(0.043, 0.044, 0, brass);
  f.disk(0.036, 0.049, 0, iron);
  f.disk(0.024, 0.053, 0, alloy);
  f.disk(0.013, 0.064, 0, brass);
  f.add(new T.BoxGeometry(0.018, 0.003, 0.002).translate(0, 0, -0.0324), 0x362318);
  for (let i = 0; i < 6; i++) {
    const a = pi / 6 + (tau * i) / 6;
    f.add(new T.BoxGeometry(0.084, 0.006, 0.003).translate(0.098, 0, -0.0195).rotateZ(a), alloy);
    f.add(
      new T.CylinderGeometry(0.005, 0.005, 0.004, 9).rotateX(half).translate(0.049, 0, -0.021).rotateZ(a),
      iron,
    );
  }
  f.add(new T.BoxGeometry(0.024, 0.009, 0.0028).translate(0.151, 0, -0.0203), 0xe95122);
  return f.bake();
}

function gear(r: number, n: number, c: number) {
  const f = batch();
  f.disk(r - 0.0038, 0.013, 0, c, 36);
  for (let j = 0; j < n; j++) {
    const a = (j * tau) / n;
    f.add(new T.BoxGeometry(0.0067, 0.005, 0.014).translate(r - 0.0008, 0, 0).rotateZ(a), c);
  }
  for (let j = 0; j < 5; j++) {
    const a = (j * tau) / 5;
    f.add(
      new T.CylinderGeometry(r * 0.13, r * 0.13, 0.002, 11)
        .rotateX(half)
        .translate(r * 0.57, 0, -0.0069)
        .rotateZ(a),
      iron,
    );
  }
  f.disk(0.01, 0.019, 0, iron);
  f.disk(0.007, 0.026, 0, alloy);
  f.add(new T.BoxGeometry(0.009, 0.0018, 0.0011).translate(0, 0, -0.013), iron);
  return f.bake();
}

function roller() {
  const f = batch();
  f.disk(0.022, 0.034, 0, iron);
  f.disk(0.026, 0.004, -0.017, alloy);
  f.disk(0.015, 0.01, -0.022, iron);
  f.disk(0.009, 0.013, -0.026, brass);
  f.add(new T.BoxGeometry(0.013, 0.003, 0.0018).translate(0.012, 0, -0.021), 0x9f3522);
  return f.bake();
}

function perforations() {
  const tex = paint(512, 80, (c, w, h) => {
    c.fillStyle = "#381c11";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) {
      c.fillStyle = i % 2 ? "#be7641" : "#935330";
      c.fillRect(i * 64 + 4, 26, 56, 47);
      c.fillStyle = "#ffe1a3";
      c.fillRect(i * 64 + 23, 6, 18, 14);
    }
    c.fillStyle = "#f9ce83";
    c.fillRect(0, 0, w, 3);
  });
  tex.wrapS = T.RepeatWrapping;
  return tex;
}

function leader(k: Room, path: Axle[]) {
  const pos: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  let film = 0;
  for (let i = 1; i < path.length; i++) {
    // External tangent for two unequal film radii.
    const a = path[i - 1];
    const b = path[i];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.hypot(dx, dy);
    const delta = (a.r - b.r) / dist;
    const q = Math.sqrt(1 - delta * delta);
    const nx = (dx * delta + dy * q) / dist;
    const ny = (dy * delta - dx * q) / dist;
    const offset = pos.length / 3;
    for (const c of [a, b]) {
      if (c === b) film += dist * q;
      for (const s of [0, 1]) {
        const radius = c.r + 0.011 * (s - 0.5);
        pos.push(c.x + nx * radius, c.y + ny * radius, spindle);
        uv.push(film / 0.074, s);
      }
    }
    for (const j of [0, 1, 2, 1, 3, 2]) index.push(offset + j);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  const tape = perforations();
  const surface = new T.Mesh(g, new T.MeshBasicMaterial({ map: tape, side: T.DoubleSide }));
  k.root.add(surface);
  return tape;
}

function controls(k: Room, steelwork: T.Material) {
  const gauge = paint(464, 249, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#a78457");
    g.addColorStop(0.35, "#f7dfad");
    g.addColorStop(1, "#c89e64");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.translate(w / 2, 220);
    c.textAlign = "center";
    for (let i = 0; i <= 30; i++) {
      c.save();
      c.rotate((i - 15) * 0.054);
      c.fillStyle = i > 22 ? "#8b2515" : "#382719";
      c.fillRect(-2, -192, 4, i % 5 ? 12 : 26);
      if (i % 5 === 0) {
        c.font = "bold 25px Georgia";
        c.fillText(String(i), 0, -135);
      }
      c.restore();
    }
    c.fillStyle = "#39221c";
    c.font = "bold 36px SimSun,serif";
    c.fillText("片 速", 0, -63);
  });
  k.box(0.43, 1.077, 7.882, 0.187, 0.103, 0.018, iron, steel);
  k.sheet(0.43, 1.077, 7.869, 0.176, 0.092, gauge);
  k.cyl(0.43, 1.044, 7.861, 0.01, 0.009, brass, steel, half);
  const needle = new T.Mesh(
    new T.BoxGeometry(0.0024, 0.066, 0.002).translate(0, 0.033, 0),
    new T.MeshBasicMaterial({ color: 0x8a2512 }),
  );
  needle.position.set(0.43, 1.044, 7.864);
  k.root.add(needle);
  k.cyl(0.266, 1.072, 7.882, 0.043, 0.021, iron, steel, half);
  k.cyl(0.266, 1.072, 7.868, 0.036, 0.016, brass, steel, half);
  k.cyl(0.266, 1.072, 7.856, 0.024, 0.018, iron, steel, half);
  const toggle = batch();
  toggle.disk(0.009, 0.057, -0.027, alloy);
  toggle.disk(0.018, 0.035, -0.064, brass);
  toggle.disk(0.013, 0.004, -0.083, 0x8a2115);
  const lever = new T.Mesh(toggle.bake(), steelwork);
  lever.position.set(0.266, 1.072, 7.851);
  k.root.add(lever);
  const bulb = new T.MeshBasicMaterial({ color: 0x712907 });
  k.cyl(0.548, 1.073, 7.882, 0.023, 0.023, brass, steel, half);
  const light = new T.Mesh(new T.SphereGeometry(0.018, 18, 10), bulb);
  light.position.set(0.548, 1.073, 7.867);
  k.root.add(light);
  const glow = k.glow(0.548, 1.073, 7.823, 0.307, 0.257, 0xff9737, 0);
  const glass = new T.Mesh(new T.CircleGeometry(0.062, 42), new T.MeshBasicMaterial({ color: 0x283836 }));
  glass.position.set(0.43, 1.26, 8.61);
  k.root.add(glass);
  const cold = new T.Color(0x571913);
  const warm = new T.Color(0xffda74);
  const closed = new T.Color(0x273734);
  const open = new T.Color(0xfff4d3);
  return (t: number, rpm: number, intensity: number) => {
    bulb.color.copy(cold).lerp(warm, intensity);
    glass.material.color.copy(closed).lerp(open, intensity);
    glow.visible = intensity > 0.004;
    glow.material.opacity = intensity * 0.36;
    needle.rotation.z = -0.78 + rpm * (1.31 + 0.028 * Math.sin(t * 23.6) + 0.042 * Math.cos(t * 8.73));
    lever.rotation.x = -0.63 + 1.15 * Math.min(1, Math.max(rpm * 1.44, intensity));
  };
}

export function transmission(k: Room) {
  const power = { value: 0 };
  const material = finish(power);
  const ui = controls(k, material);
  const path: Axle[] = [
    { x: 0.282, y: reelHeight, r: 0.131 * reelScale },
    { x: 0.2, y: 1.262, r: 0.022 },
    { x: 0.305, y: 1.205, r: 0.022 },
    { x: 0.561, y: 1.205, r: 0.022 },
    { x: 0.694, y: 1.265, r: 0.022 },
    { x: 0.67, y: reelHeight, r: 0.081 * reelScale },
  ];
  const film = leader(k, path);
  const guide = roller();
  const drums = path.map(({ x, y, r }, i) => {
    const full = i === 0 || i === 5;
    const wheel = new T.Mesh(full ? reel(r / reelScale, i === 0 ? alloy : 0x989c90) : guide, material);
    if (full) wheel.scale.set(reelScale, reelScale, 1);
    wheel.position.set(x, y, spindle);
    k.root.add(wheel);
    if (!full) {
      k.cyl(x, y, 7.889, 0.011, 0.048, brass, steel, half);
      k.cyl(x, y, 7.898, 0.031, 0.017, iron, shell, half);
    }
    return { wheel, r, start: i * 0.383 };
  });
  const drive = new T.Mesh(gear(0.036, 18, brass), material);
  const second = new T.Mesh(gear(0.024, 12, alloy), material);
  drive.position.set(0.398, 1.237, 7.866);
  second.position.set(0.458, 1.237, 7.866);
  k.root.add(drive, second);
  for (const g of [drive, second]) {
    k.cyl(g.position.x, 1.237, 7.89, 0.009, 0.043, iron, steel, half);
    k.cyl(g.position.x, 1.237, 7.895, 0.029, 0.016, iron, shell, half);
  }
  k.box(0.429, 1.184, 7.882, 0.201, 0.025, 0.017, 0x241812, steel);
  k.box(0.429, 1.179, 7.878, 0.16, 0.023, 0.012, 0x93642c, steel);
  let previous = 0;
  let length = 0;
  return (time: number, speed: number, light: number) => {
    const rpm = T.MathUtils.clamp(speed, 0, 1);
    power.value = T.MathUtils.clamp(light, 0, 1);
    if (time < previous) length = 0;
    else length += 0.102 * (time - previous) * rpm;
    previous = time;
    // Integrate film travel rather than multiplying game time by rpm.
    // A stopped motor must hold all six bearings at their current angles.
    for (const { wheel, r, start } of drums) wheel.rotation.z = start + length / r;
    drive.rotation.z = length / 0.036;
    second.rotation.z = pi / 12 - length / 0.024;
    film.offset.x = -((length / 0.074) % 1);
    ui(time, rpm, power.value);
  };
}

export function spareReel(k: Room, x: number, y: number, z: number) {
  const spare = new T.Mesh(reel(0.139, alloy), finish({ value: 0 }));
  spare.scale.setScalar(0.823);
  spare.rotation.x = half;
  spare.position.set(x, y, z);
  k.root.add(spare);
}
