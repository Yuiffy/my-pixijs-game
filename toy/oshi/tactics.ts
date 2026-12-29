import { touch } from './mobile-profile';
import { counterAt, tastings } from './tastings';
import { gilded } from './finds';
import { altitude } from './relief';
import { walks } from './roam';
import { resumeStop } from './tour';
import { isBasement, shore } from './river-ground';
import { exitPad } from './district';
import { mapBounds, basementBounds, levels, floorNumber, highSites, highlights, heightPath, bridgeName, layerName, overview, sights, streetPlan } from './atlas';
import { lifts } from './excavation';
import { depth, underground, halls, shafts, entries, landings, mines } from './tunnel';
import { zoneTint } from './underground-plan';
import { Game } from './game';
import { atBoat, passage, piers, slips, ferry } from './voyage';
import { links } from './elevated';
import { angle, delta, point, range, Point, solids, stores, visible, zone, clamp } from './world';
import { route, streetDistances, streetPin, steer, TrailPlan, walkingDistance, walkingExit } from './nav';
import { posts, installed } from './network';
import { routesFrom, zips } from './zip';
import { stops as bikeStops } from './mobility';
import { pursuing } from './hunt';
import { names } from './entity';
import { beacon, label } from './courier';

const marker = (o: Point, color: string, r: number) => `<circle cx="${o.x}" cy="${o.z}" r="${r}" fill="${color}"/>`;
const pos = (o: Pick<Point, 'x' | 'z'>) => `translate(${o.x} ${o.z})`;
const locationKey = (q:Point) => [q.x, q.z, q.y].join(',');
const floorHeight = (i: number) => (i === 3 ? -6 : i * 4.5);
function mouths(up = false) {
  return shafts.map(s => {
    const { bottom: b, apron: a, color } = s;
    const first = up ? b : s;
    const tip = up ? s : b;
    const dx = up ? -s.dx : b.dx;
    const dz = up ? -s.dz : b.dz;
    const x = tip.x - dx * 1.1;
    const z = tip.z - dz * 1.1;
    const head = `M${x - dx * 2 - dz * 1.2} ${z - dz * 2 + dx * 1.2}L${x} ${z}L${x - dx * 2 + dz * 1.2} ${z - dz * 2 - dx * 1.2}`;
    const path = `M${first.x} ${first.z}${a ? `L${a.x} ${a.z}` : ''}L${x} ${z}`;
    return `<g stroke="${color}" stroke-linejoin="round"><polygon points="${s.outline.join(' ')}" fill="#172e3d" stroke-width=".48"/><path d="${path}${head}" stroke-width=".68" fill="none"/></g>`
  }).join('');
}
function underMap() {
  const floor = halls.map(([x, z, u, v]) => `M${x} ${z}H${u}V${v}H${x}Z`).join('');
  let html = `<path d="${floor}" fill="#304b63"/>`;
  // Use the same colours as the overhead signs and stair canopies.
  const branches = {
    south: 'M-104 -13H-70M-86 -13V-86L-83 -96V-130M-102 -40H-72M-102 -86H-69M-98 -104H-68M-105 -119H-61',
    west: 'M-126 -114V-128L-122 -130H-83M-122 -141V-130',
    east: 'M-83 -130H14L46 -156V-160M-13 -121V-130',
    square: 'M-26 -139V-130',
    annex: 'M-86 -9V38H-47V92M-88 70V68H-47M-66 -40H-51M-38 -40H-28L-17 -47H-7'
  };
  for (const [area, d] of Object.entries(branches)) html += `<path d="${d}" stroke="${zoneTint[area as keyof typeof zoneTint]}" stroke-opacity=".46" stroke-width="4.25" stroke-linecap="round" fill="none"/>`;
  const paths = ['', ''];
  for (const o of underground) {
    const left = o.x - o.w / 2;
    const top = o.z - o.d / 2;
    paths[o.type === 'wall' ? 1 : 0] += `M${left} ${top}h${o.w}v${o.d}H${left}Z`;
  }
  return `${html}<path d="${paths[0]}" fill="#142632"/><path d="${paths[1]}" fill="#9abcd7"/>${mouths(true)}`;
}
const footprint = (layer: number, mini = false) => {
  if (layer === 3) return underMap();
  const y = layer * 4.5;
  let html =
    '<path fill="#123753" d="M-155,153H-20V165H-24V176H24V165H20V153H150L244 85.32H284V192H-155Z M-12,153H12V165H-12Z"/><rect x="-12" y="153" width="24" height="12" fill="#123753"/>';
  for (const s of solids) {
    if (s.type === 'stair' || s.type === 'rail' || s.y > y + 0.1) continue;
    const above = s.y + s.h > y + 0.08;
    if (!above && layer === 0) continue;
    const walk = !above && s.y + s.h > y - 0.4;
    if (!walk && !above && s.y > 0) continue;
    const c = above
      ? s.type === 'tree'
        ? '#2c5657'
        : s.h < 3
          ? '#705647'
          : '#334b5c'
      : walk
        ? '#365f78'
        : '#1d303e';
    html += `<rect x="${s.x - s.w / 2}" y="${s.z - s.d / 2}" width="${s.w}" height="${s.d}" fill="${c}" stroke="${
      walk ? '#6ea9bb' : '#506575'
    }" stroke-width=".23"/>`;
  }
  if (!mini) for (const l of links) {
      if (Math.abs(l.y - y) > 4.51 || l.y > y + 0.1) continue;
      html += `<g transform="translate(${l.x} ${l.z}) rotate(${
        (Math.atan2(l.dz, l.dx) * 180) / Math.PI
      })"><rect y="-1.6" width="12" height="3.2" fill="#2d6575"/><path d="M1 0H11M8 -1.5L11 0 8 1.5" fill="none" stroke="#9ce1e4" stroke-width=".53"/></g>`;
    }
  return html + (layer === 0 ? mouths() : '');
};

