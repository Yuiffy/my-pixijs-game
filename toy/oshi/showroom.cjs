// Optional local showroom, never included in the normal offline release.
// The bundle only sees an in-memory save. Reloading always starts over.
const fs = require('node:fs');
const { roster, techNodes } = require('./sim.cjs');
const path = 'output/oshi/';
const source = fs.readFileSync(path + 'dev.html', 'utf8');
const key = 'oshi.wuxing.1';
const display = {
  bank: 1000,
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
const html =
  source.slice(0, pos).replace('<body>', '<body data-showroom>').replace('<title>', '<title>试住 · ') +
  '<div style="position:fixed;z-index:999;pointer-events:none;left:50%;transform:translateX(-50%);top:0;color:#092531;font-weight:700;background:#80ffe1;padding:3px 14px;font-size:12px">试住 · B 管理出租屋 · 刷新复原</div>' +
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
      await page.click('#base');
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
