// Run from the repo root after installing the offline tools listed in sui-prepare.cjs.
// node toy/oshi/crew-prepare.cjs "path/to/tripo3d"
// Append role IDs for a partial rebuild, for example rhea chu2u kloa nailv.
// The game packs only the resulting GLBs. No source files are written or uploaded.
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const { createRequire } = require('node:module');
const path = require('node:path');

const dep = createRequire(path.resolve('tmp/oshi/package.json'));
const { NodeIO, Logger } = dep('@gltf-transform/core');
const { ALL_EXTENSIONS, EXTTextureWebP } = dep('@gltf-transform/extensions');
const { getBounds, meshopt, weld } = dep('@gltf-transform/functions');
const { MeshoptEncoder, MeshoptDecoder } = dep('meshoptimizer');
const sharp = dep('sharp');
const { Quaternion, Vector3 } = dep('three');

// The P2.0 revisions and single-tail Izayoi supersede earlier exports in the same folders.
// [role, name, relative original, SHA-256 of that exact Tripo export]
const cast = [
  ['rhea', '瑞娅', '09-rhea/rhea-v3-p2-rigged.glb', '7243953271792d4ea77b82f9f93eced6f0fb7bf01da8233d37f2a82ceda42d9b'],
  [
    'harei',
    '花礼',
    '10-harei/harei-v3-p2-rigged.glb',
    '05c07a20ea5c94b1b6f1c99afee7f680625deb467ec0b53c701ad325fa9c86f7',
  ],
  ['sumi', '礼墨', '11-sumi/sumi-v3-p2-rigged.glb', '510060c4523d72ac3d0c70b66b3aa75ff0172a09143b185e8899d607437e0308'],
  ['seki', '星汐', '12-seki/seki-v4-rigged.glb', 'e5a89f3c15dcfea25275dbfe8868779fe7508c592c86d24ffc4d2c255da7f8a5'],
  ['hazel', '灰泽满', '13-hazel/hazel-rigged.glb', '63576da5007605deaeb50a9435dae068a58e7d32f743a7a9f9448d99fcbf9c73'],
  [
    'manqu',
    '满区',
    '14-manqu/manqu-v2-textured.glb',
    'd06ee28b4b095f632b29f85236052e818c373ec53e13e5ca9b813c2d33326b5f',
  ],
  ['azi', '阿梓', '15-azi/azi-rigged.glb', 'fecfd19bbf3eb53802d0291c20f42058bd26433dc930ffbc138eda87c7777ffb'],
  ['kloa', '克罗雅', '16-kloa/kloa-rigged.glb', '63677bdf60458e98271710cb2eacb5c2060b2d0890b4089fa78ddebd6a1fdd46'],
  [
    'viridis',
    '小松绿',
    '17-viridis/viridis-v3-rigged.glb',
    '327fd1795121b7abd74d7a1b382a4ca5cc473c14871846a8307c055f10530163',
  ],
  [
    'xingsha',
    '时守星沙',
    '18-tokimori-xingsha/tokimori-xingsha-rigged.glb',
    '896ea681d69cb911597338d883259f896960188f7e8a6b026e140ed6f5767f37',
  ],
  ['chu2u', '羽啾', '19-chu2u/chu2u-rigged.glb', '5e920aebd11e6e59d9f91882e4ed0b003dea75287bd3d9ab0e899a34e93b359a'],
  ['yua', '悠亚', '20-yua/yua-rigged.glb', '32be44c2af4cac9fe4d89d3fdb24d2bf85e3be7f87a7f66ada20926e909cac4b'],
  [
    'mitsuri',
    '三理',
    '21-mitsuri/mitsuri-rigged.glb',
    '1785c735b8d30bc298f7a7f5afe400728703ad4bae80e4505f9bb61e537ae26d',
  ],
  ['liko', '莉蔻', '22-liko/liko-rigged.glb', '12cb3ce72b70c32f3287dd315b440a92660844cb43ef321115d37e9d927ef426'],
  [
    'izayoi',
    '十六萤',
    '23-izayoi/izayoi-single-tail-rigged.glb',
    '91345b174ca0896c7b7a67dfc4dd4bb3fc048a0ffa66a836eae72218159b4ec2',
  ],
  ['sumire', '枝堇', '24-sumire/sumire-rigged.glb', '7bc254def635fc2774ffd83e9ec6dbdf0e5a4cfe0157126289aa987d35447344'],
  ['joi', '轴伊', '25-joi/joi-rigged.glb', '5f841d9359b7ce338f9f26aab6a1fa0ff29f8c61f9b85973cc700461f6827aa1'],
  [
    'nightin',
    '南町',
    '26-nightin/nightin-rigged.glb',
    '64a7535355014adacf96812c876cd3cadd22b48fa4d2160f4968fcdffef427ae',
  ],
  [
    'michiya',
    '未知夜',
    '27-michiya/michiya-rigged.glb',
    '77a62321b713cb2620328fa234ecc820118ad0680d94c2ade7ac15d2614ce2fe',
  ],
  [
    'nailv',
    '明前奶绿',
    '28-mingqian-nailv/mingqian-nailv-rigged.glb',
    '2e72991b85f43ed433176c1caf2f1ae6d585884f1cd8890204906171220b2e4e',
  ],
];

