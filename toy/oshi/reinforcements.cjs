// Run from the repository root. This exercises the actual combat and save code.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('../../tmp/oshi/node_modules/esbuild');
const dir = path.resolve('tmp/oshi/aid');
fs.mkdirSync(dir, { recursive: true });
const file = path.join(dir, 'tests.cjs');
esbuild.buildSync({
  stdin: {
    contents: [
      "export { Game, fresh } from './game';",
      "export { roster, names, actor } from './entity';",
      "export { visitors } from './crew';",
      "export { point, range, clear, visible } from './world';",
      "export { services, availableRole, supportTick } from './support';",
      "export { readSave } from './storage';",
    ].join('\n'),
    resolveDir: __dirname,
  },
  platform: 'node', bundle: true, format: 'cjs', outfile: file,
});
const {
  Game, fresh, point, range, clear, visible, roster, names, actor, visitors, services, availableRole, supportTick, readSave,
} = require(file);
assert.equal(visitors.length, 24);
assert.equal(roster.length, 31);
assert.deepEqual(Object.keys(services).sort(), [...roster].sort());
assert.equal(new Set(roster.map((id) => services[id].name)).size, roster.length);
assert.equal(availableRole(new Game({ ...fresh(), support: 'sui' })), null);

function setup(role, enemy = 'nana') {
  const g = new Game({ ...fresh(), support: role, owned: [role] });
  g.mode = 'raid';
  const p = actor('cookie', point(0, 23), 0);
  const b = actor(enemy, point(0, 21), 1);
  g.player = p;
  g.actors = [p, b];
  const extra = (r, x, z) => {
    const a = actor(r, point(x, z), g.actors.length);
    g.actors.push(a);
    return a;
  };
  const cast = () => g.key('KeyG');
  const advance = (seconds) => {
    for (let i = 0; i < Math.ceil(seconds * 60); i++) g.tick(1 / 60);
  };
  return { g, p, b, extra, cast, advance };
}
function unchanged(g, reason) {
  const before = JSON.stringify([g.help, g.events, g.intel, g.player, g.actors]);
  g.key('KeyG');
  assert.equal(JSON.stringify([g.help, g.events, g.intel, g.player, g.actors]), before, reason);
  assert(g.msg && g.msgLife > 0, reason);
}

for (const role of roster) {
  const first = new Game(fresh());
  first.start(40);
  first.captive = role;
  first.finish(true, '撤离');
  assert.equal(first.save.support, role);
  assert.equal(availableRole(first), role);
  assert.equal(first.save.arrivals[roster.indexOf(role)], 1);
  const loaded = new Game(readSave(JSON.parse(JSON.stringify(first.save))));
  assert.equal(availableRole(loaded), role);
  loaded.save.support = null;
  assert.equal(availableRole(loaded), role);
  const { g, p, b, cast } = setup(role);
  Object.assign(p, { hp: 50, stamina: 30, charge: 10, slow: 2 });
  g.save.projects = [5];
  const spec = services[role];
  assert(spec.line && spec.tip && spec.name && spec.cd >= 20 && spec.cd < 50);
  cast();
  assert.equal(g.help.cast, role);
  assert.equal(g.help.cool, spec.cd * 0.75);
  assert(g.intel.some((s) => s.text.includes(names[role]) && s.text.includes(spec.line)));
  assert(g.events.some((e) => e.text === spec.name));
  unchanged(g, role + ' ignored cooldown');
  g.mode = 'pause';
  const pause = JSON.stringify(g.help);
  g.tick(1);
  assert.equal(JSON.stringify(g.help), pause);
  g.mode = 'raid';
  supportTick(g, spec.cd);
  assert.equal(g.help.cool, 0);
  assert(!g.help.pulse);
  assert(b.hp >= 0 && p.hp <= p.max && p.stamina <= 100 && p.charge <= 100);
  if (!['otter', 'mizuki'].includes(role)) {
    const empty = setup(role).g;
    empty.actors.length = 1;
    unchanged(empty, role + ' spent on an empty street');
  }
  if (['otter', 'mizuki', 'nagisa', 'izayoi', 'mofu'].includes(role)) continue;
  const hidden = setup(role);
  Object.assign(hidden.p, point(-21, 0.41));
  Object.assign(hidden.b, point(-21, 3.5));
  hidden.g.yaw = Math.PI;
  assert(clear(hidden.p) && clear(hidden.b) && !visible(hidden.p, hidden.b));
  unchanged(hidden.g, role + ' crossed a wall');
  for (const invalid of [{ immune: 1 }, { act: 'out' }, { zipping: true }, { z: -36 }]) {
    const f = setup(role);
    Object.assign(f.b, invalid);
    unchanged(f.g, role + ' spent on an unavailable target ' + JSON.stringify(invalid));
  }
}
console.log('All 31 first recruits, saved selection, upgrade, cooldown and invalid targets passed');

