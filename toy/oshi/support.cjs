process.env.FIXED = '36';
const { Game, fresh, roster, actor, point, range } = require('./sim.cjs');
const { verify } = require('./verify.cjs');
const ensure = require('node:assert/strict');
for (const role of roster) {
  const g = new Game({ ...fresh(), support: role, owned: [role] });
  const p = (g.player = actor('cookie', point(0, 23), 0)),
    b = actor('nana', point(0, 21), 1);
  g.mode = 'raid';
  g.actors = [p, b];
  p.hp = 50;
  p.stamina = 25;
  p.charge = 20;
  g.loot = [{ ...point(0, 24), kind: 0, taken: false, value: 11, gun: 0 }];
  g.key('KeyG');
  ensure(g.help.cool > 0 && g.help.cast === role);
  if (role === 'sui') ensure.equal(b.stun, 2.8);
  if (role === 'otter') ensure.equal(p.bag, 21);
  if (role === 'shiori') ensure.equal(b.hp, b.max - 92);
  if (role === 'mofu') {
    g.hit(b, p, true);
    ensure.equal(p.hp, 50);
  }
  if (role === 'nana') ensure(range(b, p) > 4 && b.hp < b.max);
  if (role === 'nagisa') ensure(g.help.track === 1 && g.scan === 20);
  if (role === 'mizuki') ensure(p.hp === 120 && p.med === 4);
  if (role === 'joi') ensure.equal(p.stamina, 70);
  if (role === 'azi') ensure.equal(p.charge, 85);
  if (role === 'nailv') ensure(p.hp === 86 && p.stamina === 69 && p.charge === 50);
  const val = JSON.stringify([p.hp, b.hp, p.bag, p.med]);
  g.key('KeyG');
  ensure.equal(val, JSON.stringify([p.hp, b.hp, p.bag, p.med]));
}
verify(async ({ page, snap, step, state, assert }) => {
  await page.addInitScript(
    (owned) =>
      localStorage.setItem(
        'oshi.wuxing.1',
        JSON.stringify({ owned, support: 'otter', bank: 200, alloy: 12, room: 1 }),
      ),
    roster,
  );
  await page.reload();
  await page.waitForSelector('#launch');
  await page.click('#base');
  await step(100);
  await page.keyboard.press('b');
  await page.click('[data-tab="3"]');
  await page.click('[data-support="sui"] b');
  await snap('squad');
  assert.equal((await state()).save.support, 'sui');
  await page.click('#launch');
  await page.evaluate(() => window.turnOshi(Math.round(-Math.PI / 0.0026)));
  await page.keyboard.down('w');
  await step(1000);
  await page.keyboard.up('w');
  await page.keyboard.press('g');
  await step(310);
  await snap('echo');
  const s = await state();
  assert(s.help.cool > 34 && s.help.cast === 'sui' && s.actors[0].act === 'hurt');
  console.log(roster.length, 'supports OK, full UI summon on boss', s.actors[0].act);
});
