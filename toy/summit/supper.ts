import { hereBit } from './flags';
import { beach, sites, mapStacks } from './atlas';
import type { Point } from './island';
import type { Item } from './things';

// This outing runs alongside the whistle journey. No player ids, inventories,
// wall clock timers or positions of flying baskets belong in the save.
export const newSupper = () => ({
  built: 0,
  prints: 0,
  mash: 0,
  stir: 0,
  fish: -1,
  served: 0,
  sent: [-1, -1, -1, -1], // potato, stock, chicken, fish
  refill: [-1, -1], // guests can go offline with a tray
});
export type Supper = ReturnType<typeof newSupper>;
export const served = (s: Supper) => s.served === 3 && s.prints === 7;
export const sizeWanted = (seed: number) => Math.abs(seed) % 3;
export const flightTimes = [16, 13, 22, 26];
export const arrived = (s: Supper, i: number, now: number) => s.sent[i] >= 0 && now >= s.sent[i] + flightTimes[i];
export const dishItems = ['oilpot', 'fishpot'] as const;
export const foodCargo = (item: Item) => item === 'broth' || item === 'filefish' || item === 'oilpot' || item === 'fishpot';
export const plateFor = (seed: number, guest: number) => (guest + Math.floor(Math.abs(seed) / 4)) % 2;
// A regular always talks about fish until it's time to order. Nobody who
// has already been served can change their mind. Either order still works.
export const changedMind = (s: Supper) => !!s.served || s.refill.some((v) => v >= 0);
export const onTray = (s: Supper, i: number, now: number) => arrived(s, 2 + i, now) && !hereBit(s.served, i) && now >= s.refill[i];
export function validSupper(s: Supper, seed: number, now: number) {
  const bits = (v: number, max: number) => Number.isInteger(v) && v >= 0 && v <= max;
  if (
    !s ||
    !bits(s.built, 7) ||
    !bits(s.prints, 7) ||
    [0, 1, 2].some((j) => hereBit(s.prints, j) && !hereBit(s.built, j)) ||
    !bits(s.mash, 7) ||
    !bits(s.stir, 255) ||
    !bits(s.served, 3) ||
    !(s.fish === -1 || s.fish === sizeWanted(seed))
  ) return false;
  const times = (a: number[], length: number, end: number) => Array.isArray(a) && a.length === length && a.every((v) => v === -1 || (Number.isFinite(v) && v >= 0 && v <= end));
  if (!times(s.sent, 4, now) || !times(s.refill, 2, now + 8)) return false;
  const mashSent = s.sent[0] >= 0;
  if ((s.mash === 7) !== mashSent) return false;
  return [0, 1].every((i) => {
    if (s.sent[i + 2] >= 0 && (!(i ? s.fish >= 0 : s.stir === 255) || !arrived(s, i, s.sent[i + 2]))) return false;
    return (!hereBit(s.served, i) && s.refill[i] < 0) || arrived(s, i + 2, now);
  });
}

export const offset = (p: Point, x: number, z: number) => ({ x: p.x + x, z: p.z + z });
export const standee = mapStacks[0];
export const spuds = offset(sites[9], 0, -24);
export const wok = offset(sites[4], 0, 24);
export const pantry = offset(sites[6], 14, 20);
export const springPot = offset(sites[7], 0, 19);
export const sand = [0, 1, 2].map((j) => offset(beach, (j - 1) * 4.3, -8));
export const presses = [0, 1, 2].map((j) => offset(spuds, (j - 1) * 5, j === 1 ? 2 : 0));
export const ladles = Array.from({ length: 8 }, (_, j) => offset(wok, 5 * Math.sin((j * Math.PI) / 4), 5 * Math.cos((j * Math.PI) / 4)),);
export const shoals = [0, 1, 2].map((j) => offset(springPot, (j - 1) * 7, j === 1 ? 10 : 7.5));
export const launch = offset(pantry, -3.08, 0);
export const packet = offset(pantry, 3.08, 0);
export const seats = [offset(beach, -4.6, -1.4), offset(beach, 4.6, -1.4)];
export const nests = [offset(beach, -10.5, 6), offset(beach, 10.5, 6)];
export const jug = offset(beach, 8.6, 1.54);
export const photoSpot = sand[1];
export const hillBasket = offset(spuds, 0, -3.34);
export const flights = [
  [hillBasket, wok],
  [launch, springPot],
  [wok, nests[0]],
  [springPot, nests[1]],
];
export function courier(i: number, elapsed: number) {
  const [a, b] = flights[i];
  const u = Math.min(1, Math.max(0, elapsed / flightTimes[i]));
  const k = u * u * (3 - 2 * u);
  return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, arc: Math.sin(u * Math.PI) ** 2, k };
}
export const fishPoint = (i: number, t: number) => {
  const a = t * (1.16 - i * 0.17) + i * 2;
  return {
    ...offset(shoals[i], Math.sin(a) * 1.55, Math.cos(a) * 1.14),
    angle: Math.atan2(1.55 * Math.cos(a), -1.14 * Math.sin(a)),
  };
};

export type StationKind = 'mold' | 'stockbag' | 'dispatch' | 'catch' | 'cook' | 'tray' | 'guest' | 'jug' | 'photo';
export type Station = Point & { kind: StationKind; i: number; offer?: Item };
const station = (p: Point, kind: StationKind, i = 0, offer?: Item): Station => ({ ...p, kind, i, offer });
export const stations = [
  ...sand.map((p, i) => station(p, 'mold', i)),
  station(packet, 'stockbag', 0, 'broth'),
  station(launch, 'dispatch'),
  ...shoals.map((p, i) => station(p, 'catch', i, 'filefish')),
  station(springPot, 'cook'),
  ...nests.map((p, i) => station(p, 'tray', i, dishItems[i])),
  ...seats.map((p, i) => station(p, 'guest', i)),
  station(jug, 'jug', 0, 'tea'),
  station(photoSpot, 'photo'),
];
