const assert = require('node:assert/strict');
const { Game, actor, arts, fresh, point, visible, clear, range } = require('./sim.cjs');

function setup(id, at = point(0, 21), target = point(0, 19)) {
  const g = new Game(fresh());
  g.mode = 'raid';
  g.yaw = 0;
  const p = actor('cookie', at, 0);
  g.player = p;
  const enemy = actor('nana', target, 1);
  g.actors = [p, enemy];
  g.act(enemy, 'hurt', 5);
  enemy.max = 600;
  enemy.hp = enemy.max;
  p.hp = 50;
  p.stamina = 57;
  p.weapon = id;
  const step = (n) => {
    for (let i = 0; i < n; i++) g.tick(1 / 60);
  };
  return { g, p, enemy, step };
}
for (const [i, art] of arts.entries()) {
  const { g, p, enemy, step } = setup(i);
  assert(visible(p, enemy));
  g.key('KeyC');
  step(75);
  assert.equal(g.hitCount, art.times.length, art.name);
  assert.equal(p.charge, 0);
  if (i === 1) assert(enemy.stun > 0);
  if (i === 2) assert.equal(p.stamina, 100);
  if (i === 4) assert(range(p, enemy) > 3);
  if (i === 5) assert.equal(p.hp, 82);
  console.log(art.name, g.hitCount, enemy.max - enemy.hp, p.hp);
}
for (const id of [0, 3, 4, 6, 7, 8]) {
  const { g, p, enemy, step } = setup(id, point(-123, 55), point(-123, 51));
  assert(!visible(p, enemy));
  g.key('KeyC');
  step(90);
  assert.equal(g.hitCount, 0);
  assert(clear(p));
  assert(p.z >= 53.6);
}
{
  const { g, p, enemy, step } = setup(1);
  p.charge = 0;
  g.keys.add('KeyF');
  g.key('KeyF');
  step(20);
  assert.equal(p.act, 'block');
  enemy.tech = 'wave';
  g.hit(enemy, p, false);
  assert.equal(p.hp, 50);
  assert.equal(p.stamina, 25);
  step(10);
  enemy.tech = 'slam';
  g.hit(enemy, p, true);
  assert.equal(p.hp, 15);
}
{
  const { g, p, enemy, step } = setup(0);
  p.charge = 0;
  g.key('KeyZ');
  step(3);
  enemy.tech = 'slam';
  g.hit(enemy, p, true);
  g.hit(enemy, p, true);
  assert.equal(p.hp, 50);
  assert.equal(p.charge, 30);
}
{
  const { g, p, enemy, step } = setup(0);
  p.charge = 0;
  g.key('KeyF');
  step(6);
  enemy.tech = 'spin';
  g.hit(enemy, p, true);
  assert.equal(p.hp, 50);
  assert.equal(p.charge, 45);
}
console.log('Guard, red attacks, perfect defenses, wall occlusion all OK');
