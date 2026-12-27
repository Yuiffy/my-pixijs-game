// Run from the repository root. The first suite exercises TV gameplay at
// different frame rates, then inspects TV textures with the same renderer
// as the living room. --room builds a separate local fixture from the current sources.
//   node toy/oshi/screen49.cjs --video --room --menus --crowd
//   node toy/oshi/screen49.cjs --logic --room --team
// --logic skips the contact sheets. --menus and --video require ffmpeg for a
// silent generated test pattern, not any pre-existing file from the player.
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { buildSync } = require('../../tmp/oshi/node_modules/esbuild');
const sharp = require('../../tmp/oshi/node_modules/sharp');
const { chromium } = require('../../tmp/oshi/node_modules/playwright-core');
const { quiet, verify } = require('./verify.cjs');
const fixture = require('./fixture.cjs');

const out = 'tmp/oshi/screen49';
const roles = ['cookie', 'sui', 'shiori', 'nana'];

// Browser checks share a single scene. Each transition must finish before
// the next simulated key or navigation, including test-only screenshots.
const series = (items, op) => items.reduce((chain, item) => chain.then(() => op(item)), Promise.resolve());

async function logical() {
  const input = 'toy/oshi/screen-programs.ts';
  const file = path.resolve(out, 'logic.cjs');
  buildSync({ entryPoints: [input], platform: 'node', bundle: true, outfile: file });
  const { Screen, programs } = (await import(pathToFileURL(file).href)).default;
  const empty = new Set();
  assert.equal(programs.length, 10);
  const join = new Screen(() => {});
  join.tune(8);
  join.tick(12, empty, roles.slice(0, 2));
  const expected = join.console.boats.slice(0, 2).reduce((d, b) => d + b.distance / 2, 0);
  join.tick(0.01, empty, roles);
  for (const b of join.console.boats.slice(2)) {
    assert(Math.abs(b.distance - expected) < 3);
    assert(join.console.gates[b.gate].at < b.distance);
  }
  join.tick(0.01, empty, []);
  assert(join.console.auto(0));
  const host = roles.slice(0, 1);
  for (const ch of [4, 5, 6, 7, 8, 9]) {
    join.tune(ch);
    join.tick(4, empty, host, 0, true);
    assert(join.waiting && join.secondsLeft === 24 && !join.time);
    join.hit();
    join.tick(2, empty, host, 0, true);
    assert(!join.waiting && join.time > 0 && join.channel === ch);
    join.restart();
    join.tick(27.9, empty, host, 0, true);
    assert(join.waiting && !join.time);
    join.tick(0.11, empty, host, 0, true);
    assert(!join.waiting && join.time > 0);
    join.restart();
    join.tick(4, empty, host, 0, true);
    join.tick(0.1, empty, roles);
    assert(!join.waiting && join.time > 0);
    join.restart();
    join.tick(0.5, empty, roles.slice(1), 0, true);
    assert(!join.waiting && join.time > 0);
  }
  for (const hz of [24, 60, 144]) {
    let channel = 0;
    const tv = new Screen((value) => {
      channel = value;
    });
    tv.tune(programs.length);
    assert.equal(channel, 0);
    tv.hit();
    assert.equal(channel, 1);
    for (const [ch, cue] of [
      [4, 'laugh'],
      [5, 'cry'],
      [6, 'scare'],
      [7, 'kiss'],
    ]) {
      tv.tune(ch);
      const stamps = [];
      let last = '';
      for (let i = 0; i < tv.duration * hz; i++) {
        tv.tick(1 / hz, empty, roles);
        if (tv.event && tv.event !== last) stamps.push(tv.event);
        last = tv.event;
      }
      assert.deepEqual(stamps, [cue, cue]);
      tv.restart();
      tv.tick(1, empty, []);
      assert.equal(tv.time, 0);
    }
    for (const ch of [8, 9]) {
      for (const audience of [roles, roles.slice(0, 2), roles.slice(1), roles.slice(2)]) {
        tv.tune(ch);
        const game = tv.console;
        const dt = 1 / hz;
        const player = audience[0] === 'cookie';
        for (let n = 0; n < 3 * hz + 2; n++) tv.tick(dt, empty, audience);
        tv.hit();
        const keys = new Set(['ArrowLeft', 'KeyL', 'KeyI']);
        for (let n = 0; n < Math.floor(hz / 5); n++) tv.tick(dt, keys, audience);
        if (player) {
          assert(game.second);
          if (ch === 8) {
            assert(game.boats[0].x < 0 && game.boats[1].x > 0);
            assert(game.boats[0].boost > 1 && game.boats[1].boost > 1);
          } else {
            assert(game.puffs[0].x < 112 && game.puffs[1].x > 688);
            assert(game.puffs[0].y < 342 && game.puffs[1].y < 342);
          }
        } else assert(!game.second);
        for (let n = 0; n < 53 * hz && !game.over; n++) tv.tick(dt, empty, audience);
        assert(game.over && game.result);
        assert.notEqual(game.event, '');
        if (ch === 8) {
          assert(game.boats[0].distance > 6000);
          if (!player) assert(game.boats[0].finish);
        } else {
          assert(game.puffs.slice(0, audience.length).every((p) => p.y <= 391));
          assert(player || game.points > 15);
        }
        const { round } = game;
        if (player) tv.hit();
        else for (let n = 0; n < 5 * hz; n++) tv.tick(dt, empty, audience);
        assert.equal(game.over, false);
        assert.equal(game.round, round + 1);
      }
    }
    const clean = JSON.parse(JSON.stringify(tv));
    assert(!clean.video && clean.audience.length);
    console.log(`${hz} FPS: 8 movie cues, P1/P2 actions, 2–4 seats, solo AI and restarts OK`);
  }
}

