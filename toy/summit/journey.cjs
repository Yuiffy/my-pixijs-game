/* eslint-disable no-await-in-loop -- This is one continuous real-input hike, in order. */
const assert = require('node:assert/strict');
const { game: g } = require('./test.cjs');

// A complete hike with no test saves or jumps between the clearings.
// The browser's own clock advances faster than wall time, including the
// timed puzzles, pickups, automatic saves, and loading of the terrain.
async function journey(pg, { state, trail, command, tap, at, advance, until, shot }) {
  await tap(pg, 'solo');
  await tap(pg, 'startWalk.1');
  const first = await until(pg, (v) => v.mode === 'solo' && v.trek?.day === 0 && v.saved === 'done', 'mountain trail');
  const seed = await pg.evaluate(() => {
    const key = 'summit.hikes.1';
    const [{ id }] = JSON.parse(localStorage.getItem(key));
    return JSON.parse(localStorage.getItem(`${key}.${id}`)).t.seed;
  });
  const log = async (stage) => {
    const v = await state(pg);
    const { self, trek, screen } = v;
    console.log(
      `${stage}, elapsed ${v.now} s, walked ${self.distance} m, discoveries ${trek.found}, marks ${trek.marks}, calls ${screen.calls}`,
    );
    assert.equal(v.rescue, 0);
    assert.equal(v.saved, 'done');
    assert(screen.triangles > 1000);
    return v;
  };
  const empty = async () => {
    const v = await state(pg);
    if (v.self.holding) assert(!(await command(pg, 'q', 900)).self.holding);
  };
  let previous = first.self.distance;
  for (let day = 0; day < 6; day++) {
    assert.equal((await state(pg)).self.holding, null);
    for (const site of g.clearings[day]) {
      const { kind, i } = site;
      const items = g.devices[day].filter((q) => q.area === i);
      const points = g.mechanics[day][i];
      const hub = g.hub(day, i);
      const read = async () => (await state(pg)).trek.tasks[i];
      const stock = (item, slot = 0) => items.find((q) => q.item === item && q.slot === slot);
      const use = async (q, target = hub) => {
        const v = await trail(pg, q, g.bearing(q, target));
        assert(v.nearby?.kind === 'wild' && v.nearby.index === q.id, JSON.stringify({ kind, q, v }));
        return command(pg);
      };
      await trail(pg, g.pathAt(day, site.d - 26));
      await log(`Day ${day + 1} / ${kind}`);
      switch (kind) {
        case 'nest':
          for (const j of [1, 0]) {
            await use(stock('egg', j), points[j]);
            await use(points[j]);
          }
          break;
        case 'choir':
          for (const [j, q] of points.entries()) {
            await use(items.filter((o) => o.item === 'stone')[j], q);
            await trail(pg, q);
            await empty();
          }
          await trail(pg, hub);
          await advance(pg, 1600);
          break;
        case 'herd':
          for (const q of points) {
            await use(q);
            await trail(pg, hub);
          }
          break;
        case 'sun':
          for (const q of points) {
            const offset = (await read())[q.slot + 1];
            for (let j = offset; j > 0 && j < 6; j++) await use(q);
          }
          break;
        case 'flight':
          for (const q of points) {
            await trail(pg, q);
            await advance(pg, 1800);
            assert(g.hereBit((await read())[0], q.slot));
          }
          break;
        case 'pitch':
          for (const q of points) {
            await use(stock('cone', q.slot), q);
            await command(pg, 'r', 1100);
            assert(g.hereBit((await read())[0], q.slot));
          }
          break;
        case 'flow':
          for (let j = 0; j < 3; j++) if (!g.hereBit((await read())[0], j)) await use(points[j]);
          break;
        case 'fire':
          await use(stock('ember'));
          for (const q of points) await use(q);
          await empty();
          break;
        case 'picnic': {
          const orders = g.wantsOf({ seed, trek: { day } }, i);
          for (const j of [1, 2, 0]) {
            await use(items.find((o) => o.item === g.drinks[orders[j]]), points[j]);
            await use(points[j]);
          }
          break;
        }
        default:
          throw Error(kind);
      }
      await advance(pg, 1570);
      const solved = await state(pg);
      assert(g.hereBit(solved.trek.marks, i), JSON.stringify({ kind, solved }));
      assert(!solved.self.holding);
      assert.equal(solved.drops.filter((a) => a[0] === 'snout' && a[1] === 7 + i).length, 1);
      if (i === 2) {
        const got = await at(pg, hub, 'carry');
        assert.equal(got.self.holding.item, 'snout');
      }
      await trail(pg, g.pathAt(day, site.d + 29));
    }
    const stop = g.camps[day];
    const v = await at(pg, { x: stop.x, z: stop.z - 3.25 }, 'wild');
    assert(v.trek.docked && !v.self.holding);
    await command(pg);
    const rest = await until(pg, (s) => s.panel === 'campfire', 'fire');
    assert.equal(rest.trek.marks, 7);
    assert.equal(rest.trek.found, 255);
    assert(rest.self.distance - previous > 4330);
    previous = rest.self.distance;
    await tap(pg, 'checkpoint');
    await log(`Camp ${day + 1}`);
    await shot(pg, `rest${day + 1}`);
    await tap(pg, 'depart');
    const next = await until(pg, (s) => s.trek?.day === day + 1 && !s.panel, 'next leg');
    assert.equal(next.self.holding, null);
    assert.equal(next.cups, 699);
    assert.deepEqual(next.trek.previous, new Array(day + 1).fill(7));
    assert(Math.abs(next.self.distance - previous) < 1);
  }
  await log('Lighthouse trail');
}
module.exports = journey;
