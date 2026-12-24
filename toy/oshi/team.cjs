process.env.FIXED = '40';
const check = require('node:assert/strict');
const {
  fresh,
  roster,
  readSave,
  rates,
  teams,
  duty,
  manualAssignment,
  schedule,
  production,
  offline,
  draw,
  random,
  skill,
  jobs,
  available,
} = require('./sim.cjs');
const rng = random(185726);
const traditional = (s) => {
  const k = jobs.map((j, i) => {
    const r = s.owned.find((id) => s.jobs[id] === j);
    return r && i ? (skill[r] === j ? 1.6 : 1) : 0;
  });
  const carry = 1 + k[2] * 0.47 + s.belt * 0.38;
  return [
    0,
    k[1] * (1 + s.rig * 0.76) * 0.28 * carry,
    k[2],
    (k[3] * carry) / 17,
    k[4] / 32,
    k[5] / 40,
    k[6] / 50,
    k[7] / 46,
  ];
};
let patterns = 0;
for (let n = 0; n <= roster.length; n++)
  for (let room = 0; room < 3; room++)
    for (let rota = 1; rota <= 3; rota++)
      for (let k = 0; k < 10; k++) {
        const group = draw(roster, rng).slice(0, n);
        const s = { ...fresh(), room, belt: k % 4, rig: k % 7, owned: group };
        schedule(s, rota);
        const plain = traditional(s);
        const off = rates({ ...s, autoTeam: false });
        check.deepEqual(off, plain);
        if (n <= 7) check.deepEqual(rates(s), plain);
        const plan = teams(s);
        check(plan.count.every((n, i) => i === 2 || n <= 2));
        const active = plan.leads.filter(Boolean).length;
        check.equal(plan.total, n <= 7 ? 0 : n - active);
        for (const [role, { job, index, points }] of Object.entries(plan.helpers)) {
          check.equal(s.jobs[role], '休息');
          check.equal(index, jobs.indexOf(job));
          check(available(s, job) && plan.leads[index]);
          check.equal(points, skill[role] === job ? 20 : 10);
          check.equal(duty(s, role), job + '协作');
        }
        const boosted = rates(s);
        check(boosted.every((v, i) => v >= plain[i]));
        const backup = readSave(JSON.parse(JSON.stringify(s)));
        check.deepEqual(rates(backup), boosted);
        check.equal(teams(backup).total, plan.total);
        patterns++;
      }
const all = { ...fresh(), owned: roster.slice(), room: 2, bank: 30, alloy: 2, belt: 1, lastShift: 10 };
schedule(all, 1);
const support = Object.keys(teams(all).helpers)[0];
manualAssignment(all, support, '休息');
check.equal(teams(all).total, roster.length - 8);
check(!teams(all).helpers[support]);
const copy = readSave({ ...all, onBreak: [support, support, 'unknown', 'sui'] });
check.deepEqual(copy.onBreak, [support]);
check.equal(teams(copy).total, roster.length - 8);
manualAssignment(copy, support, '协作');
check.equal(teams(copy).total, roster.length - 7);
const burst = rates(copy);
const slower = rates({ ...copy, autoTeam: false });
const active = JSON.parse(JSON.stringify(copy));
for (let t = 0; t < 6000; t++) production(active, 0.1);
check.equal(offline(copy, 600010), 600);
for (const k of ['progress', 'bank', 'alloy', 'produced', 'scans', 'kits', 'blades'])
  check.deepEqual(copy[k], active[k]);
const balanced = readSave({ ...copy, owned: roster, autoForge: false, room: 2, belt: 0, rig: 0, bank: 0 });
const base = readSave({ ...balanced, autoTeam: false });
for (let t = 0; t < 600; t++) {
  production(balanced, 0.1);
  production(base, 0.1);
}
check(balanced.bank > base.bank);
console.log(
  patterns,
  'staffing combinations, explicit breaks and offline equality. Per minute, 31 residents, baseline vs team',
  base.bank,
  balanced.bank,
  'belt 1',
  slower[1] * 60,
  burst[1] * 60,
);
if (!process.argv.includes('--logic')) {
  const { verify } = require('./verify.cjs');
  verify(async ({ page, assert, state, step, snap }) => {
    const click = (sel) => page.click(sel, { timeout: 5000 });
    const key = (k) => page.keyboard.press(k);
    await page.evaluate(
      (owned) =>
        localStorage.setItem(
          'oshi.wuxing.1',
          JSON.stringify({ owned, room: 2, runs: 42, rota: 1, oreFloor: 30, bank: 25 }),
        ),
      roster,
    );
    await page.reload();
    await click('#base');
    await step(210);
    await key('b');
    await click('[data-tab="6"]');
    await snap('teamFactory');
    assert.equal(await page.locator('.machine b small').count(), 7);
    const old = (await state()).save;
    const expected = JSON.parse(JSON.stringify(old));
    for (let i = 0; i < 600; i++) production(expected, 0.1);
    const preview = await page.locator('#prediction b').allTextContents();
    assert.deepEqual(
      preview.map(Number),
      ['bank', 'alloy', 'blades', 'kits', 'scans'].map((x) => expected[x] - old[x]),
    );
    await step(60000);
    const actual = (await state()).save;
    for (const x of ['bank', 'alloy', 'blades', 'kits', 'scans']) assert.equal(actual[x], expected[x]);
    await click('#autoTeam');
    assert(!(await state()).save.autoTeam);
    assert.equal(await page.locator('.machine b small').count(), 0);
    await click('[data-tab="1"]');
    await click('#autoTeam');
    await click('[data-duty="1"]');
    await snap('teamList');
    const id = await page.locator('.employee:has(p.helper) select').first().getAttribute('data-role');
    await page.selectOption('[data-role="' + id + '"]', '休息');
    assert.deepEqual((await state()).save.onBreak, [id]);
    await snap('teamRest');
    await key('b');
    await page.reload();
    await page.waitForSelector('#launch');
    assert.deepEqual((await state()).save.onBreak, [id]);
    await click('#base');
    await step(210);
    await key('b');
    await click('[data-tab="1"]');
    await page.selectOption('[data-role="' + id + '"]', '协作');
    assert.equal((await state()).save.onBreak.length, 0);
    console.log('Forecast, explicit rest, save reload and team toggles passed');
  }, process.argv[2]);
}
