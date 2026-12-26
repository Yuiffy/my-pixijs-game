// Guard the bottom buttons on compact windows. Product and floorplan lists
// scroll independently; the decision controls should always remain visible.
process.env.FIXED = '44';
const packed = process.argv.includes('--packed');
if (!packed) require('./fixture.cjs')('viewport44');
require('./verify.cjs').verify(
  async ({ page, step, snap, assert }) => {
    const sizes = [
      [1366, 768],
      [1440, 900],
      [1152, 648],
      [1280, 720],
      [1024, 600],
      [854, 480],
      [960, 540],
    ];
    const failures = [];
    const click = (s) => page.click(s, { timeout: 11500 });
    const scan = async (name, tag) => {
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        await step(35);
        await page.waitForTimeout(164);
        const data = await page.locator(tag).evaluate((box) => {
          const style = getComputedStyle(box);
          const b = box.getBoundingClientRect();
          return {
            dy: box.scrollHeight - box.clientHeight,
            dx: box.scrollWidth - box.clientWidth,
            font: style.fontSize,
            y: b.top,
            last: box.lastElementChild.getBoundingClientRect().bottom - b.bottom,
          };
        });
        if (data.dy > 2 || data.dx > 2 || data.y < -1 || data.last > 1) failures.push([name, width, height, data]);
      }
      if (!process.argv.includes('--suite')) await snap('viewport44-' + name);
    };
    await page.evaluate(() =>
      localStorage.setItem(
        'oshi.wuxing.1',
        JSON.stringify({
          room: 2,
          owned: ['shiori'],
          homeTech: { loft: 1, balcony: 1, dance: 1, sofa: 1, tv: 1 },
          layout: [
            { kind: 12, x: 21, z: -2.5, turn: 1 },
            { kind: 13, x: 28.25, z: 4.75, turn: 3 },
            { kind: 14, x: 23.5, z: 4.75, turn: 2 },
          ],
        }),
      ),
    );
    await page.reload();
    await click('#base');
    await step(165);
    await page.keyboard.press('b');
    await click('[data-tab="5"]');
    await click('#renovate');
    await step(780);
    await scan('design', '.finishCard');
    await click('#cancelDesign');
    await click('[data-tab="8"]');
    await click('[data-stay="shiori"]');
    assert.equal(await page.locator('.homeChapters button').count(), 15);
    await scan('invite', '.inviteHome');
    await click('#endInvite');
    await click('#studio');
    await scan('camera', '.homeStudio');
    console.log(JSON.stringify(failures));
    assert(!failures.length);
  },
  'play',
  1366,
  768,
);
