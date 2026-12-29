// No rendering/input hooks. Exercise the same collision map and 60 Hz Play.tick
// used in a browser run, starting at the public checkpoint before the last table.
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
 import { shutters } from "./lastFlight";
 import { dateCollisions, datePlan } from "./datePlan";
 dateCollisions();
 export { Play,clear,dist,shutters,datePlan };`,
  },
  platform: "node",
  format: "cjs",
  bundle: true,
  write: false,
}).outputFiles[0].text;
const box = { exports: {} };
runInNewContext(source, { module: box, exports: box.exports, console, performance, AbortController });
const { Play, clear, dist, shutters, datePlan } = box.exports;
require("./window-check.cjs")({ Play, clear, dist });

function game() {
  const p = new Play();
  p.story.restore({
    chapter: "last",
    met: false,
    packed: true,
    toasts: [],
    messages: ["one", "two", "three"],
    round: 2,
    retry: 0,
  });
  p.reset();
  const audio = [];
  p.sound = (name) => audio.push(name);
  return { p, audio };
}
for (const hz of [30, 60, 120]) {
  for (const low of [true, false]) {
    for (const tilt of [-1.2, 0, 1.2]) {
      const { p, audio } = game();
      Object.assign(p, { x: 220, z: 55.85, pitch: tilt, eye: low ? 1 : 1.58 });
      if (low) p.keys.add("KeyC");
      p.tick(1 / hz);
      const { flight } = p.story;
      const hit = Math.sqrt((flight.from.y - 0.091) / 4.9);
      for (let frame = 0; frame < hz; frame++) {
        p.tick(1 / hz);
        assert.equal(audio.filter(q => q === "dropped").length, Number(p.story.chaseTime >= hit));
      }
    }
  }
}
const dt = 1 / 60;
function advance(p, lower = false) {
  if (lower && p.nearby?.kind === "slat") p.use();
  p.tick(dt);
  assert.equal(p.mode, "play");
  assert(clear(p.x, p.z), "player intersects a closed door");
  assert(
    clear(p.story.woman.x, p.story.woman.z, 0.207),
    "woman intersects a closed door",
  );
}
function reach(p, x, z, run, lower) {
  p.keys.add("KeyW");
  if (run) p.keys.add("ShiftLeft");
  for (let i = 0; i < 560; i++) {
    const d = dist(p, { x, z });
    if (d < 0.06) break;
    p.yaw = Math.atan2(x - p.x, z - p.z);
    advance(p, lower);
    if (i === 559) throw Error(`Cannot reach ${x},${z} from ${p.x},${p.z}`);
  }
  p.keys.clear();
}
function race(run, lower, turnAround = false) {
  const { p, audio } = game();
  reach(p, 220, 55.85, false, lower);
  assert(p.story.chase);
  const runTo = datePlan.paths.last.slice(0, -1).concat({ x: 220, z: 76.2 });
  for (let i = 0; i < runTo.length; i++) {
    const { x, z } = runTo[i];
    reach(p, x, z, run, lower);
    if (turnAround && i === 2) {
      p.keys.add("KeyW");
      p.yaw = Math.PI;
      for (let step = 0; step < 69; step++) advance(p);
      p.keys.clear();
    }
    if (p.story.kind) break;
  }
  for (let i = 0; i < 20 * 60 && !p.story.kind; i++) advance(p);
  const s = p.story;
  const hits = audio.filter((id) => id === "ram").length;
  const drops = audio.filter((id) => id === "curtain").length;
  const result = {
    run,
    lower,
    turnAround,
    time: +s.chaseTime.toFixed(2),
    caught: [+p.x.toFixed(1), +p.z.toFixed(1)],
    hits,
    drops,
  };
  console.log(JSON.stringify(result));
  assert.equal(s.chapter, "together");
  assert(shutters.every((q) => q.box.h === 0));
  assert(
    audio.indexOf("dropped") >= 0 &&
      audio.indexOf("fabric") > audio.indexOf("dropped"),
  );
  assert(p.story.met && p.lost === 0);
  return result;
}
const fast = race(true, false);
  const slow = race(false, false);
  const skilled = race(true, true);
race(true, true, true);
if (process.env.SAMPLE) {
  let trials = 0;
    let worst = 0;
    const problems = [];
  for (let i = 0; i < 90; i++) {
    const { p } = game();
    const a = i * 2.399963;
    const r = 1.2 + (i % 8) * 0.2;
    const x = i % 3 === 0 ? 213.1 + (i % 13) * 1.09 : 222.15 + Math.cos(a) * r;
    const z = i % 3 === 0 ? 57.34 : 56.9 + Math.sin(a) * r;
    if (!clear(x, z, 0.251)) continue;
    p.x = x;
    p.z = z;
    p.yaw = a + 0.91;
    for (let k = 0; k < 1120 && !p.story.kind; k++) advance(p);
    if (!p.story.kind) problems.push({
        x,
        z,
        t: p.story.chaseTime,
        goal: p.story.flight.dropped,
        w: [p.story.woman.x, p.story.woman.z],
      });
    worst = Math.max(worst, p.story.chaseTime);
    trials++;
  }
  console.log({ trials, worst, problems });
  assert.equal(problems.length, 0);
}
assert(fast.time > slow.time && fast.time > 8);
assert(skilled.drops === 3 && skilled.hits > 0 && skilled.time > fast.time);
