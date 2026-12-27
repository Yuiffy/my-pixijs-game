// Tick the same short, fast steps as a dash across the last stair. Stopping
// immediately on the pavement is the case normal walk-through tests miss.
const assert = require('node:assert/strict');
const { Game, clear, floor, fresh, gravity, move, point, shafts, slope } = require('./sim.cjs');

const g = new Game(fresh());
g.start(6);
const p = g.player;
const issues = [];
let cases = 0;
for (const s of shafts) {
  for (const hz of [60, 72, 90, 120, 144, 165]) {
    for (const lateral of [-1.3, 0, 1.3]) {
      for (const distance of [0.65, 0.68, 0.973, 1.023, 1.72]) {
        const x = s.x + s.dx * distance - s.dz * lateral;
        const z = s.z + s.dz * distance + s.dx * lateral;
        const start = point(x, z, slope(x, z));
        assert(start.y < 0 && clear(start), JSON.stringify([s.letter, start]));
        Object.assign(p, start, { vy: 0, jumping: false });
        const dt = 1 / hz;
        const step = 21.2 * dt;
        for (let i = 0; i < Math.ceil(distance / step); ++i) {
          move(p, -step * s.dx, -step * s.dz);
          gravity(p, dt);
        }
        for (let i = 0; i < hz; ++i) gravity(p, dt);
        const progress = (s.x - p.x) * s.dx + (s.z - p.z) * s.dz;
        if (progress < -1e-5 || Math.abs(p.y) > 0.001 || !clear(p)) {
          issues.push([s.letter, hz, lateral, distance, point(p.x, p.z, p.y)]);
        }
        cases++;
      }
    }
  }
  // Leaving the other end still reaches B1. The back of the top
  // step must not raise a player six metres through a ceiling.
  const b = s.bottom;
  const below = point(b.x, b.z, -6);
  move(below, b.dx * 0.2, b.dz * 0.2);
  assert(Math.abs(floor(below.x, below.z, below.y) + 6) < 0.001);
  assert(Math.abs(below.y + 6) < 0.001);
  assert.equal(floor(s.x - 0.4 * s.dx, s.z - 0.4 * s.dz, -6), -6);
}
console.log(cases, 'dash arrivals at', shafts.length, 'stair mouths, missed street', issues.length, issues.slice(0, 2));
assert.equal(issues.length, 0);
