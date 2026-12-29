// Keep the first chase legible from the player's actual framing of the cups.
// May run alone or reuse date-check's isolated game and registered collisions.
const assert = require("node:assert/strict");
const { createRequire } = require("node:module");
const path = require("node:path");
const checkShelter = require("./shelter-check.cjs");
const { runInNewContext } = require("node:vm");

function checkSight({ Play, clear, dist, visible, datePlan, meetingPaths, atTable }) {
  checkShelter({ Play, dist, clear, visible });
  // Approach from the actual corridor and obey each hint without knowing
  // where the table is. A hint pointing back to a prior angle is a dead end.
  const camera = new Play();
  camera.story.restore({ chapter: "date", round: 0, retry: 0, messages: ["one"] });
  camera.reset();
  const view = camera.story.before;
  view.lens = 1;
  function follow(x, z, aspect, step, offset = 0) {
    Object.assign(camera, { x, z, pitch: -0.13, viewAspect: aspect });
    camera.yaw = Math.atan2(camera.story.seat.x - x, camera.story.seat.z - z) + offset;
    const visited = new Set();
    for (let i = 0; i < 320; i++) {
      const { guide, ok, seen, rims } = view.frame(camera);
      if (ok) {
        assert(!seen && rims.every(Boolean));
        return "ready";
      }
      const pos = `${camera.pitch.toFixed(4)}/${camera.yaw.toFixed(4)}`;
      assert(!visited.has(pos), [x, z, aspect, pos, guide].join(", "));
      visited.add(pos);
      if (guide === "镜头往左") camera.yaw += step;
      else if (guide === "镜头往右") camera.yaw -= step;
      else if (guide === "镜头抬高一点") camera.pitch += step;
      else if (/^镜头(低|往下)/.test(guide)) camera.pitch -= step;
      else {
        assert.match(guide, /退半步|绕到圆桌/);
        return guide;
      }
    }
    assert.fail("viewfinder did not settle");
  }
  for (const step of [0.01, 0.025, 0.05]) {
    for (const aspect of [16 / 9, 1, 375 / 680]) {
      assert.equal(follow(220, 10.95, aspect, step), "ready");
      assert.match(follow(222.15, 13.25, aspect, step), /绕到圆桌/);
      for (let i = 0; i < 12; i++) {
        const x = datePlan.table.x + 2.15 * Math.cos(i * (Math.PI / 6));
        const z = datePlan.table.z + 2.15 * Math.sin(i * (Math.PI / 6));
        if (clear(x, z)) for (const offset of [-0.6, 0, 0.6]) follow(x, z, aspect, step, offset);
      }
    }
  }
  assert.match(follow(221.25, 11, 375 / 680, 0.01), /退半步/);
  assert.equal(follow(221.25, 11, 16 / 9, 0.01), "ready");
  camera.yaw = Math.PI / 2;
  camera.pitch = -0.5;
  assert(!view.frame(camera).ok, "exposure cut off at the bottom");
  camera.pitch = -0.72;
  assert(view.frame(camera).ok);

  function alarm(choice, hz = 60, aspect = 16 / 9) {
    const g = new Play();
    const s = g.story;
    const dt = 1 / hz;
    const fromSave = choice === "reload";
    s.restore({
      chapter: "date",
      round: 0,
      retry: 0,
      messages: ["home", "one"],
      meetings: fromSave ? ["proof", null, null] : [],
      farewell: fromSave ? "firstRumor" : undefined,
    });
    g.reset();
    g.viewAspect = aspect;
    function until(ready, seconds = 24) {
      for (let i = 0; i < hz * seconds && !ready(); i++) g.tick(dt);
      assert(ready(), [choice, hz, g.mode, s.before.phase, g.x, g.z].join(" "));
    }
    function face(q) {
      g.yaw = Math.atan2(q.x - g.x, q.z - g.z);
    }
    if (!fromSave) {
      Object.assign(g, meetingPaths[0].at(-1));
      if (choice === "close") Object.assign(g, { x: 221.25, z: 11 });
      face(s.seat);
      g.pitch = -0.208;
      until(() => s.before.near(g));
      g.use();
      until(() => s.before.lens > 0.85);
      if (choice === "declined") g.use();
      else {
        face(datePlan.table);
        g.pitch = choice === "close" ? -0.75 : -0.421;
        g.toss();
      }
      assert.equal(s.before.result, choice === "declined" ? "declined" : "proof");
      if (choice === "bridge") face(datePlan.ghosts[0]);
    }
    const { yaw, pitch } = g;
    until(() => s.chase);
    const lead = s.shades[0];
    assert.equal(s.visibleThreats.length, 1);
    assert(dist(g, lead) > 17);
    if (choice === "bridge") assert.equal(dist(lead, datePlan.ghosts[0]), 0);
    else {
      // Hidden by the double-sided menu until the first step into the rain.
      assert(!clear(237.35, 10.52));
      assert(lead.x > 238 && Math.abs(lead.z - 10.52) < 0.6);
    }
    until(() => s.chaseTime >= 0.98);
    const pose = atTable(g);
    const direction = choice === "bridge" ? 1 : -1;
    assert(
pose.meeting.turn * direction > 0.9 && pose.targetYaw * direction > 1.2,
      "He Qing turns toward the sound, even when it comes from the menu"
);
    assert.equal(g.yaw, yaw);
    assert.equal(g.pitch, pitch);
    if (choice !== "bridge") assert(lead.z > 12.35);
    const dx = lead.x - g.x;
    const dz = lead.z - g.z;
    const depth = dx * Math.sin(yaw) + dz * Math.cos(yaw);
    const side = dx * Math.cos(yaw) - dz * Math.sin(yaw);
    const halfView = Math.tan(35 * (Math.PI / 180));
    assert(Math.abs(side) < depth * Math.cos(pitch) * aspect * halfView, "runner outside horizontal FOV");
    assert.equal(s.footstepCue(g), choice === "close" ? "↑" : "");
    if (choice === "close") {
      g.listening = true;
      assert(!s.footstepCue(g));
      g.listening = false;
      s.phone = true;
      assert(!s.footstepCue(g));
      s.phone = false;
      g.mode = "pause";
      assert(!s.footstepCue(g));
      g.mode = "play";
      g.yaw += Math.PI;
      assert.equal(s.footstepCue(g), "!");
      g.yaw = yaw;
      g.pitch = 0.89;
      assert.equal(s.footstepCue(g), "↓");
      g.pitch = 0;
      assert(!s.footstepCue(g));
      g.pitch = pitch;
    } else assert(Math.abs(Math.tan(pitch)) < halfView, "runner outside vertical FOV");
    return { g, s, lead, until, face };
  }

  for (const hz of [30, 60, 120]) {
    for (const choice of ["proof", "close", "declined", "reload", "bridge"]) {
      const { g, s, lead, until } = alarm(choice, hz, choice === "declined" ? 4 / 3 : 16 / 9);
      const far = dist(g, lead);
      assert(far > 17);
      until(() => s.chaseTime > 3.55);
      assert(dist(g, lead) < far - 6);
      assert(!s.footstepCue(g));
      until(() => {
        assert(clear(lead.x, lead.z, 0.205));
        assert(dist(lead, s.seat) > 0.51, "walked through He Qing");
        return g.mode === "fail";
      }, 4);
      assert(s.chaseTime > 4.7);
      until(() => g.mode === "play", 3);
      assert.equal(s.retry, 1);
      assert.equal(s.posterEntrance, false);
      g.keys.add("KeyW");
      until(() => s.chase, 5);
      assert.equal(dist(s.shades[0], datePlan.ghosts[0]), 0);
    }
  }

  // The poster charge already has a destination, but her hands must stay
  // up until a real coin lands. The sound is a lure, not a stun.
  for (const hz of [30, 60, 120]) {
    const run = alarm("bridge", hz);
    const { lead, g } = run;
    assert.equal(lead.listen, 0);
    g.yaw = 0;
    g.pitch = -0.078;
    const target = g.aim().b;
    g.toss();
    run.until(() => lead.listen > 0.8, 1.5);
    assert(dist(lead.attention, target) < 0.01);
    run.until(() => lead.stoop > 0.8, 3);
    assert(dist(lead, target) < 0.65);
    const where = { x: lead.x, z: lead.z };
    run.until(() => lead.listen < 0.05 && lead.stoop < 0.05, 4);
    run.until(() => dist(lead, where) > 1.6, 2);
    assert(dist(g, lead) < dist(g, where));
  }

  const { g, s, lead, until } = alarm("proof");
  g.yaw = 0;
  g.pitch = -0.078;
  const landing = g.aim().b;
  g.toss();
  until(() => dist(landing, lead.attention) < 0.01, 1);
  assert(lead.bait > 2.5);
  s.replay(g);
  assert.equal(s.visibleThreats.length, 2);
  assert.equal(dist(lead.attention, g), 0);

  for (const lane of ["left", "leftCross", "leftOuter", "right", "rightCross", "rightOuter"]) {
    const run = alarm("proof");
    run.until(() => run.s.chaseTime > 2.5);
    run.g.keys.add("ShiftLeft");
    run.g.keys.add("KeyW");
    for (const point of datePlan.paths[lane]) {
      run.until(() => {
        assert.equal(run.g.mode, "play", lane);
        if (run.s.hours.inside || dist(run.g, point) < 0.05) return true;
        run.face(point);
        return false;
      }, 7);
    }
    assert(run.s.hours.inside && run.g.keys.has("KeyW"), lane);
  }
}

module.exports = checkSight;

if (require.main === module) {
  const load = createRequire(path.resolve("tmp/seat/package.json"));
  const script = load("esbuild").buildSync({
    stdin: {
      resolveDir: __dirname,
      contents: `
        import { dateCollisions } from "./datePlan";
        dateCollisions();
        export { Play } from "./play";
        export { atTable } from "./castDateAct";
        export { clear, dist, visible } from "./plan";
        export { datePlan, meetingPaths } from "./datePlan";`,
    },
    platform: "node",
    format: "cjs",
    bundle: true,
    write: false,
  }).outputFiles[0].text;
  const box = { exports: {} };
  runInNewContext(script, { module: box, exports: box.exports, console, performance, AbortController });
  checkSight(box.exports);
  console.log("First sight passed: table, bridge, reload, distractions, retries and six exits.");
}
