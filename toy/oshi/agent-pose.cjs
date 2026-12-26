// Run from the repository root after packaging. Exercise the real sparring
// simulation at two frame rates, then inspect the rig on each HP change.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { quiet } = require('./verify.cjs');
const { chromium } = require('../../tmp/oshi/node_modules/playwright-core');
const esbuild = require('../../tmp/oshi/node_modules/esbuild');

const probe = `
  import * as T from 'three';
  import { Game, fresh } from './game';
  import { actor, roster } from './entity';
  import { point, delta } from './world';
  import { practice, lesson } from './practice';
  import { moves, pattern, initiate } from './combat';
  import { mascot } from './crew';
  import { Puppet } from './actors';
  import { preload } from './models';

  const clamp = T.MathUtils.clamp;
  import { paired, twoHanded } from './loadout';
  const length = [1.13, 1.13, .974, 1.59, 1.27, .78, .744, 1.305, 1.346];
  function grip(f, arm, side) {
    const joint = f.rig.get(side+'HandMiddle2').b;
    const palm = arm.worldToLocal(joint.getWorldPosition(new T.Vector3()));
    return Math.hypot(palm.x,palm.y,Math.max(0,Math.abs(palm.z)-.165));
  }
  function inspect(f, a, p, distant) {
    const box = new T.Box3().setFromObject(f.body,true);
    // The two mascots make physical contact with their bodies.
    if (mascot(a.role)) return { distance: p.z-box.max.z, foot: box.min.y-a.y, unarmed: true };
    const start = f.arm.getWorldPosition(new T.Vector3());
    const end = f.arm.localToWorld(new T.Vector3(0,0,length[a.weapon]));
    const path = new T.Line3(start,end);
    const body = new T.Vector3(p.x,p.y+1.01,p.z);
    const aim = end.clone().sub(start).angleTo(body.clone().sub(start));
    // Horizontal distance to the finite weapon shaft and the upright torso.
    const dx=end.x-start.x, dz=end.z-start.z;
    const u=((p.x-start.x)*dx+(p.z-start.z)*dz)/Math.max(1e-6,dx*dx+dz*dz);
    const closest=path.at(clamp(u,0,1),new T.Vector3());
    const distance=Math.hypot(closest.x-p.x,closest.z-p.z,Math.max(0,p.y+.36-closest.y,closest.y-p.y-1.44));
    const right=grip(f,f.arm,'Right');
    const left=paired(a.weapon)?grip(f,f.offhand,'Left'):twoHanded(a.weapon)?grip(f,f.arm,'Left'):0;
    return { distance, aim, grip: Math.max(right,left), foot: box.min.y-a.y,
      edge: new T.Box3().setFromObject(f.arm,true).min.y-a.y,
      ranged: distant, slam: a.tech==='slam', armed: f.arm.visible && (!paired(a.weapon) || f.offhand.visible) };
  }
  window.replay = async () => {
    await preload(roster);
    const rows=[];
    for(const role of roster) {
      const f = new Puppet(new T.Scene(),role);
      const list = actor(role,point(0,0),1);
      const normal = pattern(list);
      list.elite=1;
      const techniques = new Set([...normal,...pattern(list)]);
      for(const hz of [60,120]) for(const key of techniques) {
        const dt=1/hz;
        const g=new Game(fresh());
        practice(g,role);lesson(g,'KeyG');
        const a=g.actors[1], p=g.player, m=moves[key];
        const distant=key==='pulse'||key==='flare';
        const gap=distant?6.7:1.56+m.step;
        a.z=41-gap/2;p.z=41+gap/2;
        a.yaw=Math.PI;a.target=0;p.yaw=0;
        if(!normal.includes(key))a.elite=1;
        a.sequence=pattern(a).indexOf(key);
        initiate(a);
        // Deliberately start facing the wrong way to catch one-frame snaps.
        f.yaw=0;
        const row={role,key,hz,hits:0,turn:0};
        for(let i=0;i<3*hz&&a.act!=='idle';i++){
          const hp=p.hp, before=f.yaw;
          g.tick(dt);
          f.update(a,g.time,dt);
          row.turn=Math.max(row.turn,Math.abs(delta(before,f.yaw))/dt);
          if(p.hp<hp){
            f.root.updateMatrixWorld(true);
            row.hits++;
            row.skew=Math.abs(delta(f.yaw,a.yaw));
            row.time=a.elapsed-m.wind;
            row.contact=inspect(f,a,p,distant);
          }
        }
        rows.push(row);
      }
      f.dispose();
    }
    return rows;
  };
`;

async function run() {
  const html = fs.readFileSync(`output/oshi/${process.env.OSHI_BUILD || 'play'}.html`, 'utf8');
  const opening = 'const assets=';
  const offset = html.indexOf(opening);
  assert(offset > 0, 'Package the game first.');
  const data = JSON.parse(html.slice(offset + opening.length, html.indexOf('};', offset) + 1));
  const models = Object.fromEntries(Object.entries(data).filter(([id]) => /^[a-z0-9-]+$/.test(id)));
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
    await page.addScriptTag({ content: `const assets=${JSON.stringify(models)};${script}` });
    const rows = await page.evaluate(() => window.replay());
    const failed = rows.filter((r) => {
      const c = r.contact;
      if (r.hits !== 1 || !(r.turn < 16.01 && r.skew < 0.01 && r.time >= -0.0001 && r.time < 1.01 / r.hz)) return true;
      if (c.unarmed) return !(c.distance < 0.36 && c.foot > -0.03 && c.foot < 0.2);
      if (!c.armed || !(c.grip < 0.05 && Math.abs(c.foot) < 0.025)) return true;
      if (c.ranged) return !(c.aim < 0.04);
      if (c.slam) return !(Math.abs(c.edge) < 0.025);
      return !(c.distance < 0.265);
    });
    const count = new Set(rows.map((r) => r.role)).size;
    console.log(`${count} agents / ${rows.length} replays at 60 and 120 Hz`);
    assert(count >= 31);
    assert.deepEqual(errors, []);
    assert.deepEqual(failed, []);
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
