const { serial } = require("./browser-check.cjs");
const assert = require("node:assert/strict");

// Check the rendered grouping and distances. Text alone doesn't catch
// whitespace collapse, or a correct command hidden by a stale timer.
async function checkAtSize(page, selector, keys, separate, hold = false, overlaps = null) {
  const result = await page.locator(selector).evaluate((el) => {
    const cap = (n) => {
      const { x, y, width, height } = n.getBoundingClientRect();
      return { x, y, width, height, ink: getComputedStyle(n).color, name: n.dataset.key };
    };
    const list = (query) => Array.from(el.querySelectorAll(query), cap);
    const bar = el.querySelector(".key-strip");
    const spoken = el.closest("#years") && document.querySelector("#year-line:not([hidden])");
    const sub = el.closest("#years")
      ? document.querySelector("#year-pages:not([hidden]) #year-ledger") || document.getElementById("year-line")
      : document.getElementById("subtitle");
    return {
      keys: list("kbd"),
      groups: list(".key-action"),
      hold: !!el.querySelector(".key-hold"),
      or: !!el.querySelector(".key-or"),
      bar: bar && cap(bar),
      sub: sub && !sub.hidden && cap(sub),
      ledgerCaption: sub?.id === "year-ledger" && spoken && cap(spoken),
      width: window.innerWidth,
      height: window.innerHeight,
    };
  });
  const info = `${selector} ${JSON.stringify(result)}`;
  assert.deepEqual(
    result.keys.map((k) => k.name),
    keys,
    info,
  );
  assert.equal(result.hold, hold, info);
  assert.equal(result.groups.length, separate ? 2 : 1, info);
  const { bar, sub } = result;
  if (result.ledgerCaption) {
    const c = result.ledgerCaption;
    assert(c.width > 0 && c.height > 0 && c.y >= 0 && c.y + c.height < sub.y, info);
  }
  assert(bar && bar.width && bar.height && bar.y >= 0 && bar.y + bar.height <= result.height + 1, info);
  for (const key of result.keys) {
    assert(key.width >= 20 && key.height >= 20 && key.x >= 0 && key.x + key.width <= result.width, info);
  }
  const mouse = result.keys.find((k) => k.name === "左键");
  const keyboard = result.keys.find((k) => k.name === "E");
  if (mouse && keyboard) assert.notEqual(mouse.ink, keyboard.ink, info);
  const distance = (a, b) => Math.max(b.x - (a.x + a.width), b.y - (a.y + a.height));
  if (separate) {
    const [a, b] = result.groups;
    assert(distance(a, b) >= 7, info);
    assert(distance(result.keys.at(-2), result.keys.at(-1)) >= 27 || b.y > a.y + a.height, info);
  } else if (result.keys.length === 2) {
    assert(result.or && distance(...result.keys) > 17, info);
  }
  if (sub && sub.width && sub.height) {
    const gap = Math.max(distance(sub, bar), distance(bar, sub));
    if (overlaps && gap < -1) {
      overlaps.push({ keys, hold, size: [result.width, result.height], gap, sub, bar });
    } else assert(gap >= -1, info);
  }
}

module.exports = async function checkKeys(page, ...args) {
  await checkAtSize(page, ...args);
  if (!process.env.COMPACT_KEYS) return;
  const normal = page.viewportSize();
  try {
    await serial([[854, 480], [640, 360], [480, 320], [390, 790]], async ([width, height]) => {
      await page.setViewportSize({ width, height });
      await checkAtSize(page, ...args);
    });
  } finally {
    await page.setViewportSize(normal);
    // The verifier pauses requestAnimationFrame. Let Chrome finish its
    // resize (which clears the WebGL buffer), then redraw the same instant.
    await page.evaluate(() => new Promise((resolve) => {
      const observer = new ResizeObserver(() => {
        observer.disconnect();
        window.advanceTime(0);
        resolve();
      });
      observer.observe(document.documentElement);
    }));
  }
};
