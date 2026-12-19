import { draw } from './itinerary';
import { original, Role, roster } from './entity';
import { mixSeeds, random } from './world';

// Keep the street, crate and gate RNG stream identical to older tickets.
// Expanded raids use their own draft, with a mix of familiar and visiting agents.
export function cast(
  seed: number,
  owned: Role[],
  mark: Role | null,
  first: boolean,
  expanded: boolean,
  randomForMap: () => number,
) {
  const residents = expanded ? original.filter((r) => owned.includes(r)) : owned;
  const agents = draw(
    original.filter((r) => !residents.includes(r)),
    randomForMap,
  );
  let chosen = [...agents, ...draw(residents, randomForMap)].slice(0, 5);
  if (first) chosen = ['sui', 'shiori', 'nana', 'otter', draw(original.slice(3, 6), randomForMap)[0]];
  if (expanded && !first) {
    const roll = random(mixSeeds(seed, 0x413d2a3));
    const pool = draw(roster, roll);
    const fresh = pool.filter((r) => !owned.includes(r));
    const regular = fresh.filter((r) => original.includes(r));
    const guests = fresh.filter((r) => !original.includes(r));
    const priority = new Set([...regular.slice(0, 2), ...guests.slice(0, 3), ...fresh, ...pool]);
    chosen = draw(Array.from(priority).slice(0, 5), roll);
  }
  if (mark) chosen = [mark, ...chosen.filter((r) => r !== mark).slice(0, 4)];
  return chosen;
}
export function reserves(seed: number, placed: Role[], expanded: boolean) {
  const available = (expanded ? roster : original).filter((r) => !placed.includes(r));
  if (!expanded) return available;
  return draw(available, random(mixSeeds(seed, 0xc4133e31))).slice(0, 3);
}
