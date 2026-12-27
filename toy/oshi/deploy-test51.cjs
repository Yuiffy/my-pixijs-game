// Test the real loading barrier, error handler, cached path and localStorage.
// Only the throwaway fixture swaps one in-memory model for a failing URL.
process.env.FIXED = '6';
require('./fixture.cjs')('deploy51', `
  const fetchGame = window.fetch;
  const originalModel = assets.cookie;
  window.armFailure = (delay = false) => {
    models.delete('cookie');
    assets.cookie = './assets/test-deploy.glb';
    window.rejectLoad = null;
    window.fetch = (key, opts) => {
      if (key !== assets.cookie) return fetchGame(key, opts);
      const response = new Response('', { status: 503 });
      if (!delay) return Promise.resolve(response);
      return new Promise(done => { window.rejectLoad = () => done(response); });
    };
  };
  window.restoreModel = () => { assets.cookie = originalModel; window.fetch = fetchGame; };
`);
const { verify } = require('./verify.cjs');

verify(async ({ page, state, step, snap, assert }) => {
  const old = process.argv.includes('--legacy');
  const key = (k) => page.keyboard.press(k);
  const click = (b) => page.click(b, { timeout: 7000 });
  const inventory = (s) => [s.runs, s.kits, s.blades, s.scans, s.history.length];
  const disk = () => page.evaluate(() => JSON.parse(localStorage.getItem('oshi.wuxing.1')));
  const failed = async (mode, check) => {
    await step(10);
    const s = await state();
    assert.equal(s.mode, mode);
    assert(!s.loading && !s.locked);
    assert.match(await page.locator('#wardrobe').innerText(), check);
    assert.match(await page.locator('#wardrobe').innerText(), /503/);
  };
  await page.context().setOffline(true);
  if (old) {
    await page.evaluate(() => {
      localStorage.setItem('oshi.wuxing.1', JSON.stringify({
        version: 2, bank: 104, runs: 4, blades: 2, kits: 2, scans: 2, autoPack: true,
      }));
    });
    await page.reload();
    await page.waitForSelector('#launch');
  }
  await step(25);
  const before = (await state()).save;
  const original = await disk();
  await page.evaluate(() => window.armFailure());
  await click('#launch');
  await failed('title', /未消耗补给/);
  assert.deepEqual(inventory((await state()).save), inventory(before));
  assert.deepEqual(await disk(), original);
  assert.match(await page.innerText('#launch'), old ? /再次出击/ : /进入五星街/);
  if (old) await snap('n51LoadFailed');
  // Cancel a pending load. A stale rejection may not close the pause menu.
  await page.evaluate(() => window.armFailure(true));
  await click('#launch');
  await page.waitForFunction(() => !!window.rejectLoad, null, { polling: 30 });
  await key('Escape');
  assert.equal((await state()).mode, 'pause');
  await page.evaluate(() => { window.rejectLoad(); window.restoreModel(); });
  assert.deepEqual(inventory((await state()).save), inventory(before));
  assert.equal((await state()).mode, 'pause');
  await click('#resume');
  await step(120);
  const once = old ? [5, 1, 1, 1, 0] : [1, 0, 0, 0, 0];
  const s = await state();
  assert.equal(s.mode, 'raid');
  assert.deepEqual(inventory(s.save), once);
  assert.deepEqual(inventory(await disk()), once);
  assert.equal(await page.evaluate(() => window.stage.g.first), !old);
  // A missing model after the raid started must be recoverable without
  // changing the ticket, carried ore or medical supply, even on a 2nd failure.
  await page.evaluate(() => { window.stage.g.player.bag = 57; });
  await key('Escape');
  const interrupt = async () => {
    await page.evaluate(() => window.armFailure());
    await click('#resume');
    await failed('pause', /已暂停/);
    assert.deepEqual(inventory(await disk()), once);
    assert.equal((await state()).ticket, s.ticket);
  };
  await interrupt();
  await interrupt();
  if (old) await snap('n51Paused');
  await page.evaluate(() => window.restoreModel());
  await click('#resume');
  await step(120);
  const resumed = await state();
  assert.equal(resumed.mode, 'raid');
  assert.equal(resumed.player.bag, 57);
  assert.deepEqual(inventory(resumed.save), once);
  assert.equal(resumed.ticket, s.ticket);
  assert(!(await page.locator('#wardrobe').isVisible()));
  await key('Escape');
  await click('#retire');
  await click('#retire');
  assert.equal((await state()).mode, 'result');
  await click('#again');
  await step(120);
  assert.deepEqual(inventory(await disk()), [once[0] + 1, 0, 0, 0, 1]);
  assert.equal((await state()).ticket, s.ticket);
  console.log('HTTP 503, stale cancellation, resume, two interrupted retries, cached replay', old ? 'old' : 'fresh', 'OK');
}, 'dev', 960, 540);
