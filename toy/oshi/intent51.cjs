// The southern station is on a straight road. The fallen rival and the
// supply stash are both in the opposite direction from the exit.
const assert = require('node:assert/strict');
const { Game, fresh, actor, point, exits, random, range } = require('./sim.cjs');

function carry(fps, delayed) {
  const g = new Game({ ...fresh(), runs: 3 });
  g.mode = 'raid';
  g.seed = 1900;
  g.rng = random(g.seed);
  g.player = actor('cookie', point(0, 0), 0);
  g.player.act = 'out';
  const king = actor('imp', point(0, -56), 1);
  king.act = 'out';
  const runner = actor('sui', point(0, 68), 2);
  const fallen = actor('mofu', point(0, 66.35), 3);
  // In the delayed case the pickup window opens between perception ticks.
  Object.assign(fallen, { act: 'down', hp: 0, down: delayed ? 22.51 : 21 });
  g.actors = [g.player, king, runner, fallen];
  g.loot = [{ ...point(3, 54), kind: 0, value: 10, gun: 1, taken: false }];
  g.parcel.at = Infinity;
  g.doors = [...exits];
  const door = g.doors.find((d) => d.name === '南口车站');
  assert(door);
  for (let i = 0; i < 9 * fps && runner.act !== 'out'; i++) {
    const before = range(runner, door);
    const previous = runner.goal;
    const empty = runner.cargo < 0;
    g.tick(1 / fps);
    if (runner.cargo < 0) continue;
    if (empty) {
      if (delayed) assert.equal(previous, g.loot[0], 'expected a pickup en route to supplies');
      assert.equal(runner.goal, door);
      assert(range(runner, door) < before, 'first step after pickup went away from the exit');
    }
    assert(range(runner, door) <= before, 'backtracked while carrying a rival');
  }
  assert.equal(runner.cargo, fallen.id);
  assert.equal(fallen.act, 'out');
  assert.equal(runner.act, 'out');
  assert(runner.deal >= 5.5 && runner.deal <= 5.5 + 1 / fps + 1e-6, 'unexpected extraction timer');
}

carry(30, false);
carry(60, false);
carry(60, true);
console.log('PASS immediate and mid-route rival pickup, first step, continuous escape and extraction timer');
