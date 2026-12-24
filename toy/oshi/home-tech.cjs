const assert = require('node:assert/strict');
const { techNodes, readSave, unlockTech, loftClear, loftSpots } = require('./sim.cjs');
const budget = techNodes.reduce((sum, node) => sum + node.cost, 0);
const clean = readSave({ bank: budget, room: 2, owned: ['sui'] });
assert.deepEqual(clean.homeTech, { carry: 0 });
assert(!unlockTech(clean, 2));
assert(!unlockTech(clean, 5));
for (const [tier, price] of [180, 1800, 6800].entries()) {
  const save = readSave({ bank: price - 1, homeTech: { carry: tier } });
  assert(!unlockTech(save, tier));
  assert.equal(save.bank, price - 1);
  save.bank++;
  assert(unlockTech(save, tier));
  assert.equal(save.bank, 0);
  assert.equal(readSave(save).homeTech.carry, tier + 1);
}
const malformed = readSave({ homeTech: { carry: '3', tv: 1, loft: 0, sofa: 1, constructor: 1 } });
assert.deepEqual(malformed.homeTech, { carry: 0 });
let total = 0;
for (const [i, node] of techNodes.entries()) {
  const short = { ...clean, bank: node.cost - 1, homeTech: { ...clean.homeTech } };
  assert(!unlockTech(short, i));
  assert.equal(short.bank, node.cost - 1);
  assert(unlockTech(clean, i));
  total += node.cost;
  assert(!unlockTech(clean, i));
  assert.equal(clean.bank, budget - total);
  assert.deepEqual(readSave(JSON.parse(JSON.stringify(clean))).homeTech, clean.homeTech);
}
assert.equal(clean.homeTech.carry, 3);
const all = loftSpots(clean);
console.log(techNodes.length, 'nodes', total, 'ore', all.length, 'actions');
for (const spot of all) if (!loftClear(clean, spot.x, spot.z)) console.log('Obstructed', spot.id);
if (process.argv.includes('--logic')) process.exit(0);
process.env.FIXED = '37';
const { verify } = require('./verify.cjs');
verify(
  async ({ page, step, state, snap }) => {
    const press = (k) => page.keyboard.press(k);
    const click = (i) => page.click('[data-tech="' + i + '"]', { timeout: 3500 });
    await page.context().setOffline(true);
    await page.evaluate((bank) => localStorage.setItem('oshi.wuxing.1', JSON.stringify({ bank })), total);
    await page.reload();
    await page.waitForSelector('#base');
    await page.click('#base');
    await step(300);
    await press('u');
    await snap('techStart');
    assert.equal(await page.locator('[data-tech]:enabled').count(), 2);
    for (let i = 0; i < techNodes.length; i++) {
      await click(i);
      if (i === 4) await snap('techLounge');
    }
    await snap('techFull');
    assert.equal((await state()).save.bank, 0);
    await page.reload();
    await page.waitForSelector('#base');
    await page.click('#base');
    await step(200);
    assert.deepEqual((await state()).save.homeTech, clean.homeTech);
    await require('./walk-home.cjs')(page,step,true);
    await step(700);
    assert((await state()).house.player.y > 3.9);
    await snap('upperArrival');
    await press('b');
    await page.click('[data-tab="5"]');
    await snap('upperDecor');
    await press('b');
    await step(250);
    assert((await state()).house.player.x > 19);
    await require('./walk-home.cjs')(page,step,false);
    await step(200);
    assert((await state()).house.player.y === 0);
    console.log('Old save, tech purchases, floors and reload OK');
  },
  'dev',
  1366,
  768,
);
