const { route, point, range, angle, dist } = require('./sim.cjs');
module.exports = function drive({ page, state, step }) {
  const turn = async (yaw, pitch = 0.175) =>
    page.evaluate(
      ([yaw, pitch]) => {
        const s = JSON.parse(window.render_game_to_text());
        window.turnOshi(Math.round((yaw - s.yaw) / 0.0026), Math.round((pitch - s.pitch) / 0.0023));
      },
      [yaw, pitch],
    );
  async function move(x, z, y = 0, run = true, limit = 22) {
    const goal = point(x, z, y);
    for (let i = 0; i < limit; i++) {
      const s = await state(),
        p = s.player;
      if (s.mode !== 'raid') throw Error('Not running ' + s.reason);
      if (range(p, goal) < 0.45) return;
      const nearby = s.actors.filter(
        (o) => o.act !== 'down' && o.act !== 'out' && range(p, o) < 3.2 && o.y < p.y + 2.4,
      );
      if (nearby.length) {
        await turn(angle(p, nearby[0]));
        await page.mouse.down();
        await step(1500);
        await page.mouse.up();
        await step(430);
        if ((await state()).player.hp < 70) {
          await page.keyboard.press('r');
          await step(800);
        }
        continue;
      }
      const path = route(p, goal);
      let to = path[0] || goal;
      if (dist(p, to) < 0.56) to = path[1] || goal;
      if (path.length) {
        const ref = angle(p, to);
        for (const q of [...path, goal]) {
          if (dist(p, q) < 0.81) continue;
          const l = angle(p, q);
          if (Math.abs(Math.atan2(Math.sin(l - ref), Math.cos(l - ref))) * dist(p, q) > 0.51 || dist(p, q) > 14)
            break;
          to = q;
        }
      }
      const jog = run && p.stamina > 17;
      let t = (dist(p, to) / (jog ? 8.6 : 5.15)) * 1000;
      if (t < 38) t = 38;
      await turn(angle(p, to));
      await page.keyboard.down('w');
      if (jog) await page.keyboard.down('Shift');
      await step(t);
      await page.keyboard.up('w');
      if (jog) await page.keyboard.up('Shift');
    }
    const p = (await state()).player;
    throw Error('Blocked ' + JSON.stringify([p.x, p.z, p.y, goal, route(p, goal).slice(0, 4)]));
  }
  const aim = async (yaw, pitch = 0.175) => {
    await turn(yaw, pitch);
    await step(60);
  };
  return { move, aim, turn };
};
