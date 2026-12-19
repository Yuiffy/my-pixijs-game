// node toy/suirun/verify-rooms.cjs [--game] [path/to/online/server.cjs]
// Uses a throwaway two-file game by default. No writes to the release package.
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const fs = require("node:fs");
const path = require("node:path");

const ts = module.require("typescript");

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

const testRoot = path.resolve(__dirname, "../../tmp/sui-night/lab");
const html =
  '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script id="bridge" src="sdk.js"></script><script src="game.js"></script>';
const game = process.argv.includes("--game");
const supplied = process.argv.slice(2).find((arg) => arg !== "--game");
function makePackage() {
  const source = game && module.require("./build.cjs").bundle(true);
  fs.mkdirSync(testRoot, { recursive: true });
  const dir = fs.mkdtempSync(path.join(testRoot, "rooms-"));
  const box = path.join(dir, "box");
  fs.mkdirSync(path.join(box, "assets"), { recursive: true });
  fs.mkdirSync(path.join(dir, "ws"));
  fs.copyFileSync(
    require.resolve("next/dist/compiled/ws"),
    path.join(dir, "ws/index.js"),
  );
  fs.copyFileSync(
    require.resolve("next/dist/compiled/ws/package.json"),
    path.join(dir, "ws/package.json"),
  );
  fs.copyFileSync(
    path.join(__dirname, "server.cjs"),
    path.join(dir, "server.cjs"),
  );
  if (game) {
    fs.copyFileSync(path.join(__dirname, "index.html"), path.join(box, "index.html"));
    fs.writeFileSync(path.join(box, "game.js"), source);
    for (const name of fs.readdirSync(path.join(__dirname, "assets"))) {
      if (/\.(webp|mp3|m4a|wav|ogg)$/.test(name)) {
        fs.copyFileSync(path.join(__dirname, "assets", name), path.join(box, "assets", name));
      }
    }
    return dir;
  }
  fs.writeFileSync(path.join(box, "index.html"), html);
  for (const file of [
    "game.js",
    "sui.png",
    "extra.png",
    "assets/test-sheet.webp",
    "assets/clip.mp3",
    "assets/source.js",
    "assets/notes.txt",
  ]) {
    fs.writeFileSync(path.join(box, file), file);
  }
  return dir;
}
function client(file) {
  const src = fs.readFileSync(path.join(__dirname, `${file}.ts`), "utf8");
  const compiled = ts.transpileModule(src, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.CommonJS,
      removeComments: true,
    },
  }).outputText;
  if (file === "network-stub") assert.doesNotMatch(compiled, /WebSocket|wss?:|location|require\(/);
  return `((exports)=>{${compiled}\nreturn exports.createLink()})({})`;
}
async function checkAssets(url) {
  const page = await fetch(url);
  assert.equal(page.status, 200);
  if (!supplied && !game) {
    assert.match(await page.text(), /suirun-rooms/);
    const expected = [
      ["sui.png", "image/png"],
      ["assets/test-sheet.webp", "image/webp"],
      ["assets/clip.mp3", "audio/mpeg"],
    ];
    await Promise.all(expected.map(async ([name, type]) => {
      const res = await fetch(`${url + name}?v=4`);
      assert.equal(res.headers.get("content-type"), type);
      assert.equal(await res.text(), name);
    }));
    const excluded = [
      "extra.png",
      "server.cjs",
      "assets/notes.txt",
      "assets/source.js",
      "assets/",
      "ws/index.js",
    ];
    await Promise.all(excluded.map(async (file) => {
      assert.equal((await fetch(url + file)).status, 404);
    }));
  } else {
    await page.arrayBuffer();
  }
  const head = await fetch(`${url}game.js`, { method: "HEAD" });
  assert.match(head.headers.get("content-type"), /javascript/);
  assert.equal(head.headers.get("x-content-type-options"), "nosniff");
  assert.equal(await head.text(), "");
}
async function checkLegacy(page) {
  const result = await page.evaluate(async () => {
    const base = `${window.location.origin.replace(/^http/, "ws")}/rooms/`;
    const trace = [];
    const take = (socket) => new Promise((resolve, reject) => {
        const deadline = setTimeout(
          () => reject(
              new Error(
                `Missing legacy frame after ${ 
                  JSON.stringify(trace) 
                  } state ${ 
                  socket.readyState}`,
              ),
            ),
          2400,
        );
        socket.onmessage = (event) => {
          clearTimeout(deadline);
          trace.push(event.data);
          resolve(event.data);
        };
      });
    const host = new WebSocket(`${base}new`);
    const code = (await take(host)).slice(5);
    const guest = new WebSocket(base + code);
    const ready = await Promise.all([take(host), take(guest)]);
    host.send("[1,[2,3.5,-1]]");
    const snapshot = await take(guest);
    guest.send("7");
    const keys = await take(host);
    guest.close();
    const left = await take(host);
    host.close();
    return [...ready, snapshot, keys, left];
  });
  assert.deepEqual(result, ["ready", "ready", "[1,[2,3.5,-1]]", "7", "left"]);
}
async function checkLink(browser, url) {
  const errors = [];
  const script =
    `window.link=${ 
    client("network") 
    };window.offline=${ 
    client("network-stub") 
    };`;
  async function open() {
    const p = await browser.newPage();
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") {
        console.error(m.text());
        errors.push(m.text());
      }
    });
    await p.addInitScript(() => {
      Element.prototype.requestPointerLock = () => {};
      document.exitPointerLock = () => {};
      if (window.speechSynthesis) speechSynthesis.speak = () => {};
    });
    // Navigate to the real local document so the page has a LAN origin.
    // Replace only its client script for transport-level tests.
    await p.route(`${url}game.js`, (route) => route.fulfill({ contentType: "text/javascript", body: script }),);
    await p.goto(url);
    assert(
      await p.evaluate(
        () => window.link.available && !window.offline.available,
      ),
    );
    return p;
  }
  const wait = (p, key, value) => p.waitForFunction(([k, v]) => window.link[k] === v, [key, value], {
      timeout: 3800,
    });
  const host = await open();
  const guest = await open();
  await checkLegacy(host);
  const inputs = [];
  host.on("websocket", (ws) => ws.on("framereceived", (f) => inputs.push(f.payload)),);
  const frames = [];
  guest.on("websocket", (ws) => ws.on("framereceived", (f) => frames.push(f.payload)),);
  await guest.evaluate(() => window.link.connect("123"));
  await wait(guest, "role", "off");
  await host.evaluate(() => window.link.connect());
  await host.waitForFunction(() => /^\d{6}$/.test(window.link.code), null, {
    timeout: 3400,
  });
  const code = await host.evaluate(() => window.link.code);
  async function join(p) {
    await p.evaluate((n) => window.link.connect(n), code);
    await wait(p, "ready", true);
    await wait(host, "ready", true);
  }
  await join(guest);
  const third = await open();
  await third.evaluate((n) => window.link.connect(n), code);
  await wait(third, "role", "off");
  assert(await third.evaluate(() => window.link.notice.length > 0));
  await guest.evaluate(() => window.link.sendKeys(15));
  await wait(host, "keys", 15);
  await guest.evaluate(() => window.link.sendKeys(0));
  await wait(host, "keys", 0);
  await guest.evaluate(() => {
    window.link.sendKeys(4);
    window.link.sendKeys(0);
    window.link.sendKeys(16);
    window.link.sendKeys(-1);
  });
  await host.waitForTimeout(160);
  assert.deepEqual(inputs.slice(-2), ["4", "0"]);
  await guest.evaluate(() => window.link.sendKeys(10));
  await wait(host, "keys", 10);
  await wait(host, "keys", 0);
  const snap = JSON.stringify({
    stage: 1,
    guest: { x: 124.5, y: 80 },
    story: "一袋牛轧糖",
    items: Array(10000).fill(0),
  });
  await host.evaluate((s) => window.link.sendState(s), snap);
  await wait(guest, "latest", snap);
  await guest.evaluate(() => {
    window.link.latest = "";
  });
  const before = frames.length;
  const duration = await host.evaluate(async () => {
    const start = performance.now();
    let i = 0;
    await new Promise((resolve) => {
      const id = setInterval(() => {
        window.link.sendState(JSON.stringify({ x: i++ }));
        if (performance.now() - start >= 1100) {
          clearInterval(id);
          resolve();
        }
      }, 7);
    });
    window.link.sendState('{"done":true}');
    return performance.now() - start;
  });
  await wait(guest, "latest", '{"done":true}');
  const sent = frames.length - before;
  assert(
    sent >= 6 && sent <= Math.ceil((duration * 24) / 1000) + 2,
    `24 Hz frames: ${sent}`,
  );
  await guest.evaluate(() => window.link.sendKeys(7));
  await wait(host, "keys", 7);
  await guest.close();
  await wait(host, "ready", false);
  await wait(host, "keys", 0);
  await wait(host, "role", "host");
  await wait(host, "code", code);
  await join(third);
  await wait(third, "latest", "");
  await host.evaluate(() => window.link.sendState('{"paused":true}'));
  await wait(third, "latest", '{"paused":true}');
  await third.evaluate(() => window.link.leave());
  await wait(host, "ready", false);
  await join(third);
  await host.evaluate(() => window.link.leave());
  await wait(third, "role", "off");
  await wait(third, "latest", "");
  await wait(host, "code", "");
  await third.evaluate((n) => window.link.connect(n), code);
  await wait(third, "role", "off");
  assert.deepEqual(errors, []);
  console.log(
    `PASS legacy arrays, V4 host state, 4-bit controls, tap buffering, stale keys, room limits, reconnect, offline stub and 24 Hz (${ 
      sent 
      } frames)`,
  );
}
(async () => {
  const pack = supplied ? undefined : makePackage();
  const script = supplied || path.join(pack, "server.cjs");
  const server = spawn(process.execPath, [script], {
    env: { ...process.env, PORT: "0" },
    windowsHide: true,
  });
  let browser;
  try {
    server.stderr.pipe(process.stderr);
    const url = await new Promise((resolve, reject) => {
      const deadline = setTimeout(
        () => reject(new Error("Server did not start")),
        6000,
      );
      deadline.unref();
      server.once("error", reject);
      server.once("exit", () => reject(new Error("Server exited")));
      server.stdout.on("data", (data) => {
        const match = String(data).match(/http:\/\/127\.0\.0\.1:\d+\//);
        if (match) {
          clearTimeout(deadline);
          resolve(match[0]);
        }
      });
    });
    await checkAssets(url);
    browser = await chromium.launch({
      channel: "chrome",
      headless: true,
      args: ["--mute-audio", "--disable-speech-api"],
    });
    await checkLink(browser, url);
    if (game) await module.require("./test/duo.cjs")(browser, url);
  } finally {
    await browser?.close();
    if (server.exitCode === null && server.signalCode === null) {
      const exited = once(server, "exit");
      server.kill();
      await exited;
    }
    if (pack) {
      assert.equal(
        path.dirname(fs.realpathSync(pack)),
        fs.realpathSync(testRoot),
      );
      assert.match(path.basename(pack), /^rooms-[a-zA-Z0-9]+$/);
      fs.rmSync(pack, { recursive: true });
    }
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
