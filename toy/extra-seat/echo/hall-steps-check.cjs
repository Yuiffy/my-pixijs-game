// Holding forward through the very last corridor is deliberate only if
// the warning is visible. Reading the phone never commits either ending.
const assert = require("node:assert/strict");

module.exports = ({ game: g, write, nightAt }) => {
  // The second phrase falls just inside the previous recording at normal
  // walking speed. Crossing the next marker must not consume it silently.
  const passage = (loan, pace, hz) => {
    const intro = pace === "listening" ? "firstOther" : "firstRumor";
    const kept = [loan, !loan, false];
    const seed = nightAt(1);
    Object.assign(seed.dream, {
      chapter: "date",
      round: 2,
      toasts: [],
      messages: ["one", "two", "three", intro, "thirdRumor", "forkMom"],
      meetings: [intro === "firstRumor" ? "proof" : "declined", "offered", "returned"],
      hours: { inside: true, kept },
    });
    const p = g;
    p.toTitle();
    write(seed);
    p.begin(true);
    const s = p.story;
    const h = s.hours;
    const heard = [];
    let current = null;
    const tick = () => {
      p.tick(1 / hz);
      if (s.line && s.line !== current) heard.push(s.line.id);
      current = s.line;
    };
    const wait = t => { for (let i = 0; i < t * hz; i++) tick(); };
    Object.assign(p, { x: 304.25, z: 22.58, yaw: 0, pitch: -0.04 });
    wait(1.5);
    p.keys.add("KeyE");
    wait(1.31);
    p.keys.clear();
    wait(1.5);
    assert(h.schedule.active);
    if (pace === "listening") p.listening = true;
    else if (pace !== "normal") p.keys.add("ShiftLeft");
    p.keys.add("KeyW");
    for (let i = 0; i < 18 * hz && !h.end; i++) {
      tick();
      if (pace === "back" && h.schedule.index === (loan ? 3 : 2)) break;
    }
    const next = loan ? "saleTake" : "thirdRumor";
    if (pace === "back") {
      p.keys.delete("KeyW");
      p.keys.add("KeyS");
      wait(3.3);
      p.keys.clear();
      assert(!h.schedule.walking);
      wait(6);
      assert(!heard.includes(next), JSON.stringify(heard));
      return;
    }
    assert.equal(h.end, loan ? "loan" : "loop");
    wait(14);
    const first = loan ? "saleDad" : intro;
    const kitchen = loan ? "loanReady" : "loopAsk";
    const order = [first, next, kitchen];
    assert.deepEqual(heard.filter(id => order.includes(id)), order, [hz, pace, loan, heard].join("/"));
  };
  for (const hz of [30, 60, 120]) for (const loan of [true, false]) {
    for (const pace of ["normal", "listening", "sprint", "back"]) passage(loan, pace, hz);
  }

  for (const hz of [30, 60, 120]) {
    for (const loan of [true, false]) {
      const seed = nightAt(1);
      Object.assign(seed.dream, {
        round: 2,
        meetings: ["proof", "offered", "returned"],
        hours: { inside: true, kept: [true, !loan, true] },
      });
      for (const variant of ["ordinary", "reading", "late", "glance", "back", "turn", "released"]) {
        g.toTitle();
        write(seed);
        g.begin(true);
        const { hours } = g.story;
        const step = seconds => {
          for (let i = 0; i < seconds * hz && !hours.end; i++) g.tick(1 / hz);
        };
        const phone = () => g.story.togglePhone(g);
        Object.assign(g, { x: 304.25, z: 22.58, yaw: 0, pitch: -0.04 });
        step(0.18);
        g.keys.add("KeyE");
        step(1.31);
        g.keys.clear();
        step(1.5);
        assert(hours.schedule.active);
        g.keys.add("KeyW");
        g.keys.add("ShiftLeft");
        for (let i = 0; g.z < 39.15 && i < 5 * hz; i++) g.tick(1 / hz);
        assert(g.z >= 39.15 && g.z < 39.32, `${variant} at ${g.z}`);
        assert.equal(hours.schedule.person[0], "表妹");
        assert.match(hours.cue(g), /日子/);
        if (variant === "ordinary") {
          step(1.7);
          assert(!hours.end, "at least 1.7 seconds to react even at a sprint");
        } else {
          if (variant === "late") step(1.75);
          const before = g.z;
          phone();
          assert(g.story.phone);
          step(variant === "glance" ? 1.33 : 3);
          assert(!hours.end && g.story.phone);
          assert(g.z >= before, "opening a message cannot pull the camera back");
          if (variant === "back") {
            g.keys.delete("KeyW");
            g.keys.add("KeyS");
            step(5.4);
            assert(g.z < 24 && !hours.schedule.walking && !hours.end && g.story.phone);
            phone();
            g.keys.clear();
            step(0.1);
            assert.equal(hours.stage, "hall");
            continue;
          }
          if (variant === "released") {
            // Let go while still reading, then take a fresh step as soon as
            // the phone goes down. It mustn't ask to release a second time.
            g.keys.delete("KeyW");
            step(0.2);
            phone();
            g.keys.add("KeyW");
            step(0.5);
            assert.equal(hours.end, loan ? "loan" : "loop");
            continue;
          }
          phone();
          step(0.75);
          assert(!hours.end && g.z >= 46 && g.z < 47.55);
          const stop = g.z;
          assert.match(hours.cue(g), /松开方向键/);
          step(1.1);
          assert.equal(g.z, stop);
          if (variant === "turn") {
            g.yaw = Math.PI;
            step(0.5);
            assert(g.z < stop - 2);
            g.yaw = 0;
          } else {
            g.keys.delete("KeyW");
            step(0.08);
            assert.doesNotMatch(hours.cue(g), /松开/);
            g.keys.add("KeyW");
          }
        }
        step(1);
        assert.equal(hours.end, loan ? "loan" : "loop", variant);
        assert.equal(g.keys.size, 0);
      }
    }
  }
};
