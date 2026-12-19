const { Game, fresh, point, range, zone } = require('./sim.cjs');
for (let n = 1; n < 90; n++) {
  const i = Math.imul(0xa3847621, n) >>> 0;
  const g = new Game(fresh());
  g.start(i);
  for (let j = 0; j < 32.3 * 60; j++) g.tick(1 / 60);
  const d = g.parcel;
  if (
    g.player.hp >= 85 &&
    range(g.player, d.drop) < 44 &&
    g.actors.filter((a) => a.id && range(a, g.player) < 8).length === 0
  )
    console.log(i, g.player.x, g.player.z, d.drop, zone(d.drop), d.escorts);
}