async function controllers(page) {
  const tests = await page.evaluate(() => {
    const { tv } = window;
    const keys = new Set();
    const alone = ['cookie'];
    const simulated = [0, 1, 2, 3].map((index) => ({
      index,
      mapping: 'standard',
      connected: true,
      buttons: Array.from({ length: 16 }, (_, k) => ({ pressed: k === 0 })),
      axes: [index % 2 ? 1 : -1],
    }));
    let reads = 0;
    Object.defineProperty(navigator, 'getGamepads', {
      configurable: true,
      value: () => {
        reads++;
        return simulated;
      },
    });
    tv.tune(4);
    tv.tick(3, keys, alone);
    tv.tune(8);
    tv.tick(3, keys, ['sui', 'shiori']);
    tv.tick(0.2, keys, []);
    const absent = reads;
    tv.tick(0.18, keys, alone);
    const g = tv.console;
    const joined = g.count === 4 && !g.auto(3) && g.pads.ports.every((port, i) => i === port);
    const actions = g.boats.every((b, i) => Math.sign(b.x) === (i % 2 ? 1 : -1) && b.boost > 1);
    simulated[1].connected = false;
    tv.tick(0.01, keys, alone);
    const dropped = g.auto(1) && !g.auto(2);
    tv.tick(0.01, keys, []);
    const reset = g.pads.count === 0 && g.auto(0);
    simulated[1].connected = true;
    tv.tune(8);
    tv.tick(0.1, keys, alone, 0, true);
    const skip = !tv.waiting && g.pads.ports[1] === 1 && g.count === 4;
    simulated[1].connected = false;
    tv.tune(9);
    tv.tick(3.2, new Set(['ArrowLeft', 'KeyJ']), alone);
    const shared = g.pads.ports.join(',') === '-1,-1,0,2';
    tv.tune(8);
    Object.defineProperty(navigator, 'getGamepads', {
      configurable: true,
      value: () => {
        throw new DOMException('blocked', 'SecurityError');
      },
    });
    tv.tick(3.3, new Set(['ArrowRight']), alone);
    delete navigator.getGamepads;
    return { absent, joined, actions, dropped, reset, shared, skip, keyboard: g.boats[0].x > 0 };
  });
  assert.deepEqual(tests, {
    absent: 0,
    joined: true,
    actions: true,
    dropped: true,
    reset: true,
    shared: true,
    skip: true,
    keyboard: true,
  });
  console.log('Simulated standard controllers: 4 ports, mixed keyboard, reconnect, AI takeover, no permission OK');
}

