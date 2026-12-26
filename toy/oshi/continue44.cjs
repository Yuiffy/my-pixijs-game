// Run against the offline bundle. All interactions go through player controls.
process.env.FIXED = '44';
const { techNodes, roster } = require('./sim.cjs');
const { verify } = require('./verify.cjs');
const packed = process.argv.includes('--packed');
const crowd = process.argv.includes('--crowd');
const small = process.argv.includes('--small');
const width = small ? 854 : 1320;
const role = process.argv.find((x) => roster.includes(x)) || 'shiori';
const prefix = 'continue44-' + role + '-';
verify(
  async ({ page, assert, step, state, snap }) => {
    const owned = crowd ? roster : [role];
    const jobs = Object.fromEntries(owned.map((r) => [r, '休息']));
    const homeTech = Object.fromEntries(techNodes.map((n) => [n.id, n.tier]));
    const layout = [
      { kind: 14, x: 23.5, z: 4.75, turn: 2 },
      { kind: 13, x: 28.25, z: 4.75, turn: 3 },
      { kind: 12, x: 21, z: -2.5, turn: 1 },
    ];
    const start = { owned, jobs, autoTeam: false, ...(small ? {} : { room: 2, homeTech, layout }), homeSky: 2 };
    const key = (k) => page.keyboard.press(k);
    const click = (q) => page.locator(q).click({ timeout: 7500 });
    const home = async () => (await state()).house;
    const date = async () => (await home()).evening;
    const choose = (k) => click('[data-evening="' + k + '"]');
    const select = async () => {
      await key('b');
      await click('[data-tab="8"]');
      await click('[data-stay="' + role + '"]');
    };
    const hold = async () => {
      await page.keyboard.down('f');
      await step(186);
      assert.equal((await state()).mode, 'house');
      await step(190);
      await page.keyboard.up('f');
      assert.equal((await state()).invitation, role);
      assert(await page.locator('#takeWalk').isVisible());
      assert.equal(await page.locator('.wasInvited').getAttribute('data-evening'), (await date()).suggestion);
    };
    const pose = async function (k) {
      if ((await date())?.phase === 'walking') await key('e');
      await step(1747);
      const d = await date();
      assert.equal(d?.key, k);
      assert(d.saved);
      assert.equal(d.phase, 'together');
      assert(d.suggestion !== k);
      assert.equal(d.role, role);
      assert.equal((await home()).staff.filter((w) => w.task === '宅家约会').length, 1);
      return d;
    };
    await page.evaluate((s) => localStorage.setItem('oshi.wuxing.1', JSON.stringify(s)), start);
    await page.reload();
    await click('#base');
    await step(341);
    assert.equal((await home()).staff.length, owned.length);
    await select();
    await choose('supper');
    await step(97);
    const first = await pose('supper');
    await step(7200);
    assert((await date()).caption);
    assert((await date()).caption.includes('<b>'));
    await snap(prefix + 'idea');
    await hold();
    await snap(prefix + 'menu');
    await key('Escape');
    await step(86);
    assert.equal((await date()).key, 'supper');
    assert((await date()).time > 8.9);
    await hold();
    await key('Enter');
    await step(260);
    assert.equal((await date()).phase, 'leaving');
    await step(528);
    assert.equal((await date()).key, first.suggestion);
    let d = await pose(first.suggestion);
    assert.deepEqual(d.trail, ['supper', first.suggestion]);
    assert(!d.trail.includes(d.suggestion));
    await snap(prefix + 'next');
    await hold();
    await choose(d.key);
    await step(23);
    assert.equal((await date()).phase, 'together');
    if (!small) {
      await hold();
      await choose('lights');
      await step(920);
      assert.equal((await date()).phase, 'walking');
      const floor = (await home()).player.y;
      let high = 0;
      let landing = false,
        stair = false;
      for (let i = 0; i < 34 && (await date()).phase === 'walking'; i++) {
        await step(473);
        const h = await home();
        const p = h.player;
        const a = h.staff.find((w) => w.role === role);
        assert(Math.hypot(p.x - a.x, p.z - a.z) > 0.5);
        if (!stair && p.x > 15 && p.x < 19.5) {
          stair = true;
          await snap(prefix + 'stairs');
        }
        if (!landing && p.x > 21 && p.x < 29.5) {
          landing = true;
          await snap(prefix + 'pass');
        }
        high = Math.max(high, p.y);
      }
      assert(high > floor + 2.8);
      assert.equal((await date()).phase, 'together');
      d = await pose('lights');
      assert.equal(d.trail.length, 3);
      await key('e');
      await step(1900);
      await snap(prefix + 'balcony');
      await hold();
      await choose('portrait');
      await step(1319);
      d = await pose('portrait');
      assert.equal(d.trail.length, 4);
      await hold();
      await choose('tea');
      await step(922);
      await pose('tea');
    }
    await hold();
    await click('#takeWalk');
    await step(2460);
    assert.equal((await home()).companion, role);
    assert(!(await date()));
    assert(!(await home()).holding);
    await snap(prefix + 'hand');
    await key('e');
    assert.equal((await state()).invitation, role);
    await choose('reading');
    await step(123);
    await pose('reading');
    await hold();
    await choose('pillow');
    await step(870);
    d = await pose('pillow');
    assert.deepEqual(d.trail, ['reading', 'pillow']);
    await key('f');
    await step(874);
    assert(!(await date()));
    assert(!(await home()).companion);
    await select();
    await choose('hug');
    await step(154);
    await pose('hug');
    await hold();
    await choose('sway');
    await step(238);
    await page.keyboard.down('w');
    await step(645);
    await page.keyboard.up('w');
    assert(!(await date()));
    assert.equal((await home()).staff.filter((w) => w.task === '宅家约会').length, 0);
    const s = await page.evaluate(() => JSON.parse(localStorage.getItem('oshi.wuxing.1')));
    assert(!s.dates.includes(role));
    assert(s.homeDates[role]);
    assert.equal(s.lastEvening.role, role);
    console.log('OK', role, owned.length, width, s.homeDates[role]);
  },
  packed ? 'play' : 'dev',
  width,
  small ? 480 : 760,
);
