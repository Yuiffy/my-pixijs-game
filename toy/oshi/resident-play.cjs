// Uses a disposable local save. Only staging positions are fixtures; all
// interactions, time evolution and throw decisions go through gameplay code.
process.env.FIXED = '37';
const { verify } = require('./verify.cjs');
const { roster, techNodes } = require('./sim.cjs');
require('./fixture.cjs')('res-life37', 'window.home=()=>house;');
verify(
  async ({ page, step, state, snap, assert }) => {
    const save = async (owned, extra = {}) => {
      const data = {
        room: 2,
        owned,
        onBreak: owned,
        autoTeam: false,
        jobs: Object.fromEntries(owned.map((id) => [id, '休息'])),
        homeTech: Object.fromEntries(techNodes.map((n) => [n.id, n.tier])),
        ...extra,
      };
      await page.addInitScript(() => {
        const pending = sessionStorage.getItem('nextRoster');
        if (!pending) return;
        localStorage.setItem('oshi.wuxing.1', pending);
        sessionStorage.removeItem('nextRoster');
      });
      await page.evaluate((s) => sessionStorage.setItem('nextRoster', JSON.stringify(s)), data);
      await page.reload();
      await page.click('#base');
      await step(200);
    };
    const use = async (k) => {
      await page.keyboard.press(k);
      await step(55);
      return (await state()).house;
    };
    const visit = async (x, z, yaw) => {
      await page.evaluate(
        ({ x, z, yaw }) => {
          const h = window.home();
          Object.assign(h.player, { x, z, yaw });
          h.g.yaw = yaw;
          h.g.pitch = 0.14;
        },
        { x, z, yaw },
      );
      await step(80);
    };
    const check = async (id) => {
      const p = (await state()).house.staff.find((w) => w.role === id);
      await visit(p.x, p.z + 0.52, 0);
      assert.equal((await use('g')).companion, id);
    };
    await save(['sui', 'shiori']);
    await check('sui');
    await use('l');
    await visit(50.4, -0.7, 0);
    assert.equal((await state()).house.aim, 'wheel');
    await snap('aimWheel');
    await page.mouse.click(520, 320);
    await step(240);
    await snap('flyWheel');
    assert((await state()).house.staff.find((w) => w.role === 'sui').tossing);
    await step(1200);
    await snap('runWheel');
    assert.equal((await state()).house.staff.find((w) => w.role === 'sui').using, 'wheel');
    assert.equal((await state()).save.pastimes.sui, 'wheel');
    await check('shiori');
    await visit(50.4, -1, 0);
    assert.notEqual((await state()).house.aim, 'wheel');
    await visit(53.64, -1.67, 0);
    assert.equal((await state()).house.aim, 'cat');
    await use('j');
    await step(3200);
    await visit(52, -0.5, 0);
    await snap('gymFriends');
    const a = (await state()).house.staff;
    assert.equal(a.find((w) => w.role === 'shiori').using, 'cat');
    await check('sui');
    await visit(38.69, -3.76, 0);
    assert.equal((await use('g')).companion, '');
    await step(1700);
    assert.equal((await state()).house.staff.find((w) => w.role === 'sui').using, 'pc');
    await snap('friendPC');
    await check('sui');
    await use('r');
    assert.equal((await state()).practice.role, 'sui');
    await use('Escape');
    await page.click('#endPractice');
    await step(160);
    assert.equal((await state()).mode, 'house');
    await page.reload();
    await page.click('#base');
    await step(220);
    assert.equal((await state()).save.pastimes.sui, 'pc');
    await use('l');
    for (let i = 0; i < 35; i++) {
      await step(1000);
      const free = (await state()).house.staff;
      if (free.some((w) => w.using === 'cat') && free.some((w) => w.using === 'pc')) break;
    }
    await visit(37, -3, 0.63);
    const free = (await state()).house.staff;
    console.log(
      'Independent first choice',
      free.map((w) => [w.role, w.task, w.using, w.x, w.z]),
    );
    assert.equal(free.find((w) => w.role === 'sui').using, 'pc');
    assert.equal(free.find((w) => w.role === 'shiori').using, 'cat');
    await snap('selfDirected');
    await save(roster);
    await use('l');
    await visit(32, 0, Math.PI / 2);
    const activities = new Set();
    for (let i = 0; i < 12; i++) {
      await step(4400);
      const staff = (await state()).house.staff;
      assert.equal(staff.length, roster.length);
      const used = staff.map((w) => w.using).filter(Boolean);
      assert.equal(used.length, new Set(used).size);
      used.forEach((id) => activities.add(id));
      if (i === 6) await snap('busyLiving');
      if (i === 7) await visit(48, 0, Math.PI / 2);
      if (i === 8) await snap('busyGym');
    }
    console.log('Autonomous activities', activities.size, [...activities]);
    assert(activities.size > 15);
  },
  'dev',
  1280,
  720,
);
