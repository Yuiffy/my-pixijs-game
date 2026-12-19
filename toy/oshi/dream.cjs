process.env.FIXED = '36';
const { verify } = require('./verify.cjs');
const drive = require('./drive.cjs');
const {
  range,
  angle,
  origin,
  codes,
  checkpoint,
  bedside,
  microphone,
  approach,
  cross,little,musicStart,
  dreamGoal,
} = require('./sim.cjs');
const guest = process.argv.includes('trial');
verify(
  async (ctx) => {
    const { page, state, snap, assert, step } = ctx;
    const { move, aim } = drive(ctx);
    const key = (k) => page.keyboard.press(k);
    if (!guest) {
      await page.addInitScript(() => {
        if (!localStorage.getItem('oshi.wuxing.1'))
          localStorage.setItem('oshi.wuxing.1', JSON.stringify({ owned: ['sui'], bank: 100, level: 2, runs: 3 }));
      });
      await page.reload();
      await page.waitForSelector('#base');
      await page.click('#base');
      await step(140);
      const turn = async (k) => {
        await page.keyboard.down(k);
        await step(631);
        await page.keyboard.up(k);
      };
      await turn('d');
      await step(150);
      await snap('bed');
      assert.equal((await state()).house.near.id, 'bed');
      await key('e');
    } else await page.click('#dream');
    await step(300);
    const look = async (x, z, pitch) => {
      const s = await state();
      await aim(angle(s.player, { x: origin + x, z }), pitch);
    };
    await look(1, 4, -0.12);
    await snap('dream');
    await key('m');
    await snap('dreammap');
    await key('m');
    await look(33, -6, -0.51);
    await snap('giant');
    await look(-2, 9, 0.18);
    await page.keyboard.down('w');
    await step(2110);
    await page.keyboard.up('w');
    await key('q');
    await step(310);
    await snap('robot');
    let s = await state();
    console.log('start', s.time, s.player.x, s.player.z, s.actors[0], s.lock);
    const log = async () => {
      const s = await state(),
        p = s.player;
      console.log(
        s.time,
        p.hp,
        Math.round(p.x - origin),
        Math.round(p.z),
        p.y,
        s.goal,
        s.dream.checkpoint,
        s.dream.respawns,
      );
    };
    for (let i = 0; i < 180; i++) {
      s = await state();
      const p = s.player,
        a = s.actors[0];
      if (a.act === 'out') break;
      if (i % 20 === 0) console.log(s.time, a.hp, a.act, p.hp, p.act, range(p, a).toFixed(1));
      if (s.lock !== 1) {
        if (s.lock > 0) await key('q');
        await look(a.x - origin, a.z, 0.15);
        await key('q');
      }
      if (p.act === 'idle') {
        if (
          (a.tech === 'brush' && a.act === 'light' && a.elapsed >= 0.51 && a.elapsed < 0.72) ||
          (a.tech === 'vacuum' && a.act === 'heavy' && a.elapsed >= 0.726 && a.elapsed < 0.93)
        )
          await key('f');
        else if (a.tech === 'clean' && a.act === 'heavy' && a.elapsed > 0.99 && a.elapsed < 1.29)
          await key('z');
        else if (p.charge === 100 && range(p, a) < 5) await key('c');
        else if (p.hp < 55 && p.med) await key('r');
        else if (range(p, a) < 4.3) await page.mouse.click(450, 380);
      }
      if (range(p, a) > 3.32 && p.act === 'idle') await page.keyboard.down('w');
      else await page.keyboard.up('w');
      await step(132);
    }
    await page.keyboard.up('w');
    await log();
    assert.equal((await state()).actors[0].hp, 0);
    if ((await state()).lock > 0) await key('q');
    await step(1000);
    const go = async (q, run = true) => {
      await move(q.x, q.z, q.y, run, 55);
      await log();
    };
    await go(approach[0]);
    await look(-26, 30, -0.15);
    await snap('books');
    await go(approach[1], false);
    await go(approach[2], false);
    await look(-40, 1, 0.12);
    await snap('duvet');
    await go(bedside);
    await key('e');
    await step(200);
    await log();
    assert((await state()).dream.plug);
    if(process.argv.includes('music')){
      await go(little(-50.3,-7,9));
      await go(little(-50.3,-18.78,9),false);
      await look(-33,-22,-.18);
      await snap('notesApproach');
      await go(little(-39.58,-18.78,9),false);
      await go(musicStart,false);
      await aim(Math.PI/2,.168);
      await snap('notesFull');
      await page.keyboard.down('w');
      for(let i=0;i<8;i++){
        await key('Space');
        await step(530);
        for(let j=0;j<12&&(await state()).player.jumping;j++)await step(17);
        const st=await state();
        assert.equal(st.dream.music.splits.length,i+1,JSON.stringify({i,x:st.player.x,z:st.player.z,y:st.player.y,mode:st.mode,act:st.player.act}));
      }
      await page.keyboard.up('w');
      await step(300);
      await snap('notesCrossed');
      assert.equal((await state()).dream.checkpoint,3);
      await go(little(-7.47,-23.15,18),false);
    }else{
    await go(cross[0]);
    await look(-8, -5, -0.253);
    await snap('cord');
    await go(cross[1], false);
    await look(-8, -22, -0.31);
    await snap('wire');
    await go(cross[2], false);
    }
    await look(14, -34, -0.26);
    await snap('screen');
    await look(35, -6, -0.42);
    await snap('sitter');
    if (process.argv.includes('peek')) return;
    for (const k of codes) {
      await go(k);
      await page.keyboard.down('f');
      await step(475);
      await page.keyboard.up('f');
      await step(110);
      await snap('key' + k.letter);
      await log();
    }
    await go(microphone);
    await step(340);
    await snap('mic');
    await key('e');
    await step(90);
    s = await state();
    console.log(s.mode, s.reason, s.save.bank, s.save.dreams);
    await snap('dreamwin');
    assert.equal(s.mode, 'result');
    assert.equal(s.save.dreams, guest ? 0 : 1);
    if(process.argv.includes('music'))assert.equal(s.save.octaves,guest?0:1);
    await page.click('#title');
    await page.click('#launch');
    await step(500);
    s = await state();
    assert(!s.dream);
    assert.equal(s.mode, 'raid');
    await snap('back');
  },
  process.argv.includes('release') ? 'play' : 'dev',
);
