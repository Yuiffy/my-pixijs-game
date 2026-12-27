// Optional offline acceptance test. No fixture or simulation imports. Use the
// rendered HUD arrow and regular controls, never a path from the navigation mesh.
process.env.FIXED = '36';
const { verify } = require('./verify.cjs');
const packaged = process.argv.includes('--portable');
const lines = [
  ['五星广场', '五星美食街', '五星街弯道', '公园路', '金鱼巷'],
  ['新华书店', '骑楼里', '东门城楼', '客运码头', '柳江大桥', 'E · 龙城路桥头', 'E 口地下街', 'D 口街面'],
  ['人民广场','柳州文化艺术中心','广场路天桥','地王 · 步步高','柳州博物馆'],
  ['五星美食街','影城穿廊','罗池路口','罗池路东一巷','巷口转角','东门门洞','东门城楼','文惠桥北端','亲水步道'],
  ['五星广场','解放南路','曙光中路','沿江小巷','江堤','客运码头'],
  ['中山中路东侧','人防地下街','龙城地下街南区','公园路口','五一路口','龙城地下街西区','龙城地下街东区','解放南路北口'],
  ['东篱田居', '好特电玩', '带宝螺蛳粉', '银菲女仆咖啡厅', '看看书店'],
];
verify(
  async ({ page, step, state, snap, assert }) => {
    await page.context().setOffline(true);
    await page.reload();
    await page.waitForSelector('#roam', { timeout: 20000 });
    const press = (key) => page.keyboard.press(key);
    const before = await page.evaluate(() => JSON.stringify(localStorage));
    for (const [i, stops] of lines.entries()) {
      const only=process.argv.find(a=>a.startsWith('--walk='));
      if(only && i!==Number(only.slice(7)))continue;
      await page.click('#roam');
      await step(200);
      await press('m');
      await page.click('[data-stroll="' + i + '"]');
      await step(200);
      const seen = [];
      const directions = new Set();
      await page.keyboard.down('w');
      for (let n = 0; n < 2600; n += 10) {
        const s = await state();
        assert(s.locked && s.roaming && s.mode === 'raid');
        if (!s.focus) break;
        const batch = await page.evaluate(async (speed) => {
          const names = [];
          const headings = [];
          for (let k = 0; k < 10; k++) {
            const arrow = document.querySelector('#center b');
            const turn = arrow?.style.transform.match(/rotate\(([-.0-9]+)deg\)/);
            if (!turn) break;
            const text = arrow.parentElement.textContent;
            const grade = text.match(/(上楼|下楼|上坡|下坡) · /);
            if(grade)headings.push(grade[1]);
            names.push(
              text
                .replace(/^↑\s*/, '')
                .replace(/^(?:上楼|下楼|上坡|下坡) · /, '')
                .replace(/\s+\d+ m$/, ''),
            );
            window.turnOshi((Number(turn[1]) * Math.PI) / (180 * 0.0026 * speed));
            await window.advanceTime(100);
          }
          return {names,headings};
        }, s.mouse.sensitivity);
        for(const heading of batch.headings)directions.add(heading);
        if (!batch.names.length) {
          const center = await page.locator('#center').textContent();
          assert.fail('No HUD heading for ' + s.focus.name + ' at ' + [s.player.x, s.player.z, s.player.y] + ' ' + center);
        }
        for (const target of batch.names)
          if (!seen.includes(target)) {
            console.log(i, n / 10, target);
            seen.push(target);
            await snap('guided' + i + '_' + seen.length);
          }
      }
      await page.keyboard.up('w');
      const end = await state();
      console.log('Finished', i, end.time, end.player.x, end.player.z, end.player.y);
      assert.equal(end.focus, null);
      assert.equal(end.player.y, [3,4,6].includes(i)?-6:0);
      assert.deepEqual(seen, stops);
      if(i===4){
        assert.deepEqual([...directions],['下坡']);
        assert.equal(end.player.altitude,-11.64);
        await press('m');
        assert.equal(await page.locator('.mapHeight span').textContent(),'比五星雕塑低 11.6 m');
        await snap('guidedHeight');
        await press('m');
      }
      assert(Math.abs(end.player.z - [-111,111,-195,104.98,151.3,-111,-134.16][i]) < 2.5);
      await snap('guidedEnd' + i);
      await press('Escape');
      await page.click('#endRoam');
      assert.equal((await state()).mode, 'title');
    }
    assert.equal(await page.evaluate(() => JSON.stringify(localStorage)), before);
  },
  packaged ? '../../tmp/oshi/portable/play' : 'dev',
  1366,
  768,
);