function footage() {
  const pathName = path.resolve(out, 'silent-chart.mp4');
  execFileSync(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-f',
      'lavfi',
      '-i',
      'testsrc2=size=256x144:rate=12:duration=24',
      '-an',
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-preset',
      'ultrafast',
      '-crf',
      '26',
      '-y',
      pathName,
    ],
    { windowsHide: true },
  );
  return pathName;
}

async function video(page, ensure) {
  const pathName = footage();
  await page.setViewportSize({ width: 800, height: 450 });
  await page.evaluate(() => {
    document.body.style = 'margin:0';
    const picker = document.createElement('input');
    picker.type = 'file';
    picker.hidden = true;
    document.body.replaceChildren(window.sourceCanvas, picker);
  });
  await page.locator('input').setInputFiles(pathName);
  await page.evaluate(() => {
    window.tv.local(document.querySelector('input').files[0]);
    window.tv.tick(1 / 60, new Set(), ['cookie'], 0.24, true);
  });
  await page.waitForFunction(() => window.tv.video.readyState >= 2);
  const held = await page.evaluate(() => {
    const { tv, display } = window;
    tv.tick(1.25, new Set(), ['cookie'], 0.24, true);
    tv.keydown('Digit1');
    display.update(41, new Set());
    const waited = tv.waiting && tv.video.paused && !tv.time && !tv.moments.length;
    tv.hit();
    tv.tick(1 / 60, new Set(), ['cookie', 'sui'], 0.24, true);
    return waited && !tv.waiting;
  });
  assert(held);
  await page.waitForFunction(() => window.tv.video.readyState >= 2 && !window.tv.video.paused);
  const moments = await page.evaluate(() => {
    const { tv } = window;
    const frames = [];
    for (const key of ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit0', 'Numpad1']) {
      tv.keydown(key);
      tv.tick(1 / 60, new Set(), ['cookie', 'sui']);
      frames.push(tv.event);
    }
    return frames;
  });
  assert.deepEqual(moments, ['laugh', 'cry', 'scare', 'kiss', '', 'laugh']);
  const local = await page.evaluate(() => {
    const { tv, display } = window;
    const v = tv.video;
    tv.hit();
    tv.tick(1 / 30, new Set(['ArrowRight']), ['cookie'], 0.33);
    tv.tick(1 / 30, new Set(['ArrowRight']), ['cookie'], 0.33);
    display.update(713, new Set());
    return {
      has: tv.hasLocal,
      length: tv.duration,
      paused: v.paused,
      time: v.currentTime,
      volume: v.volume,
      json: window.render_game_to_text(),
    };
  });
  assert(local.has && local.paused && Math.abs(local.length - 24) < 0.1);
  assert(local.time >= 10 && local.time < 15 && Math.abs(local.volume - 0.33) < 0.01);
  assert(!/silent-chart|file:|blob:/.test(local.json));
  await page.waitForFunction(() => !window.tv.video.seeking && window.tv.video.readyState >= 2);
  await page.evaluate(() => window.display.update(714, new Set()));
  await ensure('local', 1);
  const check = await page.evaluate(() => {
    const { tv } = window;
    const v = tv.video;
    tv.tick(1 / 30, new Set(['ArrowLeft']), ['cookie']);
    const back = v.currentTime < 5;
    tv.hit();
    tv.tick(1 / 30, new Set(), ['cookie']);
    const live = !tv.pause;
    tv.tick(1 / 30, new Set(), ['sui']);
    const away = v.paused;
    tv.restart();
    tv.tick(1 / 30, new Set(), ['cookie']);
    const rewound = v.currentTime < 0.5;
    tv.tune(8);
    const swap = v.paused && tv.hasLocal;
    tv.clearFile();
    const clean = !tv.hasLocal && !v.getAttribute('src') && tv.moments.length === 0;
    tv.local(new File(['unreadable'], 'unknown.mp4', { type: 'video/mp4' }));
    tv.tick(1 / 30, new Set(), ['cookie']);
    return { back, live, away, rewound, swap, clean };
  });
  assert(Object.values(check).every(Boolean), JSON.stringify(check));
  await page.waitForFunction(() => !!window.tv.video.error);
  assert(
    await page.evaluate(() => {
      const failed = window.tv.hint().startsWith('无法播放');
      window.tv.clearFile();
      return failed && window.tv.channel === 0;
    }),
  );
  console.log('Offline local film: seek, pause, resume, rewind, leave, release, decode failure, JSON privacy OK');
}

