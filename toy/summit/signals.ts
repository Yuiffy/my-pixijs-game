import { byId, icon, put } from './icons';
import { art, chimeArt, taskArt, toMark } from './motifs';
import { postmark } from './postmarks';
import { merge, type Profile } from './profile';
import type { Session } from './session';
import type { Lens, voyage } from './world';
import { has, count, type Trip, type Notice } from './walk';
import {
  aimPoint,
  throwPower,
  dishClock,
  chimeClock,
  chimeLimit,
  canShareTarts,
  potClock,
  inCup,
  heatLeft,
  sideOfPot,
  drinks,
  preferences,
  serving,
  gear,
  marker,
  flavors,
  pearlSpot,
} from './things';
import {
  keepsakes,
  pearlGoal,
  baskets,
  stalls,
  dinner,
  plates,
  bells,
  prizes,
  court,
  callers,
  cableSend,
  summit,
  parcels,
  ground,
  clamp,
  distance,
  delta,
  bearing,
} from './island';
import { devices, hereBit, isSolved, mechanics, doneCount, campReady, wild } from './routebook';
import { beach, closestSite, sites, OPEN, peak } from './atlas';
import {
  arrived, changedMind, dishItems, flightTimes, foodCargo, pantry, plateFor,
  sand, seats, served, sizeWanted, springPot, spuds, standee, wok,
} from './supper';
import { kinds } from './range';
import { wantsOf, coneTarget, choirHold, glowSeconds } from './wildplay';

type Near = NonNullable<ReturnType<Session['nearby']>>;
type Projection = ReturnType<typeof voyage>;

export function actionPicture(o: Near, t: Trip, fallback: string, handsFull: boolean) {
  switch (o.kind) {
    case 'whale':
      return art('whale');
    case 'wild': {
      const w = t.trek!;
      const q = devices[w.day][o.index];
      if (q.device === 'chart') return icon('map');
      if (q.device === 'supper') return art(o.icon);
      if (q.device === 'stock' && q.item) {
        if (q.item === 'radio') return icon('chat');
        return art(q.item === 'egg' ? `egg${q.slot}` : q.item);
      }
      if (q.device === 'nest' || q.device === 'picnic') {
        const onTable = w.tasks[q.area].state[q.slot];
        const egg = q.device === 'nest';
        if (!handsFull && onTable >= 0) return art(egg ? `egg${onTable}` : drinks[onTable]);
        const goalArt = art(egg ? `nest${q.slot}` : drinks[wantsOf(t, q.area)[q.slot]]);
        return onTable >= 0 ? `<span class="exchange">${goalArt}${icon('swap')}</span>` : goalArt;
      }
      if (q.device === 'herd') return art('bird');
      if (q.device === 'leaf') return art('boat');
      if (q.device === 'fire') return art('lantern');
      if (q.device === 'flow') return art('drop');
      if (q.device === 'camp' && o.icon === 'flag') return art('fire');
      return art(o.icon);
    }
    case 'find':
      return art('stamp');
    case 'deliver':
      return art('handoff');
    case 'basket':
      return art('balloon');
    case 'bead':
      return art('pearl');
    case 'plate':
      return art('serve');
    case 'socket':
      return art('tower');
    case 'cup':
      return art(drinks[o.index]);
    case 'serve':
      return art(serving[o.index]);
    case 'unload':
      return art(drinks[t.rails[o.index]]);
    case 'load':
      return art('basket');
    case 'guest': {
      const assigned = t.tables[o.index];
      if (!handsFull && assigned >= 0) return art(drinks[assigned]);
      const drink = art(drinks[preferences(t.seed)[o.index]]);
      return assigned >= 0 ? `<span class="exchange">${drink}${icon('swap')}</span>` : drink;
    }
    case 'tool':
      return icon(gear[o.index].item === 'radio' ? 'chat' : gear[o.index].item);
    case 'carry': {
      const drop = t.drops.find((d) => d.uid === o.index);
      const item = drop?.item;
      if (item === 'egg') return art(`egg${drop!.n}`);
      if (item && foodCargo(item)) return art(item === 'filefish' ? item + drop!.n : item);
      if (item === 'chicken' && drop && heatLeft(t, drop) < 0) return art('cold');
      if (item === 'stone' || item === 'cone' || item === 'ember') return art(item);
      if (item && (item === 'snout' || item === 'pearl' || serving.includes(item))) return art(item);
      break;
    }
    case 'chime':
      return art(chimeArt[o.index]);
    case 'light':
      return art('tower');
    case 'kick':
      return art('ball');
    default:
      break;
  }
  return icon(fallback);
}

