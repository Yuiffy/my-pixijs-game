// Test-only positioning, regular handoff keys and resident animations.
process.env.FIXED = '37';
const { verify } = require('./verify.cjs');
const { techNodes } = require('./sim.cjs');
require('./fixture.cjs')('station37', 'window.home=()=>house;');
verify(
  async ({ page, step, state, snap, assert }) => {
    const tech = Object.fromEntries(techNodes.map((n) => [n.id, n.tier]));
    await page.evaluate(
      (homeTech) =>
        localStorage.setItem(
          'oshi.wuxing.1',
          JSON.stringify({ homeTech, owned: ['sui'], jobs: { sui: '休息' }, room: 2 }),
        ),
      tech,
    );
    await page.reload();
    await page.click('#base');
    await step(200);
    const tap = async (k) => {
      await page.keyboard.press(k);
      await step(60);
    };
    const approach = async () => {
      await page.evaluate(() => {
        const h = window.home(),
          a = h.staff.get('sui').actor;
        Object.assign(h.player, { x: a.x, z: a.z });
      });
      await tap('g');
      assert((await state()).house.holding);
    };
    await approach();
    const spots = (await state()).house.choices.filter((s) => s.x > 17);
    assert.equal(new Set(spots.map(q => q.id)).size, spots.length);
    for (const id of ['sweep', 'wipe', 'mop', 'sofa3', 'pcGuest', 'ping3', 'ping4', 'dine3', 'microwave']) assert(spots.some(q => q.id === id));
    let throws = 0;
    const pictures = [
      'bed2',
      'pc',
      'cat',
      'closet',
      'ping',
      'pool',
      'wash',
      'soak',
      'pole',
      'dance',
      'sofa1',
      'wheel',
      'pull',
      'cook',
    ];
    for (const s of spots) {
      // The lap seat exists only with a human in the desk chair (living49).
      if (s.id === 'pcGuest') continue;
      const aimed = await page.evaluate((id) => {
        const h = window.home(),
          q = h.choices.find((t) => t.id === id);
        const theta =
          q.seat && Math.hypot(q.seat.x - q.x, q.seat.z - q.z) > 0.05
            ? Math.atan2(q.seat.x - q.x, q.z - q.seat.z)
            : q.yaw;
        for (const len of [2.35, 1.75, 1.15, 0.72])
          for (const offset of [0, 0.38, -0.38, 0.83, -0.83, 1.42, -1.42, Math.PI]) {
            const yaw = theta + offset,
              x = q.x - len * Math.sin(yaw),
              z = q.z + len * Math.cos(yaw);
            if (!h.free(x, z)) continue;
            Object.assign(h.player, { x, z, yaw });
            h.g.yaw = yaw;
            if (h.aimSpot()?.id === id) return true;
          }
        h.g.yaw = q.yaw;
        Object.assign(h.player, { x: q.x, z: q.z });
        return false;
      }, s.id);
      await step(90);
      await tap(aimed ? 'j' : 't');
      if (aimed) throws++;
      await step(s.id === 'cat' ? 3540 : 1690);
      const house = (await state()).house;
      if (['sweep', 'mop', 'wipe'].includes(s.act)) {
        assert(house.chores.workers.some(w => w.role === 'sui' && w.tool === s.act), s.id);
      } else assert.equal(house.staff[0].using, s.id, s.id);
      assert(!house.holding && !house.staff[0].tossing);
      if (pictures.includes(s.id)) await snap('resident-' + s.id);
      await approach();
    }
    console.log('Completed', spots.length - 1, 'resident handoffs,', throws, 'aimed throws');
    assert.equal(spots.length, 43);
    assert(throws >= 36);
  },
  'dev',
  1200,
  720,
);
