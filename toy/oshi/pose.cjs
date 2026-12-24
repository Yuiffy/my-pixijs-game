// Run from the project root after packaging. Keep all test scaffolding in tmp.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const { quiet } = require('./verify.cjs');
const { chromium } = require('../../tmp/oshi/node_modules/playwright-core');
const esbuild = require('../../tmp/oshi/node_modules/esbuild');
const sharp = require('../../tmp/oshi/node_modules/sharp');

const dir = 'tmp/oshi/satchel';
const replay = `${dir}/replay.html`;

// Use real damage, down timers, capture, swapping, game camera and the live renderer.
// Only set the initial combatants and expose measurements inside this disposable build.
function build() {
  const source = fs.readFileSync(`output/oshi/${process.env.OSHI_BUILD || 'play'}.html`, 'utf8');
  const start = source.indexOf('const assets=');
  assert(start > 0, 'Package the game before running this test.');
  const assets = source.slice(start, source.indexOf('};', start) + 2);
  const probe = `
 import { actor as testActor } from './entity';
 import { Box3, Vector3 } from 'three';
 let index=0;
 window.poseTest=(action)=>{
   const p=g.player;
   if(typeof action==='number')save.homeTech.carry=action;
   if(action==='over'){g.yaw=2.32;g.pitch=.77;}
   if(action==='side')g.yaw=1.4;
   if(action==='front'){g.yaw=Math.PI;g.pitch=.22;}
   if(action==='rear')g.yaw=0;
   if (['sui','mofu','otter'].includes(action)){
     for(const a of g.actors.slice(1))a.act='out';
     const f=g.actors.find(a=>a.role===action) || testActor(action,p,g.actors.length);
     if(f.id===g.actors.length)g.actors.push(f);
     index=f.id;
     g.yaw=p.yaw=0;
     g.pitch=.22;
     Object.assign(f,{act:'idle',x:p.x+1,z:p.z-1.52,y:p.y,yaw:Math.PI-.42,hp:1,immune:0,cargo:-1});
     g.hit(p,f,true);
   }
   if(action==='hide' || action==='show')save.showPack=action==='show';
   if(action==='fit'){
     const b=v.bodies[0], coords=(o)=>b.harness.worldToLocal(o.getWorldPosition(new Vector3())).toArray().map(n=>+n.toFixed(3));
     return [b,b.guest,b.secondGuest].filter(Boolean).map(obj=>{
       const joints=['Hips','Spine2','Neck','LeftArm','LeftForeArm','LeftHand','RightArm','RightForeArm','RightHand'].map(k=>obj.rig.get(k)?.b).filter(Boolean);
       return Object.fromEntries(joints.map(j=>[j.name.slice(9),coords(j)]));
     });
   }
   if(action!=='read')return;
   const b=v.bodies[0], t=v.bodies[index], guest=b.guest;
   const box=new Box3().setFromObject(t.body,true);
   const wrist=guest?.rig.get('RightHand')?.b.getWorldPosition(new Vector3());
   const pack=new Box3().setFromObject(b.bag,true);
   return {visible:b.bag.visible, onSpine:b.bag.parent.parent===b.rig.get('Spine2').b,
     scale:guest?.children[0].scale.y, hands:g.handsFull, armed:b.arm.visible,
     carried:b.carried, guest:!!guest?.visible && guest.parent===b.harness,
     waving:wrist?guest.worldToLocal(wrist).y:guest?.rotation.z,
     lo:box.min.y-p.y, hi:box.max.y-p.y, red:t.mats.some(m=>m.emissive.getHex()===0x992514),
     bottom:pack.min.y-p.y, width:pack.max.x-pack.min.x, act:g.actors[index].act,
     weapon:t.arm.visible, guests:b.harness.children.filter(c=>c.rig).length };
 };
 `;
  const code = esbuild.buildSync({
    stdin: { contents: fs.readFileSync('toy/oshi/main.ts', 'utf8') + probe, loader: 'ts', resolveDir: __dirname },
    bundle: true,
    write: false,
    minify: true,
  }).outputFiles[0].text;
  const shell = fs.readFileSync('toy/oshi/index.html', 'utf8').split('</body>')[0];
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(replay, `${shell}<script>${assets}${code}</script></body></html>`);
}

