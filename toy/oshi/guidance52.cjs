// Frame-rate compass and voluntary detours. Run in memory without rendering.
const assert = require('node:assert/strict');
const {
  Game, Tactical, atBoat, clear, departTour, ferry, followTour, fresh, mines, offset,
  passage, piers, point, pursuing, range, readSave, resumeStop, slips, stores, vault,
} = require('./sim.cjs');

const cell = { getAttribute: () => '', setAttribute() {}, innerHTML: '' };
global.document = { getElementById: (id) => (id === 'radar' ? { firstElementChild: cell } : cell) };
const select = (map, dataset) => map.handle({ target: { closest: () => ({ dataset }) } });
const warp = (g, q) => Object.assign(g.player, point(q.x, q.z, q.y));
const resumed = [];
const [, eastPier] = piers;
const [, , squareSlip] = slips;
for (const save of [fresh(), readSave({ bank: 370, runs: 21, owned: ['sui'], deep: 1, foundPassage: true })]) {
  const g = new Game(save);
  const m = new Tactical(g);
  const resume = (target, name) => {
    const before = [g.seed, g.ticket, g.time, g.stepNo, save.runs, g.player.bag];
    g.mode = 'map';
    const prior = g.focus;
    const row = resumeStop(g);
    assert(row && row.target === target && row.name.includes(name), JSON.stringify([name, row]));
    const html = m.full();
    assert(html.includes('data-continue-tour'));
    assert.equal(g.focus, prior);
    assert(select(m, { continueTour: '1' }));
    assert.equal(g.focus, target);
    assert.equal(resumeStop(g), null);
    assert.deepEqual([g.seed, g.ticket, g.time, g.stepNo, save.runs, g.player.bag], before);
    g.mode = 'raid';
    followTour(g);
    assert.equal(g.focus, target);
    resumed.push(name);
  };
  for (let i = 0; i <= 4; i++) {
    departTour(g, i);
    g.deploy();
    m.reset();
    const first = g.focus;
    assert(first);
    m.refresh();
    const { stepAt, turn, route } = m;
    assert.equal(Math.abs(turn), 0, 'guided start should face the first walkable stretch');
    assert.equal(g.player.yaw, g.yaw);
    if (i === 1) assert.match(m.hint, /13 m 后上楼 · 东篱田居/);
    for (const degrees of [90, -40, 167, -180, 360, 0]) {
      const { yaw } = g;
      g.yaw += (degrees * Math.PI) / 180;
      g.time += 1 / 120;
      m.refresh();
      assert.equal(m.stepAt, stepAt);
      assert.equal(m.route, route);
      assert(Math.abs(((m.turn - turn + degrees + 540) % 360) - 180) <= 1);
      g.yaw = yaw;
    }
    g.navigateExit();
    const { markedDoor: exit } = g;
    assert(exit);
    followTour(g);
    assert.equal(g.markedDoor, exit);
    g.navigateExit();
    assert.equal(g.focus, null);
    assert.match(followTour(g), /继续路线/);
    assert.equal(g.focus, null);
    resume(first, i === 0 ? '小粉帽' : first.name);
    g.mode = 'map';
    assert(select(m, { pin: '-1' }));
    g.mode = 'raid';
    followTour(g);
    assert.equal(g.focus, null);
    if (!i) {
      g.hunt.stage = '截击押送者';
      g.hunt.ping.x++;
      resume(pursuing(g), '小粉帽');
      g.hunt.stage = '已脱离';
      followTour(g);
      assert(g.knownDoors.includes(g.focus));
    } else if (i === 1) {
      g.focus = eastPier;
      g.visited.push(2);
      followTour(g);
      assert.equal(g.focus, eastPier);
      resume(stores[1], '好特电玩');
      g.visited.push(1, 0, 3, 4);
      followTour(g);
      assert(g.knownDoors.includes(g.focus));
      g.focus = null;
      g.mode = 'map';
      assert(g.knownDoors.includes(resumeStop(g).target));
      g.extractAt = 0;
      assert.equal(resumeStop(g), null);
    } else if (i === 2) {
      g.powered = true;
      followTour(g);
      g.focus = null;
      g.mode = 'map';
      g.unlock = 6;
      assert.equal(resumeStop(g), null);
      g.unlock = 0;
      resume(vault, vault.name);
    } else if (i === 3) {
      g.boat.ticket = true;
      g.focus = squareSlip;
      followTour(g);
      resume(piers[0], '西栈桥');
      g.boat.called = true;
      g.focus = squareSlip;
      followTour(g);
      resume(ferry, '水上巴士');
      g.mode = 'map';
      g.focus = null;
      g.boat.boarding = true;
      assert.equal(resumeStop(g), null);
    } else {
      g.dig.site = 2;
      g.mode = 'map';
      assert.equal(resumeStop(g), null);
      g.dig.stopped = true;
      resume(mines[2], mines[2].name);
    }
  }
  g.start(6);
  g.mode = 'map';
  assert.equal(resumeStop(g), null);
  assert(!m.full().includes('data-continue-tour'));
  g.mode = 'raid';
  for (const site of passage) {
    // From the far side of a pin, the actual console is still out of reach.
    for (const target of [site, { ...site, type: '呼船' }]) {
      const x = site.x - Math.sign(offset(site.x) - site.x) * 1.48;
      warp(g, point(x, site.z, site.y));
      assert(clear(g.player));
      assert(range(g.player, site) < 2);
      assert(!atBoat(g));
      g.time += 0.12;
      g.focus = target;
      m.refresh();
      assert.equal(g.focus, target, site.name);
      assert(Number.isFinite(m.turn), site.name);
      warp(g, site);
      assert.equal(atBoat(g), site);
      g.time += 0.12;
      m.refresh();
      assert.equal(g.focus, target);
      assert(Number.isNaN(m.turn));
      assert(m.hint.includes('已到达'));
      warp(g, point(x, site.z, site.y));
      g.time += 0.12;
      m.refresh();
      assert.equal(g.focus, target);
      assert(Number.isFinite(m.turn));
      warp(g, site);
      g.actors = [g.player];
      g.time += 0.12;
      g.key('KeyE');
      assert(g.focus && g.focus !== target);
      g.boat.called = false;
      g.boat.ticket = false;
    }
  }
}
console.log('Compass between paints, resume', resumed.length, 'detours, mid-event guards and', passage.length, 'ferry terminals OK');