{
  const { b, extra, cast } = setup('rhea');
  const chain = [b, ...[18, 14, 11, 8].map((z) => extra('nana', 0, z))];
  cast();
  assert.deepEqual(chain.map((a) => a.max - a.hp), [47, 40, 33, 26, 0]);
}
{
  const { g, p, cast } = setup('harei');
  Object.assign(p, { hp: 50, stamina: 12, slow: 3 });
  cast();
  assert.equal(p.hp, 76);
  assert.equal(p.slow, 0);
  supportTick(g, 4);
  assert.deepEqual([p.hp, p.stamina], [116, 60]);
}
{
  const { g, b, p, cast } = setup('sumi');
  cast();
  assert.equal(b.stun, 1.55);
  g.key('KeyE');
  assert.equal(p.act, 'riposte');
}
{
  const { b, p, cast } = setup('seki');
  b.z = 16;
  cast();
  assert(range(p, b) < 4 && range(p, b) > 2 && clear(b));
  const boss = setup('seki', 'imp');
  boss.b.z = 16;
  boss.cast();
  assert.equal(boss.b.z, 16);
  assert(boss.b.hp < boss.b.max);
}
{
  const { g, b, cast, extra } = setup('hazel');
  const low = extra('sui', 0, 17);
  low.hp = 36;
  cast();
  assert.equal(b.hp, b.max);
  assert.equal(low.act, 'down');
  assert.equal(low.downBy, g.player.id);
}
{
  const { b, extra, cast } = setup('manqu');
  const mob = extra('imp', 0, 19);
  cast();
  assert.equal(b.max - b.hp, 32);
  assert.equal(mob.act, 'out');
}
{
  const { p, b, cast } = setup('azi');
  p.charge = 21;
  cast();
  assert.equal(p.charge, 86);
  assert.equal(b.max - b.hp, 26);
}
{
  const { b, cast, advance } = setup('kloa');
  cast();
  assert.equal(b.max - b.hp, 38);
  advance(0.55);
  assert.equal(b.max - b.hp, 92);
  const lost = setup('kloa');
  lost.cast();
  lost.b.z = -34;
  lost.advance(0.6);
  assert.equal(lost.b.max - lost.b.hp, 38);
}
{
  const { b, extra, cast } = setup('viridis');
  const behind = extra('shiori', 0, 25);
  cast();
  assert.equal(b.slow, 4);
  assert.equal(behind.slow, 0);
  assert.equal(behind.hp, behind.max);
}
{
  const { b, extra, cast } = setup('xingsha');
  b.act = 'heavy';
  const down = extra('sui', 0, 20);
  Object.assign(down, { act: 'down', hp: 0, down: 8 });
  cast();
  assert.equal(b.act, 'hurt');
  assert.equal(b.cooldown, 2);
  assert.equal(down.down, 18);
  const alone = setup('xingsha');
  Object.assign(alone.b, { act: 'down', hp: 0, down: 24 });
  alone.cast();
  assert.equal(alone.b.down, 34);
  alone.g.key('KeyE');
  assert.equal(alone.g.captive, 'nana');
}
{
  const { b, cast, extra } = setup('chu2u');
  const group = [b, ...[19, 17, 15].map((z) => extra('nana', 0, z))];
  group[3].act = 'light';
  cast();
  assert.deepEqual(group.map((a) => a.max - a.hp), [34, 34, 0, 55]);
}
{
  const { p, b, cast, g } = setup('yua');
  Object.assign(p, { act: 'hurt', stun: 2, slow: 2, posture: 92 });
  cast();
  assert.deepEqual([p.act, p.stun, p.slow, p.posture], ['idle', 0, 0, 0]);
  g.hit(b, p, true);
  assert.equal(p.hp, p.max);
  assert.equal(b.max - b.hp, 48);
}
{
  const { b, cast, advance } = setup('mitsuri');
  cast();
  advance(1);
  assert.equal(b.max - b.hp, 66);
  assert(b.stun > 1);
}
{
  const { p, extra, cast } = setup('liko');
  p.hp = 50;
  for (const z of [20, 18, 16]) extra('nana', 0, z);
  cast();
  assert.equal(p.hp, 95);
}
{
  const { g, extra, cast } = setup('izayoi');
  const carrier = extra('mofu', 0, 18);
  carrier.cargo = 5;
  const down = extra('sui', 0, -32);
  Object.assign(down, { act: 'down', hp: 0, down: 10 });
  cast();
  assert.equal(g.help.track, down.id);
  down.z = -33;
  supportTick(g, 0.2);
  assert.equal(g.focus.z, -33);
  down.act = 'out';
  supportTick(g, 0.2);
  assert.equal(g.focus, null);
  supportTick(g, 30);
  cast();
  assert.equal(g.help.track, carrier.id);
}
{
  const { g, b, p, cast } = setup('sumire');
  cast();
  assert.equal(g.help.counter, 6);
  Object.assign(b, { immune: 0, target: 0, act: 'heavy', landed: false });
  supportTick(g, 1 / 60);
  assert.equal(g.help.counter, 0);
  assert.equal(b.stun, 1.55);
  assert(p.immune > 0);
}
{
  const { g, p, cast } = setup('joi');
  g.mob.index = 0;
  p.riding = true;
  g.mob.rides[0].power = 20;
  p.stamina = 0;
  cast();
  assert.equal(g.mob.rides[0].power, 65);
  assert.equal(p.stamina, 45);
  supportTick(g, 5);
  assert.equal(p.stamina, 95);
}
{
  const { b, p, cast, extra } = setup('nightin');
  const rich = extra('sui', 0, 17);
  rich.bag = 39;
  cast();
  assert.deepEqual([b.hp, rich.bag, p.bag, rich.slow], [b.max, 14, 25, 2]);
  const lethal = setup('nightin');
  Object.assign(lethal.b, { hp: 1, bag: 39 });
  lethal.cast();
  assert.deepEqual([lethal.b.bag, lethal.p.bag], [0, 59]);
}
for (const target of [-1, 0]) {
  const { g, b, cast, extra } = setup('michiya');
  const far = extra('nana', 0, 6);
  far.target = target;
  g.lock = far.id;
  cast();
  assert.equal(b.hp, b.max);
  assert.equal(far.max - far.hp, target === -1 ? 102 : 51);
}
{
  const { p, cast } = setup('nailv');
  Object.assign(p, { hp: 50, stamina: 20, charge: 20, slow: 3 });
  cast();
  assert.deepEqual([p.hp, p.stamina, p.charge, p.slow], [86, 64, 50, 0]);
}
console.log('24 unique abilities passed, including delayed hits, rescue, boss resistance and loot conservation');

