// A straight walk must clear the seats on BOTH diagonals. Pointing at the
// next target on every tick can steer around a corner and hide a real snag.
const assert = require("node:assert/strict");

module.exports = ({ read, city, shifts, shiftDisplay, banquetTables }) => {
  // At the centre of the aisle, toss at either rear table. One relative
  // will answer across the carpet. A panoramic view can see both tables.
  for (const aspect of [4 / 3, 16 / 9, 21 / 9, 32 / 9]) {
    for (const side of [1, -1]) {
      const p = read(city(6));
      p.viewAspect = aspect;
      p.x = 0;
      p.z = 135;
      const index = side > 0 ? 5 : 2;
      const noises = [];
      p.sound = id => { if (id === "clink") noises.push(id); };
      p.yaw = Math.atan2(side * banquetTables.x, banquetTables.rear - p.z);
      p.pitch = -0.083;
      const wait = n => { for (let j = 0; j < n; j++) p.tick(1 / 60); };
      wait(45);
      p.toss();
      wait(76);
      assert.equal(p.side.visit.answer?.seat, index);
      assert.equal(p.echoes.guests[index].here, aspect < 3);
      assert.deepEqual(noises, ["clink"]);
      assert(!p.echoes.occupied.some(Boolean));
      p.yaw += side * 0.65;
      wait(1);
      assert(p.echoes.guests[index].here);
    }
  }
  // Throwing at an already covered place must never produce a false
  // invitation. On ultrawide screens look away to let the guest sit.
  const calls = [
    [{}, 1],
    [{ rested: true }, 1],
    [{ visit: { excused: true } }, 2],
    [{ rested: true, visit: { excused: true } }, 0],
    [{ visit: { helper: 2 } }, 0],
  ];
  for (const hz of [30, 60, 120]) for (const aspect of [4 / 3, 16 / 9, 21 / 9, 32 / 9]) {
    for (const side of [1, -1]) for (const [prior, pad] of calls) {
      const p = read(city(6, { keptPrint: true, side: prior }));
      p.viewAspect = aspect;
      p.x = 0;
      p.z = 135;
      p.pitch = -0.16;
      p.yaw = Math.atan2(side * banquetTables.x, banquetTables.front - p.z);
      const wait = seconds => { for (let j = 0; j < hz * seconds; j++) p.tick(1 / hz); };
      let glasses = 0;
      p.sound = id => { if (id === "clink") glasses++; };
      wait(1.2);
      p.toss();
      wait(1.15);
      assert.equal(glasses, Number(pad > 0));
      const seat = (side > 0 ? 3 : 0) + pad;
      assert.equal(p.side.visit.answer?.seat, pad ? seat : undefined);
      p.yaw += side * 0.65;
      wait(0.1);
      if (pad) assert(p.side.visit.offered(p, seat));
    }
  }
  const aisle = shiftDisplay[1];
  const pads = shifts[1];
  assert.equal(aisle.map(i => pads[i].name).join("/"), "上班/带娃/赴宴");
  for (const hz of [30, 60, 120]) {
    for (const [turns, stop] of [[aisle, 1], [[...aisle].reverse(), 1], [[0, 1, 2], 0.7], [[0, 1, 2], 1.25]]) {
      const p = read(city(6));
      const drops = [];
      const fading = [];
      p.sound = (id, pt) => {
        if (id === "padOff") drops.push(pads.indexOf(pt));
      };
      const pass = (time) => {
        for (let i = 0; i < Math.round(time * hz); i++) {
          p.tick(1 / hz);
          const value = p.echoes.replayFraction(turns[0], p.clock);
          assert(Number.isFinite(value) && value >= 0 && value <= 1);
          if (value > 0) fading.push(value);
        }
      };
      const walk = ({ x, z }) => {
        p.yaw = Math.atan2(x - p.x, z - p.z);
        p.keys.add("KeyW");
        pass(Math.hypot(x - p.x, z - p.z) / 2.67);
        p.keys.delete("KeyW");
        assert(Math.hypot(x - p.x, z - p.z) < 0.11, "A chair caught a guest in the aisle");
      };
      walk({ x: 0, z: 135 });
      turns.forEach(i => {
        walk(pads[i]);
        pass(i === 1 ? stop : 1);
      });
      pass(2);
      const reached = turns[1] === 2;
      assert.equal(p.echoes.open[1], reached);
      assert(fading.length && Math.max(...fading) > 0.93 && Math.min(...fading) < 0.18);
      if (reached) {
        assert.deepEqual(drops, []);
        assert.equal(read().echoes.open[1], true);
      } else {
        // When the centre is occupied we hear the left relay fall.
        // Stopping longer at the right puts us between pads at that moment.
        assert.equal(drops.filter(i => i === 0).length, stop < 1 ? 1 : 0);
        assert.equal(drops.filter(i => i === 1).length, 1);
      }
    }
  }
};
