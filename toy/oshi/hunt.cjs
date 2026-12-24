process.env.FIXED = '40';
const { verify } = require('./verify.cjs');
const drive = require('./drive.cjs');
verify(async (ctx) => {
  const { page, step, state, snap, assert } = ctx;
  const { move, turn } = drive(ctx);
  const key = (k) => page.keyboard.press(k);
  await snap('huntTitle');
  await page.click('#hunt');
  for (let i = 0; i < 7; i++) {
    await page.click('[data-face="' + i + '"]');
    await step(325);
    await snap('card' + i);
  }
  await key('ArrowRight');
  assert.equal(await page.locator('.faces .active').getAttribute('data-face'),'7');
  await page.click('[data-face="0"]');
  await page.click('#accept');
  await step(160);
  assert.equal((await state()).hunt.role, 'sui');
  await key('m');
  await snap('pursuit');
  await page.click('[data-pin="0"]');
  await key('m');
  await step(570);
  await snap('targeting');
  await key('q');
  for (let k = 0; k < 50; k++) {
    const s = await state(),
      a = s.actors[1],
      p = s.player,
      r = Math.hypot(a.x - p.x, a.z - p.z);
    if (k % 6 === 0) console.log(k, s.time, p.hp, p.act, a.act, a.hp, r.toFixed(1), s.lock);
    if (a.act === 'down') {
      if (r > 2.8) await move(a.x, a.z, a.y, false, 9);
      await key('e');
      await step(140);
      break;
    }
    if (s.lock < 0 && r < 22) await key('q');
    if (r > 3.4) {
      if (s.lock < 0) await turn(Math.atan2(a.x - p.x, p.z - a.z));
      await page.keyboard.down('w');
      await step(350);
      await page.keyboard.up('w');
    } else {
      if (p.charge === 100 && p.act === 'idle') await key('c');
      if (p.stamina < 12) await step(400);
      await page.mouse.down();
      await step(330);
      await page.mouse.up();
    }
    if (k === 7) await snap('platinum');
  }
  const t = await state();
  console.log(t.captive, t.hunt.stage);
  assert.equal(t.captive, 'sui');
  await snap('retreat');
  if (t.lock >= 0) await key('q');
  await move(0, 78, 0, true, 32);
  await key('e');
  await step(6500);
  await step(700);
  await page.waitForTimeout(575);
  await snap('huntwin');
  const capturedName = await page.locator('.arrival h2 em').innerText();
  assert.equal(capturedName, '小粉帽');
  const photo = page.waitForEvent('download');
  await page.click('#souvenir');
  const download = await photo;
  const path = 'output/oshi/huntPhoto.png';
  await download.saveAs(path);
  const image = require('../../tmp/oshi/node_modules/sharp')(path);
  const { width, height } = await image.metadata();
  assert.deepEqual([width, height], [1920, 1080]);
  assert((await image.stats()).channels[1].stdev > 10);
  const f = await state();
  assert.equal(f.mode, 'result');
  assert.equal(f.save.orders[0], 1);
  assert.equal(f.recovery.award, '亲手拿下');
  assert(f.recovery.first && f.celebrating);
  assert.equal(f.save.arrivals[0], 1);
  assert.equal(f.save.history[0].captured, 'sui');
  assert(f.save.bank >= 80);
  assert.equal(f.save.alloy, 3);
  await page.click('#hunt');
  await snap('rematch');
  await page.click('#backTitle');
  await page.click('#launch');
  await step(200);
  assert.equal((await state()).hunt, null);
}, process.argv[2]);
