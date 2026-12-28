const assert = require("node:assert/strict");

// Replaying the first failed shift used to rewind the calls but keep
// every reply. These are the message cuts from two such playthroughs.
module.exports = ({ read, firstHoliday }) => {
  const replies = ["declined", "offered", "returned"];
  const office = ["one", "firstOther"];
  const holiday = [...office, "deskBoss", "deskPaper"];
  const showroom = [...holiday, "two", "secondRumor"];
  const florist = [...showroom, "saleMom"];
  const old = (round, inside, messages, extra = {}) => {
    const seed = firstHoliday();
    delete seed.years;
    Object.assign(seed.dream, {
      round,
      messages,
      meetings: replies,
      hours: { inside, kept: replies.map((_, i) => (i < round ? true : null)) },
      ...extra,
    });
    return seed;
  };
  const history = p => Array.from(p.story.before.record);
  for (const [round, messages] of [[0, office], [1, showroom]]) {
    read(old(round, true, messages));
    const desk = read();
    assert.equal(desk.story.before.result, replies[round]);
    assert.deepEqual(history(desk), replies.map((v, i) => (i <= round ? v : null)));
  }

  const train = old(1, false, holiday);
  train.years = firstHoliday().years;
  const home = read(train);
  assert.equal(home.years.year, 0);
  home.returnToCity(["sat"]);
  for (const seed of [undefined, old(1, false, holiday), old(2, false, florist)]) {
    const p = read(seed);
    const { round, before } = p.story;
    assert.deepEqual(history(p), replies.map((v, i) => (i < round ? v : null)));
    assert.equal(before.step(p, 1 / 30, true), false);
    assert.equal(before.phase, "hello");
    assert.equal(p.story.line.id, round === 1 ? "reelHello" : "flowerHi");
  }

  // Do not replay a guest's introduction over an answer, a chase retry
  // or an older checkpoint without enough information to tell.
  for (const [round, messages, call, report, farewell] of [
    [1, holiday, "two", "secondRumor", "reelNo"],
    [2, florist, "three", "thirdRumor", "flowerFine"],
  ]) {
    for (const id of [farewell, round === 1 ? "reelLaugh" : "flowerPrivate"]) {
      const replying = read(old(round, false, messages, { farewell: id }));
      assert.equal(replying.story.before.pending, id);
      assert.equal(replying.story.before.step(replying, 1 / 30, true), false);
      assert.equal(replying.story.line.id, id);
    }
    for (const extra of [
      { messages: [...messages, call] }, { messages: [...messages, report] },
      { retry: 1 }, { hours: undefined },
    ]) {
      const p = read(old(round, false, messages, extra));
      assert.equal(p.story.before.result, replies[round]);
      assert.equal(p.story.before.step(p, 1 / 30, true), true);
    }
  }
};
