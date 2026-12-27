// node toy/oshi/journal-logic52.cjs. In-memory origin, isolated from real saves.
const assert = require('node:assert/strict');
const { Journal, fresh } = require('./sim.cjs');

const key = 'oshi.wuxing.1';
const undo = `${key}.previous`;
const primary = JSON.stringify({ ...fresh(), bank: 110, lastShift: 500 });
const legacy = JSON.stringify({ owned: ['sui'], bank: 7, belt: 1, lastShift: Date.now() - 180000 });
const packed = (bank) => JSON.stringify({ game: 'wuxing.raid', version: 2, data: { ...fresh(), bank } });

const storage = new Map();
let reloaded = 0;
let deny = '';
let writes = 0;
let callbacks = [];
let resumed = [];
global.window = {
  addEventListener: (what, fn) => {
    if (what === 'storage') callbacks.push(fn);
    if (what === 'pageshow') resumed.push(fn);
  },
  location: { reload: () => reloaded++ },
};
global.localStorage = {
  get length() { return storage.size; },
  getItem: (k) => {
    if (deny === 'read') throw Error('storage unavailable');
    return storage.get(k) ?? null;
  },
  key: (index) => Array.from(storage.keys())[index],
  setItem: (k, v) => {
    if (deny === k || deny === 'all') throw Error('storage full');
    storage.set(k, v);
    writes++;
  },
  removeItem: (k) => storage.delete(k),
};
const reset = (value = primary) => {
  storage.clear();
  if (value !== null) storage.set(key, value);
  deny = '';
  writes = 0;
  reloaded = 0;
  callbacks = [];
  resumed = [];
};
const change = (k = key) => { for (const fn of callbacks) fn({ key: k, newValue: storage.get(k) }); };
const main = () => JSON.parse(storage.get(key));
for (const start of [null, legacy, primary]) {
  reset(start);
  const writer = new Journal();
  const reader = new Journal();
  const reference = writer.data.bank;
  assert.equal(reference, reader.data.bank);
  if (start === legacy) {
    assert(writer.away >= 179);
    assert(reference > 7);
  }
  reader.commit();
  writer.commit();
  assert.equal(writes, 0);
  writer.data.bank += 5;
  writer.commit();
  change();
  assert.equal(main().bank, reference + 5);
  assert(writer.stored && !reader.stored && !writer.problem);
  assert.equal(reader.problem, 'conflict');
  assert.equal(writer.copies().length, 0);
  writer.commit();
  reader.commit();
  assert.equal(writes, 1);
  reader.data.bank += 2;
  reader.commit();
  reader.data.bank += 2;
  reader.commit();
  assert.equal(writes, 3);
  assert.equal(reader.copies().length, 1);
  assert.equal(reader.copies()[0].data.bank, reference + 4);
  assert.equal(main().bank, reference + 5);
}

reset();
const a = new Journal();
const b = new Journal();
b.data.bank = 151;
a.data.bank++;
a.commit();
change();
assert.equal(b.copies()[0].data.bank, 151, 'pending income must survive storage event');
assert.equal(b.copySaved, true);
const c = new Journal();
const first = c.copies()[0];
c.previewCopy(first);
b.data.bank = 175;
b.commit();
c.apply();
assert.equal(reloaded, 0);
assert(!c.pending);
assert.equal(main().bank, 111);
c.previewCopy(first);
c.removeCopy();
assert.equal(c.copies()[0].data.bank, 175);
assert(c.notice.includes('重新'));
c.previewCopy(c.copies()[0]);
c.apply();
assert.equal(reloaded, 1);
assert.equal(main().bank, 175);
assert.equal(JSON.parse(storage.get(undo)).bank, 111);
c.data.bank = 666;
c.commit();
assert.equal(main().bank, 175, 'reload/pagehide wrote the old save back');

