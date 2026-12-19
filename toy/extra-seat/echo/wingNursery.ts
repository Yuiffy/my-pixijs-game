import * as T from "three";
import {
  ball,
  box,
  bright,
  glow,
  half,
  label,
  line,
  paint,
  pi,
  piece,
  plane,
  pool,
  scene,
  shadow,
  tube,
} from "./art";
import type { Play } from "./play";
import { cotPath } from "./sidePlan";
import { clamp } from "./plan";

const y = -7.2;
const birch = 0xc79a65;
const oak = 0x734636;
const plush = 0xf7c992;
const teal = 0x568989;
const rust = 0xb84132;
const blue = 0x34546e;
const sand = 0xf2ddbe;
const curtain = 0xcb8458;

function star(
  c: CanvasRenderingContext2D,
  x: number,
  h: number,
  r: number,
  tilt = 0,
) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = tilt + (i * pi) / 5;
    const d = i % 2 ? 0.46 * r : r;
    c.lineTo(x + Math.sin(a) * d, h - Math.cos(a) * d);
  }
  c.closePath();
  c.fill();
}
function picture() {
  const print = paint(1024, 448, (c, w, h) => {
    const grad = c.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#142e4c");
    grad.addColorStop(1, "#628888");
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i++) {
      c.fillStyle = i % 3 ? "#efd8a1" : "#b6cfbb";
      star(
        c,
        (67 + i * 129.1) % w,
        (41 + i * 79.3) % (h - 110),
        4 + (i % 4) * 3,
        i * 0.6,
      );
    }
    c.fillStyle = "#fff3c6";
    c.beginPath();
    c.arc(696, 142, 103, 0, 2 * pi);
    c.fill();
    for (let i = 0; i < 3; i++) {
      c.fillStyle = ["#395364", "#2a4650", "#1d3343"][i];
      c.beginPath();
      c.moveTo(0, h);
      for (let a = 0; a <= w; a += 4) c.lineTo(
          a,
          h -
            118 +
            i * 44 +
            Math.sin(a * 0.009 + i * 1.3) * 38 +
            Math.cos(a * 0.005) * 36,
        );
      c.lineTo(w, h);
      c.fill();
    }
    for (const [x, v, r, tilt] of [
      [546, 281, 26, 0.26],
      [637, 296, 19, 0.81],
    ]) {
      c.save();
      c.translate(x, v);
      c.rotate(0.11);
      c.fillStyle = "#ebd4ae";
      const oval = (u: number, b: number, s: number, t: number, a = 0) => {
        c.beginPath();
        c.ellipse(u, b, r * s, r * t, a, 0, 2 * pi);
        c.fill();
      };
      oval(0, 0, 1.24, 1.63);
      oval(4, -r * 1.98, 1.17, 1.05);
      oval(-r * 1.22, 19, 0.52, 0.49);
      for (const dir of [-1, 1]) oval(dir * r * 0.63, -r * 3.44, 0.36, 1.29, dir * tilt);
      c.fillStyle = "#b35141";
      oval(0, -r, 1.21, 0.28);
      c.restore();
    }
    c.fillStyle = "#f9e5c1";
    c.font = "64px KaiTi, SimSun";
    c.fillText("月亮睡了", 58, 129);
    c.font = "34px KaiTi, SimSun";
    c.fillText("我再抱你走一圈", 67, 195);
    for (let i = 0; i < 4200; i++) {
      c.fillStyle = i % 2 ? "#c4bea119" : "#43312114";
      c.fillRect((i * 243.71) % w, (i * 12.51) % h, 2, 2);
    }
  });
  const m = new T.MeshBasicMaterial({ map: print, color: 0xe3bd88 });
  box(18.71, y + 1.87, 135.39, 2.99, 1.373, 0.075, oak, 2);
  plane(m, 18.71, y + 1.87, 135.34, 2.89, 1.265, pi);
  box(24.37, y + 1.991, 145.777, 3.171, 1.46, 0.077, oak, 2);
  plane(m, 24.37, y + 1.991, 145.728, 3.073, 1.352, pi);
}
function crib() {
  const x = 19.47;
  const z = 134.34;
  shadow(x, z, 3.4, 2.18);
  for (const k of [-1, 1]) {
    for (const j of [-1, 1]) {
      const u = x + k * 1.017;
      const v = z + j * 0.573;
      tube(u, y + 0.048, v, u, y + 1.077, v, 0.049, birch);
      ball(u, y + 1.083, v, 0.135, 0.137, 0.135, oak);
      ball(u, y + 0.074, v, 0.126, 0.143, 0.144, oak);
    }
    tube(
      x + k * 1.017,
      y + 1.044,
      z - 0.578,
      x + k * 1.017,
      y + 1.044,
      z + 0.578,
      0.038,
      birch,
    );
    for (let i = 0; i < 9; i++) tube(
        x + k * 1.017,
        y + 0.436,
        z - 0.487 + 0.12 * i,
        x + k * 1.017,
        y + 1.035,
        z - 0.487 + 0.12 * i,
        0.018,
        birch,
      );
    const top = k < 0 ? 0.742 : 1.014;
    for (const h of [0.347, 0.47, top]) box(x, y + h, z + k * 0.571, 2.054, 0.071, 0.064, birch, 2);
    for (let i = 0; i < 16; i++) {
      const u = x - 0.934 + 0.124 * i;
      tube(u, y + 0.37, z + k * 0.575, u, y + top, z + k * 0.575, 0.019, birch);
    }
  }
  box(x, y + 0.414, z, 2.03, 0.11, 1.122, oak, 2);
  box(x, y + 0.524, z, 1.958, 0.152, 1.045, 0xebb99a, 0);
  ball(x + 0.57, y + 0.618, z + 0.07, 0.623, 0.212, 0.932, 0xefdaca);
  ball(x - 0.52, y + 0.619, z - 0.011, 0.977, 0.176, 1.021, teal);
  for (let i = 0; i < 9; i++) ball(
      x - 0.899 + i * 0.104,
      y + 0.671,
      z + 0.051,
      0.12,
      0.101,
      1,
      i % 2 ? 0x6da19d : 0x65958f,
    );
  tube(x + 0.95, y + 1.023, z + 0.56, x + 0.95, y + 2.26, z + 0.56, 0.018, oak);
  line(
    [
      [x + 0.95, y + 2.22, z + 0.56],
      [x + 0.82, y + 2.39, z + 0.45],
      [x + 0.293, y + 2.414, z + 0.075],
      [x + 0.29, y + 2.256, z + 0.05],
    ],
    0.024,
    birch,
  );
  const mobile = new T.Group();
  mobile.position.set(x + 0.29, y + 2.251, z + 0.05);
  scene.add(mobile);
  for (let i = 0; i < 3; i++) {
    const arm = new T.Group();
    mobile.add(arm);
    arm.rotation.y = (i * 2 * pi) / 3;
    const len = 0.391 + i * 0.122;
    piece(arm, bright(birch), 0.181, 0, 0, 0.39, 0.013, 0.013);
    piece(arm, bright(oak), 0.35, -len / 2, 0, 0.005, len, 0.005);
    for (let j = 0; j < 3; j++) piece(
        arm,
        bright([0xe7bf63, 0x78a3a8, 0xc25c42][i]),
        0.35 + 0.053 * (j - 1),
        -len + (j % 2) * 0.032,
        0,
        0.122,
        0.123,
        0.072,
        1,
      );
  }
  label(
    x - 0.47,
    y + 0.618,
    z - 0.615,
    0.626,
    0.198,
    pi,
    "周 宁    ·    小班",
    "",
    "#f1cf9a",
    "#77492e",
    0.04,
  );
  return mobile;
}
function bedding() {
  const x = 24.08;
  const z = 141.85;
  shadow(x, z, 4.2, 2.54);
  for (const s of [-1, 1]) {
    for (const k of [-1, 1]) box(x + s * 1.3, y + 0.209, z + k * 0.712, 0.108, 0.413, 0.103, oak, 2);
    box(x + s * 1.366, y + 0.603, z, 0.072, 0.781, 1.578, birch, 2);
    box(x + s * 1.368, y + 0.988, z, 0.087, 0.065, 1.602, oak, 2);
  }
  box(x, y + 0.352, z, 2.741, 0.167, 1.551, oak, 2);
  box(x, y + 0.513, z, 2.662, 0.263, 1.484, 0xefd5aa, 0);
  ball(x + 0.791, y + 0.688, z, 0.842, 0.237, 1.376, sand);
  const cloth = new T.PlaneGeometry(2.074, 1.978, 58, 68);
  const attr = cloth.attributes.position;
  const cols = [];
  for (let i = 0; i < attr.count; i++) {
    const u = attr.getX(i);
    const v = attr.getY(i);
    const hang = Math.max(0, Math.abs(v) - 0.68);
    const creases =
      0.012 * Math.sin(u * 22.8 + Math.sin(8 * v)) +
      0.009 * Math.cos(v * 15.2 - u * 3);
    const edge = 0.044 * Math.exp(-(((u - 0.88) * 13) ** 2));
    const pillow = 0.088 * Math.exp(-(u * u * 3 + v * v * 4.6));
    attr.setXYZ(
      i,
      u,
      pillow + 0.728 + edge - hang * 0.91 + creases,
      -Math.sign(v) *
        (Math.min(Math.abs(v), 0.68) + hang * 0.49 + creases * 0.48),
    );
    const shade = clamp(
      0.69 + creases * 6.87 - 0.98 * hang - 0.054 * Math.cos(u * 3),
      0.2,
      1,
    );
    cols.push(shade, shade * 0.887, shade * 0.8);
  }
  cloth.setAttribute("color", new T.Float32BufferAttribute(cols, 3));
  cloth.computeVertexNormals();
  const quilt = paint(512, 512, (c, w, h) => {
    c.fillStyle = "#487975";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 10; i++) for (let j = 0; j < 11; j++) {
        const a = i * 52;
        const b = j * 52;
        c.fillStyle = (i + j) % 2 ? "#1f545b64" : "#ffb98045";
        c.fillRect(a, b, 52, 52);
        c.fillStyle = "#e6c283";
        star(c, a + 26, b + 26, (i + j) % 3 ? 6 : 14, 0.45 * j);
        c.fillStyle = "#fff3";
        for (let k = 0; k < 52; k += 6) {
          c.fillRect(a + k, b, 3, 1);
          c.fillRect(a, b + k, 1, 3);
        }
      }
    c.fillStyle = "#d8c49e";
    c.fillRect(481, 0, 31, h);
    c.fillStyle = "#8f4032";
    c.fillRect(492, 0, 4, h);
  });
  const quiltMesh = new T.Mesh(
    cloth,
    new T.MeshBasicMaterial({
      map: quilt,
      vertexColors: true,
      side: T.DoubleSide,
    }),
  );
  quiltMesh.position.set(x - 0.264, y, z);
  scene.add(quiltMesh);
  return quiltMesh;
}
function decorations() {
  for (const [x, z, w] of [
    [20.19, 128.74, 4.23],
    [24.45, 145.09, 4.91],
  ]) {
    const side = z < 134 ? 1 : -1;
    box(x, y + 0.639, z - 0.354 * side, w, 1.276, 0.092, oak, 2);
    for (let i = 0; i < 3; i++) box(x, y + 0.071 + i * 0.592, z, w, 0.093, 0.864, birch, 2);
    for (let i = 0; i <= 5; i++) box(x - w / 2 + (i * w) / 5, y + 0.62, z, 0.071, 1.24, 0.812, birch, 2);
    for (let i = 0; i < 5; i++) {
      const u = x - w * 0.4 + (i * w) / 5;
      const color = [teal, rust, blue, curtain, 0x8e7352][i];
      box(u, y + 0.324, z, w / 5 - 0.123, 0.389, 0.779, color, 0);
      box(u, y + 0.381, z + side * 0.393, 0.142, 0.041, 0.013, oak);
      if (i % 2 === 0) {
        for (let j = 0; j < 6; j++) {
          const h = 0.272 + 0.18 * Math.abs(Math.cos(j * 0.91));
          const v = u - 0.289 + j * 0.102;
          box(
            v,
            y + 0.709 + h / 2,
            z,
            0.095,
            h,
            0.63,
            [teal, rust, blue, plush][(i + j) % 4],
          );
          box(v, y + 0.782, z + side * 0.318, 0.093, 0.028, 0.007, plush);
        }
      } else for (let j = 0; j < 3; j++) {
          ball(
            u + (j - 1) * 0.21,
            y + 0.846 + (j % 2) * 0.22,
            z,
            0.283,
            0.267,
            0.277,
            [teal, rust, plush][j],
          );
        }
    }
  }
  box(26.51, y + 1.15, 130.41, 1.079, 2.299, 3.781, oak, 2);
  for (let i = 0; i < 4; i++) {
    const z = 129.02 + i * 0.929;
    box(25.962, y + 1.184, z, 0.091, 2.169, 0.911, 0xd4bc90, 2);
    box(25.902, y + 1.199, z, 0.052, 0.089, 0.871, rust, 2);
    ball(
      25.87,
      y + 1.28,
      z + (i % 2 ? -0.328 : 0.328),
      0.117,
      0.092,
      0.113,
      oak,
    );
  }
  for (const [x, z, n] of [
    [16.391, 129.64, 1],
    [16.31, 137.16, 2],
  ]) {
    box(x, y + 0.291, z, 1.18, 0.48, n * 1.13, oak, 2);
    box(x - 0.494, y + 0.665, z, 0.39, 0.979, n * 1.16, teal, 0, 0, 0.067);
    for (let i = 0; i < n; i++) {
      const v = z + (i - (n - 1) / 2) * 1.131;
      box(x + 0.102, y + 0.557, v, 0.954, 0.272, 1.116, 0x74a199, 0);
      ball(x - 0.196, y + 0.858, v, 0.329, 0.681, 0.991, i ? rust : curtain);
    }
    for (const s of [-1, 1]) box(x, y + 0.629, z + s * n * 0.59, 1.241, 0.314, 0.146, birch, 2);
  }
  const color = [teal, 0x955141, plush, curtain];
  for (let j = 0; j < 5; j++) {
    const cols = j % 2 ? 3 : 4;
    for (let i = 0; i < cols; i++) box(
        26.23 + (i - (cols - 1) / 2) * 0.403,
        y + 0.119 + j * 0.188,
        139.49 + Math.cos(i * 3) * 0.23,
        0.39,
        0.19,
        1.307,
        color[(i + j) % 4],
        0,
      );
  }
  for (let i = 0; i < 3; i++) tube(
      26.23,
      y + 0.821 + i * 0.094,
      139.489,
      26.23,
      y + 0.922 + i * 0.094,
      139.489,
      0.483 - i * 0.138,
      [oak, teal, curtain][i],
    );
  ball(26.23, y + 1.208, 139.489, 0.287, 0.311, 0.282, rust);
  tube(22.14, y + 0.022, 134.47, 22.14, y + 1.54, 134.47, 0.057, oak);
  tube(22.14, y + 0.018, 134.47, 22.14, y + 0.16, 134.47, 0.405, birch);
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * pi) / 5;
    const h = y + 1.1 + (i % 3) * 0.24;
    const x = 22.14 + 0.213 * Math.sin(a);
    const z = 134.47 + 0.199 * Math.cos(a);
    tube(22.14, h - 0.43, 134.47, x, h, z, 0.027, oak);
    ball(x, h, z, 0.415, 0.373, 0.413, i % 3 ? teal : curtain);
  }
  // The niche behind the partition is a private nursing nook.
  for (let i = 0; i < 10; i++) {
    const x = 17.57 + i * 0.185;
    box(
      x,
      y + 1.418,
      142.58 + 0.037 * Math.sin(3 * i),
      0.197,
      2.602,
      0.06,
      i % 2 ? 0xb26a4d : 0xd28758,
      0,
      i % 2 ? 0.348 : -0.348,
    );
  }
  label(
    17.73,
    y + 1.53,
    142.344,
    2.02,
    0.565,
    pi,
    "请 轻 声",
    "睡着了再走",
    "#9d502f",
    "#fff1b9",
  );
  label(
    17.32,
    y + 1.45,
    135.592,
    2.35,
    0.611,
    0,
    "月亮班  ·  午睡中",
    "走廊里请慢慢走",
    "#305955",
    "#f1d9a9",
  );
  picture();
}
function nightlight() {
  const texture = paint(384, 384, (c, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const grad = c.createRadialGradient(cx, cy, 40, cx, cy, 190);
    grad.addColorStop(0, "#fff5bd9e");
    grad.addColorStop(1, "#fff3b100");
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#ffeab7";
    star(c, cx, cy, 97, 0.13);
    c.strokeStyle = "#fff7f2";
    c.lineWidth = 4;
    c.lineJoin = "round";
    c.stroke();
    c.strokeStyle = "#ffeb95b6";
    c.setLineDash([4, 17]);
    c.beginPath();
    c.arc(cx, cy, 128, 0, pi * 2);
    c.stroke();
    for (let i = 0; i < 11; i++) star(
        c,
        cx + 149 * Math.sin(i * 0.571),
        cy + 149 * Math.cos(i * 0.571),
        i % 2 ? 6 : 12,
        i,
      );
  });
  const drops = cotPath.map(({ x, z }, i) => {
    const mat = new T.MeshBasicMaterial({
      map: texture,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    });
    const beam = plane(mat, x, y + 0.024, z, 2.136, 2.136, 0, 0.23 * i, -half);
    const cloud = glow(x, y + 0.157, z, 0xffc470, 1.73, 0.76, 0.24);
    const seed = glow(x, y + 0.2, z, 0xffde9c, 0.16, 0.16, 0.42);
    const dot = piece(
      scene,
      bright(0xffdaa5),
      x,
      y + 2.651,
      z,
      0.18,
      0.098,
      0.18,
      2,
    );
    tube(x, y + 2.659, z, x, y + 2.998, z, 0.038, oak);
    tube(x, y + 2.702, z, x, y + 2.839, z, 0.114, oak);
    pool(x, y + 2.42, z, 0xffc770, 2.42, 3.98);
    return { beam, cloud, dot, seed, mat };
  });
  for (const [x, z] of [
    [17.26, 131.96],
    [24.37, 130.19],
    [17.89, 138.79],
    [23.44, 142.46],
    [25.18, 137.53],
    [19.47, 143.84],
  ]) {
    tube(x, y + 2.34, z, x, y + 3.012, z, 0.012, oak);
    piece(scene, bright(0xe9ac73), x, y + 2.38, z, 0.57, 0.538, 0.57, 1);
    glow(x, y + 2.327, z, 0xffbb76, 2.4, 2.4, 0.41);
    pool(x, y + 2.053, z, 0xffcb8f, 3.83, 5.73);
    for (let i = 0; i < 11; i++) {
      const h = (i - 5) * 0.041;
      const r = Math.sqrt(0.082 - h * h);
      tube(x, y + 2.377 + h, z, x, y + 2.39 + h, z, r, 0xcb7542);
    }
  }
  for (const z of [132, 138, 144]) pool(26.63, y + 1.62, z, 0x79a2eb, 2.47, 4.81);
  return (p: Play) => {
    const q = p.side;
    drops.forEach(({ beam, mat, cloud, dot, seed }, i) => {
      const now = q.carried && q.lullaby === i;
      const lit = q.lullaby > i;
      const t = p.clock * 2.2 + i * 0.846;
      mat.color.setHex(lit ? 0x9edfe1 : 0xffe7b1);
      mat.opacity = lit ? 0.49 : now ? 0.84 + 0.14 * Math.sin(t) : 0.085;
      beam.scale.setScalar(now ? 1.065 + 0.062 * Math.cos(t) : 0.88);
      beam.rotation.z = 0.13 * i + 0.119 * Math.sin(t * 0.43);
      cloud.visible = now;
      cloud.material.opacity = 0.24 + 0.121 * Math.sin(t);
      dot.material = bright(lit ? 0x77cac5 : 0xffd69a);
      const ringing = i === q.lullaby - 1 ? q.tune : 0;
      seed.visible = ringing > 0 || now;
      seed.position.y =
        y +
        0.17 +
        (ringing ? 1.738 * (1 - ringing) : 0.086 + 0.074 * Math.sin(t));
      seed.material.opacity = ringing || 0.44;
    });
  };
}