async function boards() {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--disable-speech-api'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 675 } });
    await quiet(page);
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text().slice(0, 132));
    });
    const source = buildSync({
      stdin: {
        contents: `
        import { Screen } from './screen-programs';
        import { displaySurface, poster } from './loft-display';
        const tv = new Screen(()=>{});
        const hall = { tv, game: 'tv' };
        const display = displaySurface(true, hall);
        Object.assign(window, {tv,display,poster});
      `,
        resolveDir: path.resolve('toy/oshi'),
        loader: 'ts',
      },
      bundle: true,
      write: false,
      minify: true,
    });
    const files = ['boat.jpg', 'mall.jpg', 'dream.jpg', 'shops.jpg'];
    const local = Object.fromEntries(
      files.map((f) => [f, `data:image/jpeg;base64,${fs.readFileSync(`toy/oshi/stills/${f}`, 'base64')}`]),
    );
    await page.goto('about:blank');
    await page.context().setOffline(true);
    await page.evaluate((v) => {
      window.assets = v;
      document.body.style = 'background:#123; margin:0; display:grid; grid-template-columns:repeat(3,400px)';
    }, local);
    await page.addScriptTag({ content: source.outputFiles[0].text });
    await page.evaluate(async () => {
      const { tv, display } = window;
      const canvas = display.material.map.image;
      window.sourceCanvas = canvas;
      let master = 0;
      window.show = (ch, at) => {
        tv.tune(ch);
        tv.tick(at, new Set(), ['cookie', 'sui', 'shiori']);
        display.update(++master, new Set());
        const pic = document.createElement('canvas');
        pic.width = 400;
        pic.height = 225;
        pic.getContext('2d').drawImage(canvas, 0, 0, 400, 225);
        return pic;
      };
      window.covers = Array.from({ length: 10 }, (_, i) => window.poster(i));
      window.render_game_to_text = () => JSON.stringify({
          playback: tv,
          canvas: [canvas.width, canvas.height],
          sheet: Array.from(document.querySelectorAll('canvas')).length,
        });
    });
    await page.waitForFunction(
      () => window.covers.slice(0, 4).every((pic) => {
          const p = pic.getContext('2d').getImageData(160, 117, 1, 1).data;
          return p[0] !== 16 || p[1] !== 25;
        }),
      undefined,
      { polling: 50, timeout: 4800 },
    );
    const ensure = async (key, count = 9) => {
      const frame = await page.screenshot({ fullPage: true, path: `${out}/${key}.png` });
      const lines = await page.evaluate(() => JSON.parse(window.render_game_to_text()));
      const stats = await sharp(frame).stats();
      assert(stats.channels[0].stdev > 12 && stats.channels[1].mean > 12 && stats.channels[3]?.min !== 0);
      assert.deepEqual(lines.canvas, [800, 450]);
      assert.equal(lines.sheet, count);
      console.log(key, 'visual check', lines.playback.title, lines.playback.event, lines.sheet);
    };
    await series(
      [
        ...[0, 1, 2, 3].map(channel => [channel, [1.1, 5.44, 7.3, 8.9, 12.1, 14.26, 17.76, 20.47, 22.75]]),
        [4, [1.1, 3, 5.9, 6.63, 8.11, 9.9, 13.4, 16.87, 21.52]],
        [5, [0.5, 3.5, 7, 9.8, 14.24, 18.8, 20.38, 23.71, 28.21]],
        [6, [0.5, 3.4, 6.4, 7.7, 10.51, 16.5, 18.8, 21.8, 25.5]],
        [7, [0.5, 5.1, 8.25, 10.73, 13.92, 15.5, 19.68, 21.5, 25.5]],
      ],
      async ([i, times]) => {
        await page.evaluate(({ channel, at }) => document.body.replaceChildren(...at.map((t) => window.show(channel, t))), {
          channel: i,
          at: times,
        });
        await ensure(`film${i}`);
      },
    );
    await page.evaluate(() => {
      document.body.replaceChildren(...window.covers.slice(0, 8), window.show(0, 11.3));
    });
    await ensure('posters');
    await page.evaluate(() => {
      document.body.replaceChildren(
        ...window.covers.slice(8),
        window.show(8, 0.8),
        window.show(8, 7.8),
        window.show(8, 13.71),
        window.show(8, 42.9),
        window.show(9, 1.3),
        window.show(9, 11.25),
        window.show(9, 53),
      );
    });
    await ensure('games');
    await controllers(page);
    if (process.argv.includes('--video')) await video(page, ensure);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}

