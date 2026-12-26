import { decor, decorLimit, canTint, swatches, artId, type Furniture } from './home-catalogue';

export const planRoom = (x: number) => (x > 17 ? 3 : x < -5.5 ? 1 : x > 5.5 ? 2 : 0);
export const planCost = (items: Furniture[]) => items.reduce((sum, f) => sum + decor[f.kind].cost, 0);
export type Suite = { name: string; items: Furniture[] };
const design = (name: string, rows: [number, number, number, number, number?][]): Suite => ({
  name,
  items: rows.map(([kind, x, z, turn, tint]) => ({ kind, x, z, turn, ...(tint ? { tint } : {}) })),
});
// Fixed sets keep aisles open and position the observer behind the swing.
// Keep these in sync with the floorplan traversal tests in suites44.cjs.
const catalogue: Suite[][] = [
  [
    design('午后小憩', [
      [6, 0, -2.75, 0, 2],
      [1, 0.25, -0.5, 0],
      [2, -1.5, -2.25, 0, 2],
      [3, 1.5, -2.25, 0, 3],
    ]),
    design('游鱼伴读', [
      [9, 1.25, -2.5, 0, 3],
      [10, -1.5, -1.75, 1],
      [2, 2, -1.5, 0, 3],
      [11, -1.5, 0, 1],
    ]),
  ],
  [
    design('街角小卖部', [
      [6, -7.5, -2.5, 0, 1],
      [4, -9.25, -2.5, 0, 3],
      [2, -6, -2.25, 0, 2],
      [7, -7.75, 3.5, 2, 2],
    ]),
    design('花间歇脚', [
      [9, -7.75, 3.5, 2, 2],
      [3, -9.5, 3.5, 0, 3],
      [10, -7.75, -3, 0],
      [11, -9.5, -2, 1, 2],
    ]),
  ],
  [
    design('翻翻旧照', [
      [9, 10, -3, 0, 1],
      [15, 13, -2.5, 2, 1],
      [11, 9.5, 2.5, 2, 1],
      [2, 9, -1.25, 0, 1],
    ]),
    design('茶香听雨', [
      [14, 10, -2.75, 0, 3],
      [3, 11.5, -3.25, 0, 3],
      [10, 8.75, 2, 2],
      [2, 10.5, 2, 0, 2],
    ]),
  ],
  [
    design('两个人的周末', [
      [13, 28.25, 4.75, 3],
      [14, 23.5, 4.75, 2],
      [12, 21, -2.5, 1],
      [15, 30.25, 2.25, 3],
      [9, 22.75, -4.25, 0],
      [10, 28.75, -5.25, 0],
      [11, 29.75, -2.5, 3],
    ]),
    design('留一盏晚灯', [
      [8, 21.5, -5, 0, 4],
      [8, 23.25, -5, 0, 1],
      [2, 24.25, -3.25, 0, 2],
      [6, 29.25, -5.5, 0, 4],
      [10, 29.75, -2.5, 3],
      [9, 23.5, 5, 2, 4],
      [4, 28, 5, 2],
      [7, 30, 5, 3],
    ]),
    design('画里的春天', [
      [13, 22.5, -4.25, 0, 3],
      [11, 20.75, -3, 1, 2],
      [14, 29, -5.25, 0, 2],
      [12, 26, 5.5, 2],
      [11, 29.75, -2.5, 3, 2],
      [10, 22.5, 5.75, 2],
      [15, 30.25, 4.25, 3, 3],
    ]),
  ],
];

const key = (room: number) => `oshi.home.layout.1.${room}`;

function read(room: number): Furniture[] | undefined {
  try {
    const archive = JSON.parse(localStorage.getItem(key(room)) || 'null');
    if (!Array.isArray(archive) || !archive.length || archive.length > decorLimit) return;
    const items: Furniture[] = [];
    for (const { x, z, kind, turn, tint = 0 } of archive) {
      if (
        !Number.isFinite(x) ||
        !Number.isFinite(z) ||
        Math.abs(x) > 31 ||
        Math.abs(z) > 7 ||
        !Number.isInteger(x * 4) ||
        !Number.isInteger(z * 4) ||
        planRoom(x) !== room
      ) return;
      if (!Number.isInteger(kind) || !decor[kind] || !Number.isInteger(turn) || turn < 0 || turn > 3) return;
      if (!Number.isInteger(tint) || !swatches[tint] || (tint && !canTint(kind))) return;
      items.push({ x, z, kind, turn, ...(tint ? { tint } : {}) });
    }
    return items;
  } catch {
    return undefined;
  }
}

export function rememberSuite(room: number, items: Furniture[]) {
  if (!items.length) return false;
  try {
    localStorage.setItem(key(room), JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}
export function suites(room: number) {
  const items = read(room);
  return { list: items ? [...catalogue[room], { name: '我的收藏', items }] : catalogue[room], saved: !!items };
}
const position = (f: Furniture) => [f.kind, f.x, f.z, f.turn, f.tint || 0].join(',');
export const planKey = (a: Furniture[]) => a.map(position).sort().join('|');
export function suiteCards(list: Suite[], current: Furniture[], confirm: boolean) {
  const total = planCost(current);
  const existing = planKey(current);
  const cards = list
    .map(({ name, items }, i) => {
      const active = existing === planKey(items);
      const delta = planCost(items) - total;
      const preview = items
        .slice(0, 4)
        .map((f) => `<img alt="" data-item-art="${artId(f.kind, f.tint)}">`)
        .join('');
      const price = active ? '当前布置' : delta === 0 ? '无差价' : delta < 0 ? `返还 ${-delta} 矿` : `补 ${delta} 矿`;
      return `<button data-plan-suite="${i}" aria-pressed="${active}"><span><b>${name}</b><small>${price}</small></span><span>${preview}</span><small>${items.length} 件 · ${items
        .map((f) => decor[f.kind].name)
        .slice(0, 3)
        .join(' / ')}${items.length > 3 ? '…' : ''}</small></button>`;
    })
    .join('');
  return `<p>试摆只替换本区可移动家具，保存布置时结算差价。</p>${cards}<button data-plan-bookmark ${current.length ? '' : 'disabled'}>${confirm ? '再次点击替换我的收藏' : '收藏本区搭配'}</button>`;
}
