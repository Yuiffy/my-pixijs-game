const { verify } = require('./verify.cjs');
const team = ['sui', 'sui-pony', 'sui-jirai', 'sui-blue', 'sui-cat'];
verify(
  async ({ page, snap, state, assert }) => {
    const wait = async () => {
      await page.waitForFunction(() => !JSON.parse(window.render_game_to_text()).loading);
      await page.waitForTimeout(330);
    };
    assert.equal((await state()).rosterSize, 31);
    await page.click('#suiLooks');
    await wait();
    assert.equal((await state()).mode, 'hunt');
    await snap('sui-team');
    for (const [i, id] of team.entries()) {
      const j = i ? 26 + i : 0;
      await page.click((i ? '.suiLooks' : '.suiTeam') + ' [data-face="' + j + '"]');
      await wait();
      assert.equal(await page.locator('.faces .active').getAttribute('data-face'), String(j));
      await snap('agent-' + id);
    }
    await page.setViewportSize({ width: 960, height: 540 });
    await wait();
    await snap('agents-small');
    await page.click('#allSui');
    await wait();
    await snap('team-small');
    await page.click('.suiTeam [data-face="29"]');
    await wait();
    await page.click('#accept');
    await wait();
    const s = await state();
    assert.equal(s.hunt.role, 'sui-blue');
    for (const id of team) assert.equal(s.actors.filter((a) => a.role === id).length, 1);
    await snap('team-raid');
    await page.addInitScript(
      (owned) => localStorage.setItem('oshi.wuxing.1', JSON.stringify({ owned, runs: 4 })),
      team,
    );
    await page.reload();
    await page.waitForSelector('#launch');
    await page.click('#suiLooks');
    await wait();
    assert.match(await page.locator('.suiTeam header').innerText(), /5 \/ 5/);
    await page.keyboard.press('Escape');
    await page.click('#base');
    await wait();
    await snap('team-home');
    assert.deepEqual((await state()).house.staff.map((a) => a.role).sort(), [...team].sort());
  },
  'dev',
  1280,
  720,
);
