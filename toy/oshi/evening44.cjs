process.env.FIXED = '44';
const packed = process.argv.includes('--packed');
if (!packed) require('./fixture.cjs')('evening44', 'window.getHome=()=>house;');
const { techNodes, roster } = require('./sim.cjs');
const { verify } = require('./verify.cjs');
const names = process.argv.slice(2).filter((s) => !s.startsWith('--'));
const partner = names[0] || 'sui-cat';
const all = [
  'hug',
  'drinks',
  'supper',
  'pillow',
  'sway',
  'lean',
  'film',
  'lights',
  'duet',
  'tea',
  'portrait',
  'reading',
  'cakes',
  'breeze',
  'muse',
];
const acts = names.length > 1 ? names.slice(1) : all;
const crowd = process.argv.includes('--crowd');
const every = process.argv.includes('--all');
const debug = process.argv.includes('--debug');
const fast = process.argv.includes('--fast');
const tag = process.argv.includes('--tag') ? 'mix' : partner;
verify(
  async ({ page, step, state, snap, assert }) => {
    const key = (k) => page.keyboard.press(k),
      click = (s) => page.locator(s).click({ timeout: 15000 });
    const home = async () => (await state()).house;
    const event = async () => (await home()).evening;
    const act = async () => {
      const d = await event();
      return d?.phase;
    };
    const visible = process.argv.includes('--suite') ? false : true;
    const tech = Object.fromEntries(techNodes.map((n) => [n.id, n.tier]));
    const owned = crowd ? roster : [partner, 'otter', 'manqu'].filter((r, i, a) => a.indexOf(r) === i);
    const hiddenResidents = crowd ? [] : owned.filter((r) => r !== partner);
    const jobs = Object.fromEntries(owned.map((r) => [r, '休息']));
    const layout = [
      { kind: 14, x: 23.5, z: 4.75, turn: 2 },
      { kind: 13, x: 28.25, z: 4.75, turn: 3 },
      { kind: 12, x: 21, z: -2.5, turn: 1 },
    ];
    const start = { layout, homeSky: 0, room: 2, homeTech: tech, owned, hiddenResidents, jobs, autoTeam: false };
    await page.evaluate((s) => localStorage.setItem('oshi.wuxing.1', JSON.stringify(s)), start);
    await page.reload();
    await click('#base');
    await step(190);
    for (let k = 0; k < 60 && (await home())?.staff.length !== owned.length - hiddenResidents.length; k++) {
      await page.waitForTimeout(60);
      await step(16);
    }
    const shot = async (name) => {
      if (visible) await snap('evening-' + tag + '-' + name);
    };
    const verifyAll = async (item) => {
      const i = all.indexOf(item);
      await key('b');
      await click('[data-tab="8"]');
      if (i === 0 && !fast) await shot('menu');
      if (hiddenResidents.length) assert(await page.isDisabled('[data-stay="' + hiddenResidents[0] + '"]'));
      await click('[data-stay="' + partner + '"]');
      if (i === 0 && !fast) await shot('choices');
      await click('[data-evening="' + item + '"]');
      await step(150);
      let d = await event();
      assert(d, 'invitation failed for ' + item + ' ' + (await page.locator('#homeTip').innerText()));
      assert.equal(d.key, item);
      if (i === 0 && !fast) {
        for (let k = 0; k < 30 && (await act()) === 'walking'; k++) await step(500);
      }
      if ((await act()) === 'walking') await key('e');
      await step(1700);
      d = await event();
      assert.equal(d.phase, 'together');
      assert(d.saved);
      if (!packed)
        assert(
          await page.evaluate(() => {
            const h = getHome(),
              w = h.together.active.worker;
            return [h.puppet, w.puppet].every(
              (p) =>
                p.root.visible &&
                p.root.position.y >= -0.1 &&
                [...p.rig.values()].every((v) => v.b.quaternion.toArray().every(Number.isFinite)),
            );
          }),
        );
      if (!fast || every) await shot(item);
      await key('e');
      await step([561, 585, 1090, 1770, 739, 1742, 367, 1785, 839, 1720, 871, 470, 1437, 1295, 710][i]);
      d = await event();
      assert.equal(d.actions, 1);
      if (item === 'muse') {
        const photo = await page.evaluate(() => JSON.parse(localStorage.getItem('oshi.home.photos.1'))[0]);
        assert(photo.title.includes('肖像习作'));
        assert(photo.url.length > 11000);
      }
      await shot(item + '2');
      if (debug)
        console.log(
          item,
          await page.evaluate(() => {
            const h = getHome();
            return [h.puppet, h.together.active.worker.puppet].map((p) =>
              ['Head', 'LeftHand', 'RightHand'].map((k) => {
                const j = p.rig.get(k)?.b;
                return j
                  ?.getWorldPosition(p.root.position.clone())
                  .toArray()
                  .map((x) => +x.toFixed(2));
              }),
            );
          }),
        );
      if (item === 'portrait' && !fast) {
        for (let k = 3; k <= 4; k++) {
          await step(310);
          await key('e');
          await step(921);
          await shot(item + k);
        }
      }
      if (item === 'lights' && !fast) {
        const downloaded = page.waitForEvent('download', { timeout: 10000 });
        await key('p');
        await step(16);
        const file = await downloaded;
        assert(file.suggestedFilename().includes('1207'));
        const fs = require('node:fs');
        assert(fs.statSync(await file.path()).size > 60000);
        console.log('snap', file.suggestedFilename());
      }
      await key('f');
      await step(790);
      assert(!(await event()));
      assert(!(await home()).staff.some((w) => w.task === '宅家约会'));
    };
    for (const item of acts) await verifyAll(item);
    const bits = acts.reduce((s, k) => s + 2 ** all.indexOf(k), 0);
    assert.equal((await home()).homeDates[partner], bits);
    await page.reload();
    const after = await state();
    assert.equal(after.save.homeDates[partner], bits);
    assert(!after.save.dates.includes(partner));
    console.log('home activities ok', partner, bits);
  },
  'dev',
  1366,
  768,
);
