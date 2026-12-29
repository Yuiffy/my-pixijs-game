// One continuous pan and the old two-press gesture must frame the same
// two lines. Pointing at a signature first or holding still is never enough.
const assert = require("node:assert/strict");

module.exports = ({ read, city }) => {
  let count = 0;
  const start = () => read(city(7, { years: { address: 2, past: ["sat", "sat"] } }));
  for (const fps of [30, 60, 120]) for (const key of ["KeyE", "MouseLeft", "Space"]) {
    for (const method of ["sweep", "separate", "phone", "interrupt", "pouch"]) {
      const p = start();
      const a = p.years;
      const advance = ms => {
        for (let i = 0; i < (fps * ms) / 1000; i++) p.tick(1 / fps);
      };
      const point = (id, x = 0, z = -0.79) => {
        p.x = x;
        p.z = z;
        const q = a.snapshot().targets.find(t => t.id === id);
        assert(q, id);
        p.yaw = Math.atan2(q.x - x, q.z - z);
        p.pitch = Math.atan2(q.y - p.eye, Math.hypot(q.x - x, q.z - z));
        assert.equal(a.near?.id, id);
        return q;
      };
      const down = () => { p.keys.add(key); a.beginPress(); };
      const up = () => { p.keys.clear(); a.release(); advance(55); };
      const press = (id, x, z) => {
        const q = point(id, x, z);
        down();
        advance(q.hold * 1000 + 90);
        up();
      };
      advance(1100);
      press("form", 1.05);
      assert(a.read && !a.mobile);
      assert(!a.snapshot().targets.some(t => t.id === "form"), "Phone too far away");
      press(method === "phone" ? "phone" : "form");
      assert(a.mobile && !a.sent && !a.proof);
      point("form");
      assert(a.inFocus);
      down();
      advance(370);
      assert(a.held > 0 && !a.proof);
      if (method === "interrupt") {
        p.yaw = Math.PI;
        advance(1000);
        assert(!a.held && !a.holding && !a.sent && !a.proof);
        up();
        point("form");
        down();
      }
      advance(2010);
      assert(a.proof === 1 && !a.sent && !a.inFocus && !a.held);
      if (method === "pouch") {
        up();
        press("pouch", -2.16, -1.03);
        assert(a.packed && !a.mobile && !a.snapshot().targets.some(t => t.id === "form"));
        press("pouch", -2.16, -1.03);
        assert(a.mobile && a.proof === 1);
      }
      if (method === "separate" || method === "pouch") {
        up();
        point("form");
        advance(1120);
        assert(!a.sent && !a.held);
        down();
      } else {
        assert.equal(a.holding, "form");
        point("form");
      }
      assert(a.inFocus && !a.sent);
      advance(382);
      assert(a.held > 0 && !a.sent);
      advance(470);
      assert(a.proof === 2 && a.sent && !a.resolved);
      assert(!a.holding && !a.held);
      up();
      assert.equal(a.task, "dial");
      assert.equal(read().years.proof, 0);
      count++;
    }
  }
  console.log("Contract, phone, continuous framing, cancellation and separate exposures passed", count);
};
