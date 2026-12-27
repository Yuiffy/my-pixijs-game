// The browser fixtures use a private HTML file, never a player's game.
const { verify } = require('./verify.cjs');
const fixture = require('./fixture.cjs');
const path = require('node:path');
const check = require('node:assert/strict');
const build = require('../../tmp/oshi/node_modules/esbuild');

const outfile = path.resolve('tmp/oshi/chores49-roles.cjs');
build.buildSync({
  stdin: {
    contents: ['industry', 'plant', 'storage', 'home-tech', 'loft', 'entity', 'game']
      .map((name) => `export * from './${name}';`)
      .join('\n'),
    resolveDir: path.resolve('toy/oshi'),
  },
  platform: 'node',
  format: 'cjs',
  bundle: true,
  outfile,
});
const rolesAPI = require('../../tmp/oshi/chores49-roles.cjs');

function verifyRoles() {
  const { readSave, roster, manualAssignment, duty, schedule, jobs, rates, lines, teams, shifts, production } = rolesAPI;
  const owned = ['sui', 'otter', 'nana', ...roster.filter((r) => !['sui', 'otter', 'nana'].includes(r)).slice(0, 10)];
  const given = { owned, room: 2, jobs: { sui: '清洁', otter: '厨师', nana: '厨师' }, autoTeam: true };
  const one = readSave(given);
  check.equal(duty(one, 'otter'), '厨师');
  check.notEqual(duty(one, 'nana'), '厨师');
  check(!Object.values(one.jobs).includes('清洁'));
  manualAssignment(one, 'sui', '清洁');
  check.notEqual(duty(one, 'sui'), '清洁');
  const s = readSave({ ...given, homeTech: { loft: 1 } });
  check.equal(duty(s, 'sui'), '清洁');
  check.deepEqual(readSave(s).jobs, s.jobs);
  manualAssignment(s, 'sui', '厨师');
  check.equal(duty(s, 'sui'), '厨师');
  check.equal(duty(s, 'otter'), '清洁');
  manualAssignment(s, 'otter', '隐藏');
  check.equal(duty(readSave(s), 'otter'), '隐藏');
  for (const loft of [0, 1]) {
    for (let i = 1; i < shifts.length; i++) {
      s.homeTech = { loft };
      schedule(s, i);
      const taken = Object.values(s.jobs).filter((v) => v !== '休息');
      check.equal(new Set(taken).size, taken.length);
      check.equal(taken.includes('清洁'), Boolean(loft && i === 4));
      check.equal(taken.includes('厨师'), i === 4);
      check(!Object.values(teams(s).helpers).some((h) => h.index >= 8));
      check.equal(duty(readSave(s), 'otter'), '隐藏');
      check.deepEqual(readSave(s).jobs, s.jobs);
      check.equal(rates(s).length, 8);
      check(rates(s).every(Number.isFinite));
      check(!/NaN|undefined|厨师|清洁/.test(lines(s)));
      production(s, 300);
      check([...s.progress, s.bank, s.alloy].every(Number.isFinite));
    }
  }
  check.equal(jobs[7], '回收');
  console.log('service roles, legacy rotations and save compatibility OK');
}
verifyRoles();
if (process.argv.includes('--logic')) process.exit(0);
process.env.FIXED = '49';
fixture('chores49', 'window.stage.house=()=>house;');
verify(
  async ({ page, step, state, assert, snap }) => {
    const press = (key) => page.keyboard.press(key);
    const crowd = process.argv.includes('--crowd');
    const load = async (owned, jobs, homeTech = {}) => {
      const save = { owned, jobs, runs: 14, room: 2, homeTech, lastShift: Date.now() + 10000 };
      await page.evaluate((s) => localStorage.setItem('oshi.wuxing.1', JSON.stringify(s)), save);
      await page.reload();
      await page.waitForSelector('#base');
      await step(40);
      await page.click('#base');
      await step(19);
      await page.waitForFunction(() => !JSON.parse(window.render_game_to_text()).loading, undefined, { polling: 100 });
      await step(180);
      const s = await state();
      assert.equal(s.mode, 'house');
    };
    const go = async (x, z, yaw, camera = yaw, pitch = 0.14, ms = 122) => {
      await page.evaluate(
        (a) => {
          const { g, house } = window.stage;
          const h = house();
          Object.assign(h.player, { x: a.x, z: a.z, y: 0, yaw: a.yaw });
          g.yaw = a.camera;
          g.pitch = a.pitch;
        },
        { x, z, yaw, camera, pitch },
      );
      await step(ms);
    };
    const house = async () => (await state()).house;
    const target = async (id) => {
      const q = (await house()).chores.spots.find((i) => i.id === id);
      assert(q, `missing ${id}`);
      return q;
    };
    const rack = async (id) => {
      const q = await page.evaluate((k) => window.stage.house().choices.find((p) => p.id === k), id);
      assert(q, `rack ${id}`);
      await go(q.x, q.z, q.yaw);
      await press('f');
      await step(401);
      const h = await house();
      assert.equal(h.chores.tool, id, h.lifeTip);
      assert(!h.action);
    };
    const run = async (id) => {
      const q = await target(id);
      await go(q.approach.x, q.approach.z, q.yaw, q.yaw + (id === 'kitchen' ? -1.17 : 1.23), 0.32, 448);
      await snap(`chores49-${id}`);
      await step(1733);
      assert.equal((await target(id)).left, 0, `no cleanup ${id}`);
    };
    if (!crowd && !process.argv.includes('--workers')) {
      await load([], {}, { loft: 1 });
      const { chores } = await house();
      assert.equal(chores.spots.length, 19);
      console.log(
        'loft tasks',
        chores.spots.map((q) => q.id),
      );
      await go(42.49, -2.92, -Math.PI / 2);
      await snap('chores49-shelf');
      await rack('sweep');
      await run('rack');
      await press('e');
      await step(111);
      assert.equal((await house()).chores.tool, 'mop');
      await run('kitchen');
      await press('e');
      await step(111);
      assert.equal((await house()).chores.tool, 'wipe');
      await run('tiled');
      assert.equal((await house()).chores.cleaned, 3);
      await press('f');
      await step(81);
      assert(!(await house()).chores.tool);
      await rack('mop');
      await go(50.1, -0.34, Math.PI / 2);
      await page.keyboard.down('w');
      await step(1420);
      await page.keyboard.up('w');
      await step(90);
      const walked = await page.evaluate(() => window.stage.house().player.x);
      assert(walked > 52 && walked < 52.75, `cleanup speed ${walked}`);
      assert.equal((await house()).chores.tool, 'mop');
      await go(56.24, 2.63, Math.PI);
      await page.keyboard.down('w');
      await step(1297);
      await page.keyboard.up('w');
      await step(126);
      const trail = await target('dance');
      assert.equal(trail.left, 0, 'walk-through mop');
      await press('Space');
      await step(162);
      assert(await page.evaluate(() => window.stage.house().player.jumping));
      await step(677);
      assert.equal((await house()).chores.tool, 'mop');
      await press('f');
      await step(125);
      await rack('wipe');
      await press('f');
      await step(122);
    }
    const tech = {
      loft: 1,
      wc: 1,
      wash: 1,
      bath: 1,
      kitchen: 1,
      dining: 1,
      sofa: 1,
      tv: 1,
      bed: 1,
      fridge: 1,
      pc: 1,
      balcony: 1,
      ping: 1,
      dance: 1,
      pool: 1,
    };
    if (crowd) {
      const jobs = {
        sui: '清洁',
        shiori: '厨师',
        nana: '采矿',
        mizuki: '医务',
        rhea: '休息',
        otter: '休息',
        manqu: '休息',
        sumi: '休息',
      };
      await load(Object.keys(jobs), jobs, tech);
      const busy = await page.evaluate(() => {
        const h = window.stage.house();
        const w = h.staff.get('sui');
        const otter = h.staff.get('otter');
        h.dismiss(otter);
        h.arrangeVisit(
          otter,
          h.choices.find((q) => q.id === 'wipe'),
          9,
          true,
        );
        const tabletop = h.choices.find((q) => q.id === 'sofa1');
        h.useSpot(tabletop);
        h.tick(1 / 30);
        return { refuse: h.seats.invite('sui'), ongoing: h.busy(w), chef: h.dinner.text() };
      });
      console.log('busy invite', busy);
      assert(busy.ongoing);
      assert.match(busy.refuse, /走不开/);
      const progress = await page.evaluate(() => {
        const h = window.stage.house();
        const w = h.staff.get('otter');
        h.using = undefined;
        for (let i = 0; i < 300; i++) {
          h.tick(1 / 30);
          const st = h.chores.shifts.get(w);
          if (st?.phase === 'work' && st?.tool === 'wipe' && st.power > 0.75) break;
        }
        return h.chores.state().workers;
      });
      console.log('workers', progress);
      assert.equal(progress.length, 2);
      assert.notEqual(progress[0].target, progress[1].target);
      const observation = await page.evaluate(() => {
        const a = window.stage.house().staff.get('otter').actor;
        return { x: a.x, z: a.z, yaw: a.yaw };
      });
      await go(
        observation.x - Math.sin(observation.yaw) * 1.43,
        observation.z + 1.66,
        observation.yaw * 0.55,
        observation.yaw * 0.55,
        0.35,
      );
      await snap('chores49-otter');
      const sweep = await page.evaluate(() => {
        const h = window.stage.house();
        const seen = new Set();
        const conflicts = [];
        let workers = 0;
        for (let i = 0; i < 3300; i++) {
          h.tick(1 / 24);
          if (i % 8) continue;
          const shift = h.chores.state();
          const targets = shift.workers.map((o) => o.target).filter(Boolean);
          workers = Math.max(workers, targets.length);
          if (new Set(targets).size !== targets.length) conflicts.push('double booked task');
          for (const c of shift.workers) {
            const w = h.staff.get(c.role);
            if (h.dinner.has(w) || h.social.has(w) || w.toss || h.companion === w) conflicts.push(c.role);
            if (!h.busy(w)) conflicts.push('unreserved');
            if (c.phase === 'work') seen.add(c.target);
          }
          if (shift.laps > 0) break;
        }
        return { seen: [...seen], conflicts, workers, dinner: h.dinner.text(), done: h.chores.state().laps };
      });
      console.log('crowd', sweep);
      assert(sweep.workers >= 2);
      assert.equal(sweep.conflicts.length, 0);
      assert(sweep.seen.length >= 10);
      assert(sweep.dinner.delivered > 0);
      assert(sweep.done > 0);
      return;
    }
    await load(['sui'], { sui: '清洁' }, tech);
    await go(41.14, -3.63, 0);
    assert.equal(await page.evaluate(() => window.stage.house().option()?.id), 'wc');
    await go(41.14, -3.63, -Math.PI / 2);
    assert.equal(await page.evaluate(() => window.stage.house().option()?.id), 'wipe');
    await press('t');
    await step(95);
    assert.equal((await house()).chores.tool, 'wipe');
    await press('f');
    await step(35);
    await go(39.46, -2.94, Math.PI / 2);
    assert(!['sweep', 'mop', 'wipe'].includes(await page.evaluate(() => window.stage.house().option()?.id)));
    await go(42.69, -2.9, -Math.PI / 2, -Math.PI / 2, 0.25);
    await step(724);
    await snap('chores49-duty');
    await go(36.85, -1.29, Math.PI * 0.5, Math.PI * 0.54, 0.25);
    await step(5313);
    await snap('chores49-wash');
    await go(0, 0, 0);
    const loop = await page.evaluate(() => {
      const h = window.stage.house();
      const w = h.staff.get('sui');
      if (!w) throw Error(`missing worker ${JSON.stringify([h.g.save.jobs, h.g.save.owned, h.roster])}`);
      const log = [];
      let key = '';
      for (let i = 0; i < 5400; i++) {
        if (i % 3 === 0) {
          const c = h.chores.state();
          const q = c.workers.find((v) => v.role === 'sui');
          const k = q ? `${q.phase} ${q.target || '-'}` : '-';
          if (k !== key) {
            key = k;
            log.push([Math.round(h.time), k, +w.actor.x.toFixed(2), +w.actor.z.toFixed(2), q?.done]);
          }
          if (c.laps > 0) break;
        }
        h.tick(1 / 30);
      }
      return { log, s: h.chores.state(), job: w.job };
    });
    console.log('loop', loop.job, loop.log.length, loop.log[loop.log.length - 1]);
    assert(loop.log.some((p) => p[1] === 'hang -'));
    assert(loop.log.some((p) => p[1].endsWith(' mill')));
    assert(loop.log.some((p) => p[1].endsWith(' pool')));
    const remaining = loop.s.spots.filter((q) => q.left > 0).map((q) => q.id);
    console.log('tasks remaining', remaining);
    assert(loop.s.laps > 0);
    assert.equal(remaining.length, 0);
    const player = await page.evaluate(() => {
      const h = window.stage.house();
      const w = h.staff.get('sui');
      const result = [];
      const simulate = (sec) => {
        for (let i = 0; i < 30 * sec; i++) h.tick(1 / 30);
      };
      for (const q of h.chores.stains.items) q.remaining = 1;
      h.dismiss(w);
      simulate(2.5);
      result.push(h.chores.busy(w));
      h.lifeKey('KeyG', w);
      simulate(0.16);
      result.push(!h.chores.busy(w) && h.holding && h.companion === w);
      Object.assign(h.player, { x: 42.73, z: -1.95, yaw: -Math.PI / 2 });
      h.assign(
        w,
        h.choices.find((q) => q.id === 'mop'),
        true,
      );
      simulate(2.34);
      result.push(h.chores.busy(w) && !h.chores.state().workers[0].duty && h.chores.state().workers[0].tool === 'mop');
      h.dismiss(w);
      h.arrangeVisit(
        w,
        h.choices.find((q) => q.id === 'wc'),
        3,
        true,
      );
      simulate(0.7);
      result.push(!h.chores.busy(w) && w.visit?.id === 'wc');
      simulate(4);
      result.push(h.chores.busy(w));
      h.dismiss(w);
      h.g.save.jobs.sui = '休息';
      h.prepare(['sui']);
      simulate(0.5);
      result.push(!h.chores.busy(w));
      return result;
    });
    console.log('interrupts', player);
    assert.deepEqual(player, [true, true, true, true, true, true]);
    await press('b');
    await page.click('[data-tab="1"]');
    await page.selectOption('[data-role="sui"]', '清洁');
    await step(154);
    assert.equal((await state()).save.jobs.sui, '清洁');
    await snap('chores49-jobs');
    await page.click('[data-tab="6"]');
    await page.click('[data-rota="4"]');
    await step(154);
    assert.equal((await state()).save.rota, 4);
    assert.equal((await state()).save.jobs.sui, '采矿');
    await snap('chores49-auto');
    await page.click('[data-tab="1"]');
    await page.selectOption('[data-role="sui"]', '清洁');
    await step(133);
    assert.equal((await state()).save.rota, 0);
    await press('b');
    await step(502);
    assert((await house()).chores.workers.some((q) => q.role === 'sui'));
  },
  'dev',
  1248,
  702,
);