// Two P2.0 models have isolated head/veil vertices attached solely to a stationary
// neutral_bone. Copy the nearest weighted vertex so those corners follow the head.
function attachLooseCorners(primitive, joints) {
  const neutral = joints.findIndex((j) => j.getName() === 'neutral_bone');
  if (neutral < 0) return;
  const p = primitive.getAttribute('POSITION');
  const ids = primitive.getAttribute('JOINTS_0');
  const weights = primitive.getAttribute('WEIGHTS_0');
  const loose = new Set();
  for (let i = 0; i < p.getCount(); i++) {
    if (ids.getElement(i, [])[0] === neutral && weights.getElement(i, [])[0] === 1) loose.add(i);
  }
  for (const i of loose) {
    const [x, y, z] = p.getElement(i, []);
    let nearest = -1;
    let distance = Infinity;
    for (let j = 0; j < p.getCount(); j++) {
      if (loose.has(j)) continue;
      const [u, v, w] = p.getElement(j, []);
      const d = (x - u) ** 2 + (y - v) ** 2 + (z - w) ** 2;
      if (d < distance) {
        nearest = j;
        distance = d;
      }
    }
    assert(distance < 0.001, 'A loose vertex has no nearby weighted surface');
    ids.setElement(i, ids.getElement(nearest, []));
    weights.setElement(i, weights.getElement(nearest, []));
  }
}

function align(doc, role, joints) {
  const scene = doc.getRoot().listScenes()[0];
  const [anchor] = scene.listChildren();
  assert.equal(scene.listChildren().length, 1);
  assert.deepEqual(anchor.getRotation(), [0, 0, 0, 1]);
  // +X forward in the file becomes +Z after Puppet's shared -90° rotation.
  if (role === 'seki') anchor.setRotation([0, Math.SQRT1_2, 0, Math.SQRT1_2]);
  const { min, max } = getBounds(scene);
  const scale = 1 / (max[1] - min[1]);
  const joint = (name) => joints.find((j) => j.getName() === `mixamorig:${name}`).getWorldTranslation();
  const hips = joints.length ? joint('Hips') : [0, 0, 0];
  // Pivot around the hips even for an asymmetric hairstyle or a large tail.
  anchor.setScale([scale, scale, scale]);
  anchor.setTranslation([-hips[0] * scale, -min[1] * scale, -hips[2] * scale]);
  if (joints.length) assert(joint('LeftArm')[2] < joint('RightArm')[2]);
}

// Some pairs of shoes touch at rest. Tripo blended their weights across
// legs, tearing them apart during a stride. Yua's toes also share faces.
// Close each side of that small seam with the original boundary triangles.
function separateSneakers(primitive, center = 0) {
  const indices = primitive.getIndices().getArray();
  const pos = primitive.getAttribute('POSITION');
  const seam = [];
  let x = 0;
  let y = 0;
  for (let i = 0; i < indices.length; i += 3) {
    const vs = Array.from(indices.subarray(i, i + 3), (idx) => pos.getElement(idx, []));
    if (vs.some((v) => v[1] > 0.09)) continue;
    const signs = vs.map((v) => (v[2] < center ? -1 : 1));
    const majority = signs[0] + signs[1] + signs[2];
    if (Math.abs(majority) !== 1) continue;
    const odd = signs.indexOf(-majority);
    seam.push([i + odd, indices[i + ((odd + 1) % 3)], indices[i + ((odd + 2) % 3)], majority]);
    x += vs[odd][0];
    y += vs[odd][1];
  }
  assert(seam.length && seam.length < 100);
  const count = pos.getCount();
  for (const attr of primitive.listAttributes()) {
    const src = attr.getArray();
    const dst = new src.constructor(src.length + seam.length * attr.getElementSize());
    dst.set(src);
    attr.setArray(dst);
  }
  const uv = primitive.getAttribute('TEXCOORD_0');
  const normal = primitive.getAttribute('NORMAL');
  seam.forEach(([index, a, b, side], i) => {
    const n = count + i;
    for (const attr of primitive.listAttributes()) attr.setElement(n, attr.getElement(a, []));
    indices[index] = n;
    pos.setElement(n, [x / seam.length, y / seam.length, center + side * 0.00025]);
    normal.setElement(n, [0, 0, -side]);
    const uvB = uv.getElement(b, []);
    uv.setElement(
      n,
      uv.getElement(a, []).map((v, k) => (v + uvB[k]) / 2),
    );
  });
}

