import * as T from 'three';
import { Sculpture, type V } from './fan-mesh';
import { coats, neon } from './loadout';

const { smoothstep, lerp } = T.MathUtils;
const { cos, sin, PI, abs } = Math;
type Skin = T.SkinnedMesh<T.BufferGeometry, T.MeshStandardMaterial>;
type Cut = { base: T.BufferGeometry; trim?: T.BufferGeometry };
const cuts = new WeakMap<T.BufferGeometry, Map<number, Cut>>();

// All sizes below are in the hero's GLB bind pose (height=1, +X forward,
// -Z to the left). Tailor the silhouette, keeping the very same joint
// positions for the feet, weapon grips, guest IK and each head socket.
function fit(base: T.BufferGeometry, body: number, suit: number, shirt: number) {
  const geo = new T.BufferGeometry();
  for (const [key, attr] of Object.entries(base.attributes)) geo.setAttribute(key, attr);
  geo.setIndex(base.index);
  const pos = base.attributes.position.clone();
  geo.setAttribute('position', pos);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (y >= 0.814 || y < 0.066) continue;
    const side = Math.sign(z);
    const h = abs(z);
    const waist = smoothstep(y, 0.47, 0.591) * (1 - smoothstep(y, 0.591, 0.705));
    const trunk = 1 - smoothstep(h, 0.085, 0.123);
    const hem = smoothstep(y, 0.448, 0.53) * (1 - smoothstep(y, 0.53, 0.724));
    const shoulder = smoothstep(y, 0.53, 0.727) * (1 - smoothstep(y, 0.764, 0.805));
    const sleeve = smoothstep(h, 0.068, 0.128) * smoothstep(y, 0.51, 0.59) * (1 - smoothstep(y, 0.67, 0.735));
    const hip = smoothstep(y, 0.315, 0.44) * (1 - smoothstep(y, 0.44, 0.537));
    const leg = smoothstep(y, 0.066, 0.125) * (1 - smoothstep(y, 0.285, 0.455));
    const line = 0.061 - (y - 0.135) * 0.054;
    const dx = x + 0.038 - Math.max(0, y - 0.18) * 0.103;
    const legTrim = suit === 2 ? 0.24 : body ? 0.114 : 0;
    const blouse = suit === 1 ? 0.15 : suit === 2 ? 0.081 : 0;
    const chest = body * trunk * Math.max(0, 1 - ((y - 0.685) / 0.064) ** 2);
    const u =
      x -
      dx * leg * legTrim -
      (x + 0.015) * trunk * (body * waist * 0.236 + shoulder * body * 0.082) +
      chest * smoothstep(x, 0.003, 0.046) * 0.019 +
      (x + 0.036) * sleeve * (blouse - body * 0.047);
    const v =
      y +
      hem * trunk * (body * 0.031 + (suit === 2 ? 0.014 : 0)) -
      shoulder * body * smoothstep(h, 0.029, 0.099) * 0.009;
    const w =
      z * (1 + trunk * body * (hip * 0.073 - waist * 0.214) - shoulder * body * 0.13) -
      side * (h - line) * leg * legTrim +
      side * sleeve * (h - (0.14 - (y - 0.62) * 0.5)) * (blouse - 0.061 * body);
    const fullness = 0.33 * shirt * sleeve;
    const fold = fullness * (1 + 0.074 * cos(204 * y));
    const sleeveAxis = 0.043 + (0.8 - y) * 0.47;
    // Hide the hem of the base jacket inside the replacement waistband,
    // including the rear flap that still follows the raised thigh in a leap.
    const belt = 0.535 + body * 0.029;
    const tucked = suit ? trunk * smoothstep(y, 0.339, 0.429) * (1 - smoothstep(y, belt, belt + 0.055)) : 0;
    const collar = shirt * trunk * smoothstep(y, 0.715, 0.759) * (1 - smoothstep(y, 0.785, 0.807));
    pos.setXYZ(
      i,
      u - (u + 0.018) * tucked * 0.324 + fold * (x + 0.035) - collar * (u + 0.01) * 0.33,
      v - 0.01 * collar,
      w * (1 - 0.23 * tucked - 0.21 * collar) + side * fold * (h - sleeveAxis),
    );
  }
  return geo;
}

