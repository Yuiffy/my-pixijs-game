import { parseCheckpoint, type Checkpoint } from './checkpoint';
import { wild } from './routebook';
import { region } from './island';
import type { Trip } from './walk';

export interface Bookmark {
  id: string;
  day: number;
  zone: string;
  elapsed: number;
  marks: number;
  lit: boolean;
  time: number;
  remote: boolean;
}
export const slotKey = SUMMIT_BOX ? 'summit.toy.hikes.1' : 'summit.hikes.1';
const validId = (key: string) => /^[\da-f]{48}$/.test(key);
export function bookmarks(): Bookmark[] {
  try {
    const list: Bookmark[] = JSON.parse(localStorage.getItem(slotKey) || '[]');
    return list.filter(
      (b) => validId(b.id) &&
        Number.isSafeInteger(b.time) &&
        Number.isFinite(b.elapsed) &&
        Number.isInteger(b.day) &&
        typeof b.zone === 'string' &&
        typeof b.remote === 'boolean',
    );
  } catch {
    return [];
  }
}
export function localTrip(id: string) {
  try {
    return validId(id) ? parseCheckpoint(localStorage.getItem(`${slotKey}.${id}`) || '') : undefined;
  } catch {
    return undefined;
  }
}
export function newId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(24)), (n) => n.toString(16).padStart(2, '0')).join('');
}
export function rememberTrip(id: string, t: Trip, z: number, saved?: Checkpoint) {
  if (!validId(id)) return false;
  try {
    const remote = !saved;
    const b: Bookmark = {
      id,
      day: t.trek?.day ?? -1,
      zone: region(z),
      elapsed: t.elapsed,
      marks: wild(t.trek) ? t.trek.marks : t.sent,
      lit: t.lit,
      time: Date.now(),
      remote,
    };
    const list = bookmarks().filter((v) => v.id !== id);
    if (saved) localStorage.setItem(`${slotKey}.${id}`, JSON.stringify(saved));
    // Keep separate histories so a quick look at the short walk or a host
    // handover cannot overwrite an ongoing expedition.
    const all = [b, ...list];
    const keep = all.filter(
      (v, i) => all
          .slice(0, i)
          .filter((o) => o.remote === v.remote && (o.day === 7) === (v.day === 7) && o.day < 0 === v.day < 0).length <
        6,
    );
    localStorage.setItem(slotKey, JSON.stringify(keep));
    for (const old of list) if (!old.remote && !keep.includes(old)) localStorage.removeItem(`${slotKey}.${old.id}`);
    return true;
  } catch {
    return false;
  }
}
