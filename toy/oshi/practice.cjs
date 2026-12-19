const { practice, Game, roster, fresh, behind, point } = require('./sim.cjs');
const check = require('node:assert/strict');
const { verify } = require('./verify.cjs');
for (const r of roster) {
  const s = fresh();
  Object.assign(s, {
    bank: 80,
    level: 4,
    blades: 3,
    kits: 3,
    scans: 2,
    owned: ['sui'],
    jobs: { sui: '采矿' },
    autoPack: true,
  });
  const prev = JSON.stringify(s);
  const g = new Game(s);
  practice(g, r);
  for (let i = 0; i < 7200; i++) {
    if (i % 930 === 0) g.key('KeyG');
    if (i % 1457 === 0) g.key('KeyC');
    if (i % 137 === 0) g.key('KeyF');
    if (i % 513 === 0) g.key('KeyE');
    g.tick(1 / 60);
  }
  check.equal(g.mode, 'raid');
  check.equal(JSON.stringify(s), prev);
  console.log(r, g.practice.wins, g.practice.losses, g.practice.parries, g.practice.damage);
}
const training = new Game(fresh());
practice(training, 'sui');
const a = training.actors[1];
Object.assign(a, point(0, 46), { target: 0, act: 'light', landed: false, tech: 'rush', elapsed: 0.62 });
check(behind(training).includes('#70fff6'));
a.landed = true;
check.equal(behind(training), '');
process.env.FIXED = '40';
verify(async ({ page, state, step, snap, assert }) => {
  const key = (k) => page.keyboard.press(k);
  await page.click('#hunt');
  await page.click('#spar');
  await step(410);
  await snap('spar');
  assert.equal((await state()).practice.role, 'sui');
  await key('g');
  for (let i = 0; i < 6; i++) {
    await key('' + (i + 1));
    await step(320);
    await key('c');
    await step(1030);
    const s = await state();
    assert.equal(s.player.weapon, i);
    assert.equal(s.practice.style, 1);
    assert.equal(s.save.gear, 0);
  }
  await snap('dummy');
  await key('g');
  await step(2750);
  await snap('master');
  const t = await state();
  assert.equal(t.practice.style, 2);
  await key('t');
  await step(30);
  assert.equal((await state()).player.hp, 145);
  await key('Escape');
  await page.click('#endPractice');
  await page.click('#backTitle');
  await page.click('#launch');
  await step(400);
  await snap('graduate');
  const end = await state();
  assert.equal(end.practice, null);
  assert.deepEqual(end.save.unlock, [0, 1]);
  assert.equal(end.save.runs, 1);
  assert.equal(end.save.bank, 0);
}, process.argv[2]);
