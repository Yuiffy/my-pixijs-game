process.env.FIXED = '20';
const { verify } = require('./verify.cjs');
const drive = require('./drive.cjs');
const { Game, fresh, posts, point, build, production } = require('./sim.cjs');
const ensure = require('node:assert/strict');
{
  const s = {
    ...fresh(),
    bank: 2000,
    alloy: 30,
    kits: 4,
    owned: ['shiori'],
    jobs: { shiori: '制造' },
    autoPack: false,
    room: 2,
    blades: 3,
  };
  for (let i = 0; i < 6; i++) {
    build(s, i);
    build(s, i);
  }
  ensure.equal(s.projects.length, 6);
  for (let i = 0; i < 330; i++) production(s, 0.1);
  ensure.equal(s.traded, 1);
  ensure.equal(s.blades, 3);
  const g = new Game(s);
  g.start(19);
  ensure(g.powered);
  const p = g.player;
  p.hp = 2;
  g.hit(g.actors[1], p, true);
  ensure.equal(p.hp, 65);
  ensure.equal(s.kits, 2);
  g.actors = [p];
  p.bag = 168;
  Object.assign(p, posts[1]);
  g.freeze = 0;
  g.key('KeyE');
  ensure(g.post.remaining > 0);
  g.rawHits++;
  g.tick(0.01);
  ensure.equal(g.post.remaining, 0);
  ensure.equal(g.post.sent, 0);
  g.key('KeyE');
  for (let i = 0; i < 190; i++) g.tick(1 / 60);
  ensure.equal(s.shipped, 168);
  ensure.equal(p.bag, 0);
  const old = s.bank;
  g.finish(false, 'test');
  ensure.equal(s.bank, old);
  console.log('Six projects and in-flight loss OK');
}
verify(async (ctx) => {
  const { page, snap, state, step, assert } = ctx;
  await page.addInitScript(() => {
    if (!localStorage.getItem('oshi.wuxing.1'))
      localStorage.setItem('oshi.wuxing.1', JSON.stringify({ owned: ['otter'], bank: 160, alloy: 3, room: 1 }));
  });
  await page.reload();
  await page.waitForSelector('#base');
  await page.click('#base');
  await step(50);
  const key = (k) => page.keyboard.press(k),
    { move, aim } = drive(ctx);
  await key('b');
  await page.click('[data-tab="4"]');
  await page.click('[data-project="0"]');
  await snap('engineering');
  await page.click('#launch');
  await key('g');
  await step(110);
  await move(0, 30);
  await move(-6.36, 30);
  await aim(-Math.PI / 2, 0.13);
  console.log('at booth', (await state()).prompt);
  await snap('post');
  await key('e');
  await step(1030);
  await snap('posting');
  await step(2200);
  const interrupted = await state();
  if (!interrupted.save.shipped) {
    assert.equal(interrupted.post.remaining, 0);
    assert(interrupted.player.hp < 145);
    await key('q');
    await step(230);
    await key('c');
    await step(1200);
    if ((await state()).lock >= 0) await key('q');
    await move(-6.36, 30);
    await aim(-Math.PI / 2, 0.13);
    await key('e');
    await step(3320);
  }
  for (let n = 0; n < 5; n++) {
    const here = await state();
    if (here.save.shipped) break;
    console.log(
      'defend',
      here.actors
        .filter((a) => a.act !== 'out' && Math.hypot(a.x + 6.36, a.z - 30) < 9)
        .map((a) => [a.name, a.act, a.x, a.z, a.hp]),
      here.prompt,
    );
    if (!here.post.remaining) {
      if (here.lock >= 0) await key('q');
      await move(-6.36, 30);
      await key('e');
    }
    if ((await state()).lock < 0) await key('q');
    await page.mouse.down();
    await step(3350);
    await page.mouse.up();
    await step(460);
  }
  const s = await state();
  console.log('stored', s.post, s.save.bank);
  assert(s.save.shipped >= 10);
  await key('Escape');
  await page.click('#retire');
  await page.click('#retire');
  await snap('insured');
  await page.reload();
  await page.waitForSelector('#base');
  assert.equal((await state()).save.bank, s.save.bank);
});
