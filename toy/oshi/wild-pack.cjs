// Standalone arena. No saved progress can cross between this page and a real raid.
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('../../tmp/oshi/node_modules/esbuild');
const root = 'output/oshi/';
const src = fs.readFileSync(root + 'dev.html', 'utf8');
const first = src.indexOf('const assets=');
const last = src.indexOf('};', first);
if (first < 0 || last < first) throw Error('Missing embedded assets');
const code =
  fs.readFileSync('toy/oshi/main.ts', 'utf8') + "\nimport {trial} from './wild-trial';trial(g,menu,()=>ready);";
const script = esbuild.buildSync({
  stdin: { contents: code, loader: 'ts', sourcefile: 'wild-build.ts', resolveDir: path.resolve('toy/oshi') },
  format: 'iife',
  platform: 'browser',
  target: 'es2020',
  bundle: true,
  minify: true,
  write: false,
}).outputFiles[0].text;
if (/(?:window|globalThis)\.localStorage/.test(script)) throw Error('Run only with isolated storage');
const pageShell = fs
  .readFileSync('toy/oshi/index.html', 'utf8')
  .split('</body>')[0]
  .replace('<title>', '<title>异兽演练 · ');
fs.writeFileSync(
  root + 'wild.html',
  pageShell +
    '<script>((localStorage)=>{' +
    src.slice(first, last + 2) +
    script +
    '})((()=>{const memory=new Map();return {getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)}})());</script></body></html>',
);
console.log('Offline wild training saved');
if (process.argv.includes('--test')) {
  process.env.FIXED = '42';
  require('./verify.cjs').verify(
    async ({ page, step, state, assert, snap }) => {
      await page.context().setOffline(true);
      const stored = () => page.evaluate(() => localStorage.getItem('oshi.wuxing.1'));
      await page.evaluate(() => localStorage.setItem('oshi.wuxing.1', '{"bank":919171,"runs":999}'));
      const sentinel = await stored();
      await page.reload();
      await page.waitForSelector('[data-fight="0"]');
      assert.notEqual((await state()).save.bank, 919171);
      assert.equal(
        await page
          .locator('#challenges button img')
          .evaluateAll((imgs) => imgs.filter((x) => x.naturalWidth > 0).length),
        4,
      );
      await snap('trial43main');
      for (const [i, role] of ['manqu', 'otter', 'sui', 'xingsha'].entries()) {
        await page.click('[data-fight="' + i + '"]');
        await step(350);
        const active = (await state()).actors.filter((a) => a.act !== 'out');
        assert.equal(active.length, 1);
        assert.equal(active[0].wild, role);
        await page.keyboard.press('q');
        await step(200);
        await snap('trial43' + role);
        await page.keyboard.press('Escape');
        await step(50);
        assert.equal((await state()).mode, 'pause');
        if (i === 0) {
          await snap('trial43pause');
          await page.click('#backFight');
          await step(1500);
          await page.keyboard.press('t');
          await step(50);
          assert((await state()).time < 0.2);
          await page.keyboard.press('Escape');
        }
      }
      await page.click('#backFight');
      for (let j = 0; j < 10 && (await state()).mode === 'raid'; j++) await step(5200);
      assert.equal((await state()).mode, 'result');
      await snap('trial43lost');
      await page.click('[data-fight="0"]');
      await step(250);
      await page.keyboard.press('q');
      for (let i = 0; i < 52 && (await state()).mode === 'raid'; i++) {
        await page.mouse.click(640, 360);
        if (i % 7 === 6) await page.keyboard.press('c');
        await step(305);
      }
      await snap('trial43attack');
      assert.equal((await state()).mode, 'result');
      assert.equal((await state()).reason, '演练成功');
      assert.equal(await stored(), sentinel);
      await page.reload();
      await page.waitForSelector('#challenges');
      assert.equal((await state()).mode, 'title');
      assert.equal(await stored(), sentinel);
      console.log('All four arenas, restart, pause, defeat, victory, isolation and offline reload passed.');
    },
    'wild',
    1280,
    720,
    '#challenges',
  );
}
