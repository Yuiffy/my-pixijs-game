import { lifts } from './excavation';
import { underground, halls, shafts, entries, landings, mines } from './tunnel';
import { Game } from './game';
import { piers, slips, ferry } from './voyage';
import { links } from './elevated';
import { angle, delta, point, range, Point, solids, stores, visible, zone, zones, clamp } from './world';
import { route, walkingDistance } from './nav';
import { posts, installed } from './network';
import { routesFrom, zips } from './zip';
import { stops } from './mobility';
import { pursuing } from './hunt';
import { names } from './entity';
import { beacon, label } from './courier';

const marker = (o: Point, color: string, r: number) => `<circle cx="${o.x}" cy="${o.z}" r="${r}" fill="${color}"/>`;
const pos = (o: Pick<Point, 'x' | 'z'>) => `translate(${o.x} ${o.z})`;
const floorNumber = (q: Point) => (q.y < -0.42 ? 3 : Math.round(q.y / 4.5));
const floorHeight = (i: number) => (i === 3 ? -6 : i * 4.5);
function mouths() {
  return shafts
    .map(
      (s) => `<g transform="${pos(s)} rotate(${
          (Math.atan2(s.dz, s.dx) * 180) / Math.PI
        })"><rect y="-2" width="16" height="4" fill="#1c3441" stroke="${
          s.color
        }" stroke-width=".42"/><path d="M2 0H14M11 -1.3L14 0L11 1.3" stroke="${
          s.color
        }" stroke-width=".68" fill="none"/></g>`,
    )
    .join('');
}
function underMap() {
  let html = halls
    .map(([x, z, u, v]) => `<rect x="${x}" y="${z}" width="${u - x}" height="${v - z}" fill="#304b63"/>`)
    .join('');
  for (const o of underground) html += `<rect x="${o.x - o.w / 2}" y="${o.z - o.d / 2}" width="${o.w}" height="${o.d}" fill="${
      o.type === 'wall' ? '#9abcd7' : '#142632'
    }"/>`;
  return html + mouths();
}
const footprint = (layer: number, mini = false) => {
  if (layer === 3) return underMap();
  const y = layer * 4.5;
  let html =
    '<path fill="#123753" d="M-155,153H-20V165H-24V176H24V165H20V153H155V185H-155Z M-12,153H12V165H-12Z"/><rect x="-12" y="153" width="24" height="12" fill="#123753"/>';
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
export class Tactical {
  layer = 0;
  zoom = 310;
  cx = 0;
  cz = 30;
  get bounds() {
    return [this.cx - this.zoom / 2, this.cz - this.zoom / 2, this.zoom, this.zoom].join(' ');
  }
  reset() {
    this.zoom = 310;
    this.cx = 0;
    this.cz = 30;
    this.layer = floorNumber(this.g.player);
  }
  scale(svg: SVGSVGElement, x: number, y: number, dir: number) {
    const m = svg.getScreenCTM();
    if (!m) return;
    const q = new DOMPoint(x, y).matrixTransform(m.inverse());
    const old = this.zoom;
    this.zoom = clamp(old * (dir > 0 ? 1.26 : 0.79365), 68, 310);
    const r = this.zoom / old;
    this.cx = clamp(q.x - (q.x - this.cx) * r, -155 + this.zoom / 2, 155 - this.zoom / 2);
    this.cz = clamp(q.y - (q.y - this.cz) * r, -125 + this.zoom / 2, 185 - this.zoom / 2);
    svg.setAttribute('viewBox', this.bounds);
  }
  staticMap = [footprint(0), footprint(1), footprint(2), footprint(3)];
  miniMap = [footprint(0, true), footprint(1, true), footprint(2, true), footprint(3, true)];
  route: Point[] = [];
  stepAt = -1;
  last: Point | null = null;
  lastFloor = -1;
  hint = '';
  constructor(public g: Game) {}
  get destinations() {
    const { g } = this;
    const b = beacon(g);
    const pin = pursuing(g);
    const lower = this.layer === 3;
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
      ...stops(g),
      ...routesFrom(g.player),
      ...stores.filter((s, i) => !g.visited.includes(i)).map((s) => ({ ...s, type: '补给' })),
    ];
  }
  heading(p: Point) {
    const a = delta(this.g.yaw, angle(this.g.player, p));
    return Math.round((a * 180) / Math.PI);
  }
  arrow() {
    const { g } = this;
    return `<g transform="${pos(g.player)} rotate(${
      (g.yaw * 180) / Math.PI
    })"><path d="M 0 -13L7 -7L0 0L-7 -7Z" fill="#e1fcff30"/><path d="M0 -3.6L2.25 2L0 1.15L-2.25 2Z" fill="#fff" stroke="#00141a" stroke-width=".4"/></g>`;
  }
  objects(mini = false) {
    const { g } = this;
    const p = g.player;
    const r = mini ? 0.54 : 1;
    const lower = (mini ? floorNumber(p) : this.layer) === 3;
    let s = '';
    for (const o of g.loot) {
      if (o.taken || lower !== o.y < -0.4 || (!mini && Math.abs(floorHeight(this.layer) - o.y) > 2.4)) continue;
      s += marker(o, ['#ffd28c', '#6bffac', '#79c9ff', '#e49bff'][o.kind], r);
    }
    for (const a of g.actors) {
      if (
        !a.id ||
        a.act === 'out' ||
        a.y < -0.4 !== lower ||
        (!a.boss && g.scan <= g.time && (range(p, a) > 19 || !visible(p, a)))
      ) continue;
      s += marker(a, a.act === 'down' ? '#fff3b0' : '#ff6058', a.boss ? r * 2.8 : r * 1.4);
    }
    if (g.save.deep) s += marker(lifts[lower ? 0 : 1], '#73ffcf', 2);
    if (lower) {
      for (const q of mines) s += marker(q, '#ffbd4d', 2);
      if (!mini) {
        for (const q of [...landings, ...mines]) s += `<text x="${q.x}" y="${q.z - 3.2}" fill="#fff0cc" font-size="4.2" text-anchor="middle">${
            q.name
          }</text>`;
      }
      return s;
    }
    for (const d of g.doors) s += `<g transform="${pos(
        d,
      )}"><circle r="3.65" fill="#65ffd431" stroke="#62f5c6" stroke-width=".55"/><path d="M-1.9 0L0 -1.8 1.9 0M0 -1.8V2" fill="none" stroke="#7affd4" stroke-width=".8"/></g>`;
    for (const q of g.boat.called ? [ferry] : g.boat.ticket ? piers : [...piers, ...slips]) {
      s += marker(q, '#7dcaff', mini ? 1.1 : 2.76);
    }
    if (installed(g.save, 0)) posts.forEach((q, i) => {
        if (!g.post.used.includes(i)) s += `<g transform="${pos(
            q,
          )}"><rect x="-2.1" y="-2.1" width="4.2" height="4.2" fill="#3ddbff"/><path d="M-1 -1L0 1L1 -1" stroke="#213953" stroke-width=".57" fill="none"/></g>`;
      });
    const b = beacon(g);
    if (b) s += `<g transform="${pos(
        b,
      )}"><circle r="4.1" fill="#ff532933" stroke="#f96348" stroke-width=".75"/><rect x="-1.8" y="-1.8" width="3.6" height="3.6" fill="#ff9066"/></g>`;
    for (const v of g.mob.rides) {
      if (v.id === g.mob.index || v.power <= 0) continue;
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
    if (target) s += `<g transform="${pos(
        target,
      )}"><circle r="5.1" fill="#ff326429" stroke="#ff5885" stroke-width=".91"/><path d="M-6 0h4 M2 0h4 M0 -6v4 M0 2v4" stroke="#ffc1d0" stroke-width="1.12"/></g>`;
    const o = g.objective;
    if (o) s += `<path transform="${pos(
        o,
      )}" d="M0 -3.3L3.3 0L0 3.3L-3.3 0Z" fill="#ffce50" stroke="#41280e" stroke-width=".6"/>`;
    stores.forEach((shop, i) => {
      if (g.visited.includes(i)) return;
      s += `<path transform="${pos(shop)}" d="M-1.6 0H1.6M0 -1.6V1.6" stroke="${shop.color}" stroke-width="1"/>`;
      if (!mini) s += `<text x="${shop.x - 2 * shop.face}" y="${shop.z + 1}" text-anchor="${
          shop.face > 0 ? 'end' : 'start'
        }" fill="${shop.color}" font-size="4.2" style="paint-order:stroke;stroke:#13232f;stroke-width:.87">${
          shop.name
        }</text>`;
    });
    return s;
  }
  cacheKey = '';
  plan() {
    const p = this.g.player;
    const t = this.g.focus;
    const k = t ? [p.x, p.y, p.z, t.x, t.y, t.z].map((n) => Math.round(1.5 * n)).join('/') : '';
    if (k !== this.cacheKey) {
      this.cacheKey = k;
      this.route = t ? route(p, t) : [];
    }
    return this.route;
  }
  path() {
    const p = this.g.player;
    const t = this.g.focus;
    if (!t) return '';
    const points = this.plan();
    if (!points.length && range(p, t) > 1.6) return `<circle cx="${t.x}" cy="${t.z}" r="3.6" stroke="#ff6969" stroke-width=".86" fill="none"/>`;
    return `<polyline points="${[p, ...points, t]
      .map((q) => `${q.x},${q.z}`)
      .join(' ')}" fill="none" stroke="#fff1ac" stroke-width="1" stroke-dasharray="2 1"/><circle cx="${t.x}" cy="${
      t.z
    }" r="3.6" stroke="#fff" stroke-width=".65" fill="none"/>`;
  }
  full() {
    const { g } = this;
    const p = g.player;
    const labels =
      this.layer === 3
        ? ''
        : zones
            .filter((a) => this.layer === 0 || a[0] === '五星百货')
            .map(
              ([n, x, z]) => `<text x="${x}" y="${
                  z - 3.2
                }" fill="#c6dce4" font-size="4.6" style="paint-order:stroke;stroke:#13232f;stroke-width:.94" text-anchor="middle">${
                  n
                }</text>`,
            )
            .join('');
    const map = `<svg id="atlas" viewBox="${this.bounds}"  xmlns="http://www.w3.org/2000/svg"><g>${
      this.staticMap[this.layer]
    }${labels}${this.path()}${this.objects()}${this.arrow()}</g></svg>`;
    const dest = this.destinations
      .map(
        (d, i) => `<button data-pin="${i}" class="${
            g.focus && range(g.focus, d) < 0.1 ? 'selected' : ''
          }"><span>${Math.round(range(p, d))} m</span><small>${d.type}</small> ${d.name}</button>`,
      )
      .join('');
    return `<div class="tactical"><div>${map}</div><aside><small>柳州\u3000/\u3000街区导航</small><h3>${zone(
      p,
    )}</h3><nav>${['街面', '二楼', '天台', 'B1']
      .map((t, i) => `<button data-layer="${i}" class="${i === this.layer ? 'selected' : ''}">${t}</button>`)
      .join('')}</nav><p>滚轮缩放 · 点击标记 · M 收起</p><div class="pins">${
      dest
    }</div><p>N 导航到最近的步行出口。<br>红点为威胁，黄菱形为金库任务。</p><button id="resume">M\u3000收起</button><button data-reset="1">全图</button><button data-pin="-1">清除</button></aside></div>`;
  }
  handle(e: MouseEvent) {
    const node = e.target as HTMLElement;
    const data = node.closest('button')?.dataset;
    if (data?.reset) {
      this.reset();
      return true;
    }
    if (data?.layer !== undefined) {
      this.layer = Number(data.layer);
      return true;
    }
    if (data?.pin !== undefined) {
      this.g.focus = this.destinations[Number(data.pin)] || null;
      this.zoom = 310;
      this.cx = 0;
      this.cz = 30;
      return true;
    }
    const svg = node.closest('svg');
    if (!svg) return false;
    const m = svg.getScreenCTM();
    if (!m) return false;
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const p = point(Math.round(q.x), Math.round(q.y), floorHeight(this.layer));
    this.g.focus = this.destinations.find((d) => Math.hypot(d.x - p.x, d.z - p.z) < 4) || p;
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
    if (tier !== this.lastFloor || !document.getElementById('dynamic')) {
      el.innerHTML = `<svg><g>${this.miniMap[tier]}</g><g id="dynamic"></g></svg><b>北</b>`;
      this.lastFloor = tier;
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
    if (g.focus && range(p, g.focus) < 2) g.focus = null;
    const svg = el.firstElementChild!;
    svg.setAttribute('viewBox', [p.x - 26, p.z - 26, 52, 52].join(' '));
    if (!g.focus) this.plan();
    const line = g.focus ? this.path() : '';
    document.getElementById('dynamic')!.innerHTML = line + this.objects(true) + this.arrow();
    this.last = g.focus;
    if (g.focus) {
      const path = this.plan();
      const t = g.focus;
      const n = walkingDistance(p, path, t);
      const next = path[3] || t;
      const dir = this.heading(next);
      const level = path[Math.min(7, path.length - 1)] || t;
      const direction = level.y > p.y + 0.79 ? '上楼 · ' : level.y < p.y - 0.79 ? '下楼 · ' : '';
      const desc = 'pursuit' in t && g.hunt ? names[g.hunt.role] : 'name' in t ? String(t.name) : '标记';
      const exit = g.doors.some((d) => range(d, t) < 0.1);
      this.hint = Number.isFinite(n)
        ? `<em${exit ? ' style="color:#7cf4d9"' : ''}><b style="display:inline-block;transform:rotate(${
            dir
          }deg)">↑</b>\u3000${direction}${desc} ${Math.round(n)} m</em>`
        : '标记处无法步行到达 · M 重新选点';
    } else this.hint = '';
  }
}