async function livingMenu({ page, step, snap, state }) {
  const replay = async () => (await state()).house.living.screen;
  const open = async () => {
    await page.keyboard.press('e');
    await page.waitForSelector('.livingMenu');
  };
  const close = async () => {
    await page.waitForSelector('.livingMenu', { state: 'hidden' });
    await step(147);
  };
  const tab = (i) => page.click(`[data-tvtab="${i}"]`);
  const choose = (i) => page.click(`[data-channel="${i}"]`);
  const launch = async () => {
    await page.click('[data-tvgo]');
    await close();
  };
  const movie = footage();
  const select = async (selector, files) => {
    const event = page.waitForEvent('filechooser', { timeout: 3000 });
    await page.click(selector);
    const picker = await event;
    assert(!picker.isMultiple());
    await picker.setFiles(files);
  };
  const before = await page.evaluate(() => performance.now());
  await open();
  const read = await page.evaluate((started) => {
    const first = performance.now() - started;
    const results = [];
    for (let i = 0; i < 5; i++) {
      const turn = [];
      for (const index of [1, 2, 3, 0]) {
        const tabControl = document.querySelector(`[data-tvtab="${index}"]`);
        const t = performance.now();
        tabControl.click();
        document.querySelector('.tvGrid').getBoundingClientRect();
        turn.push(+(performance.now() - t).toFixed(1));
      }
      results.push(turn);
    }
    return { first, results, guests: document.querySelectorAll('.tvRoster button').length };
  }, before);
  console.log(
    'Menu opening + Playwright latency (ms)',
    Math.round(read.first),
    read.guests,
    'guests, tab layout time (ms)',
    JSON.stringify(read.results),
  );
  const fit = async (label) => {
    const measurement = await page.evaluate(() => {
      const size = (sel) => document.querySelector(sel).getBoundingClientRect();
      const [dialog, footer, action, roster] = ['.livingMenu', '.livingMenu footer', '[data-tvgo]', '.tvRoster'].map(size);
      return {
        menu: [dialog.left, dialog.top, dialog.right, dialog.bottom].map(Math.round),
        nav:
          footer.bottom <= dialog.bottom + 1 &&
          footer.right <= dialog.right + 1 &&
          footer.left >= dialog.left - 1 &&
          action.bottom <= footer.bottom + 1,
        scroll: document.querySelector('.tvGrid').scrollHeight - Math.round(size('.tvGrid').height),
        roster: Math.round(roster.height),
      };
    });
    assert(measurement.nav, `${label} footer outside menu ${JSON.stringify(measurement)}`);
    console.log(label, JSON.stringify(measurement));
  };
  await tab(0);
  await choose(6);
  await fit('Movie');
  if (!process.argv.includes('--skip-menu-shots')) await snap('tv49-menu');
  if (process.argv.includes('--crowd')) {
    await series(
      [
        [900, 600],
        [680, 522],
      ],
      async ([width, height]) => {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(160);
        await step(62);
        await fit(`Movie ${width}`);
        await snap(`tv49-menu${width}`);
      },
    );
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.waitForTimeout(160);
    await step(62);
  }
  await page.keyboard.press('Escape');
  await close();
  assert.equal((await replay()).channel, 0);
  await open();
  await tab(1);
  await choose(2);
  await page.waitForTimeout(700);
  if (!process.argv.includes('--skip-menu-shots')) await snap('tv49-travel');
  await launch();
  assert.equal((await replay()).channel, 2);
  await open();
  await tab(2);
  await choose(9);
  await fit('Games');
  if (!process.argv.includes('--skip-menu-shots')) await snap('tv49-games');
  await launch();
  assert((await replay()).game);
  await open();
  await tab(3);
  await fit('File');
  await select('[data-tvgo]', []);
  assert(await page.locator('.livingMenu').isVisible());
  assert(!(await page.evaluate(() => window.homeView().games.tv.hasLocal)));
  await page.keyboard.press('e');
  await close();
  assert.equal((await replay()).channel, 9);
  await open();
  await tab(3);
  await select('[data-channel="10"]', movie);
  await close();
  const play = async () => {
    await page.waitForFunction(
      () => window.homeView().games.tv.video?.readyState >= 2 && !window.homeView().games.tv.video?.paused,
      undefined,
      { polling: 50, timeout: 4000 },
    );
    await step(137);
  };
  await play();
  assert.equal((await replay()).kind, 'local');
  await page.keyboard.press('Space');
  await page.keyboard.press('ArrowRight');
  await step(105);
  assert((await replay()).pause);
  assert((await replay()).time >= 10);
  await page.waitForFunction(() => window.homeView().games.tv.video.readyState >= 2, undefined, { polling: 50, timeout: 4000 });
  await step(144);
  await snap('tv49-local');
  await page.keyboard.press('Space');
  await step(143);
  await play();
  await page.keyboard.press('1');
  await step(500);
  assert.equal((await replay()).event, 'laugh');
  await open();
  assert(await page.evaluate(() => window.homeView().games.tv.video.paused));
  await select('[data-tvfile]', []);
  assert(await page.locator('.livingMenu').isVisible());
  assert(await page.evaluate(() => window.homeView().games.tv.hasLocal));
  assert(await page.locator('[data-tverase]').isVisible());
  await snap('tv49-files');
  await page.click('[data-tverase]');
  assert.equal(await page.evaluate(() => window.homeView().games.tv.moments.length), 0);
  await tab(0);
  await choose(7);
  await launch();
  assert.equal((await replay()).channel, 7);
  await open();
  await tab(3);
  await launch();
  await play();
  assert((await replay()).time >= 10);
  await open();
  await page.click('[data-tvreset]');
  await close();
  await play();
  assert((await replay()).time < 4);
  await open();
  await select('[data-tvfile]', movie);
  await close();
  await play();
  await open();
  await page.click('[data-tvclear]');
  assert(!(await page.evaluate(() => window.homeView().games.tv.hasLocal)));
  await snap('tv49-clean');
  await page.keyboard.press('Escape');
  await close();
  assert.equal((await replay()).channel, 0);
  console.log('Room menu: channels, game, local selection, cancel, clear, pause, resume, replace, reset OK');
}

