const { verify } = require('./verify.cjs');
const { Game, fresh, practice, encounters, wildlife, visible, clear, floor, dist } = require('./sim.cjs');
const assert = require('node:assert/strict');

const save = fresh();
Object.assign(save, { runs: 82, bank: 1351, alloy: 25, owned: ['sui', 'manqu', 'otter'] });
const saved = JSON.stringify(save);
const game = new Game(save, () => {
  throw Error('practice attempted to save');
});
for (const stage of encounters) {
  const { role, start, perch } = stage;
  practice(game, role, stage);
  const p = game.player;
  assert(visible(p, game.actors[1]));
  for (const s of [start, perch]) {
    assert(clear(s, 0.48), role);
    assert.equal(floor(s.x, s.z, s.y), s.y);
  }
  const fields = new Set();
  for (let i = 0; i < 60 * 42; i++) {
    game.tick(1 / 60);
    for (const b of game.bursts) if (b.field) fields.add(b.field.style);
  }
  console.log(role, game.practice.losses, [...fields]);
  assert(game.practice.losses > 0, role + ' idle player must lose at least once');
  if (role !== 'manqu') assert(fields.size > 0, role + ' hazard');
  game.key('KeyT');
  assert.equal(game.bursts.length, 0);
  assert.equal(game.actors[1].hp, wildlife[role].hp);
  assert.equal(game.actors[1].phase, 1);
  assert.equal(dist(p, start), 0);
  const e = game.actors[1];
  e.hp = 1;
  game.hit(p, e, true);
  assert.equal(game.practice.wins, 1);
  for (let i = 0; i < 90; i++) game.tick(1 / 60);
  assert.equal(game.actors[1].hp, wildlife[role].hp);
  assert.equal(p.bag, 0);
  game.key('KeyG');
  assert.equal(game.practice.style, 1);
  for (let i = 0; i < 6; i++) {
    game.key('Digit' + (i + 1));
    for (let j = 0; j < 95; j++) game.tick(1 / 60);
    assert.equal(game.player.weapon, i);
    assert.equal(game.player.hp, game.player.max);
  }
  game.key('KeyG');
  assert.equal(game.practice.style, 0);
  p.x = perch.x + 30;
  game.tick(1 / 60);
  assert.equal(dist(p, start), 0);
  assert.equal(JSON.stringify(save), saved);
}
if (process.argv.includes('--sim')) process.exit(0);
process.env.FIXED = '43';
if (!process.argv.includes('--packed')) require('./fixture.cjs')('encounters43');
verify(
  async ({ page, step, state, snap }) => {
    const press = (k) => page.keyboard.press(k);
    await page.click('#archive');
    await page.click('#wildTab');
    await page.waitForSelector('[data-encounter] img');
    const before = (await state()).save;
    const sentinel = await page.evaluate(() => localStorage.getItem('oshi.wuxing.1'));
    await snap('wildBook43');
    for (const [i, stage] of encounters.entries()) {
      const { role } = stage;
      const selector = '[data-encounter="' + i + '"] ' + (i % 2 ? 'img' : 'strong');
      await page.click(selector);
      await step(320);
      const s = await state();
      assert.equal(s.practice.site.role, role);
      assert.equal(s.actors.find((a) => a.wild)?.model, role);
      assert.equal(s.mode, 'raid');
      await step(1430);
      await snap('bookFight' + i);
      await press('g');
      await press('4');
      await step(100);
      const t = await state();
      assert.equal(t.practice.style, 1);
      assert.equal(t.player.weapon, 3);
      await press('g');
      await press('t');
      await step(80);
      assert.equal((await state()).practice.style, 0);
      await press('Escape');
      await page.click('#endPractice');
      assert.equal((await state()).mode, 'archive');
      assert(await page.locator('#wildTab.selected').isVisible());
      await page.setViewportSize(
        [
          { width: 960, height: 540 },
          { width: 680, height: 720 },
          { width: 1920, height: 1080 },
          { width: 1366, height: 768 },
        ][i],
      );
      await step(70);
      await page.locator('.encounters img').evaluateAll((images) => Promise.all(images.map((img) => img.decode())));
      const ok = await page
        .locator('.encounters')
        .evaluate((el) =>
          Array.from(el.querySelectorAll('button')).every(
            (b) =>
              b.scrollWidth <= b.clientWidth + 2 &&
              b.scrollHeight <= b.clientHeight + 2 &&
              b.querySelector('img').naturalWidth > 0,
          ),
        );
      if (i < 2) await snap('bookLayout' + i);
      if (!ok)
        console.log(
          await page
            .locator('.encounters button')
            .evaluateAll((bs) =>
              bs.map((b) => [
                b.clientWidth,
                b.scrollWidth,
                b.clientHeight,
                b.scrollHeight,
                b.lastElementChild.clientHeight,
              ]),
            ),
        );
      assert(ok);
    }
    const after = (await state()).save;
    assert.deepEqual(before, after);
    assert.equal(sentinel, await page.evaluate(() => localStorage.getItem('oshi.wuxing.1')));
    await page.click('#backTitle');
    await page.click('#launch');
    await step(320);
    const s = await state();
    assert.equal(s.save.runs, 1);
    assert.equal(s.practice, null);
    assert(s.actors.some((a) => a.wild === 'xingsha'));
    console.log('All four practice bouts, UI, controls, fresh save and campaign return checked.');
  },
  'dev',
  1366,
  768,
);
