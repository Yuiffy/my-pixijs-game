process.env.FIXED = '20';
const { verify } = require('./verify.cjs');
verify(async ({ page, state, snap, step, assert }) => {
  await page.click('#launch');
  const turn = async (yaw) =>
    page.evaluate((target) => {
      const s = JSON.parse(window.render_game_to_text());
      window.turnOshi(Math.round((target - s.yaw) / 0.0026));
    }, yaw);
  const walk = async (x, z) => {
    for (let i = 0; i < 5; i++) {
      const s = await state(),
        p = s.player;
      const d = Math.hypot(p.x - x, p.z - z);
      if (d < 0.26) return;
      await turn(Math.atan2(x - p.x, p.z - z));
      await page.keyboard.down('Shift');
      await page.keyboard.down('w');
      await step((d / 8.6) * 1000);
      await page.keyboard.up('w');
      await page.keyboard.up('Shift');
    }
  };
  for (const [i, s] of (await state()).stores.entries()) {
    if(i===2){
      await walk(6.4,7);
      await walk(6.4,-7);
      await walk(0,-12);
    }
    await walk(0, s.z);
    await walk(s.x - Math.sign(s.x) * 1.88, s.z);
    await turn((Math.sign(s.x) * Math.PI) / 2);
    await step(80);
    console.log(s.name, (await state()).prompt);
    await snap('shop' + i);
    await page.keyboard.press('e');
    await step(200);
    assert((await state()).visited.includes(i));
    if (i === 0) {
      const press = (k) => page.keyboard.press(k);
      await press('v');
      await snap('stamps');
      const album = await state();
      assert.equal(album.choices.length, 3);
      await step(2000);
      assert.equal((await state()).time, album.time);
      await press('v');
      await press('v');
      assert.deepEqual((await state()).choices, album.choices);
      await page.locator('[data-stamp="1"] strong').click();
      await step(60);
      assert.equal((await state()).album.stamps[0], album.choices[1].id);
      await press('v');
      await snap('stamped');
      await press('Escape');
    }
    await walk(0, s.z);
  }
  await page.keyboard.press('m');
  await snap('shops-map');
}, process.argv[2]);
