import { hereBit, addBit } from './flags';
import { distance, type Point } from './island';
import { held, itemNames, full, type Held } from './things';
import {
  arrived,
  dishItems,
  fishPoint,
  ladles,
  onTray,
  plateFor,
  presses,
  sand,
  served,
  sizeWanted,
  spuds,
  stations,
  wok,
  type Supper,
} from './supper';
import type { Find } from './routebook';
import type { Hiker, Notice, Trip } from './walk';

const fail = (text: string): Notice => ({ kind: 'fail', text });
const tell = (p: Hiker, kind: Notice['kind'], text: string): Notice => ({ who: p.id, name: p.name, kind, text });
const close = (p: Point, q: Point, r: number) => Math.abs(q.z - p.z) < r && (q.x - p.x) ** 2 + (q.z - p.z) ** 2 < r * r;
export function supperHint(t: Trip, hand: Held | null, q: Find, pressing: boolean) {
  const w = t.trek!;
  const s = w.supper;
  const now = t.elapsed - (pressing ? 0 : 0.15);
  if (!s || (w.stock[q.id] ?? -100) > now) return;
  const { kind, i } = stations[q.slot];
  switch (kind) {
    case 'mold':
      return hereBit(s.built, i) ? undefined : ['castle', '扣一截沙堡'];
    case 'stockbag':
      return s.sent[1] < 0 ? ['broth', '打包红汤底料'] : undefined;
    case 'dispatch':
      return hand?.item === 'broth' && s.sent[1] < 0 ? ['courier', '把底料放进餐篮'] : undefined;
    case 'catch':
      return s.fish < 0 ? [`filefish${i}`, '捞一条耗儿鱼'] : undefined;
    case 'cook':
      return hand?.item === 'filefish' && s.fish < 0 ? ['fishpot', '比一比大小'] : undefined;
    case 'tray':
      return onTray(s, i, now) ? [dishItems[i], `端起${itemNames[dishItems[i]]}`] : undefined;
    case 'guest': {
      const plate = plateFor(t.seed, i);
      if (hereBit(s.served, plate) || !(hand?.item === 'oilpot' || hand?.item === 'fishpot')) return;
      return [dishItems[plate], '送给这位客人'];
    }
    case 'jug':
      return served(s) ? ['tea', '这杯我请！'] : undefined;
    case 'photo':
      return served(s) ? ['camera', '指着大海拍合照'] : undefined;
    default:
      return undefined;
  }
}

