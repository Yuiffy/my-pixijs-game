// Isolated browser. Keep two tabs on exactly the same file URL.
process.env.FIXED = '40';
const fs = require('node:fs');
const { verify, quiet } = require('./verify.cjs');

const key = 'oshi.wuxing.1';
const file = process.argv.includes('--portable') ? '../../tmp/oshi/portable/play' : 'dev';
const initial = { version: 2, bank: 155, manual: 5, owned: [], runs: 3, wins: 1 };

verify(async ({ page, snap, state, step, assert }) => {
  const click = (id) => page.click(id, { timeout: 5000 });
  const load = async () => {
    await page.reload();
    await page.waitForSelector('#base', { timeout: 15000 });
  };
  const saved = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
  const copies = () => page.evaluate((k) => Object.entries(localStorage).filter(([id]) => id.startsWith(`${k}.copy.`)).map(([, v]) => JSON.parse(v)), key);
  const mine = async () => {
    await page.keyboard.press('e');
    await step(550);
  };
  const move = async (k, ms) => {
    await page.keyboard.down(k);
    await step(ms);
    await page.keyboard.up(k);
  };
  const drill = async () => {
    await click('#base');
    await step(500);
    await move('w', 1510);
    await move('a', 810);
    assert.equal((await state()).house.near.id, 'drill');
  };
  const menu = async () => {
    await click('#archive');
    await click('#backupTab');
  };
  const download = async (selector) => {
    const [data] = await Promise.all([page.waitForEvent('download', { timeout: 6500 }), click(selector)]);
    const result = JSON.parse(fs.readFileSync(await data.path(), 'utf8'));
    assert.equal(result.version, 2);
    assert.equal(result.game, 'wuxing.raid');
    return result.data;
  };
  const confirm = async () => {
    await Promise.all([page.waitForEvent('load'), click('#confirmFile')]);
    await page.waitForSelector('#launch');
  };
  const errors = [];
  const otherTab = async (action) => {
    const other = await page.context().newPage();
    await quiet(other);
    other.on('pageerror', (e) => errors.push(e.message));
    other.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    try {
      await other.goto(page.url());
      await other.click('#archive');
      await other.waitForSelector('#backupTab');
      if (action) await action(other);
    } finally {
      await other.close();
    }
    assert.deepEqual(errors, []);
  };

  await page.evaluate(({ k, s }) => localStorage.setItem(k, JSON.stringify(s)), { k: key, s: initial });
  await load();
  await otherTab();
  assert.deepEqual(await saved(), initial);
  assert.equal(await page.locator('#saveNotice').count(), 0);
  await drill();
  await mine();
  await mine();
  const main = await saved();
  assert.equal(main.bank, 159);
  assert.equal((await state()).save.bank, main.bank);
  await snap('j52Mine');
  await load();
  assert.equal((await state()).save.bank, 159);
  assert.deepEqual(await copies(), []);

  // A second page legitimately claims a medal. Tab A must never overwrite
  // that reward, but the additional mining in A must survive a refresh.
  await otherTab(async (b) => {
    await b.click('[data-award="0"]', { timeout: 4000 });
  });
  const latest = await saved();
  assert(latest.bank > main.bank);
  await page.waitForSelector('#exportPage', { timeout: 4000 });
  assert.match(await page.locator('#saveNotice').innerText(), /另一页/);
  await snap('j52Conflict');
  await drill();
  await mine();
  await mine();
  const first = (await state()).save;
  assert.equal(first.bank, 163);
  assert.equal(await page.locator('#exportPage').isVisible(), false);
  assert.match(await page.locator('#saveNotice').innerText(), /另存副本/);
  await snap('j52Fork');
  assert.deepEqual(await saved(), latest);
  const savedCopies = await copies();
  assert.deepEqual(savedCopies.map(s => s.bank), [163]);
  assert.deepEqual(savedCopies[0].claims, []);
  // Removing a copy from the owner tab invalidates the old banner. It
  // stays removed until new progress earns a separate copy with its own id.
  const remove = async (tab) => {
    await tab.click('#backupTab');
    await tab.click('[data-copy]');
    await tab.click('#removeCopy');
    await tab.click('#confirmRemove');
  };
  await otherTab(remove);
  await page.waitForFunction(() => document.getElementById('saveNotice').textContent.includes('移除'));
  assert.deepEqual(await copies(), []);
  await mine();
  // The tenth manual tap pays five: four normal hits and one bonus.
  const total = first.bank + 5;
  assert.equal((await state()).save.bank, total);
  assert.equal((await copies())[0].bank, total);
  assert.match(await page.locator('#saveNotice').innerText(), /另存副本/);
  assert.deepEqual(await saved(), latest);
  await page.keyboard.press('b');
  assert.equal((await download('#exportPage')).bank, total);
  await load();
  assert.deepEqual(await saved(), latest);
  assert.match(await page.locator('#archive').innerText(), /副本/);
  await menu();
  await snap('j52Copies');
  const preview = (await download('[data-export-copy]'));
  assert.equal(preview.bank, total);
  assert.deepEqual(preview.claims, []);
  await click('[data-copy]');
  await snap('j52Preview');
  assert.equal((await state()).save.bank, latest.bank);
  await confirm();
  assert.equal((await state()).save.bank, total);
  assert.deepEqual((await state()).save.claims, []);
  await menu();
  await click('#restore');
  await confirm();
  assert.equal((await state()).save.bank, latest.bank);
  assert.deepEqual((await state()).save.claims, latest.claims);
  await menu();
  await click('[data-copy]');
  await click('#removeCopy');
  assert.equal((await copies()).length, 1);
  await click('#cancelFile');
  await click('[data-copy]');
  await click('#removeCopy');
  await click('#confirmRemove');
  assert.equal((await copies()).length, 0);
  assert.equal((await saved()).bank, latest.bank);
  console.log('PASS two tabs, untouched archive, live mining, export, recover copy, undo, cancel and remove', { primary: latest.bank, copy: preview.bank });
}, file, 1050, 610);
