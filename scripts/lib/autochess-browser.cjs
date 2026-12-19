const assert = require("node:assert/strict");
const { join } = require("node:path");
const { chromium } = require(require.resolve(process.env.PLAYWRIGHT_MODULE || "playwright", {
  paths: [__dirname, join(process.env.LOCALAPPDATA || ".", "npm-cache/_npx/9833c18b2d85bc59")],
}));

async function launchChrome(url) {
  const res = await fetch(url);
  assert.ok(res.ok, "Autochess must respond before launching Chrome: " + res.status);
  return chromium.launch({
    channel: "chrome",
    headless: process.env.AUTOCHESS_HEADED !== "1",
    args: ["--mute-audio", "--disable-speech-api"],
  });
}

async function quietPage(browser, errors, options) {
  const page = await browser.newPage(options);
  page.setDefaultTimeout(15000);
  await page.addInitScript(() => {
    if (window.speechSynthesis) window.speechSynthesis.speak = () => {};
    Element.prototype.requestPointerLock = async () => {};
  });
  await page.route(/^https?:\/\/(?:[^/]+\.)?(?:baidu\.com|googlesyndication\.com|doubleclick\.net)\//, route => route.fulfill({ body: "" }));
  await page.route("**/api/record*", route => route.fulfill({ json: {} }));
  await page.route("**/api/autochess-trace*", route => route.fulfill({ json: {} }));
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", msg => { if (msg.type() === "error") errors.push(msg.text()); });
  page.on("response", res => { if (res.status() >= 400) errors.push(res.status() + " " + res.url()); });
  return page;
}

module.exports = { launchChrome, quietPage };

