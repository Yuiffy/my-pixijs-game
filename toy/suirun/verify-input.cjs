// node toy/suirun/verify-input.cjs [--file output/suirun/play.html] [--match frame]
// A real Chrome tab drives the public controls. Traffic is intercepted locally.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const { chromium } = module.require(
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

const args = process.argv.slice(2);
function value(flag) {
  const i = args.indexOf(flag);
  const v = i >= 0 && args[i + 1];
  return v && !v.startsWith("--") ? v : "";
}
const file = args.includes("--file")
  ? path.resolve(
      value("--file") || path.join(__dirname, "../../output/suirun/play.html"),
    )
  : "";
const markup = fs.readFileSync(
  file || path.join(__dirname, "index.html"),
  "utf8",
);
const source = file ? "" : module.require("./build.cjs").bundle(false);
const key = "sui-sky-mail-v1";
const base = "https://toy.test";
const inset = { top: 31, right: 7, bottom: 26, left: 8 };
const fresh = { edition: 4, mute: true, music: true, level: 0, open: 3 };
const fixture = `window.toy={getContainerState:async()=>({safeArea:${JSON.stringify(
  inset,
)}}),onContainerChange:fn=>{window.changeContainer=fn}};`;
const webTypes = {
  webp: "image/webp",
  mp3: "audio/mpeg",
  ogg: "audio/ogg",
  m4a: "audio/mp4",
  wav: "audio/wav",
};

