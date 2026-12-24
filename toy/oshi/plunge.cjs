const assert = require('node:assert/strict');
const {
  fresh,
  Game,
  practice,
  dreamStart,
  codes,
  landingPoint,
  capBelow,
  clear,
  range,
  point,
  plungeReach,
} = require('./sim.cjs');

const tick = (g, n, hz = 60) => {
  for (let i = 0; i < n; i++) g.tick(1 / hz);
};
function duel(w = 0) {
  const g = new Game(fresh());
  practice(g, 'sui');
  g.key('KeyG');
  const p = g.player;
  const target = g.actors[1];
  p.weapon = w;
  target.z = p.z - 1.9;
  return { g, p, target };
}
let cases = 0;
for (const hz of [30, 60, 90, 120])
  for (let w = 0; w < 6; w++)
    for (const seconds of [0, 0.12, 0.37, 0.5, 0.66]) {
      const { g, p, target } = duel(w);
      const hp = target.hp;
      g.key('Space');
      tick(g, Math.round(seconds * hz), hz);
      g.key('heavy');
      assert.equal(p.act, 'plunge');
      assert.equal(p.stamina, 70);
      assert(p.jumping && !p.landed);
      let impacts = 0;
      for (let frame = 0; frame < hz * 1.45; frame++) {
        const last = target.hp;
        g.tick(1 / hz);
        if (p.jumping) assert.equal(target.hp, hp);
        if (last > target.hp) {
          assert.equal(p.y, 0);
          assert.equal(p.vy, 0);
          assert(p.landed && !p.jumping);
          assert.equal(p.elapsed, 0);
          impacts++;
        }
      }
      assert.equal(g.events.filter((e) => e.type === 'plunge').length, 1);
      assert.equal(impacts, 1);
      assert.equal(p.act, 'idle');
      assert(clear(p));
      cases++;
    }
{
  const { g, p, target } = duel();
  g.key('Space');
  p.stamina = 20;
  g.key('heavy');
  assert.equal(p.act, 'idle');
  assert.equal(p.stamina, 20);
  tick(g, 60);
  assert.equal(target.hp, target.max);
  g.key('heavy');
  assert.equal(p.act, 'heavy');
}
for (const y of [0, 3.6, 7.2]) {
  const { g, p, target } = duel();
  const low = target.hp;
  Object.assign(p, { jumping: true, y, jumpHigh: y, vy: 1.3 });
  target.z = p.z - 2.7;
  g.key('heavy');
  for (let i = 0; i < 110 && p.jumping; i++) tick(g, 1);
  if (y === 0) assert.equal(target.hp, low);
  else assert(target.hp < low);
  assert(plungeReach(p) <= 3.05);
}
{
  const { g, p, target } = duel();
  g.key('Space');
  g.key('heavy');
  tick(g, 14);
  g.act(p, 'hurt', 0.21);
  tick(g, 54);
  assert.equal(target.hp, target.max);
  assert.equal(g.events.filter((e) => e.type === 'plunge').length, 0);
}
let jumps = 0,
  peak = 0,
  misreads = 0;
for (const rehearsing of [true, false])
  for (const hz of [60, 90, 120])
    for (const k of codes)
      for (const fast of [false, true])
        for (const heavy of [false, true])
          for (const seed of [0.02, 1.2, 3.6, 4.1]) {
            const g = new Game(fresh());
            dreamStart(g, true);
            g.dream.rehearsal = rehearsing;
            g.time = seed;
            const p = g.player;
            Object.assign(p, point(k.x, k.z + (fast ? 5.35 : 3.5), k.y));
            g.yaw = 0;
            g.keys.add('KeyW');
            if (fast) g.keys.add('ShiftLeft');
            g.key('Space');
            tick(g, Math.round(0.23 * hz), hz);
            if (heavy) g.key('heavy');
            const state = JSON.stringify(p);
            const aim = landingPoint(g);
            assert(aim);
            assert.equal(JSON.stringify(p), state);
            for (let t = 0; t < 2 * hz && p.jumping; t++) g.tick(1 / hz);
            const err = range(p, aim);
            if (capBelow(aim) !== capBelow(p)) misreads++;
            peak = Math.max(peak, err);
            assert(err < 0.42, JSON.stringify({ err, hz, fast, heavy, seed, aim, p: [p.x, p.y, p.z] }));
            if (capBelow(p) >= 0) assert(g.dream.switches[capBelow(p)]);
            jumps++;
          }
