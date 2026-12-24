// Exercise real rigs in the same animation path as the player, without writing to the play bundle.
process.env.FIXED = '38';
const { verify } = require('./verify.cjs');
const { techNodes } = require('./sim.cjs');
require('./fixture.cjs')('motion38', 'window.homeMotion=()=>house;');
verify(
  async ({ page, step, state, snap, assert }) => {
    const homeTech = Object.fromEntries(techNodes.map((n) => [n.id, n.tier]));
    await page.evaluate(
      (tech) =>
        localStorage.setItem(
          'oshi.wuxing.1',
          JSON.stringify({
            room: 2,
            owned: ['manqu'],
            autoTeam: false,
            jobs: { manqu: '休息' },
            homeTech: tech,
          }),
        ),
      homeTech,
    );
    await page.reload();
    await page.click('#base');
    await step(120);
    for (const id of (
      process.env.ACTIONS || 'manqu pull dip pole wheel spar cook dry fridge look mop sweep bed2 sofa1 pc'
    ).split(' ')) {
      await page.evaluate((key) => {
        const h = window.homeMotion();
        const pet = h.staff.get('manqu').actor;
        const q = key === 'manqu' ? { x: pet.x, z: pet.z + 0.87, yaw: 0 } : h.choices.find((item) => item.id === key);
        h.using = undefined;
        Object.assign(h.player, { x: q.x, z: q.z, yaw: q.yaw });
        Object.assign(h.g, { yaw: q.yaw, pitch: 0.14 });
      }, id);
      await step(50);
      await page.keyboard.press('t');
      await step(655);
      assert.equal((await state()).house.action, id);
      if (id === 'spar') {
        await page.keyboard.press('Space');
        await step(139);
      }
      if (id === 'sofa1' || id === 'pc') {
        await page.evaluate(() => window.turnOshi(575));
        await step(95);
      }
      const bones = () =>
        page.evaluate(() => {
          const puppet = window.homeMotion().puppet;
          const result = {};
          for (const key of ['LeftArm', 'LeftHand', 'RightHand', 'Head', 'LeftFoot', 'RightFoot']) {
            const bone = puppet.rig.get(key)?.b;
            if (!bone) continue;
            const pos = puppet.root.worldToLocal(bone.getWorldPosition(puppet.root.position.clone()));
            result[key] = pos.toArray().map((k) => +k.toFixed(3));
          }
          return result;
        });
      const a = await bones();
      console.log(id, JSON.stringify(a));
      assert(Object.values(a).flat().every(Number.isFinite));
      if (!process.env.SKIP_SNAPS) await snap('motion38-' + id);
      await step(710);
      const b = await bones();
      assert(Object.values(b).flat().every(Number.isFinite));
      if (id === 'pull' || id === 'dip') {
        assert(Math.abs(a.LeftArm[1] - b.LeftArm[1]) > 0.055);
        for (const sample of [a, b])
          for (const hand of [sample.LeftHand, sample.RightHand]) {
            assert(Math.abs(hand[1] - (id === 'pull' ? 2.26 : 1.32)) < 0.12);
          }
      }
    }
  },
  'dev',
  1080,
  648,
);
