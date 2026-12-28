const assert = require("node:assert/strict");

// A fast decision can arrive before the parent has finished speaking.
// Continue should hear the offer and the answer once, even across the door.
module.exports = ({ read, city, firstHoliday }) => {
  function step(p, frames, key) {
    if (key) p.keys.add(key);
    for (let i = 0; i < frames; i++) p.tick(1 / 60);
    if (key) p.keys.delete(key);
  }
  function shift(round) {
    return read(city(0, {
      dream: {
        chapter: "date",
        round,
        toasts: [],
        messages: ["one", "two", "three"].slice(0, round + 1),
        meetings: ["proof", "offered", "returned"].slice(0, round + 1),
        hours: { inside: true, kept: [0, 1, 2].map(i => (i < round ? i === 1 : null)) },
      },
    }));
  }
  const tails = [
    ["deskTake", "freeFilm"],
    ["saleDad", "saleKeep", "keepFilm"],
    ["hallPaper", "hallKeep", "lastFerry"],
  ];
  function listen(p, frames = 1500) {
    const heard = [];
    for (let frame = 0; frame < frames; frame++) {
      p.tick(1 / 60);
      const id = p.story.line?.id;
      if (id && heard.at(-1) !== id) heard.push(id);
    }
    return heard;
  }
  function redDoor(seed) {
    function open(data = seed) {
      const p = read(data);
      Object.assign(p, { x: 304.25, z: 22.63, yaw: 0, pitch: 0 });
      step(p, 76, "KeyE");
      assert(p.story.hours.schedule.active);
      return p;
    }
    // Peek in and run straight to the pier. Even a reload on the other
    // side should hear the whole reply, including the seat-card answer.
    const peek = open();
    Object.assign(peek, { x: 300, z: 26.8 });
    step(peek, 1);
    const pier = [...tails[2], "shoreLine"];
    assert.deepEqual(Array.from(peek.saved.dream.hours.reply), pier);
    assert.deepEqual(listen(read(peek.saved)).slice(0, pier.length), pier);

    const back = open();
    step(back, 64);
    back.z = 26;
    assert.deepEqual(listen(back, 660), ["hallPaper", "hallKeep"]);
    assert.deepEqual(Array.from(back.saved.dream.hours.reply), ["lastFerry"]);
    Object.assign(back, { x: 300, z: 22.63 });
    step(back, 1);
    assert.equal(back.story.line.id, "lastFerry");

    // The loan echo can still be audible on arrival. It is not part of
    // the checkpoint at the pier, nor should it invalidate that reply.
    const loan = JSON.parse(JSON.stringify(seed));
    loan.dream.hours.kept = [true, false, true];
    const echo = open(loan);
    step(echo, 660);
    echo.z = 25.8;
    step(echo, 1);
    assert.equal(echo.story.line.id, "saleDad");
    Object.assign(echo, { x: 300, z: 26.8 });
    step(echo, 1);
    assert.deepEqual(Array.from(echo.saved.dream.hours.reply), ["lastFerry", "shoreLine"]);

    // Press on the exact frame the seat-card answer ends, then wait at
    // the open door before committing to the corridor.
    const through = read(seed);
    Object.assign(through, { x: 304.25, z: 22.63, yaw: 0, pitch: 0 });
    step(through, 588);
    assert.equal(through.story.line.id, "hallKeep");
    step(through, 1, "MouseLeft");
    assert(!through.story.line);
    step(through, 75, "MouseLeft");
    assert(through.story.hours.schedule.active);
    assert.deepEqual(listen(through, 240), []);
    through.z = 47.65;
    assert.deepEqual(listen(through), ["loopAsk", "loopReply", "loopChild"]);

    // Without two evenings, the pier stays shut.
    const missed = JSON.parse(JSON.stringify(seed));
    missed.dream.hours.kept = [false, false, true];
    missed.dream.hours.reply = ["hallPaper", "hallKeep", "keepFilm", "missFilm"];
    const late = open(missed);
    step(late, 660);
    late.x = 300;
    assert(!late.story.hours.unlocked);
    assert.deepEqual(listen(late, 350), ["keepFilm", "missFilm"]);
  }
  function florist(seed) {
    const runner = read(seed);
    step(runner, 359);
    Object.assign(runner, { x: 207.46, z: 23.5, yaw: -0.454, pitch: -0.208 });
    step(runner, 35);
    assert.equal(runner.story.line.id, "saleKeep");
    assert.equal(runner.story.messages.filter(id => id === "three").length, 1);
    assert(runner.story.before.near(runner));
    runner.keys.add("KeyE");
    runner.use();
    assert.equal(runner.story.before.phase, "receive");
    const heard = [];
    for (let frame = 0; frame < 1000; frame++) {
      runner.tick(1 / 60);
      const id = runner.story.line?.id;
      if (id && heard.at(-1) !== id) heard.push(id);
      if (runner.story.before.ready(runner)) break;
    }
    assert.deepEqual(heard, ["saleKeep", "keepFilm", "flowerHi", "flowerAsk", "flowerPrivate"]);
    step(runner, 120);
    assert.equal(runner.story.before.push, 0);
    runner.keys.clear();
    step(runner, 2);
    step(runner, 98, "KeyE");
    assert.equal(runner.story.before.result, "returned");

    // Walk away before she can speak. Loading resumes the same goodbye.
    const left = read(seed);
    step(left, 359);
    Object.assign(left, { x: 207.46, z: 23.5 });
    step(left, 37);
    left.z = 18;
    step(left, 2);
    assert.equal(left.saved.dream.farewell, "flowerHi");
    const back = read(left.saved);
    step(back, 1);
    assert.equal(back.story.line.id, "saleKeep");
    step(back, 474);
    assert.equal(back.story.line.id, "flowerHi");
    step(back, 273);
    assert.equal(back.story.line.id, "flowerLeft");
    assert.equal(back.story.messages.filter(id => id === "three").length, 1);
  }
  tails.forEach((reply, i) => {
    const p = shift(i);
    step(p, 45);
    Object.assign(p, { x: 300, z: 6.71, yaw: 0, pitch: -0.16 });
    if (i < 2) p.use();
    if (i === 1) {
      step(p, 39, "KeyA");
      step(p, 63, "KeyD");
    }
    step(p, 2);
    Object.assign(p, i ? { x: 296.57, z: 12.87, yaw: -Math.PI / 2 } : { x: 302.12, z: 14.67 });
    step(p, 2);
    step(p, 76, "KeyE");
    assert.deepEqual(Array.from(p.saved.dream.hours.reply), reply);
    const hall = read(p.saved);
    step(hall, 1);
    hall.story.replay(hall);
    assert.equal(hall.story.line.id, reply[0]);
    Object.assign(hall, { x: 300, z: 26.8 });
    step(hall, 1);
    const expected = i === 2 ? [...reply, "shoreLine"] : reply;
    const resume = read(hall.saved);
    const heard = listen(resume);
    assert.deepEqual(heard.slice(0, expected.length), expected);
    assert(!resume.saved.dream.hours.reply);
    if (i === 2) redDoor(p.saved);
    if (i === 1) {
      assert.equal(heard[expected.length], "three");
      florist(hall.saved);
    }
    const retry = read(p.saved);
    retry.retryNote(i);
    assert.equal(retry.saved.dream.hours.kept[i], null);
    assert(!retry.saved.dream.hours.reply);
    step(retry, 45);
    Object.assign(retry, { x: 300, z: 6.71, yaw: 0, pitch: -0.16 });
    if (i < 2) retry.use();
    step(retry, 383);
    const motive = ["freeFilm", "saleDad", "hallPaper"][i];
    assert.equal(retry.story.line.id, motive);
    retry.story.replay(retry);
    assert.equal(retry.story.line.id, motive);

    // No reply on old checkpoints, nor one belonging to a different desk.
    for (const other of [undefined, tails[(i + 1) % 3]]) {
      const old = JSON.parse(JSON.stringify(p.saved));
      old.dream.hours.reply = other;
      const legacy = read(old);
      step(legacy, 1);
      assert(!legacy.saved.dream.hours.reply);
      assert.equal(legacy.story.line?.id, i === 2 ? "forkMom" : undefined);
    }
  });

  const seed = firstHoliday();
  seed.years.train = ["freeFilm", "deskKeep", "keepFilm"];
  const train = read(seed);
  step(train, 375);
  assert.deepEqual(Array.from(train.saved.years.train), ["deskKeep", "keepFilm"]);
  const back = read(train.saved);
  step(back, 1);
  assert.equal(back.story.line.id, "deskKeep");
};
