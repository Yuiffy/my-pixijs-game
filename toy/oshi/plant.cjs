process.env.FIXED = '40';
const {
  fresh,
  readSave,
  schedule,
  roster,
  skill,
  available,
  shifts,
  place,
  buy,
  offline,
} = require('./sim.cjs');
const check = require('node:assert/strict');

let patterns = 0;
for (let n = 0; n < 128; n++) {
  const owned = roster.filter((_, i) => Math.floor(n / 2 ** i) % 2);
  for (let room = 0; room < 3; room++) {
    for (let rota = 1; rota < shifts.length; rota++) {
      const s = { ...fresh(), room, owned, bank: 600, alloy: 7 };
      schedule(s, rota);
      const active = Object.values(s.jobs).filter((v) => v !== '休息');
      check.equal(new Set(active).size, active.length);
      check.equal(active.length, Math.min(owned.length, shifts[rota].order.filter((j) => available(s, j)).length));
      for (const r of owned) if (active.includes(skill[r])) check.equal(s.jobs[r], skill[r]);
      const b = readSave(s);
      check.deepEqual(b.jobs, s.jobs);
      if (room < 2) {
        buy(b, 'room');
        check.equal(b.room, room + 1);
      }
      const gain = roster.find((r) => !owned.includes(r));
      if (gain) {
        b.owned.push(gain);
        place(b, gain);
        check.equal(Object.keys(b.jobs).length, b.owned.length);
      }
      patterns++;
    }
  }
}
console.log(`Checked ${patterns} resident, room and shift combinations`);
const s = {
  ...fresh(),
  bank: 210,
  alloy: 8,
  room: 2,
  oreFloor: 180,
  alloyFloor: 10,
  owned: ['nana', 'shiori'],
  jobs: { nana: '冶炼', shiori: '制造' },
  lastShift: 1,
  belt: 2,
};
check.equal(offline(s, 9999999), 600);
check.equal(s.bank, 180);
check.equal(s.alloy, 10);
check.equal(s.blades, 3);
check.equal(readSave({ ...s, oreFloor: -500, alloyFloor: 8482 }).alloyFloor, 0);
const { verify } = require('./verify.cjs');

verify(async ({ page, assert, step, state, snap }) => {
  const key = (k) => page.keyboard.press(k);
  await page.evaluate(() => {
    localStorage.setItem(
      'oshi.wuxing.1',
      JSON.stringify({
        bank: 33,
        alloy: 3,
        room: 2,
        runs: 2,
        owned: ['shiori', 'nana', 'otter', 'mofu', 'sui', 'nagisa', 'mizuki'],
      }),
    );
  });
  await page.reload();
  const enter = async () => {
    await page.click('#base');
    await step(20);
    await page.waitForFunction(() => !JSON.parse(window.render_game_to_text()).loading, undefined, { polling: 100 });
    await step(320);
  };
  await enter();
  await key('b');
  const rig = page.locator('[data-buy="rig"]');
  assert(await rig.isDisabled());
  await step(8000);
  assert(!(await rig.isDisabled()));
  await snap('income');
  await page.click('[data-tab="6"]');
  await page.click('[data-rota="2"]');
  await page.click('[data-ore="90"]');
  await page.click('[data-alloy="5"]');
  await step(700);
  await snap('factory');
  const first = (await state()).save;
  const forecast = (await page.locator('#prediction b').allTextContents()).map(Number);
  await step(60000);
  const second = (await state()).save;
  const actual = ['bank', 'alloy', 'blades', 'kits', 'scans'].map((k) => second[k] - first[k]);
  assert.deepEqual(actual, forecast);
  console.log('Forecast and actual at 60s', actual);
  assert.equal(second.rota, 2);
  assert(second.alloy >= 5);
  assert.equal(second.blades, 0);
  assert.equal(second.jobs.shiori, '制造');
  await page.click('[data-ore="0"]');
  await page.click('[data-alloy="0"]');
  await step(24000);
  assert((await state()).save.blades > 0);
  await snap('factoryHot');
  await page.click('#autoForge');
  await step(1400);
  await snap('factoryPause');
  await key('b');
  await page.reload();
  await enter();
  await key('b');
  const after = await state();
  assert.equal(after.save.rota, 2);
  assert.equal(after.save.oreFloor, 0);
  assert.equal(after.save.autoForge, false);
  await page.click('[data-tab="1"]');
  await page.selectOption('[data-role="sui"]', { value: '搬运' });
  assert.equal((await state()).save.rota, 0);
  assert.equal((await state()).save.jobs.otter, '采矿');
  await page.click('[data-tab="6"]');
  await page.click('[data-rota="1"]');
  assert.equal((await state()).save.jobs.sui, '采矿');
  assert.equal((await state()).save.jobs.otter, '搬运');
  console.log('Manual jobs, automatic rearrangement, reserves, pause, reload OK');
}, process.argv[2]);