// One tiny skinned trim mesh, even with the two cargo pockets, buttons,
// hems and collar. The cut is shared between the turntable and live scenes.
function sew(skin: Skin, body: number, suit: number, shirt: number) {
  const tailor = new Sculpture();
  const joint = (name: string) => tailor.joint(name, [0, 0, 0]);
  const belt = joint('Hips');
  const upper = joint('Spine2');
  const sides = [-1, 1];
  const ivory = 0xffedc9;
  const brass = 0xe8b568;
  const ink = 0x1d2436;
  const pleats = 0x38405b;
  type Part = typeof belt;
  // Build a closed section, adding unshared vertices only at the ends.
  // Angular profiles give the fabric its own highlights as legs bend.
  function cloth(
    p: Part,
    n: number,
    rows: number,
    point: (row: number, a: number, id: number) => V,
    paint: number,
    seam = 0,
  ) {
    const g = new T.BufferGeometry();
    const pos: number[] = [];
    const idx: number[] = [];
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < n; i++) {
        pos.push(...point(j, (2 * PI * i) / n, i));
        if (j > 0 && !(seam && j > 17 && seam * sin((2 * PI * (i + 0.5)) / n) < 0)) {
          const a = (j - 1) * n + i;
          const b = (j - 1) * n + ((i + 1) % n);
          idx.push(a, a + n, b, b, a + n, b + n);
        }
      }
    }
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    p.add(g, paint, [0, 0, 0]);
  }
  const legs = sides.map((s) => {
    const prefix = s < 0 ? 'Left' : 'Right';
    return { thigh: joint(`${prefix}UpLeg`), shin: joint(`${prefix}Leg`), foot: joint(`${prefix}Foot`) };
  });
  const yBelt = 0.569 + body * 0.03 - (suit === 2 ? 0.005 : 0);
  const torso = joint('Spine1');
  const lower = joint('Spine');
  if (shirt) {
    // The dropped shoulder sleeves are tailored on the base skin. Sew
    // the body, pocket, collar and cords into the shared clothing draw.
    const fleece = 0xffffff;
    const rib = 0xc6cbd6;
    const depth = 0x9598aa;
    const highlight = 0xfff3d9;
    const tucked = body ? 0.032 : 0;
    const waist = 0.481 + tucked + (suit === 2 ? 0.014 : 0);
    const section = [
      [waist - 0.004, 0.095, 0.118],
      [waist, 0.096, 0.119],
      [waist + 0.022, 0.096, 0.119],
      [waist + 0.028, 0.1, 0.12],
      [waist + 0.041, 0.099, 0.119],
      [waist + 0.057, 0.097, 0.116],
      [waist + 0.09, 0.094, 0.112],
      [0.638, 0.092, 0.109],
      [0.675, 0.098, 0.111],
      [0.714, 0.094, 0.12],
      [0.745, 0.084, 0.116],
      [0.762, 0.076, 0.098],
      [0.778, 0.061, 0.073],
      [0.792, 0.051, 0.052],
      [0.807, 0.045, 0.041],
      [0.811, 0.041, 0.036],
    ];
    const panel = (j: number, a: number, bias = 0): V => {
      const [y, d, w] = section[j];
      const shrink = body * (1 - smoothstep(y, 0.59, 0.7));
      const fall = body * smoothstep(y, 0.635, 0.683) * (1 - smoothstep(y, 0.716, 0.767));
      const p = j < 3 ? 0.12 : j > 9 ? 0.41 : 1;
      const tuck = p * (0.0021 * cos(9 * a + 4 * y) + 0.0027 * sin(6 * a + 12 * y) + 0.0013 * cos(17 * a + 14 * y));
      const radius = w + tuck + bias - 0.012 * shrink - 0.012 * body * smoothstep(y, 0.648, 0.74);
      const x = -0.014 + cos(a) * (d + tuck + bias - 0.009 * shrink + Math.max(cos(a), 0) * fall * 0.01);
      return [
        x,
        y + 0.003 * cos(2 * a + 1.2) * p + smoothstep(y, 0.74, 0.78) * 0.003 * abs(sin(a)) ** 2,
        radius * sin(a),
      ];
    };
    cloth(torso, 56, section.length, (j, a) => panel(j, a), fleece);
    cloth(torso, 56, 3, (j, a) => panel(j, a, 0.0008), rib);
    cloth(torso, 56, 2, (j, a) => panel(1 + j, a, 0.0012), depth);
    // Hood rolled down behind the head. The two rims follow the shoulders.
    const hood = (j: number, a: number): V => {
      const rear = 0.5 - 0.5 * cos(a);
      const side = sin(a);
      const level = [0.007, 0.003, 0.032, 0.064, 0.085, 0.089, 0.071, 0.042][j];
      const edge = [0.002, 0.018, 0.026, 0.022, 0.016, 0.007, -0.003, -0.011][j];
      const crinkle = 0.0032 * sin(5 * a + 19 * level) + 0.0021 * sin(8 * a);
      const narrow = 0.319 + 0.681 * rear;
      const width = 0.046 + 0.059 * rear;
      return [
        -0.043 + cos(a) * (0.079 + edge * narrow + crinkle) + 0.019 * (1 - rear),
        0.759 - 0.109 * rear ** 3 + level * (0.31 + 1.07 * rear ** 2) + crinkle * 0.54,
        (width + edge * narrow + crinkle - 0.004 * body) * side,
      ];
    };
    cloth(torso, 48, 8, hood, rib);
    cloth(torso, 48, 2, (j, a) => hood(j + 5, a), depth);
    for (const s of sides) {
      torso.oval(0xecbd79, [0.074, 0.746, s * 0.02], [0.0041, 0.0054, 0.0055], [0, 0, 0], 7);
      const end = 0.64 + s * 0.013;
      torso.line(
        highlight,
        [
          [0.076, 0.746, 0.02 * s],
          [0.083, 0.728, 0.019 * s],
          [0.088 + 0.01 * body, 0.69, 0.02 * s],
          [0.087 + 0.01 * body, 0.668, 0.022 * s],
          [0.083 + 0.004 * body, end, 0.024 * s],
        ],
        0.002,
      );
      torso.add(new T.CylinderGeometry(0.0032, 0.0032, 0.013, 7), brass, [0.083 + 0.004 * body, end, 0.024 * s]);
    }
    // Wrap the pocket over the actual weave of the front instead of
    // using a flat appliqué that can poke through the middle in a twist.
    const pocketPoint = (i: number, j: number, offset = 0): V => {
      const f = j / 5;
      const span = 0.69 - 0.235 * smoothstep(f, 0.19, 0.93);
      const a = (i / 8 - 1) * span;
      const lo = 3 + Math.floor(j * 0.6);
      const hi = lo + 1;
      const t = j * 0.6 - (lo - 3);
      const q = panel(lo, a, 0.005 + offset);
      const r = panel(hi, a, 0.005 + offset);
      return [lerp(q[0], r[0], t), lerp(q[1], r[1], t), lerp(q[2], r[2], t)];
    };
    const face = new T.PlaneGeometry(1, 1, 16, 5);
    const attr = face.attributes.position;
    for (let i = 0; i < attr.count; i++) {
      attr.setXYZ(i, ...pocketPoint(16 - (i % 17), 5 - Math.floor(i / 17)));
    }
    face.computeVertexNormals();
    torso.add(face, rib, [0, 0, 0]);
    for (const s of [0, 16]) {
      torso.line(
        depth,
        [0, 1, 2, 3, 4, 5].map((k) => pocketPoint(s, k, 0.0016)),
        0.0026,
      );
    }
    const label = pocketPoint(3, 0.83, 0.0028);
    torso.add(new T.BoxGeometry(0.003, 0.011, 0.021), brass, label, [0, 0.399, 0]);
    torso.add(new T.BoxGeometry(0.003, 0.002, 0.015), ink, [label[0] + 0.001, label[1], label[2]], [0, 0.399, 0]);
  }
  if (!shirt && (body || suit === 2)) {
    // A ribbon tied under the collar. The broad panels follow the chest
    // bone instead of swinging with the mascot head.
    const ribbon = suit === 2 ? 0xac3346 : 0x923449;
    for (const s of sides) {
      // Fold two loops and cut a swallowtail into the hanging ribbons.
      upper.badge(
        [0x721532, 0xd74962],
        [0.05, 0.75, s * 0.017],
        [
          [-0.013, -0.004],
          [-0.013, 0.005],
          [0.011, 0.018],
          [0.014, 0.01],
          [0.015, -0.014],
          [0.002, -0.012],
        ],
        0.004,
        0.0017,
        [-0.21 * s, (-s * PI) / 2, 0],
      );
      upper.line(
        0x7c1b33,
        [
          [0.055, 0.749, s * 0.007],
          [0.055, 0.75, s * 0.016],
          [0.054, 0.753, s * 0.022],
        ],
        0.0015,
      );
      upper.badge(
        [0x89192c, ribbon],
        [0.058, 0.721, s * 0.014],
        [
          [-0.008, 0.029],
          [0.006, 0.029],
          [0.009, -0.031],
          [0, -0.027],
          [-0.008, -0.032],
        ],
        0.003,
        0.0008,
        [-s * 0.27, (-s * PI) / 2, 0.33],
      );
    }
    upper.oval(brass, [0.054, 0.749, 0], [0.007, 0.009, 0.008]);
    upper.oval(ivory, [0.059, 0.75, 0], [0.003, 0.005, 0.005]);
  }
  if (suit === 1) {
    // Washed canvas. The knee folds are modelled in the moving sleeve
    // itself; a simple X/Z scale of the jeans makes the knee collapse.
    const outline = [
      [0.05, 0.048, 0.061],
      [0.055, 0.049, 0.065],
      [0.064, 0.051, 0.067],
      [0.079, 0.056, 0.071],
      [0.095, 0.051, 0.065],
      [0.118, 0.053, 0.069],
      [0.145, 0.05, 0.062],
      [0.197, 0.049, 0.061],
      [0.237, 0.049, 0.061],
      [0.263, 0.05, 0.059],
      [0.28, 0.047, 0.058],
      [0.297, 0.049, 0.061],
      [0.317, 0.048, 0.06],
      [0.336, 0.047, 0.058],
      [0.37, 0.047, 0.059],
      [0.402, 0.051, 0.062],
      [0.427, 0.052, 0.064],
      [0.455, 0.053, 0.067],
      [0.477, 0.057, 0.07],
      [0.492, 0.053, 0.072],
      [0.531, 0.05, 0.074],
      [yBelt - 0.018, 0.043, 0.071],
      [yBelt - 0.005, 0.039, 0.065],
    ];
    const denim = 0x455979;
    // At the inseam the two rings meet along the entire saddle. Above
    // it each contributes just its outside half to one continuous waist.
    const at = (s: number, j: number, a: number, bias = 0): V => {
      const [y, w, d] = outline[j];
      const run = smoothstep(y, 0.167, 0.49);
      const inset = smoothstep(y, 0.372, 0.455);
      const waist = smoothstep(y, 0.472, yBelt);
      const left = (0.068 - run * 0.018) * (1 - inset);
      const axis = -0.034 + run * 0.021;
      const crush = Math.max(0, 1 - abs(y - 0.089) * 12, 1 - abs(y - 0.293) * 14);
      const t =
        (0.0032 * cos(a * 6 + y * 10) + 0.0021 * sin(a * 11 + y * 14) + 0.0033 * sin(201 * y + 3 * a) * crush) *
          (1 - inset) +
        bias;
      const gusset = sin(a) * s;
      const fold = (0.0021 * cos(10 * a + 57 * y) + 0.0009 * sin(20 * a - 84 * y)) * inset * abs(sin(a)) ** 2;
      const x = axis + (d + t + fold - body * waist * 0.008) * cos(a);
      const side = lerp(w + t, 0.105 + fold - (0.012 + 0.014 * body) * waist, inset);
      const z = left * s + (gusset < 0 ? (1 - inset) * 0.89 * (w + t) : side) * sin(a);
      return [x, y + (0.008 * cos(a * 2 + 42 * y) + 0.005 * sin(a * 3 + y * 10)) * crush, z];
    };
    const buckle = 0.078 - body * 0.012;
    if (!shirt) {
      cloth(
        belt,
        48,
        4,
        (j, a) => {
          const roll = j === 1 || j === 2 ? 0.002 : 0;
          return [
            -0.008 + (0.084 + roll - body * 0.012) * cos(a),
            yBelt - [0.034, 0.031, 0.004, 0.002][j],
            (0.102 + roll - 0.011 * body) * sin(a),
          ];
        },
        ink,
      );
      belt.add(new T.BoxGeometry(0.008, 0.022, 0.036), brass, [buckle, yBelt - 0.017, 0]);
      belt.add(new T.BoxGeometry(0.006, 0.012, 0.027), ink, [buckle + 0.003, yBelt - 0.017, 0]);
      belt.add(new T.BoxGeometry(0.005, 0.004, 0.014), brass, [buckle + 0.007, yBelt - 0.017, 0.008]);
    }
    belt.line(
      0x2e3b5a,
      [
        [0.06, 0.472, 0.003],
        [0.062, 0.498, 0.003],
        [0.063, 0.523, 0.002],
        [0.061, yBelt - 0.024, 0],
      ],
      0.0014,
    );
    legs.forEach(({ thigh }, side) => {
      const s = sides[side];
      cloth(thigh, 32, outline.length, (j, a) => at(s, j, a), denim, s);
      // Reinforced cuffs and stitched outer leg piping.
      cloth(thigh, 32, 2, (j, a) => at(s, j, a, 0.0013), 0x202b43);
      const seam = outline.slice(0, -2).map((_, j) => at(s, j, s * PI * 0.5, 0.0008));
      thigh.line(0xb6b2a7, seam, 0.0018);
      thigh.line(
        0x182333,
        seam.map(([x, y, z]) => [x + 0.004, y, z]),
        0.0019,
      );
      const pocket = (x: number, y: number, z: number, w: number, h: number, d: number, color: number) => thigh.add(new T.BoxGeometry(w, h, d), color, [x, y, s * z], [s * 0.032, 0.067 * s, -0.042]);
      pocket(-0.009, 0.389, 0.095, 0.085, 0.078, 0.025, 0x202d49);
      pocket(-0.009, 0.39, 0.105, 0.079, 0.07, 0.009, 0x435571);
      pocket(-0.009, 0.415, 0.11, 0.084, 0.023, 0.008, 0x526581);
      pocket(0.012, 0.404, 0.115, 0.01, 0.049, 0.006, ink);
      pocket(0.013, 0.398, 0.119, 0.01, 0.007, 0.004, brass);
      pocket(-0.033, 0.404, 0.115, 0.011, 0.011, 0.005, ivory);
      thigh.line(
        0xb09970,
        [
          [0.036, 0.43, 0.088 * s],
          [0.043, 0.45, 0.071 * s],
          [0.049, 0.482, 0.046 * s],
        ],
        0.0011,
      );
      pocket(-0.016, 0.368, 0.111, 0.034, 0.008, 0.002, 0xc39d64);
      // Webbing loops on the rear give a readable silhouette from the chase camera.
      thigh.line(
        0x171f34,
        [
          [-0.058, 0.429, 0.077 * s],
          [-0.072, 0.385, 0.094 * s],
          [-0.059, 0.316, 0.101 * s],
          [-0.04, 0.36, 0.102 * s],
        ],
        0.0043,
      );
      thigh.add(new T.BoxGeometry(0.009, 0.013, 0.018), brass, [-0.067, 0.369, 0.098 * s]);
      if (!shirt) for (const a of [0.639, 2.38]) {
          belt.add(
            new T.BoxGeometry(0.007, 0.036, 0.014),
            0x3e5274,
            [-0.008 + (0.086 - body * 0.012) * cos(a), yBelt - 0.017, s * (0.104 - 0.011 * body) * sin(a)],
            [0, -s * a, 0],
          );
        }
      const tilt: V = [0, 0.37 * s, -0.05];
      belt.add(new T.BoxGeometry(0.009, 0.051, 0.056), 0x334463, [-0.077, 0.467, 0.044 * s], tilt);
      belt.add(new T.BoxGeometry(0.011, 0.016, 0.058), 0x516382, [-0.079, 0.488, 0.044 * s], tilt);
      belt.oval(brass, [-0.085, 0.488, 0.044 * s], [0.002, 0.003, 0.003], [0, 0, 0], 7);
    });
  }
  if (suit === 2) {
    // Each half of a box-pleated skort follows its own thigh. Even with
    // legs far apart during a roll or a vault there is no rubber sheet
    // stretched between the knees. Full-length opaque tights underneath.
    const pleat = [0.004, 0.0057, -0.0048, -0.0042];
    // Continuous front and rear panels over separate culottes.
    cloth(
      belt,
      96,
      6,
      (j, a, id) => {
        const t = j / 5;
        const f = pleat[id % 4] * (1.2 - 0.63 * t);
        return [
          -0.01 + cos(a) * (0.09 + f - 0.012 * t - body * 0.009 * t),
          lerp(0.402, yBelt - 0.011, t),
          sin(a) * (0.124 + f - 0.041 * t),
        ];
      },
      pleats,
    );
    legs.forEach(({ thigh }, side) => {
      const s = sides[side];
      const profile = (j: number, a: number, id: number, bias: number): V => {
        const t = [0, 0.034, 0.082, 0.105, 0.155, 0.165, 0.37, 0.59, 0.78, 0.94, 1][j];
        const y = lerp(0.341, yBelt - 0.005, t);
        const fold = pleat[id % 4] * (1.25 - t);
        const z = s * lerp(0.062, 0.039, t) + sin(a) * (lerp(0.073, 0.045, t) + fold + bias);
        const x = -0.011 + cos(a) * (lerp(0.095, 0.072 - body * 0.005, t) + fold + bias);
        return [x, y + cos(3 * a) * 0.003 * (1 - t), z];
      };
      cloth(thigh, 64, 11, (j, a, id) => profile(j, a, id, 0), pleats);
      for (const [edge, color] of [
        [0, ink],
        [2, ivory],
        [4, brass],
      ]) {
        cloth(thigh, 64, 2, (j, a, id) => profile(j + edge, a, id, 0.0007), color);
      }
      // A roll top and twin welt on the opaque stocking.
      for (const [e, color] of [
        [0.156, ink],
        [0.164, 0x36415e],
        [0.168, brass],
      ]) {
        thigh.spool(color, [-0.038, e, s * 0.061], [0.028, 0.028, 0.005], [0, 0, 0], 20);
      }
    });
    if (!shirt) {
      cloth(
        belt,
        40,
        3,
        (j, a) => {
          const y = yBelt - 0.037 + 0.017 * j;
          return [-0.011 + (0.092 - body * 0.008 - j * 0.003) * cos(a), y, (0.101 - j * 0.004 - body * 0.003) * sin(a)];
        },
        ink,
      );
      belt.add(new T.BoxGeometry(0.006, 0.023, 0.039), brass, [0.079 - body * 0.008, yBelt - 0.02, 0]);
      belt.add(new T.BoxGeometry(0.006, 0.013, 0.029), ink, [0.08 - body * 0.008, yBelt - 0.02, 0]);
    }
  }
  const { geometry, joints } = tailor.bake();
  const indices = geometry.attributes.skinIndex;
  const weights = geometry.attributes.skinWeight;
  const names = joints.map(({ name }) => skin.skeleton.bones.findIndex((b) => b.name === `mixamorig${name}`));
  const pos = geometry.attributes.position;
  const pigment = new T.BufferAttribute(new Float32Array(pos.count), 1);
  geometry.setAttribute('dyeCloth', pigment);
  for (let i = 0; i < pos.count; i++) {
    const index = indices.getX(i);
    if (
      shirt &&
      index !== torso.index &&
      index !== upper.index &&
      (index === belt.index || suit !== 1 || pos.getY(i) > 0.432)
    ) {
      const overlap = smoothstep(pos.getY(i), 0.432, 0.488 + body * 0.03);
      pos.setX(i, pos.getX(i) * (1 - 0.249 * overlap));
      pos.setZ(i, pos.getZ(i) * (1 - 0.241 * overlap));
    }
    const leg = legs.find(({ thigh }) => thigh.index === index);
    if (index === torso.index) {
      const y = pos.getY(i);
      const a = smoothstep(y, 0.497, 0.584);
      const b = smoothstep(y, 0.557, 0.655);
      const c = smoothstep(y, 0.632, 0.738);
      indices.setXYZW(i, names[belt.index], names[lower.index], names[torso.index], names[upper.index]);
      weights.setXYZW(i, 1 - a, a - b, b - c, c);
      const { color } = geometry.attributes;
      if (color.getZ(i) >= color.getX(i)) pigment.setX(i, 1);
    } else if (index === belt.index) {
      const left = smoothstep(pos.getZ(i), -0.058, 0.058);
      const spread = (1 - smoothstep(pos.getY(i), 0.416, yBelt)) * 0.81;
      indices.setXYZ(i, names[index], names[legs[0].thigh.index], names[legs[1].thigh.index]);
      const pull = suit === 2 ? spread * (0.28 + 0.72 * smoothstep(pos.getX(i), -0.077, 0.046)) : spread;
      weights.setXYZ(i, 1 - pull, (1 - left) * pull, left * pull);
    } else if (!leg) indices.setX(i, names[index]);
    else {
      const y = pos.getY(i);
      const knee = suit === 2 ? smoothstep(y, 0.173, 0.265) : smoothstep(y, 0.255, 0.349);
      // Only the front of the pleats should rise above a bent knee.
      // At the back the fabric trails the thigh from the seated hips.
      const front = smoothstep(pos.getX(i), -0.078, 0.042);
      const pelvis = suit === 2
        ? knee * lerp(1, smoothstep(y, 0.354, 0.52), lerp(0.62, 0.975, front))
        : smoothstep(y, lerp(0.377, 0.419, front), 0.529);
      const ankle = 0.48 * (1 - smoothstep(y, 0.046, 0.089));
      if (suit === 1 && y > 0.397) {
        const join = 0.5 * smoothstep(y, 0.404, 0.454) * (1 - smoothstep(abs(pos.getZ(i)), 0, 0.047));
        const other = legs[leg === legs[0] ? 1 : 0].thigh;
        indices.setXYZ(i, names[index], names[other.index], names[belt.index]);
        weights.setXYZ(i, (1 - pelvis) * (1 - join), (1 - pelvis) * join, pelvis);
        continue;
      }
      indices.setXYZW(i, names[index], names[leg.shin.index], names[belt.index], names[leg.foot.index]);
      weights.setXYZW(i, knee - pelvis, 1 - knee - ankle, pelvis, ankle);
    }
  }
  return geometry;
}

