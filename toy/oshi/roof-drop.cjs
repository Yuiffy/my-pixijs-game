const { Game, fresh, floor, clear, pads, range } = require('./sim.cjs');
const check = require('node:assert/strict');
for (const p of pads) {
  check(clear(p));
  check(Math.abs(p.y - floor(p.x, p.z, p.y)) < 0.15);
}
const seed = 1500846699;
const demo = new Game({ ...fresh(), runs: 3 });
demo.start(seed);
for (let i = 0; i < 1000; i++) demo.tick(1 / 30);
check.equal(demo.parcel.stage, 'flight');
check.deepEqual(demo.parcel.drop, { x: -41, z: -31, y: 9 });
const at = demo.parcel.drop;
for (let i = 0; i < 60; i++) {
  const a = (i / 30) * Math.PI;
  const p = { x: at.x + Math.cos(a) * 1.8, z: at.z + Math.sin(a) * 1.8, y: 9 };
  check(clear(p));
  check.equal(floor(p.x, p.z, 9), 9);
}
console.log('All', pads.length, 'pads supported, roof clearance 1.8 m');
if (!process.argv.includes('--logic')) {
  process.env.FIXED = String(seed);
  const { verify } = require('./verify.cjs');
  require('./fixture.cjs')('roof-drop');
  verify(async ({ page, step, snap, state, assert }) => {
    await page.evaluate(() => (window.stage.g.save.runs = 3));
    await page.click('#launch');
    // Isolate the roof approach from combat before advancing the drop clock.
    // A different roster can otherwise end the test while we wait at spawn.
    await step(50);
    await page.evaluate(() => {
      for (const a of window.stage.g.actors.slice(1)) a.act = 'out';
    });
    await step(33150);
    const s = await state();
    assert.equal(s.mode, 'raid');
    assert.deepEqual(s.parcel.drop, at);
    // Stand inside the south roof railing and walk through the drop radius.
    await page.evaluate(() => {
      const { g } = window.stage;
      for (const a of g.actors.slice(1)) a.act = 'out';
      for (const o of g.loot) o.taken = true;
      Object.assign(g.player, { x: -41, y: 9, z: -27.25, yaw: 0, vy: 0 });
      g.yaw = 0;
      g.pitch = 0.35;
    });
    await step(13450);
    await snap('roofParcel');
    assert.equal((await state()).parcel.stage, 'landed');
    await page.keyboard.down('w');
    await step(440);
    await page.keyboard.up('w');
    const here = await state();
    assert(range(here.player, at) < 2.8);
    assert.equal(here.player.y, 9);
    await page.keyboard.press('e');
    await step(250);
    const after = await state();
    assert.equal(after.parcel.opened, 1);
    assert.equal(after.player.bag, here.player.bag + 65);
    await snap('roofClaimed');
  });
}