async function sofaTeam({ page, step, state, snap }) {
  const sit = async () => (await state()).house.living;
  await page.keyboard.press('e');
  await page.waitForSelector('.livingMenu');
  await page.click('[data-tvtab="2"]');
  await page.click('[data-channel="8"]');
  await series(['sui', 'shiori', 'nana'], async (role) => {
    const item = page.locator(`.tvRoster [data-guest="${role}"]`);
    if ((await item.getAttribute('aria-pressed')) !== 'true') await item.click();
    assert.equal(await item.getAttribute('aria-pressed'), 'true', role);
  });
  await snap('tv49-invite');
  if (process.argv.includes('--video')) {
    const movie = footage();
    await page.click('[data-tvtab="3"]');
    const pending = page.waitForEvent('filechooser');
    await page.click('[data-channel="10"]');
    const picker = await pending;
    await picker.setFiles(movie);
    await step(977);
    const show = (await sit()).screen;
    assert(show.waiting && !show.time && show.kind === 'local');
    await page.waitForFunction(() => window.homeView().games.tv.video.readyState >= 2);
    await step(150);
    await snap('tv49-waitlocal');
    await page.keyboard.press('Space');
    await step(100);
    assert(!(await sit()).screen.waiting);
    await page.keyboard.press('e');
    await page.waitForSelector('.livingMenu');
    await page.click('[data-tvtab="2"]');
    await page.click('[data-channel="8"]');
  }
  await page.click('[data-tvgo]');
  await page.waitForSelector('.livingMenu', { state: 'hidden' });
  await step(1477);
  assert((await sit()).screen.waiting);
  await snap('tv49-wait');
  await page.keyboard.press('e');
  await page.waitForSelector('.livingMenu');
  await page.click('[data-tvtab="0"]');
  await page.click('[data-channel="4"]');
  await page.click('[data-tvgo]');
  await page.waitForSelector('.livingMenu', { state: 'hidden' });
  await step(2275);
  assert((await sit()).screen.waiting && (await sit()).screen.time === 0);
  await snap('tv49-waitfilm');
  await page.keyboard.press('Space');
  await step(100);
  assert(!(await sit()).screen.waiting && (await sit()).screen.channel === 4);
  await page.keyboard.press('e');
  await page.waitForSelector('.livingMenu');
  await page.click('[data-tvtab="2"]');
  await page.click('[data-channel="8"]');
  await page.click('[data-tvgo]');
  await page.waitForSelector('.livingMenu', { state: 'hidden' });
  await series(Array(27).fill(0), async () => {
    if ((await sit()).watching.length < 4) await step(1734);
  });
  await step(690);
  const match = await sit();
  console.log('Seated', JSON.stringify(match.watching.map((v) => [v.id, v.role, v.pad])), match.screen.time);
  assert.equal(match.watching.length, 4);
  assert(match.watching.every((v) => v.pad));
  assert(!match.screen.waiting && match.screen.time < 4);
  assert(match.screen.game);
  await page.keyboard.press('e');
  await page.waitForSelector('.livingMenu');
  await page.click('[data-tvreset]');
  await page.waitForSelector('.livingMenu', { state: 'hidden' });
  await step(5100);
  assert.equal((await sit()).screen.console.count, 4);
  await snap('tv49-fourscreen');
  await page.keyboard.press('c');
  await step(130);
  await snap('tv49-foursofa');
  const visible = () => page.evaluate(() => {
      const h = window.homeView();
      return [h.puppet, ...['sui', 'shiori', 'nana'].map((id) => h.staff.get(id).puppet)].map(
        (b) => b.root.children.find((node) => node.visible && node.name.startsWith('handpad'))?.name || null,
      );
    });
  assert.deepEqual(await visible(), ['cookie', 'sui', 'shiori', 'nana'].map(role => `handpad-${match.watching.findIndex(v => v.role === role)}`));
  await page.keyboard.press('e');
  await page.waitForSelector('.livingMenu');
  await page.click('[data-tvtab="0"]');
  await page.click('[data-channel="4"]');
  await page.click('[data-tvgo]');
  await page.waitForSelector('.livingMenu', { state: 'hidden' });
  await step(8120);
  const cue = await sit();
  assert.equal(cue.screen.event, 'laugh');
  assert(cue.watching.some((v) => v.level > 0.3));
  assert((await visible()).every((v) => !v));
  await snap('tv49-fourlaugh');
  console.log('Room: three invited, matching 4 controllers, four competitors, comedy, pads returned OK');
}

