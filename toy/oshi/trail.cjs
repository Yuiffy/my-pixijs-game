const {
  Game,
  fresh,
  angle,
  route,
  quickExit,
  walkingDistance,
  spawns,
  outposts,
  landings,
  mines,
  vault,
  zips,
  range,
} = require('./sim.cjs');
const check = require('node:assert/strict');
let detours = 0;
const g = new Game(fresh());
const origins = [...spawns, ...outposts, ...landings, ...mines, ...zips, vault];
for (let i = 0; i < origins.length; i++) {
  const p = origins[i];
  g.start(i * 13307);
  const expected = g.doors.map((t) => [t, walkingDistance(p, route(p, t), t)]).sort((a, b) => a[1] - b[1]);
  check(Number.isFinite(expected[0][1]));
  const pick = quickExit(p, g.doors);
  check(Math.abs(walkingDistance(p, route(p, pick), pick) - expected[0][1]) < 1e-5);
  if (range(p, pick) > Math.min(...g.doors.map((t) => range(p, t))) + 0.1) detours++;
}
console.log('Checked', origins.length, 'starts against all exits, closer by road in', detours, 'cases');
process.env.FIXED = '36';
const { verify } = require('./verify.cjs');
const drive = require('./drive.cjs');
verify(async (ctx) => {
  const { page, step, state, assert, snap } = ctx;
  const { move, aim } = drive(ctx);
  const key = (k) => page.keyboard.press(k);
  await page.click('#launch');
  await step(200);
  await key('n');
  await step(220);
  const s = await state();
  assert(s.focus);
  assert(s.arrows > 0);
  const first = route(s.player, s.focus);
  await aim(angle(s.player, first[4]), 0.32);
  await snap('goHome');
  await key('n');
  await step(280);
  assert.equal((await state()).arrows, 0);
  await move(-8, -40);
  await move(-25, -39);
  await key('e');
  await move(-23, -40);
  await aim(-Math.PI / 2, 0.28);
  await snap('floorLine');
  await move(-30, -36);
  await aim(Math.PI / 2, 0.15);
  await snap('upstairs');
  await move(-15, -36, 4.5);
  await move(-27, -48, 4.5);
  await move(-42, -48, 9);
  await key('n');
  await step(300);
  const q = await state();
  assert(q.doors.some((d) => d.name === q.focus.name));
  await aim(angle(q.player, route(q.player, q.focus)[4]), 0.4);
  await snap('downstairs');
  await key('Escape');
  await page.uncheck('#arrows');
  await snap('guideSettings');
  await page.click('#resume');
  await step(225);
  assert.equal((await state()).arrows, 0);
  assert((await state()).pathLength > 0);
  await page.reload();
  await page.waitForSelector('#launch');
  assert.equal((await state()).save.arrows, false);
}, process.argv[2]);
