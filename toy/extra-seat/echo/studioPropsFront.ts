import * as T from "three";
import { F, half, pi, print, tau, type StudioBuild } from "./studioBuild";
import { fern } from "./studioProps";
import { arch, hei, plate, proof, song, stock } from "./studioSigns";
import { apartment, compressor, conduit, drain, lantern, remnants, shutter, wire } from "./studioStreet";

const { old, brass, dark, teal, steel } = stock;

function marquee(b: StudioBuild) {
  const face = print(1320, 238, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#253b38");
    g.addColorStop(0.23, "#1c5046");
    g.addColorStop(1, "#103a37");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.lineWidth = 3;
    c.strokeStyle = "#c59755";
    c.strokeRect(12, 12, w - 24, h - 24);
    c.lineWidth = 1;
    c.strokeRect(18, 18, w - 36, h - 36);
    c.save();
    c.translate(153, 118);
    c.lineWidth = 6;
    c.beginPath();
    c.arc(0, 0, 69, 0, tau);
    c.stroke();
    for (let j = 0; j < 6; j++) {
      c.rotate(pi / 3);
      c.fillStyle = j % 2 ? "#d5a455" : "#fcdb8e";
      c.beginPath();
      c.moveTo(0, -59);
      c.lineTo(48, -30);
      c.lineTo(20, 8);
      c.lineTo(22, -16);
      c.closePath();
      c.fill();
    }
    c.restore();
    c.textAlign = "center";
    c.fillStyle = "#ffe6a8";
    c.shadowColor = "#ffae56";
    c.shadowBlur = 9;
    c.font = `bold 148px ${song}`;
    [..."光记照相馆"].forEach((letter, i) => c.fillText(letter, 349 + 200 * i, 158));
    c.shadowBlur = 0;
    c.fillStyle = "#dfb774";
    c.font = `24px ${hei}`;
    c.fillText("G U A N G   K E E     •     P H O T O    S T U D I O     /     一 九 八 四", 745, 206);
    for (let i = 0; i < 12072; i++) {
      const x = (((i * 1733) % 8597) * w) / 8597;
      const y = (((i * i * 33) % 2269) * h) / 2269;
      c.fillStyle = i % 4 === 2 ? "#f5d5aa1a" : "#18080924";
      c.fillRect(x, y, 1.32, 1);
    }
  });
  b.box(0, 3.1, -0.207, 5.195, 1, 0.29, 0x563420, F.wood);
  b.box(0, 3.1, -0.342, 5.092, 0.929, 0.07, brass, F.metal);
  b.panel(face, 0, 3.102, -0.379, 5.021, 0.893, pi);
  for (const x of [-2.042, 0, 2.042]) {
    b.rod([x, 3.61, -0.124], [x, 3.824, -0.632], 0.023, dark);
    b.rod([x, 3.824, -0.632], [x, 3.719, -0.912], 0.023, dark);
    b.cyl(x, 3.689, -0.888, 0.128, 0.114, old, F.metal, 0, -0.543, 0, true);
    b.cyl(x, 3.637, -0.857, 0.117, 0.011, 0xffe3a9, F.safe, 0, -0.543);
    b.glow(x, 3.602, -0.853, 1.314, 0.814, 0xffb96e, 0.49);
  }
  b.glow(0, 3.109, -0.692, 6.621, 2.673, 0xff9b3c, 0.164);
}

