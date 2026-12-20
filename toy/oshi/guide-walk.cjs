// Optional offline acceptance test. No fixture or simulation imports. Use the
// rendered HUD arrow and regular controls, never a path from the navigation mesh.
process.env.FIXED = '36';
const { verify } = require('./verify.cjs');
const packaged = process.argv.includes('--portable');
const lines = [
  ['五星广场', '步行街牌楼', '五星街弯道', '公园路', '金鱼巷'],
  ['新华书店', '骑楼里', '东门城楼', '客运码头', '柳江大桥', 'E · 龙城路桥头', 'E 口地下街', 'D 口街面'],
];
verify(
  async ({ page, step, state, snap, assert }) => {
    await page.context().setOffline(true);
    await page.reload();
    await page.waitForSelector('#roam', { timeout: 20000 });
    const press = (key) => page.keyboard.press(key);
    const before = await page.evaluate(() => JSON.stringify(localStorage));
    for (const [i, stops] of lines.entries()) {
      await page.click('#roam');
      await step(200);
      await press('m');
      await page.click('[data-stroll="' + i + '"]');
      await step(200);
      const seen = [];
      await page.keyboard.down('w');
      for (let n = 0; n < 2600; n += 10) {
        const s = await state();
        assert(s.locked && s.roaming && s.mode === 'raid');
        if (!s.focus) break;
        const batch = await page.evaluate(async (speed) => {
          const names = [];
          for (let k = 0; k < 10; k++) {
            const arrow = document.querySelector('#center b');
            const turn = arrow?.style.transform.match(/rotate\(([-.0-9]+)deg\)/);
            if (!turn) break;
            const text = arrow.parentElement.textContent;
            names.push(
              text
                .replace(/^↑\s*/, '')
                .replace(/^(?:上楼|下楼|上坡|下坡) · /, '')
                .replace(/\s+\d+ m$/, ''),
            );
            window.turnOshi((Number(turn[1]) * Math.PI) / (180 * 0.0026 * speed));
            await window.advanceTime(100);
          }
          return names;
        }, s.mouse.sensitivity);
        assert(batch.length, 'No HUD heading for ' + s.focus.name);
        for (const target of batch)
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
      assert.equal(end.player.y, 0);
      assert.deepEqual(seen, stops);
      assert(Math.abs(end.player.z - (i ? 111 : -111)) < 2.5);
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
