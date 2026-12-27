import { cleaningSpots } from './cleaning-rack';
import type { Save } from './game';
import { point, type Point } from './world';
import type { Furniture } from './home-catalogue';

// Stair treads and navigation share a single rise profile. Furniture heights stay floor-relative.
export const stairZ = 2.72;
export const rise = 3.96;
export const floorY = (x: number) => rise * Math.max(0, Math.min(1, (x - 14.5) / 5.5));
export type Activity =
  | 'sit'
  | 'sleep'
  | 'wardrobe'
  | 'cat'
  | 'wheel'
  | 'pole'
  | 'pull'
  | 'dip'
  | 'wash'
  | 'soak'
  | 'shower'
  | 'wc'
  | 'drink'
  | 'cook'
  | 'dine'
  | 'reheat'
  | 'pc'
  | 'look'
  | 'dry'
  | 'dance'
  | 'pet'
  | 'spar'
  | 'pool'
  | 'ping'
  | 'wipe'
  | 'mop'
  | 'sweep'
  | 'read'
  | 'feed'
  | 'garden'
  | 'paint'
  | 'swing'
  | 'tea'
  | 'frame';
export type Spot = Point & {
  id: string;
  act: Activity;
  yaw: number;
  label: string;
  seat?: Point;
  pressedAt?: number;
  swingBoost?: number;
  touches?: number;
  dish?: number;
  served?: number;
};
const pi = Math.PI;
export const wings = [20, 31, 40, 48, 58, 66];
// The foot bath and vanity unlock together but have independent approach points.
export const footBath = { x: 47.24, z: -2.79, seat: 0.42, basin: 0.57 };
type Block = [string, number, number, number, number, number];
// Full widths, measured against the model extent. Leave the longitudinal aisle clear.
export const equipment: Block[] = [
  ['loft', 26, -6.27, 2.5, 1.3, 2.44],
  ['closet', 32.32, 6.25, 1.72, 1.17, 2.45],
  ['sofa', 35.115, 3.04, 3.94, 1.17, 1.18],
  ['tv', 35.55, 6.48, 3.26, 0.72, 2.32],
  ['bed', 38.74, 5.57, 1.62, 2.48, 1.05],
  ['pc', 38.69, -5.65, 1.87, 2.16, 1.67],
  ['pet', 32.3, -2.85, 1.34, 1.1, 0.55],
  ['balcony', 36.29, -5.88, 1.7, 0.61, 2.34],
  ['loft', 40.31, -2.97, 0.36, 1.78, 1.84],
  ['wc', 41.96, -5.62, 3.42, 2.4, 2.32],
  ['bath', 44.74, -5.62, 1.91, 2.4, 2.32],
  ['wash', 46.83, -6.25, 1.8, 1.18, 1.24],
  ['fridge', 41.31, 6.1, 1.38, 1.34, 2.34],
  ['kitchen', 45.05, 6.29, 4.78, 1, 1.17],
  ['dining', 44, 2.5, 2.66, 2.28, 1.01],
  ['microwave', 42.43, 6.244, 0.777, 0.91, 1.477],
  ['wheel', 50.4, -5.34, 3.34, 1.91, 3.46],
  ['cat', 53.64, -5.74, 2.11, 1.96, 2.77],
  ['pole', 56.23, -5.67, 0.58, 0.58, 3.76],
  ['bars', 50.59, 5.33, 3.97, 2.22, 2.32],
  ['dance', 55.39, 6.77, 4.46, 0.37, 3.09],
  ['pool', 62, -3.75, 3.15, 1.76, 0.9],
  ['ping', 62, 3.8, 3, 1.65, 0.94],
  ['spar', 65.47, 0.3, 0.7, 0.7, 2.12],
];
export function loftClear(s: Save, x: number, z: number, y = 0, pad = 0.31) {
  if (!s.homeTech.loft || x < 20.12 + pad || x > 65.88 - pad || Math.abs(z) > 6.88 - pad) return false;
  if (
    s.homeTech.wash &&
    y < 0.92 &&
    Math.abs(x - (footBath.x - 0.28)) < 0.71 + pad &&
    Math.abs(z - footBath.z) < 0.47 + pad
  ) return false;
  for (let i = 1; i < wings.length - 1; i++) if (Math.abs(x - wings[i]) < pad + 0.14 && (Math.abs(z) > 1.72 - pad || y > 2.84)) return false;
  if (x < 37.35 && x > 31 && z < -4.4 + pad && !s.homeTech.balcony) return false;
  if (x > 31 && Math.abs(x - 37.35) < 0.1 + pad && z < -4.4 + pad) return false;
  if (x > 31 && x < 37.35 && Math.abs(z + 4.4) < 0.1 + pad && (Math.abs(x - 34.2) > 1.32 - pad || y > 2.8)) return false;
  // The headboard, bedside lamp and crescent are taller than the mattress.
  if (s.homeTech.bed && y > 1.05 && x > 37.76 - pad && x < 39.69 + pad && z > 6.001 - pad && y < 3.21) return false;
  for (const [key, cx, cz, w, d, h] of equipment) if (s.homeTech[key] && y < h && Math.abs(x - cx) < w * 0.5 + pad && Math.abs(z - cz) < d * 0.5 + pad) return false;
  return true;
}
export function extraSeats(f: Furniture, id: string): Spot[] {
  if (f.kind < 9) {
    const solo = extraSeat(f, id);
    return solo ? [solo] : [];
  }
  const a = (f.turn * pi) / 2;
  function at(side: number, forward: number, y = 0) {
    return {
      x: f.x + side * Math.cos(a) + forward * Math.sin(a),
      z: f.z - side * Math.sin(a) + forward * Math.cos(a),
      y,
    };
  }
  const sit = (
    act: Activity,
    label: string,
    d: number,
    side: number,
    depth: number,
    height: number,
    face = false,
    second = false,
  ): Spot => ({
    id: id + (second ? 'r' : ''),
    ...at(side, d),
    seat: at(side, depth, height),
    yaw: (face ? 0 : pi) - a,
    act,
    label,
  });
  const face = (act: Activity, label: string, d: number): Spot => ({ id, ...at(0, d), yaw: -a, act, label });
  switch (f.kind) {
    case 9:
      return [sit('read', '坐下读书', 1.087, -0.093, 0.217, 0.523)];
    case 10:
      return [face('feed', '观赏游鱼', 0.887)];
    case 11:
      return [face('garden', '照料茉莉', 0.936)];
    case 12:
      return [face('paint', '画水彩', 0.951)];
    case 13:
      return [sit('swing', '荡秋千', 1.362, 0, 0.083, 0.597)];
    case 14:
      return [
        sit('tea', '坐下品茶', 1.461, -0.463, 0.448, 0.483, true),
        sit('tea', '坐下品茶', 1.461, 0.463, 0.448, 0.483, true, true),
      ];
    case 15:
      return [face('frame', '翻看合影', 0.913)];
    default:
      return [];
  }
}
export function extraSeat(f: Furniture, id: string): Spot | undefined {
  if (f.kind >= 9) return extraSeats(f, id)[0];
  if (![0, 4, 6, 8].includes(f.kind)) return;
  const a = (f.turn * pi) / 2;
  const d = f.kind === 8 ? 1.82 : 1.01;
  const bed = f.kind === 8;
  const icy = f.kind === 4;
  return {
    id,
    x: f.x + Math.sin(a) * d,
    z: f.z + Math.cos(a) * d,
    y: 0,
    act: bed ? 'sleep' : icy ? 'drink' : 'sit',
    label: bed ? '躺在单人床' : icy ? '拿冷饮' : '坐下',
    yaw: icy ? -a : pi - a,
    seat: icy ? undefined : { x: f.x, z: f.z, y: bed ? 0.59 : f.kind === 0 ? 0.56 : 0.51 },
  };
}
export function loftSpots(s: Save): Spot[] {
  const out: Spot[] = [];
  s.layout.forEach((f, i) => {
    for (const seat of extraSeats(f, `extra${i}`)) {
      if (seat.x > 17 && !loftClear(s, seat.x, seat.z)) continue;
      if (
        seat.x <= 17 &&
        (Math.abs(seat.z) > 4.96 || seat.x < (s.room >= 1 ? -14 : -5) || seat.x > (s.room >= 2 ? 14 : 5))
      ) continue;
      out.push(seat);
    }
  });
  if (!s.homeTech.loft) return out;
  function at(
    key: string,
    id: string,
    act: Activity,
    label: string,
    x: number,
    z: number,
    yaw: number,
    sx = x,
    sz = z,
    y = 0,
  ) {
    if (s.homeTech[key]) out.push({ id, act, label, x, z, yaw, y: 0, seat: { x: sx, z: sz, y } });
  }
  out.push(...cleaningSpots());
  at('bed', 'bed2', 'sleep', '在软床上睡觉', 38.74, 3.64, 0, 38.74, 5.55, 0.61);
  at('closet', 'closet', 'wardrobe', '蜷坐衣柜', 32.32, 5, 0, 32.32, 6.11, 0.32);
  for (let i = -1; i <= 1; i++) {
    const x = 35.55 + i * 0.87;
    at('sofa', `sofa${i + 1}`, 'sit', s.homeTech.tv ? '看电视' : '坐沙发', x, 4.23, pi, x, 3.14, 0.5);
  }
  at('sofa', 'sofa3', 'sit', s.homeTech.tv ? '看电视' : '坐沙发', 33.81, 4.23, pi, 33.81, 3.14, 0.5);
  at('pc', 'pc', 'pc', '办公 / 玩游戏', 38.69, -3.94, 0, 38.69, -5.28, 0.52);
  at('pc', 'pcGuest', 'pc', '共用电脑', 37.88, -3.94, 0, 38.78, -5.5, 0.714);
  at('balcony', 'look', 'look', '眺望柳江', 32.85, -6, 0);
  at('balcony', 'dry', 'dry', '晒衣服', 36.19, -4.96, 0);
  at('wc', 'wc', 'wc', '使用坐便隔间', 41.12, -3.79, pi, 41.12, -5.71, 0.46);
  at('wc', 'squat', 'wc', '使用蹲位隔间', 42.8, -3.79, pi, 42.8, -5.75, 0.09);
  at('bath', 'bath', 'shower', '淋浴间冲洗', 44.74, -3.79, 0, 44.74, -5.65, 0.07);
  at('wash', 'wash', 'wash', '刷牙 / 洗脸', 46.83, -5.05, 0);
  at('wash', 'soak', 'soak', '坐下泡脚', footBath.x - 1.67, footBath.z, -pi / 2, footBath.x, footBath.z, footBath.seat);
  at('fridge', 'fridge', 'drink', '拿雪糕 / 饮料', 41.31, 4.76, pi);
  at('kitchen', 'cook', 'cook', '下厨做饭', 44.05, 5.22, pi);
  at('kitchen', 'sink', 'wash', '洗手台清洗', 46.39, 5.22, pi);
  for (const side of [-1, 1]) for (const dir of [-1, 1]) {
    const x = 44 + side * 0.736;
    const chair = `dine${(side > 0 ? 1 : 0) + (dir > 0 ? 2 : 0)}`;
    at('dining', chair, 'dine', '入座吃饭', x, 2.5 + dir * 1.684, dir < 0 ? pi : 0, x, 2.5 + dir * 0.871, 0.496);
  }
  at('microwave', 'microwave', 'reheat', '微波炉热饭', 42.43, 5.194, pi);
  at('cat', 'cat', 'cat', '爬上猫窝', 53.64, -4.14, pi, 53.64, -5.65, 1.69);
  at('wheel', 'wheel', 'wheel', '跑仓鼠轮', 50.4, -3.78, pi / 2, 50.4, -5.34, 0.31);
  at('pole', 'pole', 'pole', '攀爬竖杆', 56.23, -4.57, 0, 56.23, -5.38);
  at('bars', 'pull', 'pull', '单杠引体', 49.7, 3.65, 0, 49.7, 5.31);
  at('bars', 'dip', 'dip', '双杠臂屈伸', 51.88, 3.65, 0, 51.88, 5.31);
  at('dance', 'dance', 'dance', '对镜跳舞', 55.39, 4.74, pi);
  for (const side of [-1, 1]) {
    at('dance', side < 0 ? 'danceLeft' : 'danceRight', 'dance', '对镜跳舞', 55.39 + side * 1.38, 4.74, pi);
    at('dance', side < 0 ? 'danceBackLeft' : 'danceBackRight', 'dance', '对镜跳舞', 55.39 + side * 0.73, 3.31, pi);
  }
  at('spar', 'spar', 'spar', '练习对战', 63.8, 0.3, pi / 2, 64.56, 0.3);
  for (const side of [-1, 1]) {
    const x = 62 + 2.18 * side;
    at('pool', side < 0 ? 'pool' : 'pool2', 'pool', '打台球', x, -3.75, (-side * pi) / 2);
    at('ping', side < 0 ? 'ping' : 'ping2', 'ping', '打乒乓球', x, 3.8, (-side * pi) / 2);
    at('ping', side < 0 ? 'ping3' : 'ping4', 'ping', '乒乓球双打', x, 4.79, (-side * pi) / 2);
  }
  return out;
}
export function amenities(save: Save) {
  const choices: Spot[] = [
    ...loftSpots(save),
    ...[2.09, 3.11].map((z, n): Spot => ({
      id: `homeBed${n}`,
      act: 'sleep',
      label: '躺床休息',
      yaw: -Math.PI / 2,
      ...point(1.58, z),
      seat: point(3.82, z, 0.74),
    })),
    { id: 'homeWash', act: 'wash', label: '洗脸', yaw: Math.PI, ...point(-3.75, 3.91) },
    { id: 'homeCook', act: 'cook', label: '准备晚餐', yaw: Math.PI, ...point(-2.13, 3.91) },
    { id: 'homeDrink', act: 'drink', label: '拿冷饮', yaw: Math.PI * 0.75, ...point(3.36, 4.07) },
  ];
  if (save.room >= 2) {
    for (let n = 0; n < 3; n++) {
      const z = -1.24 + n * 1.16;
      choices.push({
        id: `lounge${n}`,
        act: 'sit',
        label: '坐沙发',
        yaw: -Math.PI / 2,
        ...point(11.64, z),
        seat: point(12.54, z, 0.625),
      });
    }
  }
  return choices;
}
