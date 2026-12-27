// Actual DOM hit targets beside food stalls, and a pad viewed from the bank.
process.env.FIXED = '36';
const { verify } = require('./verify.cjs');
const { bridgeWalkExit, lifts, point, range, sights, tastings } = require('./sim.cjs');
require('./fixture.cjs')('markers-test51');

verify(async ({ page, snap, assert, step }) => {
  const locate = async (p) => {
    await page.evaluate(({ x, z, y }) => {
      const { g } = window.stage;
      g.actors = [g.player];
      Object.assign(g.player, { x, z, y, vy: 0, act: 'idle' });
      g.focus = null;
    }, p);
    await step(150);
  };
  const map = () => page.keyboard.press('m');
  const center = () => page.click('button[data-locate]', { timeout: 4000 });
  const focus = () => page.evaluate(() => window.stage.g.focus);
  await page.click('#launch');
  await step(250);
  const checkCorner = async (name) => {
    const q = sights.find((s) => s.name === name);
    const stall = tastings.filter((s) => !s.y && range(s, q) < 19).sort((a, b) => range(a, q) - range(b, q))[0];
    assert(stall);
    await locate(q);
    await map();
    await center();
    await snap(name === '青云路' ? 'm51Qingyun' : 'm51Dongdu');
    const label = page.locator(`.paper g[data-sight="${sights.indexOf(q)}"]`).filter({ hasText: name });
    const pin = page.locator(`.paper g[data-where="${stall.x},${stall.z},${stall.y}"] circle`);
    assert.equal(await pin.count(), 1);
    await label.click({ timeout: 4000 });
    assert.equal((await focus()).name, name);
    await map();
    await locate(q);
    await map();
    await center();
    await pin.click({ timeout: 4000 });
    assert(range(await focus(), stall) < 0.01);
    await map();
  };
  await checkCorner('青云路');
  await checkCorner('东都百货');
  await locate(point(bridgeWalkExit.x - 6, bridgeWalkExit.z, bridgeWalkExit.y));
  const ring = await page.locator(`#dynamic [transform="translate(${bridgeWalkExit.x} ${bridgeWalkExit.z})"] ellipse`).getAttribute('transform', { timeout: 3000 });
  assert(!/^rotate\(0\)$/.test(ring));
  await snap('m51Deck');
  await page.evaluate(() => { window.stage.g.save.deep = 1; });
  await locate(lifts[0]);
  assert.equal(await page.locator('#dynamic [fill="#73ffcf"]').count(), 1);
  await snap('m51Lift');
  await map();
  await center();
  await snap('m51LiftMap');
  console.log('PASS two clickable street/stall pairs, angled pad and underground lift');
}, 'markers-test51', 1100, 640);
