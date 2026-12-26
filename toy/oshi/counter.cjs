process.env.FIXED = '40';
const { verify } = require('./verify.cjs');
const { moves, Game, fresh, actor, point, range, visible, arts } = require('./sim.cjs');
const check = require('node:assert/strict');

function setup(w = 0) {
  const g = new Game(fresh());
  g.mode = 'raid';
  const p = actor('cookie', point(0, 24), 0);
  const f = actor('nana', point(0, 21), 1);
  Object.assign(g, { player: p, actors: [p, f], lock: 1 });
  p.charge = 0;
  p.weapon = w;
  f.tech = 'draw';
  f.yaw = Math.PI;
  p.yaw = 0;
  g.key('KeyF');
  g.hit(f, p, false);
  check.equal(g.save.parries, 1);
  check.match(g.prompt(), /追击/);
  g.key('KeyE');
  check.equal(p.act, 'riposte');
  return {
    g,
    p,
    f,
    step: (n) => {
      for (let i = 0; i < n; i++) g.tick(1 / 60);
    },
  };
}
for (let w = 0; w < arts.length; w++) {
  const { g, p, f, step } = setup(w);
  step(25);
  check.equal(f.hp, f.max);
  step(29);
  check(f.hp < f.max);
  check.equal(g.save.ripostes, 1);
  step(29);
  check.equal(g.save.ripostes, 1);
  check.equal(p.act, 'idle');
}
{
  const { g, p, f, step } = setup();
  Object.assign(p, point(-123, 55));
  Object.assign(f, point(-123, 51));
  check(!visible(p, f));
  step(67);
  check.equal(g.save.ripostes, 0);
  check.equal(f.hp, f.max);
}
console.log('All weapons and interrupted contact verified');
verify(async ({ page, state, snap, step, assert }) => {
  const key = (k) => page.keyboard.press(k);
  await page.click('#hunt');
  await page.click('#accept');
  await step(80);
  await key('q');
  await page.keyboard.down('w');
  const tryParry = async (remaining) => {
    if (!remaining) return false;
    const s = await state();
    const p = s.player;
    const a = s.actors[1];
    if (range(a, p) < 1.67) await page.keyboard.up('w');
    if (
      a.target === 0 &&
      range(a, p) < 4.3 &&
      ['light', 'heavy'].includes(a.act) &&
      !moves[a.tech].red &&
      a.elapsed > moves[a.tech].wind - 0.16 &&
      a.elapsed < moves[a.tech].wind
    ) {
      await page.keyboard.up('w');
      await snap('windup');
      await key('f');
      await step(186);
      const t = await state();
      console.log(a.tech, t.time, t.prompt, t.player.act, t.save.parries);
      if (t.prompt.includes('追击')) {
        return true;
      }
    }
    await step(63);
    return tryParry(remaining - 1);
  };
  assert(await tryParry(120));
  await snap('opening');
  await key('e');
  await step(359);
  await snap('counter');
  await step(161);
  await snap('flash');
  await step(184);
  await snap('cut');
  const t = await state();
  assert.equal(t.save.ripostes, 1);
  await step(510);
  await key('Escape');
  await page.uncheck('#motion');
  await snap('comfort');
  assert.equal((await state()).save.cameraMotion, false);
  await page.click('#resume');
  await step(85);
  await snap('resume');
}, process.argv[2]);