function cutFor(skin: Skin, full: T.BufferGeometry, body: number, suit: number, shirt: number) {
  if (!body && !suit && !shirt) return { base: full };
  const key = 6 * shirt + 3 * body + suit;
  if (!cuts.has(full)) cuts.set(full, new Map());
  const styles = cuts.get(full)!;
  let cut = styles.get(key);
  if (!cut) {
    cut = { base: fit(full, body, suit, shirt), trim: sew(skin, body, suit, shirt) };
    styles.set(key, cut);
  }
  return cut;
}

export function tailoring(skin: Skin, mats: T.MeshStandardMaterial[]) {
  const full = skin.geometry;
  let clothes: T.SkinnedMesh<T.BufferGeometry, T.MeshStandardMaterial> | undefined;
  const active = { value: new T.Vector3() };
  const lit = { value: 0 };
  const thread = { value: new T.Color() };
  const change = (body: number, suit: number, jacket: number, shirt: number) => {
    active.value.set(body, suit, shirt);
    thread.value.set(coats[jacket][1]);
    lit.value = Number(jacket === neon);
    const cut = cutFor(skin, full, body, suit, shirt);
    if (cut.trim) {
      // Reuse the base skeleton and immutable bind matrix. In particular
      // do not call calculateInverses() midway through a seated pose.
      if (!clothes) {
        const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.84, side: T.DoubleSide });
        mat.onBeforeCompile = (program) => {
          program.uniforms.thread = thread;
          program.uniforms.neonTrim = lit;
          program.vertexShader =
            `attribute float dyeCloth; varying float dyeMix; varying vec3 cutPoint;\n${
            program.vertexShader.replace(
              '#include <begin_vertex>',
              '#include <begin_vertex>\ndyeMix=dyeCloth;cutPoint=position;',
            )}`;
          program.fragmentShader =
            `uniform vec3 thread; uniform float neonTrim; varying float dyeMix; varying vec3 cutPoint;\n${
            program.fragmentShader.replace(
              '#include <color_fragment>',
              `#include <color_fragment>
            vec3 dye=thread;
            if(neonTrim>.5){
              float stripe=cutPoint.y-.66-.46*abs(cutPoint.z);
              dye=mix(vec3(.082,.026,.19),vec3(.636,.18,.85),smoothstep(-.06,.076,stripe));
              dye=mix(dye,vec3(.1,.93,.912),1.-smoothstep(.002,.004,abs(stripe)));
            }
            vec2 point0=vec2(cutPoint.z+.887*cutPoint.x,cutPoint.y);
            float stitch=sin(948.*point0.y+219.*point0.x)*cos(451.*point0.x);
            float coarse=sin(153.*point0.x+32.*point0.y)*cos(272.*point0.y-61.*point0.x);
            float width=max(fwidth(point0.x),fwidth(point0.y));
            float loom=(.047*stitch+.043*coarse)*(1.-smoothstep(.001,.006,width));
            diffuseColor.rgb*=mix(vec3(1.),dye*1.16,dyeMix)*(1.+loom);
            `,
            )}`;
        };
        mats.push(mat);
        clothes = new T.SkinnedMesh(cut.trim, mat);
        clothes.name = 'Tailored';
        clothes.bind(skin.skeleton, skin.bindMatrix);
        clothes.frustumCulled = false;
        skin.add(clothes);
      }
      clothes.geometry = cut.trim;
      clothes.castShadow = skin.castShadow;
      clothes.receiveShadow = skin.receiveShadow;
      clothes.material.color
        .set(jacket && suit === 1 && !shirt ? coats[jacket][1] : '#ffffff')
        .lerp(new T.Color(0xffffff), jacket === neon ? 0.4 : 0.68);
    }
    if (clothes) clothes.visible = !!cut.trim;
    return cut.base;
  };
  return { active, change };
}