async function run() {
  build();
  const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--disable-speech-api'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 180));
    });
    await quiet(page);
    await page.addInitScript(() => {
      window.addEventListener(
        'click',
        (e) => {
          if (e.target.id !== 'launch') return;
          const rng = Math.random;
          Math.random = () => {
            Math.random = rng;
            return 40 / 4294967296;
          };
        },
        true,
      );
      const raf = requestAnimationFrame;
      window.requestAnimationFrame = (fn) =>
        raf((t) => {
          if (!window.render_game_to_text || !JSON.parse(window.render_game_to_text()).ready) fn(t);
        });
    });
    await page.goto(pathToFileURL(path.resolve(replay)).href);
    await page.waitForSelector('#launch', { timeout: 20000 });
    await page.click('#launch');
    const step = (ms) => page.evaluate((n) => window.advanceTime(n), ms);
    const apply = (op) => page.evaluate((action) => window.poseTest(action), op);
    const snap = async (name) => {
      const s = await page.evaluate(() => JSON.parse(window.render_game_to_text()));
      assert(s.ready && s.mode === 'raid' && s.locked);
      const canvas = await page.locator('canvas').first().boundingBox();
      assert(canvas?.width === 1280 && canvas?.height === 720);
      const file = `${dir}/pose-${name}.png`;
      const png = await page.screenshot({ path: file, fullPage: true });
      const stats = await sharp(png).stats();
      assert(stats.channels[0].stdev > 10 && stats.channels[1].mean > 10);
      return s;
    };
    await step(50);
    const trial = async (role) => {
      await apply(role);
      await step(710);
      const down = await apply('read');
      console.log(role, down);
      assert(down.act === 'down' && !down.red && !down.weapon);
      assert(Math.abs(down.lo) < 0.025 && down.hi < (role === 'otter' ? 0.55 : 1.23));
      assert(down.onSpine && down.width < 0.36 && down.bottom > 0.95);
      await snap(`${role}-down`);
      await page.keyboard.press(role === 'sui' ? 'e' : 'b');
      await step(65);
      const first = await apply('read');
      assert(first.carried === role && first.guest && first.guests === 1);
      await step(870);
      const wave = await apply('read');
      console.log('wave', first.waving, wave.waving);
      assert(first.scale > 1.3 && first.hands && !first.armed);
      assert.equal((await snap(`${role}-carry`)).captive, role);
      await apply('hide');
      await step(60);
      const hidden = await apply('read');
      assert(!hidden.visible && hidden.guest && hidden.carried === role && hidden.guests === 1);
      assert.equal((await snap(`${role}-hidden`)).captive, role);
      await apply('show');
      await step(10);
    };
    await trial('sui');
    console.log('cradle fit', JSON.stringify(await apply('fit')));
    await apply('over');
    await step(150);
    await snap('cradle-over');
    await apply('front');
    await step(300);
    await snap('cradle-front');
    await apply('side');
    await step(300);
    await snap('cradle-side');
    await apply('rear');
    await trial('mofu');
    await trial('otter');
    await page.keyboard.press('y');
    await apply(1);
    await apply('sui');
    await step(700);
    await page.keyboard.press('e');
    await step(260);
    await snap('back');
    console.log('single fit', JSON.stringify(await apply('fit')));
    await apply('side');
    await step(170);
    await snap('single-side');
    await apply('rear');
    const single = await apply('read');
    assert(!single.hands && single.armed && single.guests === 1);
    await apply(2);
    await apply('mofu');
    await step(700);
    await page.keyboard.press('e');
    await apply('side');
    await step(300);
    await snap('mixed');
    const mixed = await apply('read');
    assert(mixed.hands && !mixed.armed && mixed.guests === 2);
    await apply(3);
    await apply('rear');
    await step(300);
    await snap('twin');
    console.log('pair fit', JSON.stringify(await apply('fit')));
    for (const angle of ['side', 'front', 'rear']) {
      await apply(angle);
      await step(180);
      await snap('twin-' + angle);
    }
    await page.keyboard.down('w');
    await page.keyboard.down('Shift');
    await step(350);
    await snap('twin-run');
    await page.keyboard.up('Shift');
    await page.keyboard.up('w');
    const twin = await apply('read');
    assert(!twin.hands && twin.armed && twin.guests === 2);
    await page.keyboard.press('y');
    await step(150);
    assert.equal((await apply('read')).guests, 1);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