async function room() {
  process.env.FIXED = '49';
  fixture('screen49-home', 'window.homeView=()=>house;');
  await verify(
    async ({ page, step, state, snap }) => {
      const residents =
        process.argv.includes('--crowd') || process.argv.includes('--team')
          ? ['sui', 'shiori', 'nana', 'mofu', 'nagisa', 'mizuki', 'otter', 'rhea', 'xingsha', 'sui-cat', 'nailv', 'viridis']
          : [];
      await page.evaluate(
        (owned) => localStorage.setItem(
            'oshi.wuxing.1',
            JSON.stringify({
              room: 2,
              bank: 900,
              homeTech: { loft: 1, sofa: 1, tv: 1, pc: 1 },
              owned,
              loftVisited: true,
            }),
          ),
        residents,
      );
      await page.reload();
      await page.click('#base');
      await step(120);
      await page.waitForFunction(() => !JSON.parse(window.render_game_to_text()).loading);
      await step(350);
      await page.evaluate(() => {
        const h = window.homeView();
        const q = h.choices.find((spot) => spot.id === 'sofa1');
        Object.assign(h.player, { x: q.x, z: q.z, yaw: q.yaw });
        Object.assign(h.g, { yaw: q.yaw, pitch: 0.13 });
      });
      await step(130);
      await page.keyboard.press('t');
      await step(630);
      assert.equal((await state()).house.action, 'sofa1');
      if (process.argv.includes('--menus')) await livingMenu({ page, step, snap, state });
      if (process.argv.includes('--team')) {
        await sofaTeam({ page, step, state, snap });
        return;
      }
      const replay = async () => (await state()).house.recreation.tv;
      const tune = async (i, time = 0) => page.evaluate(
          ({ i: channel, time: at }) => {
            const { tv } = window.homeView().games;
            tv.tune(channel);
            tv.time = at;
          },
          { i, time },
        );
      const initial = (await replay()).channel;
      await page.keyboard.press('Space');
      await step(177);
      assert.equal((await replay()).channel, (initial + 1) % 8);
      await tune(7, 10.01);
      await step(1750);
      assert.equal((await replay()).event, 'kiss');
      await snap('tv49-film');
      await series([8, 9], async (i) => {
        await tune(i);
        await step(3290);
        await page.keyboard.down('ArrowLeft');
        await page.keyboard.down('l');
        await page.keyboard.press('i');
        await page.keyboard.press('Space');
        await step(188);
        await page.keyboard.up('ArrowLeft');
        await page.keyboard.up('l');
        const play = (await replay()).console;
        assert(play.second);
        if (i === 8) {
          assert(play.boats[0].x < 0 && play.boats[1].x > 0);
          assert(play.boats[0].boost && play.boats[1].boost);
        } else {
          assert(play.puffs[0].x < 112 && play.puffs[1].x > 688);
          assert(play.puffs[0].y < 369 && play.puffs[1].y < 369);
        }
        await snap(i === 8 ? 'tv49-race' : 'tv49-puffs');
      });
      await page.keyboard.press('f');
      await step(244);
      assert(await page.evaluate(() => !window.homeView().games.tv.audience.includes('cookie')));
      console.log('Room: seat, TV, channel, film cue, live P1/P2 game keys, leave OK');
    },
    'dev',
    1280,
    720,
  );
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  await logical();
  if (!process.argv.includes('--logic')) await boards();
  if (process.argv.includes('--room')) await room();
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
