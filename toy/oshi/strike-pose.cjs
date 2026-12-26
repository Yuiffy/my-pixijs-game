// Run from the repository root after packaging. The probe drives the real practice
// opponent and checks the exact simulation ticks when its HP changes.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { quiet } = require('./verify.cjs');
const { chromium } = require('../../tmp/oshi/node_modules/playwright-core');
const esbuild = require('../../tmp/oshi/node_modules/esbuild');

const probe = `
  import * as T from 'three';
  import { Game, fresh, weapons } from './game';
  import { practice, lesson } from './practice';
  import { startCounter } from './counter';
  import { arts } from './arts';
  import { Puppet } from './actors';
  import { preload } from './models';

  const rounded = n => +n.toFixed(4);
  window.replay = async () => {
    await preload(['cookie', 'mofu']);
    const f = new Puppet(new T.Scene(), 'cookie');
    f.carry('mofu');
    const results = [];
    const at = name => f.rig.get(name).b.getWorldPosition(new T.Vector3());
    const grip = (group, side) => {
      const palm = group.worldToLocal(at(side + 'HandMiddle1'));
      return Math.hypot(palm.x, palm.y, Math.max(0, Math.abs(palm.z) - .17));
    };
    function error(group, target) {
      const start = group.getWorldPosition(new T.Vector3());
      const end = group.localToWorld(new T.Vector3(0, 0, 1));
      const x = target.x - start.x, z = target.z - start.z;
      const dx = end.x - start.x, dz = end.z - start.z;
      if (dx*x + dz*z < 0) return Infinity;
      return Math.abs(x*dz - z*dx) / Math.hypot(dx, dz);
    }
    for(const hz of [60,120]) for(let n=0; n<weapons.length; n++) {
      for(const test of ['light','backhand','third','heavy','charged','art','riposte','jump']) {
        const dt=1/hz;
        const g=new Game(fresh());
        practice(g,'sui');
        lesson(g,'KeyG');
        lesson(g,'Digit'+(n+1));
        const p=g.player, t=g.actors[1];
        t.z=p.z-(test==='jump'?1.51:2.08);
        f.bag.visible=hz===60;
        f.yaw=p.yaw;
        if(test==='backhand'||test==='third'){p.combo=test==='backhand'?0:1;p.chain=.8;}
        if(test==='riposte'){t.act='hurt';t.stun=.78;startCounter(g,t);}
        else if(test==='jump'){
          g.key('KeyJ');
          for(let i=0;i<.42*hz;i++){g.tick(dt);f.update(p,g.time,dt);}
          g.key('light');
        }
        else {
          if(test==='charged')g.keys.add('heavy');
          g.key(test==='art'?'KeyC':(test==='heavy'||test==='charged')?'heavy':'light');
        }
        const row = { hz, weapon:n, test, expected:test==='art'?arts[n].times.length:1, hits:[] };
        for(let i=0;i<3*hz;i++){
          const hp=t.hp;
          g.tick(dt);
          f.update(p,g.time,dt);
          if (t.hp<hp) {
            f.root.updateMatrixWorld(true);
            const left=f.offhand.visible;
            const aim=Math.min(error(f.arm,t),left?error(f.offhand,t):Infinity);
            const ga=grip(f.arm,'Right');
            const gb=left?grip(f.offhand,'Left'):(n===1||n===4||n===8)?grip(f.arm,'Left'):0;
            const low=new T.Box3().setFromObject(f.body,true).min.y-p.y;
            const bottom=new T.Box3().setFromObject(f.arm,true).min.y-p.y;
            row.hits.push({aim:rounded(aim),low:rounded(low),grip:rounded(Math.max(ga,gb)),bottom:rounded(bottom),
              guest:f.guest?.visible && f.guest.parent===f.harness,
              leftFirst:left && error(f.offhand,t)<error(f.arm,t),held:p.hold});
          }
          if(p.act==='idle')break;
        }
        results.push(row);
      }
    }
    f.dispose();
    return results;
  };
`;

async function run() {
  const html = fs.readFileSync(`output/oshi/${process.env.OSHI_BUILD || 'play'}.html`, 'utf8');
  const opening = 'const assets=';
  const offset = html.indexOf(opening);
  assert(offset > 0, 'Package the game first.');
  const { cookie, mofu } = JSON.parse(html.slice(offset + opening.length, html.indexOf('};', offset) + 1));
  const script = esbuild.buildSync({
    stdin: { contents: probe, loader: 'ts', resolveDir: __dirname },
    bundle: true,
    write: false,
    minify: true,
  }).outputFiles[0].text;
  const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--disable-speech-api'] });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (e) => {
      if (e.type() === 'error') errors.push(e.text().slice(0, 180));
    });
    await quiet(page);
    await page.goto('about:blank');
    await page.addScriptTag({ content: `const assets=${JSON.stringify({ cookie, mofu })};${script}` });
    const rows = await page.evaluate(() => window.replay());
    const failed = [];
    let count = 0;
    for (const row of rows) {
      const { hits, expected, test, weapon } = row;
      count += hits.length;
      const bad = hits.some((hit, i) => {
        if (!hit.guest || !(hit.grip < 0.07) || !(hit.aim < 0.26)) return true;
        if (test !== 'jump' && Math.abs(hit.low) > 0.025) return true;
        if (test === 'charged' && hit.held < 0.84) return true;
        if (test === 'art' && weapon === 4 && Math.abs(hit.bottom) > 0.025) return true;
        if (test === 'art' && (weapon === 5 || weapon === 6) && hit.leftFirst !== !!(i % 2)) return true;
        return false;
      });
      if (hits.length !== expected || bad) failed.push(row);
    }
    console.log(`${rows.length} replays / ${count} damage contacts`);
    assert.deepEqual(errors, []);
    assert.deepEqual(failed, []);
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
