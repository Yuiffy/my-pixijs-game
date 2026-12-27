// State transitions that cannot all be exercised by one keyboard route.
// Run from the project root with the same esbuild install as date-check.
const assert = require("node:assert/strict");
const { createRequire } = require("node:module");
const path = require("node:path");
const { runInNewContext } = require("node:vm");

const load = createRequire(path.resolve("tmp/seat/package.json"));
const esbuild = load("esbuild");
const script = esbuild.buildSync({
  stdin: {
    resolveDir: __dirname,
    contents: `
      export { Play } from "./play";
      export { extraHUD } from "./sideHud";
      export { framePace } from "./framePace";
      export { enterYears } from "./pressureYears";
      export { firstHoliday, familyText } from "./homecoming";`,
  },
  platform: "node",
  format: "cjs",
  bundle: true,
  write: false,
}).outputFiles[0].text;
const box = { exports: {} };
const storage = new Map();
let tick;
let clock = 0;
const help = { textContent: "" };
const visibility = {
  hidden: false,
  body: { dataset: {} },
  getElementById: id => (id === "help" ? help : { textContent: "" }),
};
runInNewContext(script, {
  module: box,
  exports: box.exports,
  console,
  localStorage: {
    getItem: key => storage.get(key) || null,
    setItem: (key, value) => storage.set(key, value),
  },
  performance: { now: () => clock },
  document: visibility,
  requestAnimationFrame(fn) { assert(!tick); tick = fn; return 1; },
  cancelAnimationFrame() { tick = null; },
});
const { Play, extraHUD, framePace, enterYears, firstHoliday, familyText } = box.exports;
const slot = "chopsticks.echo.reunion";
const city = (stage, extra = {}) => ({
  stage,
  time: 170,
  lost: 3,
  items: [0, 3],
  dream: { chapter: "city", round: 2, met: true, umbrella: true, toasts: [], messages: ["one", "two", "three"] },
  ...extra,
});
function read(save) {
  if (save) storage.set(slot, JSON.stringify(save));
  const p = new Play();
  p.begin(true);
  return p;
}
const log = p => Array.from(p.homecoming.past);
function travel(p) {
  for (let i = 0; p.years.travel && i < 1800; i++) p.tick(1 / 60);
  assert.equal(p.years.travel, 0);
  assert.equal(p.years.time, 0);
}

const start = read(firstHoliday());
assert.equal(start.years.year, 0);
travel(start);
start.returnToCity(["spoke"]);
const august = read();
assert.equal(august.years, null);
assert.equal(august.story.round, 1);
assert.deepEqual(log(august), ["spoke"]);
assert.match(familyText(august)[2], /睡个懒觉/);
const beforeTrip = city(4, {
  homecoming: august.homecoming,
  walk: { seen: true, tea: true, supper: true, photo: true, print: "data:image/jpeg;base64,/9j/dGVzdA==" },
});
const trip = read(beforeTrip);
// The test fixture is one step beyond the station. Start the transition
// with just the history that existed at the platform.
trip.homecoming = august.homecoming;
trip.homeward(1, ["msg", "laterText"]);
assert.equal(trip.years.year, 1);
trip.tick(1 / 60);
const boardAgain = read();
travel(boardAgain);
assert(boardAgain.years.savedPay);
assert.deepEqual(Array.from(boardAgain.story.messages).slice(-2), ["msg", "laterText"]);
boardAgain.returnToCity(["spoke", "sat"]);
const flat = read();
assert.equal(flat.stage, 4);
assert.equal(flat.years, null);
assert.equal(flat.echoes.arrived, -1);
assert.match(familyText(flat)[2], /牙不疼/);
assert.equal(storage.get(slot).split("data:image/jpeg;base64,/9j/dGVzdA==").length, 2);
flat.items.add(8);
flat.stage = 7;
enterYears(flat, { address: 2, past: flat.homecoming.past });
flat.save();
const last = read();
assert.equal(last.years.year, 2);
assert.equal(last.years.address, 2);
last.retryHoliday(1);
assert.equal(last.stage, 4);
assert.equal(last.years.year, 1);
assert(!last.items.has(8));
assert(last.items.has(3));
assert(last.story.messages.includes("laterText"));
assert.deepEqual(log(read()), ["spoke"]);
last.retryHoliday(0);
assert.equal(last.story.round, 1);
assert.equal(last.items.size, 0);
assert.equal(last.years.year, 0);
assert(!last.story.messages.includes("laterText"));
assert.equal(last.homecoming.train, undefined);
assert.deepEqual(log(read()), []);

