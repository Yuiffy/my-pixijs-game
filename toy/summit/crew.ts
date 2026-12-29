import { distance } from './island';
import { clearings } from './range';
import { doneCount, isSolved, wild } from './routebook';
import type { Trip, Hiker } from './walk';

// A suggestion touches only present, unassigned viewers. Neither the
// character, their hand nor the choice to follow is changed by an assignment.
export function distribute(t: Trip, party: Hiker[], host: string) {
  const w = t.trek;
  const result = new Map<Hiker, number>();
  if (!wild(w)) return result;
  const here = party.filter((p) => p.here);
  const idle = here.filter((p) => p.id !== host && p.job < 0);
  const hand = here.find((p) => p.hand?.item === 'snout');
  const supplies = t.drops.filter((d) => d.item === 'snout');
  if (!w.docked && !here.some((p) => p.job === w.tasks.length)) {
    let courier = hand;
    if (!courier && supplies.length) {
      const gap = (p: Hiker) => Math.min(...supplies.map((d) => distance(p.body, d)));
      [courier] = idle.filter((p) => !p.hand).sort((a, b) => gap(a) - gap(b));
    }
    if (courier && idle.includes(courier)) {
      result.set(courier, w.tasks.length);
      idle.splice(idle.indexOf(courier), 1);
    }
  }
  if (w.day !== 7 && doneCount(w.marks) >= 2) return result;
  const work = clearings[w.day]
    .filter((o) => !isSolved(w, o.i))
    .sort((a, b) => {
      const lead = here.find((p) => p.id === host);
      return w.day === 7 && lead ? distance(a, lead.body) - distance(b, lead.body) : 0;
    })
    .slice(0, 4)
    .map((o) => ({
      site: o,
      count: here.filter((p) => p.job === o.i).length,
    }));
  // Fill uncovered places first. Within the least staffed group, send
  // the person who has the shortest walk. Re-evaluate on the server.
  while (idle.length && work.length) {
    const min = Math.min(...work.map((q) => q.count));
    let best = Infinity;
    let member = 0;
    let task = work[0];
    for (const item of work) {
      if (item.count !== min) continue;
      for (const [i, p] of idle.entries()) {
        const d = distance(p.body, item.site);
        if (d < best) {
          best = d;
          member = i;
          task = item;
        }
      }
    }
    task.count++;
    result.set(idle.splice(member, 1)[0], task.site.i);
  }
  return result;
}
