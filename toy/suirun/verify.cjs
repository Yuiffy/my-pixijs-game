const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require(
  require.resolve("playwright", {
    paths: [
      process.cwd(),
      path.join(
        process.env.USERPROFILE || process.env.HOME,
        ".codex/skills/develop-web-game",
      ),
    ],
  }),
);
const routes = require("./routes.json");
const dest = path.resolve(__dirname, "../../output/suirun");
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--mute-audio", "--disable-speech-api"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 960, height: 540 },
      hasTouch: true,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    await page.addInitScript(() => {
      Element.prototype.requestPointerLock = () => {};
      document.exitPointerLock = () => {};
      if (window.speechSynthesis) speechSynthesis.speak = () => {};
      window.requestAnimationFrame = () => 1;
    });
    const read = () =>
      page.evaluate(() => JSON.parse(window.render_game_to_text()));
    const shot = (name) =>
      page.screenshot({ path: path.join(dest, name + ".png") });
    const ready = () =>
      page.waitForFunction(
        () =>
          window.render_game_to_text &&
          JSON.parse(window.render_game_to_text()).mode === "menu",
        null,
        { polling: 60, timeout: 5000 },
      );
    const run = (commands) =>
      page.evaluate((cmd) => {
        const key = (code, on) =>
          window.dispatchEvent(
            new KeyboardEvent(on ? "keydown" : "keyup", { code }),
          );
        for (const [dir, act] of cmd.match(/../g) || []) {
          key("ArrowLeft", dir === "l");
          key("ArrowRight", dir === "r");
          if (act === "p") {
            key("ArrowDown", true);
            key("ArrowDown", false);
          }
          if (act !== "h") key("Space", act === "j");
          window.advanceTime(125);
        }
      }, commands);
    await page.goto(pathToFileURL(path.join(dest, "play.html")).href);
    await ready();
    await shot("title");
    await page.keyboard.press("Enter");
    await run("r-".repeat(8));
    let st = await read();
    assert.equal(st.p.power, 1);
    await shot("growth");
    await run("r-".repeat(13));
    st = await read();
    assert.equal(st.p.power, 0);
    assert(st.p.inv > 0 && st.p.hp === 3);
    await page.reload();
    await ready();
    await page.keyboard.press("Enter");
    const part = routes[0].slice(0, 66);
    await run(part);
    st = await read();
    assert.equal(st.cp, 1);
    await page.keyboard.press("Escape");
    await run("r-r-");
    assert.equal((await read()).p.x, st.p.x);
    await page.keyboard.press("Escape");
    await run("l-".repeat(18));
    st = await read();
    assert.equal(st.falls, 1);
    await run("s-".repeat(10));
    st = await read();
    assert.equal(st.p.hp, 3);
    assert.equal(st.p.x, 1260);
    assert.equal(st.p.power, 2);
    await page.reload();
    await ready();
    await page.keyboard.press("Enter");
    assert.equal((await read()).p.x, 1260);
    await page.keyboard.press("Escape");
    await page.touchscreen.tap(480, 305);
    for (const [i, r] of routes.entries()) {
      if (i) await page.keyboard.press("Enter");
      await page.keyboard.down("j");
      let offset = 0;
      const points =
        i === 0
          ? [
              [17, "blaze"],
              [41, "pipe"],
              [95, "cave"],
              [582, "pole"],
              [593, "parade"],
            ]
          : i === 1
            ? [[46, "cracks"]]
            : i === 31
              ? [[r.length / 2 - 68, "last-boss"]]
              : [];
      for (const [step, name] of points) {
        await run(r.slice(offset, step * 2));
        offset = step * 2;
        await shot(name);
      }
      await run(r.slice(offset));
      await page.keyboard.up("j");
      st = await read();
      console.log(
        st.stage,
        st.mode,
        st.fruit,
        st.p.hp,
        st.falls,
        st.cp,
        st.p.x,
      );
      assert.equal(st.mode, "win");
      assert.equal(st.fruit, 7);
      assert.equal(st.p.hp, 3);
      assert.equal(st.falls, 0);
      assert.equal(st.cp, 5);
      assert.equal(st.coins, st.coinTotal);
      assert(st.hasLetter && st.save.postcards[i]);
      assert.equal(st.flagGrade, 3);
      assert(st.score > 0 && st.save.records[i] === st.score);
      assert.equal(st.level, i);
      assert.equal(st.mail.length, 5);
      assert(st.save.fastest[i] > 0 && st.save.clean[i]);
    }
    assert(
      st.save.won &&
        st.beat &&
        st.secondPhase &&
        st.save.best.length === 32 &&
        st.save.best.every((n) => n === 7),
    );
    await shot("finish");
    await page.keyboard.press("Enter");
    await page.touchscreen.tap(73, 36);
    assert.equal((await read()).mode, "book");
    assert.equal((await read()).rank, 4);
    await shot("album");
    await page.touchscreen.tap(271, 197);
    assert.equal((await read()).letterIndex, 0);
    await page.keyboard.press("Escape");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => window.dispatchEvent(new Event("resize")));
    await shot("phone");
    await page.setViewportSize({ width: 960, height: 540 });
    await page.route("https://s1.hdslb.com/**", (route) =>
      route.fulfill({ body: "", contentType: "application/javascript" }),
    );
    await page.goto(pathToFileURL(path.join(dest, "box/index.html")).href);
    await ready();
    const seed = async (data) => {
      await page.evaluate(
        (value) =>
          localStorage.setItem("sui-sky-mail-v1", JSON.stringify(value)),
        data,
      );
      await page.reload();
      await ready();
    };
    await seed({
      open: 3,
      level: 3,
      best: [7, 7, 7, 7],
      won: true,
      fruit: 0,
      checkpoint: 0,
      mute: true,
    });
    const migrated = (await read()).save;
    assert.equal(migrated.open, 4);
    assert.equal(migrated.level, 4);
    assert(!migrated.won && migrated.best.length === 32);
    assert.deepEqual(migrated.best.slice(0, 4), [7, 7, 7, 7]);
    await page.touchscreen.tap(235, 345);
    await page.touchscreen.tap(621, 196);
    assert.equal((await read()).mode, "select");
    await page.touchscreen.tap(340, 196);
    assert.equal((await read()).stage, "2-1");
    for (let level = 0; level < 32; level++) {
      for (const checkpoint of [1, 2, 3, 4, 5]) {
        await seed({ ...st.save, level, checkpoint, fruit: 1, mute: true });
        await page.keyboard.press("Enter");
        await run("s-".repeat(12));
        const state = await read();
        assert.equal(state.level, level);
        assert.equal(state.cp, checkpoint);
        assert.equal(state.fruit, 1);
        assert.equal(state.p.hp, 3, state.stage);
        assert.equal(state.falls, 0, state.stage);
        assert.equal(state.p.x, state.mail[checkpoint - 1], state.stage);
        assert.equal(state.p.y, 430, state.stage);
      }
    }
    console.log(
      "PASS full coins, 32 letters, 96 berries, gold flags, migration, locked stages, 160 mailbox reloads",
    );
    await require("./verify-adventure.cjs")({ page, read, seed, run, shot });
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
