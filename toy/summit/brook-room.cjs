/* eslint-disable no-await-in-loop -- send five input frames per movement packet */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { randomBytes } = require('node:crypto');
const { game: g } = require('./test.cjs');
const { start } = require('./traverse.cjs');
const { expect, wait } = require('./rooms.cjs');

module.exports = async ({ fresh, peer, filename }) => {
  const { t, p } = start(g.OPEN, 17999);
  t.elapsed = 112;
  for (const j of [g.highSpring, g.lowSpring]) {
    t.trek.marks = g.addBit(t.trek.marks, j);
    t.trek.tasks[j].bits = 15;
    t.trek.tasks[j].win = 1;
  }
  const origin = g.confluence - 18;
  p.body = g.avatar(g.riverAt(origin - 25));
  const tea = g.held('tea', 700, t.elapsed);
  p.hand = tea;
  g.discard(t, p, 0, 0);
  const target = g.riverAt(origin);
  p.body = g.avatar(target);
  const key = randomBytes(24).toString('hex');
  fs.writeFileSync(filename(key), JSON.stringify(g.checkpoint(t, p)));
  await fresh(async (url) => {
    const a = await peer(url, '', 0, { resume: key });
    const b = await peer(url, a.code, 1);
    await expect('two on the water', () => a.room.crowd.length === 2);
    const [drop] = a.t.drops;
    assert(drop?.raft);
    await b.walk(target, 0.58);
    for (let i = 0; i < 58; i++) {
      a.move(0, 0, 5);
      await wait(83);
      if (g.distance(g.dropPosition(a.t, drop), target) < 2.6) break;
    }
    assert(g.distance(g.dropPosition(a.t, drop), target) < 3.4);
    for (const player of [a, b]) player.act('use', drop.uid, 'carry');
    await expect('one owner after competing catches', () => [a, b].every((v) => v.room.crowd.filter((q) => q.hand).length === 1 && !v.t.drops.length),);
    const winner = a.me.hand ? a : b;
    assert.deepEqual(winner.me.hand, tea);
    assert.deepEqual(a.find(winner.id).hand, b.find(winner.id).hand);
    console.log('Two clients caught the same floating cup. Exactly one owns #700.');
    for (let i = 0; i < 28; i++) {
      for (const player of [a, b]) player.move(0, 0, 5, i === 0);
      await wait(86);
    }
    await expect('two surfing below the fishing pools', () => [a, b].every((v) => v.room.crowd.every((q) => q.body.fly && g.riverNear(q.body.x, q.body.z, 10)?.s > g.confluence + 6),),);
    assert.deepEqual(winner.me.hand, tea);
    const saves = a.saves || 0;
    await winner.action('discard', 'put');
    await wait(715);
    a.act('save');
    await expect('midstream save', () => a.saves > saves);
    const saved = g.parseCheckpoint(fs.readFileSync(filename(key), 'utf8'));
    assert(saved?.t.drops[0]?.raft);
    assert(g.dropPosition(saved.t, saved.t.drops[0]).afloat);
    console.log('Two gliders crossed the join, then saved a moving leaf.');
  });
  await fresh(async (url) => {
    const a = await peer(url, '', 0, { resume: key });
    const b = await peer(url, a.code, 1);
    assert.equal(b.t.drops.length, 1);
    const d = b.t.drops[0];
    assert.equal(d.n, 700);
    assert(g.distance(d, g.dropPosition(b.t, d)) > 2);
    assert(!a.me.hand && !b.me.hand);
    console.log('Fresh process, returning host and late guest restored the moving leaf.');
  });
  const pair = g.twins[0];
  const home = start(g.OPEN, 1293);
  home.p.body = g.avatar(pair.leaves[0]);
  const base = home.p.body.y;
  const leafKey = randomBytes(24).toString('hex');
  fs.writeFileSync(filename(leafKey), JSON.stringify(g.checkpoint(home.t, home.p)));
  await fresh(async (url) => {
    const a = await peer(url, '', 0, { resume: leafKey });
    const b = await peer(url, a.code, 1);
    await b.walk(pair.leaves[1]);
    await expect('both leaves raised', () => [a, b].every((v) => v.t.trek.pressedLeaves === 3));
    for (let i = 0; i < 20; i++) {
      a.move(0, 0, 5, i === 0);
      b.move(0, 0, 5, i === 2);
      await wait(84);
    }
    await expect('both above the trees', () => [a, b].every((v) => !v.t.trek.pressedLeaves && v.room.crowd.every((q) => q.body.y > base + 24)),);
    console.log('Both peers launched despite the staggered taps. Leaf state cleared in both clients.');
  });
};
