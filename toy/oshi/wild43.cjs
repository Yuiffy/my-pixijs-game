// Scripted entry to each habitat. Unmodified simulation, input, combat and render.
process.env.FIXED = '42';
const { verify } = require('./verify.cjs');
require('./fixture.cjs')(
  'wild43',
  `
import {shore as surface} from './river-ground';
import {point as p43,clear as check43} from './world';
window.challenge43=(id,x,z,pitch)=>{
  g.save.runs=0;
  g.start(42);
  const a=g.actors.find(b=>b.wild===id)!;
  g.weather=0;
  g.player.hp=g.player.max=320;
  for(const b of g.actors) if(b!==g.player&&b!==a)b.act='out';
  const pos=p43(x,z,surface(z,x));
  if(!check43(pos))throw Error('bad perch '+JSON.stringify(pos));
  Object.assign(g.player,pos);
  g.player.yaw=g.yaw=Math.atan2(a.x-x,z-a.z);
  a.yaw=g.yaw+Math.PI;
  g.pitch=pitch;
  g.say('',0);
  menu('raid');
  return [a.id,a.wild,a.x,a.z];
};`,
);
verify(
  async ({ page, step, snap, assert, state }) => {
    for (const [form, x, z, tilt, frames] of [
      ['xingsha', 187, 78.5, -0.147, [320, 1130, 830]],
      ['otter', 20, 150, 0.14, [315, 1150, 480]],
      ['manqu', -113, 81, 0.07, [300, 700, 780]],
      ['sui', 44, -29.5, 0.066, [280, 970, 450]],
    ]) {
      const [id, role, ...coords] = await page.evaluate((args) => window.challenge43(...args), [form, x, z, tilt]);
      assert.equal(form, role);
      console.log(form, coords);
      for (const [i, ms] of frames.entries()) {
        await step(ms);
        const q = await page.evaluate((id) => {
          const { g } = stage;
          const a = g.actors[id];
          const b = stage.v().bodies[id];
          return [
            b?.role,
            b?.root.visible,
            a.act,
            a.tech,
            g.bursts.length,
            g.player.hp,
            a.x.toFixed(1),
            a.z.toFixed(1),
          ];
        }, id);
        console.log(q.join(' '));
        assert.equal(q[0], form);
        if (!i) assert(q[1]);
        assert((await state()).actors.some((a) => a.wild === form && a.model === form));
        await snap(form + 'Wild43' + i);
      }
    }
  },
  'dev',
  1200,
  690,
);
