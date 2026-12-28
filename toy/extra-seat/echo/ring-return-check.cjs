const assert = require("node:assert/strict");

// Start in the kitchen. Use the same targets as the player, skipping only the walk.
module.exports = function ringReturn({ read, firstHoliday }) {
  for (const fps of [30, 60]) for (const early of [false, true]) {
    const seed = firstHoliday();
    delete seed.years.train;
    const p = read(seed);
    const a = p.years;
    const bells = [];
    const heard = [];
    const key = fps === 30 ? "MouseLeft" : "KeyE";
    p.sound = id => {
      if (id !== "cafeKnock") return;
      assert.equal(a.pulse, 1);
      bells.push(a.count);
    };
    const until = (done, seconds = 5) => {
      for (let i = 0; !done() && i < fps * seconds; i++) {
        p.tick(1 / fps);
        if (a.cue?.id === "yrAunt01") assert(a.awaitingCall && !a.ring && !a.resolved);
        if (a.cue && heard.at(-1) !== a.cue.id) heard.push(a.cue.id);
      }
      assert(done(), `Timed out at ${a.time}: ${a.caption}`);
    };
    const press = (id, x = -2.19, z = -1.08) => {
      p.x = x;
      p.z = z;
      const t = a.snapshot().targets.find(n => n.id === id);
      assert(t, id);
      p.yaw = Math.atan2(t.x - x, t.z - z);
      p.pitch = Math.atan2(t.y - p.eye, Math.hypot(t.x - x, t.z - z));
      assert.equal(a.near?.id, id);
      p.keys.add(key);
      a.beginPress();
      p.keys.clear();
      a.release();
    };
    until(() => a.time >= (early ? 1.2 : 4.1));
    press("phone", 0, -0.74);
    if (early) {
      // Mom and the discovery on the phone run longer than the first call.
      until(() => a.ringReady);
      const { line } = p.story;
      press("dial");
      assert.equal(p.story.line, line);
      until(() => a.ring === 2);
      until(() => a.finished("yrMe11"));
      until(() => !a.nextVoice);
      assert(!heard.includes("yrAunt01"));
      assert.deepEqual(bells, [1, 2, 3, 1, 2]);
    } else {
      // Let a two-ring call pass. The memo is still playing during the next three.
      until(() => a.ring === 2);
      until(() => a.ring === 3 && a.count === 3);
      assert.equal(a.speaker, "手机语音");
      press("dial");
      assert.equal(p.story.line.id, "yrCaller02");
      for (let i = 0; i < 2; i++) {
        until(() => a.ringReady && a.ring === 3);
        press("dial");
        assert.equal(p.story.line.id, "yrAunt01");
        assert.equal(a.pulse, 0);
        assert.equal(a.count, 0);
        a.beginPress();
        const pickup = a.time;
        until(() => a.ring === 2);
        assert(a.time - pickup <= 3.4);
        assert(a.finished("yrAunt01"));
        assert.equal(a.count, 1);
      }
      // After two mistakes, even the next formerly three-ring slot is her.
      until(() => bells.length === 16);
      until(() => a.ringReady);
      assert.deepEqual(bells, [1, 2, 3, 1, 2, 1, 2, 3, 1, 2, 1, 2, 3, 1, 2, 1, 2]);
    }
    assert(a.ringReady && a.ring === 2);
    press("dial");
    assert(a.resolved && !a.ring && !a.pulse);
    press("bowl", 0, -0.74);
    until(() => !p.years, 40);
    assert.equal(p.homecoming.past[0], "sat");
    for (const id of ["yrCaller01", "yrMe06", "yrMom06"]) assert(a.finished(id), id);
  }
};
