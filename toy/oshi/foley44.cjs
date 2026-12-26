// The disposable Chrome is muted, and this recorder does not send any voices to the user's output.
process.env.FIXED = '44';
require('./fixture.cjs')(
  'home-audio44',
  `
window.record=[];
sound.voice=(...args)=>record.push(args);
window.acoustic=()=>({h:house,mix:sound,details:homeSound});
`,
);
require('./verify.cjs').verify(
  async ({ page, step, state, assert, snap }) => {
    await page.click('#base');
    await step(100);
    const detail = async () => page.evaluate(() => ({ rain: acoustic().details.gain, fx: record.splice(0) }));
    assert.equal((await detail()).rain, 0);
    const kitchen = await page.evaluate(() => {
      const { h } = acoustic(),
        s = h.g.save;
      s.homeSky = 3;
      s.volume = 0.72;
      s.homeTech.loft = 1;
      s.homeTech.balcony = 1;
      s.room = 2;
      s.layout = [
        { x: 23.5, z: 4.75, kind: 14, turn: 2 },
        { x: 22.75, z: -4.25, kind: 9, turn: 0 },
      ];
      h.prepare([]);
      Object.assign(h.player, { x: -2, z: 3.5 });
      return h.time;
    });
    await step(400);
    const far = await detail();
    await page.evaluate(() => Object.assign(acoustic().h.player, { x: 34, z: -5.65 }));
    await step(100);
    const balcony = await detail();
    assert(balcony.rain > far.rain * 2);
    await page.evaluate(() => (acoustic().h.g.save.homeSky = 0));
    await step(110);
    assert.equal((await detail()).rain, 0);
    const play = async (id) => {
      await page.evaluate((id) => {
        const { h } = acoustic();
        const q = h.choices.find((k) => k.id === id);
        h.using = undefined;
        Object.assign(h.player, { x: q.x, z: q.z });
        h.g.yaw = q.yaw;
        h.lifeKey('KeyT');
      }, id);
      await step(920);
      await detail();
      await page.keyboard.press('e');
      await step(190);
      return (await detail()).fx;
    };
    const clink = await play('extra0');
    const pages = await play('extra1');
    assert(clink.some((f) => f[1] === 1871));
    assert.equal(pages.filter((f) => f[0] === 'noise').length, 3);
    await page.keyboard.press('b');
    await step(50);
    await snap('baseVolume');
    await page.evaluate(() => {
      const v = document.querySelector('#homeVolume');
      v.value = '0';
      v.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.keyboard.press('Escape');
    await step(40);
    await detail();
    assert.equal((await state()).save.volume, 0);
    assert.equal((await play('extra1')).length, 0);
    console.log({ kitchen, rain: [far.rain, balcony.rain], clink: clink.length, paper: pages.length, muted: true });
  },
  'dev',
  1220,
  680,
);
