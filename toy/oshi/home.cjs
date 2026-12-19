process.env.FIXED = '40';
const { verify } = require('./verify.cjs');
verify(async ({ page, snap, state, step, assert }) => {
  const key = (k) => page.keyboard.press(k);
  const move = async (k, t) => {
    await page.keyboard.down(k);
    await step(t);
    await page.keyboard.up(k);
  };
  const turn = async (yaw) =>
    page.evaluate((target) => {
      const s = JSON.parse(window.render_game_to_text());
      window.turnOshi(Math.round((target - s.yaw) / 0.0026));
    }, yaw);
  await page.click('#base');
  await step(500);
  await snap('flat');
  await move('w', 1510);
  await move('a', 810);
  assert.equal((await state()).house.near.id, 'drill');
  await key('e');
  await step(500);
  await key('e');
  await step(200);
  assert.equal((await state()).save.bank, 4);
  await key('b');
  await snap('workshop');
  await page.addInitScript(() =>
    localStorage.setItem(
      'oshi.wuxing.1',
      JSON.stringify({
        bank: 580,
        runs: 6,
        wins: 4,
        worker: 'sui',
        owned: ['sui', 'otter', 'nana', 'shiori', 'mofu', 'mizuki', 'nagisa'],
      }),
    ),
  );
  await page.reload();
  await page.waitForSelector('#launch');
  await page.click('#base');
  await step(700);
  await snap('residents');
  await key('b');
  await page.click('[data-buy="room"]');
  for (let i = 0; i < 5; i++) await page.click('[data-buy="alloy"]');
  await page.click('[data-buy="belt"]');
  await page.click('[data-buy="room"]');
  await page.click('[data-tab="1"]');
  for (const [r, j] of Object.entries({
    sui: '采矿',
    otter: '搬运',
    nana: '冶炼',
    shiori: '制造',
    nagisa: '侦察',
    mizuki: '医务',
    mofu: '回收',
  }))
    await page.selectOption('[data-role="' + r + '"]', { value: j });
  await snap('jobs');
  await key('b');
  await step(300);
  assert.equal((await state()).save.room, 2);
  await move('w', 740);
  await move('a', 3100);
  await turn(0);
  await step(410);
  await snap('smelt');
  await step(52000);
  const s = await state();
  console.log(s.save.produced, s.save.kits, s.save.blades, s.save.alloy, s.save.scans);
  assert(s.save.kits && s.save.blades && s.save.scans && s.save.produced > 10);
  await turn(Math.PI / 2);
  await move('w', 6000);
  await turn(0);
  await step(440);
  await snap('radio');
  await key('b');
  await page.click('#launch');
  await step(150);
  const raid = await state();
  assert(raid.buff && raid.scan && raid.player.med === 4);
  console.log('Pack applied', raid.player.med);
}, process.argv[2]);
