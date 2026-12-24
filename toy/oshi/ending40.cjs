process.env.FIXED = '40';
const { verify } = require('./verify.cjs');
require('./fixture.cjs')(
  'ending40',
  'window.home=()=>house;window.voiceReady=k=>receiver.playing.length>0 && [...receiver.clips.keys()].some(v=>v.endsWith(k));',
);
verify(
  async ({ page, step, state, snap, assert }) => {
    const team = ['sui', 'shiori', 'mofu', 'nana', 'nagisa', 'mizuki', 'yua'];
    await page.evaluate(
      (owned) => localStorage.setItem('oshi.wuxing.1', JSON.stringify({ room: 1, bank: 30000, owned, autoTeam: false })),
      team,
    );
    await page.reload();
    const press = async (k) => {
      await page.keyboard.press(k);
      await step(70);
    };
    const click = async (b) => {
      await page.click(b, { timeout: 5500 });
      await step(70);
    };
    const move = async (x, z, yaw = 0, pitch = 0.14) => {
      await page.evaluate(
        ([x, z, yaw, pitch]) => {
          const g = stage.g;
          Object.assign(g.mode === 'house' ? home().player : g.player, { x, z, y: 0, yaw });
          Object.assign(g, { yaw, pitch });
        },
        [x, z, yaw, pitch],
      );
      await step(90);
    };
    await click('#base');
    await press('b');
    await click('[data-tab="5"]');
    await click('[data-park="bike"]');
    await click('[data-park="van"]');
    await snap('fleet40');
    await click('#house');
    await move(-14, 0, -Math.PI / 2);
    await snap('garage40');
    await page.keyboard.down('w');
    await step(1000);
    await page.keyboard.up('w');
    assert((await state()).house.player.x < -16);
    await move(-15.77, -2.04);
    await press('f');
    await step(200);
    assert((await state()).house.player.riding);
    await page.keyboard.down('w');
    await step(350);
    await page.keyboard.up('w');
    assert.equal((await state()).house.player.z, -3.43);
    await page.evaluate(() => (stage.g.yaw = 1.35));
    await step(80);
    await snap('sit40');
    await press('f');
    await press('b');
    await click('[data-tab="8"]');
    assert.equal(await page.locator('[data-park]').count(), 0);
    await click('[data-date="sui"]');
    await step(300);
    await snap('duo40');
    await move(-29.5, -161, -1.57);
    await press('e');
    await step(900);
    assert((await state()).dates.includes('sui'));
    await snap('food40');
    await press('Escape');
    await click('#endRoam');
    await press('b');
    await page.evaluate(() => stage.g.save.dates.push('mofu', 'nagisa'));
    await click('#launch');
    await press('m');
    await snap('map40');
    await page.locator('.pins button[data-pin]').filter({ hasText: '人民广场' }).last().click();
    await press('m');
    assert.equal((await state()).pathLength, 0);
    await move(-28.9, -161, -1.57);
    await step(300);
    await snap('ask40');
    assert((await state()).finale.active);
    await press('e');
    assert.deepEqual((await state()).finale.joined, ['sui']);
    await move(10, -149.35, Math.PI);
    await snap('booth40');
    await press('e');
    await snap('phone40');
    assert.equal(await page.locator('[data-call="sui"]').count(), 0);
    await click('[data-call="mofu"]');
    await page.waitForFunction(() => window.voiceReady('mofu-here'), null, { polling: 50, timeout: 4000 });
    assert(
      await page.evaluate(() => {
        const { g } = stage;
        const ally = g.actors.find((a) => a.role === 'mofu' && a.ally);
        const at = g.outing.visitors.find((v) => v.person.role === 'mofu').person;
        return Math.hypot(ally.x - at.x, ally.z - at.z) < 4 && !g.dispatch.used && !g.dispatch.trips.length;
      }),
    );
    await press('e');
    assert.equal(await page.locator('[data-call="mofu"]').count(), 0);
    await click('[data-call="shiori"]');
    await page.waitForFunction((key) => window.voiceReady(key), 'shiori-bike', { polling: 50, timeout: 4000 });
    await step(2100);
    await snap('ride40');
    await press('e');
    assert.equal(await page.locator('[data-call="shiori"]').count(), 0);
    await click('[data-call="nana"]');
    await page.waitForFunction((key) => window.voiceReady(key), 'nana-stay', { polling: 50, timeout: 4000 });
    assert.equal((await state()).mode, 'phone');
    assert((await page.innerText('.reply')).includes('宿舍'));
    await click('[data-call="all"]');
    await page.waitForFunction((key) => window.voiceReady(key), '-van', { polling: 50, timeout: 4000 });
    assert(
      await page.evaluate(() => {
        const { g } = stage;
        const van = g.dispatch.trips.find((t) => t.van);
        return (
          g.finale.joined.includes('nagisa') &&
          van.roles.length === 3 &&
          !van.roles.includes('nagisa') &&
          new Set(g.called).size === g.called.length
        );
      }),
    );
    await step(3900);
    await snap('van40');
    // Exercise each render frame, including the final one after the step down.
    await step(420);
    const maxTilt = await page.evaluate(() => {
      let max = 0;
      for (let i = 0; i < 70; i++) {
        stage.advance(1 / 120);
        const { g } = stage;
        for (const a of g.actors) {
          if (!a.ally) continue;
          const body = stage.v().bodies[a.id];
          if (!body?.root.visible) continue;
          max = Math.max(max, Math.abs(body.root.rotation.z));
          if (!g.dispatch.entrances.has(a.role) && Math.abs(body.root.rotation.z) > 0.001) throw Error(a.role + ' tilted');
        }
      }
      return max;
    });
    console.log('peak exit tilt', maxTilt);
    assert(maxTilt > 0.07 && maxTilt <= 0.081);
    await snap('exit40');
    await step(2100);
    assert.equal((await state()).finale.joined.length, team.length);
    assert(
      await page.evaluate(() =>
        stage.g.actors.filter((a) => a.ally).every((a) => a.y >= -0.01 && (stage.v().bodies[a.id]?.root.rotation.z ?? 0) === 0),
      ),
    );
    await move(8, -158, -0.44);
    await step(2500);
    await snap('war40');
    // Advance the result UI without replacing the separate, fully simulated combat test.
    for (let n = 1; n <= 3; n++) {
      if ((await state()).finale.wait > 0) await step(8300);
      const f = (await state()).finale;
      assert.equal(f.wave, n);
      assert(f.left > 0);
      if (n > 1) await snap('chief40-' + n);
      await page.evaluate(() => {
        const g = stage.g;
        for (const a of g.actors) if (a.wave === g.finale.wave) a.act = 'out';
      });
      await step(100);
    }
    const s = await state();
    assert.equal(s.mode, 'result');
    assert.equal(s.clears, 1);
    await snap('dawn40');
    const file = page.waitForEvent('download', { timeout: 8000 });
    await click('#postcard');
    await (await file).saveAs('output/oshi/postcard40.png');
    await page.reload();
    await page.waitForSelector('#base');
    assert.equal((await state()).clears, 1);
    assert((await state()).dates.includes('sui'));
  },
  'dev',
  1220,
  710,
);