// The two city checkpoints should remember every combination. Revisiting
// either one discards only outcomes that have yet to happen at that point.
const visits = ["sat", "spoke", "work", "left"];
for (const first of visits) {
  const home = read(firstHoliday());
  travel(home);
  home.returnToCity([first]);
  const back = read();
  back.homeward(0);
  assert.equal(back.years, null);
  assert.equal(back.story.round, 1);
  assert.equal(familyText(back)[0], first === "work" ? "妈" : first === "left" ? "二姨" : "新的朋友");
  for (const second of visits) {
    const change = read(city(4, {
      homecoming: back.homecoming,
      years: { address: 1, past: [first], train: [] },
    }));
    travel(change);
    change.returnToCity([first, second]);
    const street = read();
    street.homeward(1);
    assert.equal(street.years, null);
    assert.equal(street.stage, 4);
    assert.deepEqual(log(street), [first, second]);
    assert.equal(familyText(street)[0], second === "work" ? "妈" : "爸");
    for (const address of [0, 1, 2]) {
      const visit = read(city(7, { homecoming: street.homecoming, years: { address, past: [first, second] } }));
      assert.equal(visit.years.year, 2);
      assert.equal(visit.years.address, address);
      assert.deepEqual(Array.from(visit.years.past), [first, second]);
      visit.retryHoliday(1);
      const rewind = read();
      assert.equal(rewind.years.year, 1);
      assert.deepEqual(log(rewind), [first]);
      rewind.retryHoliday(0);
      assert.deepEqual(log(read()), []);
    }
  }
}

for (const stage of [0, 3, 4, 6, 7]) {
  const p = read(city(stage));
  assert.equal(p.years, null);
  assert.deepEqual(log(p), stage < 4 ? ["away"] : ["away", "away"]);
  assert(p.items.has(3));
}
// One evening fits between the two echo rooms. Save from the middle
// of each action, walk out early and ensure reloading never adds a visit.
function waitHere(p, frames) {
  for (let f = 0; f < frames; f++) p.tick(1 / 60);
}
// Check the hint through the same HUD the player sees, without WebGL or audio.
function portraitHint(p) {
  help.textContent = "";
  extraHUD(p, () => {});
  return help.textContent.includes("婚照");
}
function atEntrance(p, expectCue) {
  assert.equal(p.region, 6);
  const checkpoint = storage.get(slot);
  assert(!portraitHint(p));
  p.listening = true;
  waitHere(p, 4);
  assert(!portraitHint(p), "a tap should only catch the edges");
  waitHere(p, 12);
  assert.equal(portraitHint(p), expectCue, "only recall the portrait while it can be turned");
  if (expectCue) {
    const { x, yaw, pitch } = p;
    p.x = 2.5;
    p.yaw = -0.96;
    assert(!portraitHint(p), "the clue stays at the entrance");
    p.x = x;
    p.yaw = yaw + Math.PI;
    assert(!portraitHint(p));
    p.yaw = yaw;
    p.pitch = -1.23;
    assert(!portraitHint(p));
    p.pitch = pitch;
    p.story.phone = true;
    assert(!portraitHint(p));
    p.story.phone = false;
    assert(portraitHint(p));
  }
  p.listening = false;
  assert(!portraitHint(p));
  assert.equal(storage.get(slot), checkpoint, "listening must not change the save");
}
for (const route of ["river", "station", "own", "held", "leave", "solo"]) {
  const hang = !["held", "leave", "solo"].includes(route);
  const data = city(5, {
    homecoming: { past: ["spoke", "sat"] },
    echoGates: [true, false],
    walk: { seen: true, supper: true, photo: route !== "river", misses: 0, print: route === "own" ? "data:image/jpeg;base64,/9j/test" : undefined },
  });
  if (route === "solo") data.dream.met = false;
  let p = read(data);
  p.z = 128.62;
  waitHere(p, 1);
  assert.equal(p.stage, 6);
  if (route === "solo") { assert.equal(p.lab, null); continue; }
  assert(p.lab);
  p = read();
  assert.deepEqual(log(p), ["spoke", "sat"]);
  if (route !== "leave") {
    assert.equal(p.lab.snapshot(p).paper, route === "held" ? "station" : route);
    p.z = 2.52;
    p.lab.use(p);
    assert(p.lab.seated);
    waitHere(p, 61);
    for (const [i, key] of ["KeyD", "KeyA", "KeyD", "KeyA"].entries()) {
      p.keys.add(key);
      waitHere(p, 87);
      assert.equal(p.lab.passes, i + 1);
      assert.equal(read().lab.passes, i + 1);
      p.keys.clear();
      waitHere(p, 26);
    }
    p.lab.use(p);
    assert.equal(p.lab.sheet, "held");
    p = read();
    assert.equal(p.lab.sheet, "held");
    if (hang) {
      p.x = 2.31;
      p.z = 2.4;
      p.lab.use(p);
      p = read();
      assert.equal(p.lab.sheet, "hung");
    }
  }
  p.x = -2.38;
  p.z = 3.27;
  p.lab.use(p);
  waitHere(p, 62);
  assert.equal(p.lab, null);
  atEntrance(p, hang);
  p = read();
  assert.equal(p.lab, null);
  assert.equal(p.keptPrint, hang);
  atEntrance(p, hang);
  assert.equal(p.stage, 6);
  assert.deepEqual(log(p), ["spoke", "sat"]);
  assert(p.items.has(3) && p.echoes.open[0] && !p.echoes.open[1]);
  Object.assign(p, { x: -0.53, z: 130.997, yaw: -0.73, pitch: -0.11 });
  assert.equal(p.nearby?.activity === "portrait", hang);
  if (hang) {
    p.use();
    const signed = read();
    assert(signed.keptPrint && signed.side.visit.excused && !signed.lab);
    atEntrance(signed, false);
    assert(!signed.side.occupies(1, 0) && signed.side.occupies(1, 1) && !signed.side.occupies(1, 2));
    assert.deepEqual(log(signed), ["spoke", "sat"]);
  }
}
// Never call the player back to a spent or unnecessary alternative.
atEntrance(read(city(6, { keptPrint: true, side: { visit: { helper: 1 } } })), false);
atEntrance(read(city(6, { keptPrint: true, echoGates: [true, true] })), false);
assert(!read(city(5, { side: { visit: { excused: true } }, keptPrint: true })).side.visit.excused);
assert(!read(city(6, { side: { visit: { excused: true } } })).side.visit.excused);
for (const past of [[], ["left"], ["sat", "sat"], ["sat", "sat", "spoke"]]) {
  const old = read(city(7, { years: { address: 1, past } }));
  if (past.length === 3) assert(old.echoes.meal.reconciled);
  else assert.equal(old.years.year, past.length);
  if (past.length < 2) {
    old.returnToCity([...past, "sat"]);
    assert.equal(old.stage, 7);
    assert.equal(old.years, null);
    assert.equal(old.items.size, 2);
    assert.equal(log(read()).length, 2);
  }
}
for (const years of [{ address: 3, past: [] }, { address: 0, past: ["error"] },
  { address: 0, past: ["sat", "sat", "left"] }, { address: 1, past: [] }]) {
  const p = read(city(4, { years }));
  assert.equal(p.years, null);
  assert.deepEqual(log(p), ["away", "away"]);
}
const later = read(city(7, { homecoming: { past: ["sat", "left"] } }));
const saved = storage.get(slot);
later.revisit(1, firstHoliday());
travel(later);
later.returnToCity(["work"]);
assert.match(familyText(later)[2], /锅里/);
assert.equal(storage.get(slot), saved);
later.toTitle();
later.begin(true);
assert.deepEqual(log(later), ["sat", "left"]);

