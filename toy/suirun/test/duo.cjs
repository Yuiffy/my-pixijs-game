// Invoked by verify-rooms.cjs --game after transport tests, on loopback only.
const assert = require("node:assert/strict");

async function player(browser, url, touch, errors) {
  const viewport = touch ? { width: 375, height: 812 } : { width: 960, height: 540 };
  const page = await browser.newPage({ viewport, hasTouch: touch });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.route("**/*", (route) => {
    if (route.request().url().startsWith(url)) return route.continue();
    errors.push(route.request().url());
    return route.abort();
  });
  await page.addInitScript((level) => {
    Element.prototype.requestPointerLock = () => {};
    document.exitPointerLock = () => {};
    if (window.speechSynthesis) window.speechSynthesis.speak = () => {};
    HTMLMediaElement.prototype.play = async () => {};
    localStorage.setItem(
      "sui-sky-mail-v1",
      JSON.stringify({ edition: 4, level, open: 3, mute: true, music: false }),
    );
  }, touch ? 2 : 0);
  await page.goto(url);
  const read = () => page.evaluate(() => JSON.parse(window.render_game_to_text()));
  const wait = (key, value) => page.waitForFunction(
    ([name, target]) => window.render_game_to_text &&
      JSON.parse(window.render_game_to_text())[name] === target,
    [key, value],
    { timeout: 15000 },
  );
  await wait("mode", "menu");
  assert((await read()).online);
  const hit = async (id) => {
    const { mode, controls, W, H } = await read();
    const b = controls.find((v) => v.id === id || v.label === id);
    assert(b, [mode, "lacks", id].join(" "));
    const r = await page.locator("canvas").boundingBox();
    const x = r.x + (r.width * (b.x + b.w / 2)) / W;
    const y = r.y + (r.height * (b.y + b.h / 2)) / H;
    if (touch) await page.touchscreen.tap(x, y);
    else await page.mouse.click(x, y);
  };
  await hit("team");
  return { page, wait, read, hit };
}

module.exports = async function checkGame(browser, url) {
  const errors = [];
  const host = await player(browser, url, false, errors);
  await host.hit("create");
  await host.page.waitForFunction(() => JSON.parse(window.render_game_to_text()).room.length === 6);
  const code = (await host.read()).room;
  async function join() {
    const guest = await player(browser, url, true, errors);
    await guest.hit("join");
    await [...code].reduce((done, digit) => done.then(() => guest.hit(digit)), Promise.resolve());
    await guest.hit("加入");
    await guest.wait("ready", true);
    await host.wait("ready", true);
    return guest;
  }
  const guest = await join();
  await host.hit("together");
  await guest.wait("mode", "play");
  const start = await guest.read();
  assert.equal(start.level, 0);
  assert.equal(start.save.level, 2);
  assert.equal(start.team, "guest");
  assert.equal(await guest.page.locator('[data-key="jump"]').innerText(), "飞");
  assert(!await guest.page.locator('[data-key="down"]').isVisible());
  const controls = await guest.page.context().newCDPSession(guest.page);
  const touchPoints = await Promise.all(["right", "jump"].map(async (name, i) => {
    const box = await guest.page.locator(`button[data-key="${name}"]`).boundingBox();
    return { id: i + 1, x: box.x + box.width / 2, y: box.y + box.height / 2 };
  }));
  await controls.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints });
  await host.page.waitForFunction(
    ({ x, y }) => {
      const { buddy } = JSON.parse(window.render_game_to_text());
      return buddy.x > x + 30 && buddy.y < y - 22;
    },
    start.buddy,
    { timeout: 5500 },
  );
  await controls.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  assert.equal((await host.read()).p.x, start.p.x);
  await host.page.keyboard.down("d");
  await guest.page.waitForFunction(
    (x) => JSON.parse(window.render_game_to_text()).p.x > x + 100,
    start.p.x,
    { timeout: 5500 },
  );
  await host.page.keyboard.up("d");
  await host.page.keyboard.press("Escape");
  await guest.wait("mode", "pause");
  const paused = await host.read();
  assert.equal((await guest.read()).p.x, paused.p.x);
  await host.hit("resume");
  await guest.wait("mode", "play");
  await guest.page.close();
  await host.wait("ready", false);
  await host.wait("mode", "pause");
  assert.equal((await host.read()).room, code);
  const second = await join();
  await second.wait("mode", "pause");
  assert.equal((await second.read()).p.x, (await host.read()).p.x);
  await host.hit("resume");
  await second.wait("mode", "play");
  await host.page.close();
  await second.wait("ready", false);
  await second.wait("mode", "team");
  const last = await second.read();
  assert.equal(last.team, "off");
  assert.equal(last.phase, "idle");
  assert.equal(last.save.level, 2);
  assert.equal(await second.page.evaluate(() => JSON.parse(localStorage.getItem("sui-sky-mail-v1")).level), 2);
  await second.page.close();
  assert.deepEqual(errors, []);
  console.log("PASS desktop host, phone flight, pause, same-room rejoin, host exit and guest save isolation");
};
