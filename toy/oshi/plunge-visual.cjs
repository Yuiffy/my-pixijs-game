// Run from the project root after packaging. Drive the real jumping,
// plunge and interruption paths and inspect both meshes and particles.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { quiet } = require('./verify.cjs');
const { chromium } = require('../../tmp/oshi/node_modules/playwright-core');
const esbuild = require('../../tmp/oshi/node_modules/esbuild');

const probe = `
  import * as T from 'three';
  import { Game, fresh } from './game';
  import { circle, practice, lesson } from './practice';
  import { floor, delta, clear, visible } from './world';
  import { shafts } from './underground-plan';
  import { Puppet } from './actors';
  import { preload } from './models';
  import { View } from './view';
  import { Sparks } from './sparks';

  const { PI }=Math;
  const q=n=>+n.toFixed(4);
  const flight=shafts.find(s=>s.letter==='B').runs[1];
  const middle=[(flight.x+flight.endX)/2,(flight.z+flight.endZ)/2,flight.y-flight.drop/2];
  const facing=Math.atan2(flight.dx,-flight.dz);
  const cases=[
    ['flat',0,41,0,PI], ['turn',0,41,0,PI],
    ['late',0,41,0,PI], ['interrupted',0,41,0,PI],
    ['bridge',-13,0,0,PI,4.02], ['east',5.5,120,0,PI,4.12], ['north',-34,-48,0,PI,4.16],
    ['uphill',...middle,facing-PI], ['downhill',...middle,facing],
    ['upstairs',-29.22,0,2.25,PI/2], ['downstairs',-29.22,0,2.25,-PI/2],
    ['stall',-5,26,2.48,PI],
  ];
  // Sample real geometry, independent of the renderer's contact estimates.
  // A blade can contact either the tread or the vertical face of a step.
  function inspect(group,p,key,sparks){
    const v=new T.Vector3();
    let gap=Infinity,flare=Infinity;
    group.traverse(o=>{
      if(!o.isMesh)return;
      for(let i=0;i<o.geometry.attributes.position.count;i++){
        o.getVertexPosition(i,v).applyMatrix4(o.matrixWorld);
        const surface=key==='stall'?p.y:floor(v.x,v.z,p.y+.74);
        let distance=v.y-surface;
        if(key.endsWith('stairs')){
          for(const d of [-.014,.014]){
            const step=floor(v.x+d,v.z,p.y+.74);
            if(step>surface)distance=Math.min(distance,Math.hypot(d,Math.max(0,v.y-step)));
          }
        }
        gap=Math.min(gap,distance);
        if(distance<.04)for(const s of sparks)flare=Math.min(flare,s.p.distanceTo(v));
      }
    });
    return {gap:q(gap),flare:q(flare)};
  }
  window.replay=async()=>{
    await preload(['cookie','mofu']);
    const stage=new T.Scene();
    const f=new Puppet(stage,'cookie');
    f.carry('mofu');
    const sparks=new Sparks(stage);
    const rows=[];
    for(const hz of [60,120])for(let n=0;n<9;n++)for(const [key,x,z,y,yaw,roof] of cases){
      circle.x=x;circle.z=z;
      const dt=1/hz;
      const g=new Game(fresh());practice(g,'sui');lesson(g,'KeyG');lesson(g,'Digit'+(n+1));
      const p=g.player,t=g.actors[1];
      Object.assign(p,{x,z,y,yaw});
      Object.assign(t,{x:x+Math.sin(yaw)*1.72,z:z-Math.cos(yaw)*1.72,yaw:yaw+PI});
      t.y=floor(t.x,t.z,p.y+1);
      if(key.endsWith('hill') && (!clear(p,.3) || !clear(t,.3) || !visible(p,t) ||
        Math.abs(p.y-t.y)<.5 || Math.abs(t.y-p.y)>1.05))throw Error('Expected a walkable inclined test site');
      g.yaw=f.yaw=p.yaw;g.lock=-1;
      const launch=Math.floor((key==='late'?.715:.1)*hz);
      const row={hz,n,key,hits:0,interrupt:false,turn:0,maxY:-Infinity};
      const tip=()=>f.arm.localToWorld(new T.Vector3(0,0,[1.13,1.12,.97,1.6,1.26,.78,.744,1.305,1.34][n]));
      g.key('KeyJ');
      for(let i=0;i<2*hz;i++){
        if(i===launch)g.key('heavy');
        const elapsed=(i-launch)/hz;
        if(key==='turn'&&elapsed>=0&&elapsed<1/3){g.keys.add('KeyW');g.yaw=PI-PI*3.15*elapsed}
        else g.keys.clear();
        if(key==='interrupted'&&i===launch+Math.floor(.12*hz)){
          g.hit(t,p,false);row.interrupt=p.act==='hurt';
        }
        const hp=t.hp;
        g.tick(dt);
        const state=[p.x,p.y,p.z,p.yaw,p.vy,p.act,p.landed,p.hp,t.hp].join(',');
        const last=f.yaw,prev=i===launch?tip():null;
        f.update(p,g.time,dt);f.root.updateMatrixWorld(true);
        if(prev)row.first=q(prev.distanceTo(tip()));
        if(roof)row.maxY=Math.max(row.maxY,new T.Box3().setFromObject(f.arm,true).max.y);
        row.turn=Math.max(row.turn,Math.abs(delta(last,f.yaw))*hz);
        const fx=g.events.filter(e=>e.type==='plunge');
        g.events=fx;row.hits+=fx.length;
        if(fx.length){
          row.landed=p.landed&&p.act==='plunge'&&!p.jumping;
          row.hurt=t.hp<hp;
          row.skew=q(Math.abs(delta(p.yaw,f.yaw)));
          row.spin=q(Math.abs(delta(yaw,p.yaw)));
          row.guest=f.guest?.visible;
          sparks.queue.length=0;
          const view={game:g,stage,sparks,bodies:[f],effects:[],floats:[],mark(){}};
          View.prototype.events.call(view,0);
          row.count=sparks.queue.length;
          row.contacts=[inspect(f.arm,p,key,sparks.queue)];
          if(f.offhand.visible)row.contacts.push(inspect(f.offhand,p,key,sparks.queue));
          for(const e of view.effects){
            e.m.removeFromParent();e.m.material.dispose();e.m.geometry.dispose();
          }
        }
        if(state!==[p.x,p.y,p.z,p.yaw,p.vy,p.act,p.landed,p.hp,t.hp].join(','))throw Error('render mutated game state');
        if(i>launch+1&&!p.jumping&&p.act==='idle'&&p.landTime<=0)break;
      }
      row.clear=!roof||row.maxY<roof;
      row.finished=p.act==='idle'&&!p.jumping;
      rows.push(row);
    }
    f.dispose();
    return rows;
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
    const failed = rows.filter((r) => {
      if (!r.finished || !r.clear) return true;
      if (r.key === 'interrupted') return !(r.interrupt && r.hits === 0);
      if (!(r.hits === 1 && r.landed && r.guest && r.count === 33)) return true;
      if (r.key !== 'stall' && !r.hurt) return true;
      if (r.key === 'turn' && !(r.turn < 12 && r.spin > 1.8 && r.skew < 0.03)) return true;
      if (r.key === 'late' && !(r.first < 94 / r.hz)) return true;
      return (
        r.contacts.length !== (r.n === 5 || r.n === 6 ? 2 : 1) ||
        r.contacts.some((c) => !(Math.abs(c.gap) < 0.025 && c.flare < 0.19))
      );
    });
    console.log(`${rows.length} plunge replays at 60 and 120 Hz`);
    assert.equal(rows.length, 216);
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
