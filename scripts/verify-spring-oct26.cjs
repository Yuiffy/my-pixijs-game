const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('C:/Users/yuiffy/.codex/skills/develop-web-game/node_modules/playwright');
const { inspectPng } = require('./lib/autochess-screenshot.cjs');
const base = process.env.DELIVERY_BASE_URL || 'http://127.0.0.1:4180';
const out = process.env.DELIVERY_QA_DIR || '.tmp/spring-oct26-before';
const report = { errors: [], captures: [], checks: [] };
const read = p => p.evaluate(() => JSON.parse(window.render_game_to_text()));
const down = new Set();
async function controls(p, values = {}) {
  for (const key of ['ArrowRight', 'ArrowLeft', 'ShiftLeft', 'Space', 'KeyJ']) {
    const want = !!values[key]; if (down.has(key) === want) continue;
    if (want) { down.add(key); await p.keyboard.down(key); } else { down.delete(key); await p.keyboard.up(key); }
  }
}
async function go(p, x, { jump = 0, run = true, max = 5000 } = {}) {
  const start = Date.now();
  while (Date.now() - start < max) {
    const s = await read(p); assert.equal(s.phase, 'playing');
    const d = x - s.player.x - s.player.vx * .12;
    await controls(p, { ArrowRight: d > 4, ArrowLeft: d < -4, Space: Date.now() - start < jump, ShiftLeft: run });
    if (Math.abs(s.player.x - x) < 12 && Math.abs(s.player.vx) < 70 && s.player.grounded) break;
    await p.waitForTimeout(16);
  }
  await controls(p); return read(p);
}
async function capture(p, name) {
  const file = path.join(out, `${name}.png`);
  const dom = await p.evaluate(() => ({ canvas: [...document.querySelectorAll('canvas')].map(c => ({ width: c.width, height: c.height })), text: document.body.innerText, width: innerWidth, scrollWidth: document.documentElement.scrollWidth }));
  const pixels = inspectPng(await p.screenshot({ path: file, fullPage: true }));
  assert.ok(pixels.colors > 30 && pixels.nearBlackRatio < .8); assert.ok(dom.scrollWidth <= dom.width + 1);
  report.captures.push({ file, dom, pixels, state: await read(p) });
}
(async () => {
  assert.equal((await fetch(`${base}/game/sui-spring`)).status, 200); fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--disable-speech-api'] });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await ctx.addInitScript(() => { if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; Element.prototype.requestPointerLock = async () => {}; document.exitPointerLock = () => {}; });
    await ctx.route(/https:\/\/(pagead2\.googlesyndication\.com|hm\.baidu\.com)\//, r => r.fulfill({ body: '' }));
    await ctx.route(/\/api\/(record|demos\/visits)(\?|$)/, r => r.fulfill({ json: { success: true, count: 0 } }));
    const p = await ctx.newPage(); p.on('pageerror', e => report.errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') report.errors.push(m.text()); });
    await p.goto(`${base}/game/sui-spring`); await p.getByRole('button', { name: /^接下第一单/ }).waitFor({ timeout: 60000 });
    await p.getByRole('button', { name: /^接下第一单/ }).click(); await p.keyboard.press('KeyE');
    await go(p,365); await go(p,735,{jump:550}); await go(p,800);
    await controls(p,{ArrowRight:true}); await p.waitForTimeout(25); await controls(p,{ArrowRight:true,Space:true}); await p.waitForTimeout(50); await controls(p,{ArrowRight:true,Space:true,KeyJ:true});
    await p.waitForFunction(() => JSON.parse(window.render_game_to_text()).vaults === 1, { timeout: 2000 });
    await go(p,1100,{jump:1500,run:false,max:3000}); await go(p,1160); await go(p,1470); await go(p,1650); await p.keyboard.press('KeyE'); await go(p,1710);
    await controls(p,{ArrowRight:true,Space:true}); await p.waitForTimeout(310); await controls(p);
    await p.waitForFunction(() => { const s=JSON.parse(window.render_game_to_text()); return s.player.grounded && s.player.y===566; }, { timeout: 3000 });
    await controls(p,{ArrowRight:true,Space:true}); await p.waitForTimeout(65); await capture(p,'01-rejump-contact');
    const launch = await read(p); report.launch=launch;
    if (process.env.SPRING_EXPECT_FIX==='1') { assert.ok(launch.player.vy < 0 && launch.player.y < 500, 'cloth boost rises above an ordinary jump'); }
    else assert.ok(launch.player.vy > -650, 'baseline ordinary jump overrides the cloth spring');
    await go(p,2000,{jump:1300,run:false,max:2500}); await capture(p,'02-upper-route');
    if (process.env.SPRING_EXPECT_FIX==='1') { const roof=await read(p); assert.equal(roof.player.y+44,365); assert.equal(roof.player.health,3); }
    report.checks.push('normal keyboard and RAF from fresh start through first vault, bread kindness and a deliberate spring re-jump');
    assert.deepEqual(report.errors,[]); report.passed=true;
  } finally { await browser.close(); fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)); }
  console.log(JSON.stringify({passed:report.passed,out,checks:report.checks,errors:report.errors}));
})().catch(e=>{console.error(e);process.exitCode=1;});
