import type { Actor, Game, Role } from './game';

// Stable save indices. A refill is always one use of the chosen provision.
// There is no secondary hunger meter or per-resident food inventory.
function dish(name: string, note: string, hp: number, seconds: number, stamina = 0, charge = 0, cleanse = false) {
  return { name, note, hp, seconds, stamina, charge, cleanse };
}
export const dishes = [
  dish('急救包', '随身小药瓶，拧开就能喝。', 68, 0.72),
  dish('蛋挞', '趁挞皮还酥，咬一口。', 52, 0.46),
  dish('椰子鸡', '先喝一口清甜的椰青汤，再吃鸡肉。', 100, 1.22),
  dish('螺蛳粉', '多加腐竹和酸笋，再卧半颗卤蛋。', 78, 1.08, 0, 14),
  dish('鲜果茶', '奶茶店现摇，柠檬橙子加百香果。', 55, 0.69, 42),
  dish('麦辣鸡翅', '外卖刚送到，趁热吃才脆。', 61, 0.86, 0, 25),
  dish('麦当劳可乐', '只点一杯可乐。对，别的都不要！', 42, 0.54, 0, 32),
  dish('蛋炒饭', '葱花、鸡蛋和隔夜饭，开大火翻锅。', 82, 1.18, 65),
  dish('脆皮雪糕', '冰箱深处藏着的最后一支薄荷雪糕。', 52, 0.62, 0, 0, true),
];
export const isDrink = (id: number) => id === 0 || id === 4 || id === 6;
export const hotDishes = [1, 2, 3, 5, 7];
export const reheat = (id: number) => hotDishes.includes(id);
export const inBowl = (id: number) => id === 2 || id === 3 || id === 7 || (id >= 42 && id <= 46);
export const noodles = (id:number) => id === 3 || id === 43 || id === 46;
export const bun = (id:number) => id === 1 || id === 41 || id === 47;
export const validMeal = (id: unknown): id is number => typeof id === 'number' && Number.isInteger(id) && id > 0 && id < dishes.length;
export const specialty = (d: (typeof dishes)[number]) => (d.stamina
  ? `体力 +${d.stamina}`
  : d.charge ? `战技 +${d.charge}` : d.cleanse ? '清除减速' : '');

// The residents' favourites are intentional. Rotate the other
// residents through the house specials, independent of combat RNG.
const sweets = [1, 4, 5, 6, 7];
export function favourites(r: Role): number[] {
  if (r === 'sui' || r.startsWith('sui-')) return sweets;
  if (r === 'rhea') return [1];
  if (r === 'shiori' || r === 'otter') return [2];
  if (r === 'nana') return [3];
  return [];
}
export function pickMeal(r: Role, round: number, station = '') {
  const favouritesHere = favourites(r);
  if (station === 'fridge' || station === 'homeDrink') return favouritesHere.includes(6) && round % 3 === 2 ? 6 : round % 3 === 1 ? 8 : 4;
  if (station === 'microwave') {
    const hot = favouritesHere.filter(reheat);
    return hot.length ? hot[round % hot.length] : round % 2 ? 7 : 5;
  }
  const menu = favouritesHere.length ? favouritesHere : [1, 2, 3, 4, 5, 6, 7, 8];
  const variant = ['sui', 'sui-pony', 'sui-blue', 'sui-cat', 'sui-jirai'].indexOf(r);
  const offset = variant >= 0 ? variant : r.charCodeAt(0) + r.length;
  return menu[(round + offset) % menu.length];
}
export function recovery(g: Game) {
  const meal = dishes[g.player.ration] || dishes[0];
  const quick = g.album.stamps.includes(7);
  return { ...meal, hp: meal.hp + (quick ? 30 : 0) + (g.visited.includes(3) ? 12 : 0), seconds: meal.seconds * (quick ? 0.5 : 1) };
}
export function treat(g: Game, a: Actor) {
  // A cancelled wind-up never spends a charge. The guard also covers
  // allied medics who have already given their dose to someone else.
  if (a.landed || a.med <= 0) return;
  a.landed = true;
  a.med--;
  const player = a === g.player;
  const d = player ? recovery(g) : dishes[0];
  const hp = Math.min(d.hp, a.max - a.hp);
  a.hp += hp;
  const text = [hp > 0 ? `+${hp}` : ''];
  if (player) {
    if (d.stamina && a.stamina < 100) {
      text.push(`体力 +${Math.ceil(Math.min(100 - a.stamina, d.stamina))}`);
      a.stamina = Math.min(100, a.stamina + d.stamina);
    }
    if (d.charge && a.charge < 100) {
      text.push(`战技 +${Math.ceil(Math.min(100 - a.charge, d.charge))}`);
      g.empower(d.charge);
    }
    if (d.cleanse && a.slow > 0) {
      a.slow = 0;
      text.push('减速解除');
    }
  }
  if (player || Math.hypot(a.x - g.player.x, a.z - g.player.z) < 8) {
    g.fx(a, !player ? 'pick' : isDrink(a.ration) ? 'sip' : inBowl(a.ration) ? 'spoon' : 'bite', text.filter(Boolean).join('  '), '#87ffcd');
  }
}