reset();
const siblings = [new Journal(), new Journal(), new Journal(), new Journal()];
storage.set(key, JSON.stringify({ ...main(), bank: 211 }));
// No storage event delivered. lastShift is deliberately identical.
siblings.forEach((j, i) => {
  j.data.bank = i + 3;
  j.commit();
  assert.equal(j.problem, 'conflict');
  assert.equal(j.copySaved, i < 3);
  assert.equal(j.copyFailed, i === 3);
});
assert.equal(main().bank, 211);
assert.deepEqual(siblings[0].copies().map(x => x.data.bank).sort(), [3, 4, 5]);
const eligible = new Journal();
const row = eligible.copies().find(copy => copy.data.bank === 4);
eligible.previewCopy(row);
eligible.removeCopy();
assert.equal(eligible.copies().length, 2);
change(row.id);
assert(!siblings[1].copySaved && siblings[1].copyRemoved);
siblings[1].commit();
assert.equal(eligible.copies().length, 2, 'removed copy must stay removed on pagehide');
siblings[3].commit();
assert(siblings[3].copySaved);
siblings[1].data.bank = 881;
siblings[1].commit();
assert(siblings[1].copyFailed);
assert(!storage.has(row.id));
assert.equal(eligible.copies().length, 3);
storage.set(`${key}.copy.123"><img`, primary);
assert.equal(eligible.copies().length, 3);
assert.equal(main().bank, 211);

for (const notify of ['event', 'back-forward', 'late']) {
  reset();
  const reader = new Journal();
  storage.set(key, JSON.stringify({ ...main(), bank: 451 }));
  reader.data.bank = 440;
  reader.commit();
  const original = reader.copies()[0];
  assert(reader.copySaved);
  storage.delete(original.id);
  if (notify === 'event') change(original.id);
  else if (notify === 'back-forward') resumed.forEach(fn => fn({ persisted: true }));
  if (notify !== 'late') assert(reader.copyRemoved && !reader.copySaved);
  reader.commit();
  assert.equal(reader.copies().length, 0);
  reader.data.bank++;
  reader.commit();
  assert(!reader.copyRemoved && reader.copySaved);
  assert(!storage.has(original.id));
  assert.equal(reader.copies()[0].data.bank, 441);
  assert.equal(main().bank, 451);
  storage.clear();
  change(null);
  assert.equal(reader.problem, 'blocked');
  reader.data.bank++;
  reader.commit();
  assert.equal(storage.size, 0);
}

for (const previous of [primary, null]) {
  reset();
  if (previous) storage.set(undo, previous);
  const importer = new Journal();
  importer.prepare(packed(888));
  assert.equal(importer.pending.bank, 888);
  deny = key;
  importer.apply();
  assert.equal(reloaded, 0);
  assert.equal(storage.get(key), primary);
  assert.equal(localStorage.getItem(undo), previous);
  assert.match(importer.notice, /失败/);
  importer.data.bank = 80;
  importer.commit();
  assert.equal(importer.problem, 'blocked');
  assert.equal(storage.get(key), primary);
}

reset();
const expired = new Journal();
expired.prepare(packed(517));
storage.set(key, JSON.stringify({ ...main(), bank: 213 }));
expired.apply();
assert.equal(main().bank, 213);
assert(!expired.stored && !expired.pending);
assert.equal(storage.has(undo), false);

for (const bad of ['bad', 'null', '{"version":22}', '[]']) {
  reset(bad);
  const j = new Journal();
  assert.equal(j.problem, 'damaged');
  j.data.bank++;
  j.commit();
  assert.equal(storage.get(key), bad);
}
reset();
deny = 'read';
assert.equal(new Journal().problem, 'blocked');
reset();
const wiped = new Journal();
storage.clear();
change(null);
wiped.data.bank++;
wiped.commit();
assert.equal(storage.size, 0);
console.log('PASS unchanged legacy and offline, conflicts and cap, stale previews, quota rollback and damaged storage');
