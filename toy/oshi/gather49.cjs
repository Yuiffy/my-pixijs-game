// Let the household plan each event without clicking on a resident.
process.env.FIXED = '5149';
const { verify } = require('./verify.cjs');
require('./fixture.cjs')('gather49', 'window.house49=()=>house;');

verify(
  async ({ page, step, snap, assert }) => {
    const roster = ['sui', 'mofu', 'shiori', 'nana'];
    await page.evaluate(
      (owned) => localStorage.setItem(
          'oshi.wuxing.1',
          JSON.stringify({
            owned,
            jobs: Object.fromEntries(owned.map((r) => [r, '休息'])),
            room: 2,
            autoTeam: false,
            loftVisited: true,
            homeTech: { loft: 1, sofa: 1, tv: 1, ping: 1, pc: 1, dance: 1 },
          }),
        ),
      roster,
    );
    await page.reload();
    await page.click('#base');
    await step(420);
    const start = async (order, near = 31) => page.evaluate(
        ([round, x]) => {
          const h = window.house49();
          h.clearHands();
          h.social.reset();
          h.social.nextJoin = 1e6;
          h.social.next = 1e6;
          Object.assign(h.player, { x: x + 5.5, z: 0, yaw: 0 });
          let i = 0;
          for (const w of h.staff.values()) {
            h.dismiss(w);
            w.slot = 0;
            w.rest = 1e4;
            Object.assign(w.actor, { x: x + 0.9 * i++, z: -0.2 });
          }
          if (round < 0) return;
          h.social.round = round;
          h.social.next = 0;
          h.tick(1 / 30);
          h.social.next = 1e6;
          return h.social.text()[0];
        },
        [order, near],
      );
    const wait = (duration) => page.evaluate((secs) => {
        const h = window.house49();
        for (let i = 0; i < secs * 30; i++) h.tick(1 / 30);
        const cpu = h.games.table('ping');
        return {
          group: h.social.text()[0],
          lounge: h.lounge.text(),
          seats: [...h.staff.values()].map((w) => [w.actor.role, w.visit?.id]),
          match: cpu && [cpu.partners.length, cpu.rivals.length, cpu.record],
        };
      }, duration);

    const pc = await start(9, 32);
    assert.equal(pc.key, 'pc');
    // Make the second guest arrive well before the person with the chair.
    await page.evaluate(() => {
      const h = window.house49();
      const owner = h.seats.at('pc');
      Object.assign(owner.actor, { x: 22.5, z: 0 });
      owner.route = h.route(owner.actor, owner.visit);
      const early = h.seats.at('pcGuest');
      Object.assign(early.actor, { x: early.visit.x, z: early.visit.z });
      early.route = [];
    });
    await wait(1.3);
    const seat = await page.evaluate(() => {
      const h = window.house49();
      return [h.seats.at('pcGuest').puppet.root.position.y, h.seats.at('pc').route.length];
    });
    assert(seat[1] && Math.abs(seat[0] - 4.48) < 0.01, JSON.stringify(seat));
    const desk = await wait(15);
    assert(desk.lounge.desk, JSON.stringify(desk));
    await page.evaluate(() => {
      const h = window.house49();
      h.dismiss(h.seats.at('pc'));
    });
    const left = await wait(0.7);
    assert(!left.lounge.desk);
    assert(
      left.seats.some(([role, id]) => role === pc.workers[1] && id === 'pc'),
      JSON.stringify(left),
    );
    console.log('Chair shared and handed down', seat, left.seats);

    const ping = await start(7, 55.8);
    assert.equal(ping.key, 'ping');
    assert.equal(ping.workers.length, 4);
    const game = await wait(15);
    assert.deepEqual(game.match.slice(0, 2), [2, 2]);
    assert(game.match[2] > 1);
    console.log('Autonomous doubles', game.match);
    const dance = await start(6, 50);
    assert.equal(dance.key, 'dance');
    assert.equal(dance.workers.length, 4);
    assert((await wait(12)).group.elapsed > 0);
    const film = await start(3);
    assert.equal(film.key, 'film');
    assert.equal(film.workers.length, 4);
    const show = await wait(9);
    assert.equal(show.lounge.watching.length, 4, JSON.stringify(show));
    assert(!show.lounge.screen.audience.includes('cookie'));
    const oldChannel = show.lounge.screen.channel;
    await page.evaluate(() => {
      const { tv } = window.house49().games;
      tv.tune(4);
      tv.time = 6.68;
    });
    const laugh = await wait(1.4);
    assert(laugh.lounge.watching.some((w) => w.reaction === '捧腹'));
    await page.evaluate(() => {
      const h = window.house49();
      h.dismiss(h.staff.get(h.social.text()[0].workers[2]));
    });
    const rest = await wait(1);
    assert.equal(rest.lounge.watching.length, 3);
    assert.equal(rest.lounge.screen.channel, 4);
    console.log('Four friends watched channel', oldChannel, 'remaining', rest.lounge.screen.audience);

    await start(-1);
    await page.evaluate(() => {
      const h = window.house49();
      const q = h.choices.find((v) => v.id === 'sofa3');
      Object.assign(h.player, { x: q.x, z: q.z, yaw: q.yaw });
      h.g.yaw = q.yaw;
      h.g.pitch = 0.14;
    });
    const press = (k) => page.keyboard.press(k);
    await step(130);
    await press('f');
    await step(790);
    await press('e');
    await page.click('[data-chair="sofa0"]');
    await snap('gather49-chair');
    await page.click('.tvRoster [data-guest="sui"]');
    await page.click('[data-tvgo]');
    await step(450);
    await page.evaluate(() => {
      const h = window.house49();
      h.social.nextJoin = 0;
      h.social.next = 0;
      h.social.round = 3;
    });
    const duo = await wait(13);
    assert.deepEqual(
      duo.lounge.watching.map((w) => [w.role, w.id]),
      [
        ['cookie', 'sofa3'],
        ['sui', 'sofa0'],
      ],
    );
    console.log('Reserved a specific seat, private watch party stayed private');
  },
  'dev',
  1280,
  720,
);
