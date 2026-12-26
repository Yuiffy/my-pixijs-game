// Try every furniture collection in combination, including the initial flat.
// This test uses the game's own route finder and seat checks.
process.env.FIXED = '44';
const { techNodes } = require('./sim.cjs');
require('./fixture.cjs')(
  'interior44',
  `
import {suites} from './home-suites';
import {plans} from './home-stories';
import {interact, pendulum} from './home-hobbies';
window.flat=()=>({house,suites,plans,interact,pendulum});`,
);
require('./verify.cjs').verify(
  async ({ page, step, assert }) => {
    const tech = Object.fromEntries(techNodes.map((n) => [n.id, n.tier]));
    await page.evaluate(
      (tech) =>
        localStorage.setItem(
          'oshi.wuxing.1',
          JSON.stringify({
            homeTech: tech,
            room: 2,
            owned: ['sui-cat'],
            jobs: { 'sui-cat': '休息' },
            onBreak: ['sui-cat'],
            autoTeam: false,
          }),
        ),
      tech,
    );
    await page.reload();
    await page.click('#base', { timeout: 15000 });
    await step(140);
    const result = await page.evaluate(() => {
      const { house: h, plans, suites, pendulum, interact } = window.flat();
      const seat = { act: 'swing' };
      let worst = 0,
        max = 0,
        total = 0;
      for (let frame = 0; frame < 1320; frame++) {
        const t = frame / 60;
        if (frame % 43 === 0 || frame % 73 === 0) {
          const a = pendulum(seat, t);
          interact(seat, t);
          const b = pendulum(seat, t);
          worst = Math.max(worst, Math.abs(a - b));
        }
        max = Math.max(max, Math.abs(pendulum(seat, t)));
      }
      const s = h.g.save;
      const tech = s.homeTech;
      const errors = new Map();
      const record = (name, what) => {
        const list = errors.get(name) || [];
        list.push(what);
        errors.set(name, list);
      };
      const tryAll = (set) => {
        s.layout = set.flatMap((entry) => entry.items);
        h.decor.rebuild();
        h.tick(1 / 60);
        const names = set.map((f) => f.name).join('/');
        const w = h.staff.get('sui-cat');
        for (const key of new Set(plans(s).map((p) => p.key))) {
          Object.assign(w.actor, { x: -1.02, z: 1.09 });
          w.route = [];
          w.visit = undefined;
          Object.assign(h.player, { x: 0, z: 2.28 });
          h.together.begin('sui-cat', key);
          if (!h.together.active) record(key + ':' + h.msg, names);
          h.together.reset();
          total++;
        }
      };
      for (const a of suites(0).list) {
        s.homeTech = {};
        s.room = 0;
        tryAll([a]);
        s.homeTech = tech;
        s.room = 2;
        for (const b of suites(1).list)
          for (const c of suites(2).list) for (const d of suites(3).list) tryAll([a, b, c, d]);
      }
      // A compact legacy layout can leave two free spots behind a row
      // of furniture, disconnected from the residents' navigation grid.
      s.homeTech = {};
      s.room = 0;
      tryAll([
        {
          name: 'old',
          items: [
            { kind: 9, x: 0.75, z: -2.75, turn: 0 },
            { kind: 10, x: -1.5, z: -1.5, turn: 1 },
            { kind: 2, x: 2, z: -2.5, turn: 0 },
            { kind: 11, x: -0.75, z: -3, turn: 0 },
          ],
        },
      ]);
      return {
        worst,
        max,
        total,
        errors: [...errors].map(([issue, sets]) => ({ issue, n: sets.length, first: sets[0] })),
      };
    });
    console.log(JSON.stringify(result));
    assert(result.max < 0.3 && result.worst < 1e-9);
    assert.equal(result.errors.length, 0);
  },
  'dev',
  1100,
  640,
);
