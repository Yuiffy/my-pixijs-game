import * as T from 'three';
import { type Part, Sculpture, type V } from './fan-mesh';
import type { Fan } from './fans';

const pi = Math.PI;
const ink = 0x191732;
const snow = 0xfffaff;
const sun = 0xffb631;
const sides = [-1, 1];
function spark(p: Part, c: number, at: V, r: number) {
  p.badge(
    c,
    at,
    [
      [0, r],
      [r * 0.27, r * 0.26],
      [r * 0.84, 0],
      [r * 0.27, -r * 0.26],
      [0, -r],
      [-r * 0.27, -r * 0.26],
      [-r * 0.84, 0],
      [-r * 0.27, r * 0.26],
    ],
    0.009,
    0.003,
  );
}
function eye(p: Part, x: number, y: number, z: number, size: number, iris: number, tilt = 0) {
  p.oval(ink, [x, y, z], [size * 0.81, size, size * 0.53], [0, 0, tilt], 14);
  p.oval(iris, [x, y - size * 0.43, z + size * 0.34], [size * 0.54, size * 0.38, size * 0.14]);
  p.oval(0xffffff, [x - size * 0.23, y + size * 0.27, z + size * 0.47], [size * 0.249, size * 0.28, size * 0.1]);
  p.oval(
    0xffffff,
    [x + size * 0.24, y - size * 0.32, z + size * 0.5],
    [size * 0.105, size * 0.105, size * 0.073],
    undefined,
    7,
  );
}
function leaf(p: Part, side: number, h: number) {
  p.oval(
    [0x078a54, 0xc9f745],
    [side * h * 0.42, h * 0.41, 0],
    [h * 0.29, h * 0.62, h * 0.153],
    [0.17, 0, -side * 0.91],
  );
  p.line(
    0xdefa63,
    [
      [0, 0, 0.02],
      [side * h * 0.29, h * 0.32, h * 0.15],
      [side * h * 0.65, h * 0.57, h * 0.13],
    ],
    0.012,
  );
}
function shark() {
  const s = new Sculpture();
  const sea = 0x1648b3;
  const body = s.joint('body', [0, 0.702, 0]);
  body.oval([0x1963d8, 0x3cbfff], [0, 0.027, 0.005], [0.554, 0.505, 0.703], undefined, 28);
  body.oval([0xb3e3ff, 0xffffff], [0, -0.157, 0.068], [0.531, 0.372, 0.65], undefined, 24);
  body.oval([0x135ccd, 0x33b3ff], [0, 0.02, -0.48], [0.353, 0.328, 0.517], undefined, 16);
  body.badge(
    [0x1a67cb, 0x5be6ff],
    [0, 0.41, -0.142],
    [
      [-0.29, 0.015],
      [-0.2, 0.21],
      [0.04, 0.399],
      [0.25, 0.455],
      [0.159, 0.21],
      [0.266, -0.06],
    ],
    0.072,
    0.037,
    [0, pi / 2, 0],
  );
  body.line(
    sea,
    [
      [0, 0.52, 0.105],
      [0, 0.695, -0.063],
      [0, 0.826, -0.282],
    ],
    0.026,
  );

  const tail = s.joint('tail', [0, 0.755, -0.775], body.index);
  tail.badge(
    [0x1273da, 0x64edff],
    [0, 0, -0.162],
    [
      [-0.221, 0.08],
      [0.01, 0.188],
      [0.324, 0.412],
      [0.39, 0.39],
      [0.284, 0.081],
      [0.165, -0.034],
      [0.321, -0.296],
      [0.264, -0.32],
      [-0.036, -0.159],
      [-0.2, -0.07],
    ],
    0.067,
    0.032,
    [0, pi / 2, 0],
  );
  tail.line(
    snow,
    [
      [0, 0.207, -0.202],
      [0, 0.295, -0.316],
      [0, 0.38, -0.46],
    ],
    0.026,
  );
  // Rescue float, two-tone bindings and a naval badge.
  body.torus(0xee5123, [0, -0.293, -0.052], 0.514, 0.109, [pi / 2, 0, 0], [1, 1.105, 1]);
  for (let i = 0; i < 6; i++) {
    const a = (pi * i) / 3 - 0.147;
    body.torus(i % 2 === 0 ? snow : sun, [0, -0.293, -0.052], 0.514, 0.114, [pi / 2, 0, a], [1, 1.101, 1], 0.294);
  }
  body.torus(0xffba29, [0, -0.3, -0.052], 0.625, 0.015, [pi / 2, 0, 0], [1, 1.11, 1]);
  body.spool(sea, [0, -0.342, 0.63], [0.113, 0.113, 0.046], [pi / 2, 0, 0]);
  body.torus(sun, [0, -0.342, 0.659], 0.106, 0.016);
  spark(body, snow, [0, -0.34, 0.668], 0.076);
  const eyes = s.joint('eyes', [0, 0.842, 0], body.index);
  for (const d of sides) {
    const fin = s.joint(`wing${d}`, [d * 0.428, 0.675, -0.12], body.index);
    fin.badge(
      [0x0f4cad, 0x3acaff],
      [0, 0, 0],
      [
        [0, 0.153],
        [d * 0.23, 0.064],
        [d * 0.464, -0.199],
        [d * 0.369, -0.239],
        [d * 0.115, -0.18],
        [0, -0.109],
      ],
      0.092,
      0.041,
      [0.23, d * 0.5, 0],
    );
    fin.oval(snow, [d * 0.319, -0.114, -0.114], [0.027, 0.109, 0.082], [0, 0.19, d * 0.76]);
    eye(eyes, d * 0.304, 0, 0.541, 0.093, 0x3eefff, d * 0.15);
    body.oval(0xfe8795, [d * 0.377, 0.003, 0.502], [0.072, 0.028, 0.026], [0, d * 0.77, 0]);
    body.oval(0x0a3f7b, [d * 0.083, 0.097, 0.688], [0.016, 0.023, 0.011]);
    for (let i = 0; i < 3; i++) {
      body.oval(
        sea,
        [d * (0.55 - 0.009 * i), 0.047 - i * 0.013, -0.131 + i * 0.089],
        [0.013, 0.076 - i * 0.009, 0.02],
        [-0.32, 0, 0],
      );
      body.oval(
        0x93eeff,
        [d * (0.32 + i * 0.052), 0.365 - i * 0.028, 0.22 - i * 0.088],
        [0.037 - i * 0.004, 0.025, 0.041],
        [0, 0, d * -0.89],
      );
    }
    body.oval(sea, [d * 0.18, -0.465, 0.02], [0.136, 0.075, 0.2], [0, d * 0.24, 0]);
  }
  // Open red mouth lined by alternating teeth, with a hinged lower lip.
  const jaw = s.joint('jaw', [0, 0.631, 0.66], body.index);
  jaw.oval(0x421536, [0, -0.036, 0.01], [0.237, 0.116, 0.048], undefined, 20);
  jaw.oval(0xff6375, [0, -0.098, 0.037], [0.115, 0.044, 0.024]);
  for (const d of sides) {
    jaw.spool(snow, [d * 0.154, -0.088, 0.047], [0.001, 0.034, 0.067], undefined, 6);
    body.oval(0xf1fcff, [d * 0.182, -0.031, 0.638], [0.099, 0.052, 0.043], [0, 0, d * 0.34]);
  }
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.074;
    body.spool(
      snow,
      [x, -0.046 - 0.01 * Math.abs(i), 0.722 - 0.003 * Math.abs(i)],
      [0.039, 0.002, i % 2 ? 0.086 : 0.063],
      undefined,
      5,
    );
  }
  return s.bake();
}