// One stitched toy moves from its cot to the player's hands, then under the blanket.
// A small plush shader gives it soft directional shading even attached to the camera.
function rabbit(camera: T.Camera) {
  const root = new T.Group();
  const head = new T.Group();
  const socket = new T.Group();
  const hold = new T.Group();
  socket.add(root);
  scene.add(socket);
  camera.add(hold);
  root.add(head);
  const colors = new Map<number, T.ShaderMaterial>();
  function felt(color: number) {
    if (!colors.has(color)) colors.set(
        color,
        new T.ShaderMaterial({
          uniforms: { tint: { value: new T.Color(color) } },
          vertexShader: `
      varying vec3 n;
      varying vec3 p;
      void main(){
        p=position;
        n=normalMatrix*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
          fragmentShader: `
      uniform vec3 tint;
      varying vec3 p,n;
      void main(){
        vec3 N=normalize(n);
        float fuzz=pow(1.-abs(N.z),3.2);
        float nap=fract(sin(dot(floor(p*153.),vec3(4.332,84.3,145.2)))*2231.);
        vec3 col=tint*(.63+.45*dot(N,normalize(vec3(-.56,.81,.61)))+.16*nap);
        gl_FragColor=vec4(col+fuzz*vec3(.17,.119,.073),1.);
        #include <colorspace_fragment>
      }`,
        }),
      );
    return colors.get(color)!;
  }
  const oval = (
    g: T.Object3D,
    c: number,
    x: number,
    h: number,
    z: number,
    w: number,
    b: number,
    d: number,
  ) => piece(g, felt(c), x, h, z, w, b, d, 1);
  oval(root, teal, 0, 0.123, 0, 0.195, 0.242, 0.151);
  oval(root, rust, 0, 0.21, 0.004, 0.22, 0.068, 0.183);
  oval(root, plush, 0, 0.122, 0.059, 0.112, 0.125, 0.039);
  head.position.y = 0.286;
  oval(head, plush, 0, 0, 0, 0.247, 0.199, 0.184);
  const eyes: T.Group[] = [];
  const ears: T.Group[] = [];
  for (const s of [-1, 1]) {
    oval(root, plush, s * 0.067, 0.047, 0.033, 0.096, 0.109, 0.156).rotation.x =
      -0.177;
    oval(root, sand, s * 0.065, 0.053, 0.107, 0.054, 0.052, 0.016);
    oval(root, plush, s * 0.104, 0.139, 0.034, 0.078, 0.148, 0.085).rotation.z =
      s * 0.491;
    const ear = new T.Group();
    head.add(ear);
    ear.position.set(s * 0.061, 0.049, -0.021);
    ear.rotation.z = -s * 0.298;
    oval(ear, plush, 0, 0.074, 0, 0.081, 0.208, 0.056);
    oval(ear, 0xc17e68, 0, 0.08, 0.021, 0.047, 0.146, 0.013);
    ears.push(ear);
    oval(head, sand, s * 0.023, -0.026, 0.08, 0.072, 0.05, 0.041);
    oval(
      head,
      0xe09981,
      s * 0.082,
      -0.022,
      0.066,
      0.044,
      0.022,
      0.011,
    ).rotation.y = s * 0.71;
    const eye = new T.Group();
    head.add(eye);
    eye.position.set(s * 0.047, 0.008, 0.085);
    oval(eye, 0x301e1c, 0, 0, 0, 0.019, 0.022, 0.012);
    oval(eye, 0xe9d5a9, -0.003, 0.005, 0.006, 0.006, 0.006, 0.002);
    eyes.push(eye);
    oval(hold, 0xb17859, s * 0.124, 0.096, 0.006, 0.076, 0.126, 0.103);
    oval(
      hold,
      0x30312b,
      s * 0.155,
      -0.037,
      0.04,
      0.109,
      0.213,
      0.121,
    ).rotation.z = s * 0.27;
    for (let j = 0; j < 4; j++) oval(
        hold,
        [0xd79b73, 0xc78d6b, 0xba805e, 0xbb835f][j],
        s * 0.119,
        0.052 + 0.018 * j,
        0.073,
        0.058,
        0.02,
        0.039,
      ).rotation.z = -s * 0.22;
    oval(
      hold,
      0xe7a47e,
      s * 0.093,
      0.124,
      0.099,
      0.079,
      0.032,
      0.041,
    ).rotation.z = s * 0.56;
  }
  oval(head, 0x704535, 0, -0.012, 0.101, 0.024, 0.017, 0.014);
  oval(head, 0x8d5b46, 0, -0.028, 0.1, 0.003, 0.021, 0.003);
  for (let i = 0; i < 6; i++) oval(
      head,
      oak,
      -0.087 + 0.006 * i,
      0.011 + 0.006 * i,
      0.065 + 0.003 * i,
      0.009,
      0.002,
      0.003,
    ).rotation.z = -0.54;
  for (let i = 0; i < 4; i++) oval(root, 0xcaa16d, 0, 0.081 + i * 0.027, 0.081, 0.012, 0.012, 0.006);
  head.rotation.z = 0.11;
  const light = glow(19.38, y + 0.966, 133.996, 0xffb960, 0.931, 0.83, 0.31);
  pool(19.2, y + 1.51, 133.82, 0xffbe85, 1.49, 2.45);
  return (p: Play) => {
    const q = p.side;
    const up = q.carried && p.story.city;
    if (up && root.parent !== hold) hold.add(root);
    if (!up && root.parent !== socket) socket.add(root);
    hold.visible = up;
    light.visible = !q.rested && !up;
    if (!up && p.region !== 6) return;
    const t = p.clock;
    const gait = p.walking * Math.cos(p.stride * 3.24);
    const closed = q.progress === 1;
    const blink = closed
      ? 0.106
      : 1 - 0.9 * clamp(1 - Math.abs((t % 4.161) - 2) * 15);
    eyes.forEach((eye) => eye.scale.set(closed ? 1.39 : 1, blink, 1));
    ears.forEach((ear, i) => {
      ear.rotation.x =
        -0.33 - 0.41 * q.progress + 0.082 * Math.sin(t * 2 + i) + 0.071 * gait;
    });
    head.rotation.z = 0.11 + 0.21 * q.progress + 0.035 * Math.sin(t * 2.17);
    if (up) {
      hold.position.set(
        0.244 + 0.017 * Math.cos(t * 2),
        -0.501 + 0.009 * gait + 0.004 * Math.sin(t * 2.4) + 0.038 * q.tune,
        -0.602,
      );
      hold.rotation.set(
        0.074,
        -0.62,
        0.137 + 0.049 * Math.cos(t * 1.7) + 0.027 * gait,
      );
      hold.scale.setScalar(0.763);
    } else if (q.rested) {
      socket.position.set(
        24.659,
        y + 0.802 + 0.004 * Math.sin(t * 2.5),
        141.658,
      );
      socket.rotation.set(-half, 0, -half, "YXZ");
      socket.scale.setScalar(1.33);
    } else {
      socket.position.set(19.398, y + 0.606, 133.947);
      socket.rotation.set(-0.136, pi + 0.28, -0.093, "YXZ");
      socket.scale.setScalar(1.39);
      light.material.opacity = 0.26 + 0.084 * Math.cos(t * 2.66);
    }
  };
}
export function bedtime(camera: T.Camera) {
  const mobile = crib();
  const sheet = bedding();
  decorations();
  const stars = nightlight();
  const carry = rabbit(camera);
  return (p: Play) => {
    carry(p);
    if (!p.story.city || p.z < 101) return;
    mobile.rotation.y = p.clock * 0.37;
    sheet.position.x = 23.816 + (p.side.rested ? 0.143 : 0);
    stars(p);
  };
}
