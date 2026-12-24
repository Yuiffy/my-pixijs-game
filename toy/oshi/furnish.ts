import { bikeLimit, bikePrice, vanPrice } from './dispatch';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons';
import { basic, blob, box, sign, std } from './materials';
import type { Game, Save } from './game';
import { point, Point } from './world';
import { extraSeat, floorY, loftClear, loftSpots } from './loft';

const pi = Math.PI;
export type Furniture = { kind: number; x: number; z: number; turn: number };
export const decor = [
  { name: '小方凳', cost: 4, w: 0.65, d: 0.65, h: 0.55 },
  { name: '原木茶几', cost: 11, w: 1.39, d: 0.74, h: 0.63 },
  { name: '奶油落地灯', cost: 13, w: 0.63, d: 0.63, h: 1.91 },
  { name: '琴叶榕', cost: 14, w: 0.72, d: 0.72, h: 1.73 },
  { name: '补给冰柜', cost: 23, w: 0.88, d: 0.75, h: 1.64 },
  { name: '直播灯牌', cost: 22, w: 1.38, d: 0.57, h: 1.86 },
  { name: '绒布沙发', cost: 28, w: 1.76, d: 0.87, h: 1.08 },
  { name: '五星街纪念柜', cost: 33, w: 1.29, d: 0.62, h: 1.93 },
  { name: '云朵单人床', cost: 38, w: 1.33, d: 2.38, h: 1.02 },
];
export const themes = ['暖黄', '海盐蓝', '落日橘', '紫藤'];
export function catalogue(s: Save) {
  const cost = bikePrice(s);
  const full = s.mopeds >= bikeLimit;
  const counts = decor.map((_, i) => s.layout.filter((o) => o.kind === i).length);
  return `<p>选择家具后走动调整，按 R 转向，E 放置，X 拆除并全额返还。最多 18 件。</p><div class="products">${decor
    .map(
      (o, i) => `<button data-decor="${i}" ${s.bank < o.cost || s.layout.length >= 18 ? 'disabled' : ''}><span>${
          o.cost
        } 矿</span><b>${o.name}</b><p>${o.w} × ${o.d} m\u3000·\u3000已摆放 ${counts[i]} 件</p></button>`,
    )
    .join('')}<button data-park="bike" ${!s.room || full || s.bank < cost ? 'disabled' : ''}><span>${full ? '已满' : `${cost} 矿`}</span><b>电摩</b><p>${s.room ? `车库试坐 · 已停放 ${s.mopeds} 辆` : '需扩租工坊'}</p></button>
<button data-park="van" ${!s.room || s.van || s.bank < vanPrice ? 'disabled' : ''}><span>${s.van ? '已停放' : `${vanPrice} 矿`}</span><b>面包车</b><p>${s.room ? '工坊尽头 · 固定车位' : '需扩租工坊'}</p></button></div><p>灯光\u3000${themes
    .map((t, i) => `<button data-theme="${i}" class="${i === s.style ? 'selected' : ''}">${t}</button>`)
    .join('')}</p>`;
}
const wood = std('#b97646');
const walnut = std('#75452f');
const steel = std('#39434a');
const milk = std('#fff0c9');
const cloth = std('#ac5f42');
const green = std('#396751');
const pine = std('#215342');
const baked = basic('#ffe6af');
const aqua = basic('#8dffec');
const amber = basic('#fca149');
const templates = new Map<number, T.Group>();
function furnish(kind: number) {
  const old = templates.get(kind);
  if (old) return old.clone();
  const g = new T.Group();
  const soft = (
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0.05,
  ) => {
    const b = new T.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), m);
    b.position.set(x, y, z);
    g.add(b);
    return b;
  };
  const cyl = (m: T.Material, x: number, y: number, z: number, r: number, h: number, b = r) => {
    const o = new T.Mesh(new T.CylinderGeometry(r, b, h, 24), m);
    o.position.set(x, y, z);
    g.add(o);
    return o;
  };
  const panel = (t: string, y: number, z: number, w: number, h: number, col = '#fff3b4', bg = '#8b3112') => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), basic('white', sign(t, col, bg, 512, 160)));
    m.position.set(0, y, z);
    g.add(m);
  };
  if (kind <= 1 || kind === 6) {
    const { w } = decor[kind];
    const { d } = decor[kind];
    for (const i of [-1, 1]) for (const j of [-1, 1]) box(g, walnut, i * (w * 0.5 - 0.12), 0.226, j * (d * 0.5 - 0.12), 0.073, 0.451, 0.073);
    if (kind === 0) soft(cloth, 0, 0.482, 0, w, 0.164, d);
    if (kind === 1) {
      soft(wood, 0, 0.428, 0, w, 0.113, d);
      box(g, wood, 0, 0.158, 0, w - 0.125, 0.039, d - 0.13);
      for (let i = 0; i < 3; i++) box(g, [milk, green, cloth][i], -0.35, 0.519 + 0.041 * i, 0.026, 0.32, 0.041, 0.4).rotation.y =
          0.09 * i;
      cyl(milk, 0.38, 0.582, 0.1, 0.087, 0.19, 0.067);
      cyl(walnut, 0.38, 0.682, 0.1, 0.071, 0.008);
    }
    if (kind === 6) {
      soft(green, 0, 0.33, -0.03, w, 0.347, d);
      soft(pine, 0, 0.76, -0.32, w, 0.7, 0.22, 0.092).rotation.x = -0.123;
      for (const i of [-1, 1]) {
        soft(green, i * 0.777, 0.572, 0, 0.23, 0.357, d, 0.084);
        soft(milk, i * 0.49, 0.704, -0.052, 0.348, 0.438, 0.161, 0.091).rotation.set(-0.29, 0, i * 0.14);
      }
    }
  } else if (kind === 2) {
    cyl(steel, 0, 0.056, 0, 0.273, 0.095);
    cyl(steel, 0, 0.94, 0, 0.025, 1.78);
    cyl(baked, 0, 1.68, 0, 0.208, 0.43, 0.337);
    cyl(wood, 0, 1.906, 0, 0.217, 0.025);
    blob(g, '#ffe492', 3.4, 3.4, 0.5, true).position.y = 0.043;
  } else if (kind === 3) {
    cyl(milk, 0, 0.24, 0, 0.246, 0.48, 0.194);
    cyl(walnut, 0, 0.486, 0, 0.235, 0.023);
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 0.105;
      cyl(wood, x, 0.91, 0, 0.013, 0.895);
      for (let j = 0; j <= 4; j++) {
        const o = new T.Mesh(new T.SphereGeometry(1, 9, 7), j % 2 ? green : pine);
        o.scale.set(0.172, 0.248, 0.046);
        o.position.set(x + Math.cos(j * 2.71) * 0.12, 0.76 + 0.168 * j, 0.09 * Math.sin(j * 4.73 + i));
        o.rotation.set(0.46, j * 1.43, i - 1.34 + j * 0.13);
        g.add(o);
      }
    }
  } else if (kind === 4) {
    soft(milk, 0, 0.82, 0, 0.88, 1.64, 0.75);
    box(g, pine, 0, 0.87, 0.378, 0.724, 1.25, 0.025);
    for (let i = 0; i < 4; i++) {
      box(g, steel, 0, 0.262 + i * 0.298, 0.405, 0.716, 0.032, 0.046);
      for (let j = 0; j < 5; j++) cyl(
          [green, amber, milk, cloth][(i + j) % 4],
          -0.27 + j * 0.132,
          0.398 + i * 0.298,
          0.411,
          0.045,
          0.216,
        );
    }
    box(g, aqua, 0, 1.48, 0.435, 0.71, 0.026, 0.04);
    panel('表 莲 华', 1.546, 0.394, 0.486, 0.142, '#bcfff3', '#14474a');
  } else if (kind === 5) {
    box(g, steel, 0, 0.065, 0, 1.16, 0.13, 0.543);
    for (const i of [-1, 1]) {
      box(g, steel, 0.464 * i, 0.85, 0, 0.035, 1.7, 0.038);
      box(g, amber, 0.467 * i, 0.867, 0.022, 0.016, 0.664, 0.026);
    }
    soft(steel, 0, 1.61, 0, 1.38, 0.51, 0.071);
    panel('●  开播中', 1.61, 0.047, 1.31, 0.451, '#ffdead', '#9c2816');
  } else if (kind === 8) {
    soft(walnut, 0, 0.24, 0, 1.31, 0.33, 2.37);
    soft(wood, 0, 0.63, -1.11, 1.33, 0.8, 0.14);
    soft(milk, 0, 0.46, 0, 1.31, 0.22, 2.16, 0.1);
    soft(milk, 0, 0.64, -0.75, 0.89, 0.17, 0.39, 0.079);
    soft(green, 0, 0.57, 0.4, 1.32, 0.11, 1.45);
    soft(pine, 0, 0.625, -0.27, 1.32, 0.063, 0.18);
  } else {
    soft(walnut, 0, 0.962, 0, 1.29, 1.924, 0.62);
    for (let i = 0; i < 3; i++) {
      const top = 1.842 - i * 0.596;
      box(g, steel, 0, top - 0.263, 0.314, 1.157, 0.53, 0.018);
      box(g, baked, 0, top, 0.329, 1.111, 0.018, 0.02);
      for (let j = 0; j < 3; j++) {
        const b = new T.Mesh(new T.OctahedronGeometry(0.158), [amber, green, aqua][(i + j) % 3]);
        b.position.set(-0.357 + 0.357 * j, top - 0.286, 0.414);
        b.rotation.set(0.17, 0.68, 0.33 * j);
        g.add(b);
        cyl(wood, b.position.x, top - 0.476, 0.414, 0.162, 0.065);
      }
    }
  }
  const spec = decor[kind];
  blob(g, '#281714', spec.w * 1.7, spec.d * 1.75, 0.68).position.y = 0.03;
  g.traverse((o) => {
    if (o instanceof T.Mesh && o.material.isMeshStandardMaterial) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  templates.set(kind, g);
  return g.clone();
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
  pick = -1;
  turn = 0;
  last = -1;
  placed = -1;
  walls: number[][] = [];
  constructor(
    public scene: T.Scene,
    public game: Game,
    public obstacles: number[][],
    public routes: Point[],
    private blockedRoute?: (box: number[]) => string,
  ) {
    scene.add(this.content, this.ghost);
    this.ghost.visible = false;
  }
  get save() {
    return this.game.save;
  }
  rebuild() {
    const { layout } = this.save;
    this.content.clear();
    this.walls = layout.map(bounds);
    for (const f of layout) {
      const obj = furnish(f.kind);
      this.content.add(obj);
      at(obj, f);
    }
    this.placed = layout.length;
  }
  start(i: number) {
    this.pick = i;
    this.turn = 0;
    this.ghost.clear();
    this.ghost.add(furnish(i), this.marker);
    this.marker.scale.set(decor[i].w + 0.19, 0.019, decor[i].d + 0.19);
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
    return {
      kind: this.pick,
      x: Math.round((p.x + Math.sin(yaw) * 2.1) * 4) / 4,
      z: Math.round((p.z - Math.cos(yaw) * 2.1) * 4) / 4,
      turn: this.turn,
    };
  }
  problem(p: Point, f: Furniture) {
    const s = this.save;
    const footprint = bounds(f);
    const [x, z, w, d] = footprint;
    if (s.bank < decor[f.kind].cost) return '矿石不足';
    if (s.layout.length >= 18) return '布置已满';
    if (x + w > 10.9 && x - w < 22.35 && Math.abs(z - 2.72) < d + 1.12) return '请留出楼梯通道';
    const loft = x > 17;
    if (loft) {
      if (!s.homeTech.loft || p.x < 17 || x - w < 20.22 || x + w > 30.75 || Math.abs(z) + d > 6.74) return '请在二楼西侧自由区布置';
      if (Math.abs(z) < d + 0.97 || (Math.abs(x - 26) < w + 1.38 && z < d + 2.75)) return '预留上楼入口和过道';
    } else if (
      Math.abs(z) + d > 5.23 ||
      x - w < (s.room >= 1 ? -14.23 : -5.17) ||
      x + w > (s.room >= 2 ? 14.23 : 5.17) ||
      Math.abs(Math.abs(x) - 5.5) < w + 0.16
    ) return '离墙太近';
    for (const o of [...this.obstacles, ...this.walls]) if (Math.abs(o[0] - x) < w + o[2] + 0.08 && Math.abs(o[1] - z) < d + o[3] + 0.08) return '已有家具';
    for (const q of [...this.routes, p, point(0, 2.28)]) if (overlaps(q.x, q.z, footprint, 0.49)) return '保留活动空间';
    if (Math.abs(z) < d + 0.58 && Math.abs(x) > 4.3 - w && Math.abs(x) < 6.7 + w) return '不要堵门';
    if (loftSpots(s).some((q) => overlaps(q.x, q.z, footprint, 0.39))) return '需留出互动位置';
    const seat = extraSeat(f, 'preview');
    if (
      seat &&
      (loft
        ? !loftClear(s, seat.x, seat.z)
        : Math.abs(seat.z) > 4.92 ||
          seat.x < (s.room >= 1 ? -14 : -5) ||
          seat.x > (s.room >= 2 ? 14 : 5) ||
          Math.abs(Math.abs(seat.x) - 5.5) < 0.47)
    ) return '请将家具正面朝向空地';
    if (seat && [...this.obstacles, ...this.walls].some((o) => overlaps(seat.x, seat.z, o, 0.39))) return '正面没有互动空间';
    return loft ? '' : this.blockedRoute?.(footprint) || '';
  }
  place(p: Point) {
    if (this.pick < 0) return '';
    const f = this.target(p);
    const error = this.problem(p, f);
    if (error) return error;
    this.save.bank -= decor[this.pick].cost;
    this.save.layout.push(f);
    this.game.persist();
    this.pick = -1;
    this.rebuild();
    return `已摆放 · ${decor[f.kind].name}`;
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
  update(p: Point) {
    if (this.placed !== this.save.layout.length) this.rebuild();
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
    }\u3000<kbd>R</kbd> 旋转\u3000<kbd>B</kbd> 取消`;
  }
}
