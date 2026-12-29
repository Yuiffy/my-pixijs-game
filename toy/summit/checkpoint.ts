import { avatar, footing, startOf, type Hiker, type Trip } from './walk';
import { dropAt, itemNames, type Held } from './things';
import { dayAt, inRange, lengths } from './range';
import { wild } from './routebook';
import { ground, pt } from './island';

export interface Checkpoint {
  schema: 1;
  time: number;
  t: Trip;
  guide: {
    x: number;
    z: number;
    facing: number;
    travel: number;
    rush: number;
    tally: number;
    ate: number;
    hand: Held | null;
  };
}
export function checkpoint(t: Trip, p: Hiker, others: Hiker[] = []): Checkpoint {
  // A save is a travelogue, not a room backup. Strip names, session IDs,
  // messages, transient effects and guest seats. Keep settled puzzle props.
  const state: Trip = JSON.parse(JSON.stringify(t));
  state.quiet = false;
  state.locked = false;
  state.horn = null;
  state.flare = null;
  state.puffs = [];
  state.fruit.last = '';
  state.diners = state.diners.map((_, i) => `shared-${i}`);
  state.crowd = [0, 0];
  state.soupSince = -1;
  for (const g of state.drops) delete g.thrownBy;
  if (state.trek) {
    state.trek.toss = null;
    state.trek.sailAt = -120;
    for (const task of state.trek.tasks) task.people = ['', '', ''];
  }
  for (const guest of others) {
    if (guest.id === p.id || !guest.hand) continue;
    // Return others' hands to the hillside. Quest tokens are never evicted
    // and can be recalled from the blossom at which they were earned.
    const at = pt(guest.body.safeX, guest.body.safeZ);
    dropAt(state, guest.hand, at, at, ground(at.x, at.z) + 0.62, 0.04);
  }
  const { safeX: x, safeZ: z, facing, travel, rush } = p.body;
  return {
    schema: 1,
    time: Date.now(),
    t: state,
    guide: { x, z, facing, travel, rush, tally: p.tally, ate: p.ate, hand: p.hand ? { ...p.hand } : null },
  };
}
function valid(h: Held | null) {
  return (
    !h || (Object.prototype.hasOwnProperty.call(itemNames, h.item) && Number.isInteger(h.n) && Number.isFinite(h.made))
  );
}
export function parseCheckpoint(s: string): Checkpoint | undefined {
  if (s.length > 150000) return;
  try {
    const value: Checkpoint = JSON.parse(s);
    const { t, guide } = value;
    if (
      value.schema !== 1 ||
      !Number.isSafeInteger(value.time) ||
      !Number.isInteger(t.seed) ||
      !Number.isFinite(t.elapsed) ||
      t.elapsed < 0
    ) return;
    if (![guide.x, guide.z, guide.facing, guide.travel, guide.rush].every(Number.isFinite) || !valid(guide.hand)) return;
    const w = t.trek;
    if (
      w &&
      (!Number.isInteger(w.day) ||
        w.day < 0 ||
        (w.day > lengths.length && w.day !== 7) ||
        w.previous.length !== (w.day === 7 ? 0 : w.day) ||
        w.tasks.length !== (w.day === 7 ? 18 : wild(w) ? 3 : 0))
    ) return;
    if (w?.tasks.some((a) => a.people.length !== 3 || a.times.length !== 3 || a.state.length !== 3)) return;
    if (
      !t.fruit ||
      !t.drops.every((g) => valid(g) && Number.isFinite(g.x) && Number.isFinite(g.z)) ||
      t.drops.length > 48 ||
      !Array.isArray(t.tables)
    ) return;
    return value;
  } catch {
    return undefined;
  }
}
export function restoreBody(t: Trip, p: Hiker, g: Checkpoint['guide']) {
  const { z, travel, rush, facing, hand, tally, ate } = g;
  const onTrail = wild(t.trek) ? inRange(z) && dayAt(z) === t.trek.day : !inRange(z);
  // Older hikes may have stopped on what is now a stump or a nest.
  const q = (onTrail && footing(g, facing + Math.PI)) || startOf(t);
  Object.assign(p, { body: { ...avatar(q), travel, rush, facing }, hand, tally, ate });
}
