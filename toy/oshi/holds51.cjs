// Exercise the compact HUD and the exact band where a player can stay in
// the circle but cannot start a second hold. Use test actors only.
process.env.FIXED = '6';
const { verify } = require('./verify.cjs');
const { ferry, vault, circuits } = require('./sim.cjs');

require('./fixture.cjs')('holds51');

verify(async ({ page, state, snap, step, assert }) => {
  const press = (s) => page.keyboard.press(s);
  const hud = (id) => page.locator(`#${id}`).innerText();
  const pos = async (q) => {
    await page.evaluate(({ x, y, z }) => {
      const { g } = window.stage;
      Object.assign(g.player, { x, y, z, vy: 0, act: 'idle', jumping: false });
      g.actors = [g.player];
    }, q);
    await step(130);
  };
  const bar = async (edge) => {
    const stats = await page.evaluate(() => {
      const area = document.querySelector('#prompt').getBoundingClientRect();
      const line = document.querySelector('#prompt [data-hold]');
      const pick = document.querySelector('#downChoice').getBoundingClientRect();
      return {
        value: Number(line.dataset.hold),
        width: line.getBoundingClientRect().width,
        fill: line.firstElementChild.getBoundingClientRect().width,
        inside: area.left >= 0 && area.right <= window.innerWidth && area.top > 0 && area.bottom <= window.innerHeight,
        separated: !pick.height || pick.top > area.bottom,
      };
    });
    assert(stats.inside && stats.separated && stats.width >= 164 && stats.fill > 0, JSON.stringify(stats));
    assert(Math.abs(stats.value - (100 * stats.fill) / stats.width) < 1);
    assert.equal((await hud('prompt')).includes('往圈内走'), edge);
    assert.equal((await state()).prompt.includes('往圈内走'), edge);
    assert.equal(await page.locator('#prompt kbd').count(), 0);
  };

  await page.click('#launch');
  await step(270);
  const door = await page.evaluate(() => {
    const { g } = window.stage;
    const foe = g.actors.find((a) => a.role !== 'cookie' && a.role !== 'imp');
    window.stage.foe = foe;
    g.player.bag = 71;
    g.power = 2;
    return g.doors[0];
  });
  await pos(vault);
  assert.match(await hud('prompt'), /未通电/);
  await press('e');
  await step(100);
  assert.equal((await state()).focus.name, circuits[2].name);
  await snap('n51Power');
  await pos(circuits[2]);
  await press('e');
  await step(100);
  assert.equal((await state()).focus.name, vault.name);
  await pos(vault);
  await press('e');
  await page.evaluate(() => {
    const { g } = window.stage;
    g.actors = [g.player];
  });
  await step(3050);
  await bar(false);
  assert.match(await hud('center'), /天台金库.*开启中/);
  assert.match(await hud('mission'), /警戒圈内.*6 米/);
  assert.doesNotMatch(await hud('marks'), /天台金库/);
  await snap('n51Vault');
  await pos(door);
  await press('e');
  await step(2450);
  await bar(false);
  await snap('n51Hold');
  await page.setViewportSize({ width: 960, height: 540 });
  await pos({ ...door, x: door.x + 3.69 });
  await bar(true);
  await snap('n51Edge');
  await page.evaluate(() => {
    const { foe, g } = window.stage;
    Object.assign(foe, { x: g.player.x - 1, y: g.player.y, z: g.player.z, id: 1, act: 'down', hp: 0, down: 24, vy: 0 });
    g.actors.push(foe);
  });
  await step(600);
  await bar(true);
  assert.match(await hud('downChoice'), /俘获/);
  await snap('n51Clutch');
  await press('e');
  await step(140);
  assert(await page.evaluate(() => !!window.stage.g.captive));
  await pos({ ...door, x: door.x + 4.15 });
  assert.equal(await page.locator('#prompt [data-hold]').count(), 0);
  assert.match(await hud('notice'), /撤离中断/);
  await page.evaluate(() => {
    const { g } = window.stage;
    g.album.stamps.push(10);
    Object.assign(g.boat, { called: true, arrival: 1.2 });
  });
  await pos(ferry);
  assert.equal(await page.locator('#prompt kbd').count(), 0);
  assert.match(await hud('center'), /即将靠岸/);
  await step(1200);
  assert.equal(await page.locator('#prompt kbd').count(), 1);
  assert.match(await hud('prompt'), /35 矿石.*4 合金/);
  await press('e');
  await step(1450);
  await pos({ ...ferry, x: ferry.x + 4.52 });
  await bar(true);
  assert.match(await hud('center'), /水上巴士.*登船中/);
  assert.match(await hud('mission'), /甲板绿圈.*71/);
  assert.doesNotMatch(await hud('marks'), /E 登船/);
  await snap('n51Boat');
  await step(1630);
  assert.equal((await state()).mode, 'result');
  await snap('n51Sailed');
}, 'dev', 1152, 648);
