process.env.FIXED = '36';
const drive = require('./drive.cjs');
const { verify } = require('./verify.cjs');
verify(async (ctx) => {
  const { page, state, step, snap, assert } = ctx;
  const { aim } = drive(ctx);
  await page.click('#launch');
  const key = (k) => page.keyboard.press(k);
  await aim(0, 0.2);
  await key('q');
  await step(120);
  let b = (await state()).actors[0];
  console.log('boss', b.hp, (await state()).lock, b.z);
  await page.keyboard.down('w');
  await step(810);
  await page.keyboard.up('w');
  await page.mouse.down({ button: 'right' });
  await step(720);
  await snap('charging');
  assert((await state()).player.hold > 0.4);
  await step(450);
  await page.mouse.up({ button: 'right' });
  let second = false,
    burst = false,
    cast = false;
  const wind = { spin: 0.81, charge: 1.16 };
  const red = ['crash', 'fury'];
  for (let i = 0; i < 240; i++) {
    const s = await state(),
      p = s.player;
    b = s.actors[0];
    if (b.hp <= 0 || s.mode !== 'raid') break;
    const d = Math.hypot(p.x - b.x, p.z - b.z);
    if (i % 12 === 0) console.log(s.time, d.toFixed(1), b.hp, b.act, b.tech, b.elapsed, p.act, p.hp, p.charge);
    if (b.phase === 2 && !second) {
      second = true;
      await snap('rampage');
    }
    if (s.bursts.length && !burst) {
      burst = true;
      await snap('barrage');
    }
    if (p.act === 'idle') {
      if (
        ['heavy', 'light'].includes(b.act) &&
        b.elapsed > (wind[b.tech] || 1.2) - 0.22 &&
        b.elapsed < (wind[b.tech] || 1.2) + 0.04
      ) {
        if (red.includes(b.tech)) await key('Space');
        else await key('f');
      } else if (p.charge >= 100 && d < 6) {
        await key('c');
        cast = true;
      } else if (p.hp <= 53 && p.med > 0) await key('r');
      else if (d < 3.34) await page.mouse.click(400, 320);
    }
    if (d > 2.25 && p.act === 'idle') await page.keyboard.down('w');
    else await page.keyboard.up('w');
    await step(93);
  }
  await page.keyboard.up('w');
  await snap('crown');
  assert(cast);
  assert(second);
  assert.equal(b.hp, 0);
  console.log('Boss cleared, ground effects', burst);
});
