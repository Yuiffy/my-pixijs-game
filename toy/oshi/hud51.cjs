// Probe DOM work, not the GPU frame rate. These updates use the real street
// HUD on a frozen simulation. No extra render per tick, real save or audio.
process.env.FIXED = '6';
require('./fixture.cjs')('hud51', 'Object.assign(window.stage, { hudUpdate, tactical });');
const { verify } = require('./verify.cjs');

const before = process.argv.includes('--before');
verify(async ({ page, state, step, assert }) => {
  await page.click('#launch');
  await step(140);
  const initial = await state();
  assert.equal(initial.mode, 'raid');
  const trial = await page.evaluate(() => {
    const { hudUpdate, g, tactical } = window.stage;
    const hud = document.getElementById('hud');
    const p = g.player;
    const get = (id) => document.getElementById(id);
    const count = (n, moving) => {
      const tally = {};
      let nodes = 0;
      const obs = new MutationObserver(() => {});
      obs.observe(hud, { subtree: true, childList: true, attributes: true, characterData: true });
      const start = performance.now();
      for (let i = 0; i < n; i++) {
        g.time += 1 / 60;
        if (moving) {
          g.yaw += 0.02;
          p.z += 0.01;
        }
        hudUpdate();
      }
      const cpu = performance.now() - start;
      for (const row of obs.takeRecords()) {
        const name = row.target.id || row.target.parentElement?.id || row.target.tagName;
        tally[name] = (tally[name] || 0) + 1;
        nodes += row.addedNodes.length;
      }
      obs.disconnect();
      return { n, nodes, total: Object.values(tally).reduce((a, b) => a + b, 0), tally, ms: +cpu.toFixed(1) };
    };
    const probe = (door) => {
      if (door) Object.assign(p, door);
      hudUpdate();
      const idle = count(120, false);
      const walk = count(120, true);
      const radar = get('dynamic');
      return { idle, walk, elements: radar.querySelectorAll('*').length, ink: radar.innerHTML.length, location: get('area').textContent };
    };
    const start = probe();
    const quay = probe(g.doors.find((d) => d.name === '桥下步道'));
    const exit = probe(g.doors[0]);
    p.hp = 56;
    p.stamina = 31.25;
    p.bag = 192;
    g.say('晚风', 3);
    g.scan = g.time + 8;
    g.actors = [p];
    hudUpdate();
    const values = {
      hp: get('vital').textContent,
      health: parseFloat(get('health').firstElementChild.style.width),
      stamina: parseFloat(get('energy').firstElementChild.style.width),
      mission: get('mission').textContent,
      center: get('center').textContent,
      exit: g.doors[0].name,
      notice: get('notice').textContent,
      prompt: get('prompt').textContent,
      visible: !get('prompt').hidden,
    };
    g.key('KeyE');
    g.extract = 2.82;
    hudUpdate();
    const during = get('center').textContent;
    const progress = get('prompt').querySelector('[data-hold]')?.dataset.hold;
    g.extractAt = -1;
    g.focus = null;
    p.x += 6;
    g.time += 0.2;
    hudUpdate();
    const after = { hint: tactical.exitHint, text: get('center').textContent, prompt: get('prompt').textContent };
    return { start, quay, exit, values, during, progress, after };
  });
  console.log(JSON.stringify(trial));
  for (const zone of [trial.start, trial.quay, trial.exit]) {
    assert(zone.elements > 0 && zone.location);
    if (!before) {
      assert(zone.idle.total <= 6, JSON.stringify(zone));
      assert(zone.walk.total <= 52, JSON.stringify(zone));
    }
  }
  const { values } = trial;
  assert.match(values.hp, /56 \/ 145/);
  assert(Math.abs(values.health - (56 * 100) / 145) < 0.01);
  assert.equal(values.stamina, 31.25);
  assert.match(values.mission, /192 矿石.*侦察 8s/);
  assert(values.center.includes(values.exit));
  assert.equal(values.notice, '晚风');
  assert(values.visible && values.prompt.includes('呼叫撤离'));
  assert.match(trial.during, /撤离中/);
  assert.equal(trial.progress, '53');
  assert.equal(trial.after.hint, trial.after.text);
  assert(!trial.after.prompt.includes('守住撤离点'));
  console.log('Street, quay, extraction, HP, stamina, scan, prompt, interruption and compass OK');
}, 'dev', 880, 500);
