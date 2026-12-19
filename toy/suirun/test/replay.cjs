// node toy/suirun/test/replay.cjs [1-2 ...] [--trace] [--right]
// node toy/suirun/test/replay.cjs --file output/suirun/play.html --size 375x812
// node toy/suirun/test/replay.cjs --touch --size 844x390
// node toy/suirun/test/replay.cjs --campaign [--touch] [--file output/suirun/play.html]
// node toy/suirun/test/replay.cjs --pair [--campaign]
const assert = require("node:assert/strict");
const { parseArgs } = require("node:util");
const { launch, setup } = require("../verify-input.cjs");
const { hz, routes, wing } = require("./rides.json");

const args = process.argv.slice(2);
if (args.at(-1) === "--file") args.push("output/suirun/play.html");
const { values, positionals } = parseArgs({
  args,
  allowPositionals: true,
  options: {
    file: { type: "string" },
    size: { type: "string", default: "960x540" },
    trace: { type: "boolean" },
    right: { type: "boolean" },
    touch: { type: "boolean" },
    campaign: { type: "boolean" },
    pair: { type: "boolean" },
  },
});
const [width, height] = values.size.split("x").map(Number);
const keys = ["ArrowLeft", "ArrowRight", "Space", "KeyJ", "ArrowDown", "KeyE", "ArrowUp"];
const names = positionals.length ? positionals : Object.keys(routes);

// Input changes, simulation steps and individual cases must stay in order.
function sequence(items, fn) {
  return items.reduce((before, item) => before.then(() => fn(item)), Promise.resolve());
}

function keyboard(page, bindings = keys) {
  let held = [];
  return async (mask) => {
    // ArrowUp already produces both UP (64) and JUMP (4).
    if (mask >= 64) assert(Math.floor(mask / 4) % 2, "Unplayable UP without JUMP");
    const next = bindings.filter((_, i) => !(i === 2 && mask >= 64) && Math.floor(mask / 2 ** i) % 2);
    await sequence(held.filter((k) => !next.includes(k)), (k) => page.keyboard.up(k));
    await sequence(next.filter((k) => !held.includes(k)), (k) => page.keyboard.down(k));
    held = next;
  };
}

