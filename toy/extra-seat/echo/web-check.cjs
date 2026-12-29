// Quiet, disposable HTTP smoke checks for the actual exported game.
// ECHO_FILE must point at the WEB play.html, not the portable copy.
const fs = require("node:fs");
const assert = require("node:assert/strict");
const { silentBrowser, serial } = require("./browser-check.cjs");
const { serveEcho } = require("./web-fixture.cjs");
const { instrument, watchUploads } = require("./media-probe.cjs");
const { banks } = require("./bytes-check.cjs");
const checkCatalog = require("./catalog-check.cjs");
const { setup, verifyDisplay } = require("./display-check.cjs");
const { checkTrain, checkSide } = require("./views-check.cjs");

const html = fs.readFileSync(process.env.ECHO_FILE, "utf8");
const media = banks(html);
const route = key => media.speech[key][0].slice(2);
const game = html.match(/id="echo-code" href="([^"]+)"/)[1].slice(2);
const css = html.match(/id="echo-skin" href="([^"]+)"/)[1].slice(2);
const summary = requests => ({
  files: requests.length,
  original: requests.reduce((sum, item) => sum + item.raw, 0),
  transferred: requests.reduce((sum, item) => sum + item.bytes, 0),
});
const audio = new Set([...Object.values(media.speech), ...Object.values(media.score)].map(([src]) => src.slice(2)));
const endpoint = item => audio.has(item.name);

