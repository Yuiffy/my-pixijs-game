// Deterministic playthrough of the three chases, with optional voice replays.
const path = require("node:path");
const assert = require("node:assert/strict");

const { createRequire } = require("node:module");
const { runInNewContext } = require("node:vm");

const load = createRequire(path.resolve("tmp/seat/package.json"));
const esbuild = load("esbuild");
const source = esbuild.buildSync({
  stdin: {
    resolveDir: __dirname,
    contents: `
 import { Play } from "./play";
 import { clear, dist } from "./plan";
 import { meetingPaths, dateCollisions, datePlan } from "./datePlan";
 dateCollisions();
 export { Play,clear,dist,datePlan,meetingPaths };`,
  },
  platform: "node",
  format: "cjs",
  bundle: true,
  write: false,
}).outputFiles[0].text;
const box = { exports: {} };
runInNewContext(source, { module: box, exports: box.exports, console, performance });
const { Play, clear, dist, datePlan, meetingPaths } = box.exports;
const dt = 1 / 60;
function trial(round, replays = 0, lead = 0.915, dodge = 0, debug = false) {
  const g = new Play();
  const s = g.story;
  s.restore({
    chapter: "date",
    round,
    retry: 0,
    messages: ["one"],
    meetings: ["proof", "offered", "returned"],
  });
  g.reset();
  const pos = (v) => [v.x.toFixed(2), v.z.toFixed(2)].join(",");
  let closest = Infinity;
  function tick() {
    if (g.mode !== "play") return;
    g.tick(dt);
    assert(clear(g.x, g.z), "hit a wall");
    if (!s.chase) return;
    if (debug && Math.round(s.chaseTime * 60) % 30 === 0) console.log(s.chaseTime.toFixed(2), pos(g), s.visibleThreats.map((q) => pos(q)).join(" "));
    for (const q of s.visibleThreats) closest = Math.min(closest, dist(q, g));
  }
  function go({ x, z }, run = true) {
    g.keys.add("KeyW");
    if (run) g.keys.add("ShiftLeft");
    for (
      let j = 0;
      j < 900 &&
      g.mode === "play" &&
      !s.hours.inside &&
      s.round === round &&
      Math.hypot(g.x - x, g.z - z) > 0.05;
      j++
    ) {
      g.yaw = Math.atan2(x - g.x, z - g.z);
      g.pitch = 0;
      tick();
      assert(j < 899, `stuck ${pos(g)} target ${pos({ x, z })}`);
    }
    g.keys.clear();
  }
  function wait(t) {
    for (let i = 0; i < t * 60; i++) tick();
  }
  function coin(yaw, pitch) {
    g.yaw = yaw;
    g.pitch = pitch;
    if (debug) console.log("coin", pos(g.aim().b));
    g.toss();
  }
  wait(1.12);
  go({ x: 220, z: 7.6 }, false);
  for (const q of meetingPaths[round]) go(q, q.z === 14 && q.x !== 220);
  assert(s.chase);
  wait(lead);
  for (let k = 0; k < replays; k++) {
    s.replay(g);
    wait(0.698);
  }
  if (round === 2) {
    if (dodge !== 6) {
      coin(-Math.PI / 2, -0.078);
      wait(0.89);
    }
    go({ x: 208.5, z: 23.5 });
    go({ x: 220, z: 23.5 });
    if (dodge === 1) coin(Math.PI / 2, -0.115);
    if (dodge === 2) coin(-Math.PI / 2, -0.135);
    if (dodge === 3) coin(Math.PI * 0.39, -0.17);
    if (dodge === 4) coin(-Math.PI * 0.43, -0.17);
    if (dodge === 5) coin(Math.PI * 0.65, -0.19);
    if (replays) go({ x: 222.4, z: 27 });
    go({ x: 220, z: 35 });
    go({ x: 220, z: 48.2 });
  } else {
    const lane = round ? datePlan.paths.leftCross : datePlan.paths.rightCross;
    for (const q of lane.slice(round ? 2 : 0, -1)) go(q);
  }
  go({ x: 220, z: 49.7 });
  if (debug || g.mode === "fail" || process.env.VERBOSE) console.log({ round, replays, lead, dodge, mode: g.mode, closest: +closest.toFixed(2), pos: pos(g) });
  return g.mode === "play" && s.hours.inside && s.round === round;
}
// Restore at each possible interruption, plus saves made before replies
// were persisted. Never start a stray recording from a different meeting.
function resumeDates() {
  const cases = [
    [0, "proof", "benchDeal", "benchDone", "benchShiver", "firstRumor"],
    [0, "declined", "benchDeal", "benchDown", "benchFine", "firstOther"],
    [0, "left", "benchDeal", "firstOther"],
    [1, "offered", "reelLaugh", "reelAsk", "reelNo", "secondRumor"],
    [1, "kept", "reelLaugh", "reelQuiet", "secondRumor"],
    [1, "left", "reelLaugh", "reelQuiet", "secondRumor"],
    [2, "returned", "flowerPrivate", "flowerNo", "flowerFine", "thirdRumor"],
    [2, "left", "flowerPrivate", "flowerLeft", "thirdRumor"],
  ];
  const invalid = [undefined, "reelMark", "yrPinned", "constructor", "__proto__", false, null, "", 0, {}, []];
  let checks = 0;
  for (const hz of [30, 60]) {
    for (const [round, result, ...ids] of cases) {
      const otherLeads = round === 0 ? (result === "left" ? ["benchPhone"] : ["benchFace"])
        : result !== "left" ? [] : round === 1 ? ["reelHello", "reelHere"] : ["flowerHi", "flowerAsk"];
      for (const id of [...ids, ...otherLeads, ...invalid]) {
        const g = new Play();
        const s = g.story;
        const script = otherLeads.includes(id) ? [id, ...ids.slice(1)] : ids;
        const real = script.includes(id);
        const messages = ["home", "one", "two", "three"].slice(0, round + 2);
        if (real && id === ids.at(-1)) messages.push(id);
        const meetings = ["proof", "offered", "returned"].slice(0, round);
        meetings.push(result);
        s.restore({ chapter: "date", round, retry: 0, messages, meetings, farewell: id });
        g.reset();
        assert.equal(s.before.pending, real ? id : undefined);
        const log = [];
        let last = null;
        const tick = () => {
          g.tick(1 / hz);
          assert.equal(g.mode, "play");
          assert(clear(g.x, g.z));
          if (s.line !== last) {
            last = s.line;
            if (last) log.push(last.id);
          }
          if (s.before.phase === "farewell" && s.line && script.includes(s.line.id)) {
            assert.equal(s.snapshot(true).farewell, s.line.id);
          }
        };
        for (let j = 0; j < hz * 1.12; j++) tick();
        assert.equal(dist(s.seat, g) < 3.5, real, "only unfinished lines resume at the meeting");
        if (real) {
          const focus = result === "proof" ? datePlan.table : s.seat;
          assert(Math.cos(g.yaw - Math.atan2(focus.x - g.x, focus.z - g.z)) > 0.98);
          assert.equal(s.before.photoCup, false);
        }
        const walkBack = real ? [] : [{ x: 220, z: 7.6 }, ...meetingPaths[round]];
        for (const { x, z } of walkBack) {
          g.keys.add("KeyW");
          for (let n = 0; !s.chase && Math.hypot(g.x - x, g.z - z) > 0.076; n++) {
            assert(n < hz * 15, "walk to meeting");
            g.yaw = Math.atan2(x - g.x, z - g.z);
            tick();
          }
          g.keys.clear();
        }
        for (let n = 0; n < hz * 22 && !s.chase; n++) tick();
        assert(s.chase, "alarm after reply");
        assert.equal(s.before.pending, undefined);
        assert.equal(s.before.record[round], result);
        assert.equal(s.snapshot(true).farewell, undefined);
        assert.equal(s.before.showThird, result === "proof");
        const expected = real ? script.slice(script.indexOf(id)) : [];
        assert.deepEqual(log.filter(v => script.includes(v) || ids.includes(v)), expected, [hz, round, result, id, log].join("/"));
        if (real) assert.equal(s.messages.filter(v => v === ids.at(-1)).length, 1);
        g.reset();
        assert.equal(g.z, datePlan.spawn.z, "retries still start at the lift");
        checks++;
      }
    }
  }
  console.log("Meeting save checks passed:", checks);
}
require("./first-sight-check.cjs")(box.exports);

if (process.env.DATE_SAVES) resumeDates();
if (process.env.TRACE) trial(2, 3, 0.915, +process.env.TRACE, true);
else {
  for (const i of [0, 1, 2]) assert(trial(i), "first run");
  assert(trial(2, 3, 0.915, 4), "six pursuers");
}
