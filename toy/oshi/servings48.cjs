// Inspect the actual combat animations at mouth contact. No in-game camera
// changes or debug commands are shipped. View cards cover all three heads.
process.env.FIXED = '20';
const { verify } = require('./verify.cjs');
require('./fixture.cjs')('servings48');
verify(
  async ({ page, step, state, snap, assert }) => {
    await page.click('#launch');
    await step(140);
    await page.addStyleTag({ content: '#marks,#hud,#vignette { visibility:hidden!important }' });
    const ids = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    for (const guise of [0, 1, 2])
      for (const id of guise ? [1, 3, 6] : ids) {
        const duration = await page.evaluate(
          ({ guise, id }) => {
            const g = window.stage.g;
            g.actors = g.actors.slice(0, 1);
            const p = g.player;
            Object.assign(p, {
              hp: 1,
              immune: 360,
              med: 5,
              ration: id,
              act: 'idle',
              x: 1.6,
              z: 17,
              y: 0,
              yaw: 0,
              weapon: 6,
            });
            Object.assign(g, { yaw: 0, pitch: 0, lock: -1, weather: 0, shake: 0 });
            g.key('KeyR');
            const v = window.stage.v();
            v.bodies[0].dress(guise, guise);
            return p.duration;
          },
          { guise, id },
        );
        await step(duration * 632);
        const info = await page.evaluate((id) => {
          const v = window.stage.v(),
            b = v.bodies[0];
          const props = b.root.getObjectByName('serving-' + id);
          const cam = v.camera.clone();
          const center = b.root.position.clone();
          center.y += 1.36;
          cam.position.copy(center);
          cam.position.x += 0.775;
          cam.position.z -= 1.018;
          cam.position.y += 0.106;
          cam.lookAt(center);
          v.renderer.render(v.scene, cam);
          return { up: props?.visible, n: props?.children.length, empty: !b.arm.visible && !b.offhand.visible };
        }, id);
        assert(info.up && info.empty);
        assert.equal(info.n, [2, 3, 7].includes(id) ? 3 : id === 0 ? 2 : 1);
        await snap('meal48-pose' + guise + '-' + id);
        await step(duration * 426);
        assert.equal((await state()).player.med, 4);
        assert(
          await page.evaluate((id) => !window.stage.v().bodies[0].root.getObjectByName('serving-' + id).visible, id),
        );
      }
  },
  'dev',
  760,
  490,
);