let active = true;
let ready = true;
const pace = framePace(() => active, () => {}, () => ready);
function pump(count, ms) {
  for (let i = 0; i < count; i++) {
    const current = tick;
    tick = null;
    clock += ms;
    current(clock);
  }
}
pace.sync();
for (const hz of [60, 75, 90, 120, 144, 185, 240]) {
  pace.reset();
  const a = pace.snapshot().count;
  pump(hz * 5, 1000 / hz);
  assert(Math.abs(pace.snapshot().count - a - 300) <= 1, `unexpected cadence at ${hz} Hz`);
  assert.equal(pace.snapshot().target, 60);
}
ready = false;
pump(22, 72);
assert.equal(pace.snapshot().target, 60);
ready = true;
pump(1, 100);
pump(60, 1000 / 60);
assert.equal(pace.snapshot().target, 60);
pump(10, 42);
assert.equal(pace.snapshot().target, 30);
assert.equal(pace.cap, 60);
assert(!pace.reduced);
pump(600, 1000 / 60);
assert.equal(pace.snapshot().target, 60);
pace.change();
pump(610, 1000 / 60);
assert.equal(pace.cap, 30);
assert.equal(pace.snapshot().target, 30);
// Both a manual cap and an automatic fallback can encounter contention.
// Loading and a single delayed frame must never trigger a buffer resize.
ready = false;
pump(80, 90);
ready = true;
pump(1, 300);
pump(150, 1000 / 60);
assert(!pace.reduced);
pump(18, 65);
assert(pace.reduced);
pump(770, 1000 / 60);
assert(pace.reduced);
pump(190, 1000 / 60);
assert(!pace.reduced);
assert.equal(pace.cap, 30);
pace.change();
pump(24, 75);
assert(pace.reduced);
assert.equal(pace.snapshot().target, 30);
assert.equal(storage.get("echo.fps"), "60");
pump(940, 1000 / 60);
assert(!pace.reduced);
assert.equal(pace.snapshot().target, 30);
pump(510, 1000 / 60);
assert.equal(pace.snapshot().target, 60);
visibility.hidden = true;
pace.sync();
assert.equal(tick, null);
visibility.hidden = false;
pace.sync();
active = false;
pace.sync();
assert.equal(tick, null);
console.log("Homecoming checkpoints, old saves, retries, phone history and display pacing passed");
