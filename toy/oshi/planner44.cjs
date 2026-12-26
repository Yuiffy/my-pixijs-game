process.env.FIXED = '44';
const { techNodes } = require('./sim.cjs');
if (!process.argv.includes('--packed')) require('./fixture.cjs')('planner44', 'window.getHome=()=>house;');
require('./verify.cjs').verify(
  async ({ page, step, state, snap, assert }) => {
    const shot = async (name) => {
      await step(143);
      if (!process.argv.includes('--suite')) await snap('plan44-' + name);
    };
    const key = (k) => page.keyboard.press(k);
    const click = async (b) => {
      await page.click(b, { timeout: 4900 });
      await step(81);
    };
    const plan = async () => (await state()).floorPlan;
    const act = (k) => click('[data-plan-action="' + k + '"]');
    const room = (i) => click('[data-plan-room="' + i + '"]');
    const item = (i) => click('[data-plan-item="' + i + '"]');
    const open = async () => {
      await key('b');
      await click('[data-tab="5"]');
      await click('#arrange');
      await page.waitForTimeout(682);
      await step(126);
    };
    const center = async (x, z) => {
      const { origin, scale } = await plan();
      return [origin.x + scale * x, origin.y + scale * z];
    };
    const tap = async (x, z) => {
      await page.mouse.click(...(await center(x, z)));
      await step(33);
    };
    const drag = async (x, z, endX, endZ) => {
      await page.mouse.move(...(await center(x, z)));
      await page.mouse.down();
      await page.mouse.move(...(await center(endX, endZ)), { steps: 6 });
      await page.mouse.up();
      await step(63);
    };
    const tech = Object.fromEntries(techNodes.map((n) => [n.id, n.tier]));
    await page.evaluate((s) => localStorage.setItem('oshi.wuxing.1', JSON.stringify(s)), {
      room: 2,
      homeSky: 1,
      bank: 3880,
      homeTech: tech,
      owned: [],
      jobs: {},
      autoTeam: false,
    });
    await page.reload();
    await click('#base');
    await open();
    await shot('empty');
    assert.equal((await plan()).zone, 0);
    const tone = (i) => click('[data-plan-tint="' + i + '"]');
    await item(13);
    await tone(1);
    await page.waitForTimeout(241);
    assert.equal((await plan()).selected.tint, 1);
    await shot('chair');
    await tap(0, 2.25);
    assert((await plan()).issue);
    await shot('invalid');
    await key('Escape');
    assert(!(await plan()).selected);
    await room(3);
    await item(14);
    await key('r');
    await key('r');
    await tap(23.5, 4.75);
    let p = await plan();
    console.log('placed', p);
    assert.equal(p.items.length, 1);
    assert.equal(p.delta, 780);
    assert(!(await state()).save.layout.length);
    await shot('upstairs');
    await item(9);
    await tone(4);
    await tap(22.75, -4.25);
    assert.equal((await plan()).items.length, 2);
    await drag(22.75, -4.25, 23.25, -4.5);
    p = await plan();
    assert.equal(p.items[1].x, 23.25);
    assert.equal(p.items[1].tint, 4);
    assert(!p.items[0].tint);
    await act('undo');
    assert.equal((await plan()).items[1].x, 22.75);
    await act('redo');
    assert.equal((await plan()).items[1].x, 23.25);
    await tap(23.25, -4.5);
    await room(0);
    await shot('transfer');
    await act('back');
    await room(3);
    await tap(23.25, -4.5);
    await key('x');
    assert.equal((await plan()).delta, 780);
    await key('Control+z');
    assert.equal((await plan()).delta, 960);
    await page.setViewportSize({ width: 960, height: 540 });
    await page.waitForTimeout(148);
    await shot('small');
    await tap(23.25, -4.5);
    await tone(1);
    await page.waitForTimeout(333);
    await shot('tint');
    await act('put');
    assert.equal((await plan()).delta, 960);
    await act('undo');
    assert.equal((await plan()).items[1].tint, 4);
    await act('redo');
    assert.equal((await plan()).items[1].tint, 1);
    await act('save');
    assert.equal((await state()).mode, 'house');
    await page.reload();
    const after = await state();
    assert.equal(after.save.layout.length, 2);
    assert.equal(after.save.layout[1].tint, 1);
    assert(!after.save.layout[0].tint);
    assert.equal(after.save.bank, 2920);
    await click('#base');
    await open();
    await room(3);
    await tap(23.25, -4.5);
    await act('remove');
    assert.equal((await plan()).delta, -180);
    await act('exit');
    assert(await plan());
    await act('exit');
    assert.equal((await state()).save.bank, 2920);
    assert.equal((await state()).save.layout.length, 2);
    await click('#arrange');
    await room(3);
    await tap(23.25, -4.5);
    await act('remove');
    await act('save');
    assert.equal((await state()).save.bank, 3100);
    assert.equal((await state()).save.layout.length, 1);
    console.log('Draft, validation, drag, undo/redo, rendering, persistent cost and refund OK.');
  },
  'dev',
  1366,
  768,
);