// Find separate surfaces up to a horizontal cut, joining duplicate UV seams
// by position. This keeps the long hems distinct from the legs underneath.
function lowerSurfaces(primitive, cut) {
  const pos = primitive.getAttribute('POSITION');
  const idx = primitive.getIndices().getArray();
  const parents = new Map();
  const unique = new Map();
  const groups = new Map();
  function find(i) {
    let k = i;
    while (k !== parents.get(k)) k = parents.get(k);
    parents.set(i, k);
    return k;
  }
  for (let i = 0; i < pos.getCount(); i++) {
    const v = pos.getElement(i, []);
    if (v[1] > cut) continue;
    const key = v.map((n) => Math.round(n * 10000)).join();
    parents.set(i, unique.get(key) ?? i);
    unique.set(key, i);
  }
  for (let i = 0; i < idx.length; i += 3) {
    for (let k = 0; k < 3; k++) {
      const a = idx[i + k];
      const b = idx[i + ((k + 1) % 3)];
      if (parents.has(a) && parents.has(b)) parents.set(find(a), find(b));
    }
  }
  for (const i of parents.keys()) {
    const root = find(i);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(i);
  }
  return groups.values();
}

function writeWeights(ids, weights, i, influences) {
  const list = Array.from(influences)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);
  while (list.length < 4) list.push([0, 0]);
  const total = list.reduce((sum, entry) => sum + entry[1], 0);
  assert(total > 0 && list.every(([index]) => index >= 0));
  ids.setElement(
    i,
    list.map(([index]) => index),
  );
  weights.setElement(
    i,
    list.map(([, weight]) => weight / total),
  );
}

function separateLegs(primitive, joints, role) {
  if (!['rhea', 'harei', 'yua', 'mitsuri', 'izayoi', 'nailv'].includes(role)) return;
  if (role === 'yua') separateSneakers(primitive);
  const jointNames = joints.map((j) => j.getName().replace('mixamorig:', ''));
  const index = (name) => jointNames.indexOf(name);
  const pos = primitive.getAttribute('POSITION');
  const ids = primitive.getAttribute('JOINTS_0');
  const weights = primitive.getAttribute('WEIGHTS_0');
  const long = role === 'rhea' || role === 'nailv';
  const smooth = (v) => {
    const t = Math.max(0, Math.min(1, v));
    return t * t * (3 - 2 * t);
  };
  const cut = long ? 0.418 : 0.18;
  for (const group of lowerSurfaces(primitive, cut)) {
    const min = Math.min(...group.map((i) => pos.getElement(i, [])[1]));
    if (min < 0.01) {
      const side = group.reduce((s, i) => s + pos.getElement(i, [])[2], 0) < 0 ? 'Left' : 'Right';
      for (const i of group) {
        const [, y] = pos.getElement(i, []);
        if (y > (role === 'rhea' ? 0.405 : 0.18)) continue;
        const old = ids.getElement(i, []);
        const fixed = new Map();
        weights.getElement(i, []).forEach((w, k) => {
          if (!w) return;
          const bone = index(jointNames[old[k]].replace(/^(Left|Right)/, side));
          fixed.set(bone, (fixed.get(bone) || 0) + w);
        });
        writeWeights(ids, weights, i, fixed);
      }
    } else if (long && group.length > 1000) {
      for (const i of group) {
        const [, y, z] = pos.getElement(i, []);
        const falloff = smooth((cut - y) / 0.095);
        const left = smooth((0.08 - z) / 0.16);
        const hem = role === 'rhea' ? 0.62 : 0.36;
        const assigned = new Map([
          [index('Hips'), (1 - hem) * falloff],
          [index('LeftUpLeg'), hem * left * falloff],
          [index('RightUpLeg'), hem * (1 - left) * falloff],
        ]);
        const old = ids.getElement(i, []);
        weights
          .getElement(i, [])
          .forEach((w, k) => assigned.set(old[k], (assigned.get(old[k]) || 0) + w * (1 - falloff)));
        writeWeights(ids, weights, i, assigned);
      }
    }
  }
}

