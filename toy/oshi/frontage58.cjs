// Verify that fixed landmarks still hit the centre of one shop bay after
// changing block sizes. Run without WebGL or a save.
const assert = require('node:assert/strict');
const path = require('node:path');
const build = require('../../tmp/oshi/node_modules/esbuild');
const { solids, eastLimit, eastBackdrop } = require('./sim.cjs');

const file = path.resolve('tmp/oshi/frontage58-plan.cjs');
build.buildSync({
  stdin: {
    contents: "export * from './frontage-plan';export { isStallWall } from './tastings';",
    resolveDir: __dirname,
  },
  bundle: true,
  platform: 'node',
  format: 'cjs',
  outfile: file,
});
const { streetPlan, fixed, foodBays, florist, sharedPhoto, isTenant, windows, isStallWall } = require('../../tmp/oshi/frontage58-plan.cjs');

function streets() {
  const plan = streetPlan();
  const result = [];
  for (const { type, x, z, w, d } of solids) {
    if (type !== 'block') continue;
    for (const [i, [dx, dz]] of [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ].entries()) {
      if (x - w / 2 >= eastLimit && x < eastBackdrop && (i === 0 || i === 3)) continue;
      const a = x + dx * (w / 2 + 0.025);
      const b = z + dz * (d / 2 + 0.025);
      const length = dx ? d : w;
      if (a < -150.5 || a > eastLimit || b < -120.5 || b > 153 || length < 3) continue;
      if (isStallWall(a, b, dx, dz) || (dz === 1 && z === 35 && Math.abs(x + 119.9) < 0.01)) continue;
      const snack = dz === -1 && z === -104 && (x === 20 || x === 45);
      const n = snack ? (x === 20 ? 4 : 2) : Math.max(1, Math.round(length / 6.6));
      const seed = Math.abs(Math.round(a * 10) * 73856093 + Math.round(b * 10) * 19349663 + (i + 1) * 83492791);
      for (let j = 0; j < n; j++) {
        const u = (length / n) * (j + 0.5) - length / 2;
        const px = a + dz * u;
        const pz = b - dx * u;
        const hash = snack ? seed : Math.abs(Math.imul(seed + (j + 1) * 7393, 73856093));
        const key = plan(px, pz, length / n, hash);
        let photo;
        if (isTenant(key)) [, photo] = windows[key];
        if (key === 'counter') photo = foodBays.find((p) => Math.abs(px - p.x) < 0.09 && Math.abs(pz - p.z) < 0.09).photo;
        if (key === 'original') {
          const pinned = fixed.find(([cx, cz]) => Math.abs(cx - px) < 0.09 && Math.abs(cz - pz) < 0.09);
          if (pinned) photo = pinned[0] === florist.x ? 'flower' : 'bakery';
          else {
            const index = plan.legacy(px, pz, Math.floor(hash / 2048) % 16);
            photo = sharedPhoto(index) || `original${index}`;
          }
        }
        result.push({ x: px, z: pz, key, dx, dz, photo });
      }
    }
  }
  return result;
}
const lots = streets();
const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const missing = fixed.filter(([x, z, key]) => {
  const hits = lots.filter((a) => Math.abs(a.x - x) < 0.09 && Math.abs(a.z - z) < 0.09 && a.key === key);
  if (hits.length !== 1) {
    const d = (p) => near(p, { x, z });
    console.log(
      key,
      x,
      z,
      'closest',
      [...lots]
        .sort((a, b) => d(a) - d(b))
        .slice(0, 3)
        .map((p) => [p.x.toFixed(2), p.z.toFixed(2), p.key]),
    );
  }
  return hits.length !== 1;
});
const shops = lots.filter((p) => isTenant(p.key));
const repeats = [];
const facades = lots.filter((p) => p.photo);
facades.forEach((a, i) => {
  for (const b of facades.slice(0, i)) {
    if (near(a, b) < 19.9 && a.photo === b.photo) repeats.push([a.key, b.key, a.x, a.z, b.x, b.z]);
  }
});
console.log({
  bays: lots.length,
  fixed: fixed.length,
  named: shops.length,
  facades: facades.length,
  distinct: new Set(shops.map((p) => p.key)).size,
  repeats,
  missing: missing.length,
});
assert.deepEqual(missing, []);
assert.deepEqual(lots, streets());
assert.deepEqual(repeats, []);
