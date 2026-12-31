// CPU-only survey of the open map. Run `node sightlines.cjs` from toy/summit.
// --source=dir compares a TS snapshot with the same camera and sampling rules.
// --step=6 refines long gaps. --details prints route data for level designers.
// --check enforces regression floors for the current map.
// Survey idle third-person poses at settled terrain LOD. Treat these as
// estimates: moving players, UI, small ground cover and animation vary.
// Extra close-up checks for side activities never count towards trail scores.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const T = require('three');
const esbuild = require('esbuild');

const argv = process.argv.slice(2);
const option = (key) => argv.find((a) => a.startsWith(`--${key}=`))?.split('=')[1];
const dir = path.resolve(option('source') || __dirname);
const step = Number(option('step') || 12);
if (!(step > 0 && step <= 50)) throw Error('Expected 0 < step <= 50');
const speed = 6.15 * 0.645; // Walk without Shift, from walk.ts and controls.ts
const round = (n) => Math.round(n * 10) / 10;
const key = (x, z) => `${Math.round(x * 100)}/${Math.round(z * 100)}`;

// Bundle only local modules. Do not launch a browser, audio or pointer lock.
const has = (file) => fs.existsSync(path.join(dir, file));
const read = (file) => fs.readFileSync(path.join(dir, file), 'utf8');
const bundle = path.join(__dirname, '../../tmp/summit', `survey-${process.pid}.cjs`);
esbuild.buildSync({
  stdin: {
    resolveDir: dir,
    contents: [
      "export {paths,start,islandHeight,zone} from './atlas';",
      "export * as atlas from './atlas';",
      "export {distance,bearing} from './island';",
      "export {Lens} from './world';",
      "export {devices,springs} from './routebook';",
      "export {hiker,avatar,expedition,free,footing} from './walk';",
      "export {traveler} from './hikers';",
      "export {grove,blockSize} from './stands';",
      "export {Batch,uniforms} from './paint';",
      "export {specimen} from './habitat';",
      "export {wildGarden} from './garden';",
      "export {sky} from './sky';",
      has('supper.ts')
        ? "export * as supper from './supper';export {pollSupper} from './supperPlay';" +
          "export {wildNear,wildUse} from './wildplay';export {held} from './things';"
        : '',
      has('wayside.ts') ? "export {chases} from './wayside';" : '',
      has('leaves.ts') ? "export {twins} from './leaves';" : '',
      has('vistas.ts')
        ? "export {landmarks} from './sightlines';export {drawVista} from './vistas';"
        : "export {landmarks} from './atlas';",
    ].join('\n'),
  },
  platform: 'node',
  bundle: true,
  outfile: bundle,
  alias: { three: require.resolve('three') },
  external: [require.resolve('three')],
});
let g;
try {
  g = module.require(bundle);
} finally {
  fs.unlinkSync(bundle);
}
const size = g.blockSize;
const tile = (v) => Math.floor(v / size);

