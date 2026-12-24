process.env.FIXED = '38';
const { verify } = require('./verify.cjs');
const { techNodes } = require('./sim.cjs');
require('./fixture.cjs')('home38', 'window.home=()=>house;');
verify(
  async ({ page, step, state, snap, assert }) => {
    const save = async (owned) => {
      await page.evaluate((data) => localStorage.setItem('oshi.wuxing.1', JSON.stringify(data)), {
        owned,
        jobs: Object.fromEntries(owned.map((r) => [r, '休息'])),
        room: 2,
        homeTech: Object.fromEntries(techNodes.map((n) => [n.id, n.tier])),
      });
      await page.reload();
      await page.click('#base');
      await step(160);
    };
    const visit = async (x, z, yaw = 0, pitch = 0.13) => {
      await page.evaluate(
        ([x, z, yaw, pitch]) => {
          let h = window.home();
          h.using = undefined;
          h.ttl = 0;
          Object.assign(h.player, { x, z, yaw });
          Object.assign(h.g, { yaw, pitch });
        },
        [x, z, yaw, pitch],
      );
      await step(100);
    };
    const read = async () => (await state()).house;
    const tap = async (k, t = 70) => {
      await page.keyboard.down(k);
      await step(t);
      await page.keyboard.up(k);
      await step(80);
      return read();
    };
    await save(['sui', 'manqu']);
    const who = async (role) => {
      let p = (await read()).staff.find((w) => w.role === role);
      await visit(p.x, p.z + 0.75);
    };
    await who('sui');
    assert.equal((await tap('f')).companion, 'sui');
    assert((await tap('f', 430)).holding);
    await visit(9, 2.72, Math.PI / 2);
    await snap('approach38');
    await page.keyboard.down('w');
    await step(3300);
    await snap('stairs38');
    const mid = await read();
    assert(mid.player.y > 1 && mid.player.y < 3 && mid.holding);
    await step(2100);
    await page.keyboard.up('w');
    await snap('landing38');
    assert((await read()).player.y > 3.9);
    await page.evaluate(() => (window.home().g.yaw = -0.6));
    await step(100);
    await snap('hug38');
    console.log(
      'hug',
      await page.evaluate(() => {
        const h = window.home(),
          b = h.puppet;
        const pos = (rig, k) => {
          const v = b.root.position.clone();
          rig.get(k)?.b.getWorldPosition(v);
          return b.root
            .worldToLocal(v)
            .toArray()
            .map((x) => +x.toFixed(2));
        };
        return [pos(b.rig, 'Neck'), ...['RightArm', 'RightHand', 'LeftArm', 'LeftHand'].map((k) => pos(b.guest.rig, k))];
      }),
    );
    await visit(23, 0.2, Math.PI / 2);
    let h = await read();
    assert(!h.aim && h.landing);
    await page.mouse.click(480, 300);
    await step(260);
    await snap('freeThrow38');
    assert((await read()).staff.some((w) => w.tossing));
    await step(650);
    assert(!(await read()).holding);
    await who('sui');
    assert((await tap('f', 420)).holding);
    await visit(23, 6.43, Math.PI);
    h = await read();
    assert(h.landing.z < 6.6);
    await tap('j');
    await step(1050);
    await who('manqu');
    console.log('pet', (await read()).lifeTip);
    assert.equal((await tap('f')).action, 'manqu');
    await snap('pet38');
    await tap('f');
    await tap('Escape');
    await snap('pause38');
    await tap('Enter');
    assert.equal((await state()).mode, 'house');
    await page.evaluate(()=>{
      const h=window.home();
      h.nextGreeting=0;
      for(const w of h.staff.values()){
        w.visit=undefined;
        w.rest=30;
        const pet=w.actor.role==='manqu';
        Object.assign(w.actor,{x:pet?0:0.84,z:0});
        w.route=pet?[]:[{x:2,z:0,y:0}];
      }
    });
    await visit(-1.2,1.5,0.7);
    assert.equal((await read()).staff.find(w=>w.role==='sui').task,'摸摸满区');
    await snap('greet38');
    await step(3000);
    assert.notEqual((await read()).staff.find(w=>w.role==='sui').task,'摸摸满区');
    await save([]);
    let prev = '';
    for (let i = 0; i < 4; i++) {
      await visit(55.39, 4.74, Math.PI);
      h = await tap('f');
      console.log('take', h.dance);
      assert(h.dance && h.dance !== prev);
      prev = h.dance;
      for (let j = 0; j < 3; j++) {
        await step(j === 0 ? 1330 : 1770);
        await snap('mirror38' + i + j);
      }
      await tap('f');
    }
  },
  'dev',
  1152,
  648,
);
