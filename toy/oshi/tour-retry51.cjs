// Exercise the actual retry button and archive paths on the packaged page.
process.env.FIXED = '20';
const { verify } = require('./verify.cjs');

const legacy = process.argv.includes('--legacy');
verify(async ({ page, state, step, assert }) => {
  const key = (k) => page.keyboard.press(k);
  const retire = async () => {
    await key('Escape');
    await page.click('#retire');
    await page.click('#retire');
    assert.equal((await state()).mode, 'result');
  };
  const layout = (s) => [
    s.ticket, s.seed, s.player.x, s.player.y, s.player.z, s.weather, s.doors, s.power, s.loot,
    s.actors.map((a) => [a.role, a.name, a.breed]),
  ];
  await page.context().setOffline(true);
  if (legacy) {
    await page.evaluate(() => {
      const old = { version: 2, runs: 7, bank: 350, owned: ['sui', 'manqu'], orders: [1] };
      localStorage.setItem('oshi.wuxing.1', JSON.stringify(old));
    });
    await page.reload();
    await page.waitForSelector('#launch');
  }
  await step(30);
  const { runs } = (await state()).save;
  assert.equal(runs, legacy ? 7 : 0);
  await key('F1');
  await key('2');
  await step(120);
  const first = await state();
  const mission = () => page.innerText('#mission');
  const hint = await mission();
  assert.match(hint, /1\/5.*东篱田居/);
  assert.equal(first.tour, 1);
  assert.equal(first.focus.name, '东篱田居');
  await key('n');
  await step(50);
  assert.notDeepEqual((await state()).focus, first.focus);
  await retire();
  await page.click('#again');
  await step(120);
  const retry = await state();
  assert.deepEqual(layout(retry), layout(first));
  assert.equal(retry.save.runs, runs + 2);
  assert.equal(retry.tour, 1);
  assert.equal(retry.stepNo, first.stepNo);
  assert.deepEqual(retry.focus, first.focus);
  assert(retry.pathLength > 0);
  assert.equal(await mission(), hint);

  // Even the identical ticket must not carry the guided mode into an archive run.
  const checkArchive = async (pasted) => {
    await retire();
    await page.click('#archive');
    await page.click('#routeTab');
    if (pasted) {
      await page.fill('#routeInput', first.ticket.toLowerCase());
      await key('Enter');
    } else await page.locator('.entry [data-replay]').first().click();
    await step(120);
    const replay = await state();
    assert.deepEqual(layout(replay), layout(first));
    assert.equal(replay.tour, -1);
    assert.notEqual(await mission(), hint);
  };
  await checkArchive(false);
  await checkArchive(true);
  console.log('Guided retry, history and typed ticket passed', legacy ? 'legacy' : 'fresh', first.ticket);
}, 'dev', 800, 480);
