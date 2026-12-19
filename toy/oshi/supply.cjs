process.env.FIXED = process.argv[2] || '2';
const { verify } = require('./verify.cjs');
const drive = require('./drive.cjs');
verify(async (ctx) => {
  const { page, state, step, snap, assert } = ctx;
  const key = (k) => page.keyboard.press(k);
  await page.click('#launch');
  const { move, aim } = drive(ctx);
  await step(32400);
  const s = await state(),
    d = s.parcel,
    site = d.drop;
  console.log('offer', s.mode, d.site, d.stage, s.time, s.player.hp);
  assert.equal(d.stage, 'flight');
  assert.equal(d.reserve.length, 1);
  await key('m');
  await snap('dropmap');
  await page.getByRole('button', { name: /空投/ }).click();
  await key('m');
  const stand = site.z < 0 ? site.z + 5 : site.z + 8;
  await move(site.x - 6, stand, site.y, true, 38);
  let cur = await state();
  const diag = (v) =>
    console.log(
      'status',
      v.time,
      v.parcel.stage,
      v.player.hp,
      v.player.x,
      v.player.z,
      v.prompt,
      v.actors
        .filter((a) => a.act !== 'out' && Math.hypot(a.x - site.x, a.z - site.z) < 8)
        .map((a) => [a.name, a.hp, a.act, a.x, a.z]),
    );
  diag(cur);
  await aim(Math.atan2(site.x - cur.player.x, cur.player.z - site.z), -0.158);
  if (cur.time < 42.7) await step((42.7 - cur.time) * 1000);
  await snap('incoming');
  cur = await state();
  diag(cur);
  // The king can join the fight here. Stay behind the shield until the final approach,
  // then rush the box instead of asking the walking helper to defeat every nearby unit.
  await page.keyboard.down('f');
  await step(Math.max(1, (d.landing - 1.22 - cur.time) * 1000));
  await page.keyboard.up('f');
  await step(95);
  for (let i = 0; i < 16; i++) {
    const a = await state();
    const p = a.player;
    if (Math.hypot(p.x - site.x, p.z - site.z) < 1.89) break;
    await aim(Math.atan2(site.x - p.x, p.z - site.z), 0.22);
    await page.keyboard.down('Shift');
    await page.keyboard.down('w');
    await step(138);
    await page.keyboard.up('w');
    await page.keyboard.up('Shift');
  }
  await aim(0, 0.2);
  cur = await state();
  if (cur.time < 46.45) await step((46.45 - cur.time) * 1000);
  diag(await state());
  await snap('supply');
  for (let i = 0; i < 12; i++) {
    if ((await state()).parcel.stage === 'claimed') break;
    await key('e');
    await step(70);
  }
  const end = await state();
  diag(end);
  assert.equal(end.parcel.stage, 'claimed');
  assert.equal(end.bonus, 2);
  await snap('parcel');
});
