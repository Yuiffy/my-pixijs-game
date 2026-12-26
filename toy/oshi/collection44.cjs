process.env.FIXED = '44';
const { techNodes } = require('./sim.cjs');
const { verify } = require('./verify.cjs');
const all = [
  [9, 22.73, -4.31, 0],
  [10, 28.18, -5.1, 0],
  [11, 29.65, -2.36, 3],
  [12, 21.07, -2.56, 1],
  [13, 28.03, 3.96, 1],
  [14, 23.52, 4.81, 2],
  [15, 30.31, 5.64, 3],
];
const names = ['read', 'feed', 'garden', 'paint', 'swing', 'tea', 'frame'];
const chosen = process.argv.slice(2).filter((k) => names.includes(k));
const group = process.argv.includes('--staff');
const album = process.argv.includes('--album');
const checks = process.argv.includes('--suite');
const residents = ['shiori', 'sui', 'sui-pony', 'rhea', 'sui-cat', 'sui-blue', 'sui-jirai'];
require('./fixture.cjs')('hobbies44', 'window.getHome=()=>house;');
verify(
  async ({ page, step, state, snap, assert }) => {
    const key = (k) => page.keyboard.press(k);
    const shot = async (name) => {
      if (!checks) await snap('collection44-' + (group ? 'partner-' : '') + name);
    };
    const home = async () => (await state()).house;
    const tech = Object.fromEntries(techNodes.map((n) => [n.id, n.tier]));
    const owned = group ? residents : [];
    const jobs = Object.fromEntries(owned.map((r) => [r, '休息']));
    const layout = all.map(([kind, x, z, turn]) => ({ kind, x, z, turn }));
    const initial = { bank: 2811, room: 2, homeTech: tech, layout, owned, jobs, autoTeam: false };
    await page.evaluate((s) => localStorage.setItem('oshi.wuxing.1', JSON.stringify(s)), initial);
    await page.reload();
    await page.click('#base', { timeout: 15000 });
    await step(195);
    assert.equal((await state()).save.layout.length, 7);
    const offers = (await home()).choices.filter((q) => q.id.startsWith('extra'));
    console.log('available', offers.map((o) => o.id + '-' + o.act).join(' '));
    assert.equal(offers.length, 8);
    if (album) {
      for (let i = 0; i < 2; i++) {
        const done = page.waitForEvent('download', { timeout: 6200 });
        await page.evaluate((i) => {
          window.getHome().g.yaw = 0.38 * i;
        }, i);
        await key('p');
        await step(33);
        const f = await done;
        assert(f.suggestedFilename().includes('1207'));
      }
      await key('b');
      await page.click('[data-tab="8"]');
      await page.click('#openPrints', { timeout: 3300 });
      assert.equal(await page.locator('[data-print]').count(), 2);
      await key('ArrowRight');
      await shot('gallery');
      const prints = () => page.evaluate(() => JSON.parse(localStorage.getItem('oshi.home.photos.1')));
      await page.click('#selectPrint');
      const fixed = (await prints())[1];
      assert(fixed.pinned);
      assert.equal(await page.locator('[data-print="1"].pinned').count(), 1);
      const backup = page.waitForEvent('download', { timeout: 6200 });
      await page.click('#backupPrint');
      assert((await backup).suggestedFilename().endsWith('.jpg'));
      await shot('pinned');
      await key('Escape');
      await key('Escape');
      await step(467);
      const download = page.waitForEvent('download', { timeout: 6100 });
      await key('p');
      await step(50);
      await download;
      assert.equal((await prints()).length, 3);
      assert((await prints())[2].pinned);
      assert.equal((await prints())[2].stamp, fixed.stamp);
      await step(45);
      await page.reload();
      await page.click('#base');
      await step(19);
      assert.equal((await state()).photos, 3);
      for (let i = 0; i < 4; i++) {
        await page.waitForTimeout(44);
        await step(33);
      }
      assert(
        await page.evaluate(
          (url) => getHome().decor.content.getObjectByName('photoFrame').material.map.image.src === url,
          fixed.url,
        ),
      );
    }
    for (const [i, name] of names.entries()) {
      if (chosen.length && !chosen.includes(name)) continue;
      const spot = offers.find((q) => q.act === name);
      if (group) {
        await page.evaluate(
          ([r, id]) => {
            const h = getHome(),
              q = h.choices.find((o) => o.id === id);
            const w = h.staff.get(r);
            for (const v of h.staff.values())
              if (v !== w && v.visit?.id === id) {
                v.visit = undefined;
                v.route = [];
                v.slot = -2;
                v.rest = 0;
              }
            h.restAt(w, q, 60, true);
            h.findResident(r);
            h.ttl = 0;
          },
          [residents[i], spot.id],
        );
        await step(1812);
        assert((await home()).staff.find((w) => w.role === residents[i]).using === spot.id);
        // Review their contact points from an unobstructed camera, not from
        // inside a hip or with the player's back covering the other person.
        await page.evaluate((q) => {
          const h = getHome(),
            cam = h.camera,
            center = q.seat || q;
          const phi = q.yaw + (q.seat ? Math.PI - 0.461 : 0.873);
          const dist = q.act === 'swing' ? 2.735 : 2.016;
          cam.position.set(center.x - dist * Math.sin(phi), 5.61, center.z + dist * Math.cos(phi));
          cam.lookAt(center.x, 5.005, center.z);
          cam.updateMatrixWorld();
          h.puppet.root.visible = false;
          h.puppet.shadow.visible = false;
          h.draw(cam);
          h.puppet.root.visible = true;
          h.puppet.shadow.visible = true;
          document.getElementById('marks').hidden = true;
        }, spot);
        await shot(name);
      } else {
        await page.evaluate((q) => {
          const h = window.getHome();
          Object.assign(h.player, { x: q.x, z: q.z, yaw: q.yaw });
          Object.assign(h.g, { yaw: q.yaw, pitch: 0.19 });
        }, spot);
        await step(20);
        await key('f');
        await step(1863);
        assert.equal((await home()).action, spot.id);
        await key('e');
        await step([340, 1081, 1305, 4628, 1815, 1667, 754][i]);
        assert.equal((await home()).action, spot.id);
        assert.equal(await page.evaluate(() => getHome().using.touches), 1);
        if (name === 'frame' && album) {
          for (let i = 0; i < 4; i++) {
            await page.waitForTimeout(55);
            await step(17);
          }
          assert(
            await page.evaluate(
              () => getHome().decor.content.getObjectByName('photoFrame').material.map.image.width === 672,
            ),
          );
        }
        await shot(name);
        if (name === 'swing' || name === 'feed' || name === 'paint') {
          await step(1261);
          await shot(name + '-next');
        }
        await key('f');
        await step(91);
        assert.equal((await home()).action, '');
      }
    }
    if (album) {
      await key('b');
      await page.click('[data-tab="8"]');
      await page.click('#openPrints', { timeout: 3900 });
      for (let i = 3; i > 0; i--) {
        assert.equal(await page.locator('[data-print]').count(), i);
        await page.click('#erasePrint');
        assert.equal(await page.locator('[data-print]').count(), i);
        await page.click('#erasePrint');
      }
      await key('Escape');
      await step(144);
      assert.equal((await state()).photos, 0);
      assert(
        await page.evaluate(
          () => getHome().decor.content.getObjectByName('photoFrame').material.map.image.width === 512,
        ),
      );
    }
    console.log('OK', group ? 'residents' : 'player', names.join(' '));
  },
  'dev',
  1280,
  720,
);
