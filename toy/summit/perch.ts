import type { Hiker, Body, Notice } from './walk';
import { distance, ground } from './island';

export const perchHeight = 1.595;
const limit = 8;
export const perched = (b: Body) => b.ride === 4;
export const sameTree = (a: Body, b: Body) => perched(a) && perched(b) && distance(a, b) < 0.18;
export const perches = (people: Hiker[], center: Body) => people.filter((v) => v.here && sameTree(center, v.body)).sort((x, y) => x.body.vehicle - y.body.vehicle);
export function nearPerch(me: Hiker, people: Hiker[]) {
  const b = me.body;
  if (b.ride || b.air) {
    return;
  }
  let best: Hiker | undefined;
  let radius = 4.08;
  for (const q of people) {
    if (q === me || !q.here || !perched(q.body) || q.body.vehicle !== 0) {
      continue;
    }
    const d = distance(b, q.body);
    if (d >= radius || Math.abs(b.y - q.body.y) > 2.33) {
      continue;
    }
    if (perches(people, q.body).length >= limit) {
      continue;
    }
    best = q;
    radius = d;
  }
  return best;
}

// Joining is opt-in. Only the requesting bird changes position. A tower
// stays put, so a stranger cannot carry another player away from the path.
export function joinPerch(me: Hiker, people: Hiker[], requested = ''): Notice {
  const b = me.body;
  const fail = (text: string): Notice => ({ kind: 'fail', text });
  if (b.air || b.ride) {
    return fail('先找块平地站稳');
  }
  const anchor = nearPerch(me, people);
  if (requested && anchor?.id !== requested) {
    return fail('这里已经叠满，或者队友走开了');
  }
  if (!anchor && people.some((v) => v.here && perched(v.body) && distance(b, v.body) < 2.23)) {
    return fail('八只正好一盒，旁边再叠一摞吧');
  }
  const base = anchor?.body ?? b;
  const level = anchor ? perches(people, base).length : 0;
  me.mood = -1;
  b.x = base.x;
  b.z = base.z;
  b.safeX = base.x;
  b.safeZ = base.z;
  b.y = ground(b.x, b.z) + perchHeight * level;
  b.air = false;
  b.fly = false;
  b.vx = 0;
  b.vy = 0;
  b.vz = 0;
  b.run = 0;
  b.bank = 0;
  b.ride = 4;
  b.vehicle = level;
  b.timer = 0;
  return {
    kind: 'perch',
    who: me.id,
    name: me.name,
    i: level,
    text: level === 0 ? '来叠小鸟！' : level === limit - 1 ? '八只！正好一整盒！' : `叠到第 ${level + 1} 层啦！`,
  };
}

export function leavePerch(b: Body, jump = false) {
  b.ride = 0;
  b.vehicle = -1;
  b.timer = 0;
  b.air = jump || b.y > ground(b.x, b.z) + 0.12;
  b.vy = jump ? 10.49 : 0;
  b.wind = 0.67;
}

// A middle player is allowed to leave, disconnect or change camps at
// any time. Reseat only those above the gap, leaving all hands intact.
export function settlePerches(people: Hiker[], reset: (who: Hiker) => void) {
  const done = new Set<Hiker>();
  for (const p of people) {
    if (!p.here || !perched(p.body) || done.has(p)) {
      continue;
    }
    const pile = perches(people, p.body);
    pile.forEach((q, i) => {
      done.add(q);
      if (q.body.vehicle === i) {
        return;
      }
      q.body.vehicle = i;
      q.body.y = ground(q.body.x, q.body.z) + perchHeight * i;
      reset(q);
    });
  }
}
