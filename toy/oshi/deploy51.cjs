// Forming a party and loading its models must not spend a run. Deployment,
// the first tick of the simulation and explicit retreat all commit at most once.
const assert = require('node:assert/strict');
const { Game, fresh, readSave, decode, followTour, departTour, dreamStart } = require('./sim.cjs');

const inventory = ({ runs, kits, blades, scans }) => [runs, kits, blades, scans];
let count = 0;
for (const runs of [0, 7]) for (const autoPack of [true, false]) for (const radio of [0, 1]) {
  for (let mask = 0; mask < 8; mask++) {
    const raw = { ...fresh(), runs, autoPack, kits: mask % 2, scans: Math.floor(mask / 2) % 2, blades: Math.floor(mask / 4), radio };
    const before = inventory(raw);
    const expected = before.map((n, i) => (i === 0 ? n + 1 : autoPack ? 0 : n));
    const data = readSave(raw);
    let writes = 0;
    const g = new Game(data, () => { writes++; });
    g.start(6);
    const original = g.ticket;
    assert.equal(g.first, !runs);
    assert(g.deploying);
    assert.deepEqual(inventory(data), before);
    assert.equal(writes, 0);
    for (let i = 0; i < 2; i++) {
      g.reset();
      assert(!g.deploying);
      g.start(6);
      assert.equal(g.ticket, original);
      assert.deepEqual(inventory(data), before);
      assert.equal(writes, 0);
    }
    assert.equal(g.buff, !!(raw.blades && autoPack));
    assert.equal(g.player.med, 3 + Number(!!(raw.kits && autoPack)));
    assert.equal(g.scan, (autoPack && raw.scans ? 65 : 0) + radio * 18);
    if (radio) g.deploy();
    g.tick(1 / 60);
    assert(!g.deploying);
    assert.deepEqual(inventory(data), expected);
    assert.equal(writes, 1);
    g.mode = 'pause';
    g.mode = 'raid';
    g.deploy();
    g.tick(1 / 60);
    assert.equal(writes, 1);
    g.finish(false, '主动撤退');
    assert.deepEqual(inventory(data), expected);
    assert.equal(data.history.length, 1);
    assert.equal(writes, 2);
    g.revisit(decode(original));
    assert.deepEqual(inventory(data), expected);
    assert(g.deploying);
    g.finish(false, '主动撤退');
    assert.equal(data.runs, runs + 2);
    count++;
  }
}
{
  const data = readSave({ ...fresh(), radio: 1, kits: 2, blades: 2, scans: 2 });
  const g = new Game(data);
  const before = inventory(data);
  departTour(g, 1);
  assert.match(followTour(g), /东篱田居/);
  assert.deepEqual(inventory(data), before);
  dreamStart(g, true);
  g.tick(1 / 60);
  g.finish(false, '退出试玩');
  assert.deepEqual(inventory(data), before);
  assert(!g.deploying);
  g.start(6, 'sui');
  g.deploy();
  assert.deepEqual(inventory(data), [1, 1, 1, 1]);
  g.player.bag = 25;
  g.deploy();
  g.finish(true, '成功撤离');
  assert.equal(data.bank, 25);
  assert.deepEqual(inventory(data), [1, 1, 1, 1]);
}
console.log('Deferred deployment, retry, first raid, tour, trial and retirement passed', count, 'supply cases');
