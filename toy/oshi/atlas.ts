import { westArch } from './market-plan';
import { fqGate, ringsAt } from './night-plan';
import { showSeat } from './river-jets';
import { pressLoft, pressPin } from './lianhua-plan';
import { tastings } from './tastings';
import { gardenBridges, gardenPins, outline, paths, ponds } from './garden-plan';
import { archWalk, starWalk, eastLane, jiefang, avenues, sidestreets, centralPaths, way } from './avenues';
import { northStops, northRoads, sideGalleries, northWidth, northEdge } from './north-plan';
import { gateX, gateZ, wenhui } from './east-plan';
import { foodGate } from './promenade-plan';
import { point, solids, ramps, stores, walkable, zone, type Point } from './world';
import { entries, landings, mines, shafts } from './tunnel';
import { isBasement } from './river-ground';
import type { Game } from './game';

export const mapBounds = { x: 46, z: -52, size: 488 };
// Enough margin on every side for the caption at both river and Wuyi exits.
export const basementBounds = { x: -42, z: -31, size: 318 };
export const sights = [
  { ...point(0, 6), name: '五星广场', icon: '★' },
  { ...point(15.6, 13.25), name: '新华书店', icon: '册' },
  { ...point(45, -39), name: '五星街', icon: '街' },
  { ...point(-88, 128, 4.5), name: '柳江大桥', icon: '桥' },
  { ...point(0, 149, -6), name: '客运码头', icon: '船' },
  { ...point(-32, -36), name: '星环百货', icon: '楼' },
  { ...point(-114, 62), name: '青云菜市', icon: '市' },
  { ...point(gateX, gateZ, 4.5), name: '东门城楼', icon: '城' },
  { ...point(90, 46), name: '观景酒店', icon: '店' },
  { ...point(35, -87), name: '公园路', icon: '路' },
  { ...point(35, -111), name: '金鱼巷', icon: '巷' },
  { ...point(42, -56, 4.5), name: '五星环廊', icon: '廊' },
  { ...point(-45.5, 27.4), name: '风情港内街', icon: '食' },
  { ...point(foodGate.x, foodGate.z), name: foodGate.name, icon: '门' },
  { ...point(104, 61, 9), name: '酒店天台', icon: '台' },
  { ...point(58, 59), name: '骑楼里', icon: '拱' },
  { ...point(65, -26), name: '星光影城', icon: '映' },
  { ...point(-88, 87), name: '龙城路桥头', icon: 'E' },
  { ...point(0, -174), name: '人民广场', icon: '光' },
  { ...wenhui, name: '文惠桥北端', icon: '桥' },
  { ...point(176, -26), name: '中山东路', icon: '路' },
  ...northStops,
  { ...point(138, 27.87), name: '罗池路东一巷', icon: '巷' },
  { ...point(169, 104.7), name: '滨江东路', icon: '江' },
  { ...point(174, 39.5), name: '曙光东路', icon: '路' },
  ...gardenPins,
  { ...point(-113, 17), name: '青云路', icon: '早' },
  { ...point(-120, 45), name: '螺之神韵', icon: '螺' },
  pressPin,
  showSeat,
  fqGate,
  { ...point(-73.03, 11.79), name: '风情港商场', icon: '电' },
  { ...point(-31.5, -6.78), name: '工贸大厦', icon: '贸' },
  { ...point(12.25, -10.45), name: '东都百货', icon: '东' },
  { ...point(westArch.x, westArch.z + 1), name: '曙光西街牌坊', icon: '坊' },
];
export const levels = ['街面', '二层', '天台', 'B1'];
export const floorNumber = (q: Point) => (isBasement(q) ? 3 : Math.min(2, Math.max(0, Math.round(q.y / 4.5))));
// Bridges use the second map layer but their approaches lead to a deck,
// not into the second floor of an adjacent building.
export function bridgeName(p: Point) {
  if (p.y <= 0.1) return '';
  const area = zone(p);
  return area === '柳江大桥' || area === '文惠桥北端' ? area : '';
}
export const layerName = (p: Point) => (bridgeName(p) ? '桥面' : levels[floorNumber(p)]);

