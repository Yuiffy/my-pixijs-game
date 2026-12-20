const free = process.argv.includes('free');
process.env.FIXED = free ? '4' : '16';
const { verify } = require('./verify.cjs');
const drive = require('./drive.cjs');
verify(async (ctx) => {
  const { page, snap, step, state, assert } = ctx,
    { move, aim } = drive(ctx);
  await page.addInitScript(() => localStorage.setItem('oshi.wuxing.1', JSON.stringify({ runs: 2 })));
  await page.reload();
  await page.waitForSelector('#launch');
  await page.click('#launch');
  const key = (k) => page.keyboard.press(k);
  const x = free ? -16 : 16;
  if (free) {
    await move(-114, 66);
    await aim(0, 0.1);
    await snap('market');
    await key('e');
    assert((await state()).boat.ticket);
    await move(-124, 46, 0, true, 36);
    await move(-100, 46, 0, true, 40);
    await move(-102, 82, 0, true, 55);
    await move(-92, 84, 0, true, 38);
    await move(-95, 122, 0, true, 65);
    await move(-43, 121, 0, true, 100);
    await move(-16, 136, -3, true, 70);
  } else {
    await move(31, 134, -2.25);
    await key('e');
    console.log('bag', (await state()).player.bag);
    assert((await state()).player.bag >= 28);
  }
  await move(x, 150, -6, true, 48);
  await aim(Math.PI, 0.07);
  await snap('shore');
  await key('e');
  await step(340);
  assert((await state()).boat.called);
  await move(x, 164, -6);
  await aim(Math.PI, 0.18);
  await snap('pier');
  await move(x, 170, -6, true, 40);
  await move(0, 173, -6, true, 42);
  await aim(Math.PI, 0.06);
  let s = await state();
  await step(s.boat.arrival * 1000 + 250);
  await snap('liner');
  await key('e');
  // Protect the ship while boarding. On the second game, extra night patrols can reach the pier.
  await key('q');
  await key('c');
  await step(800);
  await page.mouse.down();
  for (let i = 0; i < 25; i++) {
    const n = await state();
    if (n.mode !== 'raid') break;
    if (n.lock < 0) await key('q');
    await step(305);
  }
  await page.mouse.up();
  s = await state();
  console.log(s.reason, s.save.sailings, s.save.bank, s.save.alloy, s.player.hp);
  assert.equal(s.save.sailings, 1);
  assert.equal(s.save.alloy, 4);
});
