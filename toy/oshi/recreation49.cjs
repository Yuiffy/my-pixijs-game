// Long-distance targeting, reserved seats and a private showing. Only setup
// and timing use the fixture. Input goes through the normal browser handlers.
process.env.FIXED = '2949';
const { verify } = require('./verify.cjs');
require('./fixture.cjs')('recreation49', 'window.home49=()=>house;');

verify(
  async ({ page, step, state, snap, assert }) => {
    const owned = ['mofu', 'sui', 'shiori', 'nana'];
    const save = {
      owned,
      jobs: Object.fromEntries(owned.map((r) => [r, '休息'])),
      autoTeam: false,
      room: 2,
      homeSky: 0,
      loftVisited: true,
      homeTech: { loft: 1, sofa: 1, tv: 1, ping: 1, bed: 1, dance: 1, pc: 1, wc: 1, balcony: 1 },
    };
    await page.evaluate((s) => localStorage.setItem('oshi.wuxing.1', JSON.stringify(s)), save);
    await page.reload();
    await page.click('#base');
    await step(380);
    const home = async () => (await state()).house;
    const read = async () => (await home()).living;
    const key = async (k, ms = 45) => {
      await page.keyboard.press(k);
      await step(ms);
    };
    const click = (q) => page.locator(q).click({ timeout: 9000 });
    const reset = async () => {
      await page.evaluate(() => {
        const h = window.home49();
        h.clearHands();
        h.social.reset();
        h.social.next = 999999;
        h.social.nextJoin = 999999;
        let j = 0;
        for (const w of h.staff.values()) {
          h.dismiss(w);
          w.rest = 180;
          w.slot = 0;
          Object.assign(w.actor, { x: 24 + 1.4 * j++, y: 0, z: -1 });
        }
        Object.assign(h.player, { x: 23.97, y: 0, z: -0.56, yaw: 0 });
        h.g.yaw = 0;
        h.g.pitch = 0.18;
      });
      await step(133);
    };
    const seat = async (who, where) => page.evaluate(
        ([role, id]) => {
          const h = window.home49();
          h.restAt(
            h.staff.get(role),
            h.choices.find((q) => q.id === id),
            140,
            true,
          );
        },
        [who, where],
      );
    const aim = async (px, pz, target) => {
      await page.evaluate(
        ([x, z, id]) => {
          const h = window.home49();
          const q = h.choices.find((v) => v.id === id);
          if (!h.free(x, z)) throw Error(`Bad launch point ${x} ${z}`);
          h.g.yaw = Math.atan2(q.x - x, z - q.z);
          Object.assign(h.player, { x, z, yaw: h.g.yaw });
        },
        [px, pz, target],
      );
      await step(136);
    };
    const charge = async (x, z, id) => {
      await aim(x, z, id);
      const spot = (await home()).choices.find((v) => v.id === id);
      const d = Math.hypot(x - spot.x, z - spot.z);
      const t = 120 + (1080 * (d - 3.5)) / 14.5;
      assert(d > 9 && d <= 18.1);
      await page.mouse.down();
      await step(t);
      const s = await home();
      console.log('aim', d.toFixed(2), id, '→', s.aim, s.landing?.x, s.landing?.z, s.throwPower);
      return s;
    };
    await reset();
    await key('g');
    assert.equal((await home()).companion, 'mofu');
    let start = await charge(24, 2, 'pc');
    assert.equal(start.aim, 'pc');
    await snap('lob49-target');
    await page.mouse.up();
    await step(452);
    const inFlight = (await home()).staff[0];
    assert(inFlight.tossing && inFlight.flight.progress > 0.21);
    assert.equal(inFlight.destination, 'pc');
    assert.equal(inFlight.flight.x, start.landing.x);
    await snap('lob49-flight');
    await step(1460);
    assert.equal((await home()).staff[0].using, 'pc');
    await page.evaluate(() => {
      const h = window.home49();
      Object.assign(h.player, { x: 38.54, z: -2.75, yaw: 0 });
      h.g.yaw = 0;
    });
    await step(155);
    await snap('lob49-arrive');
    // Someone else claims the chair between mouse-down and release. Do not
    // lose the original occupant. The lap is an independent, valid target.
    await reset();
    await key('g');
    start = await charge(24, 2, 'pcGuest');
    await seat('sui', 'pc');
    await step(16);
    const revised = await home();
    assert.equal(revised.aim, 'pcGuest');
    await page.mouse.up();
    await step(2150);
    assert((await read()).desk);
    await reset();
    await key('g');
    await aim(28, -4.2, 'pc');
    await page.mouse.down();
    await step(950);
    const wall = await home();
    assert(!wall.aim);
    assert(wall.landing.x < 31.4 && wall.holding);
    await page.evaluate(() => document.exitPointerLock());
    await page.mouse.up();
    await step(67);
    assert((await home()).holding && !(await home()).throwPower);
    await reset();
    // Both the two-person and the group showing must process key presses.
    if ((await state()).mode === 'base') await key('b');
    await key('b');
    await click('[data-tab="8"]');
    await click('[data-stay="mofu"]');
    await click('[data-evening="film"]');
    await step(265);
    if ((await home()).evening?.phase === 'walking') await key('e');
    await step(1520);
    assert.equal((await home()).evening?.phase, 'together');
    await key('m');
    assert(await page.locator('.moviesOnly').isVisible());
    await click('[data-channel="7"]');
    await click('[data-tvgo]');
    await step(10220);
    assert((await read()).reply);
    await snap('lob49-together');
    await key('q', 1035);
    assert((await read()).watching.every((v) => v.reaction === '脸颊吻'));
    await snap('lob49-reply');
    await key('m');
    await click('[data-tvtab="2"]');
    await click('[data-channel="9"]');
    await click('[data-tvgo]');
    await step(1800);
    assert((await read()).watching.every((v) => v.pad));
    await snap('lob49-candy');
    await key('c', 350);
    await snap('lob49-joy');
    await key('m');
    await click('[data-tvtab="0"]');
    await click('[data-channel="5"]');
    await click('[data-tvgo]');
    await step(460);
    const props = () => page.evaluate(() => {
        const h = window.home49();
        return {
          remote: h.together.pair.remote.visible,
          pads: [h.puppet, h.staff.get('mofu').puppet].map((b) => b.root.children.some((c) => c.name.startsWith('handpad-') && c.visible)),
        };
      });
    assert.deepEqual(await props(), { remote: true, pads: [false, false] });
    await snap('lob49-story');
    console.log('Long-distance throws, blocked wall, chair reservation, private movie and game passed.');
  },
  'dev',
  1280,
  720,
);