// Locate the beginning of the climb, not the point halfway up where the
// minimap changes floor. Use the actual flight from the route; the nearest
// staircase as the crow flies can be on the other side of a block.
export function nextLevel(start: Point, path: Point[]) {
  const from = floorNumber(start);
  const crossing = path.findIndex((q) => floorNumber(q) !== from);
  if (crossing < 0) return null;
  const at = path[crossing];
  const to = floorNumber(at);
  const down = to === 3 || (from !== 3 && to < from);
  const usesBasement = from === 3 || to === 3;
  const shaft = usesBasement && shafts.find((s) => Math.hypot(at.x - s.x, at.z - s.z) < 3.5);
  const bridge = bridgeName(at);
  const onLevel = from === 3 ? depth : from * 4.5;
  let i = crossing;
  while (i && Math.abs(path[i].y - onLevel) > 0.08) i--;
  const foot = path[i];
  const metres = Math.abs(foot.y - onLevel) > 0.08 ? 0 : walkingDistance(start, path.slice(0, i), foot);
  const name = shaft ? shaft.mapName : bridge || '楼梯';
  const next = bridge ? (down ? '下桥' : '上桥') : levels[to];
  return { from, to, foot, down, name, next, metres };
}
export class Tactical {
  layer = 0;
  detailed = false;
  browsing = false;
  tasting = false;
  streets = streetPlan();
  upper = [highlights(4.5), highlights(9)];
  nearest?: Game['doors'][number];
  warning = '';
  zoom = mapBounds.size;
  cx = mapBounds.x;
  cz = mapBounds.z;
  get frame() {
    return this.layer === 3 ? basementBounds : mapBounds;
  }
  fit() {
    this.zoom = this.frame.size;
    this.cx = this.frame.x;
    this.cz = this.frame.z;
  }
  centerAt(x: number, z: number, zoom: number) {
    this.zoom = zoom;
    const r = (this.frame.size - zoom) / 2;
    this.cx = clamp(x, this.frame.x - r, this.frame.x + r);
    this.cz = clamp(z, this.frame.z - r, this.frame.z + r);
  }
  get bounds() {
    return [this.cx - this.zoom / 2, this.cz - this.zoom / 2, this.zoom, this.zoom].join(' ');
  }
  distances = new Map<string, number>();
  private distanceOrigin = '';
  private mapPlayer?: Point;
  lastSearch?: Point;
  lastDoors?: Game['doors'];
  exitHint = '';
  findExit() {
    const { player, doors } = this.g;
    this.lastSearch = point(player.x, player.z, player.y);
    this.lastDoors = doors;
    if (!doors.length) {
      this.nearest = undefined;
      this.exitHint = '';
      return;
    }
    const { door, meters } = walkingExit(player, this.g.knownDoors);
    this.nearest = door;
    if (isBasement(player)) {
      const stairs = walkingExit(player, landings);
      this.exitHint = Number.isFinite(stairs.meters)
        ? `最近楼梯\u3000${stairs.door.name}\u3000${Math.round(stairs.meters)} m`
        : '按 M 查看楼梯';
      return;
    }
    this.exitHint = Number.isFinite(meters)
      ? `最近撤离\u3000${door.name}\u3000${Math.round(meters)} m`
      : '按 M 查看出口';
  }
  // The first crossing is learned on foot. Mark the location, not the solution.
  unknown(q:Point) {
    return this.g.unknownCrossing(q);
  }
  meters(q: Point) {
    if (this.unknown(q)) return '待探索';
    const key = locationKey(q);
    const p = this.g.player;
    if (!this.distances.has(key)) this.distances.set(key, walkingDistance(p, route(p, q), q));
    const n = this.distances.get(key)!;
    return Number.isFinite(n) ? `${Math.round(n)} m` : '—';
  }
  reset() {
    this.warning = '';
    this.detailed = false;
    this.browsing = false;
    this.tasting = false;
    this.layer = floorNumber(this.g.player);
    this.fit();
    this.findExit();
  }
  scale(svg: SVGSVGElement, x: number, y: number, dir: number) {
    const m = svg.getScreenCTM();
    if (!m) return;
    const q = new DOMPoint(x, y).matrixTransform(m.inverse());
    const old = this.zoom;
    this.zoom = clamp(old * (dir > 0 ? 1.26 : 0.79365), 68, this.frame.size);
    const r = this.zoom / old;
    const radius = (this.frame.size - this.zoom) / 2;
    this.cx = clamp(q.x - (q.x - this.cx) * r, this.frame.x - radius, this.frame.x + radius);
    this.cz = clamp(q.y - (q.y - this.cz) * r, this.frame.z - radius, this.frame.z + radius);
    this.repaint(svg);
  }
  repaint(svg: SVGSVGElement) {
    svg.setAttribute('viewBox', this.bounds);
    const places = svg.querySelector('.mapPins');
    if (places) places.innerHTML = this.pins();
  }
  staticMap = [footprint(0), footprint(1), footprint(2), footprint(3)];
  miniMap = [footprint(0, true), footprint(1, true), footprint(2, true), footprint(3, true)];
  readonly trail = new TrailPlan();
  route: Point[] = [];
  stepAt = -1;
  last: Point | null = null;
  lastFloor = -1;
  private lastInk = '';
  hint = '';
  constructor(public g: Game) {}
  get destinations() {
    const { g } = this;
    const b = beacon(g);
    const pin = pursuing(g);
    const lower = this.layer === 3;
    const decks = highSites
      .filter((q) => floorNumber(q) === this.layer || (g.focus && range(q, g.focus) < 0.1))
      .map((q) => ({ ...q, type: '高处' }));
    const bites = tastings.map(({ x, y, z, name }, stall) => ({ x, y, z, name, type: '尝鲜', stall }))
      .filter(({ stall }) => this.tasting || g.roaming || !g.tasted.includes(stall));
    const shops = stores.filter((s, i) => this.browsing || !g.visited.includes(i)).map((s) => ({
      ...s, type: '探店', name: s.name + (s.y ? s.y < 0 ? ' · B1' : ' · 2F' : ''),
    }));
    if (g.roaming) return [
        ...sights.map((q, hop) => ({ ...q, type: '地标', hop })),
        ...shops,
        ...decks,
        ...(lower ? landings : entries).map((q) => ({ ...q, type: lower ? '上楼' : '入地' })),
        ...routesFrom(g.player),
        ...bikeStops(g),
        ...g.doors.map((d) => ({ ...d, type: '撤离' })),
        ...bites,
      ];
    const drill = mines.filter((o, i) => !g.dig.used[i]).map((o) => ({ ...o, type: 'B1' }));
    const freight = g.save.deep ? [{ ...lifts[lower ? 0 : 1], type: '货梯' }] : [];
    return [
      ...(pin && g.hunt ? [{ ...pin, name: names[g.hunt.role], type: '追猎' }] : []),
      ...(lower ? [...drill, ...freight, ...landings.map((q) => ({ ...q, type: '上楼' }))] : []),
      ...g.doors.slice(0, 3).map((d) => ({ ...d, type: '撤离' })),
      ...(b ? [{ ...b, name: label(g), type: '夜运', beacon: true }] : []),
      ...(g.objective ? [{ ...g.objective, type: g.powered ? '开柜' : '通电' }] : []),
      ...(g.boat.called
        ? [{ ...ferry, type: '登船' }]
        : [
            ...piers.map((d) => ({ ...d, type: '呼船' })),
            ...(!g.boat.ticket ? slips.map((d) => ({ ...d, type: '领票' })) : []),
          ]),
      ...posts
        .filter((q, i) => installed(g.save, 0) && !g.post.used.includes(i))
        .map((q) => ({ ...q, type: '寄存' })),
      ...g.doors.slice(3).map((d) => ({ ...d, type: '撤离' })),
      ...(lower ? [] : [...freight, ...entries.map((q) => ({ ...q, type: '入地' })), ...drill]),
      ...bikeStops(g),
      ...routesFrom(g.player),
      ...sights.map((q) => ({ ...q, type: '地标' })),
      ...decks,
      ...shops,
      ...bites,
    ];
  }
  // A camera turn between two radar paints must rotate the compass now.
  // Keep the route and its world-space heading on the slower radar clock.
  private bearing = NaN;
  get turn() {
    return Math.round((delta(this.g.yaw, this.bearing) * 180) / Math.PI);
  }
  arrow() {
    const { g } = this;
    return `<g transform="${pos(g.player)} rotate(${
      (g.yaw * 180) / Math.PI
    })"><path d="M 0 -13L7 -7L0 0L-7 -7Z" fill="#8ccaff55"/><circle r="3.4" fill="#1168db" stroke="white" stroke-width=".54"/><path d="M0 -2.7L1.96 1.9L0 1L-1.96 1.9Z" fill="#fff"/></g>`;
  }
  objects(mini = false) {
    const { g } = this;
    const p = g.player;
    const r = mini ? 0.54 : 1;
    // The radar spans 26 m either side. Retain enough overscan even
    // for the largest reticle, and keep full-size map pins unfiltered.
    const outside = (q: Point) => mini && (Math.abs(p.x - q.x) > 34 || Math.abs(p.z - q.z) > 34);
    const layer = mini ? floorNumber(p) : this.layer;
    const lower = layer === 3;
    let s = '';
    for (const [index, o] of g.loot.entries()) {
      if (
        (mini && (Math.abs(o.x - p.x) > 27 || Math.abs(o.z - p.z) > 27)) ||
        o.taken || (o.returned && !o.find) ||
        floorNumber(o) !== layer
      ) continue;
      if (o.kind === 2) {
        // Shape as well as color distinguishes a double effect from ordinary ore.
        const dual = gilded(o.find);
        const size = mini ? 0.93 : Math.max(1.25, this.zoom / 106);
        const tint = dual ? '#ffe26b' : '#83daff';
        s += `<g transform="${pos(o)} scale(${size})" ${mini ? '' : `data-case="${index}" style="cursor:pointer"`}>
          <rect x="-1.15" y="-.91" width="2.3" height="1.82" rx=".28" fill="#082030" stroke="${tint}" stroke-width=".27"/>
          <path d="${dual ? 'M-.38-.55v1.1M.38-.55v1.1' : 'M0-.55v1.1'}" stroke="${tint}" stroke-width=".46"/>
          ${mini ? '' : `<circle r="1.95" fill="transparent"><title>${dual ? '双效' : '单效'}武器箱 · 点击导航</title></circle>`}</g>`;
      } else s += marker(o, ['#ffd28c', '#6bffac', '#79c9ff', '#e49bff'][o.kind], r);
    }
    for (const a of g.actors) {
      if (
        !a.id ||
        a.act === 'out' ||
        outside(a) ||
        isBasement(a) !== lower ||
        (!a.boss && !a.ally && !a.wave && g.scan <= g.time && (range(p, a) > 19 || !visible(p, a)))
      ) continue;
      s += marker(a, a.ally ? '#52ffd5' : a.act === 'down' ? '#fff3b0' : '#ff6058', a.boss ? r * 2.8 : r * 1.4);
    }
    const lift = lifts[lower ? 0 : 1];
    if (g.save.deep && floorNumber(lift) === layer && !outside(lift)) s += marker(lift, '#73ffcf', 2);
    if (mini) stores.forEach((shop, i) => {
      if (outside(shop) || g.visited.includes(i) || floorNumber(shop) !== layer || range(shop, p) > 38) return;
      s += `<g transform="${pos(shop)}"><circle r="1.96" fill="#0c2333" stroke="${shop.color}" stroke-width=".37"/><path d="M-1.18 0H1.18M0 -1.18V1.18" stroke="${shop.color}" stroke-width=".68"/></g>`;
    });
    if (lower) {
      for (const [i, q] of mines.entries()) if (!g.dig.used[i] && !outside(q)) s += marker(q, '#ffbd4d', 2);
      return s;
    }
    for (const d of g.doors) {
      if (outside(d)) continue;
      // The map's positive Z points down. Rotate only the pad, not the arrow.
      const { yaw, scale } = exitPad(d);
      s += `<g transform="${pos(d)}"><ellipse rx="3.6" ry="${3.6 * scale}" transform="rotate(${(-yaw * 180) / Math.PI})" fill="#65ffd431" stroke="#62f5c6" stroke-width=".55"/><path d="M-1.9 0L0 -1.8 1.9 0M0 -1.8V2" fill="none" stroke="#7affd4" stroke-width=".8"/></g>`;
    }
    for (const q of g.boat.called ? [ferry] : g.boat.ticket ? piers : [...piers, ...slips]) {
      if (!outside(q)) s += marker(q, '#7dcaff', mini ? 1.1 : 2.76);
    }
    if (installed(g.save, 0)) posts.forEach((q, i) => {
        if (!g.post.used.includes(i) && !outside(q)) s += `<g transform="${pos(
            q,
          )}"><rect x="-2.1" y="-2.1" width="4.2" height="4.2" fill="#3ddbff"/><path d="M-1 -1L0 1L1 -1" stroke="#213953" stroke-width=".57" fill="none"/></g>`;
      });
    const b = beacon(g);
    if (b && !outside(b)) s += `<g transform="${pos(
        b,
      )}"><circle r="4.1" fill="#ff532933" stroke="#f96348" stroke-width=".75"/><rect x="-1.8" y="-1.8" width="3.6" height="3.6" fill="#ff9066"/></g>`;
    for (const v of g.mob.rides) {
      if (v.id === g.mob.index || v.power <= 0 || outside(v)) continue;
      s += `<path transform="${pos(v)} scale(${
        r
      })" d="M0 -2.7L-2.1 .1H-.22L-.65 2.6 2.1 -.48H.38L.95 -2.7Z" fill="#76efff" stroke="#186078" stroke-width=".47"/>`;
    }
    if ((mini && p.y > 2.8) || (!mini && this.layer > 0)) {
      for (const z of zips) {
        if (!mini && Math.abs(floorHeight(this.layer) - z.y) > 1) continue;
        s += `<path d="M${z.x} ${z.z}L${z.end.x} ${
          z.end.z
        }" stroke="#ffb34a" stroke-width=".47" stroke-dasharray="1.7 .9"/>`;
        s += `<g transform="${pos(z)} rotate(${Math.round(
          (180 * z.heading) / Math.PI,
        )})"><path d="M0 -4L3 3 0 1.6 -3 3Z" fill="#ff962b" stroke="#372413" stroke-width=".22"/></g>`;
      }
    }
    const target = pursuing(g);
    if (target && !outside(target)) s += `<g transform="${pos(
        target,
      )}"><circle r="5.1" fill="#ff326429" stroke="#ff5885" stroke-width=".91"/><path d="M-6 0h4 M2 0h4 M0 -6v4 M0 2v4" stroke="#ffc1d0" stroke-width="1.12"/></g>`;
    const o = g.objective;
    if (o && !outside(o)) s += `<path transform="${pos(
        o,
      )}" d="M0 -3.3L3.3 0L0 3.3L-3.3 0Z" fill="#ffce50" stroke="#41280e" stroke-width=".6"/>`;
    return s;
  }
  plan() {
    const { player, focus } = this.g;
    if (focus && !this.unknown(focus)) this.route = route(player, focus, this.trail);
    else if (this.route.length) this.route = [];
    return this.route;
  }
  path(points = this.plan()) {
    const p = this.g.player;
    const t = this.g.focus;
    if (!t) return '';
    if (!points.length && range(p, t) > 1.6) return `<circle cx="${t.x}" cy="${t.z}" r="3.6" stroke="#ff6969" stroke-width=".86" fill="none"/>`;
    const layer = floorNumber(p);
    // Show just the next stretch. The full line for a distant destination
    // can loop back underneath us through another floor.
    const { line, changes } = heightPath(this.g, points, layer, 38);
    const change = changes[0];
    let arrow = '';
    if (change && range(change.at, p) > 4.2) {
      const down = change.to === 3 || (layer !== 3 && change.to < layer);
      arrow = `<g data-turn="${change.to}" transform="${pos(change.at)}"><circle r="2.48" fill="#102c45" stroke="#abe5ff" stroke-width=".43"/><path d="M0 1.5V-1.35M-1.2-.15L0-1.4 1.2-.15" transform="rotate(${down ? 180 : 0})" stroke="#c1edff" fill="none" stroke-width=".64" stroke-linecap="round"/></g>`;
    }
    const end = floorNumber(t) === layer && range(p, t) < 31
      ? `<circle cx="${t.x}" cy="${t.z}" r="3.6" stroke="#fff" stroke-width=".65" fill="none"/>` : '';
    return line + arrow + end;
  }
  nextStep() {
    const step = nextLevel(this.g.player, this.plan());
    if (!step) return '';
    const distance = step.metres < 1.5 ? '这里' : `${Math.round(step.metres)} m`;
    return `<button data-step="1" title="在地图上查看换层位置"><b>${step.down ? '↓' : '↑'}</b> ${distance} · ${step.name} → ${step.next}</button>`;
  }
  pins() {
    return overview(this.g, this.layer, this.cx, this.cz, this.zoom, this.detailed, this.nearest, this.plan(), this.browsing, this.tasting);
  }
  full() {
    const { g, layer } = this;
    const p = g.player;
    const base =
      this.detailed || layer === 3
        ? this.staticMap[layer]
        : this.streets + (layer === 0 ? '' : this.upper[layer - 1]);
    const detail = this.detailed ? this.objects() : '';
    const h = altitude(p);
    const elevation = Math.abs(h) < 0.05 ? '与五星雕塑等高' : `比五星雕塑${h > 0 ? '高' : '低'} ${Math.abs(h).toFixed(1)} m`;
    // A short landscape screen cuts off the fifth row. Put the current
    // route first without changing any navigation or keyboard identifiers.
    let lead = '';
    let buttons = '';
    if (g.roaming) walks.forEach(({ name, stops }, i) => {
      if ((this.browsing && name !== '探店') || (this.tasting && !['老街', '赶早'].includes(name))) return;
      const step = g.stroll?.line === i ? g.stroll.step : null;
      const title = stops.map((s) => s.at.name).join(' → ');
      const walkLabel = step !== null ? `继续${name} ${step + 1}/${stops.length}` : `跟走${name}`;
      const info = step !== null ? stops[step].at.name : name === '迎船' && !g.stroll ? '酒店 · 东门 · 夜游船' : '';
      const attr = `data-stroll="${i}" title="${title}"`;
      if (info) {
        const state = step === null ? '' : ' selected';
        lead = `<button ${attr} class="walkLead${state}">${walkLabel}<span>${info}</span></button>`;
      } else buttons += `<button ${attr}>${walkLabel}</button>`;
    });
    const map = `<svg id="atlas" viewBox="${this.bounds}" xmlns="http://www.w3.org/2000/svg"><g>${base}${detail}</g><g class="mapPins">${this.pins()}</g></svg>`;
    const goal = g.focus;
    const length = goal ? walkingDistance(p, this.plan(), goal) : 0;
    const current = goal ? ('name' in goal ? String(goal.name) : '自定标记') : '';
    // Each distance depends on the exact start, destination and static
    // graph. Reopening M without moving needn't search the entire city.
    const origin = locationKey(p);
    if (p !== this.mapPlayer || origin !== this.distanceOrigin || this.distances.size > 512) {
      this.distances.clear();
      this.mapPlayer = p;
      this.distanceOrigin = origin;
    }
    const list = this.destinations.map((d, i) => ({ d, i, selected: !!goal && range(goal, d) < 0.1 }));
    const missing = list.filter(({ d }) => !this.distances.has(locationKey(d)) && !this.unknown(d));
    if (missing.length > 4) {
      const values = streetDistances(p, missing.map(row => row.d));
      missing.forEach(({ d }, i) => this.distances.set(locationKey(d), values[i]));
    } else for (const { d } of missing) this.meters(d);
    const stop = resumeStop(g);
    const offer = g.carryingCore;
    const delivery = offer && g.extractAt < 0 && !g.boat.boarding
      ? `<button data-delivery="1" class="shopRow${offer.accepted ? ' selected' : ''}" style="--shop:#ffd26b;width:96%;text-align:left"><span>${this.meters(offer.door)}</span><small>加急交货</small>${offer.door.name}<em>带足 45 矿 · 引来追兵 · 多守 3 秒</em><em>成功 +25 矿、1 合金 · ↗ 导航</em></button>`
      : '';
    const continuation = stop
      ? `<button data-continue-tour="1" style="width:96%;text-align:left;color:#ffdb8c;border-color:#ba914c">继续路线 · ${stop.name} <span>${this.meters(stop.target)}</span></button>`
      : '';
    const distance = (d:Point) => this.distances.get(locationKey(d)) ?? Infinity;
    const stairs = layer === 3 ? list.filter(({ d }) => d.type === '上楼').sort((a, b) => distance(a.d) - distance(b.d)) : [];
    const first = stairs[0]?.d;
    const order = ['追猎', '撤离', '探店', '地标', '尝鲜', '入地', '上楼'];
    const top = list.filter(
      ({ d, selected }) => selected || d === first ||
        d.type === '追猎' ||
        (d.type === '撤离' && this.nearest && range(d, this.nearest) < 0.5) ||
        d.type === '开柜' ||
        d.type === '通电',
    );
    const rest = list.filter((row) => !top.includes(row));
    if (!layer) rest.sort((a, b) => (order.indexOf(a.d.type) + 1 || 9) - (order.indexOf(b.d.type) + 1 || 9) ||
      (a.d.type === '撤离' || a.d.type === '尝鲜' || a.d.type === '入地' ? distance(a.d) - distance(b.d) : 0));
    if (layer === 3) {
      const rank = (d:typeof first) => (d?.type === '探店' && floorNumber(d) === 3 ? -1 : d?.type === '上楼' ? 0 : d && floorNumber(d) === 3 ? 1 : 2);
      rest.sort((a, b) => rank(a.d) - rank(b.d) || distance(a.d) - distance(b.d));
      top.sort((a, b) => Number(b.d === first) - Number(a.d === first));
    }
    if (layer === 1 || layer === 2) rest.sort((a, b) => Number(floorNumber(b.d) === layer) - Number(floorNumber(a.d) === layer));
    const filter = this.browsing ? '探店' : this.tasting ? '尝鲜' : '';
    const rows = filter
      ? list.filter(({ d }) => d.type === filter).sort((a, b) => Number(floorNumber(b.d) === layer) - Number(floorNumber(a.d) === layer) ||
          distance(a.d) - distance(b.d))
      : [...top, ...rest];
    const dest = rows
      .filter(({ d }) => !offer || d.type !== '撤离' || range(d, offer.door) > 0.1 || !delivery || d === this.nearest)
      .map(({ d, i, selected }) => {
        const near = d === first || (d.type === '撤离' && this.nearest && range(this.nearest, d) < 0.5);
        const store = d.type === '探店' ? stores.find((s) => range(d, s) < 0.05) : undefined;
        const extra = store ? ` title="${store.hint} · ${store.bonus}" style="--shop:${store.color}"` : '';
        if (this.tasting) {
          const n = tastings.findIndex(s => range(s, d) < 0.05);
          const snack = tastings[n];
          const done = !g.roaming && g.tasted.includes(n);
          const tag = done ? '✓ 已尝' : snack.y ? '2F' : '街面';
          const effect = g.roaming ? snack.note : `生命 +${snack.hp}${snack.stamina ? ` · 体力 +${snack.stamina}` : ''}`;
          return `<button data-pin="${i}" data-taste="${n}" title="${snack.note}" style="--shop:#ffbe8a" class="shopRow${selected ? ' selected' : ''}${done ? ' visited' : ''}"><span>${this.meters(d)}</span><small>${tag}</small>${snack.name}<em>${snack.dish} · ${effect}</em></button>`;
        }
        if (store && this.browsing) {
          const seen = g.visited.includes(stores.indexOf(store));
          const floor = floorNumber(store);
          const tag = seen ? '✓ 已领' : ['街面', '2F', '', 'B1'][floor];
          return `<button data-pin="${i}"${extra} class="shopRow${selected ? ' selected' : ''}${seen ? ' visited' : ''}"><span>${this.meters(d)}</span><small>${tag}</small>${store.name}<em>${store.hint}</em><em>${store.bonus.split(' · ').pop()}</em></button>`;
        }
        const pin = `<button${extra} data-pin="${i}" class="${selected ? 'selected' : ''}${near ? ' near' : ''}"><span>${this.meters(d)}</span><small>${d === first ? '最近楼梯' : near ? '最近出口' : d.type}</small> ${d.name}</button>`;
        return g.roaming && d.type === '地标' && 'hop' in d
          ? `<div class="waypoint">${pin}<button data-hop="${d.hop}" title="从${d.name}附近重新出发">直达</button></div>`
          : pin;
      })
      .join('');
    return `<div class="tactical"><div class="paper">
      <div class="mapTools"><button data-locate="1">◎ 定位自己</button><button data-reset="1">全图</button><button data-detail="1" class="${this.detailed ? 'selected' : ''}">${this.detailed ? '简图' : g.roaming ? '详图' : '物资详图'}</button><button data-explore="1" class="${this.browsing ? 'selected' : ''}" aria-pressed="${this.browsing}">探店${g.roaming ? '' : ` ${g.visited.length}/${stores.length}`}</button><button data-bites="1" class="${this.tasting ? 'selected' : ''}" aria-pressed="${this.tasting}">尝鲜${g.roaming ? '' : ` ${g.tasted.length}/${tastings.length}`}</button></div>
      <div class="rose">▲ 北</div>${map}
      <div class="mapKey"><b>● 自己</b>${this.tasting ? `<b style="color:#ffbe8a">食 小吃</b>${g.roaming ? '' : '<b>✓ 已尝</b>'}` : this.browsing ? `<b>↑↓ 楼梯</b>${g.roaming ? '' : '<b>✓ 已领</b>'}` : layer === 3 ? '<b>↑ 上楼</b><b style="color:#ffce70">南区</b><b style="color:#89bdff">西区</b><b style="color:#71dfcf">东区</b><b>矿 矿点</b>' : layer && !this.detailed ? '<b>↗ 楼梯</b><b>■ 可行走</b>' : g.roaming ? '<b>◎ 地标</b><b>↓ 地下街</b>' : '<b>↑ 撤离</b><b>↓ 地下街</b>'}<b>◆ 目标</b>${goal && this.plan().some((q) => floorNumber(q) !== layer) ? '<b style="color:#a8c9f2">┄ 其他层</b>' : ''}</div>
     </div><aside><div class="mapHeight"><small>柳州\u3000/\u3000五星街</small><span>${elevation}</span></div><h3>${zone(p)} <small>· ${layerName(p)}</small></h3>
      <nav>${levels.map((t, i) => `<button data-layer="${i}" class="${i === layer ? 'selected' : ''}">${t}</button>`).join('')}</nav>
      <div class="mapGoal">${this.warning || (goal ? `<strong>◆ ${current}</strong>\u3000${Number.isFinite(length) ? `沿路 ${Math.round(length)} m` : this.unknown(goal) ? '未探明过街路线' : '步行不可达'}` : this.tasting ? (layer > 1 ? '点店名查看街面或二楼的小吃' : '选一家尝鲜 · 同层按距离排序') : this.browsing ? (layer === 2 ? '天台没有商店，点店名切换楼层' : '点店名导航 · 本层优先') : '点选导航 · 下方为步行距离')}${goal && !this.warning && Number.isFinite(length) ? this.nextStep() : ''}</div>
      <div class="pins">${delivery}${continuation}${g.roaming ? `<div class="strolls">${lead}${buttons}</div>` : ''}${dest}</div>
      ${this.detailed && !g.roaming ? '<p class="caseLegend"><b style="color:#83daff">Ⅰ 单效</b>　<b style="color:#ffe26b">Ⅱ 双效</b>　点武器箱导航</p>' : ''}
      <p>${this.tasting ? (g.roaming ? '靠近柜台按 E，逛街可再尝' : '每局各尝一次 · 不消耗随身补给') : this.browsing ? (g.roaming ? '逛街可看店景，出击时可领加成' : '每局每店限一次，效果可叠加') : g.roaming ? '点地标导航，点直达换起点' : touch ? '点选路线，拖动平移' : '滚轮缩放，拖动平移　·　N 找出口'}</p>
      <button id="resume" class="primary">${touch ? '' : 'M\u3000'}返回街区</button><button data-pin="-1">清除</button></aside></div>`;
  }
  pan(svg: SVGSVGElement, e: PointerEvent) {
    if (e.button !== 0 || this.zoom >= this.frame.size || !e.isPrimary) return;
    const { clientX, clientY } = e;
    const screen = this.zoom / svg.getBoundingClientRect().width;
    const { cx, cz } = this;
    let active = false;
    const move = (a: PointerEvent) => {
      if (a.pointerId !== e.pointerId) return;
      const dx = clientX - a.clientX;
      const dz = clientY - a.clientY;
      if (!active && Math.hypot(dx, dz) < 5) return;
      if (!active) svg.setPointerCapture(e.pointerId);
      active = true;
      svg.style.cursor = 'grabbing';
      const r = (this.frame.size - this.zoom) * 0.5;
      this.cx = clamp(cx + screen * dx, this.frame.x - r, this.frame.x + r);
      this.cz = clamp(cz + screen * dz, this.frame.z - r, this.frame.z + r);
      this.repaint(svg);
    };
    const stop = (a: PointerEvent) => {
      if (a.pointerId !== e.pointerId) return;
      svg.style.cursor = '';
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
      if (active && a.type === 'pointerup') {
        const swallow = (ev: MouseEvent) => ev.stopPropagation();
        svg.addEventListener('click', swallow, { capture: true, once: true });
        setTimeout(() => svg.removeEventListener('click', swallow, true), 0);
      }
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
  }
  handle(e: MouseEvent) {
    const node = e.target as HTMLElement;
    this.warning = '';
    const data = node.closest<HTMLElement>('button,[data-layer],[data-locate],[data-where],[data-sight],[data-case],[data-cluster]')?.dataset;
    if (data?.delivery) return this.g.selectDelivery();
    if (data?.continueTour) {
      const stop = resumeStop(this.g);
      if (!stop) return false;
      this.g.focus = stop.target;
      this.reset();
      return true;
    }
    if (this.detailed && data?.case !== undefined) {
      const index = Number(data.case);
      const item = this.g.loot[index];
      if (!item?.find || item.taken) return false;
      const name = gilded(item.find) ? '双效武器箱' : '单效武器箱';
      this.g.focus = Object.assign(point(item.x, item.z, item.y), { name, caseIndex: index });
      return true;
    }
    if (data?.bites) {
      this.tasting = !this.tasting;
      this.browsing = false;
      this.detailed = false;
      if (this.tasting && this.layer > 1) this.layer = 0;
      this.fit();
      return true;
    }
    if (data?.cluster) {
      this.centerAt(-113, 21.5, 84);
      return true;
    }
    if (data?.explore) {
      this.browsing = !this.browsing;
      this.detailed = false;
      this.tasting = false;
      if (this.browsing && this.layer === 2) this.layer = 0;
      this.fit();
      return true;
    }
    if (data?.detail) {
      this.browsing = false;
      this.tasting = false;
      this.detailed = !this.detailed;
      return true;
    }
    if (data?.step) {
      const step = nextLevel(this.g.player, this.plan());
      if (step) {
        this.layer = step.from;
        this.centerAt(step.foot.x, step.foot.z, 86);
      }
      return true;
    }
    if (data?.locate) {
      this.layer = floorNumber(this.g.player);
      this.centerAt(this.g.player.x, this.g.player.z, 123);
      return true;
    }
    if (data?.sight !== undefined) {
      this.g.focus = sights[Number(data.sight)];
      return true;
    }
    if (data?.where) {
      const [x, z, y] = data.where.split(',').map(Number);
      const q = point(x, z, y);
      this.g.focus =
        this.destinations.find((d) => range(q, d) < 0.2 && d.type === '高处') ||
        this.destinations.find((d) => range(q, d) < 0.2) ||
        q;
      return true;
    }
    if (data?.reset) {
      this.browsing = false;
      this.tasting = false;
      this.detailed = false;
      this.fit();
      return true;
    }
    if (data?.layer !== undefined) {
      const previous = this.frame;
      this.layer = Number(data.layer);
      if (previous !== this.frame) this.fit();
      return true;
    }
    if (data?.pin !== undefined) {
      this.g.focus = this.destinations[Number(data.pin)] || null;
      const target = this.g.focus;
      if ((this.browsing || this.tasting) && target) this.layer = floorNumber(target);
      if (this.tasting && target) this.centerAt(target.x, target.z, target.x < 0 ? 84 : 123);
      else this.fit();
      return true;
    }
    const svg = node.closest('svg');
    if (!svg) return false;
    const m = svg.getScreenCTM();
    if (!m) return false;
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const p = point(
      Math.round(q.x),
      Math.round(q.y),
      this.layer === 0 ? shore(Math.round(q.y), Math.round(q.x)) : floorHeight(this.layer),
    );
    const dest = this.destinations.find((d) => range(d, p) < 3.2) || streetPin(this.g.player, p, this.layer);
    if (!dest) this.warning = '这层附近没有通路，请换个位置';
    else this.g.focus = dest;
    return true;
  }
  refresh() {
    const { g } = this;
    const p = g.player;
    const el = document.getElementById('radar')!;
    const tier = floorNumber(p);
    const now = g.time;
    if (
      now >= this.stepAt &&
      now < this.stepAt + 0.096 &&
      this.last === g.focus &&
      document.getElementById('dynamic')
    ) return;
    this.stepAt = now;
    const changedFloor = tier !== this.lastFloor;
    if (changedFloor || !document.getElementById('dynamic')) {
      el.innerHTML = `<svg><g>${this.miniMap[tier]}</g><g id="dynamic"></g></svg><b>北</b>`;
      this.lastFloor = tier;
      this.lastInk = '';
    }
    if (g.focus && 'caseIndex' in g.focus) {
      const item = g.loot[Number(g.focus.caseIndex)];
      if (!item?.find || item.taken) g.focus = null;
    }
    if (g.focus && 'beacon' in g.focus) {
      const b = beacon(g);
      if (b) Object.assign(g.focus, b);
      else g.focus = null;
    }
    if (g.focus && 'pursuit' in g.focus) {
      const mark = pursuing(g);
      if (mark) Object.assign(g.focus, mark);
      else g.focus = null;
    }
    const target = g.focus;
    let terminalName = '';
    if (target && 'stall' in target) {
      // Clearing a circular pin two metres out leaves the player short of
      // the serving area on a head-on approach, or past it from the side.
      const id = Number(target.stall);
      if (counterAt(g) === id || p.tasting === id || (g.tasted.includes(id) && range(p, target) < 2)) {
        g.focus = null;
      }
    } else if (target) {
      const door = g.markedDoor;
      if (door) {
        if (g.doorHere === door) g.focus = null;
      } else if (range(p, target) < 2) {
        // Passing the edge of an offset console can show the E prompt
        // for one frame. Keep the pin until used so it directs us back
        // if we run through or get knocked out of the interaction area.
        // A guided walk advances only when the offset terminal is actually
        // in reach. A plain sightseeing pin still clears as we pass it.
        const terminal = (!g.roaming || g.stroll) && passage.find((q) => q.x === target.x && q.z === target.z && q.y === target.y);
        if (!terminal) g.focus = null;
        else if (atBoat(g) === terminal) terminalName = terminal.name;
      }
    }
    // Update after clearing a pin, before the first frame showing the exit.
    if (!g.focus && !g.roaming &&
      (this.last || !this.lastSearch || this.lastDoors !== g.doors || range(this.lastSearch, p) > 2.5 || changedFloor)
    ) this.findExit();
    const svg = el.firstElementChild!;
    const frame = [p.x - 26, p.z - 26, 52, 52].join(' ');
    if (svg.getAttribute('viewBox') !== frame) svg.setAttribute('viewBox', frame);
    const path = this.plan();
    const ink = this.path(path) + this.objects(true) + this.arrow();
    if (this.lastInk !== ink) {
      document.getElementById('dynamic')!.innerHTML = ink;
      this.lastInk = ink;
    }
    this.last = g.focus;
    this.bearing = NaN;
    if (terminalName) {
      this.hint = `<em>${terminalName} · 已到达</em>`;
    } else if (g.focus) {
      const t = g.focus;
      const n = walkingDistance(p, path, t);
      const next = steer(p, t, path.slice(0, 4));
      if (Number.isFinite(n)) this.bearing = angle(p, next);
      const level = path[Math.min(7, path.length - 1)] || t;
      const dy = level.y - p.y;
      const dh = altitude(level) - altitude(p);
      // A quay follows the outside ground even below -6 m. Conversely
      // an underpass transition must always read as a change of floor.
      const ground = (q: Point) => !isBasement(q) && Math.abs(q.y - shore(q.z, q.x)) < 0.31;
      const slope = (ground(p) && ground(level)) || Math.abs(dy) < 0.31;
      const bridge = !slope && (bridgeName(p) || bridgeName(level));
      // On the short approach to a staircase the terrain can slope in the
      // opposite direction (e.g. south to the tea room). Name the turn
      // ahead rather than sending a player looking for a basement.
      let direction = slope
        ? dh > 0.49 ? '上坡 · ' : dh < -0.49 ? '下坡 · ' : ''
        : dy > 0.79 ? (bridge ? '上桥 · ' : '上楼 · ') : dy < -0.79 ? (bridge ? '下桥 · ' : '下楼 · ') : '';
      if (slope && direction && floorNumber(t) !== tier) {
        const step = nextLevel(p, path);
        if (step && step.metres <= 15 && step.down !== (dh < 0)) {
          const action = step.next.endsWith('桥') ? step.next : step.down ? '下楼' : '上楼';
          direction = `${step.metres < 1.5 ? '' : `${Math.round(step.metres)} m 后`}${action} · `;
        }
      }
      const desc = 'pursuit' in t && g.hunt ? names[g.hunt.role] : 'name' in t ? String(t.name) : '标记';
      const exit = g.markedDoor;
      this.hint = Number.isFinite(n)
        ? `<em${exit ? ' style="color:#7cf4d9"' : ''}><b style="display:inline-block">↑</b>\u3000${direction}${desc} ${Math.round(n)} m</em>`
        : this.unknown(t) ? '北面车流湍急 · 留意街边指示牌' : '标记处无法步行到达 · M 重新选点';
    } else this.hint = '';
  }
}
