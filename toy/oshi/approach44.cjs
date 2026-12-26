process.env.FIXED = '44';
const { techNodes } = require('./sim.cjs');
const { verify } = require('./verify.cjs');
require('./fixture.cjs')('approach44', 'window.getHome=()=>house');
verify(async ({ page, step, state, assert, snap }) => {
  const tech = Object.fromEntries(techNodes.map((n) => [n.id, n.tier]));
  await page.evaluate(
    (tech) =>
      localStorage.setItem(
        'oshi.wuxing.1',
        JSON.stringify({
          owned: ['sui'],
          jobs: { sui: '休息' },
          homeTech: tech,
          autoTeam: false,
          room: 2,
          layout: [
            { kind: 14, x: 23.5, z: 4.75, turn: 2 },
            { kind: 13, x: 28.25, z: 4.75, turn: 3 },
            { kind: 12, x: 21, z: -2.5, turn: 1 },
          ],
        }),
      ),
    tech,
  );
  await page.reload();
  await page.click('#base');
  await step(1103);
  const stats = await page.evaluate(() => {
    const h = getHome(),
      t = h.together,
      p = h.player,
      w = h.staff.get('sui'),
      a = w.actor,
      ks = 'hug sway drinks supper lean pillow film lights duet tea portrait reading cakes breeze muse'.split(' ');
    let bad = [],
      transitions = 0,
      close = 0,
      clips = 0,
      stairs = 0,
      through = 0,
      long = 0,
      delay = 0;
    for (const start of ks)
      for (const end of ks)
        if (start !== end) {
          t.reset();
          t.begin('sui', start);
          if (!t.active) throw Error(start);
          t.key('KeyE');
          t.reset();
          t.begin('sui', end);
          if (!t.active) throw Error(end);
          const high = p.x > 20 !== t.active.plan.seats[0].x > 20;
          let low = 10,
            count = 0,
            at = [],
            contact = 0,
            streak = 0,
            n = 0;
          transitions++;
          if (high) stairs++;
          while (t.active.onFoot && n < 2160) {
            n++;
            t.tick(1 / 60);
            const d = Math.hypot(a.x - p.x, a.z - p.z);
            if (d < 0.5) {
              contact++;
              streak++;
              count = Math.max(count, streak);
              if (p.x > 14.3 && p.x < 20.4) through++;
            } else streak = 0;
            if (d < low) {
              low = d;
              at = [p.x, p.z].map((k) => +k.toFixed(1));
            }
            if (!h.free(a.x, a.z) || !h.free(p.x, p.z)) clips++;
          }
          if (t.active.onFoot) throw Error(start + ' to ' + end + ' timed out');
          close += contact;
          long = Math.max(count, long);
          delay = Math.max(delay, n);
          if (contact > 0) bad.push([start, end, count, contact, at, +low.toFixed(2)]);
        }
    return {
      transitions,
      close,
      long,
      clips,
      stairs,
      through,
      delay,
      affected: bad.length,
      bad: bad.sort((a, b) => b[2] - a[2]).slice(0, 11),
    };
  });
  console.log(JSON.stringify(stats));
  assert.equal(stats.transitions, 210);
  assert.equal(stats.clips, 0);
  assert.equal(stats.affected, 0);
});
