process.env.FIXED = '36';
const { verify } = require('./verify.cjs');
const { roster } = require('./sim.cjs');
verify(async ({ page, step, snap, state, assert }) => {
  const enter = async () => {
    await page.reload();
    await page.waitForSelector('#base');
    await page.click('#base');
    await step(160);
    return (await state()).house.staff;
  };
  const manage = async () => {
    await page.keyboard.press('b');
    await page.click('[data-tab="1"]');
  };
  const full = (staff) => {
    assert.deepEqual(staff.map((o) => o.role).sort(), [...roster].sort());
    assert.equal(new Set(staff.map((o) => [o.x, o.z].join('/'))).size, roster.length);
  };
  await page.evaluate(
    (owned) => localStorage.setItem('oshi.wuxing.1', JSON.stringify({ owned, room: 2, autoTeam: true })),
    roster,
  );
  const initial = await enter();
  full(initial);
  assert(initial.some((o) => o.job.includes('协作')));
  await snap('allResidents');
  const rates = (await state()).house.rates;
  await manage();
  await page.selectOption('[data-role="sui"]', '隐藏');
  await snap('hideResident');
  const visible = await enter();
  assert.equal(visible.length, roster.length - 1);
  assert(!visible.some((o) => o.role === 'sui'));
  assert.notDeepEqual((await state()).house.rates, rates);
  await manage();
  assert.equal(await page.inputValue('[data-role="sui"]'), '隐藏');
  await page.selectOption('[data-role="sui"]', '采矿');
  const mining = await enter();
  full(mining);
  assert.equal(mining.find((o) => o.role === 'sui').job, '采矿');
  await manage();
  await page.selectOption('[data-role="sui"]', '休息');
  const restored = await enter();
  full(restored);
  assert.equal(restored.find((o) => o.role === 'sui').job, '休息');
  await page.addInitScript(
    (owned) =>
      localStorage.setItem(
        'oshi.wuxing.1',
        JSON.stringify({
          owned,
          room: 0,
          autoTeam: false,
          jobs: Object.fromEntries(owned.map((r) => [r, '休息'])),
        }),
      ),
    roster,
  );
  const everyone = await enter();
  full(everyone);
  assert(everyone.every((o) => o.job === '休息'));
  assert.equal((await state()).save.room, 0);
  await step(4000);
  await snap('wanderResidents');
  console.log('31 residents, hide, restore, idle, production OK');
});
