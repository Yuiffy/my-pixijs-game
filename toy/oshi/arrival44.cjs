process.env.FIXED = '44';
const { techNodes, roster } = require('./sim.cjs');
require('./fixture.cjs')('arrival44', 'window.getHome=()=>house;');
const { verify } = require('./verify.cjs');
verify(
  async ({ page, step, snap, state, assert }) => {
    const layout = [
      { kind: 9, x: 22.75, z: -4.25, turn: 0 },
      { kind: 10, x: 28.75, z: -5.25, turn: 0 },
      { kind: 11, x: 29.75, z: -2.5, turn: 3 },
      { kind: 12, x: 21, z: -2.5, turn: 1 },
      { kind: 13, x: 28.25, z: 4.75, turn: 3 },
      { kind: 14, x: 23.5, z: 4.75, turn: 2 },
      { kind: 15, x: 30.25, z: 2.25, turn: 3 },
    ];
    const homeTech = Object.fromEntries(techNodes.map((n) => [n.id, n.tier]));
    const jobs = Object.fromEntries(roster.map((r) => [r, '休息']));
    jobs.shiori = '采矿';
    jobs.sui = '冶炼';
    const s = { room: 2, jobs, homeTech, layout, owned: roster, autoTeam: false, runs: 3 };
    await page.evaluate((save) => localStorage.setItem('oshi.wuxing.1', JSON.stringify(save)), s);
    await page.reload();
    await page.click('#base', { timeout: 19000 });
    await step(102);
    const h = async () => (await state()).house;
    const staff = (await h()).staff;
    assert.equal(staff.length, roster.length);
    const seats = staff.filter((w) => w.using);
    assert.equal(seats.length, new Set(seats.map((w) => w.using)).size);
    assert(seats.length >= 17);
    assert(staff.filter((w) => w.x > 20).length >= 11);
    assert(staff.filter((w) => w.x < 5.5 && w.x > -5.5).length <= 9);
    assert(staff.filter((w) => w.job !== '休息').every((w) => !w.using));
    assert(
      await page.evaluate(() =>
        Array.from(getHome().staff.values()).every(
          (w) =>
            getHome().free(w.actor.x, w.actor.z) &&
            Math.abs(w.puppet.root.position.x - w.actor.x) < 3 &&
            Math.abs(w.puppet.root.position.z - w.actor.z) < 3,
        ),
      ),
    );
    console.log(
      'already settled',
      seats.length,
      'upstairs',
      staff.filter((w) => w.x > 20).length,
      staff.map((w) => w.role + ':' + w.using).join(' '),
    );
    await step(530);
    for (const [tag, x, z, yaw, pitch] of [
      ['door', 0, 2.28, 0, 0.12],
      ['books', 26, 0.52, -0.28, 0.12],
      ['table', 26, 1.82, 3.24, 0.18],
      ['cook', 44.2, 0.41, 3.22, 0.15],
      ['gym', 54.24, 0.8, -0.16, 0.127],
      ['mirror', 54.83, 1.9, 3.03, 0.109],
      ['sofa', 34.04, 4.42, 0.44, 0.144],
    ]) {
      await page.evaluate(
        ({ x, z, yaw, pitch }) => {
          const h = window.getHome();
          Object.assign(h.player, { x, z, yaw });
          Object.assign(h.g, { yaw, pitch });
        },
        { x, z, yaw, pitch },
      );
      await step(140);
      await snap('arrival44-' + tag);
    }
    await page.keyboard.press('b');
    await page.click('[data-tab="1"]');
    const a = seats[0],
      b = seats[1];
    await page.selectOption('[data-role="' + a.role + '"]', '隐藏');
    await page.selectOption('[data-role="' + b.role + '"]', '搬运');
    await page.keyboard.press('Escape');
    await step(205);
    const now = (await h()).staff;
    assert(!now.some((w) => w.role === a.role));
    const w = now.find((w) => w.role === b.role);
    assert(w && !w.using && w.job.includes('搬运'));
    console.log('auto assignments yield immediately to hide / transfer', w.role, w.job);
  },
  'dev',
  1366,
  768,
);
