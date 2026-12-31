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
      export { encodeSlot, commitSlot } from "./saveSlot";
      export { bookmark } from "./restart";
      export { nightAt } from "./chapterDesk";
      export { shifts, shiftDisplay, banquetTables, clear, dist, gates } from "./plan";
      export { streetTurn, supperPoint, seesTable } from "./underOneUmbrella";
      export { audio } from "./audio";
      export { extraHUD } from "./sideHud";
      export { dreamHUD } from "./storyHud";
      export { chargeOrigin, datePlan, meetingPaths } from "./datePlan";
      export { shutters } from "./lastFlight";
      export { framePace } from "./framePace";
      export { enterYears } from "./pressureYears";
      export { firstHoliday, familyText, replayHomecoming } from "./homecoming";`,
  },
  platform: "node",
  format: "cjs",
  bundle: true,
  write: false,
}).outputFiles[0].text;
require("./reload-check.cjs")(script);
require("./audio-check.cjs")(script);

const box = { exports: {} };
const storage = new Map();
let tick;
let clock = 0;
const visibility = {
  hidden: false,
  body: { dataset: {} },
  getElementById: () => ({ textContent: "" }),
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

// One live hall owns the moving door in the shared collision map.
require("./hall-steps-check.cjs")({
  game: new Play(),
  nightAt: box.exports.nightAt,
  write: data => storage.set(slot, JSON.stringify(data)),
});
require("./bookmark-check.cjs")({ read, city, ...box.exports });
require("./before-upgrade-check.cjs")({ read, firstHoliday });
require("./hours-reply-check.cjs")({ read, city, firstHoliday });
require("./ring-return-check.cjs")({ read, firstHoliday });
require("./bank-check.cjs")({ read, city });
require("./signature-check.cjs")({ read, city });
require("./quote-check.cjs")({ read, city });
require("./lin-replay-check.cjs")({ read, city });
require("./date-return-check.cjs")({ read, city, visibility, ...box.exports });
require("./farewell-check.cjs")({ read, city, ...box.exports });
require("./corridor-hints-check.cjs")({ read, city, visibility, ...box.exports });
require("./storage-check.cjs")(script, city);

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
// The first bell can be hit while standing exactly on a patrol anchor.
for (const [x, z, yaw, phase] of [[0, 91.5, 0, 1], [-1.3, 92, 0.46, 1], [0, 100, Math.PI, 0]]) {
  const p = read(city(4));
  Object.assign(p, { x, z, yaw, pitch: 0 });
  p.toss();
  waitHere(p, 44);
  const h = p.hunter;
  assert.equal(p.echoes.phase, phase, `Coin launched from ${[x, z, yaw]}`);
  if (!phase) {
    assert.equal(h.state, "idle", "A wall shields the brass bell on its far side");
    continue;
  }
  assert.equal(h.state, "listen");
  assert(h.listening > 0.68 && h.locked > h.grace);
  assert(box.exports.clear(h.x, h.z, 0.21));
  assert(box.exports.dist(h, p) > 8);
  waitHere(p, 193);
  assert.equal(p.mode, "play");
  assert(h.stride > 0.6, "After turning to listen, he must really walk");
}
for (const [stage, z, x, sign, speed] of [[7, 146, 0, 1, 60], [4, 89, -14, 1, 30], [4, 112, 0, -1, 120]]) {
  const p = read(city(stage));
  const h = p.hunter;
  p.echoes.phase = 2;
  p.echoes.open = [true, true];
  h.wake(stage, 0);
  Object.assign(h, { state: "pursue", x, z: z + 0.59 * sign, yaw: sign > 0 ? Math.PI : 0 });
  Object.assign(p, { x, z: z - 0.14 * sign });
  p.tick(1 / speed);
  assert(h.present(p.region) && h.outside && p.warning > 0.75);
  assert.equal(h.state, "search");
  assert.equal(p.mode, "play");
  p.z = z + 0.04 * sign;
  p.tick(1 / speed);
  assert.equal(p.mode, "play", "No untelegraphed death in the first frame back inside");
  p.z = z - sign;
  for (let i = 0; i < speed * 2; i++) p.tick(1 / speed);
  assert.equal(p.mode, "play");
  assert(h.present(p.region) && p.hunter === h);
  assert((h.z - z) * sign > 1.8, `There must be room to come back in at ${z}`);
  assert(!h.present(0));
}
console.log("Patrol, listening, wall occlusion and three live doorways passed");
// Resolve the same hints as the live HUD, without WebGL or audio.
function portraitHint(p) {
  const hints = { help: "", info: "", watching: false };
  extraHUD(p, () => {}, hints);
  return hints.help.includes("婚照");
}
// Re-enter the canteen after the badge, or after opening the exit by hand.
// Both routes turn off the reader. Keep the corridor marker, not a dead errand.
for (const done of ["badge", "exit", "both", "none"]) {
  const p = read(city(5));
  Object.assign(p, { x: -17, z: 125.29, listening: true });
  p.clock += 0.25;
  p.side.fed = true;
  p.side.visit.office = done === "badge" || done === "both";
  p.echoes.open[0] = done === "exit" || done === "both";
  const hints = { help: "" };
  const signs = [];
  extraHUD(p, (q, y, icon, name) => signs.push(name), hints);
  assert.equal(hints.help.includes("打卡"), done === "none");
  assert(signs.length > 0);
}
function atEntrance(p, expectCue) {
  assert.equal(p.region, 6);
  const checkpoint = storage.get(slot);
  assert(!portraitHint(p));
  p.listening = true;
  waitHere(p, 4);
  assert(!portraitHint(p), "a tap should only catch the edges");
  assert.equal(p.showCoinArc, false, "the coin guide must not draw across faces on the easel");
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
    assert(p.showCoinArc, "turning away should restore the throw guide");
    p.story.phone = true;
    assert(!p.showCoinArc, "the phone blocks throwing");
    p.story.phone = false;
    p.yaw = yaw;
    p.pitch = -1.23;
    assert(!portraitHint(p));
    assert(p.showCoinArc, "aiming at the floor should still work");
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
    for (const [yaw, key] of [[0, "KeyW"], [Math.PI, "KeyS"], [Math.PI * 0.5, "KeyD"]]) {
      Object.assign(p, { x: -1.9, z: 2.74, yaw });
      p.keys.add("ShiftLeft");
      p.keys.add(key);
      waitHere(p, 101);
      assert.equal(p.lab?.sheet, "held");
      assert.equal(p.lab.near(p), "door");
      assert.equal(p.lab.leaving, 0);
      p.keys.clear();
    }
    p.yaw = 0;
    if (hang) {
      p.x = 2.31;
      p.z = 2.4;
      p.lab.use(p);
      p = read();
      assert.equal(p.lab.sheet, "hung");
      const sounds = [];
      const audio = p.sound;
      p.sound = id => sounds.push(id);
      for (let frame = 0; frame < 390; frame++) {
        waitHere(p, 1);
        assert.equal(p.lab.light, 1, "A dry print should not develop again on reload");
      }
      p.sound = audio;
      assert(!sounds.some(id => ["dockHorn", "answerTea", "cafeKnock"].includes(id)));
    }
  }
  p.x = -2.38;
  p.z = 3.27;
  p.lab.use(p);
  waitHere(p, 62);
  assert.equal(p.lab, null);
  const entranceSounds = [];
  p.sound = (id, pos) => { if (id === "reelTooth") entranceSounds.push(pos); };
  atEntrance(p, hang);
  assert.equal(p.side.visit.glint, 0);
  waitHere(p, 66);
  assert.equal(p.side.visit.glint > 0.8, hang);
  waitHere(p, 95);
  assert.equal(p.side.visit.glint, 0);
  assert.equal(entranceSounds.length, Number(hang));
  if (hang) assert.equal(entranceSounds[0].z, 132.51);
  p = read();
  p.sound = id => assert.notEqual(id, "reelTooth", "A reload is not a second entrance");
  waitHere(p, 91);
  assert.equal(p.side.visit.glint, 0);
  assert.equal(p.lab, null);
  assert.equal(p.keptPrint, hang);
  atEntrance(p, hang);
  assert.equal(p.stage, 6);
  assert.deepEqual(log(p), ["spoke", "sat"]);
  assert(p.items.has(3) && p.echoes.open[0] && !p.echoes.open[1]);
  Object.assign(p, { x: -0.53, z: 130.997, yaw: -0.73, pitch: -0.11 });
  assert.equal(p.nearby?.activity === "portrait", hang);
  assert.equal(p.side.visit.readingPortrait(p), hang);
  if (hang) {
    const readRoster = (guest) => {
      const hints = { help: "" };
      extraHUD(guest, () => assert.fail("No errands over the roster"), hints);
      return hints.help;
    };
    p.listening = true;
    waitHere(p, 16);
    p.use();
    waitHere(p, 14);
    assert(p.side.visit.turning > 0);
    assert.equal(readRoster(p), "");
    const savedFlip = storage.get(slot);
    const signed = read();
    assert(signed.keptPrint && signed.side.visit.excused && !signed.lab);
    atEntrance(signed, false);
    assert(!signed.side.occupies(1, 0) && signed.side.occupies(1, 1) && !signed.side.occupies(1, 2));
    assert.deepEqual(log(signed), ["spoke", "sat"]);
    Object.assign(signed, { x: p.x, z: p.z, yaw: p.yaw, pitch: p.pitch, listening: true });
    waitHere(signed, 16);
    assert.equal(signed.side.visit.turning, 0);
    assert.match(readRoster(signed), /19:30.*过江.*周宁/);
    signed.yaw += Math.PI;
    assert(!signed.side.visit.readingPortrait(signed));
    const away = { help: "" };
    extraHUD(signed, () => {}, away);
    assert.match(away.help, /读卡器/);
    assert.equal(storage.get(slot), savedFlip);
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
// Streaming a chapter can take much longer on a software renderer. Only
// repeated stalls in actual play may downsize, and recovery is gradual.
pace.change();
ready = false;
pump(30, 211);
ready = true;
pump(2, 220);
pump(35, 1000 / 60);
assert.equal(pace.renderScale, 1);
pump(5, 140);
assert.equal(pace.renderScale, 0.75);
pump(8, 140);
assert.equal(pace.renderScale, 0.55);
pump(570, 1000 / 60);
assert.equal(pace.renderScale, 0.55);
pump(45, 1000 / 60);
assert.equal(pace.renderScale, 0.75);
pump(920, 1000 / 60);
assert.equal(pace.renderScale, 1);
assert.equal(pace.cap, 30);
pace.change();
assert.equal(pace.cap, 60);
// Long uploads are not gameplay, nor are two isolated shader stalls
// enough to lower the image quality. Real backpressure skips one resize
// and then uses the same gradual recovery at either chosen frame rate.
for (const cap of [30, 60]) {
  if (pace.cap !== cap) pace.change();
  pace.reset();
  ready = false;
  pump(4, 850);
  ready = true;
  pump(2, 700);
  assert.equal(pace.renderScale, 1);
  pump(70, 1000 / 60);
  pump(2, 700);
  assert.equal(pace.renderScale, 1);
  pump(1, 700);
  assert.equal(pace.renderScale, 0.55);
  assert.equal(pace.snapshot().target, 30);
  assert.equal(pace.cap, cap);
  assert.equal(storage.get("echo.fps"), String(cap));
  pump(640, 1000 / 60);
  assert.equal(pace.renderScale, 0.75);
  pump(930, 1000 / 60);
  assert.equal(pace.renderScale, 1);
  // Give the 60 Hz probe and its full-resolution cooldown time to finish
  // before feeding a separate series of stalls to the same scheduler.
  pump(3000, 1000 / 60);
  assert.equal(pace.snapshot().target, cap);
}
// Widely separated stalls must not accumulate a minute of backoff.
// A brief rebound still gets the longer cooldown on the next attempt.
for (const cap of [60, 30]) {
  if (pace.cap !== cap) pace.change();
  for (let i = 0; i < 3; i++) {
    pump(44, 145);
    assert.equal(pace.renderScale, 0.55);
    pump(1600, 1000 / 60);
    assert.equal(pace.renderScale, 1);
    if (i < 2) pump(5100, 1000 / 60);
  }
  pump(44, 145);
  pump(1600, 1000 / 60);
  assert.equal(pace.renderScale, 0.75);
}
pace.change();
visibility.hidden = true;
pace.sync();
assert.equal(tick, null);
visibility.hidden = false;
pace.sync();
active = false;
pace.sync();
assert.equal(tick, null);
// A chapter jump or an older save can have an album without any voices.
// The text must stay reachable and must never act like a replayable call.
for (const stage of [4, 5, 6, 7]) {
  for (const photo of [false, true]) {
    for (const messages of [[], ["one"], ["one", "two", "msg"]]) {
      const save = city(stage, {
        walk: { seen: true, photo },
        homecoming: { past: ["spoke", "sat"] },
      });
      save.dream.messages = messages;
      const g = read(save);
      const s = g.story;
      const expected = familyText(g);
      assert(expected);
      const copy = JSON.stringify(s.snapshot());
      s.togglePhone(g);
      if (messages.includes("msg")) {
        assert.equal(g.walk.album, 0);
        s.togglePhone(g);
        s.togglePhone(g);
      }
      const count = photo ? 2 : 1;
      assert.equal(g.walk.album, count);
      s.switchInbox(g);
      assert.equal(g.walk.album, 0);
      assert.equal(s.lastTextSeen, expected[2]);
      assert.equal(s.selected, messages[messages.length - 1]);
      assert(!s.canEcho);
      s.switchInbox(g);
      assert.equal(g.walk.album, count);
      if (photo) s.scroll(1, g);
      assert.equal(g.walk.album, 1);
      s.scroll(1, g);
      assert.equal(g.walk.album, 0);
      s.scroll(20, g);
      assert.equal(s.phoneScroll, Math.max(0, messages.length - 1));
      s.switchInbox(g);
      assert.equal(g.walk.album, 1);
      s.togglePhone(g);
      s.switchInbox(g);
      assert.equal(g.walk.album, 0);
      assert.equal(JSON.stringify(s.snapshot()), copy);
    }
  }
}
const silent = read(city(2, { homecoming: { past: ["away"] } }));
silent.story.messages = [];
silent.story.togglePhone(silent);
silent.story.switchInbox(silent);
silent.story.scroll(1, silent);
assert.equal(silent.walk.album, 1);
assert.equal(silent.story.lastTextSeen, "");

require("./keepsakes-check.cjs")({ read, city });
require("./turnstiles-check.cjs")({ read, city });
require("./tea-return-check.cjs")({ read, city });
require("./walk-reply-check.cjs")({ read, city, ...box.exports });
require("./rain-check.cjs")({ read, city, ...box.exports });
require("./wharf-aisle-check.cjs")({ read, nightAt: box.exports.nightAt });
require("./crossing-input-check.cjs")({ read, city });
require("./old-door-check.cjs")({ read, city });
require("./door-check.cjs")({ read, city });

const { shifts, shiftDisplay, banquetTables } = box.exports;

require("./wedding-check.cjs")({ read, city, shifts, shiftDisplay, banquetTables });
require("./shift-route-check.cjs")({ read, city, ...box.exports });
require("./wedding-memory-check.cjs")({ read, city, shifts });
require("./tracks-check.cjs")({ read, city, waitHere });
require("./wake-check.cjs")({ read, waitHere });

console.log("Homecoming checkpoints, old saves, retries, phone history, delayed footsteps and display pacing passed");
