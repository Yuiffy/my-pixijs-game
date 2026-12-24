import * as T from 'three';
import type { RecHall } from './rec-hall';
import { texture } from './materials';

type Ink = CanvasRenderingContext2D;
const W = 800;
const H = 450;
const turquoise = '#76f6df';
const gold = '#ffce52';
const night = '#101932';
const white = '#fffdf5';

function rect(c: Ink, color: string, x: number, y: number, w: number, h: number, r = 0) {
  c.fillStyle = color;
  if (!r) c.fillRect(x, y, w, h);
  else {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  }
}
function label(
  c: Ink,
  msg: string,
  x: number,
  y: number,
  size: number,
  color = white,
  align: CanvasTextAlign = 'left',
) {
  c.fillStyle = color;
  c.font = `bold ${size}px "Microsoft YaHei",sans-serif`;
  c.textAlign = align;
  c.fillText(msg, x, y);
}
function star(c: Ink, x: number, y: number, r: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI * i) / 5;
    const radius = i % 2 ? r * 0.53 : r;
    c.lineTo(x + Math.sin(a) * radius, y - Math.cos(a) * radius);
  }
  c.closePath();
  c.fill();
}

function arcade(c: Ink, t: number, manual?: RecHall) {
  const cycle = Math.floor(t);
  const phase = manual ? manual.phase : t - cycle;
  const target = (n: number) => 0.5 + 0.37 * Math.sin(2.4 * n);
  const sx = manual ? manual.star : target(cycle);
  const bx = manual ? manual.basket : target(cycle - 1) + (sx - target(cycle - 1)) * Math.min(1, phase * 1.23);
  const missed = manual ? manual.missed : 0;
  const score = manual ? manual.score : cycle % 100;
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, night);
  sky.addColorStop(0.78, '#4a3589');
  sky.addColorStop(1, '#ed6d88');
  c.fillStyle = sky;
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < 47; i++) {
    const y = (i * 107 + t * 11) % H;
    star(c, (i * 347) % W, y, 2.3 + Math.cos(i + t * 2.6), '#ffe6ceba');
  }
  for (let i = 0; i < 30; i++) {
    const h = 58 + Math.sin(i * 1.4) * 27 + Math.cos(i * 4) * 45;
    rect(c, night, 28 * i, H - h, 31, h);
    for (let j = 0; j < 4; j++) rect(c, j % 2 ? '#dd6c86' : '#4b60a7', 28 * i + 7, H - h + 9 + j * 13, 9, 5);
  }
  rect(c, '#090e21a8', 0, 0, W, 62);
  star(c, 53, 31, 22, gold);
  label(c, '接星星', 87, 43, 30);
  label(c, `得分   ${score}`, 400, 44, 34, gold, 'center');
  for (let k = 0; k < 3; k++) star(c, 648 + k * 43, 31, 17, k < 3 - missed ? turquoise : '#404861');
  const x = W * sx;
  const y = 91 + phase * 285;
  const b = W * bx;
  const trail = c.createLinearGradient(0, y - 92, 0, y);
  trail.addColorStop(0, '#ffffe500');
  trail.addColorStop(1, '#ffbf59ab');
  c.fillStyle = trail;
  c.beginPath();
  c.moveTo(x - 21, y);
  c.lineTo(x, y - 94);
  c.lineTo(x + 21, y);
  c.fill();
  c.save();
  c.translate(x, y);
  c.rotate(Math.sin(t * 6) * 0.36);
  c.shadowColor = '#ff9848';
  c.shadowBlur = 14;
  star(c, 0, 0, 31, white);
  star(c, 0, 0, 25, gold);
  c.restore();
  // Match the exact hit width used by RecHall at the rim.
  const reach = W * 0.112;
  rect(c, '#147e94', b - 70, 382, 140, 47, 13);
  rect(c, turquoise, b - reach, 376, reach * 2, 15, 7);
  rect(c, white, b - reach + 5, 378, reach * 2 - 10, 4);
  label(c, '◀    ▶', b, 419, 26, white, 'center');
  if (missed >= 3) {
    rect(c, '#090c1ada', 0, 0, W, H);
    label(c, `接到 ${score} 颗星星`, 400, 208, 54, gold, 'center');
    label(c, '空格回到桌面', 400, 272, 29, white, 'center');
  }
}

