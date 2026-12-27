// Run with a quiet disposable test browser. No changes to the user's save.
process.env.FIXED = '6';
const { verify } = require('./verify.cjs');
const { entries, landings, sights, stores } = require('./sim.cjs');

require('./fixture.cjs')('wayfinding51');

verify(async ({ page, state, snap, step, assert }) => {
  const click = (sel) => page.click(sel, { timeout: 5000 });
  const press = (s) => page.keyboard.press(s);
  const mark = (text) => page.locator('.pins button[data-pin]').filter({ hasText: text }).first().click();
  const position = async (p, focus = null) => {
    await page.evaluate(({ x, y, z, target }) => {
      const { g } = window.stage;
      const { player } = g;
      Object.assign(player, { x, y, z, vy: 0, act: 'idle', jumping: false });
      g.actors = [player];
      g.focus = target;
    }, { ...p, target: focus });
    await step(150);
  };
  const visible = async () => {
    const stats = await page.evaluate(() => {
      const aside = document.querySelector('.tactical aside');
      const end = document.querySelector('button#resume').getBoundingClientRect();
      const next = document.querySelector('[data-step]');
      return {
        width: window.innerWidth,
        height: window.innerHeight,
        overflow: aside.scrollWidth - aside.clientWidth,
        bottom: Math.ceil(end.bottom),
        scroll: aside.scrollHeight - aside.clientHeight,
        clipped: !!next && next.clientWidth < next.scrollWidth,
      };
    });
    console.log('dimensions', JSON.stringify(stats));
    assert(stats.bottom <= stats.height && !stats.clipped && stats.overflow <= 1);
  };
  await click('#launch');
  await step(300);
  const pin = page.locator('.mapGoal');
  await position(sights[0]);
  await press('m');
  await mark('人民广场');
  assert.match(await pin.innerText(), /未探明/);
  assert.equal(await page.locator('[data-step]').count(), 0);
  await click('[data-explore]');
  await mark('看看书店');
  assert.match(await pin.innerText(), /解放南路北口 → B1/);
  const prev = (await state()).focus;
  await visible();
  await snap('n51Shops');
  await click('[data-step]');
  assert.equal(await page.locator('nav .selected').innerText(), '街面');
  assert.deepEqual((await state()).focus, prev);
  assert.equal((await page.locator('#atlas').getAttribute('viewBox')).split(' ')[2], '86');
  await snap('n51Mouth');
  await click('[data-locate]');
  assert.deepEqual((await state()).focus, prev);
  await click('[data-reset]');
  await click('[data-bites]');
  await click('[data-taste="9"]');
  assert.match(await pin.innerText(), /楼梯 → 二层/);
  await page.setViewportSize({ width: 960, height: 540 });
  await snap('n51Small');
  await visible();
  await click('[data-step]');
  await snap('n51SmallStep');
  await press('m');
  await position({ ...entries[0], x: 14, z: -111 }, stores[4]);
  assert(await page.locator('#dynamic [data-on-floor]').count());
  assert(await page.locator('#dynamic [data-other-floor]').count());
  assert(await page.locator('#dynamic [data-turn="3"]').count());
  await snap('n51Down');
  await position(landings[0], sights[0]);
  assert(await page.locator('#dynamic [data-turn="0"]').count());
  await snap('n51Up');
  await press('m');
  await visible();
  await snap('n51Tunnel');
  await press('m');
  await position(sights[0], sights[4]);
  await press('m');
  assert.equal(await page.locator('[data-step]').count(), 0);
  await click('[data-pin="-1"]');
  assert.equal((await state()).focus, null);
  await mark('文惠桥北端');
  assert.match(await pin.innerText(), /上桥/);
  await click('[data-step]');
  assert(!(await page.locator('#atlas').textContent()).includes('去二层'));
  assert.match(await page.locator('#atlas').textContent(), /文惠桥北端 · 桥面/);
  await snap('n51Bridge');
  await visible();
}, 'dev', 1152, 648);
