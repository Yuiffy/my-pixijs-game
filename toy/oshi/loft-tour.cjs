process.env.FIXED = '37';
const { verify } = require('./verify.cjs');
const { techNodes } = require('./sim.cjs');
const fixture = require('./fixture.cjs');
fixture('loft37', 'window.getHome=()=>house;');
verify(
  async ({ page, step, state, snap, assert }) => {
    const tech = Object.fromEntries(techNodes.map((n) => [n.id, n.tier]));
    await page.evaluate(
      (homeTech) => localStorage.setItem('oshi.wuxing.1', JSON.stringify({ homeTech, room: 2, bank: 900 })),
      tech,
    );
    await page.reload();
    await page.click('#base');
    await step(200);
    await step(500);
    const visit = async (x, z, yaw, pitch = 0.14) => {
      await page.evaluate(
        ({ x, z, yaw, pitch }) => {
          const h = window.getHome();
          h.using = undefined;
          Object.assign(h.player, { x, z, yaw });
          Object.assign(h.g, { yaw, pitch });
        },
        { x, z, yaw, pitch },
      );
      await step(100);
    };
    await visit(26, -5.33, 0, 0.08);
    await page.waitForTimeout(650);
    await step(160);
    await snap('loftCollection');
    const spots = (await state()).house.choices.filter((q) => q.x > 17);
    assert.equal(spots.length, 43);
    assert.equal(new Set(spots.map(q => q.id)).size, spots.length);
    for (const q of spots) {
      // Guest seats are exercised with a full household in living49.
      if (['pcGuest','ping3','ping4'].includes(q.id)) continue;
      await visit(q.x, q.z, q.act === 'wc' ? 0 : q.yaw, 0.23);
      await page.keyboard.press('t');
      await step(620);
      if (['sweep', 'mop', 'wipe'].includes(q.act)) {
        assert.equal((await state()).house.chores.tool, q.act);
        await page.keyboard.press('f');
        await step(120);
        assert(!(await state()).house.chores.tool);
        continue;
      }
      assert.equal((await state()).house.action, q.id);
      if (q.id === 'cat' || q.id === 'pole') await step(1900);
      await snap('loft-' + q.id);
      const game = async () => (await state()).house.recreation;
      const hit = () => page.keyboard.press('Space');
      if (q.id === 'pc') {
        await hit();
        await step(1400);
        assert.equal((await game()).score, 1);
        await snap('pcStars');
        await hit();
      }
      if (q.id === 'sofa1') {
        await hit();
        await step(300);
        assert.equal((await game()).channel, 1);
        await snap('tvSecond');
      }
      if (q.act === 'pool') {
        await hit();
        await step(550);
        assert.equal((await game()).shots, 1);
        assert((await game()).balls.some((b, i) => i && Math.abs(b.vx) > 0));
        await snap('break-' + q.id);
        await step(5200);
        assert(!(await game()).rolling);
        const angle = (await game()).aim;
        await page.keyboard.down('ArrowRight');
        await step(230);
        await page.keyboard.up('ArrowRight');
        assert((await game()).aim > angle);
      } else if (q.act === 'ping') {
        await hit();
        await step(1470);
        await snap('return-' + q.id);
        await hit();
        await step(90);
        assert.equal((await game()).score, 1);
        await step(1800);
        assert(!(await game()).rally);
      } else if (q.act === 'spar') {
        await hit();
        await step(125);
        assert.equal((await game()).score, 1);
      }
      await page.keyboard.press('t');
      await step(120);
      assert.equal((await state()).house.action, '');
    }
    // Keep the 2F stair landing clear, and face the bed towards the aisle.
    await visit(23.7, 1.8, Math.PI);
    await page.keyboard.press('b');
    await page.click('[data-tab="5"]');
    await page.click('[data-decor="8"]', { timeout: 2000 });
    await page.keyboard.press('r');
    await page.keyboard.press('r');
    await step(100);
    await page.keyboard.press('e');
    await step(300);
    await snap('loftExtra');
    assert.equal((await state()).save.layout[0].kind, 8);
    await page.reload();
    await page.waitForSelector('#base');
    assert.equal((await state()).save.layout[0].kind, 8);
    console.log('All activities and extra bed saved');
  },
  'dev',
  1200,
  720,
);
