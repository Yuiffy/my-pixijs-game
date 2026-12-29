const assert = require("node:assert/strict");

// Replaying Mom's longer note a step before the last chase can postpone
// the umbrella line until the lift is already open.
module.exports = ({ read, city }) => {
  function chase(selected) {
    const p = read(city(0, {
      dream: {
        chapter: "last",
        round: 2,
        toasts: [],
        messages: ["one", "two", "three", "thirdRumor"],
        meetings: ["proof", "offered", "returned"],
        hours: { inside: false, kept: [true, false, true] },
      },
    }));
    const s = p.story;
    s.togglePhone(p);
    if (selected === "three") s.scroll(1, p);
    s.togglePhone(p);
    assert.equal(s.selected, selected);
    p.z = 55.14;
    s.replay(p);
    assert.equal(s.line.id, selected);
    p.keys.add("ShiftLeft");
    p.keys.add("KeyW");
    for (let i = 0; i < 16 && p.z < 55.81; i++) p.tick(1 / 60);
    p.keys.clear();
    assert(s.chase);
    return p;
  }
  for (const selected of ["three", "thirdRumor"]) {
    const p = chase(selected);
    const s = p.story;
    const heard = [];
    let previous;
    let late = false;
    for (let n = 0; n < 60 * 32; n++) {
      p.tick(1 / 60);
      const current = s.line;
      if (current && current !== previous) heard.push(current.id);
      previous = current;
      if (s.canLeave && current?.id === "stop") late = true;
      if (s.chase || s.awaitingHello || current?.id === "meet") {
        s.replay(p);
        assert.equal(s.line, current, `Replay interrupted ${current?.id}`);
      }
    }
    assert.equal(late, selected === "three");
    assert.deepEqual(heard, [selected, "stop", "meet", "both", "share"]);
    assert.equal(s.umbrella, false);
    s.replay(p);
    assert.equal(s.line.id, selected);
  }

  function until(p, test) {
    for (let n = 0; n < 720 && !test(); n++) p.tick(1 / 60);
    assert(test());
  }
  function first(save, expected) {
    const p = read(save);
    until(p, () => p.story.line);
    assert.equal(p.story.line.id, expected);
    return p;
  }
  // The standalone screening dissolves straight into May. Let her finish
  // naming herself (and let him finish his reply) even at the back wall.
  for (const take of [false, true]) {
    const p = chase("three");
    p.screeningCut = true;
    p.replayIndex = 2;
    const s = p.story;
    until(p, () => s.kind && s.canLeave);
    if (take) p.use();
    Object.assign(p, { x: 220, z: 79.12 });
    let fullName = 0;
    let answer = 0;
    for (let frame = 0; frame < 1500 && !s.city; frame++) {
      if (s.line?.id === "both") fullName++;
      if (s.line?.id === "take") answer++;
      p.tick(1 / 60);
    }
    assert(s.city && fullName >= 5.6 * 60);
    assert(take ? answer >= 4.96 * 60 : !answer);
    assert(!s.line);
  }
  for (const replay of [true, false]) {
    const p = read(city(0, {
      dream: { chapter: "together", round: 2, met: true, toasts: [], messages: [], umbrella: true, nextGreeting: "seeYou" },
    }));
    if (replay) p.replayIndex = 2;
    const heard = new Set();
    for (let i = 0; i < 60 * 26; i++) {
      p.tick(1 / 60);
      if (p.story.line) heard.add(p.story.line.id);
    }
    assert.deepEqual([...heard], replay ? ["gateBoundary", "gateReply"] : ["seeYou", "myReply"]);
    assert(!p.story.before.played);
  }
  const late = chase("three");
  until(late, () => late.story.kind);
  assert.equal(late.story.line.id, "three");
  const queued = late.saved;
  assert.equal(queued.dream.nextGreeting, "stop");
  until(late, () => late.story.canLeave);
  assert.equal(late.story.line.id, "stop");
  assert.equal(late.saved.dream.nextGreeting, "stop");
  late.use();
  assert(late.story.umbrella && late.saved.dream.pendingAnswer);
  const borrowed = late.saved;
  assert.equal(borrowed.dream.nextGreeting, "meet");

  // Quit while the earlier note is playing and again during her first
  // call. Capture the checkpoint between clearing "stop" and saying hello.
  const once = first(queued, "stop");
  const twice = first(once.saved, "stop");
  const save = twice.save.bind(twice);
  let gap;
  twice.save = () => {
    save();
    if (!twice.story.line) gap = twice.saved;
  };
  until(twice, () => twice.story.line?.id === "meet");
  assert.equal(gap.dream.nextGreeting, "meet");
  first(gap, "meet");
  first(twice.saved, "meet");
  const old = { ...queued, dream: { ...queued.dream, nextGreeting: undefined } };
  first(old, "meet");

  const lift = first(borrowed, "meet");
  lift.yaw = 0;
  lift.keys.add("KeyW");
  until(lift, () => lift.story.city);
  assert(lift.saved.dream.umbrella);
  assert.notEqual(lift.saved.dream.nextGreeting, "stop");
  const town = read(lift.saved);
  assert(town.story.city && town.story.umbrella);
  assert.notEqual(town.story.nextGreeting, "stop");
};
