// Headless simulation. Passive observer measures autonomous raids without influencing the actors.
const { Game, fresh, point, range, clear, live, zone } = require('./sim.cjs');
const fs = require('node:fs');
const count = Number(process.argv[2] || 16),
  duration = Number(process.argv[3] || 180);
let carried = 0,
  n = 0,
  contacts = 0,
  downs = 0,
  leaves = 0,
  clipped = 0,
  stuck = 0,
  waiting = 0,
  quiet = 0,
  totalLoot = 0,
  issues = [],
  tally = {};
const samples = [];
for (let seed = 1; seed <= count; seed++) {
  const g = new Game({ ...fresh(), runs: 2 });
  g.start(seed);
  const agents = g.actors.slice(2, 7);
  const origin = { ...g.player };
  Object.assign(g.player, point(-92, 0));
  const walk = agents.map((a) => ({ x: a.x, z: a.z, y: a.y })),
    last = agents.map(() => 0);
  let first = 999,
    events = [],
    down = 0,
    escaped = 0,
    fights = 0;
  const hit = g.hit.bind(g);
  g.hit = (a, b, h) => {
    if (a.role !== 'imp' && b.role !== 'imp') fights++;
    return hit(a, b, h);
  };
  for (let tick = 0; tick < duration * 30; tick++) {
    g.tick(1 / 30);
    g.events = [];
    for (let i = 0; i < agents.length; i++) {
      const a = agents[i];
      if (live(a) && range(origin, a) < 14) first = Math.min(first, g.time);
      if (tick % 30 === 0) {
        if (a.act === 'out') continue;
        if (!clear(a, 0.3) && a.vy === 0) {
          clipped++;
          if (issues.length < 8) issues.push(['clip', seed, a.role, a.x, a.z, a.y]);
        }
        if (!live(a) || range(a, walk[i]) > 1 || a.target >= 0 || a.deal > 0) {
          walk[i] = { x: a.x, z: a.z, y: a.y };
          last[i] = g.time;
        }
        if (g.time - last[i] > 7) {
          if (
            (g.parcel.stage === 'flight' || (g.parcel.stage === 'landed' && g.time < g.parcel.grace)) &&
            range(a, g.parcel.drop) < 1.6 &&
            g.parcel.escorts.includes(a.id)
          ) {
            waiting++;
            last[i] = g.time;
            continue;
          }
          if (issues.length < 8)
            issues.push(['stuck', seed, a.role, zone(a), a.x, a.z, a.y, a.goal, a.path.slice(0, 2)]);
          stuck++;
          last[i] = g.time;
        }
      }
      if (a.act === 'down' && a.down === 24) down++;
    }
  }
  carried += agents.filter((a) => a.cargo >= 0).length;
  escaped = agents.filter((a) => a.act === 'out').length;
  const items = g.loot.filter((l) => l.taken).length;
  totalLoot += items;
  leaves += escaped;
  contacts += fights;
  downs += down;
  n += agents.length;
  if (first > 30) quiet++;
  samples.push({
    seed,
    items,
    escaped,
    down,
    fights,
    first,
    agents: agents.map((a) => [a.role, a.act, a.bag, zone(a)]),
  });
}
const summary = { n, carried, contacts, downs, leaves, clipped, stuck, waiting, quiet, totalLoot };
console.log(summary, JSON.stringify(issues.slice(0, 2)));
fs.writeFileSync(
  'tmp/oshi/population-' + (process.argv[4] || 'latest') + '.json',
  JSON.stringify({ summary, issues, samples }, null, 2),
);