// Match the other actors' low A-pose, leaving room for the shared idle
// animation to lower the arms without pushing them through the clothes.
function openArms(joints, role) {
  if (!joints.length) return;
  for (const side of ['Left', 'Right']) {
    const joint = (suffix) => joints.find((j) => j.getName() === `mixamorig:${side}${suffix}`);
    const arm = joint('Arm');
    const a = arm.getWorldTranslation();
    const h = joint('Hand').getWorldTranslation();
    const angle = Math.atan2(Math.abs(h[2] - a[2]), a[1] - h[1]);
    const extra = Math.max(0, (['izayoi', 'nailv', 'joi'].includes(role) ? 0.67 : 0.602) - angle);
    if (!extra) continue;
    const axis = new Quaternion().fromArray(arm.getParentNode().getWorldRotation());
    const turn = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), side === 'Left' ? extra : -extra);
    const rest = new Quaternion().fromArray(arm.getRotation());
    const local = axis.clone().invert().multiply(turn).multiply(axis);
    arm.setRotation(local.multiply(rest).toArray());
  }
}

// Soften abrupt hand/garment influences along connected edges. Restrict the
// pass to the affected hem or belt band so eyelids and fingers keep detail.
function softenCloth(primitive, joints, role) {
  const bands = {
    rhea: [0.29, 0.667],
    chu2u: [0.43, 0.612],
    kloa: [0.2, 0.36],
    sumi: [0.36, 0.63],
    yua: [0.42, 0.64],
    izayoi: [0.21, 0.62],
    joi: [0.17, 0.42],
    nailv: [0.29, 0.701],
    sumire: [0.43, 0.61],
    liko: [0.43, 0.63],
    mofu: [0.47, 0.675],
  };
  if (!bands[role]) return;
  const [lower, upper] = bands[role];
  const pos = primitive.getAttribute('POSITION');
  const ids = primitive.getAttribute('JOINTS_0');
  const weights = primitive.getAttribute('WEIGHTS_0');
  const tags = joints.map((j) => j.getName().replace('mixamorig:', ''));
  const hips = tags.indexOf('Hips');
  const anchors = new Set();
  if (role === 'sumi' || role === 'rhea') {
    const skirt = Array.from(lowerSurfaces(primitive, 0.65)).sort((a, b) => b.length - a.length)[0];
    for (const i of skirt) anchors.add(i);
  }
  const base = new Map();
  const vs = [];
  const rel = new Map();
  for (let i = 0; i < pos.getCount(); i++) {
    const v = pos.getElement(i, []);
    if (v[1] < lower || v[1] > upper) continue;
    // Mofu's snagged ribbons are behind the waist. Leave hands and the bow untouched.
    if (role === 'mofu' && (v[0] > 0.065 || Math.abs(v[2]) > 0.143)) continue;
    const hash = v.map((n) => Math.round(n * 50000)).join();
    if (!base.has(hash)) {
      const idx = ids.getElement(i, []);
      const w = weights.getElement(i, []);
      const map = new Map();
      idx.forEach((j, k) => {
        if (!w[k]) return;
        const bone = anchors.has(i) && /Arm|Hand/.test(tags[j]) ? hips : j;
        map.set(bone, (map.get(bone) || 0) + w[k]);
      });
      const node = { links: new Set(), map };
      vs.push(node);
      base.set(hash, node);
    }
    rel.set(i, base.get(hash));
  }
  const triangles = primitive.getIndices().getArray();
  for (let i = 0; i < triangles.length; i += 3) {
    for (let k = 0; k < 3; k++) {
      const a = rel.get(triangles[i + k]);
      const b = rel.get(triangles[i + ((k + 1) % 3)]);
      if (a && b && a !== b) {
        a.links.add(b);
        b.links.add(a);
      }
    }
  }
  const passes = role === 'kloa' ? 12 : role === 'nailv' ? 11 : 5;
  for (let pass = 0; pass < passes; pass++) {
    for (const v of vs) {
      const value = new Map();
      const add = (other, amount) => other.map.forEach((w, k) => value.set(k, (value.get(k) || 0) + amount * w));
      const blend = v.links.size ? 0.66 : 0;
      add(v, 1 - blend);
      for (const other of v.links) add(other, blend / v.links.size);
      v.next = new Map(Array.from(value).filter((pair) => pair[1] > 0.002));
    }
    for (const v of vs) v.map = v.next;
  }
  for (const [i, v] of rel) writeWeights(ids, weights, i, v.map);
}

// Each seam below was traced once on the pinned Tripo mesh. Numbers are offsets
// into its triangle index buffer, one per crossing face. The offset points to
// the corner on the opposite surface. The SHA check rejects any changed export.
// A fresh vertex lets both sides keep their original UV islands and skinning.
function reserveCorners(primitive, count) {
  for (const attr of primitive.listAttributes()) {
    const src = attr.getArray();
    const dst = new src.constructor(src.length + count * attr.getElementSize());
    dst.set(src);
    attr.setArray(dst);
  }
}

