// Stress the order of the second visit without waiting for every line at
// the table. The ledger, telephone, book and bowl all use gameplay input.
const assert = require("node:assert/strict");

module.exports = ({ read, city }) => {
  let count = 0;
  for (const fps of [30, 60, 120]) for (const start of [1.3, 5, 7]) {
    for (const salary of [true, false]) for (const reserved of [true, false]) {
      for (const prior of ["deposit", "oldBook", "neither"]) {
        const save = city(4, {
          years: { address: 1, past: ["sat"] },
          items: [...(salary ? [3] : []), ...(prior === "oldBook" ? [5] : [])],
        });
        save.dream.hours = { inside: false, kept: [true, prior !== "deposit", true], reserved };
        read(save);
        const p = read();
        const a = p.years;
        const heard = [];
        const wait = seconds => {
          for (let j = 0; j < fps * seconds && p.years; j++) {
            p.tick(1 / fps);
            if (a.cue && heard.at(-1) !== a.cue.id) heard.push(a.cue.id);
          }
        };
        const use = (id, x = 0, z = -0.8) => {
          p.x = x;
          p.z = z;
          const q = a.snapshot().targets.find(t => t.id === id);
          assert(q, id);
          p.yaw = Math.atan2(q.x - x, q.z - z);
          p.pitch = Math.atan2(q.y - p.eye, Math.hypot(q.x - x, q.z - z));
          assert.equal(a.near?.id, id);
          p.keys.add("KeyE");
          a.beginPress();
          wait(q.hold + 0.08);
          a.release();
          p.keys.clear();
        };
        wait(start);
        use("book");
        wait(0.65);
        use("pay", 2.15, -1);
        for (let i = a.ledger.index; i < a.ledger.target; i++) a.turn(1);
        a.beginPress();
        assert.equal(a.visit, reserved);
        if (!reserved) use("dial", -2.15, -1);
        use("book");
        assert(a.resolved);
        use("bowl");
        wait(60);
        const cue = prior === "neither" ? "yrMe14" : "yrMe13";
        const sums = salary ? "yrMe07" : "yrMe08";
        assert.deepEqual(heard.filter(id => ["yrMe13", "yrMe14", "yrMe07", "yrMe08"].includes(id)), [cue, sums]);
        assert.equal(heard.includes("yrCaller03"), !reserved);
        assert.equal(heard.includes("yrMe09"), reserved);
        assert.deepEqual(Array.from(read().homecoming.past), ["sat", "sat"]);
        count++;
      }
    }
  }
  // An older final checkpoint lacks the departure snapshot. Keep only
  // things the player could have brought onto that particular train.
  const legacy = city(7, {
    items: [0, 2, 3, 4, 5, 6, 8],
    years: { address: 2, past: ["sat", "left"] },
  });
  legacy.dream.hours = { inside: false, kept: [true, false, true], reserved: true };
  const old = read(legacy);
  old.retryHoliday(1);
  const visit = read();
  assert.deepEqual(Array.from(visit.items), [0, 2, 3, 4]);
  assert.deepEqual(Array.from(visit.story.hours.kept), [true, false, true]);
  assert(visit.years.reserved && visit.years.savedPay);
  console.log("Passbook, wages, appointments and older checkpoints passed", count);
};
