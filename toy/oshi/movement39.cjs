process.env.FIXED = '39';
const { verify } = require('./verify.cjs');
require('./fixture.cjs')('movement39', 'window.home=()=>house;');
verify(
  async ({ page, step, snap, state, assert }) => {
    const team = ['sui', 'shiori', 'mofu', 'yua'];
    await page.evaluate(
      (owned) =>
        localStorage.setItem(
          'oshi.wuxing.1',
          JSON.stringify({
            owned,
            room: 2,
            jumpMode: 0,
            homeTech: { loft: 1, dance: 1 },
            autoTeam: false,
            jobs: Object.fromEntries(owned.map((r) => [r, '休息'])),
          }),
        ),
      team,
    );
    await page.reload();
    await page.click('#base');
    await step(140);
    const read = async () => (await state()).house;
    const key = async (k) => {
      await page.keyboard.press(k);
      await step(100);
      return read();
    };
    const move = async (x, z, yaw) => {
      await page.evaluate(
        ([x, z, yaw]) => {
          const h = window.home();
          h.ttl = 0;
          Object.assign(h.player, { x, z, yaw });
          h.g.yaw = yaw;
        },
        [x, z, yaw],
      );
      await step(80);
    };
    for (const x of [0, 25]) {
      await move(x, 0, Math.PI / 2);
      const y = (await read()).player.y;
      await key('Space');
      await step(160);
      assert((await read()).player.y > y + 0.75);
      await snap('jump39-' + x);
      await step(520);
      assert.equal((await read()).player.y, y);
      assert.equal((await key('z')).player.act, 'roll');
      await step(480);
    }
    await page.evaluate(() => {
      const h = window.home();
      h.g.save.jumpMode = 2;
    });
    assert((await key('z')).player.jumping);
    await step(620);
    assert.equal((await key('Space')).player.act, 'roll');
    await step(490);
    const a = (await read()).staff.find((w) => w.role === 'sui');
    await move(a.x, a.z + 0.32, 0);
    await page.keyboard.down('f');
    await step(420);
    await page.keyboard.up('f');
    assert((await read()).holding);
    await move(25, 0, Math.PI / 2);
    await page.mouse.down();
    await step(50);
    const start = await read();
    await step(590);
    const mid = await read();
    await snap('power39');
    await step(740);
    const end = await read();
    console.log('landing', start.landing.x, mid.landing.x, end.landing.x);
    assert(start.landing.x < mid.landing.x && mid.landing.x < end.landing.x && end.holding);
    await page.mouse.up();
    await step(160);
    assert(!(await read()).holding);
    await step(1150);
    assert.equal((await read()).staff.find((w) => w.role === end.companion).x, end.landing.x);
    await page.evaluate(() => {
      const h = window.home();
      const spots = h.choices.filter((q) => q.act === 'dance' && q.id !== 'dance');
      const ws = Array.from(h.staff.values());
      ws.forEach((w, i) => h.restAt(w, spots[i], 95, true));
    });
    await move(55.39, 4.74, Math.PI);
    await step(870);
    let h = await key('f');
    console.log(
      h.dance,
      h.staff.map((w) => [w.using, w.dance]),
    );
    assert(h.dance && h.staff.every((w) => w.dance === h.dance));
    await snap('party39');
    const first = h.dance;
    let switched = false;
    for (let i = 0; i < 35; i++) {
      await step(1000);
      h = await read();
      assert(h.staff.every((w) => w.dance === h.dance));
      if (h.dance !== first) {
        switched = true;
        break;
      }
    }
    assert(switched);
    await step(1510);
    await snap('swap39');
    await key('f');
    await step(450);
    h = await read();
    assert(!h.dance && h.staff.every((w) => w.dance));
    console.log('Floors, remap, charged toss, five dancers, shared changes and leaving OK');
  },
  'dev',
  1280,
  720,
);