// Kloa's tail and calf share a curved strip. A fan through its centroid
// would cut into both surfaces, so unwrap it along the calf and triangulate
// the two rims separately, favouring short edges with matching winding.
function stitchCalf(primitive, caps) {
  const indices = primitive.getIndices().getArray();
  const pos = primitive.getAttribute('POSITION');
  const uv = primitive.getAttribute('TEXCOORD_0');
  const normal = primitive.getAttribute('NORMAL');
  const key = ([x, y, z]) => [x, y, z].map((v) => Math.round(v * 50000)).join(',');
  const theta = ([x, , z]) => Math.atan2(x - 0.016, z - 0.032);
  const project = (p) => [theta(p) * 0.029, p[1]];
  const controls = new Map();
  const patch = new Map();
  const alter = new Set();
  const add = (p, mode, level) => {
    const code = key(p);
    if (!controls.has(code)) controls.set(code, { mode, level });
  };
  for (const [mode, cap] of caps.entries()) {
    const edges = new Map();
    for (const offset of cap) {
      const t = offset - (offset % 3);
      const a = indices[t + ((offset + 1) % 3)];
      const b = indices[t + ((offset + 2) % 3)];
      edges.set(key(pos.getElement(a, [])), { a, b, offset });
    }
    let next = edges.values().next().value;
    const ring = [];
    do {
      ring.push(next.a);
      next = edges.get(key(pos.getElement(next.b, [])));
    } while (next && next.a !== ring[0] && ring.length < cap.length);
    assert.equal(ring.length, cap.length);
    const pts = ring.map((a) => pos.getElement(a, []));
    pts.forEach((p) => add(p, mode, 0));
    const n = ring.length;
    const shape = pts.map(project);
    const orient = (i, j, k) => {
      const [ax, ay] = shape[i];
      const [bx, by] = shape[j];
      const [cx, cy] = shape[k];
      return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    };
    const sign = Math.sign(pts.reduce((s, p, i) => s + orient(0, i, (i + 1) % n), 0));
    const span = (a, b) => pts[a].reduce((s, q, j) => s + (q - pts[b][j]) ** 2, 0);
    // Exclude any existing diagonal on the back of the tube. Reusing one
    // would leave an edge shared by four faces.
    const boundary = new Map(pts.map((p, i) => [key(p), i]));
    const occupied = new Set();
    for (let t = 0; t < indices.length; t += 3) {
      const tri = [0, 1, 2].map((k) => boundary.get(key(pos.getElement(indices[t + k], []))));
      for (let e = 0; e < 3; e++) {
        const a = tri[e];
        const b = tri[(e + 1) % 3];
        if (a == null || b == null || Math.abs(a - b) === 1 || Math.abs(a - b) === n - 1) continue;
        occupied.add(Math.min(a, b) * n + Math.max(a, b));
      }
    }
    const scores = Array.from({ length: n }, () => new Float64Array(n));
    const split = Array.from({ length: n }, () => new Uint16Array(n));
    for (let size = 2; size < n; size++) {
      for (let i = 0; i + size < n; i++) {
        const j = i + size;
        scores[i][j] = Infinity;
        if (occupied.has(i * n + j)) continue;
        for (let k = i + 1; k < j; k++) {
          const cost =
            scores[i][k] +
            scores[k][j] +
            span(i, j) +
            span(i, k) +
            span(k, j) +
            (sign * orient(i, k, j) <= 0 ? 0.005 : 0);
          if (cost < scores[i][j]) {
            scores[i][j] = cost;
            split[i][j] = k;
          }
        }
      }
    }
    const triangles = [];
    const fill = (i, j) => {
      if (i + 1 >= j) return;
      const k = split[i][j];
      triangles.push([i, k, j]);
      fill(i, k);
      fill(k, j);
    };
    assert(Number.isFinite(scores[0][n - 1]));
    fill(0, n - 1);
    const area = (tri) => Math.abs(orient(...tri));
    triangles.sort((a, b) => area(b) - area(a));
    // A ring with n edges yields n-2 faces. Split one face in three so the
    // original triangle count, material and primitive ranges are preserved.
    const [i, j, k] = triangles.shift();
    const middle = pts[i].map((x, c) => (x + pts[j][c] + pts[k][c]) / 3);
    add(middle, mode, 0);
    pts.push(middle);
    ring.push(ring[i]);
    triangles.push([i, j, n], [j, k, n], [k, i, n]);
    assert.equal(triangles.length, n);
    cap.forEach((offset, t) => {
      const start = offset - (offset % 3);
      const face = triangles[t];
      patch.set(
        start,
        face.map((q) => ({ i: ring[q], p: pts[q] })),
      );
      alter.add(start);
    });
  }
  // Feather only the two neighbouring rings, keeping distant UVs untouched.
  const faces = new Map();
  for (let t = 0; t < indices.length; t += 3) {
    const face =
      patch.get(t) ||
      [0, 1, 2].map((k) => ({
        i: indices[t + k],
        p: pos.getElement(indices[t + k], []),
      }));
    if (face.every((a) => a.p[1] < 0.16 || a.p[1] > 0.285)) continue;
    faces.set(t, face);
  }
  for (let level = 1; level <= 2; level++) {
    for (const [t, face] of faces) {
      const hit = face.map((a) => controls.get(key(a.p))).find((v) => v && v.level < level);
      if (!hit) continue;
      for (const a of face) add(a.p, hit.mode, level);
      alter.add(t);
    }
  }
  for (const [t, face] of faces) {
    if (face.some((a) => controls.has(key(a.p)))) alter.add(t);
  }
  let cursor = pos.getCount();
  reserveCorners(primitive, alter.size * 3);
  for (const start of alter) {
    const face = faces.get(start);
    const points = face.map((a) => controls.get(key(a.p))).filter(Boolean);
    const { mode } = points[0];
    assert(points.every((c) => c.mode === mode));
    for (const [k, { i, p }] of face.entries()) {
      const n = cursor++;
      const c = controls.get(key(p));
      for (const attr of primitive.listAttributes()) attr.setElement(n, attr.getElement(i, []));
      const t = theta(p);
      const sx = Math.sin(t);
      const sz = Math.cos(t);
      const y = p[1];
      if (c) {
        const blend = [1, 0.96, 0.37][c.level];
        const radius = Math.hypot(p[0] - 0.016, p[2] - 0.032);
        if (mode === 0) {
          const r = radius + blend * (0.027 - Math.abs(y - 0.233) * 0.047 - radius);
          pos.setElement(n, [0.016 + r * sx, y, 0.032 + r * sz]);
          const v = new Vector3().fromArray(normal.getElement(i, []));
          normal.setElement(
            n,
            v
              .lerp(new Vector3(sx, -0.041, sz), blend)
              .normalize()
              .toArray(),
          );
        } else {
          const fade = Math.min(1, Math.max(0, (2.17 + t) / 0.75), Math.max(0, (1.19 - t) / 0.52));
          const r = radius + blend * fade * 0.004;
          pos.setElement(n, [0.016 + r * sx, y, 0.032 + r * sz]);
          if (c.level === 0) normal.setElement(n, [-sx, 0.01, -sz]);
        }
      }
      if (points.some((control) => control.level <= 1)) {
        // Sample the original dark tail and clear skin regions, away from the
        // baked contact shadow. All texture bytes remain unchanged.
        const [u, v] = mode ? [0.09546, 0.30249] : [0.28833, 0.25097];
        uv.setElement(n, [u + t * 0.0008, v + (y - 0.22) * 0.028]);
      }
      indices[start + k] = n;
    }
  }
}

