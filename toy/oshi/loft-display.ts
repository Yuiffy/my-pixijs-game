import * as T from 'three';
import type { RecHall } from './rec-hall';
import { texture } from './materials';
import { programs, Screen } from './screen-programs';
import { arcadeCover, arcadeTV } from './screen-arcade';
import { cityCut } from './screen-city';
import { ease } from './screen-ink';
import { film } from './screen-film';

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
function label(c: Ink, msg: string, x: number, y: number, size: number, color = white, align: CanvasTextAlign = 'left') {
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

const images = new Map<number, T.Texture>();
const headlines = [
  ['第一站，沿江吹吹风', '桥下的灯火晃进水里', '错过这班，再等一会儿'],
  ['沿中庭步梯逛二楼', '拐角处的陈列橱窗', '拍一张今天的合照'],
  ['在书桌上冒险', '小心那只扫地机器人', '踩亮键盘上的三个字母'],
  ['带宝螺蛳粉的夜宵时刻', '酥脆的腐竹要最后才放', '趁热嗦上一口'],
];

function broadcast(c: Ink, t: number, ch: number, cover = false) {
  const info = programs[ch];
  if (!('image' in info)) return;
  if (!images.has(ch)) images.set(ch, texture(info.image));
  const img = images.get(ch)?.image as HTMLImageElement | undefined;
  const { title, accent } = info;
  const subtitle = headlines[ch][Math.floor(t / 8) % 3];
  const photo = img?.width ? (cover ? 1 : 1 - ease(t, 4.63, 5.36) + ease(t, 22.84, 23.82)) : 0;
  if (photo < 1) cityCut(c, t, ch);
  if (photo && img) {
    c.globalAlpha = photo;
    const zoom = 1.12 + 0.108 * (1 - Math.cos(t * 0.6));
    const w = W * zoom;
    const h = H * zoom;
    c.drawImage(img, (W - w) * (0.5 + 0.44 * Math.sin(t * 0.4)), (H - h) * 0.32, w, h);
    c.globalAlpha = 1;
  }
  if (cover) return;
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
}

const timestamp = (seconds: number) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor(seconds / 60) % 60;
  const s = Math.floor(seconds) % 60;
  return `${(h ? `${h}:` : '') + String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

function movie(c: Ink, tv: Screen) {
  const v = tv.video;
  rect(c, '#050912', 0, 0, W, H);
  if (v && v.readyState >= 2 && !v.error && v.videoWidth > 0 && v.videoHeight > 0) {
    const scale = Math.min(W / v.videoWidth, H / v.videoHeight);
    const w = v.videoWidth * scale;
    const h = v.videoHeight * scale;
    c.drawImage(v, (W - w) / 2, (H - h) / 2, w, h);
    if (tv.pause || v.ended) {
      rect(c, '#090e21a8', 0, 0, W, H);
      label(c, v.ended ? '影片已结束' : '暂停', 400, 218, 43, white, 'center');
      label(c, v.ended ? '空格重播' : '空格继续', 400, 264, 23, turquoise, 'center');
    }
    if ((tv.pause || tv.seekBar || v.ended) && v.duration && Number.isFinite(v.duration)) {
      rect(c, '#060b1ad6', 0, H - 62, W, 62);
      rect(c, '#485469', 147, H - 35, W - 294, 8, 4);
      rect(c, turquoise, 147, H - 35, (W - 294) * (v.currentTime / v.duration), 8, 4);
      for (const m of tv.moments) rect(c, gold, 145 + (W - 294) * (m.at / v.duration), H - 38, 4, 14, 2);
      label(c, timestamp(v.currentTime), 79, H - 23, 23, white, 'center');
      label(c, timestamp(v.duration), W - 79, H - 23, 23, white, 'center');
    }
  } else {
    label(c, v?.error ? '无法解码此影片' : '正在载入…', 400, 220, 34, white, 'center');
    if (v?.error) label(c, '请尝试 MP4 或 WebM 格式', 400, 270, 24, turquoise, 'center');
  }
}

function lobby(c: Ink, tv: Screen, t: number) {
  const img = poster(tv.channel);
  const size = 1.06 + 0.04 * Math.sin(0.32 * t);
  rect(c, night, 0, 0, W, H);
  if (tv.kind === 'local') movie(c, tv);
  else if (img) c.drawImage(img, (W - W * size) / 2, (H - H * size) / 2, W * size, H * size);
  const shade = c.createLinearGradient(0, 86, 0, H);
  shade.addColorStop(0, '#07122500');
  shade.addColorStop(0.65, '#071225c7');
  shade.addColorStop(1, '#071225f7');
  c.fillStyle = shade;
  c.fillRect(0, 0, W, H);
  rect(c, programs[tv.channel]?.accent || turquoise, 48, 308, 8, 93);
  label(c, tv.title, 77, 348, 49);
  label(c, tv.game ? '大家到齐就开局' : '大家到齐就开映', 78, 397, 27, turquoise);
  for (let i = 0; i < 3; i++) {
    const lift = Math.max(0, Math.sin(t * 4.5 - i * 0.74));
    rect(c, turquoise, 284 + 18 * i, 389 - lift * 10, 8, 8, 4);
  }
  label(c, `${tv.audience.length} 人已入座`, W - 52, 349, 27, white, 'right');
  label(c, `最多等 ${tv.secondsLeft} 秒`, W - 52, 397, 23, '#d4ddeb', 'right');
}

function schedule(c: Ink, tv: Screen, cover = false, t = 0) {
  c.save();
  if (tv.waiting) lobby(c, tv, t);
  else if (tv.game) arcadeTV(c, tv.console, tv.audience);
  else if (tv.kind === 'local') movie(c, tv);
  else if (tv.channel < 4) broadcast(c, tv.time, tv.channel, cover);
  else film(c, tv.channel, tv.time, cover);
  c.restore();
}

const covers = new Map<number, HTMLCanvasElement>();
export function poster(index: number): HTMLCanvasElement | undefined {
  if (!programs[index]) return undefined;
  if (covers.has(index)) return covers.get(index)!;
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 225;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(0.5, 0.5);
  const sample = new Screen(() => {});
  sample.tune(index);
  if (sample.game) arcadeCover(ctx, index === 9);
  else {
    sample.time = index < 4 ? 2 : [5.83, 9.76, 7.7, 10.3][index - 4];
    schedule(ctx, sample, true);
  }
  const pending = images.get(index);
  if (pending && !pending.image) {
    const retry = (remaining: number) => {
      if (pending.image) schedule(ctx, sample, true);
      else if (remaining > 0) window.setTimeout(() => retry(remaining - 1), 250);
    };
    window.setTimeout(() => retry(32), 80);
  }
  covers.set(index, canvas);
  return canvas;
}

export function displaySurface(tv: boolean, games: RecHall) {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  if (tv) {
    // Only warm these small stills when the actual television is built.
    programs.forEach((p, i) => {
      if ('image' in p && !images.has(i)) images.set(i, texture(p.image));
    });
    games.tv.surface = canvas;
    canvas.id = 'sofaFeed';
    canvas.setAttribute('aria-hidden', 'true');
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.generateMipmaps = false;
  map.minFilter = T.LinearFilter;
  const material = new T.MeshBasicMaterial({ map, toneMapped: false });
  let last = '';
  function update(t: number, occupied: ReadonlySet<string>) {
    const player = games.game === (tv ? 'tv' : 'pc');
    const resident = tv
      ? ['sofa0', 'sofa1', 'sofa2', 'sofa3'].some((key) => occupied.has(key))
      : occupied.has('pc') || occupied.has('pcGuest');
    const local = tv && games.tv.kind === 'local';
    const busy = local ? games.tv.audience.includes('cookie') : player || resident || (tv && games.tv.audience.length > 0);
    const play = !tv && (player ? games.playing : resident && t % 17 > 8);
    const ch = tv ? games.tv.channel : 0;
    const waiting = tv && games.tv.waiting;
    let rate = tv ? 24 : 10;
    if (play || (tv && games.tv.game)) rate = player ? 60 : 20;
    else if (!player) rate = 12;
    if (waiting) rate = 12;
    if (!busy) rate = 0;
    const v = local ? games.tv.video : undefined;
    const key =
      v && busy && v.paused && !waiting
        ? [ch, v.currentTime, v.readyState, v.ended, v.seeking, !!v.error, games.tv.pause, games.tv.moments.length].join('/')
        : [ch, play, player, busy, waiting, Math.floor(t * rate)].join('/');
    if (key === last) return;
    last = key;
    if (!busy && tv) {
      rect(ctx, night, 0, 0, W, H);
      label(ctx, '柳 江 电 视', 400, 245, 49, turquoise, 'center');
    } else if (tv) schedule(ctx, games.tv, false, t);
    else if (play) arcade(ctx, t, player ? games : undefined);
    else office(ctx, busy ? t : 0);
    if (!busy) {
      rect(ctx, '#1222328a', 0, 0, W, H);
    }
    map.needsUpdate = true;
  }
  return { material, update };
}
