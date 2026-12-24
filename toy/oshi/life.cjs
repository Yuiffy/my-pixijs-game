process.env.FIXED = '37';
const { verify } = require('./verify.cjs');
verify(async ({ page, step, state, assert, snap }) => {
  await page.evaluate(() =>
    localStorage.setItem(
      'oshi.wuxing.1',
      JSON.stringify({
        owned: ['sui'],
        jobs: { sui: '休息' },
        room: 2,
        homeTech: { loft: 1, pet: 1 },
      }),
    ),
  );
  await page.reload();
  await page.click('#base');
  await step(120);
  const home = async () => (await state()).house;
  const move = async (k, t) => {
    await page.keyboard.down(k);
    await step(t);
    await page.keyboard.up(k);
  };
  const use = async (k) => {
    await page.keyboard.press(k);
    await step(160);
    return home();
  };
  await move('w', 470);
  await move('a', 800);
  assert.equal((await use('f')).companion, 'sui');
  await move('d', 400);
  await page.evaluate(() => window.turnOshi(570));
  await step(180);
  await snap('hand37');
  await page.evaluate(() => window.turnOshi(-570));
  assert((await use('g')).holding);
  await move('d', 1060);
  await move('s', 540);
  await snap('carry37');
  const bed = await use('t');
  assert.equal(bed.companion, '');
  assert.equal(bed.staff[0].using, 'homeBed0');
  await page.evaluate(() => window.turnOshi(790, 147));
  await step(220);
  await snap('bed37');
  assert((await use('g')).holding);
  await page.evaluate(()=>window.turnOshi(-790,-147));
  const {player}=await home();
  await move('w',player.z*1000/2.449);
  await move('d',(9.92-player.x)*1000/2.449);
  await move('s',1110);
  await move('d',4900);
  assert((await home()).player.y>3.9);
  await snap('stairsCarry');
  assert(!(await use('g')).holding);
  await require('./walk-home.cjs')(page, step, false);
  assert((await home()).player.y===0);
  await step(5000);
  assert((await home()).staff[0].pace > 0);
  console.log('Hand, carry, settle, transfer, release and return verified');
}, process.argv[2]);