const tick = `<i class="resolved">${icon('check')}</i>`;
const tile = (name: string, ok?: boolean, wrong = false) => `<span class="slot ${ok === false ? 'vacant' : ''} ${wrong ? 'wrong' : ''}">${art(name)}${ok ? tick : wrong ? `<i class="resolved">${icon('swap')}</i>` : ''}</span>`;
const focusTile = (name: string, ok: boolean, focus: boolean) => (focus ? `<span class="slot selected">${art(name)}${ok ? tick : ''}</span>` : tile(name, ok));
const dial = (
  seconds: number,
  remaining: number,
  cold = false,
) => `<span class="dial${cold ? ' iced' : remaining <= 5 ? ' last' : ''}" role="timer">
<svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true"><path d="M21 4h6m-3 0v5m13 5 3-3"/><circle class="rim" cx="24" cy="26" r="17.5"/><circle class="time" transform="rotate(-90 24 26)" pathLength="100" cx="24" cy="26" r="17.5" stroke-dasharray="${Math.round(clamp(remaining / seconds) * 100)} 100"/></svg><b>${cold ? 0 : Math.max(1, Math.ceil(remaining))}<small>s</small></b></span>`;
const goal = (name: string, success = false) => toMark + tile(name, success ? true : undefined);
const quest = (n: number) => tile(taskArt[n]) + goal('snout', true);
const slots = (t: Trip) => Array.from({ length: Math.max(t.need, count(t.sent)) }, (_, i) => tile('snout', i < count(t.sent))).join('');

