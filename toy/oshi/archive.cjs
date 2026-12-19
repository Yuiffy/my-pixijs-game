const { verify } = require('./verify.cjs');
const fs = require('node:fs');
process.env.FIXED = '40';
verify(async ({ page, assert, state, step, snap }) => {
  await page.evaluate(() =>
    localStorage.setItem(
      'oshi.wuxing.1',
      JSON.stringify({
        owned: ['sui', 'otter'],
        gear: 2,
        wins: 2,
        dreams: 1,
        runs: 6,
        unlock: [0, 1, 2],
        bank: 120,
      }),
    ),
  );
  await page.reload();
  await page.waitForSelector('#archive');
  await snap('newtitle');
  await page.click('#archive');
  await snap('medals');
  await page.click('[data-award="0"]');
  await page.click('[data-award="1"]');
  await page.click('[data-paint="1"]');
  await snap('claimed');
  const s = (await state()).save;
  assert.equal(s.bank, 163);
  assert.equal(s.painter, 1);
  assert.equal(s.alloy, 1);
  await page.click('#backupTab');
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#download')]);
  const data = JSON.parse(fs.readFileSync(await download.path(), 'utf8'));
  assert.equal(data.data.bank, s.bank);
  const load = (payload) =>
    page.setInputFiles('#file', {
      name: 'save.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(payload)),
    });
  await load({ game: 'test', bank: 999 });
  await page.waitForSelector('text=这份文件无法识别', { timeout: 3000 });
  await snap('unsupported');
  assert.equal((await state()).save.bank, s.bank);
  await load({
    ...data,
    data: {
      ...data.data,
      bank: 206,
      gear: 55,
      layout: [{ kind: 'bad', x: 0, z: 0 }],
      jobs: { sui: 'bad' },
      owned: ['sui'],
    },
  });
  await page.waitForSelector('#confirmFile');
  await snap('confirm');
  const confirm = async () => {
    await Promise.all([page.waitForEvent('load'), page.click('#confirmFile')]);
    await page.waitForSelector('#launch');
  };
  await confirm();
  const result = (await state()).save;
  assert.equal(result.bank, 206);
  assert.equal(result.gear, 0);
  assert.equal(result.jobs.sui, '采矿');
  assert.equal(result.layout.length, 0);
  await page.click('#archive');
  await page.click('#backupTab');
  await page.click('#restore');
  await confirm();
  const back = (await state()).save;
  assert.deepEqual(back.owned, s.owned);
  assert.equal(back.bank, s.bank);
  assert.equal(back.gear, 2);
  await page.click('#launch');
  await step(270);
  await snap('charm');
  console.log('exported, rejected invalid, imported, restored and started', back.bank, back.owned, back.claims);
}, process.argv[2]);
