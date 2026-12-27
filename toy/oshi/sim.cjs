const build = require('../../tmp/oshi/node_modules/esbuild');
const nodePath = require('node:path');
const fs = require('node:fs');

const file = nodePath.resolve('tmp/oshi/modules.cjs');
build.buildSync({
  stdin: {
    contents: [
      'home-tech',
      'provisions',
      'supper',
      'loft',
      'atlas',
      'garden-plan',
      'lianhua-plan',
      'night-plan',
      'tastings',
      'tactics',
      'concourse-plan',
      'roam',
      'tour',
      'achievements',
      'arrival',
      'game',
      'finds',
      'loadout',
      'crew',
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
      'fans',
      'voyage',
      'finale',
      'wildlife',
      'wild-stages',
      'patrol',
      'relief',
      'river-ground',
      'east-plan',
      'avenues',
      'north-plan',
      'outing',
      'stroll',
    ]
      .map((m) => `export * from './${m}'`)
      .concat("export { claim } from './courier';", "export { claim as claimMedal } from './achievements';")
      .join('\n'),
    resolveDir: nodePath.resolve('toy/oshi'),
  },
  bundle: true,
  platform: 'node',
  format: 'cjs',
  outfile: file,
});
const sim = require('../../tmp/oshi/modules.cjs');

module.exports = sim;
if (require.main === module) {
  const { route, clear, spawns, caches, exits, point, range, move, steer, floor, stores, angle } = sim;
  const points = [
    ...sim.sights,
    ...sim.highSites,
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
    ...sim.districtDoors,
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
  const test = (first, to, dt = 1 / 60) => {
    const p = { ...first };
    let steps = 0;
    let stuck = 0;
    let path = route(p, to);
    let vy = 0;
    if (!path.length) return range(p, to) < 1 ? null : ['unreachable', first, to];
    while (range(p, to) > 0.73 && steps++ < 60 * 140) {
      if (steps % 43 === 0) path = route(p, to);
      const t = steer(p, to, path);
      const a = angle(p, t);
      const { x, z } = p;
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
    }
    return range(p, to) > 0.73 ? ['stuck', first, to, p, path.slice(0, 2)] : null;
  };
  const issues = [];
  for (const q of sim.entries) {
    const [letter, street] = q.name.split(' · ');
    const title = sim.zone(q);
    const valid = street ? title.includes(street) && title.includes(`${letter}口`) : title === q.name;
    if (!valid) issues.push(['mislabeled entrance', q, title]);
  }
  for (const name of [
    '五星广场',
    '五星街',
    '金鱼巷',
    '公园路',
    '柳江大桥',
    '青云菜市',
    '新华书店',
    '客运码头',
    '骑楼里',
  ]) {
    const q = sim.sights.find((p) => p.name === name);
    if (!q || sim.zone(q) !== name) issues.push(['mislabeled landmark', name, q]);
  }
  for (const [x, z] of [
    [43, -68],
    [45, -39],
    [35, -87],
    [35, -101],
    [4, -108],
    [70, -111],
  ]) {
    if (sim.zone(point(x, z)) === '金鱼巷') issues.push(['wrong street', x, z]);
  }
  for (const p of points) {
    if (!clear(p) || Math.abs(p.y - floor(p.x, p.z, p.y)) > 0.2) issues.push(['invalid', p]);
    const a = point(0, 6);
    for (const err of [test(a, p), test(p, a)]) if (err) issues.push(err);
  }
  for (const p of [...sim.approach, ...sim.cross, ...sim.codes, sim.microphone, sim.tea, sim.rug, ...sim.checkpoint]) {
    if (!clear(p) || Math.abs(p.y - floor(p.x, p.z, p.y)) > 0.2) issues.push(['invalid dream anchor', p]);
    for (const err of [test(sim.start, p), test(p, sim.start)]) if (err) issues.push(err);
  }
  fs.writeFileSync('tmp/oshi/path-errors.json', JSON.stringify(issues, null, 2));
  console.log(issues.length, JSON.stringify(issues.slice(0, 4)));
  if (issues.length) process.exitCode = 1;
}