// Derive fog from the actual shader. Never silently reuse old coefficients.
const shader = read('paint.ts').replace(/\s/g, '');
const fog = shader.match(
  /max\(0\.,d-([\d.]+)\)\*\((?:horizon>0\.\?)?([\d.]+)\+fogMix\*([\d.]+).*?exp\(-pow\(depth,([\d.]+)\)/,
);
if (!fog) throw Error('Update the CPU visibility model to match paint.ts veil()');
const [, clear, haze, mist, power] = fog.map(Number);
const fade = Number(shader.match(/smoothstep\(([\d.]+),horizon,d\)/)?.[1]);
const limits = read('wilderness.ts')
  .replace(/\s/g, '')
  .match(/horizon\.value=[^;]*?quality===0\?(\d+):(\d+)/);
if (fade && !limits) throw Error('Check open-world draw distance in wilderness.ts');
function retained(d, weather, horizon) {
  const depth = Math.max(0, d - clear) * (haze + weather * mist);
  const t = fade ? Math.min(1, Math.max(0, (d - fade) / (horizon - fade))) : 0;
  return Math.exp(-(depth ** power)) * (1 - t * t * (3 - 2 * t));
}

// Match scene roots by their render anchor. A single batched parent can
// contain several different interactions, sometimes active at different times.
const targets = new Map();
function target(p, name, kind, anchor = p, extra = {}) {
  const id = key(anchor.x, anchor.z);
  if (!targets.has(id)) targets.set(id, []);
  targets.get(id).push({ x: p.x, z: p.z, name, kind, ...extra });
}

// Only triangles in the relevant part of the model count. In particular
// the serving trays are not the empty baskets below them, the three fish
// are not the pools, and the photo prompt shares a location with a mould.
function station(p, action, i, device) {
  const { beach } = g.atlas;
  const { pantry, springPot, spuds, wok } = g.supper;
  const sections = {
    mold: [p, 'sand', 1.3],
    press: [spuds, 'potatoes', 2],
    ladle: [wok, 'stir', 1.8],
    stockbag: [pantry, 'packing', 1.5, 1.2, 2.7],
    dispatch: [pantry, 'packing', 1.9],
    catch: [springPot, 'fish', 2.6, 0.32, 1.7],
    cook: [springPot, 'fish', 2.2],
    tray: [beach, 'serve', 1.9, 1.25, 3, 'ready'],
    guest: [beach, 'serve', 2.8, 1, 5.7, 'ready'],
    jug: [beach, 'serve', 1.4, 1, 4, 'served'],
    photo: [beach, 'serve', 1.4, 2, 4.5, 'served'],
    menu: [p, 'menu', 2.3],
  };
  const [anchor, job, radius, low = -1, high = Infinity, phase = 'fresh'] = sections[action];
  target(p, `supper-${action}-${i}`, action === 'menu' ? 'supply' : 'play', anchor, {
    device,
    action,
    job,
    i,
    radius,
    low,
    high,
    phase,
  });
}
for (const q of g.devices[7]) {
  if (q.area >= 0) target(q, `site${q.area}`, 'play');
  else if (q.device === 'stock') target(q, q.item + q.id, 'supply');
  else if (q.device === 'camp') target(q, `camp${q.slot}`, 'rest');
  else if (q.device === 'chart') {
    const name = `paper-stack-${q.slot}`;
    target(q, name, 'supply', q, { device: q, action: 'chart', named: name, phase: 'fresh' });
  } else if (q.device === 'supper') {
    const { kind, i } = g.supper.stations[q.slot];
    station(q, kind, i, q);
  } else target(q, q.device + q.id, 'play');
}
g.supper?.presses.forEach((p, i) => station(p, 'press', i));
g.supper?.ladles.forEach((p, i) => station(p, 'ladle', i));
// Count a mushroom run or a crystal slide as one choice, like a puzzle.
g.springs[7].forEach((q, i, row) => {
  if (targets.has(key(q.x, q.z))) return;
  const previous = row[i - 1];
  const linked = q.type === 'cap' && previous?.to && g.distance(previous.to, q) < 0.01;
  const group = linked ? targets.get(key(previous.x, previous.z))[0].name : q.type + (i - (q.hue || 0));
  target(q, group, 'play');
});
for (const q of g.chases || []) target(q.points[0], `chase${q.id}`, 'play');
// Only count a visible jumping surface, not the flower or the creek scenery.
for (const pair of g.twins || []) {
  for (const p of pair.leaves) {
    target(p, `pair${pair.i}`, 'play', pair, { radius: 2.63, low: -0.5, high: 2.6 });
  }
}
const all = [...targets.values()].flat();
const playable = all.filter((q) => q.kind === 'play');
const stations = all.filter((q) => q.action);
const charts = stations.filter((q) => q.action === 'chart');
const dynamic = stations.filter((q) => ['mold', 'stockbag', 'dispatch', 'catch', 'tray', 'photo'].includes(q.action));

// Conservative reach on foot. No jumping, turns, speed boosts or detours.
function direct(p, q) {
  const d = g.distance(p, q);
  if (d > 18) return false;
  const a = g.bearing(p, q);
  for (let v = 0; v < d - 2.4; v += 0.75) {
    if (!g.free(p.x + v * Math.sin(a), p.z + v * Math.cos(a))) return false;
  }
  return true;
}

// The legacy map had seven giant specimen/arch silhouettes, without drawVista.
function legacy(batch, p, id) {
  const { x, z, arch } = p;
  if (arch) {
    const y = g.islandHeight(x, z);
    const arc = (k) => [
      x + Math.cos((k * Math.PI) / 14) * arch,
      y + Math.sin((k * Math.PI) / 14) * arch * 1.43 - 5,
      z + 3 * Math.sin(k),
    ];
    for (let k = 0; k < 14; k++) batch.tube(arc(k), arc(k + 1), 7 + Math.sin(k), 7 + Math.sin(k + 1), 0, 7);
  } else {
    for (const dx of [-19, 0, 19]) {
      const h = dx ? 40 : 74;
      const q = { ...p, x: x + dx, y: g.islandHeight(x + dx, z), size: h, variant: 0.42, radius: 3, height: h };
      g.specimen(batch, q, id);
    }
  }
}

function survey(width, height, small) {
  const camera = new T.PerspectiveCamera(59, width / height, 0.09, 1570);
  const lens = new g.Lens();
  const group = new T.Group();
  const material = new T.MeshBasicMaterial({ side: T.DoubleSide });
  const garden = g.wildGarden(group, material, material, material, 7, small);
  const weather = g.uniforms();
  const horizon = limits ? Number(limits[small ? 1 : 2]) : Infinity;
  const sky = g.sky(new T.Scene(), weather, small);
  const me = g.hiker('bird', 0, 0);
  const bird = g.traveler(group, material, material, me.color, me.hat);
  const s = { me, t: g.expedition(1, 'open'), players: [me], present: [me] };
  const tileRange = (i, j) => Math.hypot(i - tile(me.body.x), j - tile(me.body.z));
  const far = (i, j) => tileRange(i, j) > (small ? 2.4 : 3.3);
  const radius = fade ? Math.ceil(horizon / size + 1.35) : small ? 4 : 6;
  const loaded = (i, j) => tileRange(i, j) <= radius;
  const landmarks = g.landmarks.map((p, id) => {
    const models = [false, true].map((distant) => {
      const batch = new g.Batch(small);
      if (g.drawVista) g.drawVista(batch, p, distant, small);
      else legacy(batch, p, id);
      return batch.mesh(material);
    });
    return { ...p, name: `landmark${id}`, kind: 'vista', models };
  });

  // Interpolate the two triangles of each openland.ts cell at the active LOD.
  const heights = new Map();
  function vertex(x, z) {
    const k = 65536 * x + z;
    if (!heights.has(k)) heights.set(k, g.islandHeight(x, z));
    return heights.get(k);
  }
  function terrain(x, z) {
    const d = far(tile(x), tile(z)) ? 12 : 3;
    const i = Math.floor(x / d) * d;
    const j = Math.floor(z / d) * d;
    const u = (x - i) / d;
    const v = (z - j) / d;
    const b = vertex(i + d, j);
    const c = vertex(i, j + d);
    return u + v < 1
      ? vertex(i, j) * (1 - u - v) + b * u + c * v
      : vertex(i + d, j + d) * (u + v - 1) + b * (1 - v) + c * (1 - u);
  }
  const ray = new T.Raycaster();
  const stands = new Map();
  const direction = new T.Vector3();
  const blockers = [];
  function clearRay(point, targetModel) {
    const eye = camera.position;
    direction.subVectors(point, eye);
    const distance = direction.length();
    const n = Math.ceil(distance / 1.5);
    for (let k = 1; k < n; k++) {
      const a = k / n;
      if (terrain(eye.x + a * direction.x, -eye.z - a * direction.z) > eye.y + a * direction.y) return false;
    }
    // Approximate the dithered cutout close to the camera in the cover shader.
    ray.set(eye, direction.normalize());
    ray.near = 1.5;
    ray.far = distance - 0.1;
    for (const { owner, mesh } of blockers) {
      if (owner !== targetModel && ray.intersectObject(mesh, false).length) return false;
    }
    const x0 = tile(Math.min(eye.x, point.x) - 20);
    const x1 = tile(Math.max(eye.x, point.x) + 20);
    const z0 = tile(-Math.max(eye.z, point.z) - 20);
    const z1 = tile(-Math.min(eye.z, point.z) + 20);
    for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) {
        if (!loaded(i, j)) continue;
        const distant = far(i, j);
        for (const q of g.grove(i, j)) {
          if (distant && q.size <= 15) continue;
          const offset = (q.x - eye.x) * direction.z + (q.z + eye.z) * direction.x;
          if (Math.abs(offset) > q.size * 1.2) continue;
          if (!stands.has(q)) {
            if (stands.size > 900) stands.clear();
            const batch = new g.Batch(small);
            g.specimen(batch, q, g.zone(q.x, q.z));
            stands.set(q, batch.mesh(material));
          }
          if (ray.intersectObject(stands.get(q), false).length) return false;
        }
      }
    return true;
  }

  // Test points inside triangles submitted by each LOD, not bounding boxes or
  // interaction radii. A paw print alone must not count as seeing the puzzle.
  const pos = new T.Vector3();
  const corner = new T.Vector3();
  const screen = new T.Vector3();
  const renderable = (m) => m.isMesh && m.material.visible && m.layers.test(camera.layers);
  function readable(model, q, background, closeUp) {
    const samples = [];
    const vista = q.kind === 'vista';
    model.traverseVisible((m) => {
      if (!renderable(m) || background?.has(m)) return;
      if (q.named && m.name !== q.named) return;
      const { attributes, drawRange, index } = m.geometry;
      const a = attributes.position;
      const end = Math.min(index?.count ?? a.count, drawRange.start + drawRange.count);
      const stride = 3 * Math.max(1, Math.floor((end - drawRange.start) / (q.action ? 720 : vista ? 480 : 144)));
      for (let j = drawRange.start; j + 2 < end; j += stride) {
        pos.set(0, 0, 0);
        for (let k = j; k < j + 3; k++) pos.add(corner.fromBufferAttribute(a, index ? index.getX(k) : k));
        pos.multiplyScalar(1 / 3).applyMatrix4(m.matrixWorld);
        if (q.name.startsWith('site') && Math.hypot(pos.x - q.x, pos.z + q.z) > 5) continue;
        if (q.radius) {
          const y = pos.y - model.position.y;
          if (y < q.low || y > q.high || Math.hypot(pos.x - q.x, pos.z + q.z) > q.radius) continue;
        }
        screen.copy(pos).project(camera);
        if (Math.max(Math.abs(screen.x), Math.abs(screen.y), Math.abs(screen.z)) > 1) continue;
        if (retained(pos.distanceTo(camera.position), weather.fogMix.value, horizon) < 0.2) continue;
        samples.push({ x: (screen.x * width) / 2, y: (screen.y * height) / 2, point: pos.clone() });
      }
    });
    if (samples.length < 2) return 0;
    const xs = samples.map((p) => p.x);
    const ys = samples.map((p) => p.y);
    const axis = Math.max(...xs) - Math.min(...xs) > Math.max(...ys) - Math.min(...ys) ? 'x' : 'y';
    samples.sort((a, b) => b[axis] - a[axis]);
    const last = samples.length - 1;
    const count = Math.min(last, closeUp ? 96 : 12);
    if (samples[0][axis] - samples[last][axis] < 8) return 0;
    const probes = Array.from({ length: count + 1 }, (_, k) => samples[Math.round((last * k) / count)]);
    // A whole picnic is a single parent. Other parts of that same model
    // can hide a plate, diner or map and must participate in the ray test.
    const ignore = q.action ? undefined : model;
    const first = probes.find((v) => clearRay(v.point, ignore));
    if (!first) return 0;
    const end = probes.reverse().find((v) => first[axis] - v[axis] >= 8 && clearRay(v.point, ignore));
    return end ? round(first[axis] - end[axis]) : 0;
  }
  // Where props are stateful, require geometry that disappears when the
  // item is unavailable. This excludes the scenery even if a basket handle
  // or a pond rock projects into the measured part of the dish or fish.
  function backdrop(p, probe) {
    // 250 m also covers the widest picnic anchor and its full LOD range.
    const changed = dynamic.filter((q) => (probe ? q === probe : q.phase === 'fresh' && g.distance(p, q) < 250));
    if (!changed.length) return;
    const w = s.t.trek;
    const supper = { ...w.supper, refill: [...w.supper.refill], sent: [...w.supper.sent] };
    const stock = { ...w.stock };
    for (const q of changed) {
      if (q.action === 'tray') supper.refill[q.i] = s.t.elapsed + 1;
      else if (q.action === 'photo') supper.served = 2;
      else if (q.action === 'mold') supper.built += 2 ** q.i;
      else if (q.action === 'dispatch') supper.sent[1] = s.t.elapsed;
      else stock[q.device.id] = s.t.elapsed + 1;
    }
    const t = { ...s.t, trek: { ...w, supper, stock } };
    garden.update({ ...s, t }, camera, 0, false);
    const meshes = new Set();
    group.traverseVisible((m) => {
      if (m.isMesh) meshes.add(m);
    });
    return { changed, meshes };
  }
  const mounted = new Set();
  function look(p, yaw, probe) {
    me.body = g.avatar(p);
    me.body.facing = yaw;
    bird.update(me, 0, false);
    lens.reset(yaw);
    lens.track(me, camera, s.t.elapsed, width / height, 1, false, false);
    sky(p, s.t.elapsed, 30, false); // Settled weather at this pose, independent of sample order.
    const background = backdrop(p, probe);
    garden.update(s, camera, 1, false);
    group.updateMatrixWorld(true);
    const visibleTiles = landmarks.filter((q) => loaded(tile(q.x), tile(q.z)));
    const active = visibleTiles.map((q) => q.models[Number(far(tile(q.x), tile(q.z)))]);
    const objects = group.children[0].children.filter((m) => m.visible);
    blockers.length = 0;
    for (const owner of [bird.root, ...objects, ...active]) {
      owner.traverseVisible((mesh) => {
        if (renderable(mesh)) blockers.push({ owner, mesh });
      });
    }
    const seen = new Map();
    const check = (model, q) => {
      if (probe ? q !== probe : q.phase && q.phase !== 'fresh') return;
      if (q.kind === 'play') mounted.add(q.name);
      const exclude = background?.changed.includes(q) ? background.meshes : undefined;
      const spanPx = readable(model, q, exclude, probe);
      if (spanPx >= 8 && (seen.get(q.name)?.spanPx || 0) < spanPx) {
        seen.set(q.name, { name: q.name, kind: q.kind, job: q.job, meters: round(g.distance(p, q)), spanPx });
      }
    };
    for (const m of objects) {
      const parts = targets.get(key(m.position.x, -m.position.z));
      if (parts) for (const q of parts) check(m, q);
    }
    visibleTiles.forEach((q, i) => check(active[i], q));
    return Array.from(seen.values()).sort((a, b) => a.meters - b.meters);
  }

  const spawn = look(g.start, 0);
  const horizontal = (360 / Math.PI) * Math.atan(Math.tan((camera.fov * Math.PI) / 360) * camera.aspect);
  const routes = [];
  g.paths.forEach((points, id) => {
    const line = [0];
    for (let i = 1; i < points.length; i++) line.push(line[i - 1] + g.distance(points[i - 1], points[i]));
    const meters = line.at(-1);
    const n = Math.ceil(meters / step);
    const spacing = meters / n;
    function at(d) {
      if (d <= 0) return points[0];
      if (d >= meters) return points.at(-1);
      const i = line.findIndex((v) => v > d);
      const t = (d - line[i - 1]) / (line[i] - line[i - 1]);
      const a = points[i - 1];
      const b = points[i];
      return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t };
    }
    // Forward-facing camera, aimed 18 m along each direction. Midpoints
    // prevent counting an arrival twice when two short paths share a node.
    const travel = [[], []];
    for (let k = 0; k < n; k++) {
      const d = (k + 0.5) * spacing;
      const p = g.footing(at(d), g.bearing(at(d), at(d + 18)));
      if (!p) throw Error(`No free footing on path ${id} at ${round(d)}m`);
      const nearby = playable.some((q) => (!q.phase || q.phase === 'fresh') && direct(p, q));
      for (const [j, sign] of [1, -1].entries()) {
        const seen = look(p, g.bearing(p, at(d + sign * 18)));
        travel[j].push({
          spacing,
          nearby,
          seen,
          choice: new Set(seen.filter((q) => q.kind === 'play').map((q) => q.job || q.name)).size > 1,
          play: seen.some((q) => q.kind === 'play'),
          close: seen.some((q) => q.kind === 'play' && q.meters <= 60),
          interact: seen.some((q) => q.kind !== 'vista'),
          any: seen.length > 0,
        });
      }
    }
    routes.push(
      { id: `${id}>`, from: points[0], meters, rows: travel[0] },
      { id: `${id}<`, from: points.at(-1), meters, rows: travel[1].reverse() },
    );
  });
  const rows = routes.flatMap((r) => r.rows);
  const exits = routes.filter((r) => routes.filter((v) => g.distance(r.from, v.from) < 0.01).length >= 3);
  const forks = exits.flatMap((r) => r.rows.filter((q, i) => (i + 0.5) * q.spacing <= 45));
  // The shore is behind the starting camera and outside the authored
  // trails. Probe it and the other stations from legal interaction range
  // in the correct quest state, without injecting any poses into rows.
  function reaches(q) {
    if (q.device) return g.wildNear(s.t, me, true)?.index === q.device.id;
    // Walking across a ladle and landing on a press have different triggers.
    const body = { ...me.body, run: 1, air: q.action === 'press' };
    const actor = { ...me, body };
    const supper = g.supper.newSupper();
    const t = { ...s.t, trek: { ...s.t.trek, supper } };
    if (body.air) {
      g.pollSupper(t, [actor]);
      body.air = false;
    }
    g.pollSupper(t, [actor]);
    return (q.action === 'press' ? supper.mash : supper.stir) === 2 ** q.i;
  }
  function checkMap(q) {
    // Test a pickup after the outing has been running for a while. Animation
    // time is scaled in reduced motion mode, stock timers use room time.
    const stock = { ...s.t.trek.stock };
    const t = { ...s.t, elapsed: 165, trek: { ...s.t.trek, stock } };
    const actor = { ...me, hand: null };
    g.wildUse(t, actor, q.device.id);
    if (actor.hand?.item !== 'map' || actor.hand.n !== q.device.slot) return 'cannot pick up map';
    const ready = stock[q.device.id];
    if (!(ready > t.elapsed)) return 'missing map refill timer';
    actor.hand = null;
    for (const available of [false, true]) {
      t.elapsed = ready + (available ? 0.25 : -0.05);
      const take = g.wildNear(t, actor, true)?.index === q.device.id;
      if (take !== available) return 'map interaction out of sync with refill timer';
      for (const reduced of [false, true]) {
        garden.update({ ...s, t }, camera, 1, reduced);
        let visible = false;
        group.traverseVisible((m) => {
          if (m.name === q.named && renderable(m)) visible = true;
        });
        if (visible !== available) return `map model out of sync with refill timer (reduced motion: ${reduced})`;
      }
    }
  }
  function approach(q) {
    const { t } = s;
    const food = g.supper;
    const fresh = q.phase === 'fresh';
    t.elapsed = fresh ? 0 : 76;
    const state = food.newSupper();
    if (!fresh) Object.assign(state, {
      built: 7,
      prints: 7,
      mash: 7,
      stir: 255,
      sent: [2, 2, 25, 25],
      fish: food.sizeWanted(t.seed),
      served: q.phase === 'served' ? 3 : 0,
    });
    assert(food.validSupper(state, t.seed, t.elapsed), 'invalid station fixture');
    t.trek.supper = state;
    me.hand = null;
    if (q.action === 'dispatch') me.hand = g.held('broth');
    if (q.action === 'cook') me.hand = g.held('filefish', food.sizeWanted(t.seed));
    if (q.action === 'guest') me.hand = g.held(food.dishItems[food.plateFor(t.seed, q.i)]);
    let reachable = false;
    for (const r of q.device ? [2.55, 1.8] : [1.85, 1]) {
      for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 6;
        const p = { x: q.x + r * Math.sin(a), z: q.z + r * Math.cos(a) };
        if (!g.free(p.x, p.z)) continue;
        me.body = g.avatar(p);
        if (!reaches(q)) continue;
        reachable = true;
        // A close bucket viewed head-on may be hidden behind the bird.
        // Try turning to put it beside the bird, still within use distance.
        let hit;
        let yaw;
        for (const offset of [0, 0.6, -0.6]) {
          yaw = g.bearing(p, q) + offset;
          [hit] = look(p, yaw, q);
          if (hit) break;
        }
        if (!hit) continue;
        if (q.action === 'chart') {
          const error = checkMap(q);
          if (error) return { name: q.name, phase: q.phase, error };
        }
        return { ...hit, phase: q.phase, from: [round(p.x), round(p.z - g.atlas.baseZ)], yaw };
      }
    }
    return { name: q.name, phase: q.phase, error: reachable ? 'no readable mesh' : 'no valid interaction' };
  }
  const proofs = stations.map(approach);
  const trailHits = rows.flatMap((r) => r.seen.filter((q) => q.kind === 'play'));
  const hits = [...trailHits, ...proofs.filter((q) => q.kind === 'play')];
  const distinct = (list) => new Set(list.map((q) => q.name)).size;
  function stats(metric) {
    const share = (list) => round((100 * list.filter((q) => q[metric]).length) / list.length);
    const gaps = routes
      .map((r) => {
        let gap = 0;
        let worst = 0;
        let start = 0;
        r.rows.forEach((q, i) => {
          gap = q[metric] ? 0 : gap + q.spacing;
          if (gap > worst) {
            worst = gap;
            start = (i + 1) * q.spacing - gap;
          }
        });
        return { id: r.id, seconds: round(worst / speed), from: round(start), to: round(start + worst) };
      })
      .sort((a, b) => b.seconds - a.seconds);
    const middle = (gaps.length - 1) / 2;
    return {
      percent: share(rows),
      forkPercent: share(forks),
      medianMaxSeconds: round((gaps[Math.floor(middle)].seconds + gaps[Math.ceil(middle)].seconds) / 2),
      p90MaxSeconds: gaps[Math.floor(gaps.length / 10)].seconds,
      worst: gaps.slice(0, 3),
    };
  }
  return {
    width,
    height,
    small,
    horizontalFov: round(horizontal),
    spawn,
    samples: rows.length,
    modelAudit: {
      gameplayGroups: distinct(playable),
      mounted: mounted.size,
      visible: distinct(hits),
      trailNear60m: distinct(trailHits.filter((q) => q.meters <= 60)),
      near60m: distinct(hits.filter((q) => q.meters <= 60)),
      beyond120m: distinct(hits.filter((q) => q.meters >= 120)),
      farthest: hits.reduce((a, b) => (a && a.meters > b.meters ? a : b), null),
    },
    stationAudit: {
      supper: proofs.filter((q) => q.job && !q.error).length,
      charts: proofs.filter((q) => q.name.startsWith('paper-stack-') && !q.error).length,
      missing: proofs.filter((q) => q.error),
      proofs: argv.includes('--details') ? proofs : undefined,
    },
    twoPlayablePercent: round((100 * rows.filter((q) => q.choice).length) / rows.length),
    play: stats('play'),
    playWithin60m: stats('close'),
    withSuppliesAndCamps: stats('interact'),
    includingVistas: stats('any'),
    directPlayWithin18m: stats('nearby'),
    routes: argv.includes('--details') ? routes : undefined,
  };
}
const report = {
  step,
  walkMetersPerSecond: speed,
  paths: g.paths.length,
  phone: survey(390, 844, true),
  desktop: survey(1280, 720, false),
  landscape: argv.includes('--landscape') ? survey(844, 390, true) : undefined,
};
console.log(JSON.stringify(report, null, 2));
if (argv.includes('--check')) {
  for (const screen of [report.phone, report.desktop, report.landscape].filter(Boolean)) {
    const prefix = `${screen.width}×${screen.height}`;
    const plays = screen.spawn.filter((q) => q.kind === 'play');
    const audit = screen.modelAudit;
    assert(
      plays.some((q) => q.meters <= 25),
      `${prefix} needs a nearby activity at spawn`,
    );
    assert(
      plays.some((q) => q.name.startsWith('site') && q.meters > 25),
      `${prefix} missing the first puzzle`,
    );
    assert(screen.play.percent >= 78, `${prefix} too few activities visible from trails`);
    if (step <= 2) {
      assert(screen.withSuppliesAndCamps.percent >= 89, `${prefix} too few interactive views`);
      assert(screen.withSuppliesAndCamps.worst[0].seconds <= 15, `${prefix} over 15 seconds without an interaction in view`);
    }
    assert(screen.includingVistas.percent >= 88, `${prefix} too few views with points of interest`);
    assert(screen.includingVistas.p90MaxSeconds <= 20, `${prefix} prolonged gaps between points of interest`);
    assert.deepEqual(screen.stationAudit.missing, [], `${prefix} missing station models`);
    if (g.supper) {
      const { stations: devices, presses, ladles } = g.supper;
      assert.equal(screen.stationAudit.supper, devices.length + presses.length + ladles.length);
    }
    if (g.atlas.mapStacks) {
      assert.equal(g.atlas.mapStacks.length, 7);
      assert.deepEqual(charts.map((q) => q.device.slot).sort(), [0, 1, 2, 3, 4, 5, 6]);
      assert.equal(screen.stationAudit.charts, charts.length, `${prefix} missing paper maps`);
      assert(screen.spawn.some((q) => q.name === 'paper-stack-0'), `${prefix} cannot see paper map at spawn`);
      for (const q of charts) {
        assert.equal(q.device.item, 'map');
        assert(g.distance(q, g.atlas.mapStacks[q.device.slot]) < 0.01);
      }
    }
    assert.equal(audit.near60m, audit.gameplayGroups, `${prefix} missing nearby gameplay models`);
    assert(audit.beyond120m >= 0.75 * audit.gameplayGroups, `${prefix} missing distant gameplay models`);
  }
}