// Hand-drawn hints are local to a physical interaction. No list of all the
// jobs, world-space labels or arrows pointing to undiscovered places.
type Cue = {
  name: string;
  label: string;
  body: string;
  duration?: number;
  track?: boolean;
  reward?: number;
  active?: boolean;
};
function supperCue({ t, me }: Session): Cue | undefined {
  const s = t.trek?.supper;
  if (!s) return;
  const { body: b, hand } = me;
  const now = t.elapsed;
  const cue = (label: string, body: string, active = false) => ({ name: 'supper', label, body, active });
  const parcel = (i: number, item: string) => {
    if (s.sent[i] < 0 || arrived(s, i, now)) return tile(item, s.sent[i] >= 0);
    return tile('courier') + dial(flightTimes[i], s.sent[i] + flightTimes[i] - now);
  };
  const row = (key: string, bits: number) => [0, 1, 2].map((i) => tile(key, hereBit(bits, i))).join('');
  if (distance(b, standee) < 4.1) {
    return cue(
      '带上两道菜，到海边野餐',
      tile('oilpot', hereBit(s.served, 0)) + tile('fishpot', hereBit(s.served, 1)) + goal('banquet', served(s)),
    );
  }
  if (distance(b, spuds) < 11.6) {
    return cue('跳到三个木槌上，把洋芋捣成泥', tile('jumpMash') + row('spud', s.mash) + goal('courier', s.mash === 7));
  }
  if (distance(b, pantry) < 11.8) {
    return cue(
      '把打包的锅底交给送餐鸟',
      tile('broth', hand?.item === 'broth' || s.sent[1] >= 0) +
        goal('courier', s.sent[1] >= 0) +
        goal('fishpot', arrived(s, 1, now)),
    );
  }
  const byWok = distance(b, wok) < 11.5;
  if (byWok || (distance(b, springPot) < 14.2 && b.z > springPot.z - 9)) {
    const i = byWok ? 0 : 1;
    if (s.sent[i + 2] >= 0) return cue('热菜飞去海边了', parcel(i + 2, dishItems[i]) + goal('parasol', arrived(s, i + 2, now)));
    if (byWok) return cue(
        '沿锅边绕一圈，等山上的洋芋泥送来',
        `${tile('stir', s.stir === 255)}<b>+</b>${parcel(0, 'spud')}${goal('oilpot')}`,
      );
    const want = sizeWanted(t.seed);
    const picked = hand?.item === 'filefish';
    const fish = picked ? tile(`filefish${hand.n}`, hand.n === want ? true : undefined, hand.n !== want) + toMark : '';
    return cue(
      '选和图案条纹一样的耗儿鱼，放进锅里',
      `${
        fish + tile(`filefish${want}`, s.fish >= 0 || (picked && hand.n === want))
      }<b>+</b>${parcel(1, 'broth')}${goal('fishpot')}`,
    );
  }
  if (distance(b, beach) > 18.8) return;
  if (served(s)) return cue(
      '海边开饭，一起指着大海拍照！',
      tile('banquet', true) + tile('tea') + goal('camera') + (t.lit ? tile('whale') : ''),
    );
  if (Math.abs(b.z - sand[0].z) < 4.5 && s.prints !== 7) {
    const pieces = [0, 1, 2]
      .map((j) => tile(
          hereBit(s.prints, j) ? 'stomp' : 'castle',
          hereBit(s.prints, j) ? true : hereBit(s.built, j) ? undefined : false,
        ),)
      .join('');
    return cue('先堆一排沙堡，再踩过去', pieces + goal('stomp', s.prints === 7));
  }
  const guest = seats.findIndex((q) => distance(b, q) < 4.9);
  if (guest >= 0 && changedMind(s)) {
    const i = plateFor(t.seed, guest);
    const carrying = hand?.item === 'oilpot' || hand?.item === 'fishpot';
    const plate = carrying ? tile(hand.item, undefined, hand.item !== dishItems[i]) : tile('bird');
    return cue(i ? '等一锅耗儿鱼' : '这位今天改吃油焖鸡', plate + goal(dishItems[i], hereBit(s.served, i)));
  }
  const food = dishItems
    .map((item, j) => (hereBit(s.served, j)
        ? tile(item, true)
        : s.sent[2 + j] < 0
          ? tile(item, false)
          : arrived(s, 2 + j, now)
            ? tile(item)
            : parcel(2 + j, item)),)
    .join('');
  return cue('送两道菜，踩完沙堡来开饭', food + tile('castle', s.prints === 7) + goal('banquet'));
}
// Island prompts stay next to an encounter. The nearest distant blossom
// is deliberately never a destination arrow. Hide idle pictures again
// unless time is running or the player is aiming a throw.
function islandCue(s: Session, what: Near | undefined, yaw: number, power: number): Cue | undefined {
  const { t, me } = s;
  const w = t.trek;
  const { body: b, hand: h } = me;
  if (!w || w.day !== OPEN || b.ride) return;
  const food = supperCue(s);
  if (food) return food;
  if (distance(b, peak) < 14 && !t.lit) {
    const n = doneCount(w.marks);
    return {
      name: 'summit',
      label: '让两朵花开，带一只猪鼻哨到山顶',
      body: `${tile('bloom', n > 0) + tile('bloom', n > 1)}<b>+</b>${tile('snout', w.docked)}${campReady(w) && !s.leader ? tile('captain') : ''}${goal('whale', campReady(w))}`,
    };
  }
  const i = closestSite(b.x, b.z);
  const site = sites[i];
  const a = w.tasks[i];
  const now = t.elapsed;
  const dist = distance(b, site);
  if (dist > 53) return;
  if (isSolved(w, i)) {
    if (now >= a.win && now - a.win < 3.4) return {
        name: 'reward',
        label: '花开了',
        body: tile('bloom', true) + (w.docked ? '' : goal('snout', true)),
        active: true,
      };
    if (!h && what?.kind === 'wild' && what.icon === 'snout') return {
        name: 'recall',
        label: '在白花旁唤回这只哨子',
        body: tile('bloom', true) + icon('swap') + tile('snout'),
      };
    if (h?.item === 'snout' && !w.docked && dist < 13) return { name: 'towardPeak', label: '把一只猪鼻哨带到山顶', body: tile('snout') + goal('snow') + art('whale') };
    return;
  }
  const kind = kinds[OPEN][i];
  const finished = (j: number) => hereBit(a.bits, j);
  const near = what?.kind === 'wild' ? devices[OPEN][what.index] : undefined;
  const pads = mechanics[OPEN][i];
  const beside = pads.findIndex((q) => distance(b, q) < 6.5);
  const contact = near?.area === i || beside >= 0;
  const triple = (key: string) => [0, 1, 2].map((j) => tile(key, finished(j))).join('');
  const { state } = a;
  switch (kind) {
    case 'nest': {
      if (!contact && (dist > 16 || !h)) return;
      const j = h?.item === 'egg' ? h.n : near?.item === 'egg' ? near.slot : beside;
      const wrong = beside >= 0 && state[beside] >= 0 && state[beside] !== beside;
      const pair = (k: number) => tile(`egg${k}`) + goal(`nest${k}`, state[k] === k);
      return {
        name: 'nest',
        label: '蛋和鸟巢的花纹要相同',
        body: wrong
          ? tile(`egg${state[beside]}`, false, true) + icon('swap') + tile(`egg${beside}`)
          : j >= 0
            ? pair(j)
            : pair(0) + pair(1),
      };
    }
    case 'choir': {
      if (!contact && dist > 11 && !(a.bits && dist < 19)) return;
      const stones = h?.item === 'stone' || near?.item === 'stone';
      return {
        name: kind,
        label: '三只螺壳要同时压住',
        duration: a.since < 0 ? 0 : clamp((now - a.since) / choirHold),
        body:
          tile(stones ? 'stone' : 'footprints') +
          toMark +
          [0, 1, 2].map((j) => tile(`conch${j}`, finished(j))).join(''),
        active: a.since >= 0,
      };
    }
    case 'flight':
      if (contact || dist < 11) return { name: kind, label: '乘风碰到三团种子', body: tile('wing') + toMark + triple('seed') };
      break;
    case 'herd': {
      const leading = a.people.includes(me.id);
      if (contact || leading || dist < 9) return {
          name: leading ? 'followBird' : 'herd',
          label: '把跟着你的雏鸟领回家',
          body: triple('bird') + goal('home'),
        };
      break;
    }
    case 'sun':
      if (contact || dist < 8) return {
          name: kind,
          label: '让三面晶石都照到花心',
          body: tile('prism') + icon('swap') + state.map((n) => tile('bloom', n === 0)).join(''),
        };
      break;
    case 'pitch': {
      if (!contact && h?.item !== 'cone') return;
      const projection = aimPoint(b, yaw, throwPower(power));
      const hit = h?.item === 'cone' ? coneTarget(t, b, projection) : undefined;
      return {
        name: kind,
        label: hit ? '瞄准了，抛松果' : '让三朵花接到松果',
        body:
          tile('seedFlight') +
          toMark +
          [0, 1, 2].map((j) => focusTile('targetFlower', finished(j), hit?.slot === j)).join(''),
        active: h?.item === 'cone',
      };
    }
    case 'picnic': {
      if (!contact && dist > 11) return;
      const requests = wantsOf(t, i);
      return {
        name: kind,
        label: '按客人的点单摆好三杯饮料',
        body:
          requests.map((k, j) => tile(drinks[k], state[j] === k, state[j] >= 0 && state[j] !== k)).join('') +
          goal('bird'),
      };
    }
    case 'flow': {
      if (!contact && dist > 8) return;
      const pressed = near?.device === 'flow' ? near.slot : -1;
      const affected = (j: number) => pressed >= 0 && (pressed === j || (pressed + 1) % 4 === j);
      return {
        name: kind,
        label: '相连的两处会同时切换，让四朵花都开',
        body: tile('drop') + toMark + [0, 1, 2, 3].map((j) => focusTile(`bud${j}`, finished(j), affected(j))).join(''),
      };
    }
    case 'fire': {
      const lit = a.times.map((v) => v + glowSeconds - now);
      const left = lit.filter((v) => v > 0);
      if (!contact && !(h?.item === 'ember' || left.length)) return;
      return {
        name: kind,
        label: '用萤火点亮三盏灯，每盏可以亮一分钟',
        body:
          tile('ember') +
          toMark +
          lit.map((v) => tile('lantern', v > 0)).join('') +
          dial(glowSeconds, Math.min(glowSeconds, ...left)),
        active: left.length > 0,
      };
    }
    default:
      break;
  }
}