// Keep browser-only instrumentation out of product code. Use a disconnected
// audio graph so even testing the unmute action cannot reach a speaker.
function prepare({ slot, seed, denied, live }) {
  Element.prototype.requestPointerLock = () => {};
  document.exitPointerLock = () => {};
  if (window.speechSynthesis) window.speechSynthesis.speak = () => {};
  HTMLMediaElement.prototype.play = async () => {};
  window.audioStarts = 0;
  window.AudioContext = class extends OfflineAudioContext {
    constructor() {
      super(2, 2400, 24000);
      window.audioStarts++;
    }
    get state() {
      return "running";
    }
    resume() {
      return Promise.resolve();
    }
  };
  if (!live) window.requestAnimationFrame = () => 1;
  if (denied === "access") {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("disabled", "SecurityError");
      },
    });
    return;
  }
  try {
    if (!localStorage.getItem(slot)) {
      localStorage.setItem(slot, JSON.stringify(seed));
    }
    if (denied === "write") {
      Storage.prototype.setItem = () => {
        throw new DOMException("full", "QuotaExceededError");
      };
    }
  } catch {
    // An opaque sandbox has no storage in the first place.
  }
}
async function ready(frame) {
  await frame.waitForFunction(
    () => window.render_game_to_text &&
      JSON.parse(window.render_game_to_text()).mode !== "loading",
    null,
    { polling: 50, timeout: 18000 },
  );
  const s = await frame.evaluate(() => JSON.parse(window.render_game_to_text()),);
  assert.equal(s.mode, "menu", s.notice);
  assert(
    Array.isArray(s.controls),
    "Expected a build with render_game_to_text().controls",
  );
  assert.equal(s.online, false, "Expected an offline build");
  return s;
}
async function setup(page, opt, errors) {
  const {
    embed = "",
    touch = false,
    preview = false,
    seed = fresh,
    denied = "",
    live = false,
  } = opt;
  await page.addInitScript(prepare, { slot: key, seed, denied, live });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("websocket", (ws) => {
    errors.push(`Unexpected connection ${ws.url()}`);
  });
  const shell = `${embed === "same" ? base : "https://parent.test"}/wrapper`;
  const inner = `${base}/index.html${preview ? "?preview=1&mobile=1" : ""}`;
  const sandbox =
    embed === "opaque" ? "allow-scripts" : "allow-scripts allow-same-origin";
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    const js = (body) => route.fulfill({ contentType: "text/javascript; charset=utf-8", body });
    const html = (body) => route.fulfill({ contentType: "text/html; charset=utf-8", body });
    if (url.protocol === "file:") return route.continue();
    if (url.href === shell) {
      return html(
        `<!doctype html><link rel="icon" href="data:,"><button id="outside">Parent</button><iframe name="game" style="position:absolute;top:47px;left:0;width:100%;height:calc(100% - 47px);border:0" ${
          embed === "plain" ? "" : `sandbox="${sandbox}"`
        } src="${inner}"></iframe>`,
      );
    }
    if (url.pathname.endsWith("/toy-sdk.js")) return js(fixture);
    if (url.origin === base) {
      if (url.pathname === "/index.html") return html(markup);
      if (url.pathname === "/game.js" && !file) return js(source);
      const m = /^\/assets\/([a-zA-Z0-9_.-]+\.(webp|mp3|ogg|m4a|wav))$/.exec(
        url.pathname,
      );
      if (m && !file) {
        return route.fulfill({
          contentType: webTypes[m[2]],
          path: path.join(__dirname, "assets", m[1]),
        });
      }
    }
    errors.push(`Unexpected request ${url.href}`);
    return route.abort();
  });
  const direct = file ? pathToFileURL(file).href : inner;
  await page.goto(embed ? shell : direct, { timeout: 24000 });
  const f = embed ? page.frame({ name: "game" }) : page.mainFrame();
  assert(f, "Missing game frame");
  const initial = await ready(f);
  function read(ms = 0) {
    return f.evaluate((dt) => {
      if (dt > 0) window.advanceTime(dt);
      return JSON.parse(window.render_game_to_text());
    }, ms);
  }
  async function bounds(locator) {
    const rect = await locator.boundingBox();
    assert(rect && rect.width > 0 && rect.height > 0, "A control is hidden");
    return rect;
  }
  async function click(id) {
    const { controls, W, H, mode } = await read();
    const hit = controls.find((b) => b.id === id || b.label === id);
    assert(
      hit,
      `${mode} has no ${id} in ${controls.map((b) => b.label).join(", ")}`,
    );
    const box = await bounds(f.locator("canvas"));
    const x = box.x + (box.width * (hit.x + hit.w / 2)) / W;
    const y = box.y + (box.height * (hit.y + hit.h / 2)) / H;
    const view = page.viewportSize();
    assert(
      x > 0 && x < view.width && y > 0 && y < view.height,
      `${id} outside viewport`,
    );
    if (touch) await page.touchscreen.tap(x, y);
    else await page.mouse.click(x, y);
    return read(1);
  }
  async function keydown(code, ms) {
    await page.keyboard.down(code);
    const s = await read(ms);
    await page.keyboard.up(code);
    return s;
  }
  async function focus() {
    return f.evaluate(
      () => document.hasFocus() &&
        document.activeElement === document.querySelector("canvas"),
    );
  }
  const session = touch ? await page.context().newCDPSession(page) : null;
  async function points(type, buttons = []) {
    const touchPoints = await Promise.all(
      buttons.map(async (name, id) => {
        const b = await bounds(f.locator(`[data-key="${name}"]`));
        const view = page.viewportSize();
        assert(
          b.x >= -1 &&
            b.y >= -1 &&
            b.x + b.width <= view.width + 1 &&
            b.y + b.height <= view.height + 1,
          `${name} is clipped`,
        );
        return { x: b.x + b.width / 2, y: b.y + b.height / 2, id: id + 1 };
      }),
    );
    await session.send("Input.dispatchTouchEvent", { type, touchPoints });
  }
  return { page, f, initial, read, click, keydown, focus, points };
}
async function keyboard({ page, f, initial, focus, read, keydown }) {
  assert.equal(initial.level, 0);
  await page.keyboard.press("Enter");
  const { p } = await read();
  assert.equal((await read()).mode, "play");
  assert(await focus());
  const run = await keydown("ArrowRight", 350);
  assert(run.p.x > p.x + 65);
  const turn = await keydown("a", 420);
  assert(turn.p.x < run.p.x - 28);
  const hop = await keydown("Space", 175);
  assert(hop.p.y < p.y - 55 && hop.p.jumps === 1);
  await read(75);
  const leap = await keydown("ArrowUp", 138);
  assert(leap.p.jumps === 2 && leap.p.y < hop.p.y - 30);
  await page.keyboard.press("Escape");
  const paused = await read(520);
  assert.equal(paused.mode, "pause");
  assert.deepEqual((await keydown("d", 280)).p, paused.p);
  await page.keyboard.press("p");
  assert.equal((await read()).mode, "play");
  await read(1300);
  function event(name, extras = {}) {
    return f.evaluate(
      ([eventName, data]) => {
        window.dispatchEvent(
          new KeyboardEvent(eventName, {
            key: "d",
            code: "Unidentified",
            bubbles: true,
            ...data,
          }),
        );
      },
      [name, extras],
    );
  }
  const steady = await read();
  await event("keydown", { ctrlKey: true });
  await event("keydown", { isComposing: true });
  assert.equal((await read(200)).p.x, steady.p.x);
  await event("keydown");
  assert((await read(320)).p.x > steady.p.x + 50);
  await event("keyup");
}
async function frames({ page, f, initial, click, read, focus }) {
  await page.locator("#outside").focus();
  assert.equal(await focus(), false);
  const start = await click("play");
  assert.equal(start.mode, "play");
  assert(await focus(), "The child canvas did not acquire focus");
  await page.keyboard.down("d");
  const active = await read(365);
  assert(active.p.x > start.p.x + 65);
  await page.locator("#outside").focus();
  await page.keyboard.up("d");
  const lost = await read(330);
  assert.equal(lost.mode, "pause");
  assert.equal(lost.p.x, active.p.x);
  assert.equal((await click("resume")).mode, "play");
  assert(await focus());
  const stopped = await read(300);
  assert.equal(stopped.p.vx, 0);
  assert.equal((await read(240)).p.x, stopped.p.x);
  if (initial.offline) assert.equal((await read()).offline, true);
  if (initial.save.mute) assert.equal(await f.evaluate(() => window.audioStarts), 0);
}
async function settings({ page, f, click, read }) {
  assert.equal((await click("help")).mode, "guide");
  const old = await read();
  assert(old.save.mute && old.save.music);
  assert.equal((await click("配乐开")).save.music, false);
  assert.equal(await f.evaluate(() => window.audioStarts), 0);
  assert.equal((await click("声音关")).save.mute, false);
  assert.equal(await f.evaluate(() => window.audioStarts), 1);
  await page.keyboard.press("m");
  const s = await read();
  assert(s.save.mute && !s.save.music);
  await page.reload();
  const restored = await ready(page.mainFrame());
  assert(restored.save.mute && !restored.save.music);
  await click("help");
  assert.equal((await click("配乐关")).save.music, true);
  await click("return");
  await click("play");
  await click("pause");
  assert.equal((await click("sound")).save.mute, false);
  await click("sound");
  assert.equal((await click("resume")).mode, "play");
  assert((await read()).save.mute);
}
async function migration({ page, f, initial, read, click }) {
  const s = initial.save;
  assert.equal(s.edition, 4);
  assert.equal(s.level, 1);
  assert.equal(s.flags[0], 3);
  assert.equal(s.best[0], 7);
  assert.equal(s.legacy[0], 19000);
  assert(!s.taken.length && s.checkpoint === 0 && s.power === 0);
  assert(s.music === false && s.mute);
  const backup = () => f.evaluate((k) => localStorage.getItem(`${k}-cloud`), key);
  const old = await backup();
  assert.equal(JSON.parse(old).checkpoint, 3);
  await click("play");
  assert.equal((await read()).cp, 0);
  await page.reload();
  assert.equal((await ready(page.mainFrame())).save.level, 1);
  assert.equal(await backup(), old);
}
async function touchControls({ page, f, click, read, points }) {
  const start = await click("play");
  assert.equal(start.mode, "play");
  await points("touchStart", ["right"]);
  const move = await read(275);
  assert(move.p.x > start.p.x + 38);
  await points("touchStart", ["right", "jump"]);
  const leap = await read(145);
  assert(leap.p.x > move.p.x + 24 && leap.p.y < start.p.y - 42);
  await points("touchEnd");
  await read(870);
  await points("touchStart", ["right"]);
  await read(250);
  await points("touchMove", ["left"]);
  const turn = await read(370);
  assert(turn.p.vx < 0, "Drag did not change direction");
  await points("touchCancel");
  assert.equal((await read(320)).p.vx, 0);
  assert.equal(await f.locator("nav .active").count(), 0);
  assert.equal((await click("pause")).mode, "pause");
  await click("resume");
  await page.setViewportSize({ width: 844, height: 390 });
  await f.waitForFunction(() => window.innerWidth === 844, null, {
    polling: 30,
  });
  await points("touchStart", ["jump"]);
  assert((await read(174)).p.y < start.p.y - 36);
  await points("touchEnd");
}
async function special({ f, click, read, points }) {
  if (!file) {
    await f.waitForFunction(() => !!window.changeContainer, null, {
      polling: 30,
    });
    const root = () => f.locator("main").evaluate((el) => {
        const box = el.getBoundingClientRect();
        return [
          Math.round(box.top),
          Math.round(window.innerHeight - box.bottom),
        ];
      });
    assert.deepEqual(await root(), [94, 68]);
    await f.evaluate(() => window.changeContainer({
        safeArea: { top: 102, bottom: 81, left: 7, right: 9 },
      }),);
    assert.deepEqual(await root(), [102, 81]);
  }
  const a = await click("play");
  assert(a.cp === 1 && a.power === 2);
  await points("touchStart", ["fire"]);
  assert((await read(60)).shots.length > 0);
  await points("touchEnd");
  await points("touchStart", ["jump"]);
  await read(177);
  await points("touchEnd");
  await points("touchStart", ["down"]);
  assert((await read(40)).p.vy > 0);
  await points("touchEnd");
}
async function local({ page, click, read }) {
  const team = await click("team");
  assert.equal(team.mode, "team");
  assert(!team.controls.some((b) => ["join", "create"].includes(b.id)));
  const start = await click("local");
  assert.equal(start.team, "local");
  await page.keyboard.down("d");
  await page.keyboard.down("ArrowUp");
  const moved = await read(280);
  assert(moved.p.x > start.p.x + 48 && moved.buddy.y < start.buddy.y - 38);
  await page.keyboard.up("d");
  await page.keyboard.up("ArrowUp");
}
async function realtime({ page, f, read }) {
  await page.keyboard.press("Enter");
  const start = await read();
  await page.keyboard.down("ArrowRight");
  await f.waitForFunction(
    (x) => JSON.parse(window.render_game_to_text()).p.x > x + 45,
    start.p.x,
    { timeout: 2600 },
  );
  await page.keyboard.up("ArrowRight");
  await page.keyboard.down("Space");
  await f.waitForFunction(
    (y) => JSON.parse(window.render_game_to_text()).p.y < y - 24,
    start.p.y,
    { timeout: 2100 },
  );
  await page.keyboard.up("Space");
}
function launch() {
  return chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--mute-audio", "--disable-speech-api"],
  });
}
async function main() {
  const browser = await launch();
  let failed = 0;
  let passed = 0;
  async function check(name, opt, fn) {
    if (value("--match") && !name.includes(value("--match"))) return;
    const errors = [];
    const [width, height] = opt.size || [1152, 648];
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: !!opt.touch,
      deviceScaleFactor: opt.touch ? 2 : 1,
    });
    try {
      const test = await setup(page, opt, errors);
      await fn(test);
      assert.deepEqual(errors, []);
      passed++;
      console.log("PASS", name);
    } catch (err) {
      failed++;
      console.error("FAIL", name, err.stack, errors.join(", "));
    } finally {
      await page.close();
    }
  }
  try {
    await check("keyboard, pause, key fallback", {}, keyboard);
    await check("keyboard stage selection", {}, async ({ page, read }) => {
      await page.keyboard.press("l");
      assert.equal((await read()).mode, "map");
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("Enter");
      const started = await read();
      assert.equal(started.mode, "play");
      assert.equal(started.level, 1);
      assert.equal((await read(400)).p.x, started.p.x);
    });
    await check("real-time animation and movement", { live: true }, realtime);
    await check("same-origin frame", { embed: "same" }, frames);
    await check("plain cross-origin frame", { embed: "plain" }, frames);
    await check("cross-origin frame", { embed: "cross" }, frames);
    await check("opaque frame", { embed: "opaque" }, async (test) => {
      assert(test.initial.offline);
      await frames(test);
    });
    await check("denied storage", { denied: "access" }, async (test) => {
      assert(test.initial.offline);
      await keyboard(test);
    });
    await check("quota exceeded", { denied: "write" }, async (test) => {
      await test.click("play");
      assert.equal((await test.read()).offline, true);
    });
    await check(
      "migrate previous save",
      {
        seed: {
          ...fresh,
          edition: 3,
          level: 1,
          power: 2,
          checkpoint: 3,
          fastest: [19000],
          flags: [3],
          best: [7],
          taken: [0, 1],
          music: false,
        },
      },
      migration,
    );
    await check("mute and music persistence", {}, settings);
    await check("two on one keyboard", {}, local);
    await check(
      "phone and rotation",
      { size: [375, 812], touch: true },
      touchControls,
    );
    await check(
      "tablet multi-touch",
      { size: [1024, 768], touch: true },
      touchControls,
    );
    await check(
      file
        ? "narrow screen, fire and drop"
        : "Toy preview insets, fire and drop",
      {
        size: [320, 568],
        touch: true,
        preview: true,
        seed: { ...fresh, checkpoint: 1, power: 2 },
      },
      special,
    );
  } finally {
    await browser.close();
  }
  if (failed || !passed) process.exitCode = 1;
}
module.exports = { launch, setup };
if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}
