process.env.FIXED = '45';
require('./fixture.cjs')('crossfire');
const { verify } = require('./verify.cjs');
verify(
  async ({ page, snap, step, state, assert }) => {
    const key = (k) => page.keyboard.press(k);
    await page.click('#launch');
    await step(80);
    await page.evaluate(() => {
      const { g } = window.stage;
      const p = g.player;
      const boss = g.actors[1],
        a = g.actors[2],
        b = g.actors.find((o) => o.role === 'mofu');
      for (const other of g.actors.slice(3)) if (other !== b) other.act = 'out';
      const place = (x, z) => ({ x: p.x + x, z: p.z + z, y: p.y, hp: 1 });
      Object.assign(a, place(-0.84, -1.9), { role: 'sui' });
      Object.assign(b, place(0.91, -1.79), { role: 'mofu' });
      Object.assign(boss, place(0, -6.2), { hp: 480, act: 'idle', cooldown: 10, stun: 15 });
      g.hit(boss, a, true);
      g.hit(boss, b, true);
      g.yaw = 0;
      g.pitch = 0.42;
      g.msgLife = 0;
      g.player.yaw = 0;
      for (const item of g.loot) item.taken = true;
      g.time = 18;
    });
    await step(780);
    let s = await state();
    assert(['sui', 'mofu'].includes(s.downChoice));
    await snap('crossfire');
    if (s.downChoice !== 'sui') await key('t');
    await step(52);
    assert.equal((await state()).downChoice, 'sui');
    assert.match(await page.locator('#downChoice .chosen').textContent(), /小粉帽/);
    await key('e');
    await step(135);
    await key('e');
    await step(155);
    assert.equal((await state()).captive, 'sui');
    await snap('preserve');
    await key('b');
    await step(400);
    s = await state();
    assert.equal(s.captive, 'mofu');
    assert.equal(s.downChoice, 'sui');
    assert.equal(s.recovery.award, '魔王助攻');
    await snap('reswap');
    await page.evaluate(() => {
      const { g } = window.stage;
      const d = g.doors[0];
      Object.assign(g.player, { x: d.x, z: d.z, y: d.y });
      g.actors[1].act = 'out';
    });
    await key('e');
    await step(6380);
    await step(1200);
    await page.waitForTimeout(580);
    s = await state();
    assert.equal(s.mode, 'result');
    assert.equal(s.save.history[0].captured, 'mofu');
    assert.equal(s.save.jobs.mofu, '采矿');
    assert.match(await page.locator('.arrival h2').textContent(), /犬绒/);
    assert.match(await page.locator('.anecdote').textContent(), /夜巡魔王/);
    await snap('kingAssist');
    await page.click('#title');
    await page.click('#routes');
    await snap('kingHistory');
    assert.match(await page.locator('.entry .arrived').first().textContent(), /犬绒/);
    await key('Escape');
    await page.click('#base');
    await step(200);
    assert.equal((await state()).mode, 'house');
    await snap('kingHome');
  },
  'dev',
  1366,
  768,
);
