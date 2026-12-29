// A held guard is observable in gameplay, unlike a cosmetic pressed class.
// Send one touchEnd for the right finger. An empty touchEnd ends BOTH fingers.
const assert = require('node:assert/strict');

module.exports = async function checkControls({ page, frame, get, touch, tap, wait, report }) {
  const client = await page.context().newCDPSession(page);
  const send = (type, ...touchPoints) => client.send('Input.dispatchTouchEvent', { type, touchPoints });
  // CDP can acknowledge touchMove before Chromium dispatches pointermove.
  // Observe the event itself, not the expected game response, as the barrier.
  await frame.evaluate(() => {
    window.lastTouchX = null;
    document.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') window.lastTouchX = e.clientX;
    }, true);
  });
  const drag = async (held, point) => {
    await send('touchMove', held, point);
    await frame.waitForFunction((x) => Math.abs(window.lastTouchX - x) < 2, point.x, { timeout: 5000 });
  };
  const step = (ms) => frame.evaluate((n) => window.advanceTime(n), ms);
  const center = async (key, id) => {
    const r = await frame.locator(`[data-touch="${key}"]`).boundingBox();
    assert(r && r.width && r.height, key);
    return { id, x: r.x + r.width / 2, y: r.y + r.height / 2 };
  };
  const dist = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);
  const state = async (name, held, action) => {
    const { mode, player } = await get();
    const down = await frame.locator('#touchPad .down').evaluateAll((nodes) => nodes.map((n) => n.dataset.touch));
    console.log(name, mode, down.join('+'), player.act, player.x, player.z);
    assert.equal(mode, 'raid');
    assert.deepEqual(down, held, name);
    assert.equal(player.act, action, name);
    return player;
  };
  await touch('more');
  const stick = await center('move', 1);
  const run = { ...stick, y: stick.y - 32 };
  const block = await center('KeyF', 2);
  const both = ['move', 'KeyF'];
  const press = async () => {
    await send('touchStart', run, block);
    await step(330);
    return state('guard', both, 'block');
  };
  await send('touchStart', stick);
  await send('touchMove', run);
  const guard = await press();
  await step(150);
  const walking = await state('guard walk', both, 'block');
  assert(dist(guard, walking) > 0.15);
  await report('guard');
  await send('touchEnd', block);
  await step(140);
  const released = await state('second finger up', ['move'], 'idle');
  assert(dist(walking, released) > 0.25);

  await press();
  const away = { ...block, x: block.x - 105 };
  await drag(run, away);
  await step(150);
  const outside = await state('drag outside guard', ['move'], 'idle');
  await drag(run, block);
  await step(120);
  const inside = await state('no re-arm', ['move'], 'idle');
  assert(dist(outside, inside) > 0.25);
  await send('touchEnd', block);
  await press();
  await frame.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await wait('pause');
  assert.equal(await frame.locator('#touchPad .down').count(), 0);
  await frame.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await send('touchCancel');
  await tap('resume');
  await wait('raid');
  await step(100);
  const resume = await state('resume', [], 'idle');
  await step(320);
  assert(dist(resume, await state('released', [], 'idle')) < 0.05);
  await report('resume');
  await send('touchStart', run);
  await step(180);
  assert(dist(resume, await state('fresh input', ['move'], 'idle')) > 0.3);
  await send('touchEnd');
  await state('done', [], 'idle');
};
