// Optional local showroom, never included in the normal offline release.
// The bundle only sees an in-memory save. Reloading always starts over.
const fs = require('node:fs');
const { roster, techNodes } = require('./sim.cjs');
const path = 'output/oshi/';
const source = fs.readFileSync(path + 'dev.html', 'utf8');
const key = 'oshi.wuxing.1';
const display = {
  bank: 20000,
  layout: [
    { kind: 9, x: 22.75, z: -4.25, turn: 0 },
    { kind: 10, x: 28.75, z: -5.25, turn: 0 },
    { kind: 11, x: 29.75, z: -2.5, turn: 3 },
    { kind: 12, x: 21, z: -2.5, turn: 1 },
    { kind: 13, x: 28.25, z: 4.75, turn: 3 },
    { kind: 14, x: 23.5, z: 4.75, turn: 2 },
    { kind: 15, x: 30.25, z: 2.25, turn: 3 },
  ],
  mopeds: 3,
  van: true,
  dates: roster.slice(0, 6),
  room: 2,
  owned: roster,
  autoTeam: false,
  jobs: Object.fromEntries(
    roster.map((r, i) => [
      r,
      ['休息', '休息', '休息', '休息', '休息', '采矿', '搬运', '制造', '冶炼', '医务', '侦察', '回收'][i] || '休息',
    ]),
  ),
  homeTech: Object.fromEntries(techNodes.map((n) => [n.id, n.tier])),
};
const pos = source.indexOf('<script>const assets=');
const end = source.lastIndexOf('</script>');
if (pos < 0 || end < pos || /window\.localStorage/.test(source.slice(pos))) throw Error('Check bundle format');
// The optional trial includes a game-camera shot. Fall back to the
// apartment's own dusk panorama when building without a local gallery.
const cover = fs.existsSync(path + 'moment44-lights.png')
  ? path + 'moment44-lights.png'
  : 'toy/oshi/textures/home-dusk.png';
const foyer = fs
  .readFileSync('toy/oshi/trial-foyer.html', 'utf8')
  .replace('{{view}}', 'data:image/png;base64,' + fs.readFileSync(cover).toString('base64'));
const html =
  source.slice(0, pos).replace('<body>', '<body data-showroom>').replace('<title>', '<title>试住 · ') +
  foyer +
  '<script>((localStorage)=>{' +
  source.slice(pos + 8, end) +
  '})((()=>{const memory=new Map([[' +
  JSON.stringify(key) +
  ',' +
  JSON.stringify(JSON.stringify(display)) +
  ']]);return {getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)}})());' +
  source.slice(end);
fs.writeFileSync(path + 'showroom.html', html);
console.log('Temporary profile', display.owned.length);
if (process.argv.includes('--test')) {
  process.env.FIXED = '37';
  require('./verify.cjs').verify(
    async ({ page, step, snap, state, assert }) => {
      await page.context().setOffline(true);
      await page.evaluate(() => localStorage.setItem('oshi.wuxing.1', 'real-save-sentinel'));
      await page.reload();
      await page.waitForSelector('#base');
      await snap('trialWelcome44');
      assert(await page.locator('#base.primary').isVisible());
      await page.keyboard.press('Enter');
      await step(450);
      await require('./walk-home.cjs')(page, step, true);
      await step(1000);
      assert.equal((await state()).house.staff.length, 31);
      assert.equal((await state()).save.homeTech.carry, 3);
      await snap('trial37');
      await page.keyboard.press('b');
      await page.click('[data-tab="1"]');
      await snap('trialStaff');
      await page.click('[data-meet="sui"]');
      await step(150);
      const h = (await state()).house;
      const friend = h.staff.find((w) => w.role === 'sui');
      assert(Math.hypot(h.player.x - friend.x, h.player.z - friend.z) < 1.9);
      console.log('meet', h.player.x, h.player.z, h.lifeTip);
      await snap('trialMeet');
      await page.keyboard.press('b');
      await page.selectOption('[data-role="sui"]', '隐藏');
      await page.reload();
      await page.waitForSelector('#base');
      assert.equal((await state()).save.hiddenResidents.length, 0);
      await page.click('#tryFinale');
      await step(260);
      await page.keyboard.press('e');
      await page.click('[data-call="all"]');
      await step(5300);
      await snap('trialRide40');
      await step(15400);
      const demo = await state();
      assert.equal(demo.finale.joined.length, 31);
      await snap('trialTeam40');
      assert.equal(await page.evaluate(() => localStorage.getItem('oshi.wuxing.1')), 'real-save-sentinel');
    },
    'showroom',
    1366,
    768,
  );
}
