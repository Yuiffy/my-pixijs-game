// Real keyboard activation, including native repeat. verify supplies muted Chrome and a fake pointer lock.
process.env.FIXED = '51';
const { verify } = require('./verify.cjs');

const legacy = process.argv.includes('--legacy');
verify(async ({ page, state, step, assert }) => {
  const key = (name) => page.keyboard.press(name);
  const mode = async (name) => assert.equal((await state()).mode, name);
  const focused = async (selector) => assert(await page.locator(`${selector}:focus`).count(), selector);
  const holdEnter = async () => {
    await page.keyboard.down('Enter');
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
  };
  await page.context().setOffline(true);
  if (legacy) {
    await page.addInitScript(() => {
      const old = { version: 2, runs: 1, bank: 104, owned: ['sui'], jumpMode: 2 };
      localStorage.setItem('oshi.wuxing.1', JSON.stringify(old));
    });
    await page.reload();
    await page.waitForSelector('#launch');
    assert.match(await page.innerText('#launch'), /再次出击/);
  }
  await step(10);
  await page.evaluate(() => document.body.dispatchEvent(new KeyboardEvent('keydown', {
    bubbles: true, code: 'Enter', key: 'Enter', isComposing: true,
  })));
  await mode('title');
  await key('Tab');
  await focused('#launch');
  await key('Tab');
  await focused('#hunt');
  await key('Shift+Tab');
  await focused('#launch');
  await key('Tab');
  await key('Space');
  await mode('hunt');
  await page.focus('.faces [data-face="1"]');
  await key('Enter');
  await mode('hunt');
  assert.equal(await page.getAttribute('.faces .active', 'data-face'), '1');
  await key('ArrowLeft');
  assert.equal(await page.getAttribute('.faces .active', 'data-face'), '0');
  await page.focus('#backTitle');
  await key('Enter');
  await mode('title');

  await page.focus('#sourceInfo');
  await holdEnter();
  await focused('#citySources button');
  await key('Escape');
  await page.locator('#citySources').waitFor({ state: 'hidden' });
  await focused('#sourceInfo');
  await key('Enter');
  await focused('#citySources button');
  await key('Enter');
  await focused('#sourceInfo');
  await mode('title');
  await key('F1');
  await mode('book');
  await key('Escape');
  await mode('title');
  console.log('Title, hunt, dialog, IME and keyboard navigation passed', legacy ? 'legacy' : 'fresh');
  if (process.argv.includes('--menus')) return;

  if (!legacy) {
    await page.focus('#hunt');
    await holdEnter();
    await mode('hunt');
  }
  await key('Enter');
  await step(100);
  await mode('raid');
  assert.equal(Boolean((await state()).hunt), !legacy);
  await key('Tab');
  await mode('bag');
  await key('Tab');
  await mode('raid');
  if (!legacy) {
    const attack = (button) => page.evaluate((b) => {
      window.dispatchEvent(new MouseEvent('mousedown', { button: b }));
      window.dispatchEvent(new MouseEvent('mouseup', { button: b }));
    }, button);
    await attack(0);
    const { player: swing } = await state();
    assert.equal(swing.act, 'light');
    await step(swing.duration * 1000 - 120);
    await attack(2);
    await key('m');
    await mode('map');
    await key('m');
    await mode('raid');
    assert.equal((await state()).player.act, 'light');
    await step(220);
    assert.equal((await state()).player.act, 'idle');
  }
  await key('Space');
  await step(60);
  const { player } = await state();
  assert(legacy ? player.act === 'roll' : player.jumping);
  await key('Escape');
  await mode('pause');
  await page.focus('#motion');
  const checked = await page.isChecked('#motion');
  await key('Space');
  assert.equal(await page.isChecked('#motion'), !checked);
  await page.focus('#retire');
  await holdEnter();
  await mode('pause');
  assert.equal(await page.innerText('#retire'), '确认放弃');
  await key('Enter');
  await mode('result');
  console.log('Raid, bag, space binding and deliberate retirement passed');
  if (process.argv.includes('--home')) {
    await page.focus('#title');
    await key('Enter');
    await page.focus('#base');
    await key('Enter');
    await step(50);
    await mode('house');
    await key('Tab');
    await mode('base');
    await key('Tab');
    await mode('house');
    console.log('House and base Tab passed');
  }
}, 'dev', 800, 480);
