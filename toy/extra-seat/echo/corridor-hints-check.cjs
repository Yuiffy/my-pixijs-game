const assert = require("node:assert/strict");

module.exports = ({ read, city, dreamHUD, visibility }) => {
  const previous = visibility.getElementById;
  visibility.getElementById = () => ({
    textContent: "", dataset: {}, classList: { remove() {} }, style: { setProperty() {} },
  });
  try {
    for (const chapter of ["feast", "second"]) {
      const p = read(city(0, { dream: { chapter, round: 0, toasts: [], messages: [] } }));
      const sound = chapter === "second" ? "雨声" : "碰杯声";
      const pin = (x, z, title = "↓") => {
        Object.assign(p, { x, z });
        const marks = [];
        dreamHUD(p, (i, q, y, label, text) => marks.push({ q, label, text }));
        assert.equal(marks.length, p.guided ? 1 : 0);
        if (!p.guided) return null;
        const [mark] = marks;
        assert.equal(mark.label, title);
        assert.equal(mark.text, `${sound}  ${Math.round(Math.hypot(x - 100, z - 46))} m`);
        return mark.q;
      };
      assert.equal(pin(100, 16), null);
      p.listening = true;
      assert.equal(pin(100, 16), null);
      for (let i = 0; i < 13; i++) p.tick(1 / 60);
      assert.equal(pin(100, 8, "门").z, 46);
      assert.equal(Math.sign(pin(100, 16).x - 100), chapter === "second" ? 1 : -1);
      for (const side of [-1, 1]) {
        const turn = pin(100 + side, 16.9);
        assert((turn.x - 100) * side > 1.7 && turn.z < 17.2);
        assert(pin(100 + side * 1.72, 20).z > 23.9);
        assert.equal(pin(turn.x, 24.5).x, 100);
        assert.equal(pin(100, 31, "门").z, 46);
        assert.equal(pin(turn.x, 23).x, turn.x);
      }
      assert(pin(94.6, 20.1).z < 21.5);
      p.listening = false;
      assert.equal(pin(100, 16), null);
    }
  } finally {
    visibility.getElementById = previous;
  }
};
