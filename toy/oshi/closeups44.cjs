process.env.FIXED = '44';
const { techNodes } = require('./sim.cjs');
require('./fixture.cjs')('closeups44', 'window.getHome=()=>house;');
const { verify } = require('./verify.cjs');
const args = process.argv.slice(2),
  name = args[0] || 'hug',
  detail = args.includes('--detail'),
  frames = args.includes('--frames');
const roles = args.slice(1).filter((r) => !r.startsWith('--'));
if (!roles.length) roles.push('sui-cat', 'shiori', 'sui', 'xingsha');
verify(
  async ({ page, step, snap, state, assert }) => {
    const s = {
      owned: roles,
      room: 2,
      homeTech: Object.fromEntries(techNodes.map((n) => [n.id, n.tier])),
      jobs: Object.fromEntries(roles.map((r) => [r, '休息'])),
      autoTeam: false,
      layout: [
        { kind: 14, x: 23.5, z: 4.75, turn: 2 },
        { kind: 13, x: 28.25, z: 4.75, turn: 3 },
        { kind: 12, x: 21, z: -2.5, turn: 1 },
      ],
    };
    await page.evaluate((save) => localStorage.setItem('oshi.wuxing.1', JSON.stringify(save)), s);
    await page.reload();
    await page.click('#base', { timeout: 16000 });
    await step(160);
    const house = async () => (await state()).house;
    const pose = () =>
      page.evaluate(() => {
        const h = getHome();
        const d = h.together.active;
        const v = (o) => o.toArray().map((c) => +c.toFixed(3));
        const rig = (p) =>
          Object.fromEntries(
            ['Head', 'Spine2', 'RightArm', 'RightHand', 'LeftArm', 'LeftHand']
              .map((k) => [k, p.rig.get(k)?.b])
              .filter(([, j]) => j)
              .map(([k, j]) => [k, v(j.getWorldPosition(p.root.position.clone()))]),
          );
        return [v(h.camera.position), rig(h.puppet), rig(d.worker.puppet)];
      });
    for (const role of roles) {
      const shot = async (id) => {
        await snap('close44-' + name + '-' + role + '-' + id);
      };
      await page.evaluate(
        ({ role, name }) => {
          const h = getHome();
          Object.assign(h.g, { yaw: 0, pitch: 0.134 });
          h.together.begin(role, name);
          h.together.key('KeyE');
        },
        { role, name },
      );
      if (frames) {
        for (const d of [17, 220, 219, 243]) {
          await step(d);
          await shot('t' + d);
        }
      }
      await step(1500);
      assert.equal((await house()).evening?.key, name);
      if (detail) console.log(role, 'idle', JSON.stringify(await pose()));
      await shot('a');
      if (args.includes('--no-action')) continue;
      await page.keyboard.press('e');
      await step(name === 'hug' ? 473 : 1367);
      if (detail) console.log(role, 'live', JSON.stringify(await pose()));
      await shot('b');
      if (args.includes('--scan')) {
        let i = 0;
        for (const y of [0, 0.32, 0.49, 0.65, 0.77, 1.19, 1.364, 1.53, 1.603, -0.47, -0.67, -1.52]) {
          await page.evaluate((y) => {
            const h = getHome(),
              d = h.together.active;
            d.extraYaw = d.plan.yaw + y - 0.479;
            h.g.pitch = 0.225;
          }, y);
          await step(15);
          await shot('v' + i++);
        }
      }
      if (!args.includes('--brief')) {
        await page.evaluate(() => (getHome().g.yaw += 2.53));
        await step(90);
        await shot('back');
        await page.evaluate(() => {
          getHome().g.yaw -= 1.56;
          getHome().g.pitch += 0.577;
        });
        await step(125);
        await shot('up');
      }
      if (args.includes('--twice')) {
        await step(2540);
        await page.evaluate(() => {
          getHome().g.yaw = 0;
          getHome().g.pitch = 0.134;
        });
        await page.keyboard.press('e');
        await step(1430);
        if (detail) console.log(role, 'other', JSON.stringify(await pose()));
        await shot('c');
      }
      await page.keyboard.press('f');
      if (frames)
        for (const d of [84, 168, 267, 111]) {
          await step(d);
          await shot('bye' + d);
        }
      await step(770);
      assert(!(await house()).evening);
    }
  },
  'dev',
  1174,
  720,
);