function shopWindow(b: StudioBuild, side: number, prints: T.Texture) {
  const x = 3.35 * side;
  b.box(x, 0.33, 0, 4.1, 0.66, 0.23, teal, F.tile);
  b.box(x, 0.653, 0, 4.1, 0.063, 0.415, old, F.wood);
  b.box(x, 3.388, 0, 4.1, 1.296, 0.254, 0x887357, F.plaster);
  b.box(x, 2.704, 0, 4.1, 0.131, 0.317, old, F.wood);
  for (let i = 0; i < 5; i++) {
    const u = x + (i - 2) * 0.989;
    b.box(u, 1.668, 0, 0.081, 2.025, 0.104, 0x593c23, F.wood);
    b.box(u, 1.672, -0.061, 0.023, 2.045, 0.036, brass, F.metal);
    if (i === 4) continue;
    const m = u + 0.4945;
    const color = [0x426058, 0x855331, 0x757656, 0x245054][(i + (side < 0 ? 0 : 2)) % 4];
    b.box(m, 2.451, 0, 0.91, 0.367, 0.021, color, F.glass);
    b.box(m, 2.451, -0.041, 0.237, 0.237, 0.042, brass, F.metal, 0, 0, pi / 4);
    b.box(m, 2.451, -0.064, 0.194, 0.194, 0.016, color, F.glass, 0, 0, pi / 4);
    if (side * m > 2.41) {
      const size = i % 2 ? 0.541 : 0.447;
      b.box(m, 0.734, -0.029, size + 0.085, 0.108, 0.293, old, F.wood);
      proof(b, prints, (i + (side > 0 ? 1 : 3)) % 6, m, 0.789 + size / 2, -0.048, size, pi);
    }
  }
  b.box(x, 2.247, 0, 4.049, 0.066, 0.113, old, F.wood);
  b.box(x, 2.182, 0, 3.92, 0.022, 0.053, 0xfabd69, F.bulb);
  // Grazing reflections move with the viewer. The glass remains clear at
  // the entrance so the kiosk and the portrait chair stay visible outside.
  const pane = new T.Mesh(
    new T.PlaneGeometry(4.008, 1.535),
    new T.ShaderMaterial({
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      vertexShader: `
      varying vec3 p;
      void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `
      varying vec3 p;
      void main(){
        vec3 v=normalize(cameraPosition-p);
        vec3 r=reflect(-v,vec3(0.,0.,1.));
        vec2 f=p.xy+r.xy*2.52/max(abs(r.z),.23);
        f.x=abs(f.x);
        float l=exp(-3.4*length(f-vec2(2.61,2.479)));
        float e=pow(1.-abs(r.z),2.);
        float bar=exp(-6.*abs(f.x-3.23))*step(f.y,3.7);
        vec3 tint=mix(vec3(.078,.172,.187),vec3(.687,.123,.067),l);
        gl_FragColor=vec4(tint,.103+e*.343+.28*bar+.561*l);
        #include <colorspace_fragment>
      }`,
    }),
  );
  pane.position.set(x, 1.455, -0.019);
  b.scene.add(pane);
}

function arcade(b: StudioBuild, prints: T.Texture) {
  b.box(0, 4.146, -2.409, 11.048, 0.25, 4.944, 0xada891, F.plaster);
  b.box(0, 3.362, 0, 2.61, 1.319, 0.254, 0x766046, F.wood);
  b.box(0, 2.563, 0, 2.606, 0.281, 0.131, teal, F.glass);
  arch(b, 0, 0, 2.6, 2.427, true);
  marquee(b);
  for (const side of [-1, 1]) {
    shopWindow(b, side, prints);
    const x = side * 2.84;
    b.box(x, 1.975, -2.51, 0.58, 4.002, 0.58, 0xb6b59e, F.plaster);
    b.box(x, 0.586, -2.51, 0.646, 1.172, 0.646, 0x24545a, F.tile);
    for (const [y, w, h] of [
      [0.126, 0.699, 0.252],
      [1.193, 0.696, 0.089],
      [3.399, 0.671, 0.131],
      [3.72, 0.92, 0.428],
      [3.959, 1.18, 0.106],
    ]) {
      b.box(x, y, -2.51, w, h, w, 0xbcb292, F.plaster);
    }
    b.box(x - side * 0.421, 3.502, -2.51, 0.26, 0.982, 0.496, 0xb9ad8a, F.plaster, 0, 0, side * 0.845);
    b.box(x, 3.823, -2.417, 0.571, 0.423, 4.84, 0x93856b, F.plaster);
    b.rod([x, 3.312, -2.533], [x - side * 0.819, 3.312, -2.533], 0.027, old);
    lantern(b, x - side * 0.717, 2.628, -2.533, 1.036, 3.312);
    const sign = side === 1 ? ["证 件 快 照", "24 小时   自助"] : ["胶 片 冲 印", "彩色   ·   黑白"];
    plate(b, sign[0], sign[1], side * 3.96, 3.113, -0.247, 2.061, 0.722, pi, "#842821", "#ffd69c");
    b.box(5.518 * side, 2.083, -2.54, 0.238, 4.169, 5.17, 0x776953, F.brick);
    shutter(b, side * 5.331, -2.394, 3.684, side > 0 ? 0x415344 : 0x554139);
    conduit(b, side, 5.27, -0.337, 4);
    b.box(side * 4.857, 0.271, -2.369, 0.831, 0.541, 2.681, old, F.wood);
    for (let i = 0; i < 13; i++) b.box(side * 4.441, 0.298, -3.563 + 0.198 * i, 0.021, 0.47, 0.186, 0x87563b, F.wood);
    for (const v of [-3.249, -2.417, -1.591]) fern(b, side * 4.824, 0.536, v, 0.836 + Math.cos(3 * v) * 0.194);
    b.rod([x, 1.632, -2.836], [x, 2.59, -2.836], 0.015, dark);
    const q = plate(b, "福", "", x, 1.835, -2.871, 0.426, 0.426, pi, "#9d2618", "#f3bc59");
    q.rotation.z = pi;
  }
  b.box(0, 3.92, -2.51, 10.8, 0.341, 0.506, 0xb5a884, F.plaster);
  b.box(0, 0.014, -0.886, 2.38, 0.028, 1.091, 0x7b3328, F.cloth);
  for (const x of [-1.129, 1.129]) b.box(x, 0.03, -0.886, 0.026, 0.011, 1.038, brass, F.cloth);
}

function lane(b: StudioBuild) {
  b.box(0, -0.119, -5.65, 11.07, 0.238, 11.3, 0x626e73, F.wet);
  for (const side of [-1, 1]) {
    const x = 3.211 * side;
    b.box(x, 6.053, -8.11, 0.222, 12.106, 6.781, side > 0 ? 0x72695c : 0x776859, F.brick);
    b.box(side * 4.239, 3.84, -4.839, 2.244, 7.68, 0.238, 0x665b4d, F.plaster);
    for (const z of [-6.296, -9.368]) {
      shutter(b, 3.049 * side, z, 2.603, side > 0 ? 0x385054 : 0x5c655b);
      for (let j = 0; j < 3; j++) apartment(b, side, 3.1, z, 1.98, 4.933 + j * 2.89, Math.sin(side * z + j) < -0.36 ? 0xc08952 : 0);
      b.box(side * 2.86, 3.459, z, 0.682, 0.219, 3.132, 0x7c7b6c, F.plaster, 0, 0, side * 0.161);
    }
    conduit(b, side, 3.043, -7.807, 12.1);
    conduit(b, side, 3.055, -4.863, 12.1);
    compressor(b, side, 3.09, -6.62 + 0.63 * side, side > 0 ? 6.396 : 5.963);
    b.box(side * 2.836, 2.868, -7.419, 0.382, 0.131, 1.478, dark, F.metal);
    b.box(side * 2.794, 2.79, -7.419, 0.207, 0.041, 1.34, 0xb3ecf3, F.safe);
    b.glow(side * 2.786, 2.756, -7.419, 2.082, 1.607, 0x7de6ff, 0.418);
    const name = side > 0 ? "成 记 五 金" : "丽 华 理 发";
    plate(b, name, "", 2.985 * side, 3.008, -5.877, 1.492, 0.386, -side * half, "#1c312b", "#b9986c");
    drain(b, side, 3.046, -8.01, 6.274);
    wire(b, [side * 3, 5.029, -10.271], [side * 3, 3.862, -4.008], 0.603, 0.019);
  }
  b.box(0, 7.954, -4.661, 10.87, 7.489, 0.283, 0x6b6c60, F.brick);
  for (const y of [5.719, 8.55]) {
    b.box(0, y - 0.922, -4.819, 9.982, 0.148, 0.343, 0x9c9882, F.plaster);
    for (const x of [-2.118, 0, 2.118]) {
      b.box(x, y, -4.839, 1.467, 1.696, 0.076, 0x313132, F.wood);
      b.box(x, y, -4.902, 1.37, 1.615, 0.026, x > 1 ? 0xb87b45 : 0x283335, x > 1 ? F.safe : F.glass);
      for (let i = -2; i <= 2; i++) b.box(x + i * 0.235, y, -4.955, 0.024, 1.653, 0.063, dark, F.metal);
      b.box(x, y + 0.41, -4.954, 1.443, 0.051, 0.064, old, F.wood);
    }
  }
  for (let j = 0; j < 5; j++) {
    wire(
      b,
      [-3.09, 5.056 + j * 0.138, -8.89 + j * 0.39],
      [3.09, 4.308 + j * 0.203, -6.864 + j * 0.303],
      0.65 + Math.sin(j) * 0.327,
    );
  }
  // The station just closed behind Lin. The way forward stays lit.
  b.box(0, 5.418, -11.35, 6.21, 10.86, 0.279, 0x665d56, F.tile);
  b.box(0, 1.197, -11.176, 4.929, 2.393, 0.104, 0x233232, F.glass);
  for (let j = 0; j < 19; j++) b.box(-2.358 + 0.261 * j, 1.201, -11.117, 0.038, 2.389, 0.071, steel, F.metal);
  for (const y of [0.088, 0.782, 2.28]) b.box(0, y, -11.083, 4.882, 0.068, 0.04, steel, F.metal);
  plate(
    b,
    "棠 下 站    B 口",
    "末班车已开出    /    明早 06 : 42 首班车",
    0,
    2.927,
    -11.09,
    3.998,
    0.837,
    0,
    "#113338",
    "#99c6c0",
  );
  remnants(b, 1.956, -5.343, 9);
}

function downpour(b: StudioBuild) {
  const n = 681;
  const attr = new Float32Array(n * 6);
  const geometry = new T.BufferGeometry();
  const position = new T.BufferAttribute(attr, 3).setUsage(T.DynamicDrawUsage);
  geometry.setAttribute("position", position);
  geometry.boundingSphere = new T.Sphere(new T.Vector3(0, 3.031, -7.831), 5.67);
  const drops = new T.LineSegments(
    geometry,
    new T.LineBasicMaterial({
      color: 0x94c6d4,
      transparent: true,
      opacity: 0.238,
      depthWrite: false,
    }),
  );
  b.scene.add(drops);
  b.animate((t, stage) => {
    drops.visible = stage < 8;
    if (!drops.visible) return;
    for (let i = 0; i < n; i++) {
      const x = ((i * 0.8297) % 5.94) - 2.97;
      const y = 6.2 - ((i * 8.2247 + t * (5.67 + (i % 31) * 0.047)) % 6.44);
      const z = -4.767 - ((i * 3.17153) % 6.331);
      const u = x + 0.078 * y;
      position.setXYZ(i * 2, u, y, z);
      position.setXYZ(i * 2 + 1, u + 0.008, y + 0.083 + (i % 11) * 0.0044, z + 0.003);
    }
    position.needsUpdate = true;
  });
}

export function frontage(b: StudioBuild, prints: T.Texture) {
  lane(b);
  arcade(b, prints);
  downpour(b);
  b.finish("光记 · 骑楼雨巷");
}
