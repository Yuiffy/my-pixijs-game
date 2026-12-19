process.env.FIXED = '40';
const { verify } = require('./verify.cjs');
verify(async ({ page, snap, state, step, assert }) => {
  await page.click('#launch');
  const key = (k) => page.keyboard.press(k);
  const move = async (k, t) => {
    await page.keyboard.down(k);
    await step(t);
    await page.keyboard.up(k);
  };
  const log = async () => {
    let s = await state(),
      a = s.actors[1];
    console.log(
      s.time,
      s.player.z,
      s.player.act,
      s.player.hp,
      s.player.stamina,
      s.lock,
      a.name,
      a.x,
      a.z,
      a.act,
      a.elapsed,
      a.hp,
      a.target,
    );
  };
  await move('w', 1800);
  await key('q');
  await step(300);
  void log;
  await move('w', 2140);
  await snap('duel');
  for (let i = 0; i < 12; i++) {
    const s = await state(),
      a = s.actors[1];
    if (a.act === 'down') break;
    if (a.target === 0 && a.act === 'light' && a.elapsed >= 0.27) await key('f');
    if (a.target === 0 && a.act === 'heavy' && a.elapsed >= 0.69) await key('f');
    await step(150);
    void log;
    if ((await state()).player.act === 'parry') await snap('guard');
    if (a.target === 0 && a.act === 'hurt') break;
  }
  await page.mouse.down();
  for (let i = 0; i < 42; i++) {
    await step(135);
    void log;
    if (i === 2) await snap('strike');
    if ((await state()).actors[1].act === 'down') break;
  }
  await page.mouse.up();
  await key('e');
  await step(100);
  await snap('caught');
  const s = await state();
  assert.equal(s.captive, 'sui');
  await page.evaluate(() => {
    const s = JSON.parse(window.render_game_to_text());
    window.turnOshi(Math.round((Math.atan2(s.player.x, 79 - s.player.z) - s.yaw) / 0.0026));
  });
  await step(550);
  await move('d', 560);
  await move('s', Math.round(((78 - s.player.z) / 5.15 / 0.85) * 1000));
  console.log('exit', (await state()).player.x, (await state()).player.z);
  await key('e');
  await step(6600);
  const end = await state();
  assert.equal(end.mode, 'result');
  assert(end.save.owned.includes('sui'));
  console.log('Sui recruited', end.save.bank);
});
