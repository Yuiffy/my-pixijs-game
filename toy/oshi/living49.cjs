// Headless Chrome, seeded placements. Enter/leave and invite through the actual UI.
process.env.FIXED = '491';
const { verify } = require('./verify.cjs');
require('./fixture.cjs')('living49', 'window.house49=()=>house;');

verify(
  async ({ page, step, snap, state, assert }) => {
    page.setDefaultTimeout(35000);
    const roster = ['sui', 'shiori', 'mofu', 'nana', 'rhea', 'otter', 'manqu', 'yua', 'joi', 'azi', 'sui-jirai', 'sui-cat'];
    await page.evaluate(
      (owned) => localStorage.setItem(
          'oshi.wuxing.1',
          JSON.stringify({
            owned,
            jobs: Object.fromEntries(owned.map((r) => [r, '休息'])),
            room: 2,
            bank: 16000,
            loftVisited: true,
            homeTech: { loft: 1, sofa: 1, tv: 1, ping: 1, pc: 1, pool: 1, bed: 1, dance: 1, wash: 1, wc: 1 },
          }),
        ),
      roster,
    );
    await page.reload();
    await page.click('#base');
    await step(280);
    const frame = () => page.evaluate(() => window.house49().lounge.text());
    const go = async (position) => {
      await page.evaluate((id) => {
        const h = window.house49();
        h.clearHands();
        const q = h.choices.find((v) => v.id === id);
        if (!q) throw Error(`Missing seat ${id}`);
        h.social.reset();
        h.social.next = 1e6;
        h.social.nextJoin = 1e6;
        let i = 0;
        for (const w of h.staff.values()) {
          h.dismiss(w);
          w.rest = 1e4;
          w.slot = 0;
          Object.assign(w.actor, { x: 29.14 + 0.94 * i++, y: 0, z: -0.28 });
        }
        Object.assign(h.player, { x: q.x, z: q.z, yaw: q.yaw });
        h.g.yaw = q.yaw;
        h.g.pitch = 0.14;
      }, position);
      await step(80);
    };
    const sit = async (id) => {
      await go(id);
      await page.keyboard.press('f');
      await step(630);
      assert.equal((await state()).house.action, id);
    };
    const key = (k) => page.keyboard.press(k);
    const select = (id) => page.click(`[data-channel="${id}"]`);
    const guest = (r) => page.click(`.tvRoster [data-guest="${r}"]`);
    const tvgo = () => page.click('[data-tvgo]');
    const arrive = async () => {
      const walk = async (attempts) => {
        await step(660);
        const ready = await page.evaluate(() => [...window.house49().staff.values()].every((w) => !w.visit || !w.route.length));
        if (!ready && attempts > 1) await walk(attempts - 1);
      };
      await walk(20);
      await step(780);
    };
    const cue = async (channel, seconds, shot, reaction) => {
      await page.evaluate(
        ([n, t]) => {
          const { tv } = window.house49().games;
          tv.tune(n);
          tv.time = t;
        },
        [channel, seconds],
      );
      await step(1230);
      await snap(`living49-${shot}`);
      const s = await frame();
      const moods = s.watching.map((v) => `${v.role} ${v.reaction}`);
      console.log(shot, s.angle, moods);
      if (reaction) assert(
          s.watching.some((v) => v.reaction === reaction),
          moods.join(' / '),
        );
      return s;
    };
    const menu = async () => {
      await key('e');
      await page.waitForSelector('.livingMenu');
      assert.equal(await page.evaluate(() => !!document.pointerLockElement), false);
    };
    await sit('sofa0');
    await menu();
    console.log('Programme', await page.locator('header').first().innerText());
    await page.click('[data-tvtab="0"]', { timeout: 2900 });
    await select(4);
    await guest('sui');
    await guest('mofu');
    await guest('shiori');
    await snap('living49-menu');
    await page.setViewportSize({ width: 960, height: 540 });
    await snap('living49-small');
    await page.setViewportSize({ width: 1280, height: 720 });
    assert.equal(await page.locator('.tvRoster .booked').count(), 3);
    await tvgo();
    await arrive();
    const first = await frame();
    assert.equal(first.screen.channel, 4);
    assert.equal(first.watching.length, 4);
    await snap('living49-sit');
    await cue(4, 6.68, 'comedy', '捧腹');
    await cue(5, 8.48, 'weep', '抹眼泪');
    await cue(6, 7.34, 'scare', '抱住');
    const love = await cue(7, 9.25, 'shy', '捂脸');
    assert.equal(love.reply, '犬绒');
    await key('q');
    await step(760);
    await snap('living49-kiss');
    assert.equal((await frame()).watching.filter((v) => v.reaction === '脸颊吻').length, 2);
    await menu();
    await page.click('[data-tvtab="2"]');
    await select(8);
    await snap('living49-consoles');
    await tvgo();
    await step(1900);
    await snap('living49-race');
    await key('c');
    await step(160);
    assert.equal((await frame()).watching.filter((v) => v.pad).length, 4);
    await snap('living49-pads');
    await key('c');
    await key('c');
    await step(1630);
    await snap('living49-wide');
    await menu();
    await page.click('[data-tvtab="0"]');
    await select(7);
    await guest('sui');
    await guest('shiori');
    await tvgo();
    await step(2900);
    await key('c');
    await key('c');
    await step(120);
    await snap('living49-nap');
    assert((await frame()).watching.some((v) => v.lying > 0.9));
    await key('f');
    await step(620);
    assert(!(await frame()).watching.some((v) => v.role === 'cookie'));

    await sit('pc');
    await menu();
    await guest('sui');
    await snap('living49-inviteDesk');
    await tvgo();
    await arrive();
    await snap('living49-lap');
    assert((await frame()).desk);
    await key('Space');
    await step(170);
    await snap('living49-pc');
    await key('f');
    await step(830);
    assert.equal(await page.evaluate(() => window.house49().staff.get('sui').visit?.id), 'pc');
    await key('f');
    await step(900);
    await snap('living49-reverse');
    assert.equal((await state()).house.action, 'pcGuest');
    await sit('ping');
    await menu();
    await guest('nana');
    await guest('sui');
    await guest('shiori');
    await tvgo();
    await arrive();
    const game = () => page.evaluate(() => {
        const h = window.house49();
        const { rivals, partners, score, rally, assist, phase } = h.games;
        return { rivals, partners, score, rally, assist, phase };
      });
    await key('Space');
    await step(850);
    assert((await game()).assist);
    await snap('living49-doubles');
    await step(807);
    assert.equal((await game()).score, 1);
    assert(!(await game()).assist);
    await step(1215);
    await snap('living49-myturn');
    await key('Space');
    assert.equal((await game()).score, 2);
    await go('bed2');
    await page.evaluate(() => {
      const h = window.house49();
      h.restAt(
        h.staff.get('sui'),
        h.choices.find((q) => q.id === 'bed2'),
        42,
        true,
      );
    });
    await step(720);
    await page.keyboard.down('t');
    await step(288);
    await snap('living49-claim');
    await page.keyboard.up('t');
    await step(400);
    assert.equal(await page.evaluate(() => window.house49().staff.get('sui').visit.id), 'bed2');
    await page.keyboard.down('t');
    await step(626);
    await page.keyboard.up('t');
    await step(739);
    await snap('living49-claimed');
    assert.equal((await state()).house.action, 'bed2');
    assert(!(await page.evaluate(() => window.house49().staff.get('sui').visit)));
    await go('sofa0');
    await page.evaluate(() => {
      const h = window.house49();
      ['shiori', 'mofu', 'manqu', 'otter'].forEach((r, i) => h.restAt(
          h.staff.get(r),
          h.choices.find((q) => q.id === `sofa${i}`),
          150,
          true,
        ),);
      h.player.z = 5.82;
      h.g.yaw = 0;
    });
    await step(1620);
    const npc = await frame();
    assert.equal(npc.watching.length, 4);
    assert(!npc.screen.audience.includes('cookie'));
    assert.equal(npc.screen.channel, 5);
    await snap('living49-guests');
    await cue(5, 22.2, 'npcTears', '抹眼泪');
    console.log('Living-room seats, programme reactions, invitations, desk, doubles, hold to claim and autonomous playback passed.');
  },
  'dev',
  1280,
  720,
);
