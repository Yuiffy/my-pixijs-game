// Disposable pose test. Positions alone use fixture hooks. Inputs go through gameplay.
process.env.FIXED = '38';
const { verify } = require('./verify.cjs');
require('./fixture.cjs')('wash38', 'window.home=()=>house;');

verify(
  async ({ page, state, step, snap, assert }) => {
    await page.evaluate(() =>
      localStorage.setItem(
        'oshi.wuxing.1',
        JSON.stringify({
          homeTech: { loft: 1, wash: 1, bath: 1, wc: 1 },
          room: 2,
          owned: ['sui'],
          jobs: { sui: '采矿' },
          autoTeam: false,
        }),
      ),
    );
    await page.reload();
    await page.click('#base');
    await step(100);
    const place = async (id) => {
      await page.evaluate((key) => {
        const h = window.home();
        const q = h.choices.find((t) => t.id === key);
        h.g.yaw = q.yaw;
        Object.assign(h.player, { x: q.x, z: q.z, yaw: q.yaw });
      }, id);
      await step(55);
      await page.keyboard.press('t');
      await step(800);
      assert.equal((await state()).house.action, id);
    };
    const pose = (resident = false) =>
      page.evaluate((guest) => {
        const h = window.home();
        const b = guest ? h.staff.get('sui').puppet : h.puppet;
        const bones = ['Head', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightFoot', 'LeftHand', 'RightHand'];
        const out = {};
        for (const name of bones) {
          const bone = b.rig.get(name)?.b;
          if (bone)
            out[name] = b.root
              .worldToLocal(bone.getWorldPosition(b.root.position.clone()))
              .toArray()
              .map((v) => +v.toFixed(3));
        }
        out.items = b.root.children
          .filter((o) => ['toothbrush', 'face-towel'].includes(o.name) && o.visible)
          .map((o) => o.name);
        return out;
      }, resident);
    await place('wash');
    assert.deepEqual((await pose()).items, ['toothbrush']);
    await snap('wash38Brush');
    await step(6000);
    assert.deepEqual((await pose()).items, ['face-towel']);
    await snap('wash38Towel');
    await page.keyboard.press('t');
    await place('soak');
    await snap('wash38Soak');
    const p = await pose();
    const checkSoak = (bones) => {
      assert(Math.abs(bones.LeftUpLeg[1] - 0.089) < 0.02);
      for (const [x, y, z] of [bones.LeftFoot, bones.RightFoot]) {
        assert(y + 0.42 > 0 && y + 0.42 < 0.22);
        assert(Math.hypot(x, z - 0.57) < 0.35);
      }
    };
    checkSoak(p);
    assert.deepEqual(p.items, []);
    await step(5100);
    assert.deepEqual((await pose()).items, []);
    await page.keyboard.press('t');
    await page.evaluate(() => {
      const h = window.home();
      const a = h.staff.get('sui').actor;
      Object.assign(h.player, { x: a.x, z: a.z });
    });
    await step(60);
    await page.keyboard.press('g');
    await step(70);
    assert((await state()).house.holding);
    await page.evaluate(() => {
      const h = window.home();
      Object.assign(h.player, { x: 43.1, z: -2.79, yaw: Math.PI / 2 });
      h.g.yaw = Math.PI / 2;
    });
    await step(60);
    assert.equal((await state()).house.aim, 'soak');
    await page.keyboard.press('j');
    await step(1200);
    assert.equal((await state()).house.staff[0].using, 'soak');
    assert.equal((await state()).save.pastimes.sui, 'soak');
    await page.evaluate(() => {
      const h = window.home();
      Object.assign(h.player, { x: 45.1, z: -1.22, yaw: 1.49 });
      h.g.yaw = 1.49;
      h.g.pitch = 0.21;
    });
    await step(200);
    await snap('wash38Sui');
    checkSoak(await pose(true));
    await place('wash');
    assert.equal((await state()).house.staff[0].using, 'soak');
    console.log('Distinct wash/soak interactions, seated foot contacts, resident throw and preference verified');
  },
  'dev',
  1200,
  720,
);
