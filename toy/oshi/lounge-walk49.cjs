// Release check: use the staircase, buy the furniture and invite working
// residents from the ground floor. No scene hooks or debug teleporting.
const walkHome = require('./walk-home.cjs');
const { verify } = require('./verify.cjs');

process.env.FIXED = '4908';
const packed = process.argv.includes('--packed');
verify(
  async ({ page, step, state, snap, assert }) => {
    page.setDefaultTimeout(12000);
    const read = async () => (await state()).house;
    const seat = async () => (await read()).living;
    const press = async (k, d = 75) => {
      await page.keyboard.press(k);
      await step(d);
    };
    const move = async (k, d) => {
      await page.keyboard.down(k);
      await step(d);
      await page.keyboard.up(k);
      await step(33);
    };
    const enter = async () => {
      await page.reload();
      await page.click('#base');
      await step(45);
      await page.waitForFunction(() => !JSON.parse(window.render_game_to_text()).loading);
      await step(245);
    };
    await page.context().setOffline(true);
    const save = {
      runs: 11,
      room: 2,
      bank: 40000,
      homeSky: 0,
      autoTeam: false,
      owned: ['sui', 'mofu', 'shiori'],
      jobs: { sui: '采矿', mofu: '搬运', shiori: '冶炼' },
    };
    await page.evaluate((s) => localStorage.setItem('oshi.wuxing.1', JSON.stringify(s)), save);
    await enter();
    await press('u');
    const buy = (label) => page.locator('[data-tech] strong').filter({ hasText: label }).click();
    await buy('扩建二楼');
    await buy('四人沙发');
    await buy('家庭影院');
    await enter();
    const { homeTech } = (await state()).save;
    assert(homeTech.loft && homeTech.tv && homeTech.sofa);
    await walkHome(page, step, true);
    await move('w', 640);
    await move('d', 3285);
    await move('s', 1121);
    await move('d', 803);
    const reached = await read();
    console.log('sofa', reached.player, reached.lifeTip);
    await snap('walk49-sofa');
    await press('f', 744);
    assert((await read()).action.startsWith('sofa'));
    await press('e');
    await page.click('[data-tvtab="0"]');
    const invite = async (r) => {
      const btn = page.locator(`.tvRoster [data-guest="${r}"]`);
      assert(await btn.isEnabled(), `${r} ${await btn.innerText()}`);
      if ((await btn.getAttribute('aria-pressed')) !== 'true') await btn.click();
    };
    await invite('sui');
    await invite('mofu');
    await invite('shiori');
    assert.equal(await page.locator('.tvRoster .booked').count(), 3);
    await page.click('[data-channel="6"]');
    await snap('walk49-invite');
    await page.click('[data-tvgo]');
    await step(1123);
    assert((await seat()).screen.waiting);
    await snap('walk49-wait');
    const assemble = async (duration) => {
      if (!(await seat()).screen.waiting || duration >= 31) return duration;
      await step(880);
      return assemble(duration + 0.88);
    };
    const waited = await assemble(1.123);
    const party = await seat();
    console.log('attendance', waited.toFixed(1), party.screen);
    assert.equal(party.watching.length, 4);
    assert(party.screen.time < 1);
    assert.equal(party.screen.channel, 6);
    await step(8350);
    assert((await seat()).watching.some((g) => g.reaction === '抱住'));
    assert(await page.locator('#sofaFeed').isVisible());
    await snap('walk49-film');
    await press('e');
    await page.click('[data-tvtab="2"]');
    await page.click('[data-channel="9"]');
    await page.click('[data-tvgo]');
    await step(3491);
    await move('ArrowLeft', 304);
    await press('Space');
    await press('i');
    await step(2017);
    assert((await seat()).screen.game);
    assert((await seat()).watching.every((g) => g.pad));
    assert(!(await page.locator('#sofaFeed').isVisible()));
    await snap('walk49-game');
    await press('c', 840);
    await snap('walk49-pads');
    await press('f', 343);
    assert(!(await seat()).watching.some((g) => g.role === 'cookie'));
    await step(16120);
    const left = await read();
    console.log(
      'retired',
      left.staff.map((w) => [w.role, w.job, w.using, w.task]),
    );
    assert(left.staff.every((w) => !w.using.startsWith('sofa')));
    assert.deepEqual((await state()).save.jobs, save.jobs);
    console.log('Offline staircase, movie, four seats, two keyboard players and release passed.');
  },
  packed ? 'play' : 'dev',
  1366,
  768,
);
