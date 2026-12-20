process.env.FIXED = '36';
const { verify } = require('./verify.cjs');
const drive = require('./drive.cjs');
const { Game, fresh, zips, point, route, range, clear, track, floor, readSave } = require('./sim.cjs');
const check = require('node:assert/strict');
const sample = () => {
  const s = fresh(),
    g = new Game(s);
  for (const [i, z] of zips.entries()) {
    const begin = () => {
      g.start(i);
      g.actors.length = 1;
      const p = g.player;
      Object.assign(p, point(z.x, z.z, z.y));
      g.key('KeyH');
      check(p.zipping);
      return p;
    };
    let p = begin();
    const run = (n) => {
      for (let j = 0; j < n; j++) g.tick(1 / 60);
    };
    check(route(point(0, 40), z).length);
    for (let j = 0; j < 450; j++) check(clear(track(i, j / 450), 0.48, 2.1), z.name + j);
    run((z.duration + 1) * 60);
    check(s.routes.includes(i));
    check.deepEqual(readSave(s).routes, s.routes);
    check(!p.zipping);
    check(range(p, z.end) < 0.08);
    check.equal(p.y, z.end.y);
    for (let j = 1; j < 14; j++) {
      p = begin();
      run((0.21 + (z.duration * j) / 15) * 60);
      g.key('Space');
      run(315);
      check(!p.zipping);
      check(
        clear(p),
        'unexpected obstruction after release on ' + z.name + ' ' + j + ' ' + JSON.stringify([p.x, p.z, p.y]),
      );
      check.equal(p.y, floor(p.x, p.z, p.y));
    }
    console.log(z.name, 'path and 13 early releases');
  }
};
sample();
if (!process.argv.includes('sim'))
  verify(async (ctx) => {
    const { page, snap, state, step, assert } = ctx;
    const { move, aim } = drive(ctx);
    await page.click('#launch');
    await move(-8, -40);
    await move(-23, -40);
    await move(-30, -36);
    await move(-15, -36, 4.5);
    await move(-27, -48, 4.5);
    await move(-42, -48, 9);
    await aim(-Math.PI / 2, 0.05);
    await snap('rooftop');
    await page.keyboard.press('m');
    await page.click('[data-layer="2"]');
    await page.locator('[data-pin]').filter({ hasText: '至北广场' }).click();
    assert.equal((await state()).focus.y, 9);
    await snap('ziplines');
    await page.keyboard.press('m');
    await move(-46, -50, 9);
    await step(300);
    await page.keyboard.press('h');
    await step(410);
    await snap('attach');
    assert((await state()).player.zipping);
    await step(1440);
    await snap('soar');
    await step(980);
    await snap('overpass');
    await step(1150);
    await snap('arrived');
    const s = await state();
    assert(!s.player.zipping);
    assert(s.save.routes.includes(0));
    assert.equal(s.player.y, 0);
  }, process.argv[2]);
