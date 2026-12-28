const assert = require("node:assert/strict");

// Enter each ending through the room's actual interactions. The station
// photo and both keepsakes predate the second trip, the print and wedding
// guest belong to the stretch between the second and third trips.
function fail(p, outcome) {
  const a = p.years;
  const advance = frames => {
    for (let i = 0; i < frames; i++) p.tick(1 / 60);
  };
  const use = (id, x, z) => {
    p.x = x;
    p.z = z;
    const target = a.snapshot().targets.find(t => t.id === id);
    assert(target, id);
    const dx = target.x - x;
    const dz = target.z - z;
    p.yaw = Math.atan2(dx, dz);
    p.pitch = Math.atan2(target.y - p.eye, Math.hypot(dx, dz));
    assert.equal(a.near?.id, id);
    p.keys.add("KeyE");
    a.beginPress();
    advance(Math.ceil(target.hold * 60) + 2);
    a.release();
    p.keys.clear();
  };
  advance(60);
  if (outcome === "low") use("work", 2.19, -1.08);
  else {
    if (outcome === "school") {
      use("phone", 0, -0.74);
      use("pouch", -2.19, -1.08);
    }
    use("door", 0, -2.49);
    p.yaw = Math.PI;
    p.keys.add("KeyW");
  }
  for (let i = 0; i < 1200 && !a.ending; i++) p.tick(1 / 60);
  assert.equal(a.ending, outcome);
  a.skip();
}

module.exports = ({ read, city }) => {
  const print = "data:image/jpeg;base64,/9j/dGVzdA==";
  const walk = { seen: true, photo: true, print };
  for (const flags of [{ dryer: true, mended: true }, { dryer: true }, { mended: true }, {}]) {
    const station = read(city(3, { ...flags, walk, homecoming: { past: ["sat"] } }));
    station.stage = 4;
    station.homeward(1);
    const { train } = station.homecoming;
    assert(train);
    for (const outcome of ["fight", "low", "school"]) {
      const past = ["sat", outcome === "low" ? "work" : outcome === "school" ? "sat" : "left"];
      for (const year of [0, 1, 2]) {
        const game = read(city(7, {
          ...flags,
walk,
keptPrint: true,
          side: { visit: { helper: 4, drawing: true } },
          homecoming: { past, train },
          years: { address: 2, past },
        }));
        fail(game, outcome);
        game.retryHoliday(year);
        for (const p of [game, read()]) {
          assert.equal(p.years.year, year);
          assert.equal(p.years.ending, null);
          assert.deepEqual(Array.from(p.years.past), past.slice(0, year));
          assert.equal(p.dryer, year > 0 && !!flags.dryer);
          assert.equal(p.stitch > 0, year > 0 && !!flags.mended);
          assert.equal(p.walk.story.print, year > 0 ? print : undefined);
          assert.equal(p.keptPrint, year === 2);
          assert.equal(p.side.visit.helper, year === 2 ? 4 : -1);
        }
      }
    }
  }
  // Saves from before train departures were recorded can have neither
  // flag, even when there is a photograph.
  const past = ["sat", "away"];
  const legacy = read(city(7, { walk, years: { address: 1, past } }));
  legacy.retryHoliday(1);
  const resumed = read();
  assert.equal(resumed.years.year, 1);
  assert.equal(resumed.dryer, false);
  assert.equal(resumed.stitch, 0);
  assert.equal(resumed.walk.story.print, print);
};