function context(s: Session, what: Near | undefined, yaw: number, power: number): Cue | undefined {
  const { t, me } = s;
  if (wild(t.trek)) return;
  const b = me.body;
  const h = me.hand;
  const now = t.elapsed;
  const unearned = (i: number) => !has(t.drafted, i);
  // Keep the clock visible on repeat deliveries too. Handing over a pot,
  // dropping it, saving or changing cameras never resets its age.
  const carrying = h?.item === 'chicken';
  // A dropped pot still has its original heat, even while settling.
  const dropped = !h
    ? t.drops.find(
        (d) => d.item === 'chicken' && (what?.kind === 'carry' ? what.index === d.uid : distance(d, b) < 3.14),
      )
    : undefined;
  const taking = !h && ((what?.kind === 'serve' && what.index === 3) || (unearned(3) && distance(b, stalls[3]) < 9.5));
  const waiting = distance(b, dinner) < 10 && unearned(3);
  if (dropped || (carrying && heatLeft(t, h) > -3.5) || taking || waiting || (carrying && distance(b, stalls[3]) < 6)) {
    const left = carrying ? heatLeft(t, h) : dropped ? heatLeft(t, dropped) : dishClock;
    const atTable = what?.kind === 'deliver';
    const cold = left < 0;
    return {
      name: cold ? 'cold' : carrying || dropped ? 'hot' : taking ? 'order' : 'table',
      label: cold
        ? '油焖鸡凉了，可以自己吃'
        : `油焖鸡送到红白伞下，${carrying || dropped ? '还剩' : '限时'} ${Math.max(1, Math.ceil(left))} 秒`,
      body: tile(cold ? 'cold' : 'chicken') + dial(dishClock, left, cold) + goal(cold ? 'eat' : 'parasol', atTable),
      track: carrying && !cold && !atTable,
    };
  }
  const onTower = distance(b, summit) < 14;
  if (!t.lit && (onTower || what?.kind === 'socket')) return {
      name: 'tower',
      label: `灯塔已嵌入 ${count(t.sent)} 只猪鼻哨，需要 ${t.need} 只`,
      body:
        slots(t) +
        (!s.leader && count(t.sent) >= t.need ? tile('captain') : '') +
        goal('tower', count(t.sent) >= t.need),
    };
  if (
    what?.kind === 'basket' ||
    (h?.item === 'snout' && !has(t.shipped, h.n) && baskets.some((q) => distance(q, b) < 8))
  ) return { name: 'ship', label: '用气球寄哨子，到雪线取件', body: tile('snout') + tile('balloon') + goal('snow') };
  if (h?.item === 'snout') {
    const shipped = has(t.shipped, h.n);
    const pickup = shipped && distance(b, parcels[h.n]) < 14;
    const justGot = prizes[h.n] && distance(b, prizes[h.n]) < 12;
    if (justGot || pickup) return { name: 'carry', label: '带着猪鼻哨去灯塔', body: tile('snout') + goal('tower') };
  }
  if (
    h?.item === 'pearl' ||
    (unearned(0) && (what?.kind === 'bead' || distance(b, pearlSpot) < 5.8 || distance(b, pearlGoal) < 6.6))
  ) {
    const strength = throwPower(power);
    const projected = aimPoint(b, yaw, strength);
    const ready = h?.item === 'pearl' && inCup(b, projected, strength);
    return {
      name: 'pearl',
      label: ready ? '已瞄准大奶茶杯，投出珍珠' : '把珍珠投进大奶茶杯',
      body: tile('pearl') + art('flight') + tile('tea', ready),
    };
  }
  const sharing =
    h?.item === 'tarts' &&
    what?.kind !== 'plate' &&
    s.present.length >= 4 &&
    s.players.some((other) => canShareTarts(me, other));
  if (unearned(1) && sharing) {
    return {
      name: 'share',
      label: `每人两个蛋挞，已分给 ${t.diners.length} 位，共四位`,
      body: `${art('tarts')}<b>×2</b>${toMark}${plates.map((_, i) => tile('bird', i < t.diners.length)).join('')}`,
    };
  }
  if (unearned(1) && (distance(b, stalls[2]) < 10 || plates.some((q) => distance(q, b) < 9))) {
    return {
      name: 'tarts',
      label: `每桌两个蛋挞，已摆好 ${count(t.plates)} 桌，共四桌`,
      body: `${art('tarts')}<b>×2</b>${toMark}${plates.map((_, i) => tile('serve', has(t.plates, i))).join('')}`,
    };
  }
  if (unearned(2) && Math.abs(b.z - 301) < 11 && Math.abs(b.x - 6) < 13) {
    const weights = t.crowd.map((num, i) => {
      if (num > 0) return 'footprints';
      const drop = t.drops.find((q) => q.born + q.duration <= now && sideOfPot(q) === i);
      return drop?.item;
    });
    // Two unattended items cannot start the pot. Leave a bird-shaped
    // space on the closer side until someone actually stands on it.
    if (weights.every(Boolean) && !t.crowd.some(Boolean)) weights[Number(b.x > 6)] = undefined;
    const active = (i: number) => tile(
        weights[i] || (weights[1 - i] === 'footprints' && s.present.length === 1 ? 'weight' : 'footprints'),
        !!weights[i],
      );
    const progress = t.soupSince < 0 ? 0 : clamp((now - t.soupSince) / potClock);
    return {
      name: 'soup',
      label: '两边同时踩住，另一边也可以放东西压住',
      duration: progress,
      body: `${active(0)}<b>+</b>${active(1)}${goal('soup')}`,
    };
  }
  if (unearned(4) && b.z > 472 && b.z < 539 && Math.abs(b.x) < 54) {
    const windowSize = chimeLimit(t, s.present.length);
    const times = t.chimes.map((a) => a + (t.chimeSeconds || chimeClock) - now);
    const sounding = times.filter((v) => v > 0);
    const first = Math.min(windowSize, ...sounding);
    if (sounding.length || bells.some((q) => distance(b, q) < 10)) return {
        name: 'chimes',
        label: `三口钟在 ${windowSize} 秒内一起响，已响 ${sounding.length} 口`,
        body: times.map((v, i) => tile(chimeArt[i], v > 0)).join('') + dial(windowSize, first),
      };
  }
  if (unearned(5) && (distance(b, callers[1]) < 12 || distance(b, cableSend[1]) < 11)) {
    const want = preferences(t.seed);
    const receive = distance(b, callers[1]) < 12;
    const row = want.map((k, i) => tile(drinks[k], t.tables[i] === k, t.tables[i] >= 0 && t.tables[i] !== k)).join('');
    const label = want.map((k) => flavors[k]).join('、');
    return {
      name: 'orders',
      label: receive ? `三份点单分别是${label}` : '把饮料装进吊篮送给对岸的客人',
      body: receive
        ? row + goal('bird')
        : tile(h && drinks.includes(h.item) ? h.item : 'tea') + tile('basket') + goal('bird'),
    };
  }
  if (unearned(6) && Math.abs(b.x - court.x) < court.length + 1.4 && Math.abs(b.z - court.z) < court.width + 1.8) return {
      name: 'goals',
      label: '把果茶球分别踢进两边的球门',
      body:
        tile('goalGreen', t.fruit.tally[1] > 0) + art('ball') + tile('goalRed', t.fruit.tally[0] > 0) + goal('snout'),
    };
}

