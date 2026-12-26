process.env.FIXED = '44';
const { verify } = require('./verify.cjs');
const { techNodes } = require('./sim.cjs');
require('./fixture.cjs')('walk44', 'window.getHome=()=>house;');
verify(
  async ({ page, state, snap, step, assert }) => {
    const role = process.argv[2] || 'sui-cat';
    const suite = process.argv.includes('--suite');
    const key = (k) => page.keyboard.press(k);
    const read = async () => (await state()).house;
    await page.evaluate((obj) => localStorage.setItem('oshi.wuxing.1', JSON.stringify(obj)), {
      room: 2,
      owned: [role],
      jobs: { [role]: '休息' },
      onBreak: [role],
      autoTeam: false,
      homeTech: Object.fromEntries(techNodes.map((n) => [n.id, n.tier])),
    });
    await page.reload();
    await page.click('#base');
    await step(189);
    const visit = async (x, z, yaw, side = 1) => {
      await page.evaluate(
        ([x, z, yaw, side]) => {
          const h = getHome(),
            w = Array.from(h.staff.values())[0];
          Object.assign(h.player, { x, z, yaw });
          Object.assign(h.g, { yaw, pitch: 0.086 });
          h.ttl = 0;
          Object.assign(w, { slot: 0, rest: 30, route: [], visit: undefined });
          Object.assign(w.actor, { x: x + Math.cos(yaw) * 0.71 * side, z: z + Math.sin(yaw) * 0.71 * side, yaw });
        },
        [x, z, yaw, side],
      );
      await step(170);
    };
    const shot = async (id) => {
      const p = await page.evaluate(() => {
        const h = getHome(),
          w = h.companion,
          a = h.puppet,
          b = w.puppet;
        const av = a.root.position,
          bv = b.root.position;
        const grip = (p, k) => p.rig.get(k + 'Hand')?.b.getWorldPosition(av.clone());
        const gap = Math.min(
          ...['Left', 'Right'].map((k) => grip(a, k)?.distanceTo(grip(b, k === 'Left' ? 'Right' : 'Left') || av) || 10),
        );
        return {
          gap: +gap.toFixed(3),
          dist: +av.distanceTo(bv).toFixed(3),
          free: h.free(bv.x, bv.z),
          player: av.toArray().map((n) => +n.toFixed(2)),
          partner: bv.toArray().map((n) => +n.toFixed(2)),
        };
      });
      console.log(id, p);
      if (!suite) await snap('walk44-' + role + '-' + id);
      assert(p.free);
      assert(p.dist < 1.08);
      if (!['manqu', 'otter'].includes(role)) assert(p.gap < 0.265);
    };
    const lead = async () => {
      if (role === 'manqu') {
        await key('f');
        await step(320);
        assert.equal((await read()).action, 'manqu');
        await key('f');
        await step(107);
        // Outside the petting radius, a tap asks the mascot to walk alongside.
        await page.evaluate(() => {
          const h = getHome(),
            a = h.staff.get('manqu').actor,
            p = h.player;
          a.x = p.x - 1.414;
          a.z = p.z + (a.z - p.z < 0 ? -0.718 : 0.718);
        });
      }
      await key('f');
    };
    await visit(8.49, 2.63, Math.PI / 2);
    await lead();
    await step(765);
    assert.equal((await read()).companion, role);
    await shot('greeting');
    const toggle = () =>
      page.evaluate(() => {
        for (const type of ['keydown', 'keyup'])
          window.dispatchEvent(new KeyboardEvent(type, { bubbles: true, key: 'CapsLock', code: 'CapsLock' }));
      });
    await toggle();
    await step(21);
    assert((await read()).slow);
    await page.keyboard.down('w');
    await step(846);
    assert(Math.abs((await read()).player.x - 9.56) < 0.14);
    await shot('slow');
    await toggle();
    await step(2471);
    await shot('stairs');
    await step(2173);
    await page.keyboard.up('w');
    await step(1047);
    assert((await read()).player.x > 23);
    await shot('up');
    const previous = await page.evaluate(() => {
      const h = getHome();
      h.g.yaw = -Math.PI / 2;
      return { ...h.companion.actor };
    });
    await page.keyboard.down('w');
    await step(52);
    const d = await page.evaluate((a) => {
      const b = getHome().companion.actor;
      return Math.hypot(a.x - b.x, a.z - b.z);
    }, previous);
    assert(d < 0.347);
    await step(664);
    await page.keyboard.up('w');
    await step(986);
    await shot('turn');
    await key('e');
    await page.click('[data-evening=hug]', { timeout: 4100 });
    await step(2914);
    const pair = (await read()).evening;
    console.log(pair);
    assert.equal(pair.key, 'hug');
    assert.equal(pair.phase, 'together');
    assert(pair.destination[0].x > 20);
    if (!suite) await snap('walk44-' + role + '-hug');
    await key('f');
    await step(812);
    assert(!(await read()).evening);
    await visit(3.21, -0.053, Math.PI / 2, -1);
    await lead();
    await step(518);
    await page.keyboard.down('w');
    await step(756);
    await shot('door');
    await page.keyboard.up('w');
    console.log('slow pace, hand contact, stairs, turn and local embrace passed');
  },
  'dev',
  1280,
  720,
);
