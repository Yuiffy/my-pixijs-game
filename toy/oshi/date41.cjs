process.env.FIXED = '41';
const { verify } = require('./verify.cjs');
require('./fixture.cjs')(
  'date41',
  'window.startDate=()=>{save.owned=["sui","sui-cat"];menu("house");desk.tab=8;menu("base")};',
);
verify(async ({ page, step, snap, assert }) => {
  await page.evaluate(() => window.startDate());
  await page.click('[data-date="sui-cat"]');
  await step(100);
  const q = () =>
    page.evaluate(() => {
      let { g } = stage,
        o = g.outing;
      return [g.player.x, g.player.z, o.partner.x, o.partner.z, o.bond];
    });
  const move = async (x, z, pitch) => {
    await page.evaluate(
      ([x, z, pitch]) => {
        Object.assign(stage.g.player, { x, z, y: 0 });
        stage.g.yaw = 0;
        stage.g.pitch = pitch;
      },
      [x, z, pitch],
    );
    await step(150);
  };
  await move(-8, -181, -0.16);
  await snap('north41');
  await move(-23, -195.9, 0);
  await page.keyboard.press('e');
  await step(550);
  await snap('bars41');
  await step(1750);
  await snap('pull41');
  await page.keyboard.press('e');
  await step(100);
  const before = await q();
  await page.keyboard.down('w');
  await step(110);
  const after = await q();
  console.log(before, after);
  await page.keyboard.up('w');
  assert.deepEqual(before.slice(2), after.slice(2));
  await page.keyboard.press('f');
  await step(180);
  console.log(await q());
  assert.equal((await q())[4], 'hand');
  await snap('hand41');
  await page.keyboard.down('f');
  await step(430);
  await page.keyboard.up('f');
  await step(80);
  assert.equal((await q())[4], 'carry');
  await snap('carry41');
  await page.keyboard.press('f');
  await step(100);
  await page.keyboard.press('r');
  await step(1700);
  assert.equal((await q())[4], 'ride');
  await snap('ride41');
  const start = await q();
  await page.keyboard.down('a');
  await step(2000);
  await page.keyboard.up('a');
  const end = await q();
  assert(Math.hypot(start[0] - end[0], start[1] - end[1]) > 1);
  await page.keyboard.press('f');
  await step(100);
  await move(0, -161, 0);
  await page.keyboard.down('w');
  const pace = async () => {
    const z = (await q())[1];
    await step(500);
    return 2 * (z - (await q())[1]);
  };
  const slow = await pace();
  await page.keyboard.press('CapsLock');
  const normal = await pace();
  await page.keyboard.down('Shift');
  const fast = await pace();
  const sample = () => page.evaluate(() => {
    const { player, outing } = stage.g;
    const a = outing.partner;
    return { gap: Math.hypot(player.x - a.x, player.z - a.z), pace: a.pace };
  });
  await step(2100);
  const chasing = await sample();
  await snap('chase41');
  await page.keyboard.up('Shift');
  await page.keyboard.up('w');
  await step(1800);
  const settled = await sample();
  console.log({ slow, normal, fast, chasing, settled });
  assert(chasing.pace > normal && chasing.gap < 4);
  assert(settled.gap < 2 && settled.pace < 0.1);
  assert(slow > 0 && slow < normal && normal < fast);
});
