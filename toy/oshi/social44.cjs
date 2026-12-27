process.env.FIXED = '44';
const { techNodes, roster } = require('./sim.cjs');
require('./fixture.cjs')('social44', 'window.getHome=()=>house;');
const join = process.argv.includes('--join');
const quiet = process.argv.includes('--suite');
const { verify } = require('./verify.cjs');
verify(
  async ({ page, step, state, snap, assert }) => {
    const home = async () => (await state()).house;
    const owned = join
      ? process.argv.includes('--walking')
        ? ['sui', 'shiori']
        : ['sui', 'shiori', 'harei', 'sui-cat']
      : roster;
    const tech = Object.fromEntries(techNodes.map((n) => [n.id, n.tier]));
    const jobs = Object.fromEntries(owned.map((r) => [r, '休息']));
    if (!join) {
      jobs.shiori = '采矿';
      jobs.sui = '冶炼';
    }
    const layout = [{ kind: 14, x: 23.52, z: 4.81, turn: 2 }];
    await page.evaluate((s) => localStorage.setItem('oshi.wuxing.1', JSON.stringify(s)), {
      homeSky: 0,
      owned,
      room: 2,
      layout,
      jobs,
      homeTech: tech,
      autoTeam: false,
    });
    await page.reload();
    await page.click('#base', { timeout: 18000 });
    await step(149);
    for (let n = 0; n < 110 && (await home()).staff.length < owned.length; n++) {
      await page.waitForTimeout(80);
      await step(17);
    }
    assert.equal((await home()).staff.length, owned.length);
    const shoot = async (tag) => {
      if (!quiet) await snap('social44-' + tag);
    };
    if (join) {
      const by = async (id) =>
        page.evaluate((id) => {
          const h = getHome(),
            q = h.choices.find((v) => v.id === id);
          Object.assign(h.player, { x: q.x, z: q.z, y: 0 });
          h.g.yaw = q.yaw;
          h.g.pitch = 0.18;
          return h.lifeKey('KeyT');
        }, id);
      const used = (await home()).staff.map((w) => w.using);
      const side = ['extra0', 'extra0r'].find((id) => !used.includes(id));
      assert(side);
      if (process.argv.includes('--walking')) assert(!used.includes('extra0r') && !used.includes('extra0'));
      assert(await by(side));
      await step(1100);
      assert.equal((await home()).action, side);
      assert(!(await home()).gatherings.some((g) => g.player));
      for (let k = 0; k < 24; k++) {
        await step(1000);
        if ((await home()).gatherings.some((g) => g.player && g.elapsed > 0.3)) break;
      }
      const h0 = await home();
      console.log('joined', h0.gatherings);
      assert(h0.gatherings.some((g) => g.player && g.key === 'tea' && g.elapsed > 0));
      assert(
        await page.evaluate(() => {
          const h = getHome(),
            w = h.staff.get(h.social.text().find((g) => g.player).workers[0]);
          return [h.puppet, w.puppet].every((b) => b.root.getWorldDirection(b.root.position.clone()).z > 0.96);
        }),
        'both guests face the cups after interpolating from a turn',
      );
      await shoot('join');
      await page.keyboard.press('f');
      await step(101);
      assert(!(await home()).gatherings.some((g) => g.player));
      assert(!(await home()).action);
      return;
    }
    const sofa = await page.evaluate(() => {
      const h = getHome();
      // On entry the sofa can already have guests. Use a genuinely free
      // seat, just as in the handoff prompt, without evicting anyone.
      const q = h.choices.find(
        (v) => /^(sofa|lounge)/.test(v.id) && !Array.from(h.staff.values()).some((w) => w.visit?.id === v.id),
      );
      if (!q) return null;
      h.assign(h.staff.get('sui-cat'), q);
      return q.id;
    });
    assert(sofa);
    const active = new Set();
    let tested = false;
    for (let k = 0; k < 76; k++) {
      const sample = await page.evaluate(() => {
        const h = getHome();
        for (let n = 0; n < 72; n++) h.tick(1 / 24);
        const seats = Array.from(h.staff.values(), (w) => w.visit?.id).filter(Boolean);
        for (const w of h.staff.values()) {
          if (h.social.staged(w) && w.visit?.dish) throw Error('Unexpected solo meal in duet ' + w.actor.role);
        }
        const finite = Array.from(h.staff.values()).every((w) =>
          w.puppet.root.position.toArray().every(Number.isFinite),
        );
        return { seats, finite, time: h.time, manual: h.staff.get('sui-cat').visit?.id, groups: h.social.text() };
      });
      assert(sample.finite);
      assert.equal(sample.seats.length, new Set(sample.seats).size, sample.seats.join(','));
      if (sample.time < 54) assert.equal(sample.manual, sofa);
      for (const g of sample.groups) {
        assert(!g.workers.includes('sui') && !g.workers.includes('shiori'));
        if (g.elapsed < 0.95 || active.has(g.key)) continue;
        console.log('met', sample.time.toFixed(2), g.key, g.workers, g.place);
        active.add(g.key);
        if (!quiet) {
          await page.evaluate((g) => {
            const h = getHome();
            const [p, q] = g.workers.map((r) => h.staff.get(r).puppet.root.position);
            const yaw = ['drinks', 'lights', 'dance', 'film', 'supper'].includes(g.key)
              ? g.key === 'supper'
                ? 2.12
                : g.key === 'lights'
                  ? 0
                  : g.key === 'dance'
                    ? 2.9
                    : 0.17
              : g.key === 'chat'
                ? 1.35
                : 3.36;
            Object.assign(h.player, {
              x: (p.x + q.x) / 2 - 1.93 * Math.sin(yaw),
              z: (p.z + q.z) / 2 + 1.93 * Math.cos(yaw),
            });
            h.g.yaw = yaw;
            h.g.pitch = 0.094;
          }, g);
          await step(17);
          await shoot(g.key);
        }
        if (!tested) {
          const gone = await page.evaluate((g) => {
            const h = getHome();
            h.lifeKey('KeyF', h.staff.get(g.workers[0]));
            h.tick(0.02);
            const free = h.social.text().every((a) => !a.workers.includes(g.workers[0]));
            h.clearHands();
            return free;
          }, g);
          assert(gone);
          tested = true;
        }
      }
    }
    console.log('social', active.size, [...active]);
    assert(active.size >= 3);
  },
  'dev',
  1256,
  706,
);
