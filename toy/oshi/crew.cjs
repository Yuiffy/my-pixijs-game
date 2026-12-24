process.env.FIXED = '40';
const { verify } = require('./verify.cjs');
const { roster, names } = require('./sim.cjs');
verify(async ({ page, step, state, snap, assert }) => {
  const click = (sel) => page.click(sel, { timeout: 5000 });
  const key = (k) => page.keyboard.press(k);
  const boot = await state();
  assert.equal(boot.decoded, 9);
  assert.equal(boot.rosterSize, roster.length);
  await click('#hunt');
  const show = async (i) => {
    await click('.faces [data-face="' + i + '"]');
    await step(75);
    assert.equal(await page.locator('.fileHeading h2').innerText(), names[roster[i]]);
    assert.equal((await state()).loading, false);
    assert.equal(await page.locator('.faces .active').getAttribute('data-face'), '' + i);
  };
  const overflow = async (root) =>
    page.locator(root).evaluate((el) => ({
      x: Math.max(0, el.scrollWidth - el.clientWidth),
      bottom: Math.ceil(el.getBoundingClientRect().bottom - innerHeight),
      top: Math.floor(el.getBoundingClientRect().top),
    }));
  await page.evaluate(() =>
    Promise.all(Array.from(document.querySelectorAll('.faces img'), (img) => img.decode())),
  );
  assert.equal(await page.locator('.faces button').count(), roster.length);
  // Change dossier and jump straight into a match during concurrent decodes.
  await page.evaluate(() => {
    for (const i of [26, 14, 23, 19, 25, 19, 24]) document.querySelector('[data-face="' + i + '"]').click();
    document.querySelector('#spar').click();
  });
  await step(300);
  assert.equal((await state()).practice.role, roster[24]);
  await snap('firstLesson');
  await key('Escape');
  await click('#endPractice');
  for (let i = 0; i < roster.length; i++) {
    await show(i);
    if (i >= 7) await snap('guest' + i);
  }
  assert.equal((await state()).decoded, roster.length + 2);
  for (const [width, height] of [
    [1024, 600],
    [1280, 720],
    [1366, 768],
    [1920, 1080],
    [2160, 900],
    [960, 540],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(75);
    await step(100);
    const bounds = await overflow('.dossier');
    console.log(width, height, bounds);
    assert(bounds.x <= 2 && bounds.bottom <= 1 && bounds.top >= -1);
    if (width === 960 || width === 1920) await snap('catalog' + width);
  }
  await page.setViewportSize({ width: 1100, height: 640 });
  await page.waitForTimeout(65);
  await key('Escape');
  await click('#archive');
  await click('#guestTab');
  await click('[data-owned="2"]');
  assert.equal(await page.locator('[data-profile]').count(), roster.length);
  await click('[data-profile="26"] b');
  await step(120);
  assert.equal(await page.locator('.fileHeading h2').innerText(), names[roster[26]]);
  await key('Escape');
  assert.equal(await page.locator('[data-profile]').count(), roster.length);
  await click('[data-profile="25"]');
  await click('#accept');
  await step(130);
  assert.equal((await state()).hunt.role, roster[25]);
  await snap('crewRaid');
  await page.addInitScript(
    (owned) =>
      localStorage.setItem('oshi.wuxing.1', JSON.stringify({ owned, bank: 245, room: 2, runs: 42, rota: 1 })),
    roster,
  );
  await page.reload();
  await page.waitForSelector('#launch');
  await click('#archive');
  await click('#guestTab');
  assert.equal(await page.locator('.resident').count(), roster.length);
  await step(100);
  await snap('residents');
  await click('#backTitle');
  await click('#base');
  await step(240);
  await snap('crewFlat');
  await key('b');
  await click('[data-tab="3"]');
  assert.equal(await page.locator('[data-support]').count(), roster.length);
  await click('[data-support="' + roster[26] + '"] b');
  assert.equal((await state()).save.support, roster[26]);
  assert((await page.locator('.staff').evaluate((el) => el.scrollTop)) > 10);
  await snap('crewSupport');
  await click('[data-duty="2"]');
  assert((await page.locator('[data-support]').count()) < 10);
  await click('[data-tab="1"]');
  assert.equal(await page.locator('[data-role]').count(), roster.length);
  await page.selectOption('[data-role="' + roster[26] + '"]', '采矿');
  assert.equal((await state()).save.jobs[roster[26]], '采矿');
  await snap('crewRota');
  await click('[data-duty="1"]');
  await snap('crewMine');
  await key('b');
  await step(250);
  await snap('crewRoom');
  console.log('All agents browsed; cold-start drill, hunt, collection, staffing, support and return passed');
});
