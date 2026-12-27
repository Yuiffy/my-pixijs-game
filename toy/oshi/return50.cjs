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
        await tick(100);
        await page.keyboard.up('w');
        await page.keyboard.up('Shift');
        await step(100);
        assert(until(await state()));
      }

      const tag = legacy ? 'return50Old' : 'return50New';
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
      const end = await state();
      assert.equal(end.mode, 'result');
      assert.equal(end.reason, '成功撤离');
      const receipt = await text('overlay');
      assert(receipt.includes('45 矿石已入库。'));
      assert.equal(receipt.includes('回出租屋按 B 看库存，选「战备」换补给。'), !legacy);
      assert(!receipt.includes('首位住客会自动开始采矿'));
      const { bank } = end.save;
      const income = end.save.produced - initial.produced;
      assert.equal(bank, initial.bank + 45 + income);
      assert.equal(end.save.wins, initial.wins + 1);
      assert.equal(end.save.history[0].code, code);
      assert.equal(end.save.history[0].ore, 45);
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
      await click('#launch');
      await step(360);
      const again = await state();
      assert.equal(again.mode, 'raid');
      assert.deepEqual(again.tasted, []);
      assert.equal(again.player.bag, 0);
      assert.equal(again.player.ration, 1);
      assert.equal(again.save.bank, bank + again.save.produced - end.save.produced);
      assert.equal(again.save.runs, initial.runs + 2);
      await snap(`${tag}Again`);

      await page.reload();
      await page.waitForSelector('#routes');
      const reload = (await state()).save;
      assert.equal(reload.bank, again.save.bank);
      assert.equal(reload.ration, 1);
      assert.deepEqual(reload.owned, initial.owned);
      if (legacy) assert.equal(reload.history[1].code, older.history[0].code);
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
      console.log('Ledger', tag, spawn, code, { carried: 45, income, bank, seconds: end.time });
    },
    file,
    1366,
    768,
  );
});
