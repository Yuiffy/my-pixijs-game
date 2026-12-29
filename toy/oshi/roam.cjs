const sequential = require('./serial.cjs');

process.env.FIXED = '36';
const { verify } = require('./verify.cjs');
const {
  Game,
  fresh,
  sights,
  roam,
  clear,
  floor,
  zips,
  point,
  beginStroll,
  advanceStroll,
  walks,
  angle,
  steer,
  route,
  zone,
} = require('./sim.cjs');
const check = require('node:assert/strict');

const save = { ...fresh(), autoPack: true, kits: 3, blades: 4, scans: 5 };
const original = JSON.stringify(save);
let commits = 0;
const g = new Game(save, () => commits++);
for (let i = 0; i < sights.length; i++) {
  roam(g, i);
  check.equal(g.raidName, sights[i].name);
  const p = g.player;
  check(clear(p) && Math.abs(p.y - floor(p.x, p.z, p.y)) < 0.01, g.raidName);
  check.equal(g.actors.length, 1);
  check.equal(g.doors.length, 0);
  g.time = 720;
  for (const k of ['KeyG', 'KeyE', 'KeyX', 'KeyC', 'KeyQ', 'KeyR']) g.key(k);
  for (let j = 0; j < 600; j++) g.tick(1 / 60);
  check.equal(g.mode, 'raid');
}
for (const [i, walk] of walks.entries()) for (const fps of [30, 60, 144]) {
    roam(g);
    beginStroll(g, i);
    const p = g.player;
    g.keys.add('KeyW');
    g.keys.add('ShiftLeft');
    let path;
    let goal = null;
    let stops = 0;
    for (let j = 0; j < 210 * fps && g.stroll; j++) {
      if (goal !== g.focus || j % Math.round(0.25 * fps) === 0) path = route(p, g.focus);
      if (goal !== g.focus) {
        goal = g.focus;
        stops++;
      }
      g.yaw = angle(p, steer(p, g.focus, path));
      g.tick(1 / fps);
      advanceStroll(g);
    }
    check.equal(g.stroll, null, walk.name);
    check.equal(stops, walk.stops.length);
    check.equal(
      zone(p),
      [
        '金鱼巷',
        '曙光中路 · D口',
        '柳州博物馆',
        '滨江东路 · 亲水步道',
        '客运码头',
        '解放南路北口',
        '龙城地下街 · 东区',
        '柳侯祠',
        '曙光西路',
        '联华印刷厂旧址 · 二楼',
        '柳江水上喷泉',
        '百货天台',
        '客运码头',
      ][i],
    );
    if (walk.name === '迎船') {
      check(g.previewArrival !== null && g.previewArrival > g.time);
      check(!g.boat.called && !g.boat.ticket && !g.boat.boarding);
      g.key('KeyE');
      check(!g.deckVisit, 'boarding before the gangway came down');
      for (let j = 0; j < fps * 20; j++) {
        g.keys.clear();
        g.tick(1 / fps);
      }
      check(g.time > g.previewArrival);
      check.equal(g.prompt(), '登船夜游');
      const origin = [p.x, p.y, p.z, g.yaw, g.pitch];
      for (const duration of [13, 49]) {
        g.key('KeyE');
        check.equal(g.prompt(), '回到码头');
        g.keys.add('KeyW');
        g.key('Jump');
        g.key('KeyH');
        g.yaw += 2.23;
        g.pitch = -0.3;
        for (let j = 0; j < fps * duration; j++) g.tick(1 / fps);
        check(!p.jumping && !p.riding && !p.zipping);
        check(!g.boat.called && !g.boat.ticket && !g.boat.boarding);
        g.keys.clear();
        g.key('KeyE');
        check.deepEqual(origin, [p.x, p.y, p.z, g.yaw, g.pitch]);
        check.equal(g.prompt(), '登船夜游');
      }
      check.equal(g.mode, 'raid');
      check.equal(g.actors.length, 1);
    }
    check.equal(p.y, [3, 4, 6, 10, 12].includes(i) ? -6 : i === 9 ? 4.5 : i === 11 ? 9 : 0);
  }
roam(g);
Object.assign(g.player, point(zips[0].x, zips[0].z, zips[0].y));
beginStroll(g, 1);
const first = g.focus;
g.key('KeyH');
check(g.player.zipping);
check.equal(g.focus, first);
for (let i = 0; i < 330; i++) g.tick(1 / 60);
check(!g.player.zipping);
const ride = g.mob.rides[0];
Object.assign(g.player, point(ride.x, ride.z, ride.y));
g.key('KeyH');
check(g.player.riding);
g.keys.add('KeyW');
for (let i = 0; i < 100; i++) g.tick(1 / 60);
check.equal(commits, 0);
check.equal(JSON.stringify(save), original);
console.log('Walks, loadout, bike and zipline leave player progress intact');
if (!process.argv.includes('sim')) verify(
    async ({ page, state, step, snap, assert }) => {
      const before = await page.evaluate(() => JSON.stringify(localStorage));
      await page.click('#roam');
      await step(260);
      assert((await state()).roaming);
      const press = (k) => page.keyboard.press(k);
      await snap('explore');
      await sequential(sights, async (sight, i) => {
        await press('m');
        if (!i) {
          assert.equal(await page.locator('.pins .near').count(), 0);
          await snap('exploreMap');
        }
        const hop = page.locator(`[data-hop="${i}"]`);
        await hop.click();
        await step(250);
        const s = await state();
        assert(s.roaming && s.mode === 'raid' && s.locked);
        const view = new Game(fresh());
        roam(view, i);
        assert(Math.hypot(s.player.x - view.player.x, s.player.z - view.player.z) < 0.1, sight.name);
        await press('p');
        assert(!(await page.locator('#hud').isVisible()));
        await snap(`wander${i}`);
        await press('p');
      });
      await sequential(
        [
          [0, '五星广场'],
          [1, '新华书店'],
        ],
        async ([line, place]) => {
          await press('m');
          await page.click(`[data-stroll="${line}"]`);
          await step(200);
          assert.equal((await state()).focus.name, place);
          await press('m');
          assert.equal(await page.locator('.strolls .selected').count(), 1);
          await snap(`stroll${line}`);
          await page.click('[data-pin="-1"]');
          await press('m');
          await step(200);
          assert(!(await state()).focus);
        },
      );
      await press('m');
      await page.click('[data-stroll="0"]');
      await step(150);
      await press('n');
      await step(200);
      assert(!(await state()).focus);
      await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide')));
      assert.equal(await page.evaluate(() => JSON.stringify(localStorage)), before);
      await press('Escape');
      await page.click('#endRoam');
      assert.equal((await state()).mode, 'title');
      await page.click('#launch');
      await step(500);
      const s = await state();
      assert(!s.roaming && s.mode === 'raid');
      await snap('afterExplore');
    },
    'dev',
    1366,
    768,
  );
