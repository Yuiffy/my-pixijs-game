const { createRequire } = require("node:module");

const load = createRequire(__filename);
// Keep the standalone verifier usable from a worktree with a shared
// Playwright install, as well as one with a local node_modules.
const { chromium } = load(process.env.PLAYWRIGHT_MODULE || "playwright");

function silentBrowser() {
  return chromium.launch({
    channel: "chrome",
    args: ["--mute-audio", "--disable-speech-api"],
  });
}

// Each gesture depends on the preceding frame in a single browser tab.
const serial = (entries, visit) => entries.reduce((chain, value, index) => chain.then(() => visit(value, index)), Promise.resolve());

// Install synthetic progress in the new document, before its title reads
// the slot. A subsequent reload without a fixture reads the game's own save.
async function prepareCheckpoint(page) {
  await page.addInitScript(() => {
    const fixture = sessionStorage.getItem("echo-test-fixture");
    if (!fixture || window !== window.top) return;
    sessionStorage.removeItem("echo-test-fixture");
    const { slot, checkpoint } = JSON.parse(fixture);
    // The file player's reload relay may recognize the same fixture as
    // the predecessor of the last case. A new case starts a new night.
    sessionStorage.removeItem(`${slot}.reload`);
    localStorage.setItem(slot, JSON.stringify(checkpoint));
  });
  return data => page.evaluate(checkpoint => {
    const slot = document.body.dataset.preview === "rain" ? "chopsticks.echo.saturday" : "chopsticks.echo.reunion";
    sessionStorage.setItem("echo-test-fixture", JSON.stringify({ slot, checkpoint }));
  }, data);
}

module.exports = { silentBrowser, serial, prepareCheckpoint };
