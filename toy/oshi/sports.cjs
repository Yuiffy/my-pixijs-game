process.env.FIXED = '38';
const { verify } = require('./verify.cjs');
require('./fixture.cjs')('sports38', 'window.sports=()=>house;');
verify(
  async ({ page, step, snap, state, assert }) => {
    await page.evaluate(() =>
      localStorage.setItem(
        'oshi.wuxing.1',
        JSON.stringify({ owned: ['sui'], jobs: { sui: '休息' }, room: 2, homeTech: { loft: 1, pool: 1, ping: 1 } }),
      ),
    );
    await page.reload();
    await page.click('#base');
    await step(200);
    async function start(id) {
      await page.evaluate((id) => {
        const h = window.sports(),
          s = h.choices.find((q) => q.id === id);
        h.using = undefined;
        Object.assign(h.player, { x: s.x, z: s.z, yaw: s.yaw });
        h.g.yaw = s.yaw;
        h.g.pitch = 0.14;
        const w = h.staff.get('sui');
        h.restAt(
          w,
          h.choices.find((q) => q.id === (id.endsWith('2') ? id.slice(0, -1) : id + '2')),
          55,
          true,
        );
      }, id);
      await step(120);
      await page.keyboard.press('t');
      await step(630);
      assert.equal((await state()).house.action, id);
    }
    const game = async () => (await state()).house.recreation;
    const hit = () => page.keyboard.press('Space');
    await start('pool');
    await snap('sportPool');
    const rail = (await game()).rail;
    await hit();
    await step(550);
    assert((await game()).rolling);
    await step(1800);
    for (let i = 0; i < 65 && (await game()).rolling; i++) await step(80);
    await step(210);
    await snap('sportWalk');
    await step(2700);
    assert(!(await game()).rolling);
    assert(Math.abs((await game()).rail - rail) > 0.08);
    await snap('sportAim');
    await page.keyboard.press('t');
    await step(1300);
    assert.equal(await page.evaluate(() => window.sports().games.table('pool').shots), 1);
    await snap('sportCpu');
    await start('ping');
    await hit();
    await step(1230);
    await snap('sportFore');
    await step(290);
    await hit();
    await step(120);
    assert.equal((await game()).score, 1);
    await snap('sportTop');
    await step(1120);
    await snap('sportBack');
    await step(192);
    await hit();
    await step(80);
    assert.equal((await game()).score, 2);
    await step(1800);
    assert(!(await game()).rally);
    await page.keyboard.press('t');
    await step(3200);
    assert((await page.evaluate(() => window.sports().games.table('ping').score)) > 0);
    await start('pool2');
    await snap('sportReverse');
    await hit();
    await step(550);
    assert((await game()).rolling);
    await start('ping2');
    await hit();
    await step(1470);
    await hit();
    await step(90);
    assert.equal((await game()).score, 1);
    await snap('sportReversePing');
    console.log('Pool, rotation, rally and return timing passed.');
  },
  'dev',
  1200,
  720,
);
