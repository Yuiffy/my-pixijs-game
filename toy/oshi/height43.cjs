// Exercise the same cut planes used by a street triangle, a line-of-sight
// check and an actor walking to the north end of Wenhui Bridge.
const assert = require('node:assert/strict');
const path = require('node:path');
const dep = require('node:module').createRequire(path.resolve('tmp/oshi/package.json'));

const build = dep('esbuild');

const output = path.resolve('tmp/oshi/height43.cjs');
build.buildSync({
  stdin: {
    contents:
      "export {PlaneGeometry} from 'three'; export {drape} from './relief-mesh';export * from './relief'; export {point,move,floor,random,clear} from './world';export {gravity} from './jump'",
    resolveDir: path.resolve('toy/oshi'),
  },
  platform: 'node',
  bundle: true,
  format: 'cjs',
  outfile: output,
});
const { PlaneGeometry, point, drape, datum, altitude, reliefTrace, gravity, floor, move, random, clear } = dep(output);

const rng = random(124515);
const test = (name, err, where) => {
  worst[name] ??= { n: 0, d: -1 };
  const entry = worst[name];
  entry.n++;
  if (err > entry.d) Object.assign(entry, { d: err, where });
};
const worst = {};
for (const [u, v, w, h, divisions] of [
  [75, -40, 460, 406, 1],
  [135, 78, 240, 130, 7],
  [230, 53, 50, 48, 2],
  [188, 82, 120, 90, 12],
]) {
  const g = drape(new PlaneGeometry(w, h, divisions, divisions).rotateX(-Math.PI / 2).translate(u, 0, v));
  const a = g.attributes.position;
  for (let i = 0; i < g.index.count; i += 3) {
    const ids = [0, 1, 2].map((j) => g.index.getX(i + j));
    const coords = ids.map((k) => [a.getX(k), a.getY(k), a.getZ(k)]);
    const avg = [0, 1, 2].map((k) => coords.reduce((sum, q) => sum + q[k] / 3, 0));
    test('triangle', Math.abs(datum(avg[0], avg[2]) - avg[1]), coords);
  }
}
for (let i = 0; i < 12000; i++) {
  const q = () => point(i % 2 ? 207 + rng() * 52 : -150 + rng() * 400, i % 2 ? 22 + rng() * 61 : rng() * 300 - 134, rng() * 13 - 4);
  const a = q();
    const b = q();
  const aa = altitude(a);
    const ab = altitude(b);
  reliefTrace(a, b, 0, (p, h) => {
    const x = (p.x + h.x) / 2;
      const z = (p.z + h.z) / 2;
    const t = Math.hypot(x - a.x, z - a.z) / Math.hypot(b.x - a.x, b.z - a.z);
    const expected = aa + (ab - aa) * t;
    test('ray', Math.abs(datum(x, z) + (p.y + h.y) / 2 - expected), [p, h]);
    return 1;
  });
}
const high = datum(232, 75) + 4.5;
for (let x = 164; x <= 209.55; x += 0.075) for (let z = 55; z <= 64; z += 0.093) {
    test('rampart', Math.abs(datum(x, z) - high), [x, z]);
  }
// The two ends of every step must agree even when the river bank bends
// across the stair. Also sample the seams in both shoulders.
for (let j = 0; j <= 120; j++) {
  const z = 76 - j / 10;
  for (let x = 202; x < 207.01; x += 0.1) {
    test('gate tread', Math.abs(datum(x, z) - datum(204.5, z)), [x, z]);
  }
}
for (const x of [226.55, 228, 230, 232, 234, 236, 237.45]) {
  for (let z = 46; z <= 85; z += 0.053) {
    const y = floor(x, z, 4.5);
    test('deck', Math.abs(datum(x, z) + y - high), [x, y, z]);
  }
}
for (const fps of [30, 60, 144]) for (const direction of [-1, 1]) {
    const body = {
      ...point(232, direction < 0 ? 84 : 42, direction < 0 ? 4.5 : 0),
      vy: 0,
      landTime: 0,
      jumping: false,
    };
    const dt = 1 / fps;
    for (let j = 0; j < Math.floor((fps * 42) / 7.1); j++) {
      move(body, 0, direction * dt * 7.1);
      gravity(body, dt);
      test('walking', Math.abs(altitude(body) - high), { ...body });
      assert(clear(body, 0.36));
    }
    assert(Math.abs(body.z - (direction < 0 ? 42 : 84)) < 0.3, JSON.stringify(body));
  }
for (const [name, v] of Object.entries(worst)) {
  console.log(name, v.n, 'max error', v.d.toExponential(3));
  if (v.d >= 0.0001) console.error(v.where);
}
for (const [k, v] of Object.entries(worst)) assert(v.d < 0.0001, `${k} ${v.d}`);
