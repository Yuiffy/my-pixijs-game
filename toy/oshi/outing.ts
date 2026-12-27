import { inGarden } from './garden-plan';
import { companionship, releaseDate, stroll } from './stroll';
import { mascot } from './crew';
import type { Game } from './game';
import { actor, Actor, names, Role } from './entity';
import { dist, point, Point, range } from './world';
import { dateSpots, DateSpot, offset } from './outing-plan';

export function createOuting(role: Role | null = null) {
  return {
    ...companionship(),
    role,
    partner: null as Actor | null,
    site: null as DateSpot | null,
    since: 0,
    first: false,
    restingHero: false,
    stopped: false,
    trail: [] as Point[],
    visitors: [] as { person: Actor; site: DateSpot; slot: number }[],
  };
}

// The order is persistent. Calling one person must never move the others.
function gather(g: Game) {
  const state = g.outing;
  if (state.visitors.length || !g.save.dates.length) return;
  g.save.dates.forEach((r, i) => {
    const site = dateSpots[i % dateSpots.length];
    const slot = Math.floor(i / dateSpots.length);
    const front = site.act === 'snack' ? 1.36 : site.act === 'tree' ? 1.18 : 0;
    const pos = slot ? offset(site, slot === 1 ? 2.36 : -2.36, 1.26) : offset(site, 0, front);
    const person = actor(r, pos, i + 1);
    person.yaw = site.yaw + (slot ? -Math.sign(1.5 - slot) * 0.97 : site.act === 'snack' ? Math.PI : 0);
    state.visitors.push({ person, site, slot });
  });
}

const canMeet = (g: Game) => !g.roaming && g.finale.active && g.player.z < -137 && g.player.y > -0.4;

export function visitorStart(v: Game['outing']['visitors'][number]) {
  return v.slot ? point(v.person.x, v.person.z) : offset(v.site, 0, 1.93);
}

function meet(g: Game) {
  if (!canMeet(g)) return;
  let best: (typeof g.outing.visitors)[number] | undefined;
  let closest = 3.18;
  for (const v of g.outing.visitors) {
    if (g.called.includes(v.person.role)) continue;
    const d = range(v.person, g.player);
    if (d < closest) {
      best = v;
      closest = d;
    }
  }
  return best;
}

function activity(g: Game) {
  const p = g.player;
  if (p.act !== 'idle' || p.jumping || p.y > 0.3) return;
  return dateSpots.find((s) => dist(p, s) < 3.35);
}

function price(g: Game, s: DateSpot) {
  return s.act === 'snack' && g.save.dates.includes(g.outing.role!) ? 2 : 0;
}
export function outingPrompt(g: Game) {
  const o = g.outing;
  if (!o.role) {
    const v = meet(g);
    return v ? `请${names[v.person.role]}并肩作战` : '';
  }
  if (o.site?.act === 'lap' && !mascot(o.role)) return '结束膝枕\u3000<kbd>F</kbd> 换人躺';
  if (o.site) return `结束${o.site.name} · 移动也可离开`;
  const s = activity(g);
  if (!s) return '';
  const cost = price(g, s);
  const extra = cost
    ? ` · 两份 ${cost} 矿${g.save.bank < cost ? '（不足）' : ''}`
    : s.act === 'snack'
      ? ' · 初次见面请客'
      : '';
  return `${s.name}${extra}`;
}

function leave(g: Game) {
  const o = g.outing;
  if (o.site && o.partner) Object.assign(o.partner, offset(o.site, 0.87, 1.86));
  o.site = null;
  o.trail.length = 0;
}

export function outingUse(g: Game, join: (role: Role, p: Point) => void) {
  const o = g.outing;
  if (!o.role) {
    const v = meet(g);
    if (!v) return false;
    join(v.person.role, visitorStart(v));
    return true;
  }
  if (o.site) {
    leave(g);
    return true;
  }
  const s = activity(g);
  if (!s) return false;
  const cost = price(g, s);
  if (cost > g.save.bank) return true;
  releaseDate(g);
  o.since = g.time;
  o.site = s;
  if (s.act === 'lap' && !mascot(o.role)) o.restingHero = !o.restingHero;
  o.stopped = g.input() === null;
  o.first = !g.save.dates.includes(o.role);
  if (o.first) g.save.dates.push(o.role);
  g.save.bank -= cost;
  if (cost || o.first) g.persist();
  // A clear standing anchor remains outside the prop even while both sit.
  Object.assign(g.player, offset(s, 0, 1.62));
  g.player.yaw = s.yaw;
  g.yaw = s.yaw + Math.PI + (s.act === 'snack' ? 0.47 : 0.12);
  g.pitch = s.act === 'pull' ? 0.08 : s.act === 'lap' ? 0.3 : 0.2;
  return true;
}

export function outingTick(g: Game, dt: number) {
  const o = g.outing;
  if (!o.role) {
    if (canMeet(g)) gather(g);
    return;
  }
  const p = g.player;
  // The outing has no raid route. Stop before stepping on the F ramp,
  // including if a jump clears one of the two low parapets.
  const ramp = Math.abs(p.x + 26) < 2.04 && p.z > -155.05 && p.z < -138.85;
  if (ramp || (p.z > -138.6 && !inGarden(p.x, p.z))) {
    if (ramp && p.z < -152) p.z = -155.05;
    else if (ramp) p.x = p.x > -26 ? -23.18 : -28.82;
    else p.z = -138.6;
    p.y = Math.max(0, p.y);
    if (g.msgLife <= 0) g.say('再往前就离开广场啦 · Esc 结束约会回家');
  }
  if (!o.partner) o.partner = actor(o.role, offset(p, 1.05, -0.36, p.y), 1);
  if (o.site) {
    if (g.input() === null) o.stopped = true;
    if (p.jumping || p.act !== 'idle' || (o.stopped && g.input() !== null)) leave(g);
    else {
      Object.assign(p, offset(o.site, 0, 1.62));
      p.pace = 0;
      o.partner.pace = 0;
      return;
    }
  }
  stroll(g, o.partner, dt);
  if (o.partner.y < -0.1) Object.assign(o.partner, point(p.x, p.z, p.y));
}