export const highSites = [
  pressLoft,
  { ...point(-57.6, 35.67, 4.5), name: '风情港天街', icon: '廊' },
  { ...point(-31.56, -10.937, 9), name: '工贸楼顶花园', icon: '园' },
  { ...point(-40, -23.77, 9), name: '天台连桥', icon: '桥' },
  { ...point(11, 14, 4.5), name: '书店二楼', icon: '册' },
  { ...point(-115, 76, 4.5), name: '菜市晒台', icon: '市' },
  { ...point(-51, -37, 4.5), name: '百货二楼', icon: '楼' },
  { ...point(-45, -49, 9), name: '百货天台', icon: '台' },
  { ...point(102, 51, 4.5), name: '酒店平台', icon: '店' },
  { ...point(39, -13, 4.5), name: '停车楼顶', icon: 'P' },
  { ...point(-10, 0, 4.5), name: '西观景台', icon: '西' },
  { ...point(11, 0, 4.5), name: '东观景台', icon: '东' },
  { ...point(165, 14, 4.5), name: '骑楼晒台', icon: '台' },
  { ...point(-5, 142, 4.5), name: '观江平台', icon: '江' },
];
const mint = '#69efc4';
const honey = '#ffca60';
const sky = '#8dd4ff';
const tag = (x: number, z: number) => `translate(${x} ${z})`;
const bg = '#10202c';
export function highlights(y: number) {
  let decks = '';
  let climbs = '';
  for (const s of solids) {
    if (!walkable(s) || s.type === 'stair' || Math.abs(s.y + s.h - y) > 0.01) continue;
    decks += `M${s.x - s.w / 2} ${s.z - s.d / 2}h${s.w}v${s.d}h${-s.w}Z`;
  }
  for (const s of ramps) {
    if (s.y !== y && s.y + 4.5 !== y) continue;
    const angle = (Math.atan2(s.dz, s.dx) * 180) / Math.PI;
    climbs += `<path transform="translate(${s.x} ${s.z}) rotate(${angle})" d="M0 0h12m-4 -2 4 2 -4 2" fill="none" stroke="#ffe09e" stroke-width="1.27"/>`;
  }
  return `<rect x="-155" y="-290" width="410" height="482" fill="#07121f85"/><path d="${decks}" fill="#4898ab" stroke="#6cc3d4" stroke-width=".14"/>${climbs}`;
}
export function streetPlan() {
  const boulevard = northRoads.map(({ points }) => way(points)).join('');
  const arcadeWay = sideGalleries.map(({ points }) => way(points)).join('');
  const mainRoads = [...sidestreets, ...avenues].map(({ points }) => way(points)).join('');
  const other = [...centralPaths, archWalk, eastLane.points].map(way).join('');
  let out = `<rect x="-155" y="-125" width="310" height="310" fill="#283d4a"/>
 <path d="M150 -85H244V85.32L150 153Z" fill="#374654"/>
 <path d="M150 116L244 48.32V85.32L150 153Z" fill="#234d4c"/>
 <path d="M150 131L244 63.32M150 142L244 74.32M150 149L244 81.32" stroke="#305b59" stroke-width="2"/>
 <path d="M150 153L244 85.32H285V192H150Z" fill="#164467"/>
 <path d="M150 156L244 88.32M150 162L244 94.32M150 169L244 101.32" stroke="#317499" stroke-width=".5"/>
 <path d="M232 46V92L255 192" stroke="#a97772" stroke-width="12" fill="none"/>
 <path d="M232 46V92L255 192" stroke="#ffd1ae" stroke-dasharray="4 2" stroke-width=".7" fill="none"/>
 <rect x="${-northWidth}" y="${northEdge}" width="${northWidth * 2}" height="${-157 - northEdge}" fill="#283d4a"/>
 <rect x="-132" y="-157" width="80" height="37" fill="#283d4a"/>
 <rect x="-54" y="-214" width="108" height="91" fill="#28514f"/>
 <path d="${way(outline)}Z" fill="#214942" stroke="#578a70" stroke-width=".8"/>
 <path d="${paths.map(way).join('')}" stroke="#628c7a" fill="none" stroke-linejoin="round" stroke-width="3.7"/>
 <path d="${ponds.map(l => `${way(l)}Z`).join('')}" fill="#12648a" stroke="#62c7c7" stroke-width=".72"/>
 <path d="${gardenBridges.map(b => `M${b.x - (b.across ? b.span / 2 : 0)} ${b.z - (b.across ? 0 : b.span / 2)}${b.across ? 'h' : 'v'}${b.span}`).join('')}" stroke="#dfc999" stroke-width="3.9"/>
 <path d="M178 -122h14v-11h-14Z" fill="#88775d"/>
 <path d="M116 -157V-203L124 -222H129V-157ZM-129 -157H-115L-119 -278H-129Z" fill="#28514f"/>
 <path d="${boulevard}" fill="none" stroke="#4c6977" stroke-width="7" stroke-linejoin="round"/>
 <path d="${arcadeWay}" fill="none" stroke="#567582" stroke-width="5"/>
 <path d="${boulevard}" fill="none" stroke="#adc0c6" stroke-dasharray="3 2" stroke-width=".6"/>
 <path d="M-12 -217H-26M-12 -217V-247M-12 -240H2" stroke="#60acbc" fill="none" stroke-width="4"/>
 <path d="M-23 -272H23V-247H-23ZM-88 -205H-68V-185H-88Z" fill="#594e41"/>
 <ellipse cx="0" cy="-209" rx="15" ry="4" fill="#3f93a7"/>
 <path d="M-132 -130H54" stroke="#734948" stroke-width="12"/>
 <path d="M-132 -130H54" stroke="#ffb197" stroke-dasharray="5 2"/>
 <path d="M-25 -142V-201H25V-142Z" fill="#486164"/>
 <circle cx="0" cy="-174" r="18" fill="#536e71" stroke="#ebcb8e"/>
 <path d="M-155 116H155V153H-155Z" fill="#234d4c"/>
 <path d="M-155 131H155M-155 142H155M-155 149H155" stroke="#305b59" stroke-width="2"/>
 <path d="M7 -84H39V-59.75A42 42 0 0 0 14 -68H7Z M47 -84H61V-30H55.8A42 42 0 0 0 47 -52Z" fill="#142a34" stroke="#3f535e" stroke-width=".5"/>
 <path d="M-124 52H-106V78H-124ZM9 10H23V36H9ZM-57 -52H-11V-26H-57Z" fill="#30454e"/>
 <path d="M-155 153H155V185H-155Z" fill="#164467"/>
 <path d="M-155 154H155M-155 158H155M-155 166H155" stroke="#317499" stroke-width=".5"/>
 <path d="M-88 108V185M-117.5 142H-88M43.5 142H14V155" stroke="#8292a0" stroke-width="7" fill="none"/><path d="M-88 108V185" stroke="#e5edfa" stroke-width=".65" stroke-dasharray="4 3"/><path d="M-20 153V176H24V165H20V153H12V165H-12V153Z" fill="#36586b"/>
 <g fill="none" stroke-linecap="round" stroke-linejoin="round">
 <path d="${way(starWalk.points)}" stroke="#947a58" stroke-width="5.2"/>
 <path d="${other}" stroke="#435d68" stroke-width="3.37"/>
 <path d="${mainRoads}" stroke="#516b78" stroke-width="6.6"/>
 <path d="M0 -109V10.9 ${way(jiefang.points)} M0 -60H14C30 -60 43.5 -47 43.5 -26.9V-7.5" stroke="#876d4b" stroke-width="9"/>
 <path d="${mainRoads}" stroke="#a2c9d899" stroke-width=".63" stroke-dasharray="3 2"/>
 <path d="M0 -109V10.9 ${way(jiefang.points)} M0 -60H14C30 -60 43.5 -47 43.5 -26.9V-7.5" stroke="#ffe4a188" stroke-width=".8" stroke-dasharray="3 2"/>
 </g>`;
  for (const s of solids) {
    if (s.y > 0.3 || s.h < 3 || s.type === 'fixture' || s.type === 'stair') continue;
    const fill = s.x < -84 ? '#172f35' : s.x > 82 ? '#282d40' : s.z > 77 ? '#1a313a' : '#162935';
    out += `<rect x="${s.x - s.w / 2}" y="${s.z - s.d / 2}" width="${s.w}" height="${s.d}" rx=".7" fill="${fill}" stroke="#5e78827d" stroke-width=".44"/>`;
  }
  return `${
    out
  }<circle data-sight="0" style="cursor:pointer" cy="0" r="7.8" fill="#735439" stroke="#ffcb6e" stroke-width=".8"/>
 <g fill="#82badc" text-anchor="middle" font-size="6" letter-spacing="3"><text x="87" y="173">柳 江</text></g>`;
}
type Rect = { x: number; z: number; w: number; h: number };
// Projected paths can pass through a building on the wrong floor. Break the
// stroke into runs and keep the next stair legible while zooming.
export function heightPath(g: Game, route: Point[], layer: number, limit = Infinity) {
  const target = g.focus;
  const changes: { at: Point; to: number }[] = [];
  if (!target || !route.length) return { changes, line: '' };
  const pens = ['', ''];
  let prev: Point = g.player;
  let tier = floorNumber(prev);
  let last = -1;
  const end = Math.min(route.length, limit);
  for (let i = 0; i <= end; i++) {
    const q = route[i] || target;
    const floor = floorNumber(q);
    if (floor !== tier) {
      if (tier === layer || floor === layer) changes.push({ at: q, to: floor });
      tier = floor;
    }
    const pen = floor === layer ? 1 : 0;
    if (pen !== last) pens[pen] += `M${prev.x} ${prev.z}`;
    pens[pen] += `L${q.x} ${q.z}`;
    prev = q;
    last = pen;
  }
  const line =
    (pens[0]
      ? `<path data-other-floor="1" d="${pens[0]}" stroke="#a8c9f2" opacity=".76" stroke-width="1.18" stroke-dasharray="1.3 2.2"/>`
      : '') +
    (pens[1]
      ? `<path data-on-floor="1" d="${pens[1]}" stroke="#ffdb68" stroke-width="1.65" stroke-dasharray="3 1"/>`
      : '');
  return { changes, line: `<g fill="none" pointer-events="none" stroke-linejoin="round">${line}</g>` };
}
export function overview(
  g: Game,
  layer: number,
  cx: number,
  cz: number,
  zoom: number,
  details: boolean,
  exit?: Game['doors'][number],
  route: Point[] = [],
  browsing = false,
  tasting = false,
) {
  const { player } = g;
  const u = zoom / 310;
  const left = cx - zoom / 2;
  const top = cz - zoom / 2;
  const rx = (x: number) => (x - left) / u;
  const rz = (z: number) => (z - top) / u;
  const occupied: Rect[] = [];
  const on = (x: number, z: number) => x >= 0 && x <= 310 && z >= 0 && z <= 310;
  const fits = (r: Rect) => r.x > 1 &&
    r.z > 1 &&
    r.x + r.w < 309 &&
    r.z + r.h < 309 &&
    !occupied.some((b) => r.x < b.x + b.w + 1 && r.z < b.z + b.h + 1 && r.x + r.w > b.x - 1 && r.z + r.h > b.z - 1);
  let marks = '';
  let labels = '';
  const px = rx(player.x);
  const pz = rz(player.z);
  const ax = Math.max(8, Math.min(302, px));
  const az = Math.max(8, Math.min(302, pz));
  const same = on(px, pz);
  const dx = ax > 240 || (ax > 65 && player.z > -33 && player.z < 53 && Math.abs(player.x) < 26) ? -1 : 1;
  const dy = az < 48 || (az < 270 && player.z > 0 && player.z < 55) ? 1 : -1;
  occupied.push({ x: ax - 10, z: az - 10, w: 20, h: 20 });
  function selfLabel() {
    // On the full map all four near quadrants can be occupied around the sculpture.
    function chooseAnchor() {
      for (const [width, height] of [[33, 17], [0, 23], [35, 0], [33, 32], [0, 39], [53, 18], [33, 48]]) {
        for (const [a, b] of [[dx, dy], [-dx, dy], [dx, -dy], [-dx, -dy]]) {
          const x = ax + a * width;
          const z = az + b * height;
          if (fits({ x: x - 22, z: z - 7, w: 44, h: 14 })) return [x, z];
        }
      }
      // In a dense junction all four quadrants can contain pins. Search a
      // larger ring before giving up; never cover an exit with our caption.
      for (let r = 17; r < 310; r += 6) for (let i = 0; i < 32; i++) {
        const a = (i * Math.PI) / 16;
        const x = ax + r * Math.cos(a);
        const z = az + r * Math.sin(a);
        if (fits({ x: x - 22, z: z - 7, w: 44, h: 14 })) return [x, z];
      }
      return [ax + dx * 33, az + dy * 17];
    }
    const [tx, tz] = chooseAnchor();
    occupied.push({ x: tx - 22, z: tz - 7, w: 44, h: 14 });
    const here = floorNumber(player);
    const caption = !same ? '回到自己' : here === layer ? '你在这里' : `你在${layerName(player)}`;
    return `<g data-locate="1" style="cursor:pointer"><path d="M${ax} ${az}l${Math.sign(tx - ax) * 13} ${tz - az}H${tx}" stroke="#fff" stroke-width="1.1" fill="none"/>
 <rect x="${tx - 21}" y="${tz - 6.5}" width="42" height="13" rx="3" fill="#fff" stroke="#182a42" stroke-width="1"/>
 <text x="${tx}" y="${tz + 2.4}" font-size="7.2" font-weight="900" text-anchor="middle" fill="#131c2f">${caption}</text>
 <g transform="${tag(ax, az)}"><circle r="10" fill="#338bff44" stroke="#c0e8ff" stroke-width=".65" class="locatePulse" pointer-events="none"/>
 <circle r="6.8" fill="#1473ec" stroke="white" stroke-width="1.5"/>
 <path d="M0 -5.1L3.8 3.7L0 2L-3.8 3.7Z" fill="white" transform="rotate(${((same ? g.yaw : Math.atan2(px - ax, az - pz)) * 180) / Math.PI})"/></g></g>`;
  }
  const icons: Point[] = [];
  const captions: (() => void)[] = [];
  function pin(p: Point, name: string, glyph: string, color: string, solid = false, index = -1, switchTo = -1) {
    const x = rx(p.x);
    const z = rz(index === 0 ? 0 : p.z);
    if (!on(x, z) || icons.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < (glyph ? 9.9 * u : 0.1))) return;
    const id = index === -2 ? 'data-cluster="1"' : index >= 0 ? `data-sight="${index}"` : `data-where="${p.x},${p.z},${p.y}"`;
    const attrs = `${switchTo >= 0 ? `data-layer="${switchTo}"` : id} style="cursor:pointer"`;
    if (glyph) {
      icons.push(p);
      marks += `<g transform="${tag(x, z)}" ${attrs}><title>${name || ('name' in p ? p.name : '')}</title><circle r="4.8" fill="${solid ? color : bg}" stroke="${color}" stroke-width=".85"/><text text-anchor="middle" fill="${solid ? bg : color}" font-weight="900" font-size="6.3" y="2.28">${glyph}</text></g>`;
      occupied.push({ x: x - 4.7, z: z - 4.7, w: 9.4, h: 9.4 });
    }
    if (!name) return;
    captions.push(() => {
      const width = Array.from(name).reduce((w, c) => w + (c.charCodeAt(0) < 128 ? 3.95 : 6.65), 5);
      const right = x + 6;
      const west = x - width - 6;
      const middle = x - width * 0.5;
      const list = [
        [right, z - 5],
        [west, z - 5],
        [middle, z + 6],
        [middle, z - 16],
      ];
      if (Math.hypot(ax - x, az - z) < 13) list.push(
          [Math.max(ax + 11, right), z - 5],
          [Math.min(ax - width - 11, west), z - 5],
          [middle, Math.max(az + 11, z + 6)],
          [middle, Math.min(az - 21, z - 16)],
          [ax + 11, az + 11],
          [ax + 11, az - 21],
          [ax - width - 11, az + 11],
          [ax - width - 11, az - 21],
          [Math.max(2, ax - width * 0.5), az + 17],
          [Math.max(2, ax - width * 0.5), az - 27],
        );
      if (x > 235) list.unshift(...list.splice(1, 1));
      // A route can cross a dense group of stair and exit markers. Keep
      // the floor selector and the destination legible and clickable.
      const priority = switchTo >= 0 || tasting || (glyph === '食' && zoom <= 132) || p === g.focus || (browsing && stores.some(store => store === p));
      if (priority) for (let r = 7; r <= 66; r += 6) list.push(
          [right, z + r],
          [west, z + r],
          [right, z - r - 10],
          [west, z - r - 10],
          [middle, z + r + 4],
          [middle, z - r - 14],
          [x + r + 4, z - 5],
          [x - width - r - 4, z - 5],
        );
      for (const [l, t] of list) {
        const box = { x: l, z: t, w: width, h: 10 };
        if (!fits(box)) continue;
        occupied.push(box);
        if (priority) {
          const endX = Math.max(l, Math.min(l + width, x));
          const endZ = Math.max(t, Math.min(t + 10, z));
          if (Math.hypot(x - endX, z - endZ) > 8) {
            marks = `<path pointer-events="none" d="M${x} ${z}L${endX} ${endZ}" stroke="${color}" opacity=".8" stroke-width=".8"/>${marks}`;
          }
        }
        labels += `<g ${attrs}><rect x="${l}" y="${t}" width="${width}" height="10" rx="2" fill="#0a1522e8"/><text x="${l + width * 0.5}" y="${t + 7.28}" text-anchor="middle" font-size="6.5" font-weight="750" fill="${color}">${name}</text></g>`;
        break;
      }
    });
  }
  const { changes, line } = heightPath(g, route, layer);
  if (g.focus) {
    const f = g.focus;
    const title = 'name' in f ? String(f.name) : '目的地';
    pin(
      f,
      floorNumber(f) === layer || title.includes(layerName(f))
        ? title
        : `${title} · ${layerName(f)}`,
      '◆',
      honey,
      true,
    );
  }
  for (const { at, to } of changes) {
    if (to === layer) continue;
    const down = to === 3 || (layer !== 3 && to < layer);
    const label = bridgeName(at) ? (down ? '下桥' : '上桥') : `去${levels[to]}`;
    pin(at, label, down ? '↓' : '↑', '#bce3ff', true, -1, to);
  }
  // Use the same collision-aware label placer as landmarks and stairs.
  // Full-city overview stays quiet. The detail view keeps all five pins
  // discoverable on their respective floors, including the two in B1.
  const showStores = () => stores.forEach((q, i) => {
    const seen = g.visited.includes(i);
    if ((seen && !browsing) || floorNumber(q) !== layer) return;
    pin(q, q.name, seen ? '✓' : ['粉', '玩', '茶', '咖', '书'][i], seen ? '#93b1b8' : q.color, true);
  });
  const shopFirst = !tasting && (browsing || details || g.tour === 1);
  if (shopFirst) showStores();
  if (tasting) {
    const grouped = zoom > 153;
    const snackColor = '#ffb180';
    if (!layer && grouped) {
      const early = tastings.filter(s => s.x < 0);
      const remaining = early.filter(s => !g.tasted.includes(tastings.indexOf(s))).length;
      pin(point(-113, 21.5), remaining ? `青云路 · ${remaining} 家` : '青云路 · 已尝遍', remaining ? '食' : '✓', remaining ? snackColor : '#93b1b8', true, -2);
    }
    tastings.forEach((s, i) => {
      if (floorNumber(s) !== layer || (grouped && s.x < 0)) return;
      const seen = !g.roaming && g.tasted.includes(i);
      pin(s, s.name, seen ? '✓' : '食', seen ? '#93b1b8' : snackColor, true);
    });
    if (!layer) {
      pin(sights[0], sights[0].name, '★', honey, false, 0);
      if (exit) pin(exit, exit.name, '↑', mint, true);
    }
  } else if (browsing) {
    // Keep the sculpture as a compass and show the two shop approaches.
    if (!layer) {
      pin(sights[0], sights[0].name, '★', honey, false, 0);
      pin(entries[19], '广惠大厦 · B1', '↓', sky, true);
      pin(entries[0], '解放南路北口 · B1', '↓', sky, true);
      pin(point(8.18, 57), '泰华大厦 · 2F', '↑', sky, true);
    } else if (layer === 3) {
      for (const i of [0, 19]) pin(landings[i], landings[i].name, '↑', sky, true);
    }
  } else if (layer === 3) {
    const distance = (p: Point) => Math.hypot(p.x - player.x, p.z - player.z);
    landings.map((p, i) => ({ p, i })).sort((a, b) => distance(a.p) - distance(b.p)).forEach(({ p, i }) => pin(p, p.name, '↑', shafts[i].color, true));
    mines.forEach((p, i) => {
      if (!g.dig.used[i]) pin(p, p.name, '矿', honey);
    });
  } else if (!details) {
    if (g.objective && (!layer || floorNumber(g.objective) === layer)) pin(g.objective, g.powered ? '金库' : '通电', '◆', honey, true);
    if (layer === 1 || layer === 2) {
      if (layer === 1 && zoom <= 132) tastings.forEach((s, i) => {
        if (s.y === 4.5 && (g.roaming || !g.tasted.includes(i))) pin(s, s.name, '食', '#ffb180');
      });
      highSites.forEach((q) => {
        if (floorNumber(q) === layer) pin(q, q.name, q.icon, '#c5f6ff');
      });
      sights.forEach((q, i) => {
        if (floorNumber(q) === layer) pin(q, q.name, q.icon, honey, false, i);
      });
    } else {
      if (exit) pin(exit, exit.name, '↑', mint, true);
      // In a full-city view the atrium and the mall are only a few map
      // pixels apart. Keep the actual evac marker, with a name when it
      // shares space with a landmark. Zooming separates the two pins.
      for (const d of g.doors) {
        if (d === exit) continue;
        const adjacent = sights.some(q => Math.hypot(q.x - d.x, q.z - d.z) < 9.9 * u);
        pin(d, zoom < 190 || adjacent ? d.name : '', '↑', mint, true);
      }
      sights.forEach((q, i) => {
        // E and the bridgehead use the same pavement. Let the stair own
        // this icon so it cannot obscure the basement entrance.
        if (q.name === '龙城路桥头') return;
        if (zoom > 180 && ['东都百货', '青云路', '螺之神韵', '曙光西街牌坊'].includes(q.name)) return;
        // At counter scale keep the location name clickable, but leave
        // the icon space to the nearby stalls.
        const labelOnly = zoom <= 132 && ['青云路', '东都百货'].includes(q.name);
        if (layer === 0 && ['五星环廊', '酒店天台', '星光影城', '清风桥', '罗池', '柳湖廊桥'].includes(q.name) && zoom > 190) return;
        pin(q, q.name, labelOnly ? '' : q.icon, i === 0 || q.name === '五星街' ? honey : '#f3e6cc', false, i);
      });
      // Only mark snack counters at neighbourhood scale, never on the
      // full overview or on the five-upgrade shop layer.
      if (zoom <= 132 && !details) tastings.forEach((s, i) => {
        if (!s.y && (g.roaming || !g.tasted.includes(i))) pin(s, s.name, '食', '#ffb180');
      });
      if (zoom <= 132) pin(ringsAt, ringsAt.name, '圈', honey);
      const stairs = entries.slice().sort((a, b) => Math.hypot(a.x - player.x, a.z - player.z) - Math.hypot(b.x - player.x, b.z - player.z));
      stairs.forEach((q) => pin(q, zoom < 190 || Math.hypot(player.x - q.x, player.z - q.z) < 11 ? q.name : '', '↓', sky, true));
    }
    for (const a of g.actors) if (a.boss && a.act !== 'out' && a.hp > 0 && floorNumber(a) === layer) pin(a, a.chief || '夜巡魔王', '魔', '#ff846f');
  }
  // On the normal map the alley name wins when a store and a street
  // share a marker. The store remains selectable in the list or shop view.
  if (!tasting && !shopFirst && zoom <= 208) showStores();
  const you = selfLabel();
  for (const draw of captions) draw();
  if (layer === 0 && !details && zoom <= 190) {
    // Restrict minor road labels to zoomed views. Set them on their
    // own verified stretch of pavement, never on a neighbouring block.
    for (const [title, x, z, vertical] of [
      ['广场路', -53, -228, false],
      ['广场路', 54, -228, false],
      ['八一路', -108.4, -195, true],
      ['解放北路', 107.91, -194, true],
      ['广场东通道', 55.53, -190, true],
      ['广场西通道', -78, -168.6, false],
      ['中山中路', -48, 0, false],
      ['中山西路', -128, 0, false],
      ['曙光西路', -129.9, 65, true],
      ['中山东路', 55, -24.2, false],
      ['中山东路', 115, -21, false],
      ['文惠路', 228, -4, true],
      ['罗池路', 119, 34, true],
      ['曙光东路', 122, 83, false],
      ['解放南路', 0, -32, true],
      ['龙城路', -88, 29, true],
      ['解放南路', 0.6, 39, true],
      ['曙光中路', -27, 81, false],
    ] as const) {
      const a = rx(x);
        const b = rz(z);
        const len = title.length * 6.35;
      const box = vertical
        ? { x: a - 3.5, z: b - len / 2, w: 7, h: len }
        : { x: a - len / 2, z: b - 3.5, w: len, h: 7 };
      if (!fits(box)) continue;
      occupied.push(box);
      const chars = title
        .split('')
        .map((ch, j) => {
          const d = (j - (title.length - 1) / 2) * 6.35;
          return `<tspan x="${a + (vertical ? 0 : d)}" y="${b + 2 + (vertical ? d : 0)}">${ch}</tspan>`;
        })
        .join('');
      labels += `<text pointer-events="none" text-anchor="middle" fill="#c5d7dc" font-size="5.7" font-weight="600" stroke="#1d3141" stroke-width="1" paint-order="stroke">${chars}</text>`;
    }
  }
  return `${line}<g transform="${tag(left, top)} scale(${u})">${marks}${labels}${you}</g>`;
}