// Small circular contacts can be closed in place with one fan per side.
function splitContact(primitive, groups) {
  const indices = primitive.getIndices().getArray();
  const pos = primitive.getAttribute('POSITION');
  const uv = primitive.getAttribute('TEXCOORD_0');
  const normal = primitive.getAttribute('NORMAL');
  const size = pos.getCount();
  reserveCorners(primitive, groups.flat(2).length);
  let n = size;
  for (const seam of groups) {
    for (const cap of seam) {
      const center = new Vector3();
      const axis = new Vector3();
      const adjacent = cap.map((offset) => {
        const t = offset - (offset % 3);
        const a = indices[t + ((offset + 1) % 3)];
        const b = indices[t + ((offset + 2) % 3)];
        const corner = new Vector3().fromArray(pos.getElement(a, []));
        center.add(corner);
        axis.add(new Vector3().fromArray(pos.getElement(indices[offset], [])).sub(corner));
        return [a, b];
      });
      center.multiplyScalar(1 / cap.length);
      axis.normalize();
      for (const [k, offset] of cap.entries()) {
        const [a, b] = adjacent[k];
        for (const attr of primitive.listAttributes()) attr.setElement(n, attr.getElement(a, []));
        pos.setElement(n, center.toArray());
        normal.setElement(n, axis.toArray());
        const other = uv.getElement(b, []);
        uv.setElement(
          n,
          uv.getElement(a, []).map((x, i) => (x + other[i]) * 0.5),
        );
        indices[offset] = n++;
      }
    }
  }
}