// The client may trail the school by a few ticks. Never trust a position
// supplied by the player and never let adjacent pools exchange catches.
export function withinSupper(t: Trip, q: Find, p: Point, pressing: boolean) {
  const { kind, i } = stations[q.slot];
  if (kind === 'catch') return distance(p, fishPoint(i, t.elapsed)) <= (pressing ? 2.86 : 2.36) && close(p, q, 3.43);
  return close(p, q, kind === 'mold' ? 2.68 : 3.35);
}
function celebrate(t: Trip, p: Hiker): Notice {
  t.toasts++;
  return tell(p, 'picnic', '开饭啦！八个蛋挞，奶茶我请！');
}
export function supperUse(t: Trip, p: Hiker, q: Find): Notice {
  const w = t.trek!;
  const s = w.supper!;
  if (!withinSupper(t, q, p.body, true) || !supperHint(t, p.hand, q, true)) return fail('再靠近一点');
  const { kind, i, offer } = stations[q.slot];
  if (offer && p.hand) return fail(full);
  const now = t.elapsed;
  switch (kind) {
    case 'mold':
      s.built = addBit(s.built, i);
      return tell(p, 'brew', '踩过去试试！');
    case 'stockbag':
      p.hand = held('broth', 1, now);
      w.stock[q.id] = now + 3;
      return tell(p, 'take', '老板，底料打包！');
    case 'dispatch':
      p.hand = null;
      s.sent[1] = now;
      return tell(p, 'brew', '锅底飞去泉边啦！');
    case 'catch':
      p.hand = held('filefish', i, now);
      w.stock[q.id] = now + 3;
      return tell(p, 'take', '捞到了！');
    case 'cook': {
      const { n } = p.hand!;
      const wanted = sizeWanted(t.seed);
      p.hand = null;
      if (n !== wanted) return tell(p, 'pair', n < wanted ? '太小了，放回水里' : '锅里装不下，放回水里');
      s.fish = n;
      return tell(p, 'brew', '大小刚刚好！');
    }
    case 'tray':
      s.refill[i] = now + 8;
      p.hand = held(dishItems[i], 1, now);
      return tell(p, 'take', itemNames[dishItems[i]]);
    case 'guest': {
      const plate = plateFor(t.seed, i);
      if (p.hand!.item !== dishItems[plate]) return tell(p, 'pair', plate ? '我在等耗儿鱼！' : '今天改吃油焖鸡啦！');
      p.hand = null;
      s.served = addBit(s.served, plate);
      if (served(s)) return celebrate(t, p);
      return tell(p, 'brew', '这盘归我了！');
    }
    case 'jug':
      p.hand = held('tea', ++t.cups, now);
      return tell(p, 'take', '都记我账上吧！');
    case 'photo':
      return tell(p, 'hint', '一起指着海！');
    default:
      return fail('再靠近一点');
  }
}

// Landing, not spending time standing still, makes the mash. Track a jump
// locally on the authority only, so the server also sees batched inputs.
const overPress = new WeakMap<Hiker, number>();
function loading(s: Supper, now: number) {
  for (let i = 0; i < 2; i++) {
    if (s.sent[i + 2] >= 0 || !(i ? s.fish >= 0 : s.stir === 255) || !arrived(s, i, now)) continue;
    s.sent[i + 2] = now;
    return { kind: 'brew' as const, text: i ? '红汤耗儿鱼出锅！' : '洋芋挂到鸡肉上了，起锅！' };
  }
}
export function pollSupper(t: Trip, people: Hiker[]): Notice | undefined {
  const s = t.trek?.supper;
  if (!s || served(s)) return;
  const departure = loading(s, t.elapsed);
  if (departure) return departure;
  for (const p of people) {
    const b = p.body;
    if (!p.here || b.ride) {
      overPress.delete(p);
      continue;
    }
    if (s.mash !== 7 && close(b, spuds, 9)) {
      const j = presses.findIndex((o) => close(b, o, 2.21));
      if (j >= 0 && !hereBit(s.mash, j)) {
        if (b.air) overPress.set(p, j);
        else if (overPress.get(p) === j) {
          overPress.delete(p);
          s.mash = addBit(s.mash, j);
          if (s.mash === 7) s.sent[0] = t.elapsed;
          return tell(p, 'brew', s.mash === 7 ? '捣成泥了，给山下送去！' : '啪叽！');
        }
        continue;
      }
    }
    overPress.delete(p);
    if (b.air || b.run < 0.045) continue;
    if (s.stir !== 255 && close(b, wok, 7.6)) {
      for (let j = 0; j < ladles.length; j++) {
        if (hereBit(s.stir, j) || !close(b, ladles[j], 2.22)) continue;
        s.stir = addBit(s.stir, j);
        return tell(p, 'brew', s.stir === 255 ? '炒香啦！' : '翻勺！');
      }
    }
    if (s.prints !== s.built && Math.abs(b.z - sand[0].z) < 1.69) {
      for (let j = 0; j < sand.length; j++) {
        if (!hereBit(s.built, j) || hereBit(s.prints, j) || !close(b, sand[j], 1.67)) continue;
        s.prints = addBit(s.prints, j);
        return served(s) ? celebrate(t, p) : tell(p, 'brew', '一串脚丫！');
      }
    }
  }
}
