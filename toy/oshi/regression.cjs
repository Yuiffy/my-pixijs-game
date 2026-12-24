// Run from the repository root. A single browser at a time keeps GPU measurements reproducible.
const fs = require('node:fs');
const { spawnSync } = require('node:child_process');
const dir = 'tmp/oshi/qa/';
fs.mkdirSync(dir, { recursive: true });
const tasks = [
  'sim',
  'arts',
  'stamps',
  'bikePhysics',
  'orders',
  'capture',
  'rewards',
  'waves 10',
  'archive',
  'crew',
  'reinforcements',
  'verify',
  'look',
  'camera',
  'camera-turn',
  'terrain',
  'crossfire',
  'duel',
  'extract',
  'shops',
  'quality',
  'fight',
  'boss',
  'pins',
  'atlas',
  'roam',
  'mall',
  'boat',
  'boat free',
  'supply',
  'roof-drop',
  'home',
  'support',
  'post',
  'decor',
  'dream',
  'dream trial',
  'keypad',
  'octave',
  'dream music',
  'tunnel',
  'tunnel drill',
  'lift',
  'hunt',
  'ride',
  'practice',
  'counter',
  'zip',
  'trail',
  'plant',
  'team',
  'home-tech',
  'residents',
  'life',
  'loft-tour',
  'resident-play',
  'resident-stations',
  'pair-photo',
  'wardrobe',
  'plunge',
  'pursuit',
  'strike-pose',
  'agent-pose',
  'plunge-visual',
  'itinerary',
  'tour',
  'perf',
];
if (process.argv.includes('--skill')) tasks.push('skill-test');
const file = process.argv.includes('--play') ? 'play' : 'dev';
const failed = [];
const started = Date.now();
const summary = dir + 'status.txt';
fs.writeFileSync(summary, file + '.html ' + new Date().toISOString() + '\n');
for (const t of tasks) {
  const ts = Date.now();
  const [name, ...options] = t.split(' ');
  const report = spawnSync(process.execPath, ['toy/oshi/' + name + '.cjs', ...options], {
    env: { ...process.env, OSHI_BUILD: file },
    encoding: 'utf8',
    timeout: ['resident-play','resident-stations','loft-tour','crew','wardrobe'].includes(name) ? 260000 : 125000,
    windowsHide: true,
  });
  const transcript = dir + t.replaceAll(' ', '-') + '.log';
  fs.writeFileSync(transcript, (report.stdout || '') + (report.stderr || '') + (report.error || ''));
  const result =
    (report.status === 0 ? 'PASS' : 'FAIL') + ' ' + t + ' ' + ((Date.now() - ts) / 1000).toFixed(1) + 's';
  fs.appendFileSync(summary, result + '\n');
  console.log(result);
  if (report.status !== 0) failed.push(t);
}
const result =
  tasks.length -
  failed.length +
  '/' +
  tasks.length +
  ' passed in ' +
  ((Date.now() - started) / 1000).toFixed(1) +
  's';
console.log(result, failed);
fs.appendFileSync(summary, result + '\n');
if (failed.length) process.exitCode = 1;