function office(c: Ink, t: number) {
  rect(c, '#e1f1ec', 0, 0, W, H);
  rect(c, '#133a45', 0, 0, 188, H);
  label(c, '五星街基地', 20, 53, 26, turquoise);
  rect(c, '#27606c', 12, 94, 157, 53, 8);
  ['工作日志', '值班安排', '物资清单'].forEach((v, i) => label(c, v, 33, 128 + i * 67, 23));
  label(c, '今日工作日志', 225, 65, 34, '#143340');
  const rows = ['整理搬运路线和交接记录', '检查厨房物资，补充冰柜', '清点采矿设备和备用零件'];
  const k = Math.floor(t / 3.2) % 3;
  rows.forEach((v, i) => {
    const y = 90 + i * 83;
    rect(c, white, 220, y, 550, 68, 11);
    rect(c, i < k ? '#246d59' : '#cedcd7', 240, y + 17, 32, 33, 6);
    if (i < k) label(c, '✓', 246, y + 43, 24);
    const part = i === k ? v.slice(0, Math.floor((t % 3.2) * 6)) + (t % 1 > 0.46 ? '丨' : '') : v;
    label(c, part, 294, y + 44, 24, i > k ? '#859b95' : '#143340');
  });
  rect(c, '#14785f', 220, 359, 550, 65, 11);
  star(c, 264, 391, 20, gold);
  label(c, '按空格   ·   玩一局接星星', 311, 401, 26, white);
}

const channels = [
  ['柳江夜航', '水上巴士出发了', 'boat.jpg', '#19b6ae'],
  ['五星商圈', '沿中庭步梯逛二楼', 'mall.jpg', '#ed9348'],
  ['玩具世界', '在岁己的书桌上冒险', 'dream.jpg', '#bf76ed'],
  ['街巷寻味', '带哥螺蛳粉的夜宵时刻', 'shops.jpg', '#f16352'],
];

function broadcast() {
  const images = channels.map((row) => texture(row[2]));
  return (c: Ink, t: number, ch: number) => {
    const img = images[ch].image as HTMLImageElement | undefined;
    const [title, subtitle, , accent] = channels[ch];
    rect(c, night, 0, 0, W, H);
    if (img && img.width) {
      const zoom = 1.12 + Math.sin(t * 0.36) * 0.08;
      const w = W * zoom;
      const h = H * zoom;
      c.drawImage(img, (W - w) * (0.5 + 0.44 * Math.sin(t * 0.64)), (H - h) * 0.32, w, h);
    }
    const strip = c.createLinearGradient(0, H - 150, 0, H);
    strip.addColorStop(0, '#04081700');
    strip.addColorStop(1, '#040817fa');
    c.fillStyle = strip;
    c.fillRect(0, H - 150, W, 150);
    rect(c, accent, 26, 25, 112, 45, 4);
    label(c, `柳江 0${ch + 1}`, 37, 57, 24);
    rect(c, '#0c132bbd', 612, 25, 162, 46, 4);
    label(c, '正在播出', 657, 57, 23);
    if (t % 2 < 1.6) rect(c, accent, 630, 41, 15, 15, 8);
    rect(c, accent, 34, 342, 9, 77);
    label(c, title, 60, 376, 40);
    label(c, subtitle, 61, 416, 25);
    for (let i = 0; i < 4; i++) rect(c, ch === i ? accent : '#ffffff54', 610 + i * 40, 398, 33, 6);
  };
}

export function displaySurface(tv: boolean, games: RecHall) {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.generateMipmaps = false;
  map.minFilter = T.LinearFilter;
  const material = new T.MeshBasicMaterial({ map, toneMapped: false });
  const show = tv ? broadcast() : undefined;
  let last = '';
  function update(t: number, occupied: ReadonlySet<string>) {
    const player = games.game === (tv ? 'tv' : 'pc');
    const resident = tv ? ['sofa0', 'sofa1', 'sofa2'].some((key) => occupied.has(key)) : occupied.has('pc');
    const busy = player || resident;
    const play = !tv && (player ? games.playing : resident && t % 17 > 8);
    const ch = player ? games.channel : resident ? Math.floor(t / 9) % 4 : 0;
    const rate = player && play ? 60 : busy ? (play ? 24 : 10) : 0;
    const key = [ch, play, player, busy, Math.floor(t * rate)].join('/');
    if (key === last) return;
    last = key;
    if (!busy && tv) {
      rect(ctx, night, 0, 0, W, H);
      label(ctx, '柳 江 电 视', 400, 245, 49, turquoise, 'center');
    } else if (show) show(ctx, t, ch);
    else if (play) arcade(ctx, t, player ? games : undefined);
    else office(ctx, busy ? t : 0);
    if (!busy) {
      rect(ctx, '#1222328a', 0, 0, W, H);
    }
    map.needsUpdate = true;
  }
  return { material, update };
}
