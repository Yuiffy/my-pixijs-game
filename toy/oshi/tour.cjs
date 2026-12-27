process.env.FIXED = '1';
const { verify } = require('./verify.cjs');

verify(async ({ page, step, state, assert, snap }) => {
  const press = (k) => page.keyboard.press(k);
  await snap('startHere');
  await press('F1');
  await page.waitForFunction(
    () => Array.from(document.querySelectorAll('.stories img')).filter((n) => n.complete && n.naturalWidth > 0).length === 6,
  );
  await snap('trips');
  await press('Escape');
  async function visit(i) {
    if (i >= 6) return;
    await page.click('#book');
    if (i % 2) await press(String(i + 1));
    else await page.click(`[data-walk="${i}"] img`);
    await step(255);
    const s = await state();
    assert.equal(s.mode, 'raid');
    console.log(i, s.tour, s.seed, s.ticket, s.focus, s.pathLength);
    if (i === 5) assert(s.dream?.trial);
    else {
      assert.equal(s.seed, [40, 20, 36, 4, 2][i]);
      assert.equal(s.tour, i);
      assert(s.focus);
      assert(s.pathLength > 0);
      const rotation = await page.locator('#center b').evaluate(e => e.style.transform);
      assert.equal(rotation, 'rotate(0deg)');
      assert(await page.locator('#notice').isHidden());
      assert(await page.locator('#mission').innerText());
    }
    await snap(`walk${i}`);
    await press('Escape');
    await page.click('#retire');
    await page.click('#retire');
    await page.click('#title');
    await visit(i + 1);
  }
  await visit(0);
  await page.click('#launch');
  await step(200);
  assert.equal((await state()).tour, -1);
  console.log('All six journeys; free extraction restored');
}, process.argv[2] === '--portable' ? '../../tmp/oshi/portable/play' : process.argv[2]);
