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
      // The lift button still works. Looking through the open doors, or
      // standing between them, should never advertise an unusable action.
      Object.assign(p, { x: 100, z: 44.7, yaw: 0, pitch: -0.1 });
      assert.equal(p.nearby?.label, "开门");
      p.use();
      assert.equal(p.nearby, null);
      p.listening = true;
      for (let i = 0; i < 38; i++) p.tick(1 / 60);
      assert.equal(p.nearby, null);
      const guided = z => {
        p.z = z;
        const signs = [];
        dreamHUD(p, (_index, q, _y, label, title) => signs.push({ q, label, title }));
        assert.equal(signs.length, 1);
        assert(signs[0].title.startsWith(sound));
        assert(signs[0].q.z > p.z);
        assert.equal(signs[0].label, "↓");
      };
      guided(44.7);
      p.yaw = Math.atan2(1.033, 45.839 - p.z);
      p.pitch = -0.31;
      assert.equal(p.nearby?.label, "关门");
      for (const z of [45.8, 46.04]) {
        guided(z);
        assert.equal(p.nearby, null);
        p.story.use(p, { kind: "portal", index: 1, label: "关门" });
        assert(p.story.openDoors[1]);
      }
      p.z = 44.7;
      p.use();
      assert(!p.story.openDoors[1]);
    }
    for (const [i, z, x, reach] of [[0, 5.5, 100.71, 6.85], [2, 66.8, 101, 67.67]]) {
      const p = read(city(0, { dream: { chapter: "feast", round: 0, toasts: [], messages: [] } }));
      for (let k = 0; k < 130; k++) p.tick(1 / 60);
      Object.assign(p, { x: 100, z: z - 1.1, yaw: 0, pitch: -0.13 });
      assert.equal(p.nearby?.index, i);
      p.use();
      for (let k = 0; k < 40; k++) p.tick(1 / 60);
      assert(p.story.openDoors[i]);
      assert.notEqual(p.nearby?.kind, "portal");
      p.z = z;
      assert.notEqual(p.nearby?.kind, "portal");
      p.z = reach;
      p.yaw = Math.atan2(x - p.x, 0);
      p.pitch = -0.48;
      assert.equal(p.nearby?.label, "关门");
      p.use();
      assert(!p.story.openDoors[i]);
    }
    for (const side of [-1, 1]) for (const key of ["KeyC", "KeyQ", "ShiftLeft", ""]) {
      const p = read(city(0, { dream: { chapter: "second", round: 0, toasts: [], messages: [] } }));
      const s = p.story;
      const { homeLife } = s;
      for (let k = 0; k < 780; k++) p.tick(1 / 60);
      let retreats = 0;
      p.sound = (id, q) => { if (id === "softStep" && q?.z === 28.052) retreats++; };
      Object.assign(p, { x: 100 + side * 2.55, z: 20.91 });
      p.keys.add("KeyW");
      if (key) p.keys.add(key);
      p.listening = key === "KeyQ";
      for (const [x, z] of [[p.x, 24.9], [100, 24.9], [99.84, 26.71]]) {
        for (let n = 0; n < 300 && Math.hypot(x - p.x, z - p.z) > 0.045; n++) {
          p.yaw = Math.atan2(x - p.x, z - p.z);
          p.tick(1 / 60);
        }
        assert(Math.hypot(x - p.x, z - p.z) <= 0.045);
      }
      p.keys.clear();
      assert.equal(s.line?.id, "firstOmen");
      assert(homeLife.doorVoice > 0.19 && homeLife.doorVoice < 3.42);
      assert.equal(retreats, 0);
      for (let n = 0; n < 300; n++) p.tick(1 / 60);
      assert.equal(retreats, 1);
      assert(homeLife.doorVoice > 4.78);
      p.z = 24.92;
      for (let n = 0; n < 80; n++) p.tick(1 / 60);
      p.z = 26.7;
      p.tick(1 / 60);
      assert.equal(s.line?.id, "wholeYear");
      assert.equal(retreats, 1);
      assert(homeLife.doorVoice > 6);
    }
  } finally {
    visibility.getElementById = previous;
  }
};