// Player two flies alternately in both directions, dips and glides. Keep
// their input clock independent of player one's keyboard or touch changes.
function partner(page, read) {
  const change = keyboard(page, ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"]);
  let index = 0;
  let left = 0;
  async function advance(count) {
    if (!left) {
      const [duration, mask] = wing[index];
      await change(mask);
      index = (index + 1) % wing.length;
      left = duration;
    }
    const n = Math.min(count, left);
    left -= n;
    const state = await read((n * 1000) / hz);
    return count > n ? advance(count - n) : state;
  }
  return { advance, release: () => change(0) };
}

function touch(points) {
  const buttons = ["left", "right", "jump", "fire", "down"];
  let active = false;
  return async (mask, state) => {
    if (active) await points("touchEnd");
    // Every tube also supports the downward arrow on phones.
    let input = mask;
    if (mask === 68) {
      assert(state.underground, "UP can only be remapped at a tube exit");
      input = 16;
    }
    assert(input < 32, "No matching touch control");
    const next = buttons.filter((_, i) => Math.floor(input / 2 ** i) % 2);
    if (next.includes("fire")) assert.equal(state.power, 2, "Fire not available");
    if (next.length) await points("touchStart", next);
    active = next.length > 0;
  };
}

function levelOf(name) {
  const [chapter, stage] = name.split("-").map(Number);
  return (chapter - 1) * 4 + stage - 1;
}

// Boosts persist between levels. Some item freezes disappear, so a few
// actions need shorter holds in a campaign. The key sequence stays the same.
async function run(page, io, name, onlyRight, previous) {
  const tape = routes[name];
  assert(tape, `No recording for ${name}`);
  const level = levelOf(name);
  const carry = values.pair ? tape[values.campaign ? "together" : "pair"] : values.campaign && tape.carry;
  const { read, click, points } = io;
  let tick = 0;
  try {
    if (values.pair && !previous) {
      await click("team");
      await click("local");
    } else if (values.touch) await click(previous ? "next" : "play");
    else await page.keyboard.press("Enter");
    let state = await read();
    assert.equal(state.level, level);
    assert.equal(state.mode, "play");
    if (previous) assert.equal(state.power, previous.power);
    if (values.pair) assert.equal(state.team, "local");
    const other = values.pair && partner(page, read);
    const local = ["KeyA", "KeyD", "Space", "KeyJ", "KeyS", "KeyE", "KeyW"];
    const change = values.touch ? touch(points) : keyboard(page, values.pair ? local : keys);
    const route = onlyRight ? [[hz * 60, 2]] : tape.rle;
    let index = 0;
    await sequence(route, async ([duration, mask]) => {
      const count = carry ? carry.holds[index] ?? duration : duration;
      index++;
      assert(Number.isSafeInteger(count) && count > 0);
      assert(Number.isSafeInteger(mask) && mask >= 0 && mask < 128);
      await change(mask, state);
      tick += count;
      state = await (other ? other.advance(count) : read((count * 1000) / hz));
      if (values.trace) {
        const { p, phase, coins, fruit, falls } = state;
        console.log(name, tick, mask, phase, Math.round(p.x), Math.round(p.y), coins, fruit, falls);
      }
    });
    await change(0);
    if (other) await other.release();
    if (onlyRight) {
      assert.equal(state.mode, "play", "Holding right should not win");
      assert(!["post", "celebrate", "finish"].includes(state.phase));
      console.log("PASS", name, "right only stopped at checkpoint", state.cp);
      return;
    }
    assert.equal(state.mode, "win");
    assert.equal(state.phase, "finish");
    assert.equal(tick, carry ? carry.ticks : tape.ticks);
    const { falls, fruit, hasLetter, flagGrade, coins, total, power, hp, score, cp } = state;
    const bonus = state.save.awards[level];
    const actual = { falls, fruit, hasLetter, flagGrade, coins, total, power, hp, score, cp, bonus };
    assert.deepEqual(actual, carry ? { ...tape.end, score: carry.score } : tape.end);
    if (tape.complete) {
      assert.equal(falls, 0);
      assert.equal(fruit, 7);
      assert(hasLetter);
      assert.equal(flagGrade, 3);
      assert.equal(coins, total);
    }
    if (values.campaign) {
      const s = state.save;
      assert.equal(s.open, Math.min(31, Math.max(3, level + 1)));
      assert.equal(s.won, level === 31);
      assert(s.finished[level] && s.clean[level] && s.postcards[level]);
      assert.equal(s.flags[level], flagGrade);
      assert.equal(s.best[level], fruit);
    }
    console.log("PASS", name, tick, "ticks", `${coins}/${total}`, "coins", score, "pts");
    return state;
  } catch (error) {
    console.error("FAIL", name, "at tick", tick);
    throw error;
  }
}

// Every check owns a fresh Chrome context. Only the campaign reuses its local
// save across levels, starting with the four initially unlocked stages.
async function check(browser, stages, onlyRight = false) {
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: !!values.touch,
    deviceScaleFactor: values.touch ? 2 : 1,
  });
  const errors = [];
  try {
    const seed = { edition: 4, level: levelOf(stages[0]), open: values.campaign ? 3 : 31, checkpoint: 0, mute: true };
    const io = await setup(page, { seed, touch: values.touch }, errors);
    let previous;
    await sequence(stages, async (name) => {
      previous = await run(page, io, name, onlyRight, previous);
      assert.deepEqual(errors, []);
    });
    if (values.campaign && previous.save.won) {
      if (values.touch) await io.click("next");
      else await page.keyboard.press("Enter");
      assert.equal((await io.read()).mode, "ending");
      assert.deepEqual(errors, []);
      console.log("PASS continuous campaign ending");
    }
  } catch (error) {
    console.error(errors.join("\n"), error);
    process.exitCode = 1;
  } finally {
    await page.close();
  }
}

async function main() {
  assert(names.length && hz === 120);
  if (values.campaign) assert(!positionals.length && !values.right, "Campaign runs the entire main route");
  if (values.pair) assert(!values.right, "Right-only checks require a single player");
  const browser = await launch();
  try {
    if (values.campaign) {
      const stages = names.filter((name) => routes[name].carry).sort((a, b) => levelOf(a) - levelOf(b));
      stages.forEach((name, i) => assert.equal(levelOf(name), i));
      await check(browser, stages);
      return;
    }
    await sequence(names, async (name) => {
      await check(browser, [name]);
      if (values.right && routes[name].complete) await check(browser, [name], true);
    });
  } finally {
    await browser.close();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
