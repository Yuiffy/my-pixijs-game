process.env.FIXED = '2';
const { verify } = require('./verify.cjs');
const drive = require('./drive.cjs');
const { entries, landings, shafts, mines, point, angle, range, visible } = require('./sim.cjs');
const ensure = require('node:assert/strict');
for (const q of [...mines, ...landings]) {
  ensure(!visible(q, point(q.x, q.z)));
}
for (const { x, z, dx, dz } of shafts) ensure(visible(point(x, z), point(x + dx * 5, z + dz * 5, -1.875)));
verify(async (ctx) => {
  const { page, state, snap, step, assert } = ctx;
  const { move, aim } = drive(ctx),
    key = (k) => page.keyboard.press(k);
  await page.addInitScript(() => localStorage.setItem('oshi.wuxing.1', JSON.stringify({ runs: 1 })));
  await page.reload();
  await page.waitForSelector('#launch');
  await page.click('#launch');
  await step(200);
  const go = async (q) => move(q.x, q.z, q.y, true, 58);
  await move(-47, 112);
  await aim(0, 0.24);
  await snap('deepdoor');
  await go(point(-47, 99, -3.375));
  await aim(0, 0.35);
  await snap('ladder');
  await go(landings[3]);
  await aim(0, 0.09);
  await snap('deep');
  await key('m');
  await snap('b1');
  await key('m');
  await go(mines[2]);
  await aim(0, 0.16);
  await snap('mine');
  let s = await state();
  console.log(s.player.y, s.prompt, s.mode);
  if (process.argv.includes('drill')) {
    await key('e');
    assert.equal((await state()).dig.site, 2);
    let view = 0;
    for (let i = 0; i < 123; i++) {
      const q = await state(),
        p = q.player;
      if (q.mode !== 'raid' || q.dig.cycles[2] === 3) break;
      if (q.dig.cycles[2] > view) {
        view++;
        await snap('drill' + view);
      }
      if (q.lock < 0) await key('q');
      if (p.act === 'idle') {
        if (p.hp < 70 && p.med > 0) await key('r');
        else if (p.charge >= 100 && q.lock > 0 && range(p, q.actors[q.lock - 1]) < 5.65) await key('c');
        else if (q.lock > 0 && range(p, q.actors[q.lock - 1]) < 3.1) await page.mouse.click(340, 260);
      }
      await step(245);
    }
    s = await state();
    console.log(s.mode, s.reason, s.player.hp, s.dig);
    assert.equal(s.dig.cycles[2], 3);
    assert.equal(s.mode, 'raid');
    if (s.lock > 0) await key('q');
    await go(mines[2]);
    await snap('fullrig');
    await key('e');
    await step(450);
    s = await state();
    assert.equal(s.dig.completed, 1);
    assert(s.player.bag >= 120);
    await go(landings[3]);
    await go(entries[3]);
    const nearest = s.doors.sort((a, b) => range(entries[3], a) - range(entries[3], b))[0];
    console.log('leaving', nearest);
    await go(nearest);
    await key('e');
    await step(180);
    if ((await state()).captive) await key('e');
    await page.mouse.down();
    await step(7100);
    await page.mouse.up();
    s = await state();
    console.log('bank', s.mode, s.save.deep, s.reason, s.player.hp);
    assert.equal(s.save.deep, 1);
    return;
  }
  await go(point(-46, 44, -6));
  await go(point(-40, 18, -6));
  await go(point(-40, 0, -6));
  await aim(Math.PI / 2, 0.16);
  await snap('cavern');
  await go(landings[0]);
  await aim(0, -0.079);
  await snap('ascent');
  await go(entries[0]);
  await aim(0, 0.02);
  await snap('sky');
  s = await state();
  assert.equal(s.player.y, 0);
  console.log(s.time, s.player.hp);
});
