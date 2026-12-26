// Quiet browser check. Hold only the fixture's GL warm-up to make an actual
// loading frame inspectable without slowing the production scene down.
process.env.FIXED = '45';
require('./fixture.cjs')(
  'passage45',
  `
  const warmUp = House.prototype.prime;
  House.prototype.prime = function () {
    return Promise.all([warmUp.call(this), new Promise(resolve => window.finishScene = resolve)]);
  };
  window.previewPassage = (mode, sky) => {
    g.save.homeSky = sky;
    passage.open(mode === 'raid' ? streetScene(g) : mode, g);
  };
  `,
);
const { verify } = require('./verify.cjs');

verify(
  async ({ page, assert, state, step, snap }) => {
    const start = () => page.locator('#base').click();
    const waitForRoom = () => page.waitForFunction(() => !!window.finishScene, null, { polling: 40 });
    const pane = page.locator('#passage');
    const shot = async (label) => {
      await page.waitForFunction(
        () => {
          const { width, height } = document.querySelector('canvas').getBoundingClientRect();
          return width === window.innerWidth && height === window.innerHeight;
        },
        null,
        { polling: 25 },
      );
      await page.locator('#passage img').evaluateAll((imgs) => Promise.all(imgs.map((im) => im.decode())));
      const valid = await page.evaluate(() => {
        const elements = document.querySelectorAll('#passage .where, #passage .status, #passage .hint');
        return [...elements].every((el) => {
          const { left, top, right, bottom } = el.getBoundingClientRect();
          return left >= 0 && top >= 0 && right <= window.innerWidth + 1 && bottom <= window.innerHeight + 1;
        });
      });
      assert(valid);
      await snap(`passage45-${label}`);
    };
    await page.addInitScript(() => {
      localStorage.setItem(
        'oshi.wuxing.1',
        JSON.stringify({
          owned: ['mofu', 'sui-cat', 'sui-blue'],
          jobs: { 'sui-blue': '休息' },
          autoTeam: false,
          hiddenResidents: ['sui-blue'],
          room: 2,
          bank: 777,
        }),
      );
    });
    await page.reload();
    await start();
    await waitForRoom();
    const s = await state();
    assert(s.loading && s.mode === 'house' && s.locked);
    assert(await pane.isVisible());
    await page.evaluate(() => {
      document.querySelector('#launch').click();
      window.dispatchEvent(new MouseEvent('mousedown', { button: 0 }));
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyB' }));
    });
    assert.equal((await state()).mode, 'house');
    assert(await pane.evaluate((o) => o.getAnimations({ subtree: true }).length > 0));
    await shot('home');
    await page.evaluate(() => window.finishScene());
    await step(65);
    await pane.waitFor({ state: 'hidden' });
    const cold = await state();
    assert(!cold.loading && cold.locked);
    assert.deepEqual(cold.house.staff.map((o) => o.role).sort(), ['mofu', 'sui-cat']);
    await snap('passage45-arrived');
    await page.keyboard.press('b');
    await page.keyboard.press('Escape');
    assert.equal((await state()).mode, 'house');
    assert(!(await pane.isVisible()));
    await page.keyboard.press('b');
    await page.click('#title');
    await page.click('#dream');
    await step(55);
    await pane.waitFor({ state: 'hidden' });
    assert((await state()).dream);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 960, height: 540 });
    await page.evaluate(() => window.previewPassage('raid', 2));
    assert.equal(await pane.evaluate((o) => o.getAnimations({ subtree: true }).length), 0);
    await shot('dream');
    await page.reload();
    await start();
    await waitForRoom();
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    await page.evaluate(() => window.finishScene());
    await step(50);
    assert(!(await state()).loading && (await state()).mode === 'base');
    assert(!(await pane.isVisible()));
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await page.keyboard.press('Escape');
    await step(65);
    assert.equal((await state()).house.staff.length, 2);
    assert((await state()).locked);
    const preview = async (width, height, mode, sky) => {
      await page.setViewportSize({ width, height });
      await page.evaluate(([scene, preset]) => window.previewPassage(scene, preset), [mode, sky]);
      await shot(mode);
    };
    await preview(844, 390, 'title', 2);
    await preview(394, 852, 'house', 1);
    await preview(1920, 800, 'raid', 0);
  },
  'dev',
  1366,
  768,
);
