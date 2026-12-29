const assert = require("node:assert/strict");
const fs = require("node:fs");
const { pathToFileURL } = require("node:url");

const { serveEcho } = require("./web-fixture.cjs");
const { silentBrowser } = require("./browser-check.cjs");
const throughLab = require("./film-check.cjs");
const deskTest = require("./desk-check.cjs");
const stationTest = require("./station-check.cjs");
const tabsTest = require("./tabs-check.cjs");
const coffeeTest = require("./coffee-check.cjs");
const studioTest = require("./studio-check.cjs");
const insideTest = require("./inside-check.cjs");
const mirrorTest = require("./mirror-check.cjs");
const trainTest = require("./train-check.cjs");
const followWalk = require("./walk-check.cjs");
const journey = require("./journey.cjs");
const runPursuit = require("./pursuit.cjs");
const explore = require("./explore.cjs");
const sunrise = require("./sunrise.cjs");
const throughYears = require("./years-check.cjs");
const morningTest = require("./morning-check.cjs");
const sideWalk = require("./sideWalk.cjs");

(async () => {
  const web = process.env.ECHO_HTTP ? await serveEcho(process.env.ECHO_FILE) : null;
  let browser;
  try {
    browser = await silentBrowser();
    const context = await browser.newContext({
      deviceScaleFactor: process.env.POSTCARDS ? 0.675 : 1,
      viewport: process.env.SMALL_LAB ? { width: 720, height: 405 } : process.env.HD ? { width: 1600, height: 900 } : { width: 940, height: 542 },
    });
    const page = await context.newPage();
    const errors = [];
    if (web) page.on("response", response => {
      if (!response.ok()) console.error("Failed asset", response.status(), response.url().slice(0, 180));
    });
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("pageerror", (e) => {
      console.error(e);
      errors.push(String(e));
    });
    await page.addInitScript(liveReturn => {
      let locked = null;
      Object.defineProperty(document, "pointerLockElement", {
        get: () => locked,
      });
      Element.prototype.requestPointerLock = function lockCanvas() {
        if (window.rejectMouse) return Promise.reject(new Error("denied"));
        locked = this;
        document.dispatchEvent(new Event("pointerlockchange"));
        return Promise.resolve();
      };
      document.exitPointerLock = () => {
        locked = null;
        document.dispatchEvent(new Event("pointerlockchange"));
      };
      const liveFrame = window.requestAnimationFrame.bind(window);
      // Measure the same view repeatedly without consuming a scripted input,
      // countdown, shutter opportunity, or a frame of dialogue.
      window.sampleView = () => new Promise((resolve) => {
          const ticks = [];
          const work = [];
          let first = 0;
          let last = 0;
          function frame(now) {
            if (!first) first = now;
            if (now - first > 180) ticks.push(now - last);
            last = now;
            const before = performance.now();
            window.advanceTime(0);
            work.push(performance.now() - before);
            if (now - first < 1290 || ticks.length < 9) return liveFrame(frame);
            ticks.sort((a, b) => a - b);
            const canvas = document.querySelector("canvas");
            resolve({
              fps: Math.round((1000 * ticks.length) / ticks.reduce((a, b) => a + b, 0)),
              p95: +ticks[Math.floor(0.95 * ticks.length)].toFixed(2),
              maxWork: +Math.max(...work).toFixed(2),
              size: [canvas.width, canvas.height],
            });
          }
          liveFrame(frame);
        });
      if (!liveReturn) {
        window.requestAnimationFrame = () => 0;
        return;
      }
      // Keep the normal fixed clock for navigation. Run only the return
      // journey on the real display clock, including shader preparation.
      const pending = new Map();
      let next = 0;
      window.requestAnimationFrame = fn => {
        next++;
        pending.set(next, fn);
        return next;
      };
      window.cancelAnimationFrame = id => pending.delete(id);
      window.finishTrip = (interrupt = "") => new Promise((resolve, reject) => {
        let resumed = null;
        const start = performance.now();
        let card = 0;
        let offTrain = 0;
        let firstFrame = 0;
        let coasting = 0;
        let waiting = 0;
        const tick = now => {
          const batch = Array.from(pending.values());
          pending.clear();
          batch.forEach(fn => fn(now));
          const s = JSON.parse(window.render_game_to_text());
          if (!document.getElementById("threshold").hidden) card++;
          if (!s.years && !s.lab) {
            offTrain ||= now;
            if (!s.ready) {
              waiting++;
              // Lose focus on the exact frame that belongs to neither the
              // previous room nor the new one. Use only the simulated lock.
              if (interrupt && !resumed) {
                const current = () => JSON.parse(window.render_game_to_text());
                const key = () => {
                  for (const type of ["keydown", "keyup"]) {
                    window.dispatchEvent(new KeyboardEvent(type, { code: "KeyM", key: "m", bubbles: true }));
                  }
                };
                key();
                window.dispatchEvent(new Event("blur"));
                const stopped = current();
                window.dispatchEvent(new Event("focus"));
                document.getElementById("resume")?.click();
                const back = current();
                key();
                resumed = {
                  stopped: stopped.mode === "pause" && !stopped.performance.scheduled,
                  muted: stopped.muted !== s.muted && back.muted === stopped.muted && current().muted === s.muted,
                  resumed: back.mode === "play" && back.time === s.time,
                  visible: !document.getElementById(interrupt).hidden && document.getElementById("threshold").hidden,
                };
              }
              const fading = document.getElementById("year-fade");
              if (fading.classList.contains("back") && !document.getElementById("years").hidden &&
                Number(fading.style.getPropertyValue("--wash")) < 0.99) coasting++;
            }
            if (s.ready) firstFrame ||= now;
            if (s.ready && document.getElementById("warm-cut").hidden) {
              resolve({ card, waiting, coasting, resumed, wait: Math.round(firstFrame - offTrain), total: Math.round(now - start) });
              return;
            }
          }
          if (now - start > 30000) reject(new Error("Return to city timed out"));
          else liveFrame(tick);
        };
        liveFrame(tick);
      });
    }, !!(process.env.YEARS_LIVE || process.env.LAB_LIVE));
    // Standalone regression tests exercise chapters the player already
    // visited. Full runs and all route tests always start without the badge.
    if (!process.env.FULL && !process.env.DREAM && !process.env.LAB_CUT) await page.addInitScript(() => {
      for (const slot of ["chopsticks.echo.saturday", "chopsticks.echo.reunion"])localStorage.setItem(`${slot}.river`, "1");
    });
    const base = process.env.SHOT_DIR || (process.env.DREAM ? "tmp/echo-v3/tour/" : "tmp/echo/");
    fs.mkdirSync(base, { recursive: true });
    if (process.env.DAWN) await page.addInitScript(({ story, clinic, history }) => {
        // A reload must read the game's most recent checkpoint. Init scripts
        // also run on reload, so seed this disposable session only once.
        if (sessionStorage.getItem("dawn-seeded")) return;
        sessionStorage.setItem("dawn-seeded", "1");
        for (const slot of ["chopsticks.echo.reunion", "chopsticks.echo.saturday"]) localStorage.setItem(
            slot,
            JSON.stringify({
              stage: 7,
              homecoming: { past: history },
              time: 1124,
              lost: 2,
              open: [true, true, true],
              echoGates: [true, true],
              side: story ? { fed: true, rested: true, measured: true } : undefined,
              walk: story ? { seen: true, supper: true, photo: true, misses: 1 } : undefined,
              mended: story,
              dryer: story,
              items: story ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : [1, 5, 8],
              dream: story
                ? {
                    chapter: "city",
                    met: true,
                    umbrella: true,
                    hours: clinic ? { inside: false, kept: [true, true, true], reserved: true } : undefined,
                    messages: ["one", "two", "three", "msg", "arrival", "understand"],
                    toasts: [0, 3, 6],
                    round: 2,
                    retry: 0,
                  }
                : undefined,
            }),
          );
      }, {
        story: !!(process.env.ALL_ITEMS || process.env.CLINIC),
        clinic: !!process.env.CLINIC,
        history: throughYears.history(process.env.YEARS, process.env.DAWN),
      });
    await page.goto(web?.url ?? pathToFileURL(process.env.ECHO_FILE || "output/extra-seat/echo/play.html").href);
    await page.waitForFunction(() => window.render_game_to_text !== undefined, undefined, {
      polling: 100,
      timeout: 45000,
    });
    const step = (ms) => page.evaluate((duration) => window.advanceTime(duration), ms);
    const state = () => page.evaluate(() => JSON.parse(window.render_game_to_text()));
    const press = async (key) => {
      await page.keyboard.press(key);
      await step(30);
    };
    const start = async (id = process.env.DREAM || process.env.FULL ? "start-btn" : "city-btn") => {
      await page.waitForFunction(() => typeof window.render_game_to_text === "function", undefined, {
        polling: 80,
        timeout: 45000,
      });
      const failure = await page.evaluate((target) => {
        document.getElementById(target).click();
        if (target !== "load") return "";
        const s = JSON.parse(window.render_game_to_text());
        if (s.mode === "play") return "";
        return JSON.stringify({
          mode: s.mode,
          stage: s.stage,
          display: document.getElementById("save-note")?.textContent,
          ready: s.ready,
          hidden: document.hidden,
          focused: document.hasFocus(),
        });
      }, id);
      assert(!failure, `Continue did not enter play: ${failure}`);
      if (web) {
        await step(0);
        await page.waitForFunction(() => JSON.parse(window.render_game_to_text()).ready, undefined, { polling: 40, timeout: 45000 });
      }
      await step(100);
    };
    const shot = async (id) => {
      await step(10);
      const s = await state();
      if (process.env.POSTCARDS?.split(",").includes(id)) {
        // Capture original in-game stills without prompts for the chapter selector.
        const css = await page.addStyleTag({ content: "#game,#lids,#film,#years,#lab {visibility:hidden!important}" });
        await page.screenshot({ path: `${base + id}.jpg`, type: "jpeg", quality: 84 });
        await css.evaluate((node) => node.remove());
      }
      if (process.env.SAMPLE_VIEWS?.split(",").includes(id)) {
        const view = await page.evaluate(() => window.sampleView());
        console.log("view", id, JSON.stringify({ ...view, draws: s.draws, triangles: s.triangles }));
        assert(view.fps > 0 && s.draws > 0);
      }
      console.log(
        id,
        s.mode,
        s.player.x,
        s.player.z,
        s.hunter && [s.hunter.state, s.hunter.x, s.hunter.z],
        s.gates.map((g) => g.open),
        s.time,
        s.draws,
      );
      if (process.env.NO_SHOT || (process.env.FRAMES && !process.env.FRAMES.split(",").includes(id))) {
        assert.deepEqual(errors, []);
        return;
      }
      fs.writeFileSync(`${base + id}.json`, JSON.stringify(s, null, 2));
      const png = await page.screenshot({ path: `${base + id}.png` });
      const ok = await page.evaluate(async ({ data, paper }) => {
        const img = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
        const c = new OffscreenCanvas(64, 40).getContext("2d");
        c.drawImage(img, 0, 0, 64, 40);
        const px = c.getImageData(0, 0, 64, 40).data;
        let count = 0;
        let min = 255;
        let max = 0;
        let sheet = 0;
        for (let i = 0; i < px.length; i += 4) {
          const v = Math.max(px[i], px[i + 1], px[i + 2]);
          if (v > 23 && px[i + 3] > 0) count++;
          if (paper && Math.abs(((i / 4) % 64) - 32) < 6 && Math.abs(Math.floor(i / 256) - 20) < 5 &&
            px[i] > 150 && px[i + 1] > 96 && px[i] > px[i + 2]) sheet++;
          min = Math.min(min, v);
          max = Math.max(max, v);
        }
        const poster = document.querySelector("#first-view");
        const surface = poster && !poster.hidden
          ? poster.complete && poster.naturalWidth >= 940 && !JSON.parse(window.render_game_to_text()).performance.scheduled
          : document.querySelector("canvas").width >= Math.min(window.innerWidth, 940);
        return max - min > 42 && count > 175 && (!paper || sheet > 12) && surface;
      }, { data: png.toString("base64"), paper: id === "keepTerm" || id === "keepProof" });
      assert(ok, id);
      assert.deepEqual(errors, []);
    };
    const look = async (yaw, pitch = 0, corrections = 12) => {
      const { player: p, years } = await state();
      await page.evaluate(
        ([dx, dy]) => {
          const count = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 90);
          for (let i = 0; i < count; i++) {
            const delta = (d) => Math.round((d * (i + 1)) / count) - Math.round((d * i) / count);
            document.dispatchEvent(
              new MouseEvent("mousemove", { movementX: delta(dx), movementY: delta(dy) }),
            );
          }
        },
        [Math.round((p.yaw - yaw) / 0.00255), Math.round((p.pitch - pitch) / 0.00255)],
      );
      // The phone zoom dampens mouse deltas, including during its fade-out.
      // Re-aim from the observed pose without changing the game's sensitivity.
      if (years?.year === 2 && corrections) {
        const view = (await state()).player;
        if (Math.max(Math.abs(view.yaw - yaw), Math.abs(view.pitch - pitch)) > 0.0025) {
          await look(yaw, pitch, corrections - 1);
        }
      }
    };
    const toward = async (x, z, pitch = 0) => {
      const { player: p } = await state();
      await look(Math.atan2(x - p.x, z - p.z), pitch);
    };
    const go = async (x, z, how = "") => {
      const s = await state();
      const p = s.player;
      assert.equal(s.mode, "play");
      await toward(x, z);
      if (how) await page.keyboard.down(how);
      await page.keyboard.down("w");
      const [walk, sprint, crouch] = s.years ? [2.54, 3.87, 1.18] : [2.67, 4.65, 1.27];
      const speed = how === "Shift" ? sprint : how === "c" ? crouch : how === "q" ? 1.56 : walk;
      await step((Math.hypot(x - p.x, z - p.z) / speed) * 1000);
      await page.keyboard.up("w");
      if (how) await page.keyboard.up(how);
      const r = await state();
      if (!s.lab && r.lab) {
        await throughLab(tools);
        await go(x, z, how);
        return;
      }
      if (!s.years && s.stage === 3 && z === 92 && r.stage === 4) {
        assert.equal(r.years?.year, 1, "The last train must lead to the second homecoming");
        await throughYears(tools, 1, process.env.FAMILY || "home");
        await go(x, z, how);
        return;
      }
      if (Math.hypot(r.player.x - x, r.player.z - z) > 0.23) throw Error(`blocked ${x},${z} ${JSON.stringify(r.player)} ${r.mode}`);
    };
    const door = async () => {
      await press("e");
      await step(380);
    };
    const coin = async (i) => {
      const l = (await state()).lamps[i];
      await toward(l.x, l.z);
      assert.equal((await state()).aim.index, i);
      await press("Space");
    };
    await step(360);
    const tools = { page, go, step, state, start, press, shot, look, toward, door, coin };
    if (process.env.LAB && !process.env.FULL && !process.env.DREAM && !process.env.EXPLORE) {
      await throughLab(tools, true);
      assert.deepEqual(errors, []);
      console.log("Darkroom playback passed");
      return;
    }
    if (process.env.MORNING_MATRIX) {
      await morningTest(tools);
      assert.deepEqual(errors, []);
      console.log(process.env.MORNING_MATRIX === "window" ? "Both rental mornings passed" :
        process.env.PHONE_FIRST ? "All 6 phone-first mornings passed" : "All 18 mornings passed");
      return;
    }
    if (process.env.VISITS) {
      await throughYears.preview(tools);
      assert.deepEqual(errors, []);
      console.log("Family preview, skip and save isolation passed");
      return;
    }
    if (process.env.TABS) {
      await tabsTest(tools);
      assert.deepEqual(errors, []);
      console.log("Two tabs, stale confirmation and storage recovery passed");
      return;
    }
    if (process.env.STATION) {
      await stationTest(tools);
      assert.deepEqual(errors, []);
      console.log("Station album and checkpoint isolation passed");
      return;
    }
    if (process.env.DESK) {
      await deskTest(tools);
      assert.deepEqual(errors, []);
      return;
    }
    if (process.env.COFFEE) {
      await coffeeTest(tools);
      assert.deepEqual(errors, []);
      return;
    }
    if (process.env.STUDIO) {
      await studioTest(tools);
      assert.deepEqual(errors, []);
      return;
    }
    if (process.env.VISIT_HOME) {
      await insideTest(tools);
      assert.deepEqual(errors, []);
      return;
    }
    if (process.env.MIRROR) {
      await mirrorTest(tools);
      assert.deepEqual(errors, []);
      return;
    }
    if (process.env.LAST_TRAIN) {
      await trainTest(tools);
      assert.deepEqual(errors, []);
      return;
    }
    if (process.env.WALK && !process.env.FULL) {
      await followWalk(tools);
      assert.deepEqual(errors, []);
      console.log("Shared umbrella passed");
      return;
    }
    if (process.env.DAWN) {
      await sunrise(tools);
      assert.deepEqual(errors, []);
      console.log("Dawn windows passed");
      return;
    }
    if (process.env.EXTRA) {
      await sideWalk(tools);
      assert.deepEqual(errors, []);
      console.log("Optional city routes passed");
      return;
    }
    if (process.env.DREAM && !process.env.FULL) {
      await journey(tools);
      assert.deepEqual(errors, []);
      console.log("Dream route passed");
      return;
    }
    if (process.env.FULL) {
      await journey(tools);
      await followWalk(tools);
    } else {
      // This older standalone route begins in the street. Supply only
      // the first meal that a real save at this point would have seen.
      await page.evaluate((first) => {
        const slot = document.body.dataset.preview === "rain" ? "chopsticks.echo.saturday" : "chopsticks.echo.reunion";
        localStorage.setItem(slot, JSON.stringify({
          stage: 0, items: [], time: 0, lost: 0, homecoming: { past: [first] },
        }));
      }, throughYears.history(process.env.FAMILY)[0]);
      await page.reload();
      await page.waitForFunction(() => !!window.render_game_to_text, undefined, { polling: 60 });
      await shot("start");
      // The collection route tests reloading persisted items. With a
      // checkpoint present, the city shortcut starts a disposable replay.
      if (process.env.EXPLORE) {
        await start("load");
        assert.equal((await state()).shortcut, null);
      } else await start();
      assert((await state()).mouse.locked);
      await look(0.8, 0.36);
      assert(Math.abs((await state()).player.yaw - 0.8) < 0.003);
      await page.keyboard.down("Alt");
      await look(1.3);
      assert(Math.abs((await state()).player.yaw - 0.8) < 0.003);
      await page.keyboard.up("Alt");
      assert((await state()).mouse.locked);
      await page.evaluate(() => {
        window.rejectMouse = true;
        document.exitPointerLock();
      });
      assert.equal((await state()).mode, "pause");
      await start("resume");
      assert(!(await state()).mouse.locked);
      await look(-0.32, -0.19);
      const fallback = (await state()).player;
      assert(
        Math.abs(fallback.yaw + 0.32) < 0.003 &&
          Math.abs(fallback.pitch + 0.19) < 0.003 &&
          !fallback.listen,
      );
      await page.evaluate(() => {
        window.rejectMouse = false;
      });
      await press("Escape");
      await start("resume");
      assert((await state()).mouse.locked);
      if (process.env.PURSUIT) {
        await runPursuit(tools);
        assert.deepEqual(errors, []);
        console.log("pursuit passed");
        return;
      }
      if (process.env.EXPLORE) {
        await explore(tools);
        assert.deepEqual(errors, []);
        console.log("exploration passed");
        return;
      }
      await go(0, 2.89);
      await shot("home");
      await door();
      await go(0, 5.55);
      await look(-1.57);
      await shot("landing");
      await toward(1.86, 6.88);
      await shot("escapeMap");
      await look(0);
      await door();
      await go(0, 10);
      await look(1.57);
      await page.keyboard.down("q");
      await step(310);
      await shot("laundry");
      await page.keyboard.up("q");
      await coin(0);
      await step(820);
      await coin(1);
      await step(900);
      await shot("lit");
      assert((await state()).gates[0].open);
      await go(0, 11.8);
      await door();
      await go(0, 14.65);
      await look(0, -0.45);
      await shot("stairs");
      await go(0, 19);
      await look(0, -0.46);
      await shot("down");
      await go(0, 24);
      await shot("post");
      await go(2.45, 27.12);
      await toward(2.96, 28.77);
      await shot("streetMap");
      await go(0, 27.31);
      await go(0, 31);
      await look(1.35);
      await shot("lane");
      await go(3.3, 31);
      await coin(3);
      await go(-3.3, 31);
      await coin(2);
      await go(2.6, 33);
      await go(2.65, 39, "Shift");
      await go(2.65, 41);
      await coin(4);
      await step(840);
      await shot("last");
      await look(-1.56, -0.17);
      await press("Space");
      await step(880);
      await go(0, 43, "Shift");
      await go(0, 49.5);
      await go(0, 52);
      await shot("hall");
      await go(-5, 60, "Shift");
      await toward(5, 60, -0.13);
      await shot("pad");
      await press("Space");
      await step(4100);
      await shot("pair");
      assert((await state()).gates[2].open);
      await go(0, 65, "Shift");
      await go(0, 70, "Shift");
      await look(1.57);
      await shot("platform");
    }
    await go(14, 70);
    await go(14, 75);
    await look(-1.57, -0.11);
    await shot("car");
    await step(3300);
    await shot("train");
    const whenDark = async () => {
      const t = (await state()).train;
      await step((8.55 - t) * 1000);
    };
    await whenDark();
    await go(4.5, 75, "Shift");
    await go(-4.5, 75, "Shift");
    await whenDark();
    await go(-14, 75, "Shift");
    await go(-14, 80);
    await go(-14, 87.1);
    await shot("door1804");
    await door();
    await go(-14, 92);
    await toward(-11, 95);
    await shot("sales");
    await go(-12, 92);
    await go(-12, 100);
    await toward(-17.5, 100);
    await shot("bedroom");
    await press("Space");
    await step(1140);
    await look(1.57);
    await shot("shift");
    assert.equal((await state()).phase, 1);
    await go(0, 100);
    await toward(2.44, 104.5);
    await shot("gong");
    await press("Space");
    await step(1160);
    await shot("cheap");
    await go(0, 109);
    await go(0, 114);
    await shot("work");
    await go(0, 121);
    await go(9, 121);
    await look(-1.57);
    await step(3000);
    await shot("mark");
    await go(-9, 121, "Shift");
    await step(1110);
    await shot("copy");
    assert((await state()).gatesAfter[0]);
    await go(0, 121);
    await go(0, 131);
    await shot("banquet");
    assert((await state()).guests.every((g) => !g.here));
    await go(0, 135);
    await go(10, 135);
    await step(2360);
    await go(-10, 135, "Shift");
    await step(2380);
    await go(0, 135, "Shift");
    await go(0, 142, "Shift");
    await look(Math.PI);
    await step(150);
    await shot("triple");
    assert((await state()).guests.filter((g) => g.here).length >= 4);
    const { banquetTables } = await state();
    await toward(banquetTables.x, banquetTables.rear, -0.076);
    await step(640);
    await shot("seats");
    const { guests } = await state();
    await look(-1.57, -0.18);
    await press("Space");
    await step(1430);
    assert((await state()).guests.some((g, i) => g.here && Math.abs(g.turn - guests[i].turn) > 0.08));
    assert((await state()).gatesAfter[1]);
    await go(0, 148);
    await shot("old");
    await go(-12, 148);
    await go(-12, 155.5);
    await toward(-12, 165);
    await shot("oldDoor");
    assert((await state()).panel.every(Number.isFinite));
    await press("Space");
    await step(1330);
    await shot("opening");
    const finish = async (x, index) => {
      await go(x, 166.74, "Shift");
      assert.equal((await state()).arrived, index);
      const ok = await throughYears(tools, index, process.env.FAMILY || "home");
      if (!ok) return false;
      await go(x, 172.35);
      await look(0, -0.08);
      await shot(`dawn${index}`);
      if (process.env.FULL) {
        assert.equal((await state()).walk.photo, !process.env.SKIP);
        const { messages } = (await state()).story;
        assert.equal(messages.includes("msg"), !process.env.SKIP);
        if (process.env.SKIP)assert(!messages.some(id => ["laterText", "teaSend", "kindness", "twin"].includes(id)));
        await go(x, 178.96);
        await toward(x + 1.95, 180.45, -0.33);
        await shot(`postcard${index}`);
      }
      await go(x, 179.5);
      assert((await state()).supper.film.rolling);
      await step(4450);
      await shot(`film${index}`);
      await step(14400);
      assert(!(await state()).supper.film.rolling);
      if (index === 1) {
        await start("replay-film");
        await step(520);
        assert((await state()).supper.film.rolling);
        await press("Space");
        assert(!(await state()).supper.film.rolling);
      }
      await shot(`finish${index}`);
      assert.equal((await state()).mode, "end");
      assert.equal((await state()).ending, index);
      return true;
    };
    if (!await finish(-12, 0)) {
      assert.deepEqual(errors, []);
      console.log(`Completed the family route ${process.env.FAMILY}`);
      return;
    }
    await start("again");
    await go(-2.63, 149.6);
    await go(-2.63, 158.67);
    await toward(0, 165);
    await press("Space");
    await step(1140);
    await toward(9.5, 164, -0.07);
    await press("Space");
    await step(1930);
    await shot("divert");
    await go(0, 161, "Shift");
    await finish(0, 1);
    await start("again");
    await go(12, 148, "Shift");
    await go(12, 154, "Shift");
    await toward(12, 165);
    await press("Space");
    await step(1360);
    await look(Math.PI, -0.2);
    await press("Space");
    await step(880);
    await finish(12, 2);
    assert.deepEqual(errors, []);
    console.log("passed");
  } finally {
    web?.close();
    await browser?.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
