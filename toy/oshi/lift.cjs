process.env.FIXED = '36';
const { Game, fresh, actor, point, lifts, mines, range, entries } = require('./sim.cjs');
const { verify } = require('./verify.cjs');
const assert = require('node:assert/strict');
const drive = require('./drive.cjs');
{
  const g = new Game(fresh());
  g.start(1);
  Object.assign(g.player, mines[1]);
  g.key('KeyE');
  const step = (n) => {
    for (let i = 0; i < n; i++) g.tick(1 / 60);
  };
  g.actors = [g.player];
  step(180);
  Object.assign(g.player, point(14, 2, -6));
  step(200);
  assert(g.dig.stopped && g.dig.seconds < 3.1);
  Object.assign(g.player, mines[1]);
  step(251);
  g.key('KeyE');
  assert.equal(g.player.bag, 24);
  assert.equal(g.dig.completed, 0);
  for (const [i, to] of lifts.entries()) {
    Object.assign(g.player, to);
    g.save.deep = 1;
    g.key('KeyE');
    step(256);
    assert(range(g.player, lifts[1 - i]) < 0.03);
  }
  console.log('single payout, interrupted extraction, lift both ways OK');
}
verify(async (ctx) => {
  const { page, snap, state, step } = ctx,
    { aim, move } = drive(ctx);
  await page.addInitScript(() => localStorage.setItem('oshi.wuxing.1', JSON.stringify({ deep: 1 })));
  await page.reload();
  await page.waitForSelector('#launch');
  await page.click('#launch');
  for (const [x, z, y] of [
    [-8, -40, 0],
    [-28, -40, 0],
    [-30, -36, 0],
    [-16, -36, 4.5],
    [-16, -48, 4.5],
    [-28, -48, 4.5],
    [-42, -48, 9],
    [-49, -48, 9],
    [-49, -37, 9],
    [-54, -36, 9],
  ]) {
    await move(x, z, y, true, 42);
  }
  const key = (k) => page.keyboard.press(k);
  await aim(-Math.PI / 2, 0.1);
  await snap('elevator');
  await key('e');
  await step(4310);
  const s = await state();
  console.log('floor', s.player.y, s.dig.trip);
  assert.equal(s.dig.trip, 1);
  await snap('elevatorDown');
  await key('e');
  await step(4220);
  assert.equal((await state()).dig.trip, 2);
});
