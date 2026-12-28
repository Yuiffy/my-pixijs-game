const assert = require("node:assert/strict");

// The title and restart prompt describe the saved landing, even while a
// different chapter is open. Exercise the same Play.begin(true) as Continue.
module.exports = ({ read, city, firstHoliday, nightAt, bookmark, Play, replayHomecoming }) => {
  const enter = (seed, title) => {
    const p = read(seed);
    assert.equal(bookmark(seed), title);
    assert.equal(bookmark(p.saved), title);
    return p;
  };
  const chapters = [
    "团年饭", "28 岁 · 汀岸里", "30 岁 · 最后一位", "30 岁 · 先别发群里",
    "30 岁 · 两碗云吞面", "30 岁 · 棠下站", "30 岁 · 末班车", "31 岁 · 样板房",
    "31 岁 · 替班", "32 岁 · 西堤暗房", "32 岁 · 婚宴", "32 岁 · 三扇门",
  ];
  chapters.forEach((title, i) => {
    const p = enter(nightAt(i), title);
    assert.equal(!!p.lab, i === 9);
  });
  const date = (round, changes) => {
    const seed = nightAt(1);
    Object.assign(seed.dream, { round }, changes);
    return seed;
  };
  enter(date(0, { chapter: "second" }), "又醒了");
  enter(date(2, { chapter: "together", met: true }), "30 岁 · 同一把伞");
  const meetings = ["proof", "offered", "returned"];
  const dates = [
    ["28 岁 · 汀岸里", "露台", "firstRumor", "28 岁 · 设计部"],
    ["29 岁 · 未晚咖啡", "吧台", "secondRumor", "29 岁 · 样板间"],
    ["30 岁 · 木棉花房", "花墙", "thirdRumor", "30 岁 · 春茗阁"],
  ];
  dates.forEach(([venue, table, farewell, room], i) => {
    const record = meetings.slice(0, i + 1);
    const lift = enter(date(i, { meetings: record }), venue);
    const reply = enter(date(i, { meetings: record, farewell }), venue + table);
    assert.equal(reply.story.before.pending, farewell);
    assert.notEqual(reply.z, lift.z);
    for (const choice of [true, false]) {
      const kept = [0, 1, 2].map(j => (j < i ? true : j === i ? choice : null));
      const p = enter(date(i, { hours: { inside: true, kept } }), `${room}连廊`);
      assert.equal(p.story.hours.stage, "hall");
      p.retryNote(i);
      assert.equal(bookmark(p.saved), room);
      assert.equal(read().story.hours.stage, "entry");
    }
  });
  for (const joined of [0, 1, 2]) {
    const screening = { joined, shown: joined === 2, stayed: false };
    const hours = { inside: false, kept: [true, true, true] };
    const p = enter(date(2, { hours, screening }), joined ? "30 岁 · 码头放映机旁" : "30 岁 · 西堤码头");
    assert(p.story.wharf.active);
    assert.equal(p.story.wharf.joined, joined);
  }
  for (const [age, seed] of [[28, firstHoliday()], [30, city(4, { years: { address: 1, past: ["sat"], train: [] } })]]) {
    const p = enter(seed, `${age} 岁 · 回乡列车`);
    assert(p.years.travel);
    for (let n = 0; n < 360 && p.years.travel; n++) p.tick(1 / 60);
    assert.equal(enter(p.saved, `${age} 岁 · 回家过年`).years.travel, 0);
  }
  const oldHouse = past => city(7, { years: { address: 1, past } });
  const visit = enter(oldHouse(["sat", "spoke"]), "32 岁 · 回家过年");
  assert.equal(visit.years.year, 2);
  visit.revisit(9, nightAt(9));
  assert(visit.lab);
  assert.equal(bookmark(visit.saved), "32 岁 · 回家过年");
  assert(enter(oldHouse(["sat", "spoke", "sat"]), "32 岁 · 天亮").echoes.meal.reconciled);

  // An old save can hold its only dinner history inside the visit itself.
  // Compare selecting a chapter directly with pressing Continue first.
  const dawn = { stage: 7, time: 1180, lost: 0, years: { address: 1, past: ["sat", "spoke", "sat"] } };
  for (const [seed, expected] of [
    [dawn, ["sat", "spoke"]],
    [oldHouse(["work", "sat"]), ["work", "sat"]],
    [oldHouse(["spoke"]), ["spoke", "away"]],
    [oldHouse(["sat", "unknown"]), ["away", "away"]],
    [city(7, { homecoming: { past: ["left", "sat"] }, years: { address: 8, past: ["sat", "sat"] } }), ["left", "sat"]],
    [city(4, { years: { address: 1, past: ["sat"], train: [] } }), ["sat", "away"]],
  ]) {
    const continued = read(seed);
    continued.toTitle();
    for (const source of [new Play(), continued]) {
      const original = JSON.stringify(source.saved);
      source.begin(false, true, false, true);
      assert.deepEqual(Array.from(source.homecoming.past), expected.slice(0, 1));
      source.toTitle();
      for (const index of [6, 9, 10, 11]) {
        const entry = nightAt(index);
        entry.homecoming = replayHomecoming(source.saved);
        source.revisit(index, entry);
        assert.deepEqual(Array.from(source.homecoming.past), index === 6 ? expected.slice(0, 1) : expected);
        source.toTitle();
      }
      assert.equal(JSON.stringify(source.saved), original);
    }
    assert.equal(JSON.stringify(new Play().saved), JSON.stringify(seed));
  }

  // 自然醒 is a film. 回到连廊 and 重回春茗阁 lead to different saves.
  const hours = { inside: true, kept: [true, true, true] };
  const p = enter(date(2, { meetings, hours }), "30 岁 · 春茗阁连廊");
  Object.assign(p, { x: 295.75, z: 22.58, yaw: 0, pitch: -0.036 });
  for (let i = 0; i < 12; i++) p.tick(1 / 60);
  p.keys.add("KeyE");
  for (let i = 0; i < 80; i++) p.tick(1 / 60);
  p.keys.clear();
  assert.equal(p.story.hours.end, "rest");
  for (let i = 0; i < 1800 && p.mode !== "end"; i++) p.tick(1 / 60);
  assert.equal(p.mode, "end");
  assert.equal(bookmark(p.saved), "30 岁 · 春茗阁连廊");
  p.begin(true);
  assert.equal(p.story.hours.stage, "hall");
  p.retryNote(2);
  assert.equal(enter(p.saved, "30 岁 · 春茗阁").story.hours.stage, "entry");
};
