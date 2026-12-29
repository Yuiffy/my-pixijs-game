// Low frequency state: a single immutable reference shared by listeners who
// saw the same roster. Joining during an update gets its own welcome baseline.
import { avatar, hiker, expedition, type Body, type Hiker, type Trip } from './walk';
import type { ChangeSet, Roster, Update } from './wire';

export interface View {
  host: string;
  people: Map<string, Hiker>;
  t: Trip;
}
export function snapshot(roster: Roster): View {
  // Never retain a reference to a mutable hand, parcel or recipe array.
  const copy: Roster = JSON.parse(JSON.stringify(roster));
  return { host: copy.host, people: new Map(copy.crowd.map((p) => [p.id, p])), t: copy.t };
}

function difference<T extends object>(before: T, after: T): Partial<T> {
  const result: Partial<T> = {};
  for (const key of Object.keys(after) as (keyof T)[]) {
    const v = after[key];
    if (v !== before[key] && (typeof v !== 'object' || JSON.stringify(v) !== JSON.stringify(before[key]))) {
      result[key] = v;
    }
  }
  return result;
}
// A newly joined player is often at rest with a full set of default fields.
// Send the differences from the same local constructors used to spawn them.
// Omit only exact values. Airborne, carried and seated state round-trip too.
export type Passenger = [string, string, number, number, number, number, number, number, ChangeSet?];
function basePerson(
  id: string,
  name: string,
  c: number,
  hat: number,
  wing: number,
  down: number,
  x: number,
  z: number,
) {
  const p = hiker(name, c, hat, id, wing, down);
  p.body = avatar({ x, z });
  return p;
}
function packPerson(p: Hiker): Passenger {
  const { id, name, color, hat, wing, down, body, ...meta } = p;
  const { x, z } = body;
  const base = basePerson(id, name, color, hat, wing, down, x, z);
  const rest: ChangeSet = difference(base as typeof meta, meta);
  const attrs = difference(base.body, body);
  if (Object.keys(attrs).length) rest.body = attrs;
  const result: Passenger = [id, name, color, hat, wing, down, x, z];
  if (Object.keys(rest).length) result.push(rest);
  return result;
}
export function unpackPerson([id, name, color, hat, wing, down, x, z, change]: Passenger) {
  const p = basePerson(id, name, color, hat, wing, down, x, z);
  if (!change) return p;
  const { body, ...fields } = change;
  return { ...p, ...fields, body: { ...p.body, ...body } };
}
export function leanRoster(roster: Roster) {
  const { seed, trek } = roster.t;
  const long = trek?.day === 7 ? ('open' as const) : !!trek;
  return {
    host: roster.host,
    seed,
    long,
    t: difference(expedition(seed, long), roster.t),
    crowd: roster.crowd.map(packPerson),
  };
}
export type Arrival = ReturnType<typeof leanRoster>;
export function readRoster(r: Arrival): Roster {
  return { op: 'roster', host: r.host, t: { ...expedition(r.seed, r.long), ...r.t }, crowd: r.crowd.map(unpackPerson) };
}

const metadata = ({ rush, vehicle, extra, slide }: Body) => ({ rush, vehicle, extra, slide });
export function update(before: View, after: View): Update {
  const patch: Update = { op: 'patch', t: difference(before.t, after.t) };
  // A single lever turn or a new look-out need not retransmit the rest
  // of the expedition. Full state is still sent when the chapter changes.
  const oldVoyage = before.t.trek;
  const current = patch.t.trek;
  if (current && oldVoyage && current.day === oldVoyage.day) {
    const w = difference(oldVoyage, current);
    if (w.tasks) {
      w.tasks.forEach((task, i) => {
        const fields = difference(oldVoyage.tasks[i], task);
        if (Object.keys(fields).length) (patch.tasks ??= []).push([i, fields]);
      });
      delete w.tasks;
    }
    if (Object.keys(w).length) patch.voyage = w;
    delete patch.t.trek;
  }
  if (before.host !== after.host) patch.host = after.host;
  for (const [id, p] of after.people) {
    const prior = before.people.get(id);
    if (!prior) {
      (patch.add ??= []).push(packPerson(p));
    } else {
      const { body, ...person } = p;
      const { body: old, ...last } = prior;
      const change: ChangeSet = difference(last, person);
      const shared = difference(metadata(old), metadata(body));
      // A disconnect can race the final movement tick. Observers must freeze
      // at exactly the spot from which the player will resume.
      if (p.here !== prior.here) change.body = body;
      else if (Object.keys(shared).length) change.body = shared;
      if (Object.keys(change).length) (patch.edit ??= []).push([id, change]);
    }
  }
  for (const id of before.people.keys()) {
    if (!after.people.has(id)) (patch.remove ??= []).push(id);
  }
  return patch;
}