// Pudding mould with a six-lobed skirt. The wavy rim is part of the mesh
// so it contracts and rebounds with the jelly, including in silhouette.
function fluted() {
  const contour = [
    [0.004, -0.433],
    [0.36, -0.427],
    [0.529, -0.404],
    [0.602, -0.356],
    [0.612, -0.286],
    [0.588, -0.206],
    [0.539, 0.07],
    [0.503, 0.228],
    [0.463, 0.33],
    [0.38, 0.389],
    [0.27, 0.429],
    [0.12, 0.445],
    [0.004, 0.449],
  ];
  const n = 42;
  const positions: number[] = [];
  const indices: number[] = [];
  for (const [i, [radius, y]] of contour.entries()) {
    for (let j = 0; j < n; j++) {
      const theta = (j / n) * 2 * pi;
      const f = Math.cos(7 * theta);
      const r = radius * (1 + f * (0.04 - 0.11 * y));
      positions.push(r * Math.sin(theta), y + 0.021 * f * Math.max(0, 1 - i * 0.21), r * Math.cos(theta));
      const a = i * n + j;
      const b = i * n + ((j + 1) % n);
      if (i > 0) indices.push(a - n, b - n, b, b, a, a - n);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

function jelly() {
  const s = new Sculpture();
  const body = s.joint('body', [0, 0.516, 0]);
  body.add(fluted(), [0x00a669, 0xabff3d], [0, 0, 0]);
  body.oval([0x64ed32, 0xd1ff78], [0, 0.347, 0], [0.436, 0.132, 0.432], undefined, 22);
  const eyes = s.joint('eyes', [0, 0.551, 0], body.index);
  for (const d of sides) {
    eye(eyes, d * 0.199, 0, 0.54, 0.093, 0x85ed92, -d * 0.06);
    body.oval(0xfe8890, [d * 0.311, -0.091, 0.465], [0.073, 0.034, 0.025], [0, d * 0.83, 0]);
    body.oval(0xf2ffad, [d * 0.352, 0.213, 0.357], [0.038, 0.071, 0.023], [0.26, d * 0.78, 0]);
    const mitten = s.joint(`wing${d}`, [d * 0.478, 0.415, 0.03], body.index);
    mitten.oval([0x03ba77, 0xc3ff58], [d * 0.101, 0, 0.146], [0.131, 0.136, 0.219], [0.41, d * 0.63, 0]);
    mitten.oval(0xd7ff8d, [d * 0.177, 0.092, 0.201], [0.049, 0.026, 0.046], [0, 0, -d * 0.52]);
    body.oval([0x147859, 0x27d980], [d * 0.202, -0.392, 0.19], [0.211, 0.108, 0.247]);
  }
  body.line(
    0x123b30,
    [
      [-0.092, -0.052, 0.582],
      [-0.052, -0.085, 0.602],
      [0, -0.045, 0.597],
      [0.052, -0.085, 0.602],
      [0.092, -0.052, 0.582],
    ],
    0.016,
  );
  body.oval(0xfaffce, [-0.156, 0.336, 0.32], [0.118, 0.034, 0.047], [0.88, -0.4, 0.25]);
  body.oval(snow, [-0.302, 0.278, 0.303], [0.032, 0.032, 0.022]);
  for (let i = 0; i < 18; i++) {
    const a = (2 * pi * i) / 18;
    const h = Math.cos(a * 7) * 0.064;
    const r = 0.572 + h * 0.52;
    const size = 0.02 + 0.017 * (1 + Math.cos(a * 5)) * 0.5;
    body.oval(
      i % 3 ? 0xcdff62 : 0xeefffa,
      [r * Math.sin(a), -0.231 + 0.036 * Math.sin(a * 3), r * Math.cos(a)],
      [size, size, 0.027],
      undefined,
      8,
    );
  }
  const bud = s.joint('bud', [0, 0.935, 0], body.index);
  bud.line(
    0x078042,
    [
      [0, -0.06, 0],
      [0, 0.096, 0],
      [-0.086, 0.26, -0.06],
    ],
    0.03,
  );
  leaf(bud, -1, 0.42);
  leaf(bud, 1, 0.32);
  // Half lime slice with a pith rim and six translucent-looking segments.
  const slice = s.joint('lime', [0.21, 0.932, -0.062], body.index);
  slice.spool(0x309749, [0, 0, 0], [0.232, 0.232, 0.097], [pi / 2, 0, 0], 24);
  slice.spool(0xffffb6, [0, 0, 0], [0.208, 0.208, 0.105], [pi / 2, 0, 0], 24);
  for (let i = 0; i < 8; i++) {
    const a = (i * pi) / 4;
    slice.oval(0xc2ed16, [Math.sin(a) * 0.106, Math.cos(a) * 0.106, 0.052], [0.05, 0.089, 0.017], [0, 0, -a], 9);
  }
  for (const d of sides) {
    const bubble = s.joint(`bubble${d}`, [d * 0.65, 0.823, 0.015], body.index);
    bubble.oval([0x17dcae, 0xbaff64], [0, 0, 0], [0.073, 0.08, 0.073]);
    bubble.oval(0xf6ffcc, [-0.024, 0.03, 0.058], [0.021, 0.021, 0.013]);
    bubble.oval(0x96ff64, [d * 0.11, 0.094, 0], [0.032, 0.036, 0.032], undefined, 8);
  }
  return s.bake();
}

function carrot(p: Part, scale = 1) {
  const k = scale;
  p.spool([0xf64a13, 0xffbc29], [0, 0.104 * k, 0], [0.074 * k, 0.009 * k, 0.234 * k], [0, 0, 0], 10);
  p.oval(0xff9826, [0, 0.21 * k, 0], [0.075 * k, 0.046 * k, 0.075 * k]);
  for (const d of sides) p.oval(0x55d641, [d * 0.045 * k, 0.278 * k, 0], [0.031 * k, 0.078 * k, 0.037 * k], [0, 0, -d * 0.63], 8);
  p.oval(0xffde80, [0, 0.131 * k, 0.052 * k], [0.046 * k, 0.009 * k, 0.012 * k], undefined, 7);
  p.oval(0xc95019, [0.016 * k, 0.082 * k, 0.039 * k], [0.028 * k, 0.008 * k, 0.011 * k], undefined, 7);
}

function bunny() {
  const s = new Sculpture();
  const violet = 0x5c3991;
  const lilac = 0xb496ff;
  const pink = 0xff96af;
  const cream = 0xfff2e3;
  const turquoise = 0x62eeff;
  const body = s.joint('body', [0, 0.525, 0]);
  body.oval([violet, lilac], [0, -0.076, -0.016], [0.314, 0.316, 0.29]);
  body.oval(cream, [0, -0.061, 0.125], [0.225, 0.261, 0.188]);
  body.oval(snow, [0, -0.193, -0.31], [0.147, 0.149, 0.147]);
  body.torus(pink, [0, 0.109, 0], 0.268, 0.058, [pi / 2, 0, 0]);
  for (const d of sides) {
    body.oval(0xff628b, [d * 0.097, 0.073, 0.341], [0.105, 0.074, 0.049], [0, 0, d * 0.26]);
    const foot = s.joint(`foot${d}`, [d * 0.164, 0.252, 0.009], body.index);
    foot.oval([0xbfa8eb, snow], [d * 0.048, -0.11, 0.065], [0.149, 0.139, 0.229], [0, d * 0.16, 0]);
    foot.oval(violet, [d * 0.048, -0.184, 0.065], [0.151, 0.067, 0.23], [0, d * 0.16, 0]);
    foot.oval(pink, [d * 0.049, -0.084, 0.271], [0.075, 0.031, 0.02], [0, d * 0.27, 0]);
    const arm = s.joint(`wing${d}`, [d * 0.268, 0.52, 0.001], body.index);
    arm.oval(violet, [d * 0.036, -0.079, 0.082], [0.103, 0.128, 0.16], [0.71, d * 0.44, 0]);
    arm.oval(snow, [d * 0.096, -0.102, 0.226], [0.123, 0.121, 0.147], [0.12, d * 0.52, 0]);
    arm.torus(sun, [d * 0.064, -0.09, 0.159], 0.113, 0.021, [0.12, d * 0.52, 0]);
    if (d === -1) carrot(s.joint('prop', [-0.386, 0.5, 0.27], arm.index), 1.28);
    const ear = s.joint(`ear${d}`, [d * 0.17, 1.125, -0.08], body.index);
    ear.oval([0xd2b9ff, cream], [0, 0.31, 0], [0.121, 0.381, 0.104], undefined, 16);
    ear.oval([0xff8aa8, 0xffc4d0], [0, 0.343, 0.068], [0.076, 0.278, 0.044], undefined, 14);
    ear.torus(d === 1 ? turquoise : sun, [0, 0.135, 0], 0.11, 0.017, [pi / 2, 0, 0], [1, 0.91, 1]);
    if (d === 1) ear.torus(sun, [0, 0.187, 0], 0.113, 0.019, [pi / 2, 0, 0], [1, 0.91, 1]);
  }
  body.oval(sun, [0, 0.069, 0.384], [0.052, 0.051, 0.023]);
  body.oval([0xdbc4f8, cream], [0, 0.399, 0], [0.43, 0.37, 0.396], undefined, 24);
  const eyes = s.joint('eyes', [0, 0.922, 0], body.index);
  for (const d of sides) {
    const x = d * 0.177;
    body.oval(cream, [d * 0.207, 0.318, 0.134], [0.224, 0.165, 0.228]);
    body.oval(pink, [d * 0.251, 0.29, 0.333], [0.063, 0.027, 0.022], [0, d * 0.47, 0]);
    body.oval(violet, [d * 0.404, 0.407, 0.012], [0.059, 0.132, 0.141]);
    body.oval(turquoise, [d * 0.449, 0.401, 0.016], [0.029, 0.099, 0.101]);
    body.line(
      violet,
      [
        [d * 0.391, 0.432, 0.044],
        [d * 0.418, 0.439, 0.154],
        [d * 0.327, 0.432, 0.323],
      ],
      0.028,
    );
    body.oval([0xebb3e7, 0xb1d9ff], [x, 0.415, 0.349], [0.159, 0.14, 0.031], [0, d * 0.2, 0]);
    body.torus(violet, [x, 0.415, 0.376], 0.151, 0.027, [0, d * 0.2, 0], [1, 0.94, 1]);
    body.torus(sun, [x, 0.415, 0.399], 0.136, 0.009, [0, d * 0.2, 0], [1, 0.94, 1]);
    eye(eyes, x, 0.019, 0.399, 0.093, 0x9248d1);
    body.oval(snow, [x - 0.079, 0.473, 0.419], [0.017, 0.039, 0.012], [0, 0, -0.56], 8);
    body.oval(cream, [d * 0.056, 0.285, 0.366], [0.073, 0.043, 0.04]);
    body.line(
      ink,
      [
        [0, 0.281, 0.415],
        [d * 0.041, 0.264, 0.409],
        [d * 0.076, 0.281, 0.403],
      ],
      0.011,
    );
  }
  body.oval(violet, [0, 0.424, 0.397], [0.041, 0.025, 0.023]);
  body.oval(0xea6084, [0, 0.298, 0.412], [0.031, 0.023, 0.022]);
  body.oval(pink, [0, 0.602, 0.307], [0.053, 0.043, 0.035]);
  spark(body, sun, [0, 0.601, 0.342], 0.038);
  return s.bake();
}

const molds = { shark, jelly, bunny, bonbon, pup, sleuth };
const skins = new Map<Fan, ReturnType<Sculpture['bake']>>();
export function fanSkin(fan: Fan) {
  let skin = skins.get(fan);
  if (!skin) {
    skin = molds[fan]();
    skins.set(fan, skin);
  }
  return skin;
}

export function tossedCarrot() {
  const s = new Sculpture();
  carrot(s.joint('root', [0, 0, 0]), 1.63);
  const g = s.bake().geometry;
  g.deleteAttribute('skinIndex');
  g.deleteAttribute('skinWeight');
  g.translate(0, -0.196, 0);
  return new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true }));
}

