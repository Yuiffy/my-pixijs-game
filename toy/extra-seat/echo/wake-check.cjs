const assert = require("node:assert/strict");

// A fourth unanswered call, even when one of the previous lines was
// delayed. Replaying and skipping must not enqueue a burst of old calls.
module.exports = ({ read, waitHere }) => {
  for (const entry of [0, 1, 2]) {
    const choice = ["offered", "kept", "left"][entry];
    const kept = [false, entry > 0, entry === 2];
    const p = read({
      stage: 0,
      time: 180,
      lost: 1,
      items: [1],
      dream: {
        chapter: "date",
        round: 2,
        toasts: [],
        messages: ["one", "two", "three"],
        meetings: ["proof", choice, "returned"],
        hours: { inside: true, kept },
      },
    });
    const h = p.story.hours;
    const messages = [];
    p.sound = (id) => {
      if (id !== "wakeBuzz") return;
      assert.equal(p.story.line, null);
      messages.push(h.state(p).wake.calls);
    };
    assert.equal(h.stage, "hall");
    p.x = 295.75;
    p.z = 22.58;
    p.yaw = 0;
    p.pitch = -0.036;
    waitHere(p, 12);
    assert.equal(h.aim(p), "home");
    p.keys.add("KeyE");
    waitHere(p, 81);
    p.keys.clear();
    assert.equal(h.end, "rest");
    assert.equal(h.state(p).wake.calls, 0);
    const said = new Set();
    for (let i = 0; i < 1800 && p.mode === "play"; i++) {
      p.tick(1 / 60);
      if (p.story.line) said.add(p.story.line.id);
      if (h.bedside >= 0) assert(said.has("quietReply"));
    }
    assert(said.has("quietMom"));
    assert(!said.has("shoreLight"));
    assert.equal(p.mode, "end");
    assert.deepEqual(messages, [1, 2, 3, 4]);
    h.rerun(p);
    assert.equal(h.state(p).wake.calls, 0);
    waitHere(p, 260);
    h.skip(p);
    assert.equal(h.state(p).wake.calls, 4);
    assert.equal(p.story.line, null);
    assert.equal(messages.length, 4);
    h.rerun(p);
    waitHere(p, 900);
    const wake = h.bedside;
    assert(wake > 0);
    p.mode = "pause";
    waitHere(p, 420);
    assert.equal(h.bedside, wake);
    p.mode = "play";
    waitHere(p, 850);
    assert.deepEqual(messages, [1, 2, 3, 4, 1, 2, 3, 4]);
    assert.equal(p.mode, "end");
    assert.equal(p.story.before.record[1], choice);
    assert.deepEqual(Array.from(h.kept), kept);

    // A rewind starts at the evening desk, not before that day's date.
    // Later dates are playable again on either side of a real reload.
    const earlier = ["proof", choice, "returned"].map((answer, i) => (i <= entry ? answer : null));
    p.retryNote(entry);
    assert.deepEqual(Array.from(p.story.before.record), earlier);
    const back = read();
    assert.equal(back.story.hours.stage, "entry");
    assert.deepEqual(Array.from(back.story.before.record), earlier);
  }
};
