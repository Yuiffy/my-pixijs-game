const { verify } = require('./verify.cjs');
const fixture = require('./fixture.cjs');

const packed = process.argv.includes('--packed');
if (!packed) fixture('loot47');

process.env.FIXED = '581';
const routes = ['WX-00000G5-000001Z', 'WX-00001A8-000001L', 'WX-000020R-000001F'];
const names = ['双美工刀', '贝壳伞', '脆鲨锚'];
verify(
  async ({ page, step, state, snap, assert }) => {
    const press = (k) => page.keyboard.press(k);
    const click = (sel) => page.click(sel, { timeout: 7000 });
    const open = async (i) => {
      await click('#routes');
      await page.fill('#routeInput', routes[i]);
      await click('#customStart');
      await step(125);
      const s = await state();
      assert.equal(s.ticket, routes[i]);
      assert.equal(s.mode, 'raid');
      assert(s.prompt.includes(names[i]), s.prompt);
      assert.equal(await page.locator('#prompt .findTip').count(), 1);
      const info = await page.locator('#prompt').innerText();
      assert(info.includes('双效'));
      const width = await page.locator('#prompt').evaluate((o) => o.getBoundingClientRect().width);
      assert(width < Math.min(700, page.viewportSize().width));
    };
    await click('#outfitter');
    await click('[data-look="1"]');
    await click('[data-coat="1"]');
    await click('[data-fit="apply"]');
    const testRoute = async (i) => {
      await open(i);
      if (i === 0) await snap('loot47-chest');
      if (!packed && !i) {
        // Keep the real case and actual terrain, back away to see its paired display.
        const old = await page.evaluate(() => {
          const { g } = window.stage;
          const p = g.player;
          const saved = [p.x, p.z, g.yaw];
          const l = g.loot.find((b) => b.kind === 2 && Math.hypot(b.x - p.x, b.z - p.z) < 2.9);
          g.yaw = Math.atan2(l.x - p.x, p.z - l.z);
          p.x = l.x - Math.sin(g.yaw) * 3.65;
          p.z = l.z + Math.cos(g.yaw) * 3.65;
          return saved;
        });
        await step(92);
        await snap('loot47-exhibit');
        assert(await page.evaluate(() => window.stage.v().boxes.some((b) => b.visible && b.children[1]?.visible && b.children[1].children.length === 2)));
        await page.evaluate(([x, z, yaw]) => {
          const { g } = window.stage;
          Object.assign(g.player, { x, z });
          g.yaw = yaw;
        }, old);
        await step(80);
      }
      await press('e');
      await step(190);
      const fresh = await state();
      assert.equal(fresh.player.weapon, 6 + i);
      assert.equal(fresh.held.traits.length, 2);
      assert.equal(fresh.spare, 1);
      if (!i) {
        assert((await page.locator('.float').allTextContents()).some((line) => line.includes('双效')));
        await snap('loot47-jackpot');
      }
      assert(fresh.prompt.includes('折刃'));
      await press('2');
      await step(36);
      assert.equal((await state()).player.weapon, 1);
      assert.deepEqual((await state()).reserve, fresh.held);
      await press('1');
      await step(34);
      await press('e');
      await step(23);
      assert.equal((await state()).player.weapon, 0);
      await press('e');
      await step(18);
      assert.deepEqual((await state()).held, fresh.held);
      if (i === 0) {
        await press('Tab');
        await step(0);
        await snap('loot47-bag');
        assert(
          (await page.locator('#overlay').innerText()).includes('攻击') ||
            (await page.locator('#overlay').innerText()).includes('命中'),
        );
        await press('Tab');
        await step(40);
      }
      await page.keyboard.down('w');
      await step(620);
      await page.keyboard.up('w');
      await step(140);
      await press('c');
      await step([154, 202, 337][i]);
      await step(64);
      assert.equal((await state()).player.act, 'art');
      await snap(`loot47-weapon${i}`);
      if (i === 2) {
        await step(402);
        await step(78);
        await snap('loot47-wave');
      }
      if (!packed && !i) {
        // Only the fixture triggers extraction, with the same end-of-raid logic.
        await page.evaluate(() => {
          const { g, menu } = window.stage;
          g.finish(true, '撤离成功');
          menu('result');
        });
        await snap('loot47-exit');
        assert.deepEqual((await state()).newWeapons, [6]);
        assert((await page.locator('.foundGear').innerText()).includes('新武器入库'));
        assert.equal(await page.locator('#outfitter').count(), 0);
        await click('#title');
        await click('#outfitter');
        await click('[data-gear="6"]');
        await click('[data-fit="apply"]');
        assert.equal((await state()).save.gear, 6);
        await click('#outfitter');
        await click('[data-gear="0"]');
        await click('[data-fit="apply"]');
      } else {
        await press('Escape');
        await click('#retire');
        await click('#retire');
        await click('#title');
        assert(!(await state()).save.unlock.includes(6 + i));
      }
    };
    await testRoute(0);
    await testRoute(1);
    await testRoute(2);
    await click('#routes');
    await page.fill('#routeInput', 'WX-0002IU0-000001K');
    await click('#customStart');
    await step(96);
    await press('e');
    await step(720);
    assert.deepEqual((await state()).held.traits, ['clap', 'ice']);
    assert.equal((await state()).player.weapon, 6);
    if (!packed) {
      // Move a spare opponent into reach, keeping the real street HUD and drop.
      await page.evaluate(() => {
        const { g } = window.stage;
        const a = g.actors[2];
        const p = g.player;
        Object.assign(a, { x: p.x + 1.8, z: p.z, y: p.y, hp: 600, max: 600, cooldown: 5, elite: 0 });
        g.yaw = Math.PI / 2;
        p.yaw = g.yaw;
        g.lock = 2;
      });
      await step(64);
      await press('c');
      const until = async (count, remaining = 28) => {
        if (!remaining) throw Error(`Missed hit ${count}`);
        await step(28);
        const s = await state();
        if (s.held.hits !== count) return until(count, remaining - 1);
      };
      await until(2);
      assert((await page.locator('body').innerText()).includes('◆◆'));
      await snap('loot47-charged');
      await until(3);
      await step(46);
      const floats = await page.locator('.float').allTextContents();
      assert(floats.includes('响雷 +28'));
      assert((await page.locator('.enemy').allTextContents()).some((line) => line.includes('❄')));
      await snap('loot47-thunder');
      await step(1200);
      assert.equal(await page.evaluate(() => window.stage.v().effects.length), 0);
      const summary = (await state()).benefits;
      assert(summary.damage > 28 && summary.ice === 1);
      await press('Tab');
      await snap('loot47-ledger');
      assert((await page.locator('.findYield').innerText()).includes(String(summary.damage)));
      await press('Tab');
    }
    await press('Escape');
    await click('#retire');
    await click('#retire');
    if (!packed) {
      await snap('loot47-receipt');
      assert((await page.locator('.findYield').innerText()).includes('额外伤害'));
    }
    await click('#title');
    await click('#hunt');
    await click('#spar');
    await step(60);
    await press('g');
    const testWeapon = async (weapon) => {
      await press(String(weapon + 1));
      await step(42);
      assert.equal((await state()).player.weapon, weapon);
      await page.keyboard.down('w');
      await step(775);
      await page.keyboard.up('w');
      const before = (await state()).practice.damage;
      await press('c');
      await step([171, 298, 345][weapon - 6]);
      await step(57);
      await snap(`loot47-practice${weapon}`);
      await step(1500);
      assert.equal((await state()).practice.damage - before, [83, 56, 88][weapon - 6]);
    };
    await testWeapon(6);
    await testWeapon(7);
    await testWeapon(8);
    await press('Escape');
    await click('#endPractice');
    await press('Escape');
    await click('#base');
    await step(245);
    assert.equal((await state()).mode, 'house');
    await snap('loot47-home');
    await press('b');
    await click('[data-tab="2"]');
    await snap('loot47-desk');
    await click('#outfitter');
    await click('[data-look="2"]');
    await click('[data-coat="2"]');
    await click('[data-fit="apply"]');
    assert.equal((await state()).mode, 'base');
    await click('#house');
    await step(166);
    await snap('loot47-rewear');
    assert.equal((await state()).appearance, '脆鲨人');
    console.log('PASS public route codes, case, bag, two slots, skills, practice, home');
  },
  'play',
  1366,
  768,
);