assert(misreads < jumps * 0.1);
console.log(
  cases,
  'weapon impacts,',
  jumps,
  'wind and landing comparisons. Max error',
  peak,
  'm, border misses',
  misreads,
);
{
  const g = new Game(fresh());
  dreamStart(g, true);
  Object.assign(g.player, codes[2]);
  g.key('Space');
  g.key('heavy');
  tick(g, 15);
  assert.equal(g.dream.lit, 0);
  tick(g, 41);
  assert.equal(g.dream.lit, 1);
  assert.equal(g.events.filter((e) => e.type === 'keycap').length, 1);
}

if (!process.argv.includes('--logic')) {
  process.env.FIXED = '36';
  const { verify } = require('./verify.cjs');
  const drive = require('./drive.cjs');
  verify(async (ctx) => {
    const { page, state, step, snap } = ctx;
    const { move, aim } = drive(ctx);
    const key = (k) => page.keyboard.press(k);
    const attack = async () => {
      await page.mouse.down({ button: 'right' });
      await page.mouse.up({ button: 'right' });
    };
    await key('F1');
    await page.click('#rehearse');
    await step(80);
    const k = codes[2];
    await move(k.x, k.z + 3.8, k.y, true, 60);
    await aim(0, 0.53);
    await page.keyboard.down('w');
    await key('Space');
    await step(310);
    let s = await state();
    assert(s.landing && s.landing.y > 18.33);
    assert.equal(s.landing.color, '17e7b7');
    await snap('touchdownKey');
    await step(455);
    await page.keyboard.up('w');
    assert((await state()).dream.switches[2]);
    await key('Escape');
    await page.uncheck('#arrows');
    await page.click('#resume');
    await key('Space');
    await step(220);
    s = await state();
    assert(s.player.jumping && !s.landing);
    await step(690);
    await key('Escape');
    await page.check('#arrows');
    await page.click('#resume');
    await move(codes[1].x, codes[1].z + 2.82, k.y, false, 36);
    await aim(0, 0.52);
    await page.keyboard.down('w');
    await key('Space');
    await step(260);
    await attack();
    await step(100);
    s = await state();
    assert.equal(s.player.act, 'plunge');
    assert(s.landing && s.landing.range > 2 && s.player.jumping && !s.player.landed);
    await snap('smashKey');
    await step(365);
    await page.keyboard.up('w');
    assert.deepEqual((await state()).dream.switches, [false, true, true]);
    assert.equal((await state()).album.score, 0);
    await snap('smashLit');
    await page.reload();
    await page.waitForSelector('#hunt');
    await page.click('#hunt');
    await page.click('#spar');
    await step(110);
    await key('g');
    await key('5');
    await aim(0, 0.29);
    await page.keyboard.down('w');
    await step(520);
    await key('Space');
    await step(250);
    await attack();
    await step(175);
    s = await state();
    assert.equal(s.player.weapon, 4);
    assert.equal(s.player.act, 'plunge');
    const health = s.actors[0].hp;
    assert(s.hiddenLanternParts > 0, 'Street lantern should clear the jumping camera');
    await snap('smashAir');
    await step(285);
    await page.keyboard.up('w');
    s = await state();
    assert.equal(s.player.jumping, false);
    assert.equal(s.player.landed, true);
    assert(s.actors[0].hp < health);
    await snap('smashHit');
    await step(720);
    assert.equal((await state()).player.act, 'idle');
    console.log('Predicted key, preference toggle, two-key landing, hammer impact', health - s.actors[0].hp);
  }, process.argv[2]);
}
