import type { Game } from './game';
import type { Footprint } from './elevated';

// Public positions are on the open side of each counter. The signs,
// serving props, stairs, collision and interaction share the same axes.
const east = Math.PI / 2;
function stall(
  name: string,
  dish: string,
  x: number,
  z: number,
  yaw: number,
  width: number,
  style: number,
  food: number,
  note: string,
  hp: number,
  stamina: number,
  y = 0,
) {
  const u = Math.round(Math.sin(yaw));
  const v = Math.round(Math.cos(yaw));
  const at = (side: number, out: number) => ({ x: x + u * out + v * side, z: z + v * out - u * side, y });
  return { name, dish, canopy: x < 0 ? 1.83 : 1.44, wall: { x, z }, yaw, width, style, food, note, hp, stamina, u, v, at, ...at(0, 1.84) };
}
// Local bites have their own prop IDs. Never change the carried ration
// or append these to the persistent pantry.
export const tastings = [
  stall('潘家豆粉馍', '豆粉馍', -117.4, 19.75, east, 6.5, 2, 41, '豆粉沾了满手，咬开是软糯的黑芝麻馅。', 19, 14),
  stall('杨嫂豆花', '冰豆花', -108.6, 13.25, -east, 6.5, 3, 42, '花生碎在冰沙上咯吱响，豆花一抿就化。', 12, 35),
  stall('青云黑子米粉', '叉烧粉', -114.8, 35, east, 8, 1, 43, '夹一片叉烧，拌开碗底的酱汁。', 30, 0),
  stall('符老三露水汤圆', '露水汤圆', -108.6, 19.75, -east, 6.5, 2, 44, '糯米皮裹住一口鲜香的咸馅。', 21, 16),
  stall('十八婶芝麻糊', '芝麻糊', -117.4, 13.25, east, 6.5, 3, 45, '一勺浓稠的芝麻糊，热气直往鼻尖钻。', 25, 10),
  stall('老潘广州风味面食', '云吞面', 54, 17.5, east, 15, 1, 46, '一口热汤一口面，云吞藏在碗底。', 29, 8),
  stall('18小时面包屋', '菠萝包', 55, -21, Math.PI, 10, 0, 47, '酥皮一碰就落了几片。', 19, 20),
  stall('美意的茶', '水果茶', 101, -30, 0, 14, 0, 4, '吸到一颗百香果籽，连冰块都带着橙香。', 10, 46),
  stall('麦当劳东都店', '可乐', 15.45, -11.75, 0, 7.7, 4, 6, '只点一杯可乐。对，别的都不要！', 12, 46),
  stall('东都二楼', '麦辣鸡翅', 17.639, -21.612, 0, 7.15, 4, 5, '趁热咬一口，炸得酥脆的外皮咔嚓一声。', 31, 10, 4.5),
];
export const tastingFixtures: Footprint[] = [];
for (const s of tastings) {
  if (s.style === 4) continue; // Dongdu occupies its own booth in the gallery.
  const box = (u: number, v: number, w: number, d: number, h: number, y = 0) => {
    const p = s.at(u, v);
    const dx = (s.u ? d : w) / 2;
    const dz = (s.u ? w : d) / 2;
    tastingFixtures.push([p.x - dx, p.z - dz, p.x + dx, p.z + dz, h, 'fixture', y]);
  };
  const deep = s.canopy + 0.02;
  box(0, 0.55, 4.29, 1.1, s.style === 0 ? 1.88 : 1.56);
  box(0, deep * 0.5, s.width - 0.07, deep, 0.55, 2.54);
  box(0, 0.22, s.width, 0.44, 1.18, 3.08);
  if (s.x > 0) {
    const w = (s.width - 5.19) / 2;
    for (const side of [-1, 1]) box(side * (s.width - w) * 0.5, 0.62, w, 1.24, s.food === 47 ? 2.2 : 1.14);
  }
  if (s.x < 0) for (const sign of [-1, 1]) box(sign * (s.width * 0.5 - 0.17), 0.16, 0.31, 0.32, 2.78);
}
// In a raid, the counter is used once on a successful bite. A stagger
// during the wind-up leaves the serving there. In free roam one can come
// back to any stall; neither inventory nor save data is ever touched.
export function counterAt(g: Game) {
  const p = g.player;
  if (
    p.act !== 'idle' ||
    g.time < g.tastingUntil ||
    p.riding ||
    p.jumping ||
    p.zipping ||
    g.dream ||
    g.practice ||
    g.outing.role ||
    g.handsFull ||
    (Math.abs(p.y) > 0.35 && Math.abs(p.y - 4.5) > 0.35) ||
    (p.x > -103 && p.x < 49 && (p.x < 12 || p.x > 21)) ||
    p.x > 106 ||
    p.z < -31 ||
    p.z > 40
  ) return -1;
  return tastings.findIndex((s, i) => {
    const dx = p.x - s.wall.x;
    const dz = p.z - s.wall.z;
    const d = dx * s.u + dz * s.v;
    return (
      Math.abs(p.y - s.y) < 0.35 &&
      d > 1.03 &&
      d < 2.91 &&
      Math.abs(dx * s.v - dz * s.u) < 2.46 &&
      (g.roaming || !g.tasted.includes(i))
    );
  });
}
export function tastingTip(g: Game) {
  const s = tastings[counterAt(g)];
  if (!s) return '';
  if (g.roaming) return `${s.name} · 尝尝${s.dish}`;
  return `${s.dish} · 生命 +${s.hp}${s.stamina ? ` / 体力 +${s.stamina}` : ''}`;
}
export function taste(g: Game) {
  const id = counterAt(g);
  if (id < 0) return;
  const s = tastings[id];
  const p = g.player;
  p.yaw = Math.atan2(-s.u, s.v);
  g.act(p, 'heal', g.roaming ? 2.6 : 1.21);
  p.tasting = id;
}
export function finishBite(g: Game) {
  const p = g.player;
  const s = tastings[p.tasting];
  if (!s || p.landed) return;
  p.landed = true;
  if (g.roaming) {
    g.tastingUntil = g.time + 3.1;
    g.say(s.note, 3.1);
    return;
  }
  if (g.tasted.includes(p.tasting)) return;
  g.tasted.push(p.tasting);
  const hp = Math.min(p.max - p.hp, s.hp);
  const energy = Math.min(100 - p.stamina, s.stamina);
  p.hp += hp;
  p.stamina += energy;
  const bonus = [hp > 0 ? `生命 +${Math.round(hp)}` : '', energy > 0 ? `体力 +${Math.round(energy)}` : '']
    .filter(Boolean)
    .join('  ');
  g.fx(
    p,
    s.food === 4 || s.food === 6 ? 'sip' : s.food === 41 || s.food === 47 || s.food === 5 ? 'bite' : 'spoon',
    bonus || s.dish,
    '#fff1a4',
  );
  g.say(`${s.name} · ${s.note}`, 2.86);
}
export function isStallWall(x: number, z: number, dx: number, dz: number) {
  return tastings.some(
    (s) => s.u === dx &&
      s.v === dz &&
      Math.abs(s.wall.x - x) <= (dx ? 0.05 : s.width / 2) &&
      Math.abs(s.wall.z - z) <= (dz ? 0.05 : s.width / 2),
  );
}
