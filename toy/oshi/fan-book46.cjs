// Each case acts on the state left by the preceding case in one Chrome tab.
const inOrder = (cases, test) => cases.reduce((chain, value, i) => chain.then(() => test(value, i)), Promise.resolve());
const { verify } = require('./verify.cjs');

process.env.FIXED = '46';
const fixture = require('./fixture.cjs');

if (!process.argv.includes('--packed')) fixture('fan-book46');

verify(
  async ({ page, step, state, snap, assert }) => {
    await page.click('#archive');
    await page.click('#fanTab');
    const before = (await state()).save;
    const sentinel = await page.evaluate(() => localStorage.getItem('oshi.wuxing.1'));
    const names = ['脆鲨', '绿冻', '小博兔', '瑞世糖', '绒绒民', '旁汀生'];
    const ids = ['shark', 'jelly', 'bunny', 'bonbon', 'pup', 'sleuth'];
    const roles = ['nana', 'hazel', 'mizuki', 'rhea', 'mofu', 'nagisa'];
    const labels = ['海子姐', '灰泽满', '弥月', '瑞娅', '犬绒', '米米'];
    const portraits = page.locator('.fanGuide .supporter img');
    assert.equal(await portraits.count(), roles.length);
    await portraits.evaluateAll((images) => Promise.all(images.map((img) => img.decode())));
    await inOrder(labels, async (name, i) => {
      await page.locator('.fanGuide .supporter').nth(i).click();
      await page.waitForSelector('.dossier');
      assert((await page.locator('#accept').textContent()).includes(name));
      if (i % 2) await page.keyboard.press('Escape');
      else await page.click('#backTitle');
      await page.waitForSelector('#fanTab.selected');
    });
    await page.mouse.move(10, 10);
    await snap('fans46-menu');
    const count = await page.locator('[data-fan]').count();
    assert.equal(count, 6);
    await page.click('.specimen[data-preview="0"] canvas');
    await step(1);
    const preview = async () => (await state()).fanPreview;
    const initial = await preview();
    assert.equal(initial.kind, 'shark');
    await snap('fans46-look-shark');
    const rect = await page.locator('.fRotate').boundingBox();
    const x = rect.x + rect.width * 0.3;
    const y = rect.y + rect.height * 0.35;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 260, y + 72, { steps: 6 });
    await page.mouse.up();
    await step(10);
    assert(Math.abs((await preview()).yaw - initial.yaw) > 2);
    assert((await preview()).pitch > initial.pitch);
    await snap('fans46-rear-shark');
    await page.mouse.dblclick(x, y);
    await step(10);
    assert.equal((await preview()).yaw, initial.yaw);
    await page.click('[data-pose="1"]');
    await step(312);
    assert.equal((await preview()).pose, 1);
    await page.click('[data-pose="2"]');
    const moves = [
      ['fin', 'tail'],
      ['pudding', 'pip'],
      ['lob', 'glove'],
      ['pinwheel', 'sugarRush'],
      ['fetchOre', 'fetchOre'],
      ['cordon', 'lens'],
    ];
    await inOrder(ids, async (kind, i) => {
      if (i) await page.keyboard.press('ArrowRight');
      await step(483);
      const s = await preview();
      assert.equal(s.kind, kind);
      assert.equal(s.supporter, roles[i]);
      assert((await page.locator('.fNumber').textContent()).includes(labels[i]));
      assert.equal(s.tech, moves[i][0]);
      await snap(`fans46-show-${ids[i]}`);
      await step(2360);
      assert.equal((await preview()).tech, moves[i][1]);
    });
    await page.click('[data-step="1"]');
    assert.equal((await preview()).kind, 'shark');
    await page.keyboard.press('ArrowLeft');
    assert.equal((await preview()).kind, 'sleuth');
    await page.keyboard.press('Escape');
    assert.equal(await preview(), undefined);
    assert(await page.locator('#fanTab.selected').isVisible());
    await inOrder(ids, async (kind, i) => {
      if (i === 2) await page.click('.drill [data-preview="2"]');
      await page.click(`[data-fan="${i}"]`);
      await step(220);
      assert.equal(await preview(), undefined);
      const s = await state();
      assert.equal(s.practice.fan, kind);
      assert.equal(s.actors[0].model, ids[i]);
      assert.equal(s.actors[0].role, 'imp');
      assert.equal(s.actors[0].name, names[i]);
      assert.equal(s.mode, 'raid');
      await step([1650, 2280, 2310, 1910, 1560, 2310][i]);
      console.log(s.actors[0].name, (await state()).actors[0].tech, (await state()).actors[0].act);
      await snap(`fans46-${ids[i]}`);
      await page.keyboard.press('g');
      await page.keyboard.press('4');
      await step(110);
      const t = await state();
      assert.equal(t.practice.style, 1);
      assert.equal(t.player.weapon, 3);
      await page.keyboard.press('g');
      await page.keyboard.press('t');
      await step(100);
      assert.equal((await state()).practice.style, 0);
      await page.keyboard.press('Escape');
      await page.click('#endPractice');
      assert(await page.locator('#fanTab.selected').isVisible());
    });
    assert.deepEqual((await state()).save, before);
    assert.equal(sentinel, await page.evaluate(() => localStorage.getItem('oshi.wuxing.1')));
    await inOrder(
      [
        [1366, 768],
        [960, 540],
        [680, 720],
        [390, 780],
      ],
      async ([width, height]) => {
        await page.setViewportSize({ width, height });
        await page.waitForFunction(
          () => {
            const box = document.querySelector('body>canvas').getBoundingClientRect();
            return box.width === window.innerWidth && box.height === window.innerHeight;
          },
          null,
          { polling: 40, timeout: 5000 },
        );
        await step(48);
        const sizes = await page
          .locator('.fanGuide .fanCard')
          .evaluateAll((bs) => bs.map((b) => [b.clientWidth, b.scrollWidth, b.clientHeight, b.scrollHeight]));
        assert(
          sizes.every(([a, b, c, d]) => a + 2 >= b && c + 2 >= d),
          JSON.stringify(sizes),
        );
        if (width === 1366 || width === 680) await snap(`fans46-size-${width}`);
        await page.click('.drill [data-preview="5"]');
        await step(32);
        assert.equal((await preview()).kind, 'sleuth');
        const fits = await page.locator('.fanShow').evaluate((el) => {
          const mark = el.querySelector('.fNumber');
          const text = mark.getBoundingClientRect();
          if (text.height > 24 || mark.scrollWidth > mark.clientWidth + 1) return false;
          const foot = el.querySelector('footer').getBoundingClientRect();
          const info = el.querySelector('.fInfo').getBoundingClientRect();
          const hint = el.querySelector('.fHint').getBoundingClientRect();
          return (
            el.scrollWidth <= el.clientWidth + 1 &&
            el.scrollHeight <= el.clientHeight + 1 &&
            foot.top >= info.bottom - 1 &&
            foot.top >= hint.bottom - 1
          );
        });
        assert(fits, `stage layout overflows at ${width}`);
        if (width === 390 || width === 960) await snap(`fans46-view-${width}`);
        await page.click('#closeFan');
        await step(32);
      },
    );
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.click('#backTitle');
    await page.click('#launch');
    await step(330);
    const s = await state();
    assert.equal(s.save.runs, 1);
    assert.equal(s.practice, null);
    assert(s.actors.some((a) => a.wild === 'xingsha'));
    assert(ids.every((t) => s.actors.some((a) => a.fan === t)));
    console.log('Live raid, all six enemies, existing wilds, controls, archive and save verified.');
  },
  'dev',
  1440,
  900,
);