// Two locks below Nailv's left wrist were welded to her dress. Separate
// them, then transfer stray finger influences on the train to the hips.
function releaseNailv(primitive, joints) {
  splitContact(primitive, [
    [
      [199715, 199740, 228468, 228143, 228459, 228146, 228297, 228249, 228275, 228269],
      [199723, 199739, 228467, 228147, 228455, 228248, 228380, 228265, 228280, 228270, 228276],
    ],
    [
      [230210, 230216, 231011, 230223, 231014, 230226, 230991, 230814, 230955, 230823, 230949, 230844, 230874, 230862],
      [
        230211, 230217, 231016, 230221, 231018, 230807, 231024, 230821, 230966, 230990, 230839, 230948, 230857, 230888,
        230908,
      ],
    ],
  ]);
  const pos = primitive.getAttribute('POSITION');
  const ids = primitive.getAttribute('JOINTS_0');
  const weights = primitive.getAttribute('WEIGHTS_0');
  const tags = joints.map((j) => j.getName().replace('mixamorig:', ''));
  const hips = tags.indexOf('Hips');
  const smooth = (v) => {
    const a = Math.max(0, Math.min(1, v));
    return a * a * (3 - 2 * a);
  };
  let hands = 0;
  const cut = 0.558;
  for (const vs of lowerSurfaces(primitive, cut)) {
    if (vs.length < 10) continue;
    const coords = vs.map((i) => pos.getElement(i, []));
    const minY = Math.min(...coords.map((v) => v[1]));
    const maxZ = Math.max(...coords.map((v) => Math.abs(v[2])));
    const hand = minY > 0.411 && maxZ > 0.248;
    if (hand) hands++;

    for (const i of vs) {
      const [, y, z] = pos.getElement(i, []);
      const a = smooth((cut - y) / 0.077);
      if (!a) continue;
      const v = new Map();
      const idx = ids.getElement(i, []);
      const wrist = tags.indexOf(`${z < 0 ? 'Left' : 'Right'}Hand`);
      weights.getElement(i, []).forEach((w, k) => {
        if (!w) return;
        const b = idx[k];
        const f = (hand ? !/Hand|Arm/.test(tags[b]) : /Hand|Arm|Shoulder/.test(tags[b])) ? a : 0;
        v.set(b, (v.get(b) || 0) + w * (1 - f));
        const anchor = hand ? wrist : hips;
        if (f) v.set(anchor, (v.get(anchor) || 0) + w * f);
      });
      writeWeights(ids, weights, i, v);
    }
  }
  assert.equal(hands, 2);
}

// A second tiny weld between the knees would otherwise stretch across
// the opening left by the tail. Release both surfaces before reweighting.
function freeTail(primitive, joints) {
  splitContact(primitive, [
    [
      [117725, 132814, 132816, 132828, 132837],
      [117727, 132812, 132824, 132835, 132841],
    ],
  ]);
  stitchCalf(primitive, [
    [
      66756, 66760, 66765, 76139, 66771, 76141, 66795, 67243, 66813, 67261, 66821, 67264, 67279, 66833, 66868, 67289,
      66884, 66905, 95491, 67154, 95503, 67169, 95518, 67172, 95533, 67087, 67127, 96046, 67063, 67069, 96052, 67059,
      112264, 67510, 95652, 67507, 95628, 67490, 67492, 95616, 67447, 67453, 95613, 67423, 67432, 67769, 67406, 67419,
      67771, 67377, 67410, 67392,
    ],
    [
      66755, 66763, 67211, 67212, 66782, 67232, 66793, 67239, 66811, 67257, 66826, 67291, 66874, 95489, 66907, 95496,
      66910, 95514, 67156, 67159, 95526, 67173, 96044, 67071, 96048, 67058, 96035, 67046, 112267, 67048, 95656, 67497,
      95650, 67479, 95626, 67437, 95611, 67416, 67774, 95609, 67374, 67776, 67373, 67396,
    ],
  ]);
  const pos = primitive.getAttribute('POSITION');
  const ids = primitive.getAttribute('JOINTS_0');
  const weights = primitive.getAttribute('WEIGHTS_0');
  const tags = joints.map((j) => j.getName().replace('mixamorig:', ''));
  const smooth = (v) => {
    const a = Math.max(0, Math.min(1, v));
    return a * a * (3 - 2 * a);
  };
  let legs = 0;
  let tails = 0;
  for (const vs of lowerSurfaces(primitive, 0.38)) {
    const minY = Math.min(...vs.map((i) => pos.getElement(i, [])[1]));
    if (minY > 0.001) continue;
    legs++;
    const side = vs.reduce((s, i) => s + pos.getElement(i, [])[2], 0) < 0 ? 'Left' : 'Right';

    for (const i of vs) {
      const y = pos.getElement(i, [])[1];
      if (y < 0.288) continue;
      const old = ids.getElement(i, []);
      const fixed = new Map();
      weights.getElement(i, []).forEach((w, k) => {
        if (!w) return;
        const b = tags.indexOf(tags[old[k]].replace(/^(Left|Right)/, side));
        fixed.set(b, (fixed.get(b) || 0) + w);
      });
      writeWeights(ids, weights, i, fixed);
    }
  }
  for (const vs of lowerSurfaces(primitive, 0.31)) {
    if (vs.length < 10) continue;
    const minY = Math.min(...vs.map((i) => pos.getElement(i, [])[1]));

    if (minY < 0.08) continue;
    tails++;
    // Keep the helix visible at rest. Transfer increasing weight to the
    // hips toward the pointed end, allowing it to trail the moving knee.
    for (const i of vs) {
      const [x, y, z] = pos.getElement(i, []);
      const shift = smooth((0.316 - y) / 0.087) * smooth((y - 0.108) / 0.088);
      pos.setElement(i, [x + shift * 0.008 * Math.tanh((y - 0.211) * 78), y, z + shift * 0.024]);
      const up = smooth((y - 0.277) / 0.064);
      const hip = smooth((0.316 - y) / 0.19) * 0.34;
      writeWeights(ids, weights, i, [
        [tags.indexOf('LeftUpLeg'), up * (1 - hip)],
        [tags.indexOf('LeftLeg'), (1 - up) * (1 - hip)],
        [tags.indexOf('Hips'), hip],
      ]);
    }
  }
  assert.equal(legs, 2);
  assert.equal(tails, 1);
}

