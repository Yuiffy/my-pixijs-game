process.env.FIXED = '20';
const { verify } = require('./verify.cjs');
verify(async ({ page, state, step, snap, assert }) => {
  const key = (k) => page.keyboard.press(k);
  await page.addInitScript(() => {
    if (!localStorage.getItem('oshi.wuxing.1'))
      localStorage.setItem('oshi.wuxing.1', JSON.stringify({ bank: 160 }));
  });
  await page.reload();
  await page.waitForSelector('#base');
  await page.click('#base');
  await step(240);
  await key('b');
  await page.click('[data-tab="5"]');
  await page.click('[data-theme="1"]');
  await snap('furniture');
  for (const kind of [0, 1, 2, 3, 4, 5, 7, 6]) {
    await page.click('[data-decor="' + kind + '"] b');
    await step(43);
    if (kind === 1) {
      await key('r');
      await step(80);
      await snap('rotate');
    }
    await key('e');
    await step(245);
    const s = await state();
    console.log(kind, s.house.tip);
    assert.equal(s.save.layout.length, 1);
    if (kind === 1) assert.equal(s.save.layout[0].turn, 1);
    if (kind === 4 || kind === 5) await snap('item' + kind);
    if (kind !== 6) {
      await key('x');
      await step(50);
      assert.equal((await state()).save.bank, 160);
      await key('b');
    }
  }
  await page.keyboard.down('w');
  await step(700);
  await page.keyboard.up('w');
  assert((await state()).house.player.z > 0.85);
  await page.reload();
  await page.waitForSelector('#base');
  await page.click('#base');
  await step(350);
  assert.equal((await state()).save.layout[0].kind, 6);
  assert.equal((await state()).save.bank, 132);
  await snap('sofa');
  await key('x');
  await step(150);
  assert.equal((await state()).save.bank, 160);
});
