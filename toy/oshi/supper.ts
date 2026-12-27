import type { House, Worker } from './house';
import type { Spot } from './loft';
import type { Role } from './game';
import { dishes, favourites, inBowl, isDrink, pickMeal, reheat, validMeal } from './provisions';
import { range } from './world';

export const eatHere = (q?: Spot) => !!q && (q.act === 'dine' || q.act === 'reheat' || q.act === 'drink' || q.act === 'cook');
export function putOrder(q: Spot, dish: number, elapsed: number) {
  q.dish = dish;
  q.served = elapsed;
}
export function favouriteOrder(w: Worker, spot: Spot, run: number) {
  if (!eatHere(spot)) return spot;
  const q = { ...spot };
  const { id } = q;
  if (q.act === 'dine' || q.act === 'reheat' || q.act === 'cook') {
    const dish = pickMeal(w.actor.role, run + (w.meals ?? 0), id);
    // Start at the hob before tasting the dish. Deliveries and drinks
    // can be opened directly, even when the kitchen is the meeting spot.
    putOrder(q, dish, q.act === 'cook' && inBowl(dish) ? 3.8 : 0);
    w.meals = (w.meals || 0) + 1;
  } else if (q.act === 'drink') {
    putOrder(q, pickMeal(w.actor.role, w.rounds + run, id), 1.23);
  }
  return q;
}
export function nextSeat(h: House, w?: Worker) {
  if (h.using?.act !== 'dine') return;
  const taken = new Set(Array.from(h.staff.values(), (r) => r.visit?.id));
  return h.choices.filter((q) => q.act === 'dine' && h.using?.id !== q.id && !taken.has(q.id) && !h.together.reserved(q))
    .sort((a, b) => {
      const p = h.using!;
      const score = (q: Spot) => Math.abs(q.x - p.x) + (q.z === p.z ? 4 : 0) + (w ? range(w.actor, q) * 0.01 : 0);
      return score(a) - score(b);
    })[0];
}
export function canJoin(h: House, w: Worker) {
  const r = w.actor.role;
  return !h.companion && !h.spar?.has(w.actor) && !h.finish?.has(w.actor) &&
    !h.social.has(w) && !h.petting(w) && !w.toss && w.visit?.act !== 'dine' && !h.together.active &&
    !(w.visit && w.manual) && !(w.visit && ['shower', 'wc'].includes(w.visit.act)) &&
    (h.g.save.jobs[r] || '休息') === '休息' && !h.helpers.helpers[r];
}
export function guestList(h: House) {
  if (!nextSeat(h)) return [];
  return Array.from(h.staff.values()).filter((w) => canJoin(h, w)).map((w) => ({
    role: w.actor.role, dish: pickMeal(w.actor.role, h.g.save.runs + (w.meals || 0)),
  })).sort((a, b) => favourites(b.role).length - favourites(a.role).length);
}
export function callGuest(h: House, r: Role) {
  const w = h.staff.get(r);
  if (!w || !canJoin(h, w)) return false;
  const q = nextSeat(h, w);
  if (!q) return false;
  const route = h.route(w.actor, q);
  if (!route.length && range(w.actor, q) > 0.25) return false;
  h.restAt(w, q, 54);
  w.manual = true;
  return true;
}
export const orderLine = (id: number) => ['', '蛋挞趁热，酥皮别掉啦。', '先喝汤，等鸡肉再煮一会儿。', '酸笋多一点，腐竹也加一份！', '这杯果茶，给我少放点冰。', '麦辣鸡翅到啦！', '对，外卖只点了一杯可乐！', '炒饭要粒粒分明。', '雪糕要化啦！'][id] || '';
export function foodSpeech(w: Worker, time: number) {
  const q = w.visit;
  if (!q || !validMeal(q.dish) || w.visitedAt === undefined || w.route.length || w.toss) return '';
  const t = time - w.visitedAt - (q.served || 0) - cookTime(q);
  return t > 0.64 && t < 4.37 ? orderLine(q.dish) : '';
}
export const cookTime = (q: Spot) => (q.act === 'reheat' && validMeal(q.dish) && reheat(q.dish) ? 3.28 : 0);
export const warming = (q: Spot, elapsed: number) => elapsed >= (q.served || 0) && elapsed - (q.served || 0) < cookTime(q);
export const mealTempo = (id: number) => (inBowl(id) ? 3.931 : isDrink(id) ? 5.301 : 4.113);
export function description(q: Spot, elapsed: number) {
  if (!validMeal(q.dish)) return q.label;
  const t = elapsed - (q.served || 0);
  const { name } = dishes[q.dish];
  if (t < 0) return q.act === 'drink' ? `拿${name}` : q.label;
  if (warming(q, elapsed)) return `加热${name}`;
  if (q.dish === 6 && t < 3) return '外卖单点 · 可乐 × 1';
  if (q.dish === 5 && t < 3) return '拆麦辣鸡翅外卖';
  return ([4, 6].includes(q.dish) ? '喝' : '吃') + name;
}
