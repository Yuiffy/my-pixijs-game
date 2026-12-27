// Test the current source with the offline assets. No production debug hooks.
const { verify } = require('./verify.cjs');

process.env.FIXED = '49';
process.env.OSHI_BUILD = 'play';
require('./fixture.cjs')('dinner49', 'window.stage.house=()=>house;');

const jobs = {
  sui: '休息',
  shiori: '休息',
  rhea: '休息',
  nana: '采矿',
  mofu: '厨师',
  nagisa: '制造',
  'sui-cat': '冶炼',
  mizuki: '医务',
};
const mode = process.argv[2] || 'chef';
if (mode === 'mascot') {
  jobs.otter = '厨师';
  jobs.mofu = '休息';
}
verify(
  async ({ page, state, step, snap, assert }) => {
    const save = {
      owned: Object.keys(jobs),
      runs: 4,
      room: 2,
      autoTeam: false,
      jobs,
      homeTech: { loft: 1, wc: 1, kitchen: 1, dining: 1, microwave: 1 },
    };
    if (mode === 'basic') Object.assign(save, { owned: ['sui', 'mofu'], jobs: { sui: '采矿', mofu: '厨师' }, room: 0, homeTech: {} });
    await page.evaluate((s) => localStorage.setItem('oshi.wuxing.1', JSON.stringify(s)), save);
    await page.reload();
    await page.waitForSelector('#base');
    await page.click('#base');
    await step(82);
    await page.waitForFunction(() => !JSON.parse(window.render_game_to_text()).loading);
    await step(91);
    await page.locator('#passage.leaving').waitFor({ state: 'hidden' });
    assert.equal((await state()).mode, 'house');
    const track = async (duration, until, quantity = 0) => page.evaluate(
        ({ seconds, target, complete }) => {
          const h = window.stage.house();
          const events = [];
          const people = () => [...h.staff.values()].map((w) => [
              w.actor.role,
              w.job,
              w.visit?.id,
              w.route.length,
              +w.actor.x.toFixed(2),
              +w.actor.z.toFixed(2),
              w.manual,
              w.slot,
            ]);
          let key = '';
          for (let i = 0; i < seconds * 30; i++) {
            h.tick(1 / 30);
            if (i % 3) continue;
            const d = h.dinner.text();
            const lines = d.queue?.map((g) => g.role + g.beat);
            const stalls = d.queue?.filter((g) => g.beat === '使用隔间' || g.beat === '进隔间').map((g) => g.stall);
            if (stalls && stalls.length !== new Set(stalls).size) throw Error('double booking');
            const current = [d.task, d.delivered, lines?.join(' '), d.returned].join(' ');
            if (key !== current) {
              events.push([+h.time.toFixed(1), current]);
              key = current;
            }
            if (target === 'deliver' && d.receiving.some((g) => g.elapsed >= complete && g.elapsed < complete + 0.2)) break;
            if (target === 'tray' && d.orders?.length && !d.receiving.length) break;
            if (
              target === 'wait' &&
              d.queue?.filter((g) => g.beat === '排队' && h.staff.get(g.role).route.length === 0).length >= complete
            ) break;
            if (target === 'toilet' && d.queue?.filter((g) => g.beat === '使用隔间').length >= complete) break;
            if (target === 'finish' && !d.queue) break;
          }
          return { events, result: h.dinner.text(), people: people() };
        },
        { seconds: duration, target: until, complete: quantity },
      );
    const shot = async (name, px, pz, turn, tilt = 0.2) => {
      if (px !== undefined) await page.evaluate(
          ([x, z, yaw, pitch]) => {
            const h = window.stage.house();
            h.using = undefined;
            Object.assign(h.player, { x, z, y: 0, yaw });
            Object.assign(h.g, { yaw, pitch });
          },
          [px, pz, turn, tilt],
        );
      await step(74);
      await snap(`dinner49-${mode === 'mascot' ? 'otter-' : ''}${name}`);
    };
    if (mode === 'basic') {
      const first = await track(3);
      assert.equal(first.result.chef, 'mofu');
      assert.equal(first.people.find((p) => p[0] === 'mofu')[2], 'homeCook');
      assert.equal(await page.evaluate(() => window.stage.house().dinner.canSpice), false);
      const second = await track(58);
      console.log('basic', second.events);
      assert(second.result.delivered > 0);
      return;
    }
    if (mode === 'story') {
      // Ensure two diners can chat without player interaction. A player
      // placing a new order at the table may also answer the sole guest.
      const host = await page.evaluate(() => {
        const h = window.stage.house();
        const place = (role, id, food) => {
          const w = h.staff.get(role);
          h.dismiss(w);
          h.restAt(
            w,
            h.choices.find((o) => o.id === id),
            75,
            true,
          );
          w.visit.dish = food;
          w.manual = false;
        };
        place('sui', 'dine2', 6);
        place('shiori', 'dine1', 2);
        return h.g.save.jobs.sui;
      });
      assert.equal(host, '休息');
      await track(4.1);
      const lines = () => page.evaluate(() => {
          const h = window.stage.house();
          const pair = ['sui', 'shiori'].map((r) => h.dinner.speech(h.staff.get(r)));
          return [...pair, h.ttl > 0 ? h.msg : ''];
        });
      const first = await lines();
      const story = (await state()).house.dinner.conversation;
      assert.equal(story?.host, 'sui');
      assert.equal(story?.guest, 'shiori');
      assert.equal(story?.dish, 6);
      assert(first[0].includes('外卖'));
      await shot('story', 41.29, 2.04, 1.69);
      await track(3.2);
      const second = await lines();
      assert(second[1].includes('可乐'));
      await track(3.1);
      const third = await lines();
      assert(third[0].includes('快乐'));
      await track(3);
      await page.evaluate(() => {
        const h = window.stage.house();
        const seat = h.choices.find((q) => q.id === 'dine0');
        h.dismiss(h.staff.get('shiori'));
        Object.assign(h.player, { x: seat.x, z: seat.z, y: 0, yaw: seat.yaw });
        Object.assign(h.g, { yaw: seat.yaw, pitch: 0.24 });
        h.useSpot(seat);
        h.serve(1);
      });
      await track(4);
      await shot('dialog');
      const question = await lines();
      await track(3);
      const answer = await lines();
      assert(question[0].includes('蛋挞'));
      assert(answer[2].includes('酥皮'));
      console.log('story', first, second, third, question, answer);
      return;
    }
    if (mode === 'chef' || mode === 'interrupt' || mode === 'mascot') {
      const prep = await track(4);
      assert.equal(prep.result.task, '准备工作餐');
      await shot('stove', 42.51, 4.43, 2.18);
      const tray = await track(14, 'tray');
      assert(tray.result.orders?.length);
      await step(1454);
      await shot('tray', 41.64, 3.51, 1.85, 0.13);
      const delivery = await track(42, 'deliver', 0.88);
      console.log('handoff', delivery.result.receiving);
      const person = delivery.people.find((p) => p[0] === delivery.result.receiving[0]?.role);
      assert(person);
      if (mode === 'interrupt') {
        const result = await page.evaluate(() => {
          const h = window.stage.house();
          const w = h.staff.get('mofu');
          h.dismiss(w);
          return [w.manual, h.dinner.has(w), w.puppet.root.getObjectByName('dinner-tray').visible, h.dinner.text()];
        });
        assert.deepEqual(result.slice(0, 3), [false, false, false]);
        assert.equal(result[3].receiving.length, 0);
        assert.equal(result[3].delivered, 0);
        const resumed = await track(83);
        console.log('interrupted', result, 'resumed', resumed.events);
        assert(resumed.result.delivered > 0);
        return;
      }
      const [, , , , x, z] = person;
      await shot('pass', x + 1.71, z + 1.37, -0.63, 0.17);
      await step(1430);
      await shot('eat');
      const done = await track(95);
      console.log('shift', done.events);
      assert(done.result.delivered >= 2);
      return;
    }
    await page.evaluate(() => {
      const h = window.stage.house();
      const seat = h.choices.find((q) => q.id === 'dine0');
      for (const w of h.staff.values()) if (w.visit?.act === 'dine') h.dismiss(w);
      Object.assign(h.player, { x: seat.x, z: seat.z, y: 0, yaw: seat.yaw });
      Object.assign(h.g, { yaw: seat.yaw, pitch: 0.24 });
    });
    await step(107);
    const press = (s) => page.keyboard.press(s);
    const click = (s) => page.click(s, { timeout: 3000 });
    await press('f');
    await step(248);
    assert.equal((await state()).house.action, 'dine0');
    await press('e');
    await click('[data-dish="3"]');
    await page.setViewportSize({ width: 960, height: 540 });
    await snap('dinner49-menu');
    await page.setViewportSize({ width: 1366, height: 768 });
    const invite = async (role) => {
      const sel = `[data-joinmeal="${role}"]`;
      if (await page.locator(sel).count()) await click(sel);
    };
    await invite('sui');
    await invite('rhea');
    await invite('shiori');
    await page.check('[data-chilli]', { timeout: 3000 });
    await click('[data-mealapply]');
    await step(134);
    const d = (await state()).house.dinner;
    console.log('invite', d);
    assert(d.spicy && d.queue.length > 1);
    await track(18.9);
    await shot('taste');
    await press('f');
    await step(83);
    const wait = await track(60, 'wait', 3);
    console.log('wait', wait.events);
    await step(1330);
    await shot('queue', 41.21, -2.91, 2.09, 0.22);
    const use = await track(30, 'toilet', 2);
    console.log('use', use.events);
    await shot('wc', 43.14, -1.26, -0.35, 0.22);
    if (mode === 'dismiss') {
      const interrupted = await page.evaluate(() => {
        const h = window.stage.house();
        const w = h.staff.get(h.dinner.text().queue.find((g) => g.beat === '排队').role);
        h.dismiss(w);
        return [h.dinner.has(w), w.puppet.root.getObjectByName('reaction-face').visible, w.manual];
      });
      assert.deepEqual(interrupted, [false, false, false]);
    }
    const done = await track(60, 'finish');
    console.log('end', done.events);
    assert.equal(use.result.queue?.filter((g) => g.beat === '使用隔间').length, 2);
    assert.equal(done.result.returned, d.queue.length - Number(mode === 'dismiss'));
    assert(!done.result.spicy && done.result.wait > 0);
    assert((await track(4)).people.every((p) => !p[6] || p[1] === '厨师'));
  },
  'play',
  1366,
  768,
);
