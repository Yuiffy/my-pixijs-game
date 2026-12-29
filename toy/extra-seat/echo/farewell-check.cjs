// Real movement, the real dialogue queue and the same checkpoint reader
// as the game. The only shortcut in this test is the start of a chapter.
const assert = require("node:assert/strict");

module.exports = ({ read, city, meetingPaths, datePlan }) => {
  function visit(round, hz = 60) {
    const data = city(0, {
      dream: {
        chapter: "date",
        round,
        retry: 0,
        toasts: [],
        messages: ["home", "one", "two", "three"].slice(0, round + 2),
        meetings: ["proof", "offered"].slice(0, round),
        hours: { inside: false, kept: [0, 1, 2].map(i => (i < round ? true : null)) },
      },
    });
    const p = read(data);
    const s = p.story;
    const b = s.before;
    let chase = 0;
    let blocked = 0;
    let bowls = 0;
    p.sound = id => { if (id === "porcelain") bowls++; };
    function tick() {
      const { z } = p;
      p.tick(1 / hz);
      assert.equal(p.mode, "play");
      if (s.chase) chase++;
      if (z > 48 && Math.abs(p.z - z) < 0.0001 && p.keys.has("KeyW")) blocked++;
    }
    function wait(seconds) {
      for (let i = 0; i < Math.round(seconds * hz); i++) tick();
    }
    function until(done) {
      for (let i = 0; i < 30 * hz && !done(); i++) tick();
      assert(done(), JSON.stringify([round, hz, p.x, p.z, s.line?.id, b.phase]));
    }
    function sprint(yaw, done) {
      p.yaw = yaw;
      p.keys.add("KeyW");
      p.keys.add("ShiftLeft");
      until(done);
      p.keys.clear();
    }
    const go = (x, z) => sprint(Math.atan2(x - p.x, z - p.z), () => Math.hypot(x - p.x, z - p.z) < 2.48 / hz);
    const look = q => { p.yaw = Math.atan2(q.x - p.x, q.z - p.z); };
    for (const q of meetingPaths[round]) go(q.x, q.z);
    look(s.seat);
    p.pitch = -0.208;
    until(() => b.near(p));
    p.use();
    if (!round) {
      look(datePlan.table);
      p.pitch = -0.421;
      wait(0.5);
      assert(b.frame(p).ok);
      p.toss();
    } else if (round === 1) {
      for (let i = 0; i < 12; i++) b.wind(0.054);
      until(() => b.phase === "found");
    } else {
      until(() => b.near(p));
      p.keys.add("KeyE");
      until(() => b.result === "returned");
      p.keys.clear();
    }
    return { p, s, b, go, sprint, wait, until, tab: () => s.togglePhone(p), stats: () => ({ blocked, chase, bowls }) };
  }

  // Quick scroll before Fang has even finished her first line. Reading
  // the phone must not put the film away or withdraw the ticket early.
  for (const hz of [30, 60, 120]) {
    const { p, s, b, until, wait, tab, stats } = visit(1, hz);
    tab();
    wait(9);
    assert.equal(b.detail(p), 0);
    tab();
    until(() => s.line?.id === "reelHere");
    assert.equal(b.viewer, 1);
    for (let i = 0; i < 2; i++) {
      p.listening = true;
      wait(0.8);
      assert(b.detail(p) > 0.97);
      p.listening = false;
      wait(0.6);
      assert(b.detail(p) < 0.03);
    }
    assert.equal(stats().bowls, 1);
    until(() => b.phase === "offer");
    assert.equal(b.viewer, 0);
    p.use();
    tab();
    wait(17);
    tab();
    until(() => s.line?.id === "reelAsk");
    assert.equal(b.rightTicket, 1);
    tab();
    wait(14);
    tab();
    until(() => s.line?.id === "reelNo");
    assert.equal(b.rightTicket, 1);
    wait(3.6);
    assert.equal(b.rightTicket, 0);
  }

  for (const [round, id, next] of [
    [0, "benchDeal", "benchDone"],
    [0, "benchDone", "benchShiver"],
    [1, "reelLaugh", "reelAsk"],
    [1, "reelAsk", "reelNo"],
    [2, "flowerPrivate", "flowerNo"],
    [2, "flowerNo", "flowerFine"],
  ]) {
    const { p, s, b, wait, tab, until } = visit(round);
    if (round === 1) { until(() => b.phase === "offer"); p.use(); }
    until(() => s.line?.id === id);
    wait(0.12);
    const during = p.saved;
    tab();
    until(() => !s.line);
    wait(1);
    const between = p.saved;
    assert.equal(during.dream.farewell, id);
    assert.equal(between.dream.farewell, next);
    s.replay(p);
    assert(!s.line);
    tab();
    wait(0.62);
    assert.equal(s.line?.id, next);
    const reload = read(between);
    let cups = 0;
    reload.sound = name => { if (name === "glass") cups++; };
    if (next === "benchShiver") assert(!reload.story.before.showThird);
    for (let i = 0; i < 40; i++) reload.tick(1 / 60);
    assert.equal(reload.story.line?.id, next);
    assert.equal(cups, Number(next === "benchShiver"));
    assert.equal(reload.story.before.result, b.result);
  }

  for (const hz of [30, 60, 120]) for (const turn of [true, false]) for (const phone of [true, false]) {
    const { p, s, b, go, sprint, until, tab, stats, wait } = visit(2, hz);
    if (phone) {
      tab();
      until(() => !s.line);
      s.replay(p);
      assert(!s.line);
    }
    go(208.5, 23.5);
    go(220, 23.5);
    go(220, 43.5);
    assert(s.echoDoor);
    assert.equal(b.result, "returned");
    if (turn) {
      until(() => s.chase);
      p.yaw = Math.PI;
      wait(0.22);
      assert(s.echoDoor);
      wait(0.8);
      assert(!s.echoDoor);
    } else {
      const { x, pitch } = p;
      sprint(0, () => s.eventFlags.has("backThrough"));
      assert(p.z > 0.49 && p.z < 0.67);
      assert.equal(p.x, x);
      assert.equal(p.pitch, pitch);
      assert.equal(p.yaw, 0);
      assert(!s.phone && !s.echoDoor);
      assert.equal(b.result, "returned");
    }
    sprint(0, () => s.hours.inside);
    assert.equal(stats().blocked, 0);
    assert(stats().chase > hz);
    assert.equal(s.before.record[2], "returned");
    assert(!s.echoDoor);
  }
  console.log("Film, phone, six queued replies, cup landing and twelve early exits passed");
};
