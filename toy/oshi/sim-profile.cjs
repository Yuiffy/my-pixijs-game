// Profile a populated raid rather than the empty map. State digest catches
// an accidental change to AI targets or hits after a collision optimization.
const { Game, fresh } = require('./sim.cjs');
const stats = [];
for (let seed of [42, 837, 22144, 43]) {
  const save = fresh();
  save.runs = 5;
  const g = new Game(save);
  const t = performance.now();
  g.start(seed);
  const start = performance.now() - t;
  const costs = [];
  for (let j = 0; j < 6000; ++j) {
    if (g.mode !== 'raid') break;
    g.player.hp = g.player.max;
    const begin = performance.now();
    g.tick(1 / 60);
    costs.push(performance.now() - begin);
  }
  const avg = costs.reduce((a, b) => a + b, 0) / costs.length;
  costs.sort((a, b) => a - b);
  const signature = g.actors
    .map((a) => [a.id, a.x.toFixed(3), a.z.toFixed(3), a.hp, a.act, a.target].join(':'))
    .join(' ');
  stats.push({
    seed,
    start,
    cost: avg,
    p95: costs[Math.floor(costs.length * 0.95)],
    p99: costs[Math.floor(costs.length * 0.99)],
    max: costs.at(-1),
    frames: costs.length,
    actors: g.actors.length,
  });
  console.log(seed, signature);
}
console.log(JSON.stringify(stats));
