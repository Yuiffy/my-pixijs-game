// Use the real apartment controls and saved game, with no scene director.
process.env.FIXED = '45';
const { verify } = require('./verify.cjs');

verify(async ({ page, step, snap, state, assert }) => {
  const hint = '沿右侧 2F 指示上楼';
  const key = 'oshi.wuxing.1';
  const loft = { room: 2, homeTech: { loft: 1 } };
  const tip = () => page.locator('#homeTip').textContent();
  const saved = () => page.evaluate((id) => JSON.parse(localStorage.getItem(id) || '{}'), key);
  const enter = async () => {
    await page.click('#base');
    await step(110);
    assert.equal((await state()).mode, 'house');
  };
  const leave = async () => {
    await page.keyboard.press('b');
    await page.click('#title');
    await step(110);
  };
  const open = async (data) => {
    await page.evaluate(([id, value]) => localStorage.setItem(id, JSON.stringify(value)), [key, data]);
    await page.reload();
    await enter();
  };
  const walk = async (button, ms) => {
    await page.keyboard.down(button);
    await step(ms);
    await page.keyboard.up(button);
  };
  await open(loft);
  assert.equal(await tip(), hint);
  await snap('loftHintFirst');
  await page.keyboard.down('Shift');
  await walk('w', 425);
  await walk('d', 1670);
  await walk('s', 505);
  await walk('d', 1510);
  assert.equal((await state()).house.zone, '楼梯');
  assert(!(await saved()).loftVisited);
  await walk('a', 650);
  await page.keyboard.up('Shift');
  await leave();
  await enter();
  assert.equal(await tip(), hint);
  await page.keyboard.down('Shift');
  await walk('w', 425);
  await walk('d', 1670);
  await walk('s', 505);
  await walk('d', 2120);
  await page.keyboard.up('Shift');
  assert.equal((await state()).house.zone, '二楼');
  assert.equal((await saved()).loftVisited, true);
  await snap('loftHintLanding');
  await leave();
  await enter();
  assert.notEqual(await tip(), hint);
  await snap('loftHintReturn');
  await page.reload();
  await enter();
  assert.notEqual(await tip(), hint);
  await snap('loftHintReload');
  await leave();
  // A first-floor portrait is possible without ever taking the stairs.
  await open({ ...loft, owned: ['sui'], homeDates: { sui: 2 ** 10 } });
  assert.equal(await tip(), hint);
  await leave();
  await open({ ...loft, owned: ['sui'], homeDates: { sui: 2 ** 7 } });
  assert.notEqual(await tip(), hint);
  await leave();
  await open({ room: 1 });
  assert.match(await tip(), /牵手/);
}, process.argv.includes('--portable') ? '../../tmp/oshi/portable/play' : 'dev');
