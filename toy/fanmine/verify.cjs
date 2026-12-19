const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { stripTypeScriptTypes } = require('node:module');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, 'booth.ts'), 'utf8').split('const query =')[0];
const api = 'deal,patch,legal,strike,remix,result,names,levels,shapes,value,gridFor';
const { deal, patch, legal, strike, remix, result, names, levels, shapes, value, gridFor } =
  vm.runInThisContext(`(()=>{ ${stripTypeScriptTypes(source)};return {${api}} })()`);
const old = deal(20806);
assert.deepEqual(
  old.loot.map((t) => t.id),
  [1, 3, 0, 2, 5],
);
assert.equal(names.length, 25);
assert.equal(new Set(names).size, names.length);
for (const [idx, level] of levels.entries()) {
  const variants = new Set();
  let total = 0;
    let perfect = 0;
    let steps = 0;
  for (let j = 0; j < 1000; j++) {
    const seed = (idx + 1) * 10000000 + j;
    let r = deal(seed);
    const { side, links } = gridFor(r.field);
    assert.equal(side, level.side);
    assert.equal(r.remixes, level.mixes);
    assert.equal(new Set(r.loot.map((t) => t.id)).size, level.count);
    if (j < 5) assert.deepEqual(deal(seed), r);
    const occupied = r.loot.flatMap((t) => t.tiles);
    assert.equal(new Set(occupied).size, occupied.length);
    for (const t of r.loot) {
      variants.add(t.id * 4 + t.turn);
      assert.equal(t.tiles.length, shapes[t.id].join('').split('#').length - 1);
      const connected = new Set([t.tiles[0]]);
      connected.forEach((i) => links[i].forEach((k) => {
          if (t.tiles.includes(k)) connected.add(k);
        }),);
      assert.equal(connected.size, t.tiles.length);
    }
    const initial = r;
    for (const at of initial.route) {
      assert(!result(r));
      const group = patch(r.field, at);
      assert(group.length >= 2);
      const next = strike(r, group);
      r.field.forEach((c, i) => {
        const expect = group.includes(i)
          ? -1
          : c >= 0 && links[i].some((k) => group.includes(k))
            ? (c + 1) % 4
            : c;
        assert.equal(next.field[i], expect);
      });
      r = next;
    }
    assert.equal(r.cards.length, level.count);
    assert.equal(
      r.points,
      r.field.filter((c) => c < 0).length * 5 + r.cards.reduce((n, id) => n + value(id), 0),
    );
    r = initial;
    while (!result(r)) {
      const group = legal(r.field)[0];
      r = group ? strike(r, group) : remix(r);
      assert(r.moves.length <= (side * side) / 2 + level.mixes);
    }
    total += r.cards.length;
    steps += r.turns;
    if (r.cards.length === level.count) perfect++;
  }
  assert.equal(variants.size, names.length * 4);
  console.log(level.name, '1000 solved. Largest-group strategy', {
    avg: total / 1000,
    perfect,
    turns: steps / 1000,
  });
}
let r = old;
while (!result(r) && legal(r.field).length) r = strike(r, legal(r.field).at(-1));
assert(r.turns > 22);
const field = Array(100).fill(-1);
field[0] = 0;
field[99] = 1;
assert(result({ ...old, field }));
field[1] = 1;
assert(!result({ ...old, field }));
assert(result({ ...old, field, remixes: 0 }));
assert(result({ ...old, closed: true }));
console.log('OK');
