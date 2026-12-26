process.env.FIXED = '44';
const { verify } = require('./verify.cjs');
require('./fixture.cjs')('offer44', 'window.getHome=()=>house;');
verify(
  async ({ page, step, state, snap, assert }) => {
    const key = (k) => page.keyboard.press(k);
    const h = async () => (await state()).house;
    const idle = async () =>
      page.evaluate(() => {
        const home = getHome(),
          w = home.staff.get('shiori');
        Object.assign(home.player, { x: 0, z: 0.72, yaw: 0, pace: 0 });
        Object.assign(home.g, { yaw: 0, pitch: 0.124 });
        Object.assign(w.actor, { x: 0.24, z: -0.48, pace: 0, yaw: Math.PI });
        Object.assign(w, {
          manual: false,
          rest: 0,
          visit: undefined,
          pause: 11,
          breakAt: home.time + 17,
          route: [],
          slot: 0,
        });
        home.ttl = 0;
      });
    const config = {
      bank: 14321,
      owned: ['shiori'],
      room: 2,
      onBreak: ['shiori'],
      jobs: { shiori: '休息' },
      autoTeam: false,
    };
    await page.evaluate((s) => localStorage.setItem('oshi.wuxing.1', JSON.stringify(s)), config);
    await page.reload();
    await page.click('#base');
    await step(135);
    await idle();
    await step(360);
    assert(!(await h()).offer);
    await step(1614);
    const first = (await h()).offer;
    console.log(first);
    assert.equal(first.key, 'reading');
    await snap('offer44-wave');
    await key('e');
    await step(50);
    assert(await page.isVisible('.wasInvited[data-evening=reading]'));
    await snap('offer44-invite');
    await page.click('.wasInvited');
    await step(987);
    if ((await h()).evening?.phase === 'walking') await key('e');
    await step(1931);
    assert.equal((await h()).evening.key, 'reading');
    assert((await h()).evening.saved);
    await snap('offer44-chapter');
    assert(!(await h()).offer);
    await key('f');
    await step(728);
    await idle();
    await step(3342);
    assert(!(await h()).offer);
    await page.reload();
    await page.click('#base');
    await step(158);
    await idle();
    await step(1754);
    assert((await h()).offer.line !== first.line);
    console.log((await h()).offer);
    await key('e');
    await key('Escape');
    await step(40);
    assert(!(await h()).evening);
    await page.keyboard.down('s');
    await step(583);
    await page.keyboard.up('s');
    assert(!(await h()).offer);
    assert.deepEqual((await state()).save.dates, []);
    // Change duty during a long social break and check that work resumes immediately.
    const using = await page.evaluate(() => {
      const home = getHome(),
        w = home.staff.get('shiori');
      const q = home.choices.find((t) => t.act === 'sleep');
      home.restAt(w, q, 119);
      home.g.save.autoTeam = false;
      home.g.save.onBreak = [];
      home.g.save.jobs.shiori = '采矿';
      home.prepare(['shiori']);
      return !w.rest && !w.visit;
    });
    assert(using);
    await step(330);
    assert.equal(await page.evaluate(() => getHome().staff.get('shiori').job), '采矿');
    console.log('Near invitation, decline, memory and job priority passed.');
  },
  'dev',
  1280,
  720,
);
