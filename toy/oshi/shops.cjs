// Visual frontage and input checks. A disposable fixture places the camera;
// interactions, layer switching, stamps and health use the ordinary controls.
// Run shops48.cjs for non-teleport walking and collision coverage.
process.env.FIXED = '20';
const { verify } = require('./verify.cjs');
require('./fixture.cjs')('shops48');
verify(
  async ({ page, state, snap, step, assert }) => {
    const press = (k) => page.keyboard.press(k);
    const set = async (x, z, y, yaw, pitch = -0.091) => {
      await page.evaluate(
        ({ x, z, y, yaw, pitch }) => {
          const g = window.stage.g;
          Object.assign(g.player, { x, z, y, yaw, pace: 0, vy: 0, act: 'idle', immune: 600 });
          Object.assign(g, { yaw, pitch, lock: -1, focus: null, shake: 0, message: '', timer: 0 });
          for (const a of g.actors) if (a.id) a.act = 'out';
          g.weather = 2;
        },
        { x, z, y, yaw, pitch },
      );
      await step(342);
    };
    await page.click('#launch');
    await step(120);
    const shops = (await state()).stores;
    assert.equal(shops.length, 5);
    for (const [i, s] of shops.entries()) {
      const dx = Math.round(Math.sin(s.yaw));
      const dz = Math.round(Math.cos(s.yaw));
      const face = Math.atan2(-dx, dz);
      const dist = [2.16, 3.06, 0.48, 1.772, 1.971][i];
      await set(s.x + dx * dist, s.z + dz * dist, s.y, face, i === 2 ? -0.062 : -0.138);
      await snap('shop' + i);
      await set(s.x + dx * 0.45, s.z + dz * 0.45, s.y, face);
      const before = await state();
      console.log(i, s.name, before.prompt);
      assert(before.prompt.includes(s.name));
      if (i === 0) await snap('shop48-here');
      await press('e');
      await step(197);
      assert((await state()).visited.includes(i));
      if (i === 0) {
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
      await press('e');
      await step(68);
      assert.equal((await state()).visited.length, i + 1);
    }
    await press('Tab');
    await snap('shop48-bag');
    await press('Tab');
    for (const [id, x, z, y, dir, pitch] of [
      ['jubao', -46.6, -85.66, 0, -2.51, -0.118],
      ['guanghui', -4.12, -25.54, 0, -0.411, -0.021],
      ['stairs', -7.12, -39, -3.75, 0, -0.016],
      ['game', -7.12, -47.4, -6, -1.025, -0.066],
      ['taihua', 4.3, 60.8, 0, 0.42, -0.12],
      ['balcony', 8.4, 42.5, 4.5, 1.784, -0.103],
      ['lane', 34.3, -102.6, 0, 0, -0.095],
      ['book', 0.92, -129.76, -6, 0.683, -0.065],
    ]) {
      await set(x, z, y, dir, pitch);
      await snap('shop48-' + id);
    }
    await press('m');
    await page.click('[data-explore]');
    assert.equal(await page.locator('.shopRow.visited').count(), 5);
    await snap('shop48-done');
    await page.click('[data-explore]');
    await press('m');
    await page.evaluate(() => {
      window.stage.g.visited = [];
    });
    await press('m');
    await snap('shops-map');
    await page.click('[data-explore]');
    assert.equal(await page.locator('.shopRow').count(), 5);
    for (const layer of [3, 0, 1]) {
      await page.click('[data-layer="' + layer + '"]');
      await snap('shop48-map' + layer);
      const names = await page.locator('.mapPins title').allTextContents();
      console.log('map', layer, names.join(' '));
      for (const s of shops)
        assert.equal(names.includes(s.name), (s.y < 0 ? 3 : s.y > 0 ? 1 : 0) === layer, s.name + ' map ' + layer);
    }
    const bin = page.locator('.pins [data-pin]').filter({ hasText: '好特电玩' });
    assert.equal(await bin.count(), 1);
    await bin.click();
    await step(10);
    assert.equal((await state()).focus.y, -6);
    assert.equal(await page.locator('button.selected[data-layer]').getAttribute('data-layer'), '3');
    await snap('shop48-finding');
    await page.setViewportSize({ width: 960, height: 540 });
    await step(100);
    await snap('shop48-small');
    console.log('Five accessible counters, E, stamp selection, navigation, bag OK');
  },
  'dev',
  1366,
  768,
);
