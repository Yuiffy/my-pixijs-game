process.env.FIXED = '40';
const { verify } = require('./verify.cjs');
verify(async ({ page, snap, state, step, assert }) => {
  const key = (k) => page.keyboard.press(k);
  for (const [id, ms] of [
    [0, 275],
    [1, 494],
    [2, 172],
    [3, 393],
    [4, 600],
    [5, 154],
  ]) {
    if (id) {
      await page.evaluate(
        (gear) =>
          localStorage.setItem(
            'oshi.wuxing.1',
            JSON.stringify({ gear, lastShift: Date.now() + gear * 10000, unlock: [0, 1, 2, 3, 4, 5] }),
          ),
        id,
      );
      await page.reload();
      await page.waitForSelector('#launch');
    }
    await page.click('#launch');
    await step(50);
    if (id === 0) {
      await key('2');
      await step(10);
      assert.equal((await state()).player.weapon, 1);
      await key('2');
      await step(10);
      assert.equal((await state()).player.weapon, 1);
      await key('1');
      await key('Tab');
      await snap('pack');
      await key('Tab');
      await page.keyboard.down('f');
      await step(400);
      assert.equal((await state()).player.act, 'block');
      await page.keyboard.up('f');
      await step(70);
    }
    await key('c');
    await step(ms);
    await step(15);
    const s = await state();
    assert.equal(s.player.weapon, id);
    assert.equal(s.player.charge, 0);
    assert.equal(s.player.act, 'art');
    await snap('weapon' + id);
    await step(1400);
    assert.equal((await state()).player.act, 'idle');
  }
});