async function check(browser, server, name) {
  const { url, requests, faults } = server;
  faults.clear();
  requests.length = 0;
  const context = await browser.newContext({ viewport: { width: 720, height: 405 } });
  const page = await context.newPage();
  const exceptions = [];
  const failures = [];
  const first = name === "live";
  const initial = name === "resume";
  const damaged = name === "damage";
  const lost = name === "bad" || damaged;
  const muted = name === "mute";
  const idle = name === "idle" || name === "fine";
  const surface = name === "surface";
  const corrupt = name === "badprint";
  const lab = name === "lab" || corrupt;
  const jump = name === "jump";
  const windowScene = name === "window";
  const sideStory = name === "ice" || name === "portrait";
  const display = ["blocked", "noDisplay", "readonly", "recover", "mirror"].includes(name);
  const tile = media.scans["concrete_floor_02_diff_1k.jpg"][0].slice(2);
  const family = /id="wedding"[^>]*data-photo="\.\/([^"]+)"/.exec(html)[1];
  const station = /id="shoe"[^>]*data-photo="\.\/([^"]+)"/.exec(html)[1];
  const preview = html.includes('data-preview="rain"');
  const poll = condition => page.waitForFunction(condition, undefined, { polling: 60, timeout: 65000 });
  const start = async id => page.evaluate(key => document.getElementById(key).click(), id);
  const step = async ms => page.evaluate(t => window.advanceTime(t), ms);
  const state = async () => page.evaluate(() => window.snapshot());
  page.on("pageerror", e => {
    exceptions.push(String(e));
    console.error(e);
  });
  page.on("response", response => {
    if (!response.ok()) failures.push(response.url());
  });
  await page.addInitScript(instrument, { freeze: !first });
  if (display) await page.addInitScript(setup, { name, preview });
  if (idle) await page.addInitScript(fine => {
    localStorage.setItem("echo.lens", fine ? "fine" : "balanced");
  }, name === "fine");
  const mornings = {
    buy: [0],
    renew: [1],
    trainHome: [2],
    yrDadGuest: [1, { actions: ["guest"], delivered: 2 }],
    understand: [2, { actions: ["table", "call"], delivered: 3 }],
  };
  const morning = mornings[name];
  const platform = ["yourSide", "gateBoundary", "gateReply", "signalTwo", "ourPicture"].includes(name);
  if (platform) {
    await page.addInitScript(({ trial, cue }) => {
      const slot = trial ? "chopsticks.echo.saturday" : "chopsticks.echo.reunion";
      const inside = cue !== "yourSide";
      localStorage.setItem(slot, JSON.stringify({
        stage: inside ? 3 : 2,
        time: 218,
        lost: 0,
        items: [],
        dream: {
          chapter: "city",
          met: true,
          umbrella: true,
          round: 2,
          toasts: [],
          messages: ["one", "two", "three"],
          meetings: ["proof", "offered", "returned"],
          nextGreeting: cue === "ourPicture" ? null : cue === "gateReply" ? "myReply" : "seeYou",
        },
        walk: {
          seen: true,
          photo: false,
          supper: false,
          misses: 0,
          atGate: inside,
          invited: false,
          signal: cue === "signalTwo",
          reply: cue === "signalTwo" ? cue : undefined,
        },
      }));
    }, { trial: preview, cue: name });
    faults.set(route(name), { delay: 1220 });
  }
  if (morning) {
    await page.addInitScript(({ trial, data: [address, history] }) => {
      const slot = trial ? "chopsticks.echo.saturday" : "chopsticks.echo.reunion";
      localStorage.setItem(slot, JSON.stringify({
        stage: 7,
        lost: 0,
        time: 450,
        items: [],
        dream: { chapter: "city", met: true, round: 2, toasts: [], messages: ["one", "two", "three"] },
        years: { address, past: ["sat", "sat", "sat"], morning: history },
      }));
    }, { trial: preview, data: morning });
    faults.set(route(name), { delay: 1200 });
  }
  if (surface) {
    await page.addInitScript(watchUploads);
    faults.set(tile, { status: 503 });
  }
  if (lab) {
    await page.addInitScript(
      ({ trial, broken }) => {
        localStorage.setItem(
          trial ? "chopsticks.echo.saturday" : "chopsticks.echo.reunion",
          JSON.stringify({
            stage: 6,
            lost: 0,
            time: 395,
            items: [],
            homecoming: { past: ["spoke", "sat"] },
            dream: { chapter: "city", met: true, round: 2, toasts: [], messages: ["one", "two", "three"] },
            walk: {
              seen: true,
              supper: true,
              photo: broken,
              misses: 0,
              print: broken ? "data:image/jpeg;base64,/9j/dGVzdA==" : undefined,
            },
            lab: { sheet: "bath", passes: 4, edge: -1 },
          }),
        );
      },
      { trial: preview, broken: corrupt },
    );
    faults.set(family, { status: 503 });
    if (corrupt) faults.set(station, { delay: 12500 });
    else faults.set(media.scans["studio-river.webp"].slice(2), { status: 503 });
  }
  if (windowScene) {
    await page.addInitScript(watchUploads);
    await page.addInitScript(trial => {
      const slot = trial ? "chopsticks.echo.saturday" : "chopsticks.echo.reunion";
      localStorage.setItem(slot, JSON.stringify({
        stage: 4,
        lost: 1,
        time: 221,
        items: [],
        dream: { chapter: "city", met: true, round: 2, toasts: [], messages: ["one", "two", "three"] },
        years: { address: 1, past: ["sat"], train: [] },
      }));
    }, preview);
  }
  if (jump || name === "catalog" || sideStory) {
    await page.addInitScript(trial => {
      const slot = trial ? "chopsticks.echo.saturday" : "chopsticks.echo.reunion";
      localStorage.setItem(`${slot}.river`, "1");
      localStorage.setItem("chopsticks.echo.lin.photo", "open");
    }, preview);
  }
  if (initial) {
    await page.addInitScript(trial => {
      localStorage.setItem(
        trial ? "chopsticks.echo.saturday" : "chopsticks.echo.reunion",
        JSON.stringify({
          stage: 0,
          lost: 0,
          time: 42,
          items: [],
          dream: {
            chapter: "date",
            round: 0,
            retry: 0,
            toasts: [],
            messages: ["home", "one"],
            meetings: ["proof", null, null],
            farewell: "benchDone",
          },
        }),
      );
    }, preview);
    faults.set(route("benchDone"), { delay: 840 });
  }
  if (muted) faults.set(route("landlord"), { delay: 1700 });
  if (lost) {
    faults.set(route("landlord"), damaged ? { zeros: true } : { short: true });
    // A CPU-only shader compile can outlast the entire retry window.
    // Keep the network clock inside it until we explicitly test recovery.
    await page.addInitScript(() => {
      const clock = performance.now.bind(performance);
      window.testDelay = 0;
      performance.now = () => clock() / 100 + window.testDelay;
    });
  }
  const empty = name === "empty" || name === "bare";
  const file = name === "css" || name === "bare" ? css : game;
  const retryEntry = empty || name === "retry" || name === "css";
  if (retryEntry) faults.set(file, empty ? { empty: true } : { status: 503 });
  await page.goto(url, { waitUntil: "domcontentloaded" });
  if (retryEntry) {
    await page.waitForLoadState("load");
    await page.locator("#echo-retry").waitFor({ timeout: 6000 });
    const issue = await page.evaluate(() => ({
      again: document.querySelector("#echo-retry")?.textContent,
      style: !!document.getElementById("echo-skin")?.sheet,
      app: !!window.render_game_to_text,
    }));
    assert(issue.again?.includes("载入失败"), JSON.stringify({ issue, failures, name }));
    // The old URL stays broken on reload as it can on a caching CDN.
    await page.evaluate(() => document.querySelector("#echo-retry").click());
    await page.waitForURL(u => u.searchParams.has("_retry"), { waitUntil: "domcontentloaded", timeout: 9000 });
  }
  if (retryEntry) {
    await page.waitForFunction(() => !!window.render_game_to_text || !!document.querySelector("#echo-retry"), undefined, { polling: 100, timeout: 12000 });
    assert(await page.evaluate(() => !!window.render_game_to_text), JSON.stringify({ name, requests }));
  } else await poll(() => !!window.render_game_to_text);
  await page.waitForLoadState("load");
  if (first) console.log(
      "cold title",
      summary(requests),
      requests.map(f => f.name),
    );
  assert(!requests.some(endpoint), "Title should not fetch voices or tracks");
  assert.equal((await state()).quality, null);
  if (muted) await page
      .locator("#overlay nav button")
      .filter({ hasText: /^静音$/ })
      .evaluate(button => button.click());
  if (retryEntry) {
    assert.equal(failures.length === 0, empty);
    assert(failures.every(failure => failure.endsWith(file)));
    assert(requests.some(f => f.name === file && f.retry));
  } else if (display) {
    await verifyDisplay({
      name,
      page,
      start,
      state,
      step,
      poll,
      silent: () => !requests.some(endpoint),
    });
    assert.deepEqual(failures, []);
  } else if (sideStory) {
    await checkSide({ name, page, server, media, state, start, poll, step });
    assert.deepEqual(failures, []);
  } else if (windowScene) {
    await checkTrain({ page, server, media, state, start, poll, step });
  } else if (name === "catalog") {
    await checkCatalog({ page, server, media, start, state, poll });
  } else {
    if (jump) {
      await start("chapter-btn");
      await page
        .locator("#chapters button")
        .nth(2)
        .evaluate(el => el.click());
      await start("chapter-go");
    } else await start(initial || morning || platform || lab ? "load" : "start-btn");
    if (first) {
      await poll(() => window.snapshot().ready && window.snapshot().time > 0.15);
      await poll(() => window.snapshot().mix?.pending === 0 && window.events.some(e => e.loop));
      await poll(() => window.tiles.closed === 9);
      assert.equal(requests.filter(r => r.name === tile).length, 1);
      console.log("first room", summary(requests), (await state()).mix);
      assert(requests.some(e => e.name === route("landlord")));
      assert(!requests.some(e => e.name === family || e.name === station));
      assert(!requests.some(e => e.name === route("yrDad02") || e.name === route("gateReply")));
      assert.equal((await state()).mix.failures, 0);
    } else if (surface) {
      const missing = page.waitForResponse(r => r.url().endsWith(tile) && r.status() === 503);
      await step(0);
      await poll(() => !window.snapshot().warmingVoice);
      await step(510);
      await missing;
      const attempts = () => requests.filter(req => req.name === tile).map(req => req.status);
      assert((await state()).ready);
      assert.deepEqual(attempts(), [503]);
      const low = await page.evaluate(() => window.uploads);
      console.log("first texture uploads", low);
      faults.clear();
      await page.keyboard.press("Escape");
      assert.equal((await state()).mode, "pause");
      const good = page.waitForResponse(r => r.url().endsWith(tile) && r.ok());
      await start("resume");
      await good;
      await step(245);
      await poll(() => window.tiles.closed === 9);
      assert.deepEqual(await page.evaluate(() => window.tiles), { open: 9, closed: 9 });
      assert.deepEqual(attempts(), [503, 200]);
      await step(60);
      const high = await page.evaluate(() => window.uploads);
      console.log("recovered textures", high);
      assert.deepEqual(high.overflows, []);
      assert(high.full > low.full && low.small > 0);
      assert((await state()).ready);
      assert.equal(failures.length, 1);
    } else if (lab) {
      await step(0);
      await poll(() => !window.snapshot().warmingVoice);
      await step(100);
      await page.keyboard.down("w");
      await step(898);
      await page.keyboard.up("w");
      const tray = (await state()).lab;
      assert(tray && tray.visiblePrint && tray.near === "tray", JSON.stringify(tray));
      assert.equal(tray.paper, corrupt ? "own" : "river");
      await page.keyboard.press("e");
      await step(1030);
      const developed = (await state()).lab;
      assert(developed.canLift && developed.visiblePrint);
      await page.keyboard.press("e");
      await step(635);
      assert.equal((await state()).lab.sheet, "held");
      assert(failures.some(f => f.endsWith(family)));
      if (corrupt) assert(!requests.some(req => req.name === station));
      console.log("fallback print lifted", developed.paper, failures.length);
    } else if (jump) {
      await step(0);
      await poll(() => !window.snapshot().warmingVoice);
      await step(480);
      await page.keyboard.press("Escape");
      assert.equal((await state()).mode, "pause");
      assert(!requests.some(r => r.name === route("wholeYear")));
      faults.set(route("wholeYear"), { delay: 1220 });
      await start("chapter-btn");
      await page
        .locator("#chapters button")
        .nth(1)
        .evaluate(el => el.click());
      await start("chapter-go");
      assert((await state()).warmingVoice);
      await step(0);
      await poll(() => !window.snapshot().warmingVoice);
      await step(288);
      await step(47);
      await step(34);
      const voices = (await page.evaluate(() => window.events)).filter(f => !f.loop);
      console.log("chapter first line", voices, (await state()).story.phrase);
      assert(voices.some(e => e.length === media.speech.wholeYear[2] && e.offset < 0.1));
    } else if (initial || morning || platform) {
      const expected = initial ? "benchDone" : name;
      const entering = await state();
      assert(entering.warmingVoice);
      await step(0);
      await poll(() => !window.snapshot().warmingVoice);
      if (platform) {
        if (name === "yourSide") await page.keyboard.down("w");
        await serial(Array.from({ length: 18 }), async () => {
          if (!(await state()).story.phrase) await step(95);
        });
        await page.keyboard.up("w");
      }
      await step(32);
      await step(38);
      await step(52);
      const s = await state();
      assert.equal(s.story.phrase, expected);
      const voices = (await page.evaluate(() => window.events)).filter(f => !f.loop);
      assert(
        voices.some(e => e.length === media.speech[expected][2] && e.offset < 0.1),
        JSON.stringify(voices),
      );
      assert.equal(requests.filter(e => e.name === route(expected)).length, 1);
      assert(!requests.some(e => e.name === route(initial ? "wholeYear" : "landlord")));
      console.log("delayed cold save", expected, voices, s.mix.network);
    } else if (idle) {
      await step(0);
      await poll(() => !window.snapshot().warmingVoice);
      await step(20);
      await poll(() => window.tiles.closed === 9);
      await step(650);
      await step(32);
      const run = await state();
      assert(run.performance.textures > 3 && run.mix.bufferBytes > 0);
      await page.keyboard.press("Escape");
      await start("resume");
      await step(80);
      const live = await state();
      await page.evaluate(() => window.dispatchEvent(new Event("blur")));
      const paused = await state();
      assert.equal(paused.mode, "pause");
      assert.equal(paused.performance.textures, live.performance.textures);
      await page.waitForTimeout(10600);
      const cold = await state();
      assert.equal(cold.time, paused.time);
      assert.equal(cold.performance.count, paused.performance.count);
      assert.equal(cold.performance.geometries, paused.performance.geometries);
      if (cold.quality !== "light") assert(cold.performance.textures < paused.performance.textures);
      await page.evaluate(() => window.dispatchEvent(new Event("focus")));
      await start("resume");
      await step(165);
      const after = await state();
      assert(after.time > cold.time && after.performance.textures >= live.performance.textures);
      assert.equal(after.quality, run.quality);
      console.log("retired and restored", after.quality, live.performance.textures, cold.performance.textures, after.performance.textures);
      assert.equal(requests.filter(e => e.name === tile).length, 1);
    } else if (muted) {
      await step(3400);
      assert((await state()).muted && !requests.some(endpoint));
      await page.keyboard.press("m");
      await step(40);
      const before = await state();
      assert(before.ready && !before.muted);
      await page.keyboard.down("w");
      await step(414);
      await page.keyboard.up("w");
      const walk = await state();
      console.log("movement", before.ready, before.time, before.player, walk.ready, walk.time, walk.player);
      assert(
        walk.ready &&
          walk.time > before.time + 0.3 &&
          Math.hypot(walk.player.x - before.player.x, walk.player.z - before.player.z) > 0.25,
      );
      await page.evaluate(() => window.dispatchEvent(new Event("blur")));
      assert.equal((await state()).mode, "pause");
      await step(2300);
      assert.equal((await state()).time, walk.time);
      console.log("late unmute, movement and blur passed");
    } else if (lost) {
      await step(0);
      await poll(() => window.snapshot().mix?.network?.misses > 0);
      await step(3400);
      const after = await state();
      assert(after.ready && after.time > 1);
      assert.equal(requests.filter(e => e.name === route("landlord")).length, 1);
      console.log(damaged ? "undecodable voice pack" : "incomplete voice pack", after.mix);
      await page.keyboard.press("Escape");
      await start("to-title");
      await start("load");
      assert(!(await state()).warmingVoice);
      await step(280);
      assert((await state()).ready);
      faults.clear();
      const retry = page.waitForResponse(r => r.url().endsWith(route("landlord")) && r.ok());
      await page.evaluate(() => {
        window.testDelay += 3100;
      });
      await step(3100);
      await retry;
      assert.equal(requests.filter(e => e.name === route("landlord")).length, 2);
    }
    if (!surface && !lab) assert.deepEqual(failures, []);
  }
  assert.deepEqual(exceptions, []);
  await context.close();
  console.log("passed", name);
}

(async () => {
  const server = await serveEcho(process.env.ECHO_FILE);
  let browser;
  try {
    browser = await silentBrowser();
    const names = (process.env.WEB_CASES || "live,catalog,blocked,noDisplay,readonly,recover,window,ice,portrait,retry,css,empty,bare,resume,yourSide,gateBoundary,gateReply,signalTwo,ourPicture,trainHome,yrDadGuest,mute,bad,damage,surface,lab,badprint,jump,idle").split(",");
    await serial(names, name => check(browser, server, name));
  } finally {
    server.close();
    await browser?.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