// A twist wrapper has a narrow neck, alternating creases and a scalloped
// edge. Build it as one continuous surface so the folds catch side light.
function wrap(p: Part, d: number) {
  const around = 36;
  const folds = [
    [-0.1, 0.194],
    [0.007, 0.109],
    [0.065, 0.095],
    [0.164, 0.165],
    [0.286, 0.27],
    [0.472, 0.358],
  ];
  const v = (row: number, i: number): V => {
    const [x, r] = folds[row];
    const t = (i * Math.PI * 2) / around;
    const flare = Math.cos(t * 6);
    const twist = t + (row - 1.7) * 0.214;
    const rad = r * (1 + flare * 0.157);
    return [
      d * (x + (row === folds.length - 1 ? flare * 0.038 : 0)),
      Math.sin(twist) * rad,
      Math.cos(twist) * rad * 0.709,
    ];
  };
  const paints = [0x7554ec, 0xe4d8ff, 0xc2a1ff, 0xfefbff, 0x9d73ef, 0x774acf];
  for (let band = 0; band < paints.length; band++) {
    const positions: number[] = [];
    const tri = (a: V, b: V, c: V) => positions.push(...a, ...(d === 1 ? b : c), ...(d === 1 ? c : b));
    for (let i = band; i < around; i += paints.length) {
      for (let row = 0; row < folds.length - 1; row++) {
        const a = v(row, i);
        const b = v(row + 1, i);
        const c = v(row + 1, i + 1);
        const e = v(row, i + 1);
        tri(a, b, c);
        tri(c, e, a);
        if (row === folds.length - 2) tri(b, [d * 0.386, 0, 0], c);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    g.computeVertexNormals();
    p.add(g, paints[band], [0, 0, 0]);
  }
  p.spool(0xffae32, [d * 0.044, 0, 0], [0.135, 0.135, 0.092], [0, 0, pi / 2], 18);
  for (const x of [0, 0.087]) p.torus(0xffeb9c, [d * x, 0, 0], 0.124, 0.014, [0, pi / 2, 0]);
}

function bonbon() {
  const s = new Sculpture();
  const violet = 0x553089;
  const gold = 0xffc249;
  const body = s.joint('body', [0, 0.814, 0]);
  body.oval([0x7842cb, 0xe0bcff], [0, 0, -0.014], [0.532, 0.536, 0.396], undefined, 26);
  // Glossy hard shell and inset clock face on the front.
  body.spool(violet, [0, 0, 0.183], [0.514, 0.515, 0.185], [pi / 2, 0, 0], 40);
  body.torus(gold, [0, 0, 0.269], 0.494, 0.042);
  body.torus(0xfff2c8, [0, 0, 0.3], 0.481, 0.014);
  body.oval([0xffc8d9, 0xfff6ff], [0, 0, 0.271], [0.462, 0.462, 0.124], undefined, 24);
  const dial = s.joint('dial', [0, 0.814, 0.313], body.index);
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6;
    dial.oval(
      i % 3 ? 0xb887d9 : 0xe1922a,
      [0.4 * Math.sin(a), 0.4 * Math.cos(a), 0.022],
      i % 3 ? [0.014, 0.028, 0.014] : [0.026, 0.052, 0.024],
      [0, 0, -a],
      8,
    );
  }
  const eyes = s.joint('eyes', [0, 0.843, 0.374], body.index);
  for (const d of sides) {
    eye(eyes, d * 0.168, 0, 0.009, 0.107, violet, -0.065 * d);
    body.oval(0xff89ae, [d * 0.255, -0.088, 0.372], [0.061, 0.033, 0.013], [0, d * 0.29, 0]);
    const wing = s.joint(`wing${d}`, [d * 0.467, 0.815, 0], body.index);
    wrap(wing, d);
    const shoe = s.joint(`foot${d}`, [d * 0.173, 0.414, 0.012], body.index);
    shoe.oval([0x6942bf, 0xe1bcff], [0, -0.101, 0.033], [0.122, 0.16, 0.142], [0.34, 0, 0.22 * d]);
    shoe.oval(0xffedb5, [0, -0.14, 0.145], [0.06, 0.035, 0.038]);
    // Little gloved hands just inside the wings.
    const hand = s.joint(`glove${d}`, [d * 0.34, 0.598, 0.22], body.index);
    hand.oval([0x9b84e6, 0xfffaff], [d * 0.062, -0.029, 0.113], [0.116, 0.115, 0.107]);
    hand.oval(snow, [-d * 0.005, 0.035, 0.15], [0.058, 0.073, 0.058]);
    hand.torus(gold, [d * 0.057, -0.028, 0.067], 0.097, 0.016);
  }
  body.oval(ink, [0, -0.08, 0.398], [0.061, 0.059, 0.015]);
  body.oval(0xf86b92, [0, -0.099, 0.411], [0.043, 0.031, 0.009]);
  spark(body, gold, [0, 0.226, 0.382], 0.078);
  // Swirl pressed into the back of the sweet. A brass minute hand spins
  // independently during the sugar rush.
  body.torus(gold, [0, 0, -0.313], 0.338, 0.019);
  const clock = s.joint('clock', [0, 0.814, -0.439], body.index);
  for (let i = 0; i < 3; i++) {
    const path: V[] = [];
    for (let j = 0; j <= 9; j++) {
      const r = 0.052 + 0.03 * j;
      const a = (i * 2 * pi) / 3 + j * 0.229;
      path.push([Math.cos(a) * r, Math.sin(a) * r, 0.004 + 0.76 * r * r]);
    }
    clock.line(snow, path, 0.038);
  }
  clock.line(
    gold,
    [
      [0, 0, -0.049],
      [0.024, 0.134, -0.036],
      [0.021, 0.284, 0.012],
    ],
    0.016,
  );
  clock.oval(0xff9b2d, [0, 0, -0.043], [0.06, 0.06, 0.041]);
  const hat = s.joint('hat', [0.107, 1.252, -0.032], body.index);
  hat.oval([0x322153, 0x684490], [0, 0.036, 0], [0.307, 0.06, 0.24]);
  hat.spool([0x312450, 0x62408c], [0, 0.19, 0], [0.211, 0.17, 0.302], [0, 0, 0], 24);
  hat.spool(0x9961ef, [0, 0.114, 0], [0.21, 0.201, 0.114], [0, 0, 0], 24);
  hat.torus(gold, [0, 0.17, 0], 0.208, 0.013, [pi / 2, 0, 0]);
  hat.torus(0xf7ce7a, [0, 0.337, 0], 0.21, 0.012, [pi / 2, 0, 0]);
  spark(hat, gold, [0, 0.126, 0.226], 0.078);
  hat.line(
    gold,
    [
      [0, 0.134, 0.212],
      [0.117, 0.086, 0.177],
      [0.205, 0.169, 0.021],
    ],
    0.008,
  );
  return s.bake();
}

function pup() {
  const s = new Sculpture();
  const cream = 0xfff5e5;
  const caramel = 0xb37367;
  const blush = 0xff8fab;
  const rose = 0xda456d;
  const collar = 0xd83c63;
  const y = 0.507;
  const body = s.joint('body', [0, y, 0]);
  body.oval([0xb86853, 0xf4bb89], [0, 0.028, -0.09], [0.36, 0.326, 0.524], undefined, 24);
  body.oval(cream, [0, -0.024, 0.119], [0.338, 0.309, 0.359], undefined, 16);
  body.torus(collar, [0, 0.132, 0.124], 0.336, 0.05, [pi / 2 + 0.43, 0, 0], [1, 0.875, 1]);
  // Two little pink courier pockets. Keep the ore visible
  // even when the dog is running away from the camera.
  for (const d of sides) {
    const pack = s.joint(`pocket${d}`, [d * 0.298, 0.72, -0.174], body.index);
    pack.oval([0xc13a62, 0xff85ad], [0.011 * d, -0.119, 0], [0.109, 0.16, 0.177]);
    pack.oval([0xee6892, 0xffcad8], [0.034 * d, -0.042, 0], [0.114, 0.079, 0.163]);
    pack.oval(sun, [0.148 * d, -0.069, 0], [0.025, 0.043, 0.043]);
    pack.oval(0xffe7ab, [0.049 * d, -0.087, -0.164], [0.052, 0.045, 0.02]);
    pack.add(
      new T.OctahedronGeometry(0.089),
      [0xdd7a24, 0xffed95],
      [0.079 * d, 0.063, -0.068],
      [0, 0.27, 0.13],
      [0.85, 1.49, 1.05],
    );
    for (const front of sides) {
      const paw = s.joint(`paw${d}_${front}`, [d * 0.205, 0.409, front === 1 ? 0.207 : -0.347], body.index);
      paw.oval([0xd89173, 0xf9d4ae], [0, -0.115, 0], [0.122, 0.188, 0.118]);
      paw.oval([0xffdbc7, cream], [0, -0.285, 0.041], [0.143, 0.124, 0.175]);
      for (const i of sides) paw.oval(cream, [i * 0.049, -0.308, 0.142], [0.067, 0.074, 0.063], undefined, 9);
    }
  }
  const tail = s.joint('tail', [0, 0.619, -0.496], body.index);
  tail.line(
    [0xd98a68, cream],
    [
      [0, 0, 0],
      [0, 0.098, -0.163],
      [0.028, 0.259, -0.272],
      [0.033, 0.423, -0.193],
      [0.035, 0.451, -0.087],
      [0.011, 0.391, -0.027],
    ],
    0.087,
  );
  tail.oval(cream, [0.023, 0.433, -0.095], [0.118, 0.102, 0.141], [0.09, 0, 0]);

  const head = s.joint('head', [0, 0.887, 0.319], body.index);
  head.oval([0xe99579, 0xffddbd], [0, 0.035, 0], [0.487, 0.433, 0.397], undefined, 24);
  head.oval([0xffd7c3, cream], [0, -0.067, 0.097], [0.471, 0.345, 0.361], undefined, 20);
  const eyes = s.joint('eyes', [0, 0.921, 0.735], head.index);
  for (const d of sides) {
    const iris = d === -1 ? 0xf0a437 : 0x3c99fb;
    head.oval([0xffdfc9, cream], [d * 0.302, -0.104, 0.172], [0.188, 0.143, 0.165]);
    head.oval(blush, [d * 0.287, -0.099, 0.342], [0.08, 0.039, 0.023], [0, d * 0.58, -0.05 * d]);
    head.oval(cream, [d * 0.209, 0.155, 0.325], [0.077, 0.03, 0.027], [0, d * 0.49, -0.23 * d]);
    // Mofu's two eye colours remain readable in the small archive portrait.
    eyes.oval(0x442632, [d * 0.188, 0, 0], [0.095, 0.119, 0.052], [0, d * 0.21, 0], 14);
    eyes.oval(iris, [d * 0.188, -0.008, 0.023], [0.081, 0.1, 0.047], [0, d * 0.21, 0], 14);
    eyes.oval(0x361e37, [d * 0.188, -0.001, 0.054], [0.05, 0.073, 0.023], [0, d * 0.21, 0]);
    eyes.oval(snow, [d * 0.188 - 0.027, 0.044, 0.076], [0.024, 0.028, 0.009], undefined, 9);
    eyes.oval(snow, [d * 0.188 + 0.028, -0.052, 0.068], [0.011, 0.012, 0.006], undefined, 7);
    head.oval(cream, [d * 0.076, -0.091, 0.41], [0.112, 0.079, 0.1]);
    head.line(
      0x56333a,
      [
        [0, -0.093, 0.514],
        [d * 0.044, -0.129, 0.505],
        [d * 0.145, -0.106, 0.49],
      ],
      0.013,
    );
    const ear = s.joint(`ear${d}`, [d * 0.346, 1.117, 0.287], head.index);
    ear.oval([0x995051, 0xe5a078], [d * 0.12, -0.151, -0.034], [0.181, 0.312, 0.192], [0.11, 0, d * 0.22], 18);
    ear.oval([caramel, 0xd99170], [d * 0.148, -0.357, 0.004], [0.179, 0.177, 0.17]);
    ear.oval(0xffd7b5, [d * 0.121, -0.367, 0.098], [0.099, 0.1, 0.092]);
    ear.oval(0xffc697, [d * 0.147, -0.291, 0.111], [0.047, 0.064, 0.072]);
    if (d === 1) {
      for (const i of sides) {
        ear.oval([rose, blush], [d * 0.103 + i * 0.069, -0.082, 0.147], [0.09, 0.077, 0.06], [0.06, 0, -i * 0.26]);
      }
      ear.oval(snow, [d * 0.103, -0.082, 0.201], [0.042, 0.042, 0.025]);
    }
  }
  head.oval(0x4e2e38, [0, -0.041, 0.493], [0.089, 0.061, 0.058]);
  head.oval(0xf6cbd1, [-0.018, -0.024, 0.544], [0.027, 0.012, 0.01]);
  head.oval([0xe99575, 0xffedcf], [0.016, 0.374, 0.168], [0.155, 0.131, 0.151], [0.17, 0, 0.7]);
  head.oval([0xe99575, 0xffedcf], [-0.107, 0.33, 0.169], [0.139, 0.103, 0.128]);
  // The bone clip follows the fringe, not the ears.
  head.line(
    snow,
    [
      [-0.172, 0.287, 0.294],
      [-0.074, 0.294, 0.345],
      [0.001, 0.296, 0.345],
    ],
    0.028,
  );
  for (const d of sides) {
    for (const i of sides) {
      head.oval(
        snow,
        [d === 1 ? 0.005 : -0.173, 0.293 + i * 0.024, d === 1 ? 0.355 : 0.306],
        [0.034, 0.033, 0.028],
        undefined,
        8,
      );
    }
  }
  const ore = s.joint('ore', [0, 0.765, 0.809], head.index);
  ore.torus(0xffb844, [0, -0.063, 0.031], 0.052, 0.015);
  ore.add(
    new T.OctahedronGeometry(0.148),
    [0xf28106, 0xffdc37],
    [0, -0.224, 0.044],
    [0, 0.35, -0.08],
    [1.04, 1.24, 0.76],
  );
  ore.add(
    new T.OctahedronGeometry(0.095),
    [0xffcf21, 0xfff892],
    [0, -0.214, 0.096],
    [0, 0.41, -0.07],
    [0.98, 1.38, 0.67],
  );
  spark(ore, snow, [-0.047, -0.187, 0.15], 0.044);
  return s.bake();
}

function sleuth() {
  // A little owl from the school detective club, with a coffee-coloured
  // cape, a folding lens, the beret and a roll of warning tape.
  const s = new Sculpture();
  const ivory = 0xfff4dc;
  const navy = 0x24324f;
  const blue = 0x53739b;
  const brass = 0xfab344;
  const body = s.joint('body', [0, 0.553, 0]);
  body.oval([0x1c2540, 0x6185b5], [0, 0, 0], [0.395, 0.412, 0.332], undefined, 20);
  body.oval([0xc8d6e4, ivory], [0, -0.033, 0.18], [0.287, 0.315, 0.192], undefined, 18);
  body.torus(0x263957, [0, 0.112, 0.003], 0.318, 0.074, [pi / 2, 0, 0], [1.15, 0.97, 1]);
  body.spool([0x313653, 0x625065], [0, 0.024, -0.007], [0.319, 0.462, 0.318], [0, 0, 0], 24);
  body.torus(brass, [0, -0.135, -0.007], 0.456, 0.015, [pi / 2, 0, 0]);
  const tie = s.joint('tie', [0, 0.744, 0.347], body.index);
  tie.badge(
    0xe18131,
    [0, -0.195, 0.105],
    [
      [0, 0.14],
      [0.065, -0.058],
      [0, -0.135],
      [-0.065, -0.058],
    ],
    0.013,
    0.011,
    [0.23, 0, 0],
  );
  tie.oval(brass, [0, -0.074, 0.057], [0.067, 0.06, 0.046]);
  const sleeves: Part[] = [];
  for (const d of sides) {
    body.oval(ivory, [d * 0.082, 0.125, 0.327], [0.123, 0.072, 0.069], [0, 0, -d * 0.39]);
    for (let i = 0; i < 2; i++) {
      body.oval(brass, [d * 0.144, 0.013 - i * 0.084, 0.384 + i * 0.038], [0.024, 0.024, 0.016], undefined, 8);
    }
    const foot = s.joint(`foot${d}`, [d * 0.187, 0.24, -0.018], body.index);
    foot.oval(navy, [0, -0.069, 0.012], [0.081, 0.156, 0.081]);
    foot.oval([0xae5f32, 0xffc159], [0, -0.148, 0.067], [0.13, 0.092, 0.159]);
    for (const k of sides) foot.oval(brass, [k * 0.058, -0.158, 0.163], [0.063, 0.076, 0.092], undefined, 9);
    const wing = s.joint(`wing${d}`, [d * 0.327, 0.67, 0.053], body.index);
    sleeves.push(wing);
    wing.oval([navy, blue], [d * 0.112, -0.068, 0.12], [0.118, 0.183, 0.238], [0.25, 0.42 * d, 0]);
    wing.oval([0xa7b4d2, ivory], [d * 0.152, -0.134, 0.277], [0.105, 0.102, 0.12]);
    for (let j = 0; j < 3; j++) {
      body.oval(
        [navy, blue],
        [d * (0.26 + 0.037 * j), -0.089 + 0.058 * j, -0.236],
        [0.057, 0.173, 0.083],
        [0.53, 0, d * 0.28],
      );
    }
  }
  const head = s.joint('head', [0, 0.981, -0.028], body.index);
  head.oval([0x465471, 0x94b4cf], [0, 0.026, 0], [0.488, 0.402, 0.393], undefined, 24);
  const eyes = s.joint('eyes', [0, 1.013, 0.335], head.index);
  for (const d of sides) {
    head.oval([0xd8dbe3, ivory], [0.184 * d, 0.006, 0.188], [0.273, 0.269, 0.186], [0, d * 0.107, 0], 18);
    head.oval([0xb0c4dd, 0xf4f3eb], [d * 0.383, -0.082, 0.076], [0.116, 0.108, 0.168], [0, 0.35 * d, 0.45 * d]);
    head.oval(0x36415a, [0.204 * d, 0.172, 0.313], [0.141, 0.035, 0.035], [0, 0.17 * d, 0.169 * d]);
    head.oval(0xe3a588, [d * 0.283, -0.083, 0.352], [0.058, 0.022, 0.012], [0, d * 0.266, 0]);
    eye(eyes, d * 0.189, 0, 0.008, 0.121, 0x389cc9, 0.025 * d);
    const tuft = s.joint(`tuft${d}`, [d * 0.377, 1.136, -0.076], head.index);
    tuft.oval([0x35537a, 0xa1bde1], [0, 0.056, 0], [0.089, 0.154, 0.102]);
  }
  head.add(new T.OctahedronGeometry(0.104), [0xe77531, 0xffdb75], [0, -0.045, 0.389], [0, 0, 0], [0.79, 1.1, 1.14]);
  const cap = s.joint('cap', [0, 1.228, -0.053], head.index);
  cap.oval(navy, [0, 0.029, 0.012], [0.457, 0.118, 0.386], undefined, 22);
  cap.oval([0xdcccbc, 0xfffcef], [-0.041, 0.142, -0.023], [0.513, 0.191, 0.45], undefined, 25);
  cap.oval(0x60544d, [-0.07, 0.317, -0.079], [0.064, 0.038, 0.062]);
  cap.oval(navy, [0.258, 0.158, 0.341], [0.097, 0.091, 0.045], [0, 0.32, 0]);
  cap.torus(brass, [0.273, 0.158, 0.382], 0.073, 0.012, [0, 0.32, 0]);
  spark(cap, ivory, [0.277, 0.158, 0.397], 0.052);
  cap.line(
    navy,
    [
      [0.222, 0.165, 0.376],
      [0.128, 0.207, 0.418],
      [0.067, 0.29, 0.393],
    ],
    0.016,
  );
  // The lens pivots in the near wing. Leave the disk clear so that its
  // pupil stays visible when the rim is brought all the way to the face.
  const lens = s.joint('lens', [0.478, 0.532, 0.435], sleeves[1].index);
  lens.spool(0x502e3d, [0, 0.138, 0], [0.04, 0.05, 0.373]);
  for (const h of [-0.026, 0.246]) lens.spool(brass, [0, h, 0], [0.058, 0.058, 0.044]);
  lens.torus(navy, [0, 0.454, 0], 0.184, 0.038);
  lens.torus(0xffd468, [0, 0.454, 0.019], 0.183, 0.03);
  lens.torus(0x6de9fa, [0, 0.454, 0.014], 0.15, 0.011);
  lens.torus(snow, [0, 0.454, 0.028], 0.127, 0.009, [0, 0, 1.81], [1, 1, 1], 0.82);
  lens.oval(0x89dcff, [0.068, 0.378, 0.011], [0.017, 0.033, 0.014], [0, 0, -0.761], 8);
  const tape = s.joint('reel', [-0.481, 0.541, 0.39], sleeves[0].index);
  tape.spool(0xffb028, [0, 0, 0], [0.133, 0.133, 0.164], [pi / 2, 0, 0], 20);
  tape.spool(0x231c35, [0, 0, 0.082], [0.09, 0.09, 0.019], [pi / 2, 0, 0]);
  tape.spool(ivory, [0, 0, 0.098], [0.056, 0.056, 0.02], [pi / 2, 0, 0]);
  tape.torus(brass, [0, 0, 0.108], 0.117, 0.018);
  const strip = s.joint('strip', [-0.565, 0.588, 0.391], tape.index);
  for (let i = 0; i < 6; i++) {
    strip.add(
      new T.BoxGeometry(0.065, 0.098, 0.012),
      i % 2 ? 0x1e2536 : 0xffc22f,
      [-0.023 - i * 0.059, 0, 0],
      [0, 0, -0.11],
    );
  }
  return s.bake();
}
