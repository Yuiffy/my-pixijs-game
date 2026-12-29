const assert = require("node:assert/strict");

// Reaching the desk, looking at a price and agreeing to pay are different
// actions. No fixture mutates the loan flags to skip past the hard part.
module.exports = ({ read, city }) => {
  const seed = () => city(0, {
    dream: {
      chapter: "date",
      round: 1,
      toasts: [],
      messages: ["one", "two"],
      meetings: ["proof", "offered"],
      hours: { inside: true, kept: [true, null, null] },
    },
  });
  let count = 0;
  for (const rate of [30, 60, 120]) {
    for (const route of ["walk", "back", "use", "click", "keys", "wheel"]) {
      for (const sign of [false, true]) {
        const p = read(seed());
        const h = p.story.hours;
        const step = (seconds, key) => {
          if (key) p.keys.add(key);
          for (let i = 0; i < seconds * rate; i++) p.tick(1 / rate);
          if (key) p.keys.delete(key);
        };
        step(0.76);
        Object.assign(p, { x: 300, z: 6.71, yaw: 0, pitch: -0.16 });
        p.use();
        step(0.84);
        assert(h.credit && !h.done);
        assert.equal(h.hint(p), "放下试算表");
        assert.equal(h.choice, null);
        const before = read(p.saved).story.hours;
        assert(!before.done && !before.confirmed && !before.started);
        if (route === "walk") step(0.21, "KeyW");
        if (route === "back") step(0.21, "KeyS");
        if (route === "use") p.use();
        if (route === "click") p.toss();
        if (route === "keys") {
          step(0.61, "KeyA");
          assert.equal(h.months, 240);
          assert.equal(h.payment, 6350);
          step(1.04, "KeyD");
          assert.equal(h.months, 360);
          assert.equal(h.payment, 4980);
        }
        if (route === "wheel") {
          h.wind(0.35);
          step(0.42);
          h.wind(-0.46);
          step(0.42);
          assert(h.short && h.long);
        }
        assert(h.confirmed && !h.credit && !h.done, route);
        assert.equal(h.choice, null);
        assert.equal(read(p.saved).story.hours.choice, null);
        // Moving to either counter with a held key cannot auto-sign.
        step(0.15, "KeyE");
        Object.assign(p, sign ? { x: 302.12, z: 14.67, yaw: 0 } : { x: 296.57, z: 12.87, yaw: -Math.PI / 2 });
        step(1.4, "KeyE");
        assert(!h.done && !h.held);
        step(0.12);
        step(0.45, "KeyE");
        assert(h.held > 0 && !h.done);
        h.release();
        assert.equal(h.held, 0);
        step(1.32, "KeyE");
        assert.equal(h.choice, !sign);
        assert.equal(read(p.saved).story.hours.choice, !sign);
        count++;
      }
    }
  }
  console.log("Loan quote, both counters, cancellation and reload passed", count);
};