// The arrow turns with the view, not the bird's independent facing. It
// lives next to the covered-dish clock and fades to a matching parasol
// as the table comes into frame. It is never a permanent compass.
const roof = { x: dinner.x, z: 470.84 };
const roofY = ground(dinner.x, dinner.z) + 6.32;
const needle =
  '<span class="needle"><svg viewBox="0 0 28 28" aria-hidden="true"><path d="M14 2 24 24 14 19 4 24Z" fill="#ffda5f" stroke="#392e21" stroke-width="2" stroke-linejoin="round"/></svg></span>';
const badge = (name: string, label: string, body: string) => ({ name, label, body });

export class Signals {
  private cue = byId('clue');
  private pin = byId('parcel');
  private imprint = byId('imprint');
  private runUntil = -1;
  private award?: Cue;
  private imprintUntil = -1;
  private prize = -1;
  private posted = -1;
  private sent = 0;
  private seen = 0;
  private encounter = '';
  private showUntil = -1;
  private face = '';
  private shown = '';
  reset(t: Trip) {
    this.runUntil = -1;
    this.imprintUntil = -1;
    this.award = undefined;
    this.cue.hidden = true;
    this.pin.hidden = true;
    this.imprint.hidden = true;
    this.prize = t.surprise;
    this.posted = t.delivery;
    this.sent = t.sent;
    this.seen = t.finds;
    this.encounter = '';
    this.showUntil = -1;
    this.face = '';
    this.shown = '';
  }
  private print(t: Trip, p: Profile, i: number) {
    if (!keepsakes[i]) return;
    const el = this.imprint;
    const total = count(merge(merge(t.finds, p.stamps), 2 ** i));
    this.imprintUntil = t.elapsed + 2.65;
    this.seen = merge(this.seen, 2 ** i);
    el.setAttribute('aria-label', `盖下了${keepsakes[i].name}。已收集 ${total} 枚，共 ${keepsakes.length} 枚`);
    el.classList.toggle('still', p.less);
    // Remount only on a new impression, even in a busy room.
    el.innerHTML = `<div class="impression"><div class="seal">${postmark(i)}</div><strong>${total}<small> / ${keepsakes.length}</small></strong></div>`;
    el.hidden = false;
  }
  message(n: Notice, s: Session, p: Profile) {
    const { i } = n;
    if (n.kind === 'find' && i !== undefined && keepsakes[i]) {
      if (!has(this.seen, i) && (s.me.id === n.who || distance(s.me.body, keepsakes[i]) <= 15)) this.print(s.t, p, i);
    }
  }
  draw(s: Session, p: Profile, lens: Lens, view: Projection, what: Near | undefined, power: number) {
    const { me, t } = s;
    const b = me.body;
    const now = t.elapsed;
    const local = !wild(t.trek);
    if (!this.imprint.hidden && this.imprintUntil < now) this.imprint.hidden = true;
    if (local) {
      // A snapshot may arrive before its one-shot notice. Compare settled
      // masks so reconnects, late spectators and shared finds stay correct.
      if (this.seen !== t.finds) {
        for (let i = 0; i < keepsakes.length; i++) {
          if (!has(this.seen, i) && has(t.finds, i) && distance(b, keepsakes[i]) <= 15) this.print(t, p, i);
        }
        this.seen = t.finds;
      }
      if (this.prize !== t.surprise) {
        this.prize = t.surprise;
        const q = prizes[t.lastPrize];
        if (q && now - this.prize < 2.7 && distance(q, b) < (t.lastPrize === 5 ? 85 : 40)) {
          this.award = {
            ...badge('reward', `${marker[t.lastPrize]}，出现猪鼻哨`, quest(t.lastPrize)),
            reward: t.lastPrize,
          };
          this.runUntil = this.prize + (distance(q, b) > 9 ? 5.5 : 2.8);
        }
      }
      if (this.posted !== t.delivery) {
        this.posted = t.delivery;
        // Only the sender's group and people waiting at the depot need
        // this cue. Other teams may be in the middle of a different task.
        const box = baskets[t.lastBox];
        if (
          box &&
          (distance(b, box) < 14 || distance(b, parcels[0]) < 17) &&
          now - t.delivery < 5 &&
          me.hand?.item !== 'snout'
        ) {
          this.award = badge('posted', '气球已寄出，到雪线取哨', tile('balloon', true) + goal('snow') + art('snout'));
          this.runUntil = t.delivery + 3.3;
        }
      }
      if (this.sent !== t.sent) {
        this.sent = t.sent;
        if (!t.lit && distance(b, summit) < 22) {
          this.award = badge('socket', '灯塔收到了猪鼻哨', slots(t) + goal('tower', count(t.sent) >= t.need));
          this.runUntil = now + 2.4;
        }
      }
    }
    let hint = local ? context(s, what, lens.yaw, power) : t.trek?.day === 7 && !p.tips ? undefined : islandCue(s, what, lens.yaw, power);
    if (!local) {
      if (!hint) this.encounter = '';
      else {
        if (hint.body !== this.encounter) {
          this.encounter = hint.body;
          this.showUntil = now + 4.6;
        }
        if (!hint.active && this.showUntil < now) hint = undefined;
      }
    }
    if (
      local &&
      this.runUntil > now &&
      !hint?.track &&
      !t.lit &&
      !['hot', 'cold', 'chimes'].includes(hint?.name || '')
    ) {
      const reward = this.award?.reward;
      if (reward === undefined) hint = this.award;
      else if (t.drops.some((d) => d.item === 'snout' && d.n === reward && distance(d, prizes[reward]) < 2)) {
        hint = { ...this.award!, track: distance(b, prizes[reward]) > 6 };
      } else this.runUntil = -1;
    }
    if (lens.scope || lens.reading || lens.cinematic >= 0 || b.ride === 3) hint = undefined;
    // A player can stamp with one wing while keeping the pot in the
    // other. Never cover a running timer, including a nearby friend's.
    if (!this.imprint.hidden) {
      const timed = hint?.name === 'hot' || hint?.name === 'chimes' || hint?.name === 'cold';
      this.imprint.classList.toggle('timed', timed);
      if (!timed) hint = undefined;
    }
    const el = this.cue;
    el.hidden = !hint;
    const { pin } = this;
    pin.hidden = true;
    if (!hint) return;
    if (this.face !== hint.name) {
      this.face = hint.name;
      el.dataset.cue = hint.name;
    }
    if (this.shown !== hint.label) {
      el.setAttribute('aria-label', hint.label);
      this.shown = hint.label;
    }
    put(el, hint.body + (hint.track ? needle : ''));
    if (hint.duration !== undefined) el.style.setProperty('--done', String(Math.round(hint.duration * 100) / 100));
    if (hint.track) {
      const prize = hint.reward !== undefined ? prizes[hint.reward] : undefined;
      const to = delta(lens.yaw, bearing(b, prize || dinner));
      el.style.setProperty('--bearing', `${to.toFixed(3)}rad`);
      const at = prize ? view.project(prize, ground(prize.x, prize.z) + 2.44) : view.project(roof, roofY);
      // Float the small sign only over a distant destination. At short
      // range the waiting bird, steam and physical table take over.
      if (at && (prize || distance(b, dinner) > 16) && at.x > 0.063 && at.x < 0.937 && at.y > 0.21 && at.y < 0.81) {
        pin.hidden = false;
        const metres = prize ? Math.round(distance(b, prize)) : 0;
        const readout = metres ? `<b>${metres}<small>m</small></b>` : '';
        pin.classList.toggle('whistle', !!prize);
        put(pin, art(prize ? 'snout' : 'parasol') + readout);
        pin.setAttribute('aria-label', prize ? `猪鼻哨距你 ${metres} 米` : '红白伞下等餐');
        pin.style.transform = `translate(${Math.round(at.x * window.innerWidth)}px,${Math.round(at.y * window.innerHeight)}px) translate(-50%,-125%)`;
      }
    }
  }
}
