process.env.FIXED = '40';
const { verify } = require('./verify.cjs');
verify(async ({ page, snap, state, step, assert }) => {
  await page.click('#launch');
  const key = (k) => page.keyboard.press(k);
  const move = async (k, t) => {
    await page.keyboard.down(k);
    await step(t);
    await page.keyboard.up(k);
  };
  await move('a', 650);
  await key('e');
  await step(100);
  assert.equal((await state()).player.bag, 16);
  await move('d', 650);
  await move('s', 2050);
  await key('e');
  await step(1200);
  assert((await state()).extract > 0);
  await snap('evac');
  await step(5200);
  assert.equal((await state()).save.bank, 16);
  await snap('result');
  await page.click('#base');
  await page.reload();
  await page.waitForSelector('#launch');
  assert.equal((await state()).save.bank, 16);
  console.log('Saved and reloaded');
}, process.argv[2]);