// Recolour only the trouser mesh and footwear, never the hands resting
// beside the hips. Sample the existing weave to preserve denim seams.
export const fabric = `
  float shape=styleCut.x;
  float suit=styleCut.y;
  float h=suitPin.x;
  float width=abs(suitPin.y);
  float leg=1.-smoothstep(.106,.13,width);
  float pairMask=leg*(1.-smoothstep(.546+shape*.028,.551+shape*.028,h));
  pairMask*=1.-smoothstep(.43,.51,h)*blueJacket;
  float value=clamp(dot(cJacket,vec3(1.12,1.83,.81)),.22,1.65);
  if(suit>.5){
    pairMask=max(pairMask,(1.-smoothstep(.081,.098,width))*(1.-smoothstep(.579+.029*shape,.586+.029*shape,h)));
    float tights=smoothstep(.064,.077,h);
    vec3 clothColor=suit>1.5?vec3(.031,.033,.057):vec3(.039,.067,.126);
    vec3 sole=vec3(.18,.16,.14);
    vec3 leather=mix(sole,vec3(.021,.019,.03),smoothstep(.009,.012,h));
    if(suit<1.5)leather=mix(cJacket,vec3(.052,.089,.142),1.-smoothstep(.007,.014,h));
    vec3 legColor=mix(leather,clothColor*value,tights);
    diffuseColor.rgb=mix(diffuseColor.rgb,legColor,pairMask);
    // Ribbed cuffs and contrasting varsity panels.
    float cuffArea=smoothstep(.115,.139,width)*cloth;
    float cuffMark=h+.38*width;
    float band=1.-smoothstep(.002,.004,abs(abs(cuffMark-.621)-.0062));
    float edge=1.-smoothstep(.001,.0027,abs(h-(.531+shape*.031)));
    float line=clamp(cuffArea*band+edge*(1.-cuffArea),0.,1.);
    vec3 rib=suit>1.5?vec3(.91,.78,.62):vec3(.69,.795,.807);
    diffuseColor.rgb=mix(diffuseColor.rgb,rib,line*dyed*.91);
  }else if(shape>.5){
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.213,.283)*value,pairMask*smoothstep(.071,.078,h));
  }
  if(styleCut.z>.5){
    float bandStart = suit>.5 ? .538+.033*shape : .526;
    float tee=smoothstep(bandStart,bandStart+.03,h)*(1.-smoothstep(.797,.815,h));
    float nearBody=1.-smoothstep(.078,.127,width);
    vec3 dye=inkColor*(.83+.24*value);
    if(inkStrength>1.5)dye=tinted;
    // The cookie head shares this mesh. Keep the tucked lining below
    // the waist even when the shirt mask falls back to zero at the neck.
    float lining=suit>.5 ? (1.-smoothstep(bandStart,bandStart+.03,h))*(1.-smoothstep(.09,.118,width)) : 0.;
    diffuseColor.rgb=mix(diffuseColor.rgb,suit>1.5?vec3(.026,.035,.062):vec3(.043,.073,.123),lining*smoothstep(.43,.477,h));
    diffuseColor.rgb=mix(diffuseColor.rgb,dye,tee*max(nearBody,blueJacket*.92));
    float forearm=smoothstep(.497,.518,h)*smoothstep(.112,.14,width);
    diffuseColor.rgb=mix(diffuseColor.rgb,dye,forearm*(1.-smoothstep(.553,.597,h))*.94);
    float ribbing=1.-smoothstep(.0031,.0055,abs(h+.28*width-.58));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.87,.824,.7),ribbing*step(.128,width)*.95);
  }`;
