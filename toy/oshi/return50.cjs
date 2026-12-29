// No fixture hooks or position writes. Run with --portable against the unzipped build.
process.env.FIXED = '6';
const { verify } = require('./verify.cjs');
const serial = require('./serial.cjs');

// Save fields from a successful pre-pantry session. Deliberately omit the
// newer keys so the test exercises defaults, migration and the earlier ticket.
const older = {
  version: 2,
  runs: 1,
  wins: 1,
  bank: 104,
  alloy: 3,
  produced: 4,
  best: 100,
  owned: ['sui'],
  jobs: { sui: '采矿' },
  support: 'sui',
  lastHome: 'sui',
  worker: 'sui',
  orders: [1],
  arrivals: [1],
  totalCaptures: 1,
  progress: [0, 0.18, 0, 0, 0, 0, 0, 0],
  history: [{ code: 'WX-0000014-000005H', won: true, paid: true, captured: 'sui', ore: 100, seconds: 15.76 }],
};
const storage = 'oshi.wuxing.1';
const file = process.argv.includes('--portable') ? '../../tmp/oshi/portable/play' : 'dev';
serial([false, true], (legacy) => {
  return verify(
    async ({ page, state, step, snap, assert }) => {
      const press = (key) => page.keyboard.press(key);
      const click = (sel) => page.click(sel, { timeout: 4500 });
      const text = (id) => page.locator(`#${id}`).innerText();
      const saved = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), storage);
      await page.context().setOffline(true);

      // Follow the actual arrow until it hands over to E. The visible ore box in
      // the lane is the only unmarked destination. There is no nav mesh in the test.
      async function walk(until, box) {
        await page.keyboard.down('w');
        await page.keyboard.down('Shift');
        async function tick(n) {
          const s = await state();
          assert(s.mode === 'raid' && s.locked);
          if (until(s)) return;
          assert(
            n > 0 && (box || s.focus),
            JSON.stringify([s.time, s.prompt, s.focus, s.player.x, s.player.z]),
          );
          const q = box || s.focus;
          const dx = q.x - s.player.x;
          const dz = q.z - s.player.z;
          const angle = box ? Math.atan2(dx, -dz) - s.yaw : null;
          const turned = await page.evaluate(
            ([speed, target]) => {
              const arrow = document
                .querySelector('#center b')
                ?.style.transform.match(/rotate\(([-.0-9]+)deg\)/);
              if (target === null && !arrow) return false;
              const r = target ?? (Number(arrow[1]) * Math.PI) / 180;
              window.turnOshi(Math.atan2(Math.sin(r), Math.cos(r)) / (0.0026 * speed));
              return true;
            },
            [s.mouse.sensitivity, angle],
          );
          assert(turned);
          await step(Math.hypot(dx, dz) < 4 ? 75 : 145);
          await tick(n - 1);
        }
        await tick(rush ? 300 : 100);
        await page.keyboard.up('w');
        await page.keyboard.up('Shift');
        await step(100);
        assert(until(await state()));
      }

      const rush = process.argv.includes('--express');
      const loss = process.argv.includes('--loss');
      const tag = (rush ? 'rush55' : loss ? 'loss55' : 'return55') + (legacy ? 'Old' : 'New');
      const code = legacy ? 'WX-0000006-E13WU1S0M' : 'WX-0000006-0000014';
      const spawn = legacy ? '青云菜市' : '风情港内街';
      if (legacy) {
        await page.evaluate(([key, data]) => localStorage.setItem(key, JSON.stringify(data)), [storage, older]);
        await page.reload();
        await page.waitForSelector('#launch');
      }
      await step(120);
      const initial = (await state()).save;
      assert.equal(initial.bank, legacy ? 104 : 0);
      assert.equal(initial.ration, 0);
      await click('#pantry');
      await click('[data-dish="1"]');
      await click('[data-mealapply]');
      assert.equal((await saved()).ration, 1);
      await click('#launch');
      await step(450);
      const start = await state();
      assert.equal(start.ticket, code);
      assert.equal(await text('area'), spawn);
      assert.equal(start.player.ration, 1);
      assert((await text('mission')).includes(start.objective.name));
      await snap(`${tag}Start`);

      const eat = async (i, dish) => {
        await press('m');
        await click('[data-bites]');
        await click(`[data-taste="${i}"]`);
        await press('m');
        await step(60);
        await walk((s) => s.prompt.includes(dish));
        const arrived = await state();
        assert.equal(arrived.focus, null);
        assert.equal(await text('area'), '青云路');
        const distance = (await text('center')).match(/中山中路西段\s+(\d+) m/);
        assert(distance && Math.abs(Number(distance[1]) - (i === 2 ? 57 : 43)) < 3);
        await snap(`${tag}Dish${i}`);
        await press('e');
        await step(1780);
        const after = await state();
        assert(after.tasted.includes(i));
        assert.equal(after.player.med, start.player.med);
      };

      await eat(2, '叉烧粉');
      await walk((s) => s.prompt.includes('稀有矿芯'), { x: -112, z: 48 });
      await press('e');
      await step(200);
      assert.equal((await state()).player.bag, 45);
      if (rush) {
        await press('m');
        await snap(`${tag}Choice`);
        await click('[data-delivery]');
        await step(180);
        const dest = (await state()).focus;
        console.log('Destination', dest);
        assert(dest && dest.name !== '中山中路西段');
        await walk((s) => s.prompt.includes('加急交货'));
        await press('e');
        await step(400);
        assert.match(await text('prompt'), /守住撤离点.*8/);
        await snap(`${tag}Hold`);
        await step(9100);
      } else if (loss) {
        await press('Escape');
        await click('#retire');
        await click('#retire');
      } else {
        await eat(1, '冰豆花');
        await press('n');
        await step(180);
        assert.equal((await state()).focus.name, '中山中路西段');
        assert.match(await text('mission'), /绿圈.*撤离/);
        await press('n');
        await step(160);
        assert.equal((await state()).focus, null);
        assert((await text('mission')).includes(start.objective.name));
        await press('n');
        await step(180);
        await walk((s) => s.prompt.includes('呼叫撤离'));
        await press('e');
        await step(700);
        assert.match(await text('prompt'), /守住撤离点/);
        assert.match(await text('mission'), /绿圈.*45 矿石/);
        assert.match(await text('center'), /中山中路西段.*撤离中/);
        await snap(`${tag}Hold`);
        await step(6200);
      }
      const end = await state();
      assert.equal(end.mode, 'result');
      const receipt = await text('overlay');
      const carried = loss ? 0 : rush ? 70 : 45;
      if (loss) {
        assert(receipt.includes('遗失 45 矿石。已入库的矿石不受影响。'));
      } else {
        assert.equal(end.reason, '成功撤离');
        if (rush) {
          assert(receipt.includes('70 矿石、1 合金已入库。'), receipt);
          assert(receipt.includes('已含加急奖励'));
        } else assert(receipt.includes('45 矿石已入库。'));
      }
      assert.equal(receipt.includes('回出租屋按 B 看库存，选「战备」换补给。'), !legacy && !loss && !rush);
      assert(!receipt.includes('首位住客会自动开始采矿'));
      const { bank } = end.save;
      const income = end.save.produced - initial.produced;
      assert.equal(bank, initial.bank + carried + income);
      assert.equal(end.save.wins, initial.wins + Number(!loss));
      assert.equal(end.save.history[0].code, code);
      assert.equal(end.save.history[0].ore, carried);
      assert.equal((await saved()).bank, bank);
      await snap(`${tag}Result`);

      await click('#base');
      await step(800);
      assert.equal((await state()).mode, 'house');
      await press('b');
      await click('[data-tab="2"]');
      const home = (await state()).save;
      assert.equal(+(await text('bankValue')), home.bank);
      assert.equal(home.bank, bank + home.produced - end.save.produced);
      assert.match(await text('pantry'), /蛋挞/);
      await snap(`${tag}Home`);
      if (rush) {
        await click('[data-tab="0"]');
        await click('[data-buy="gear"]');
        await snap(`${tag}Gear`);
        assert.match(await text('overlay'), /下次出击生命 \+9/);
        assert.equal((await saved()).level, 1);
      }
      await click('#launch');
      await step(360);
      const again = await state();
      assert.equal(again.mode, 'raid');
      assert.deepEqual(again.tasted, []);
      assert.equal(again.player.bag, 0);
      assert.equal(again.player.ration, 1);
      assert.equal(again.player.max, start.player.max + (rush ? 9 : 0));
      assert.equal(again.save.bank, bank - (rush ? 50 : 0) + again.save.produced - end.save.produced);
      assert.equal(again.save.runs, initial.runs + 2);
      await snap(`${tag}Again`);

      if (rush) {
        await press('Escape');
        await click('#retire');
        await click('#retire');
        assert.equal((await state()).mode, 'result');
        assert.match(await text('overlay'), /没有损失矿石/);
      }
      await page.reload();
      await page.waitForSelector('#routes');
      const reload = (await state()).save;
      assert.equal(reload.bank, again.save.bank);
      assert.equal(reload.ration, 1);
      assert.deepEqual(reload.owned, initial.owned);
      if (legacy) assert.equal(reload.history[rush ? 2 : 1].code, older.history[0].code);
      await click('#routes');
      await page.fill('#routeInput', code);
      assert((await text('routeMsg')).includes(spawn));
      await click('#customStart');
      await step(450);
      const replay = await state();
      assert.equal(replay.ticket, code);
      assert.equal(await text('area'), spawn);
      assert.deepEqual(replay.doors, start.doors);
      assert.deepEqual(replay.objective, start.objective);
      assert.deepEqual(replay.loot, start.loot);
      if (rush && !legacy) {
        await press('Escape');
        await click('#retire');
        await click('#retire');
        await click('#title');
        await click('#routes');
        await page.fill('#routeInput', 'WX-0000007-0000015');
        await click('#customStart');
        await step(450);
        assert.equal(await text('area'), '东街口');
        await walk((s) => s.prompt.includes('稀有矿芯'), { x: 21, z: 6 });
        await press('e');
        await step(200);
        assert.equal((await state()).player.bag, 45);
        await press('m');
        await snap('east55Choice');
        await click('[data-delivery]');
        await step(200);
        assert((await state()).focus);
        await press('n');
        await step(200);
        await walk((s) => s.prompt.includes('呼叫撤离'));
        await press('e');
        await step(6400);
        const ordinary = await state();
        assert.equal(ordinary.reason, '成功撤离');
        assert.equal(ordinary.save.history[0].ore, 45);
        await snap('east55Result');
        await click('#base');
        await step(700);
        assert.equal((await state()).mode, 'house');
      }
      console.log('Ledger', tag, spawn, code, { carried, income, bank, seconds: end.time });
    },
    file,
    1366,
    768,
  );
});
