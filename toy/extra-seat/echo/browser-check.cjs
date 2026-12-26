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

module.exports = { silentBrowser, serial };
