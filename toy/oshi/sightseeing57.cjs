// water = Chromium touch controls and early return, sail = WebKit round trip.
// Both read public game state from the actual split pack. WebKit uses keys
// for sustained movement as it lacks the Chrome multi-touch driver.
const assert = require('node:assert/strict');
const serial = require('./serial.cjs');

module.exports = async function sightseeing({ page, frame, get, touch, tap, wait, report, wk }) {
  await tap('roam');
  await wait('raid');
  const stock = () => frame.evaluate(() => localStorage.getItem('oshi.wuxing.1'));
  const initial = await stock();
  const launch = frame.locator('[data-stroll="12"]');
  async function visibleRoutes(all) {
    const fit = await launch.evaluate((b) => {
      const { top, bottom } = b.closest('.pins').getBoundingClientRect();
      const first = b.getBoundingClientRect();
      const more = [...b.parentNode.querySelectorAll('button')].map((v) => v.getBoundingClientRect());
      const back = document.querySelector('#resume').getBoundingClientRect();
      const clear = document.querySelector('[data-pin="-1"]').getBoundingClientRect();
      return {
        first: first.top >= top - 1 && first.bottom <= bottom + 1 && b === b.parentNode.firstElementChild,
        last: Math.max(...more.map((v) => v.bottom)) - bottom,
        minimum: Math.min(...more.map((v) => v.height)),
        controls: back.right <= clear.left && clear.bottom <= window.innerHeight + 1,
      };
    });
    assert(fit.first && fit.controls && fit.minimum >= 30, JSON.stringify(fit));
    if (all) assert(fit.last <= 1, JSON.stringify(fit));
  }
  await touch('KeyM');
  await wait('map');
  await visibleRoutes(true);
  await report('map');
  await launch.tap();
  await wait('raid');
  assert.equal((await get()).focus.name, '酒店西梯');
  await frame.waitForFunction(() => document.querySelector('#mission').textContent.includes('迎船'));
  assert.doesNotMatch(await frame.innerText('#mission'), /M 清除/);
  await report('welcome');
  await touch('KeyM');
  await wait('map');
  assert.equal(await frame.locator('.strolls .selected').count(), 1);
  await serial([[390, 844], [568, 320], [667, 375], [844, 390]], async ([width, height]) => {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(225);
    await visibleRoutes(width >= 667);
    await report(`map${width}`);
    await frame.locator('[data-stroll="11"]').tap({ trial: true, timeout: 3500 });
    await frame.locator('.pins').evaluate((e) => { e.scrollTop = 0; });
  });
  await launch.tap();
  await wait('raid');
  assert.equal((await get()).focus.name, '酒店西梯');

  async function visit(name) {
    await touch('KeyM');
    await wait('map');
    await frame.locator(`[data-hop][title*="${name}"]`).tap();
    await wait('raid');
    assert((await get()).roaming && !(await get()).focus);
  }
  await visit('酒店天台');
  await report('terrace');
  await visit('东门城楼');
  await report('gate');
  const control = wk ? null : await page.context().newCDPSession(page);
  const send = (type, ...touchPoints) => control.send('Input.dispatchTouchEvent', { type, touchPoints });
  async function walk(until, x = 0, y = -44) {
    if (wk) {
      const key = x < 0 ? 'a' : 'w';
      await page.keyboard.down(key);
      try {
        await frame.waitForFunction(until, null, { timeout: 20000 });
      } finally {
        await page.keyboard.up(key);
      }
      return;
    }
    const pad = await frame.locator('[data-touch="move"]').boundingBox();
    const p = { id: 1, x: pad.x + pad.width / 2, y: pad.y + pad.height / 2 };
    await send('touchStart', p);
    await send('touchMove', { ...p, x: p.x + x, y: p.y + y });
    try {
      await frame.waitForFunction(until, null, { timeout: 15000 });
    } finally {
      await send('touchEnd');
    }
  }
  await walk(() => JSON.parse(window.render_game_to_text()).player.z < 60.58);
  await report('vault');
  await walk(() => JSON.parse(window.render_game_to_text()).player.z < 48.2);
  await report('north');
  await visit('客运码头');
  await walk(() => JSON.parse(window.render_game_to_text()).player.z > 149.5);
  assert.match((await get()).prompt, /呼叫水上巴士/);
  await report('button');
  await touch('KeyE');
  await page.waitForTimeout(200);
  const called = await get();
  assert(!called.boat.called && !called.prompt);
  await walk(() => JSON.parse(window.render_game_to_text()).player.z > 172.33);
  await report('turn');
  await walk(() => JSON.parse(window.render_game_to_text()).player.x > -0.85, -42, 0);
  await report('crossing');
  const step = async (ms) => {
    await frame.evaluate((dt) => window.advanceTime(dt), ms);
    await page.waitForTimeout(175);
  };
  await step(16500);
  const pier = await get();
  assert(!pier.boat.called && pier.prompt === '登船夜游' && pier.time - called.time >= 18);
  await report('docked');
  await touch('KeyE');
  await frame.waitForFunction(() => JSON.parse(window.render_game_to_text()).prompt === '回到码头');
  await step(4400);
  assert.equal(await frame.locator('[data-touch=move]').count(), 0);
  assert.equal(await frame.locator('[data-touch=KeyE]').textContent(), '上岸');
  await report('cabin');
  if (wk) {
    await touch('Escape');
    await wait('pause');
    const paused = await get();
    await step(3900);
    assert.equal((await get()).time, paused.time);
    await report('pause');
    await tap('resume');
    await wait('raid');
    await step(11800);
    await report('jets');
    await page.setViewportSize({ width: 390, height: 844 });
    await step(400);
    assert(await frame.locator('[data-touch=KeyE]').isVisible());
    await report('portrait');
    await page.setViewportSize({ width: 844, height: 390 });
    await step(540);
    assert.equal(await frame.locator('[data-touch=move]').count(), 0);
    assert.equal(await frame.locator('[data-touch=KeyE]').textContent(), '上岸');
    await report('landscape');
    await step(31000);
    assert.match(await frame.innerText('#center'), /船已靠岸/);
    await report('return');
  } else {
    await serial([[12600, 'river'], [6500, 'town'], [6700, 'bridge']], async ([ms, name]) => {
      await step(ms);
      await report(name);
    });
    const prior = await get();
    const canvas = await frame.locator('canvas').first().boundingBox();
    const finger = { id: 2, x: canvas.x + canvas.width * 0.61, y: canvas.y + canvas.height * 0.45 };
    await send('touchStart', finger);
    await send('touchMove', { ...finger, x: finger.x - 126 });
    await send('touchEnd');
    await page.waitForTimeout(200);
    assert(Math.abs((await get()).yaw - prior.yaw) > 0.21);
    await report('look');
  }
  await touch('KeyE');
  await page.waitForTimeout(650);
  const shore = await get();
  assert.equal(shore.prompt, '登船夜游');
  assert.equal(shore.player.x, pier.player.x);
  assert.equal(shore.player.z, pier.player.z);
  assert.equal(shore.yaw, pier.yaw);
  assert(await frame.locator('[data-touch=move]').isVisible());
  await report('landing');
  if (wk) {
    // Leave from the pause menu while on a second trip. The next raid
    // must have its regular camera and touch controls, with no saved fare.
    await touch('KeyE');
    await step(12700);
    assert.equal((await get()).prompt, '回到码头');
  }
  await touch('Escape');
  await wait('pause');
  await tap('endRoam');
  await wait('title');
  assert.equal(await stock(), initial);
  await tap('launch');
  await wait('raid');
  const raid = await get();
  assert(!raid.roaming && raid.prompt !== '回到码头');
  assert(await frame.locator('[data-touch=move]').isVisible());
  assert.equal(JSON.parse(await stock()).runs, pier.save.runs + 1);
  await report('raid');
};
