const sequential = require('./serial.cjs');
// Optional offline acceptance test. No fixture or simulation imports. Use the
// rendered HUD arrow and regular controls, never a path from the navigation mesh.
process.env.FIXED = '36';
const { verify } = require('./verify.cjs');

const capture = (name) => (process.env.OSHI_CAPTURE ? `${process.env.OSHI_CAPTURE}/${name}` : name);
const packaged = process.argv.includes('--portable');
const lines = [
  ['五星广场', '五星美食街', '五星街弯道', '公园路', '金鱼巷'],
  ['新华书店', '骑楼里', '东门城楼', '客运码头', '柳江大桥', 'E · 龙城路桥头', 'E 口地下街', 'D 口街面'],
  ['人民广场', '柳州文化艺术中心', '广场路天桥', '地王 · 步步高', '柳州博物馆'],
  ['五星美食街', '影城穿廊', '罗池路口', '罗池路东一巷', '巷口转角', '东门门洞', '东门城楼', '文惠桥北端', '亲水步道'],
  ['五星广场', '解放南路', '曙光中路', '沿江小巷', '江堤', '客运码头'],
  [
    '中山中路东侧',
    '人防地下街',
    '龙城地下街南区',
    '公园路口',
    '五一路口',
    '龙城地下街西区',
    '龙城地下街东区',
    '解放南路北口',
  ],
  ['东篱田居', '好特电玩', '带宝螺蛳粉', '银菲女仆咖啡厅', '看看书店'],
  ['柳侯公园', '林间高地', '柳湖廊桥', '柳湖东岸', '清风桥', '罗池', '柳侯祠'],
  ['豆花与芝麻糊', '豆粉馍与汤圆', '青云黑子米粉', '螺之神韵', '青云菜市', '曙光西路'],
  ['老潘广州风味面食', '18小时面包屋', '影城穿廊', '美意的茶', '联华印刷厂旧址', '旧址二楼', '前厅窗边'],
  ['风情港夜市', '夜市套圈', '观江平台西坡', '观江平台', '江堤东阶', '水上喷泉'],
  ['工贸大厦', '西侧楼梯', '工贸二层', '工贸楼顶花园', '天台连桥', '天台金库'],
  ['酒店西梯', '花园楼梯', '酒店天台', '楼顶票亭', '城楼北面', '城门外', '东门城楼', '江边石阶', '水上喷泉', '东栈桥', '水上巴士'],
];
verify(
  async ({ page, step, state, snap, assert }) => {
    await page.context().setOffline(true);
    await page.reload();
    await page.waitForSelector('#roam', { timeout: process.env.OSHI_SOFTWARE === '1' ? 90000 : 20000 });
    const press = (key) => page.keyboard.press(key);
    const before = await page.evaluate(() => JSON.stringify(localStorage));
    await sequential(lines, async (stops, i) => {
      const only = process.argv.find((a) => a.startsWith('--walk='));
      if (only && i !== Number(only.slice(7))) return;
      await page.click('#roam');
      await step(200);
      await press('m');
      if (i === 12) {
        assert.equal(await page.locator('.strolls button').first().getAttribute('data-stroll'), '12');
        await snap(capture('guidedWelcoming'));
      }
      await page.click(`[data-stroll="${i}"]`);
      await step(200);
      const seen = [];
      const directions = new Set();
      await page.keyboard.down('w');
      async function walkStep(n) {
        if (n >= 2600) return;
        const s = await state();
        assert(s.locked && s.roaming && s.mode === 'raid');
        if (!s.focus) return;
        const batch = await page.evaluate(async (speed) => {
          const names = [];
          const headings = [];
          async function tick(k) {
            if (k >= 10) return;
            const arrow = document.querySelector('#center b');
            const turn = arrow?.style.transform.match(/rotate\(([-.0-9]+)deg\)/);
            if (!turn) return;
            const text = arrow.parentElement.textContent;
            const grade = text.match(/(上楼|下楼|上坡|下坡|上桥|下桥) · /);
            if (grade) headings.push(grade[1]);
            names.push(
              text
                .replace(/^↑\s*/, '')
                .replace(/^(?:\d+ m 后)?(?:上楼|下楼|上坡|下坡|上桥|下桥) · /, '')
                .replace(/\s+\d+ m$/, ''),
            );
            window.turnOshi((Number(turn[1]) * Math.PI) / (180 * 0.0026 * speed));
            await window.advanceTime(100);
            await tick(k + 1);
          }
          await tick(0);
          return { names, headings };
        }, s.mouse.sensitivity);
        for (const heading of batch.headings) directions.add(heading);
        if (!batch.names.length) {
          const center = await page.locator('#center').textContent();
          assert.fail(
            `No HUD heading for ${s.focus.name} at ${[s.player.x, s.player.z, s.player.y]} ${center}`,
          );
        }
        await sequential(batch.names, async (target) => {
          if (!seen.includes(target)) {
            console.log(i, n / 10, target);
            seen.push(target);
            await snap(capture(`guided${i}_${seen.length}`));
          }
        });
        await walkStep(n + 10);
      }
      await walkStep(0);
      await page.keyboard.up('w');
      const end = await state();
      console.log('Finished', i, end.time, end.player.x, end.player.z, end.player.y);
      assert.equal(end.focus, null);
      assert.equal(end.player.y, [3, 4, 6, 10, 12].includes(i) ? -6 : i === 9 ? 4.5 : i === 11 ? 9 : 0);
      assert.deepEqual(seen, stops);
      if (i === 1) {
        assert(directions.has('上桥'), 'missing bridge approach');
        assert(directions.has('下桥'), 'missing bridge return to street');
      }
      if (i === 4) {
        assert.deepEqual([...directions], ['下坡']);
        assert.equal(end.player.altitude, -11.64);
        await press('m');
        assert.equal(await page.locator('.mapHeight span').textContent(), '比五星雕塑低 11.6 m');
        await snap(capture('guidedHeight'));
        await press('m');
      }
      assert(
        Math.abs(end.player.z - [-111, 111, -195, 104.98, 151.3, -111, -134.16, -116, 84, -29.288, 150, -28, 173][i]) < 2.5,
      );
      if (i === 12) {
        assert(directions.has('上楼') && directions.has('下楼'));
        await page.evaluate(() => {
          const s = JSON.parse(window.render_game_to_text());
          const heading = Math.atan2(-s.player.x, s.player.z - 181);
          window.turnOshi((heading - s.yaw) / 0.0026, (0.021 - s.pitch) / 0.0023);
        });
        await step(18300);
        const arrived = await state();
        assert(arrived.roaming && !arrived.boat.called && !arrived.boat.boarding);
        assert.equal(arrived.mode, 'raid');
      }
      await snap(capture(`guidedEnd${i}`));
      if (i === 12) {
        const berthed = await state();
        assert.equal(berthed.prompt, '登船夜游');
        const pos = (s) => [s.player.x, s.player.y, s.player.z];
        await press('e');
        await step(2000);
        await snap(capture('guidedAisle'));
        const visit = await state();
        assert.equal(visit.prompt, '回到码头');
        assert(!(await page.locator('#radar').isVisible()));
        await press('m');
        assert.equal((await state()).mode, 'raid');
        await press('p');
        await sequential([
          [2500, 'Cabin'],
          [13000, 'Jets'],
          [7000, 'Town'],
          [7000, 'Bridge'],
        ], async ([ms, name]) => {
          await step(ms);
          assert.deepEqual(pos(await state()), pos(berthed));
          await snap(capture(`guided${name}`));
        });
        await page.evaluate((s) => window.turnOshi(Math.PI / (0.0026 * s), 51), visit.mouse.sensitivity);
        await step(900);
        await snap(capture('guidedSeats'));
        await press('p');
        await step(14000);
        assert.equal(await page.locator('#center').textContent(), '船已靠岸');
        await snap(capture('guidedLanding'));
        await press('e');
        await step(850);
        await page.waitForTimeout(440);
        const exit = await state();
        assert.deepEqual(pos(exit), pos(berthed));
        assert.equal(exit.prompt, '登船夜游');
        assert.equal(exit.yaw, berthed.yaw);
        assert.equal(exit.pitch, berthed.pitch);
        assert(await page.locator('#radar').isVisible());
        await snap(capture('guidedPier'));
      }
      await press('Escape');
      await page.click('#endRoam');
      assert.equal((await state()).mode, 'title');
    });
    assert.equal(await page.evaluate(() => JSON.stringify(localStorage)), before);
  },
  packaged ? '../../tmp/oshi/portable/play' : 'dev',
  1366,
  768,
);
