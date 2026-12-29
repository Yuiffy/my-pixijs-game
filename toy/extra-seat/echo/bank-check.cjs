// Three ways through the same meal. Neither a second proof of income nor
// a trip to the cabinet is required to put the passbook back on Dad's side.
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
        const route = start === 5 ? "pay" : start === 7 && !reserved ? "call" : "table";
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
        if (route === "pay") {
          use("pay", 2.15, -1);
          assert(a.accounted && !a.bank && !a.resolved);
        }
        use("book");
        wait(0.65);
        assert(a.bank && !a.resolved);
        assert.equal(a.task, "book");
        assert.equal(a.snapshot().carrying, "");
        assert.equal(a.snapshot().passbook.sale, prior === "deposit" ? "paid" : "torn");
        assert.equal(a.snapshot().targets.some(t => t.id === "dial"), !reserved);
        assert.equal(a.visit, reserved);
        if (route === "call") {
          use("dial", -2.15, -1);
        } else {
          assert.equal(a.near.id, "book");
          p.keys.add("KeyE");
          a.beginPress();
          wait(0.48);
          assert(a.slide > 0.24 && !a.resolved);
          p.keys.clear();
          wait(0.48);
          assert(!a.slide && !a.resolved);
          use("book");
        }
        wait(0.52);
        assert.equal(a.slide, 1);
        assert.equal(a.visit, reserved || route === "call");
        assert.equal(a.accounted, route === "pay");
        assert(a.resolved);
        use("bowl");
        assert(a.bridge.includes(reserved ? "017" : route === "call" ? "九点" : "现场号"));
        assert(a.bridge.includes("垫平了饭桌"));
        assert(a.snapshot().passbook.slip.includes(reserved ? "017" : route === "call" ? "09:00" : "现场号"));
        wait(60);
        const cue = prior === "neither" ? "yrMe14" : "yrMe13";
        const sums = salary ? "yrMe07" : "yrMe08";
        const remarks = heard.filter(id => ["yrMe13", "yrMe14", "yrMe07", "yrMe08"].includes(id));
        assert.deepEqual(remarks, route === "pay" ? [sums, cue] : [cue]);
        assert.equal(heard.includes("yrDad13"), route === "pay");
        assert.equal(heard.includes("yrCaller03"), route === "call");
        assert.equal(heard.filter(id => id === "yrDad10").length, 1);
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