// Optional full renderer pass: node toy/oshi/reinforcements.cjs --ui [--proof].
// Select every call through the workshop and use the same real boss approach.
async function ui() {
  const { pathToFileURL } = require('node:url');
  const { chromium } = require('../../tmp/oshi/node_modules/playwright-core');
  const sharp = require('../../tmp/oshi/node_modules/sharp');
  const { quiet } = require('./verify.cjs');
  const html = path.resolve('output/oshi', (process.env.OSHI_BUILD || 'dev') + '.html');
  assert(fs.existsSync(html), html);
  const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--disable-speech-api'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1050, height: 620 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 500));
    });
    await quiet(page);
    await page.addInitScript((owned) => {
      window.requestAnimationFrame = () => 0;
      localStorage.setItem('oshi.wuxing.1', JSON.stringify({ owned, room: 2, autoPack: false }));
      const click = (selector) => {
        const el = document.querySelector(selector);
        if (!el || el.disabled) throw new Error('Missing control ' + selector);
        el.scrollIntoView({ block: 'nearest' });
        el.click();
      };
      const key = (code, type) => {
        for (const event of type ? [type] : ['keydown', 'keyup']) {
          window.dispatchEvent(new KeyboardEvent(event, { code, cancelable: true }));
        }
      };
      window.approach = async (role) => {
        if (JSON.parse(window.render_game_to_text()).mode === 'raid') {
          key('Escape');
          click('#retire');
          click('#retire');
        }
        click('#base');
        await window.advanceTime(1);
        key('KeyB');
        click('[data-tab="3"]');
        click('[data-support="' + role + '"]');
        click('#title');
        click('#book');
        click('[data-walk="2"]');
        window.turnOshi(Math.round(-Math.PI / 0.0026));
        key('KeyW', 'keydown');
        key('ShiftLeft', 'keydown');
        await window.advanceTime(960);
        key('ShiftLeft', 'keyup');
        key('KeyW', 'keyup');
        const label = document.getElementById('backup').textContent;
        key('KeyG');
        await window.advanceTime(310);
        const state = JSON.parse(window.render_game_to_text());
        return { label, help: state.help, mode: state.mode, locked: state.locked, role: state.save.support, intel: state.intel };
      };
    }, roster);
    await page.goto(pathToFileURL(html).href);
    await page.waitForFunction(() => window.render_game_to_text && JSON.parse(window.render_game_to_text()).ready,
      null, { polling: 50 });
    for (const role of roster) {
      const s = await page.evaluate((r) => window.approach(r), role);
      assert.equal(s.mode, 'raid');
      assert(s.locked);
      assert.equal(s.role, role);
      assert(s.label.includes(names[role]) && s.label.includes(services[role].name), s.label);
      assert.equal(s.help.cast, role, role + ' not cast');
      assert(s.help.left > 1 && s.help.cool > 0);
      assert(s.intel.some((v) => v.text.includes(services[role].line)), role + ' radio line');
      assert.deepEqual(errors, []);
      if (process.argv.includes('--proof')) {
        const canvas = await page.locator('canvas').first().boundingBox();
        assert(canvas.width === 1050 && canvas.height === 620);
        assert.equal(await page.locator('#overlay').isVisible(), false);
        const png = await page.screenshot({ path: path.join(dir, role + '.png'), fullPage: true });
        const stats = await sharp(png).stats();
        assert(stats.channels[0].stdev > 5 && stats.channels[1].mean > 10);
      }
      console.log(role, s.label, s.help.cool);
    }
    assert.deepEqual(errors, []);
    console.log('All 31 workshop choices, HUD names, projections and battle calls passed');
  } finally {
    await browser.close();
  }
}
if (process.argv.includes('--ui')) ui().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