async function prepare(io, file, role, hash) {
  const original = fs.readFileSync(file);
  assert.equal(createHash('sha256').update(original).digest('hex'), hash, file);
  const doc = await io.readBinary(original);
  doc.setLogger(new Logger(Logger.Verbosity.WARN));
  const root = doc.getRoot();
  const material = root.listMaterials()[0];
  const joints = root.listSkins()[0]?.listJoints() || [];
  const primitive = root.listMeshes()[0].listPrimitives()[0];
  const count = primitive.getIndices().getCount();
  assert(role === 'manqu' ? joints.length === 0 : joints.length >= 65);
  attachLooseCorners(primitive, joints);
  separateLegs(primitive, joints, role);
  if (role === 'nailv') releaseNailv(primitive, joints);
  if (role === 'kloa') freeTail(primitive, joints);
  softenCloth(primitive, joints, role);
  align(doc, role, joints);
  openArms(joints, role);
  doc.createExtension(EXTTextureWebP).setRequired(true);
  await Promise.all(
    root.listTextures().map(async (tex) => {
      const base = tex === material.getBaseColorTexture();
      const normal = tex === material.getNormalTexture();
      const img = sharp(tex.getImage()).resize({
        width: base ? 1280 : normal ? 512 : 256,
        withoutEnlargement: true,
      });
      // Keep all three maps. Avoid chroma subsampling on the XYZ normal data.
      const bytes = base
        ? await img.webp({ quality: 90, effort: 5, smartSubsample: true }).toBuffer()
        : await img.jpeg({ quality: normal ? 84 : 80, chromaSubsampling: '4:4:4' }).toBuffer();
      tex.setImage(bytes).setMimeType(base ? 'image/webp' : 'image/jpeg');
    }),
  );
  await doc.transform(
    weld(),
    meshopt({
      encoder: MeshoptEncoder,
      level: 'high',
      quantizePosition: 15,
      quantizeTexcoord: 14,
    }),
  );
  const bytes = await io.writeBinary(doc);
  const check = (await io.readBinary(bytes)).getRoot();
  assert.equal(check.listMeshes()[0].listPrimitives()[0].getIndices().getCount(), count);
  assert.equal(check.listTextures().length, 3);
  assert.equal(check.listSkins()[0]?.listJoints().length || 0, joints.length);
  return { bytes, count, jointCount: joints.length };
}

async function main() {
  assert(process.argv[2], 'Pass the original tripo3d folder as the first argument');
  await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    'meshopt.encoder': MeshoptEncoder,
    'meshopt.decoder': MeshoptDecoder,
  });
  const dest = 'toy/oshi/models/crew';
  fs.mkdirSync(dest, { recursive: true });
  // Keep one full source mesh and its textures in memory at a time.
  const filter = new Set(process.argv.slice(3));
  const roles = filter.size ? cast.filter(([id]) => filter.has(id)) : cast;
  assert(!filter.size || roles.length === filter.size, 'Unknown crew role');
  const total = await roles.reduce(async (pending, [role, name, file, hash]) => {
    const before = await pending;
    const { bytes, count, jointCount } = await prepare(io, path.join(process.argv[2], file), role, hash);
    fs.writeFileSync(path.join(dest, `${role}.glb`), bytes);
    console.log(role, name, bytes.byteLength, 'bytes,', count / 3, 'triangles,', jointCount, 'joints');
    return before + bytes.byteLength;
  }, Promise.resolve(0));
  console.log(roles.length, 'models,', total, 'bytes');
}

module.exports = { separateSneakers, writeWeights, softenCloth };

if (require.main === module) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
