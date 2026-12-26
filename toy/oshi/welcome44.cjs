process.env.FIXED = '44';
const packed = process.argv.includes('--packed');
if (!packed) require('./fixture.cjs')('welcome44', 'window.getHome=()=>house;');
const { techNodes, roster } = require('./sim.cjs');
require('./verify.cjs').verify(
  async ({ page, step, state, snap, assert }) => {
    const key = (k) => page.keyboard.press(k);
    const click = async (s) => page.locator(s).click({ timeout: 14000 });
    const shot = async (name) => {
      if (!process.argv.includes('--suite')) await snap('welcome44-' + name);
    };
    const h = async () => (await state()).house;
    const tech = Object.fromEntries(techNodes.map((n) => [n.id, n.tier]));
    const role = 'sui-cat';
    const seed = {
      owned: ['shiori', 'otter', 'manqu', role],
      room: 2,
      homeTech: tech,
      homeSky: 3,
      onBreak: [],
      jobs: { shiori: '休息', otter: '休息', manqu: '休息', [role]: '休息' },
      autoTeam: false,
    };
    const open = async (s) => {
      if ((await state()).mode !== 'title') await page.reload();
      if (s) {
        await page.evaluate((x) => localStorage.setItem('oshi.wuxing.1', JSON.stringify(x)), s);
        await page.reload();
      }
      await click('#base');
      await step(185);
      for (let i = 0; i < 60 && !(await h())?.staff?.length; i++) {
        await page.waitForTimeout(100);
        await step(10);
      }
    };
    await open({ ...seed, lastEvening: { role, chapter: 44 } });
    await step(987);
    assert((await h()).hello?.line.includes('下雨'), JSON.stringify((await h()).hello));
    await shot('rain');
    await key('b');
    await click('[data-tab="8"]');
    await click('[data-stay="sui-cat"]');
    await click('[data-evening="reading"]');
    await step(68);
    if ((await h()).evening.phase === 'walking') await key('e');
    await step(1750);
    assert((await h()).evening.saved);
    assert(!(await h()).hello);
    await open();
    await step(1020);
    const first = await h();
    assert.equal(first.hello.role, role);
    assert(first.hello.line.includes('书签'));
    await shot('back');
    await step(1470);
    await shot('hello');
    const a = (await h()).staff.find((w) => w.role === role);
    assert(Math.hypot(a.x, a.z - 2.28) < 1.8, JSON.stringify(a));
    await step(2510);
    assert(!(await h()).hello);
    await shot('later');
    const after = await state();
    assert.deepEqual(after.save.dates, []);
    const current = await page.evaluate(() => JSON.parse(localStorage.getItem('oshi.wuxing.1')));
    current.jobs[role] = '采矿';
    await open(current);
    await step(1000);
    assert.notEqual((await h()).hello?.role, role);
    assert.equal((await h()).staff.find((w) => w.role === role).job, '采矿');
    current.jobs[role] = '休息';
    current.hiddenResidents = [role];
    await open(current);
    await step(1100);
    assert.notEqual((await h()).hello?.role, role);
    assert(!(await h()).staff.some((w) => w.role === role));
    await open({
      ...seed,
      owned: roster,
      jobs: Object.fromEntries(roster.map((r) => [r, '休息'])),
      lastEvening: { role: 'otter', chapter: 7 },
      homeDates: { otter: 128 },
    });
    await step(891);
    const all = await h();
    assert.equal(all.staff.length, roster.length);
    assert.equal(all.hello?.role, 'otter');
    assert(all.hello.line.includes('烟花'));
    await shot('otter');
    await page.keyboard.down('s');
    await step(500);
    await page.keyboard.up('s');
    assert(!(await h()).hello);
    console.log('Rain, reading before reload, remembered greeting, busy/hidden roles, 31 guests and otter greeting OK');
  },
  'dev',
  1280,
  720,
);
