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
if (process.env.TRACE) trial(2, 3, 0.915, +process.env.TRACE, true);
else {
  for (const i of [0, 1, 2]) assert(trial(i), "first run");
  assert(trial(2, 3, 0.915, 4), "six pursuers");
}
