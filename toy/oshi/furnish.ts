import { palette, moods, skies } from './home-atmosphere';
import { bikeLimit, bikePrice, vanPrice } from './dispatch';
import * as T from 'three';
import { classic } from './home-classics';
import { applyTrim } from './home-trim';
import { basic, blob, box } from './materials';
import type { Game, Save } from './game';
import { point, Point } from './world';
import { buildInterest, animateFurniture } from './home-furniture';
import type { Use } from './home-hobbies';
import { extraSeats, floorY, loftClear, amenities, type Spot } from './loft';
import { decor, decorLimit, details, artId, swatches, type Furniture } from './home-catalogue';

const pi = Math.PI;
export { decor, type Furniture } from './home-catalogue';
export const themes = ['暖黄', '海盐蓝', '落日橘', '紫藤'];
export function catalogue(s: Save, arranged = false) {
  const cost = bikePrice(s);
  const full = s.mopeds >= bikeLimit;
  const counts = decor.map((_, i) => s.layout.filter((o) => o.kind === i).length);
  const pic = (id: number) => `<img alt="" data-item-art="${id}">`;
  const list = arranged
    ? s.layout
        .map((f, i) => {
          const room = f.x > 17 ? '二楼' : f.x < -5.5 ? '工坊' : f.x > 5.5 ? '客厅' : '单间';
          return `<button data-shift="${i}">${pic(artId(f.kind, f.tint))}<span>挪动</span><b>${decor[f.kind].name}</b><p>${f.tint ? `${swatches[f.tint][0]} · ` : ""}${room} · ${f.x.toFixed(1)} / ${f.z.toFixed(1)}</p></button>`;
        })
        .join('') || '<p>还没有自行摆放的家具。</p>'
    : `${decor
        .map(
          (
            o,
            i,
          ) => `<button data-decor="${i}" ${s.bank < o.cost || s.layout.length >= decorLimit ? 'disabled' : ''}>${pic(i)}
     <span>${o.cost} 矿</span><b>${o.name}</b><p>${details[i]} · ${o.w} × ${o.d} m${counts[i] ? ` · ×${counts[i]}` : ''}</p></button>`,
        )
        .join('')
      }<button data-park="bike" ${!s.room || full || s.bank < cost ? 'disabled' : ''}>${pic(-1)}<span>${full ? '已满' : `${cost} 矿`}</span><b>电摩</b><p>${s.room ? `车库试坐 · 已停放 ${s.mopeds} 辆` : '需扩租工坊'}</p></button>
   <button data-park="van" ${!s.room || s.van || s.bank < vanPrice ? 'disabled' : ''}>${pic(-2)}<span>${s.van ? '已停放' : `${vanPrice} 矿`}</span><b>面包车</b><p>${s.room ? '工坊尽头 · 固定车位' : '需扩租工坊'}</p></button>`;
  return `<div class="designBar"><button id="renovate" class="openDesign">${palette[s.homeFinish]
    .slice(1, 5)
    .map((c) => `<i style="background:${c}"></i>`)
    .join('')} 家装预览 <span>${moods[s.homeFinish]} · ${skies[s.homeSky]}\u3000↗</span></button>
  <button id="arrange" class="openDesign"><svg width="24" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 3h20v18H2z M2 14h6v7M8 3v7H2m6-4h5m4 0h5M15 21V10h7"/></svg>俯视布置<span>拖放家具 ↗</span></button></div>
  <div class="shopBar"><button data-roomlist="0" class="${arranged ? '' : 'selected'}">挑选家具</button><button data-roomlist="1" class="${arranged ? 'selected' : ''}">已摆放 ${s.layout.length} / ${decorLimit}</button>
  <small>${arranged ? '点选后移动到新位置 · 取消可恢复原位' : '选好后走动摆放 · X 收起并全额返还'}</small></div>
  <div class="products furnishing">${list}</div><div class="roomLight">灯光\u3000${themes.map((t, i) => `<button data-theme="${i}" class="${i === s.style ? 'selected' : ''}">${t}</button>`).join('')}</div>`;
}
const templates = new Map<number, T.Group>();
export function furnish(kind:number, tint = 0) {
  const old = templates.get(kind);
  if (old) return applyTrim(old.clone(), tint);
  const g = new T.Group();
  if (kind >= 9)buildInterest(g, kind);
  else classic(g, kind);
  const spec = decor[kind];
  blob(g, '#281714', spec.w * 1.7, spec.d * 1.75, 0.68).position.y = 0.03;
  g.traverse((o) => {
    if (o instanceof T.Mesh && o.material.isMeshStandardMaterial) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  templates.set(kind, g);
  return applyTrim(g.clone(), tint);
}

export function bounds(f: Furniture) {
  const { w, d, h } = decor[f.kind];
  return [f.x, f.z, (f.turn % 2 ? d : w) * 0.5, (f.turn % 2 ? w : d) * 0.5, h];
}
export function overlaps(x: number, z: number, b: number[], r: number, y = 0) {
  return Math.abs(x - b[0]) < b[2] + r && Math.abs(z - b[1]) < b[3] + r && y < b[4];
}
function at(g: T.Group, f: Furniture) {
  g.position.set(f.x, 0.018 + floorY(f.x), f.z);
  g.rotation.y = (f.turn * pi) / 2;
}
export class Interior {
  content = new T.Group();
  ghost = new T.Group();
  highlight = basic('#74ff9d');
  marker = box(this.ghost, this.highlight, 0, 0.031, 0, 1, 0.019, 1);
  private current = -1;
  move = -1;
  distance = 2.1;
  private otherWalls?: number[][];
  get existing() {
    return this.otherWalls || this.walls;
  }
  get pick() {
    return this.current;
  }
  set pick(value: number) {
    if (value < 0) {
      if (this.move >= 0 && this.content.children[this.move]) this.content.children[this.move].visible = true;
      this.otherWalls = undefined;
      this.move = -1;
      this.ghost.visible = false;
    }
    this.current = value;
  }
  turn = 0;
  last = -1;
  placed = -1;
  walls: number[][] = [];
  private animations: ReturnType<typeof animateFurniture>[] = [];
  constructor(
    public scene: T.Scene,
    public game: Game,
    public obstacles: number[][],
    public routes: Point[],
    private blockedRoute?: (box: number[], other: number[][], seats:Spot[], added:Spot[]) => string,
  ) {
    scene.add(this.content, this.ghost);
    this.ghost.visible = false;
  }
  get save() {
    return this.game.save;
  }
  rebuild() {
    const { layout } = this.save;
    this.content.traverse((o) => {
      if (o instanceof T.InstancedMesh) o.dispose();
    });
    this.content.clear();
    this.animations = [];
    this.walls = layout.map(bounds);
    for (const f of layout) {
      const obj = furnish(f.kind, f.tint);
      this.content.add(obj);
      at(obj, f);
      this.animations.push(animateFurniture(obj, f.kind));
    }
    this.placed = layout.length;
  }
  private ring = new T.RingGeometry(0.202, 0.228, 24);
  start(i: number, index = -1) {
    this.pick = -1;
    const original = this.save.layout[index];
    if (original && original.kind !== i) return;
    this.move = index;
    if (original) {
      this.otherWalls = this.walls.filter((_, k) => k !== index);
      if (this.content.children[index]) this.content.children[index].visible = false;
    }
    this.pick = i;
    this.distance = 2.1;
    this.turn = original?.turn || 0;
    for (const child of this.ghost.children) child.traverse((o) => {
        if (o instanceof T.InstancedMesh) o.dispose();
      });
    this.ghost.clear();
    const g = furnish(i, original?.tint);
    this.ghost.add(g, this.marker);
    const { w, d } = decor[i];
    this.marker.scale.set(w + 0.19, 0.019, d + 0.19);
    for (const side of [-1, 1]) {
      box(this.ghost, this.highlight, 0.092 * side, 0.044, d * 0.5 + 0.217, 0.26, 0.017, 0.056).rotation.y =
        0.67 * side;
    }
    for (const p of extraSeats({ x: 0, z: 0, kind: i, turn: 0 }, 'preview')) {
      const base = new T.Mesh(this.ring, this.highlight);
      base.rotation.x = -pi / 2;
      base.position.set(p.x, 0.063, p.z);
      this.ghost.add(base);
    }
  }
  extend(amount: number) {
    if (this.pick >= 0) this.distance = T.MathUtils.clamp(this.distance + amount * 0.0025, 1.18, 3.91);
  }
  near(p: Point) {
    let j = -1;
    let best = 2.36;
    this.save.layout.forEach((f, i) => {
      const d = Math.hypot(f.x - p.x, f.z - p.z);
      if (d < best) {
        best = d;
        j = i;
      }
    });
    return j;
  }
  target(p: Point) {
    const { yaw } = this.game;
    const tint = this.save.layout[this.move]?.tint;
    return {
      ...(tint ? { tint } : {}),
      kind: this.pick,
      x: Math.round((p.x + Math.sin(yaw) * this.distance) * 4) / 4,
      z: Math.round((p.z - Math.cos(yaw) * this.distance) * 4) / 4,
      turn: this.turn,
    };
  }
  problem(p: Point, f: Furniture, draft?: { items: Furniture[]; move: number; bank:number; walls:number[][]; guide?:Spot[] }) {
    const s = draft ? { ...this.save, layout: draft.items, bank: draft.bank } : this.save;
    const move = draft?.move ?? this.move;
    const existing = draft?.walls ?? this.existing;
    const footprint = bounds(f);
    const [x, z, w, d] = footprint;
    if (move < 0 && s.bank < decor[f.kind].cost) return '矿石不足';
    if (move < 0 && s.layout.length >= decorLimit) return '布置已满';
    if (x + w > 10.9 && x - w < 22.35 && Math.abs(z - 2.72) < d + 1.12) return '请留出楼梯通道';
    const loft = x > 17;
    if (loft) {
      if (!s.homeTech.loft || (!draft && p.x < 17) || x - w < 20.22 || x + w > 30.75 || Math.abs(z) + d > 6.74) return '请在二楼西侧自由区布置';
      if (Math.abs(z) < d + 0.97 || (Math.abs(x - 26) < w + 1.38 && z < d + 2.75)) return '预留上楼入口和过道';
    } else if (
      Math.abs(z) + d > 5.23 ||
      x - w < (s.room >= 1 ? -14.23 : -5.17) ||
      x + w > (s.room >= 2 ? 14.23 : 5.17) ||
      Math.abs(Math.abs(x) - 5.5) < w + 0.16
    ) return '离墙太近';
    for (const o of [...this.obstacles, ...existing]) if (Math.abs(o[0] - x) < w + o[2] + 0.08 && Math.abs(o[1] - z) < d + o[3] + 0.08) return '已有家具';
    for (const q of [...this.routes, p, point(0, 2.28)]) if (overlaps(q.x, q.z, footprint, 0.49)) return '保留活动空间';
    if (Math.abs(z) < d + 0.58 && Math.abs(x) > 4.3 - w && Math.abs(x) < 6.7 + w) return '不要堵门';
    const seats = draft?.guide || amenities(s).filter(q => q.id !== `extra${move}` && q.id !== `extra${move}r`);
    if (seats.some(q => overlaps(q.x, q.z, footprint, 0.39))) return '需留出互动位置';
    const added = extraSeats(f, 'preview');
    for (const seat of added) {
      if (seats.some(q => Math.hypot(q.x - seat.x, q.z - seat.z) < 0.58)) return '互动位置重叠';
      if (
        seat &&
        (loft
          ? !loftClear(s, seat.x, seat.z)
          : Math.abs(seat.z) > 4.92 ||
            seat.x < (s.room >= 1 ? -14 : -5) ||
            seat.x > (s.room >= 2 ? 14 : 5) ||
            Math.abs(Math.abs(seat.x) - 5.5) < 0.47)
      ) return '请将家具正面朝向空地';
      if (seat && [...this.obstacles, ...existing].some((o) => overlaps(seat.x, seat.z, o, 0.39))) return '正面没有互动空间';
    }
    // The dotted guide only checks local clearance. Validate all routes on drop.
    return draft?.guide ? '' : this.blockedRoute?.(footprint, existing, seats, added) || '';
  }
  place(p: Point) {
    if (this.pick < 0) return '';
    const f = this.target(p);
    const error = this.problem(p, f);
    if (error) return error;
    const moving = this.move >= 0;
    if (moving) this.save.layout[this.move] = f;
    else {
      this.save.bank -= decor[this.pick].cost;
      this.save.layout.push(f);
    }
    this.game.persist();
    this.pick = -1;
    this.rebuild();
    return `${moving ? '已挪动' : '已摆放'} · ${decor[f.kind].name}`;
  }
  remove(p: Point) {
    const i = this.near(p);
    if (i < 0) return '附近没有可拆除的家具';
    const f = this.save.layout.splice(i, 1)[0];
    const spec = decor[f.kind];
    this.save.bank += spec.cost;
    this.game.persist();
    this.rebuild();
    return `收起${spec.name} · 返还 ${spec.cost} 矿石`;
  }
  update(p: Point, t = 0, using?: ReadonlyMap<string, Use>) {
    if (this.placed !== this.save.layout.length) this.rebuild();
    this.animations.forEach((tick, i) => tick?.(t, using?.get(`extra${i}`)));
    if (this.last !== this.save.style) {
      this.last = this.save.style;
      const col = [0xffe3b4, 0x9bdcff, 0xffab77, 0xceacff][this.last];
      this.scene.traverse((o) => {
        if (o instanceof T.SpotLight) o.color.setHex(col);
      });
    }
    this.ghost.visible = this.pick >= 0;
    if (this.pick < 0) return;
    const f = this.target(p);
    at(this.ghost, f);
    this.highlight.color.setHex(this.problem(p, f) ? 0xff5132 : 0x78e9cc);
  }
  tip(p: Point) {
    if (this.pick < 0) {
      const i = this.near(p);
      return i < 0 ? '' : `<kbd>X</kbd> 收起${decor[this.save.layout[i].kind].name}`;
    }
    const f = this.target(p);
    return `${decor[f.kind].name}\u3000${
      this.problem(p, f) || '<kbd>E</kbd> 放置'
    }\u3000<kbd>R</kbd> 旋转\u3000滚轮调距离\u3000<kbd>B</kbd> 取消`;
  }
}
