const build = require('../../tmp/oshi/node_modules/esbuild');
const path = require('node:path');
const fs = require('node:fs');
const file = path.resolve('tmp/oshi/modules.cjs');
build.buildSync({
  stdin: {
    contents: [
      'game',
      'jump',
      'octave',
      'desktop',
      'plunge',
      'itinerary',
      'storage',
      'hunt',
      'practice',
      'awareness',
      'zip',
      'mobility',
      'world',
      'nav',
      'industry',
      'combat',
      'excavation',
      'tunnel',
      'dream',
      'mini-plan',
      'network',
      'courier',
      'stamps',
      'arts',
      'elevated',
      'district',
    ]
      .map((m) => "export * from './" + m + "'")
      .join('\n'),
    resolveDir: path.resolve('toy/oshi'),
  },
  bundle: true,
  platform: 'node',
  format: 'cjs',
  outfile: file,
});
const sim = (module.exports = require(file));
if (require.main === module) {
  const { route, clear, spawns, caches, exits, point, range, move, steer, floor, stores, angle } = sim;
  const points = [
    ...sim.entries,
    ...sim.lifts,
    ...sim.zips,
    ...sim.zips.map((z) => z.end),
    ...sim.pads.filter((p) => !spawns.includes(p) && !sim.outposts.includes(p)),
    ...sim.landings,
    ...sim.lowerCrates,
    ...sim.mines,
    ...sim.outerCaches,
    ...sim.outposts,
    ...sim.premium,
    ...sim.circuits,
    ...sim.outerDoors,
    sim.vault,
    ...spawns,
    ...caches,
    ...exits,
    ...stores,
    point(-54, -38, 4.5),
    point(-36, -30, 9),
    point(-16, -11, 4.5),
    point(17, -18, 4.5),
    point(-38, -39),
    point(31, -17),
  ];
  console.log('nodes', sim.navCount, 'solid', sim.solids.length);
  function test(first, to, dt = 1 / 60) {
    const p = { ...first };
    let steps = 0,
      stuck = 0,
      path = route(p, to),
      last = p.y,
      vy = 0;
    if (!path.length) return range(p, to) < 1 ? null : ['unreachable', first, to];
    while (range(p, to) > 0.73 && steps++ < 60 * 140) {
      if (steps % 43 === 0) path = route(p, to);
      const t = steer(p, to, path),
        a = angle(p, t);
      const x = p.x,
        z = p.z;
      move(p, Math.sin(a) * 4.62 * dt, -Math.cos(a) * 4.62 * dt);
      const y = floor(p.x, p.z, p.y);
      vy -= dt * 21;
      p.y += vy * dt;
      if (p.y <= y) {
        p.y = y;
        vy = 0;
      }
      if (!clear(p, 0.369)) return ['clip', first, to, p];
      stuck = Math.hypot(p.x - x, p.z - z) < 0.001 ? stuck + 1 : 0;
      if (stuck > 65) break;
      last = p.y;
    }
    return range(p, to) > 0.73 ? ['stuck', first, to, p, path.slice(0, 2)] : null;
  }
  const issues = [];
  for (const p of points) {
    if (!clear(p) || Math.abs(p.y - floor(p.x, p.z, p.y)) > 0.2) issues.push(['invalid', p]);
    const a = point(0, 0);
    for (const err of [test(a, p), test(p, a)]) if (err) issues.push(err);
  }
  for (const p of [
    ...sim.approach,
    ...sim.cross,
    ...sim.codes,
    sim.microphone,
    sim.tea,
    sim.rug,
    ...sim.checkpoint,
  ]) {
    if (!clear(p) || Math.abs(p.y - floor(p.x, p.z, p.y)) > 0.2) issues.push(['invalid dream anchor', p]);
    for (const err of [test(sim.start, p), test(p, sim.start)]) if (err) issues.push(err);
  }
  fs.writeFileSync('tmp/oshi/path-errors.json', JSON.stringify(issues, null, 2));
  console.log(issues.length, JSON.stringify(issues.slice(0, 4)));
  if (issues.length) process.exitCode = 1;
}
