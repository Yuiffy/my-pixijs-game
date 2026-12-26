// Real render objects, including the directions which look out through the doors.
process.env.FIXED = '43';
const { verify } = require('./verify.cjs');
require('./fixture.cjs')('shelter43');
verify(
  async ({ page, step, snap, assert, state }) => {
    await page.click('#roam');
    await step(300);
    const poses = [
      ['porch43', 74, -195, 1.571, 0.018],
      ['foyer43', 84.9, -195, 1.571, 0.066],
      ['weaving43', 85.5, -196.24, 0.01, 0.05],
      ['collars43', 85.26, -192.9, 3.14, 0.05],
      ['doors43', 83, -195, -1.571, 0.02],
      ['mallRain43', 0.3, -259, 1.45, 0.03],
      ['stageRain43', -76, -195, -1.57, -0.08, 1.2],
      ['vanRain43', -12, -228, 1.72, 0.01],
      ['riverRain43', 213, 104.98, 2.38, -0.16, -6],
    ];
    let total = 0;
    for (const [label, x, z, yaw, pitch, y = 0] of poses) {
      await page.evaluate(
        ([x, z, yaw, pitch, y]) => {
          const { g } = stage;
          Object.assign(g.player, { x, y, z, yaw, vy: 0, jumping: false });
          Object.assign(g, { yaw, pitch, weather: 1 });
          g.save.quality = 2;
        },
        [x, z, yaw, pitch, y],
      );
      await step(460);
      const test = await page.evaluate(() => {
        const { night, camera } = stage.v();
        const q = night.rain.geometry;
        const p = q.attributes.position;
        const roof = (x, z) => {
          if (x > 74 && x < 91 && z > -202 && z < -188) return 4.4;
          if (Math.abs(x) < 23 && z < -247 && z > -272) return 10;
          if (x < -73 && x > -88 && z < -185 && z > -205) return 7;
          if (x > -14.5 && x < -9.5 && z < -215 && z > -247) return 4.5;
          return -100;
        };
        const bad = [];
        for (let i = 0; i < q.drawRange.count; i += 2) {
          const px = p.getX(i),
            py = p.getY(i + 1),
            pz = p.getZ(i);
          if (py < roof(px, pz) - 0.002) bad.push([px, py, pz]);
        }
        return { count: q.drawRange.count / 2, bad, camera: camera.position.toArray() };
      });
      assert.equal(test.bad.length, 0, label + ' ' + JSON.stringify(test.bad.slice(0, 2)));
      assert(test.count > 3, label + ' must have rain outside');
      total += test.count;
      assert.equal((await state()).mode, 'raid');
      await snap(label);
    }
    console.log(total, 'rain segments tested without entering the museum, mall, theatre or bridge');
  },
  'dev',
  1200,
  680,
);
