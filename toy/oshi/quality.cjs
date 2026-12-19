const { verify } = require('./verify.cjs');
process.env.FIXED = 40;
verify(async ({ page, state, assert, step, snap }) => {
  await page.click('#launch');
  await step(130);
  const tier = async (n) => {
    await page.keyboard.press('Escape');
    await page.selectOption('#quality', String(n));
    await page.click('#resume');
    await step(64);
    await snap('tier' + n);
    const g = await state();
    assert.equal(g.quality, n);
  };
  await tier(0);
  await tier(1);
  await tier(2);
  await page.keyboard.press('Escape');
  await page.click('#retire');
  await page.click('#retire');
  await page.click('#launch');
  await step(224);
  await snap('reload');
  assert.equal((await state()).save.runs, 2);
}, process.argv[2]);
