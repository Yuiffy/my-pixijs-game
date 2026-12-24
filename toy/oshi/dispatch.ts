import type { Game, Role, Save } from './game';
import { names } from './entity';
import { point, range } from './world';
import { visitorStart } from './outing';
import { joinFinale } from './finale';

export const booth = point(10, -147);
export const bikeLimit = 6;
export const bikePrice = (s: Save) => 1800 + 600 * s.mopeds;
export const vanPrice = 16800;
export function park(s: Save, kind: string) {
  if (!s.room) return false;
  if (kind === 'bike' && s.mopeds < bikeLimit && s.bank >= bikePrice(s)) {
    s.bank -= bikePrice(s);
    s.mopeds++;
  } else if (kind === 'van' && !s.van && s.bank >= vanPrice) {
    s.bank -= vanPrice;
    s.van = true;
  } else return false;
  return true;
}
export type Trip = { van: boolean; roles: Role[]; start: number; index: number; bay: number };
export const dispatchState = () => ({
  entrances: new Map<Role, { x: number; z: number; time: number; van: boolean }>(),
  trips: [] as Trip[],
  used: 0,
  all: false,
});
export const canCall = (g: Game) => g.finale.active && !g.finale.won && range(g.player, booth) < 2.55 && !g.player.jumping;
export const available = (g: Game) => g.save.owned.filter((r) => !g.called.includes(r));
export const inSquare = (g: Game, role: Role) => g.outing.visitors.find((v) => v.person.role === role);
export function dial(g: Game, target: Role | 'all') {
  if (!canCall(g)) return '';
  const van = target === 'all';
  const d = g.dispatch;
  const contacts = available(g).filter((r) => van || target === r);
  if (!contacts.length) return '大家已经在路上或到了广场。';
  if (van && (!g.save.van || d.all)) return '宿舍还没有面包车。';
  const roles: Role[] = [];
  for (const role of contacts) {
    const visitor = inSquare(g, role);
    if (visitor) joinFinale(g, role, visitorStart(visitor));
    else roles.push(role);
  }
  if (!roles.length) return '';
  if (!van && d.used >= g.save.mopeds) return `${names[roles[0]]}\u3000“我还在宿舍，没车过不去呀……”`;
  if (van) d.all = true;
  const bay = van ? 0 : ++d.used;
  const prev = d.trips[d.trips.length - 1];
  const start = Math.max(g.time, prev ? prev.start + 1.4 : g.time);
  d.trips.push({ van, roles, index: 0, start, bay });
  g.called.push(...roles);
  return '';
}
export const stopX = (t: Trip) => (t.van ? 15 : 14 + t.bay * 1.58);
export const stopZ = (t: Trip) => (t.van ? -151 : -154);
export const dropTime = (t: Trip) => (t.van ? 4.4 : 3.25);
export const exitTime = (t: Trip) => dropTime(t) + (t.roles.length - 1) * 0.52 + 1;
// The F stairs cut across the west side of the square. Turn on the east
// apron instead, between the phone booth, the parked bikes and the planters.
const reverseSeconds = 2.2;
const reverseDistance = 3;
const radius = 4;
const turnLength = Math.PI * radius;
const mergeLength = 14;
const garageX = 61;
const rampSeconds = 1.5;
const turnSpeed = 5;
const turnSeconds = turnLength / turnSpeed + rampSeconds / 2;
const mergeSeconds = mergeLength / turnSpeed;
const straightSeconds = 3.6;
export const departureTime = reverseSeconds + turnSeconds + mergeSeconds + straightSeconds;

export function vehiclePose(t: Trip, time: number) {
  const stop = stopX(t);
  const z = stopZ(t);
  const brake = dropTime(t) - (t.van ? 0.85 : 0.24);
  const sinceClose = time - exitTime(t);
  if (!t.van || sinceClose <= 0) {
    const u = Math.max(0, 1 - time / brake);
    // Cruise out of the garage, then brake over the last third of the approach.
    const fraction = t.van ? (u < 1 / 3 ? 1.8 * u * u : 1.2 * u - 0.2) : u ** 1.62;
    return { x: stop + ((t.van ? garageX : 53) - stop) * fraction, z, yaw: 0, brake };
  }
  // Back clear of the booth before steering out.
  if (sinceClose < reverseSeconds) {
    const u = sinceClose / reverseSeconds;
    return { x: stop + reverseDistance * u * u * (3 - 2 * u), z, yaw: 0, brake };
  }
  const elapsed = sinceClose - reverseSeconds;
  const x = stop + reverseDistance;
  if (elapsed < turnSeconds) {
    const distance = turnSpeed * (elapsed < rampSeconds ? elapsed ** 2 / (2 * rampSeconds) : elapsed - rampSeconds / 2);
    const yaw = distance / radius;
    return { x: x - radius * Math.sin(yaw), z: z + radius * (1 - Math.cos(yaw)), yaw, brake };
  }
  const u = (elapsed - turnSeconds) / mergeSeconds;
  if (u < 1) {
    const slope = (12 * radius * u * (1 - u)) / mergeLength;
    return { x: x + mergeLength * u, z: z + 2 * radius * (1 - u * u * (3 - 2 * u)), yaw: Math.PI + Math.atan(slope), brake };
  }
  const start = x + mergeLength;
  const v = Math.min(1, (elapsed - turnSeconds - mergeSeconds) / straightSeconds);
  const dx = turnSpeed * straightSeconds * v * (1 - v) + (garageX - start) * v * v;
  return { x: start + dx, z, yaw: Math.PI, brake };
}

export function dispatchTick(g: Game) {
  if (!g.finale.active) return;
  const d = g.dispatch;
  for (const t of d.trips) {
    const elapsed = g.time - t.start;
    if (t.index < t.roles.length && elapsed >= dropTime(t) + 0.52 * t.index) {
      const role = t.roles[t.index++];
      if (joinFinale(g, role, point(stopX(t) + (t.van ? 0.25 : 0), stopZ(t) - (t.van ? 1.38 : 0.78)))) {
        d.entrances.set(role, { x: stopX(t) + (t.van ? 0.14 : 0), z: stopZ(t) - (t.van ? 1 : 0), time: g.time, van: t.van });
        if (!t.van || t.index === t.roles.length) g.say(t.van ? '全员到齐！' : `${names[role]} 赶到了！`, 1.85);
      }
    }
  }
  d.trips = d.trips.filter((t) => !t.van || g.time - t.start < exitTime(t) + departureTime);
}
