process.env.FIXED = '36';
const { verify } = require('./verify.cjs');
verify(async ({ page, state, snap, step, assert }) => {
  await page.click('#launch');
  await step(400);
  await page.keyboard.press('m');
  const streets = await page
    .locator('#atlas text')
    .evaluateAll((labels) =>
      Object.fromEntries(
        labels
          .filter((t) => ['金鱼巷', '公园路', '五星街'].includes(t.textContent))
          .map((t) => [t.textContent, t.getBoundingClientRect().y]),
      ),
    );
  assert(streets['金鱼巷'] < streets['公园路'] && streets['公园路'] < streets['五星街']);
  await snap('northNames');
  const nearest = await page.locator('.pins .near').innerText();
  await page.keyboard.press('n');
  const exit = (await state()).focus;
  assert(exit?.name && nearest.includes(exit.name));
  await page.keyboard.press('n');
  assert.equal((await state()).focus, null);
  await page.click('[data-layer="2"]');
  await page.locator('#atlas').click({ position: { x: 180, y: 192 } });
  assert.equal((await state()).focus.y, 9);
  await snap('target');
  await page.click('[data-layer="0"]');
  await page.click('[data-pin="3"]');
  assert.equal((await state()).focus.name, '百货中庭');
  await snap('navigation');
  const map = await page.locator('#atlas').boundingBox();
  await page.mouse.move(map.x + map.width * 0.45, map.y + map.height * 0.23);
  await page.mouse.wheel(0, -90);
  await page.waitForTimeout(130);
  await page.mouse.wheel(0, -90);
  await page.waitForTimeout(120);
  assert((await page.locator('#atlas').getAttribute('viewBox')).split(' ')[2] < 250);
  await snap('zoom');
  await page.keyboard.press('m');
  await step(440);
  await snap('direction');
  await page.keyboard.press('m');
  await page.click('[data-pin="-1"]');
  assert.equal((await state()).focus, null);
  await page.click('#resume');
  await step(500);
  assert((await state()).locked);
});
