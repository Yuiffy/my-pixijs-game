import * as T from 'three';
import { paint, basic, box } from './materials';
import type { Use } from './home-hobbies';

type Print = { pinned?: boolean; title: string; url: string; stamp: number };
const key = 'oshi.home.photos.1';
const keep = 12;
let reel: Print[] | undefined;
let version = 0;
function photos() {
  if (reel) return reel;
  reel = [];
  try {
    const values = JSON.parse(localStorage.getItem(key) || '[]');
    if (Array.isArray(values)) for (const p of values.slice(0, keep)) {
        if (
          p &&
          typeof p.title === 'string' &&
          /^[\p{L}\p{N} ·-]{1,42}$/u.test(p.title) &&
          Number.isSafeInteger(p.stamp) &&
          p.stamp > 0 &&
          p.stamp < 8e15 &&
          typeof p.url === 'string' &&
          p.url.length < 180000 &&
          /^data:image\/jpeg;base64,[a-z0-9+/]+=*$/i.test(p.url)
        ) reel.push(p);
      }
  } catch {
    /* Private or corrupted storage must never block gameplay. */
  }
  return reel;
}
function flush() {
  version++;
  try {
    localStorage.setItem(key, JSON.stringify(photos()));
    return true;
  } catch {
    return false;
  }
}
export function addPrint(source: HTMLCanvasElement, title: string) {
  const c = document.createElement('canvas');
  const aspect = source.width / source.height;
  const size = Math.min(672 / Math.max(1, aspect), Math.sqrt((672 * 378) / aspect));
  c.width = Math.round(size * aspect);
  c.height = Math.round(size);
  const ctx = c.getContext('2d')!;
  const scale = Math.min(c.width / source.width, c.height / source.height);
  const w = source.width * scale;
  const h = source.height * scale;
  ctx.fillStyle = '#121a20';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(source, (c.width - w) / 2, (c.height - h) / 2, w, h);
  const list = photos();
  let url: string;
  try {
    url = c.toDataURL('image/jpeg', 0.826);
    if (url.length >= 180000) url = c.toDataURL('image/jpeg', 0.654);
    if (url.length >= 180000) url = c.toDataURL('image/jpeg', 0.5);
    if (!url.startsWith('data:image/jpeg;base64,') || url.length >= 180000) return false;
  } catch {
    return false;
  }
  list.unshift({ title, url, stamp: Math.max(Date.now(), (list[0]?.stamp || 0) + 1) });
  if (list.length > keep) list.splice(list[keep].pinned ? keep - 1 : keep, 1);
  return flush();
}
export const hasEdition = (title: string) => photos().some((p) => p.title === title);
export const albumFull = () => photos().length >= keep;
export function keepEdition(canvas: HTMLCanvasElement, title: string) {
  if (hasEdition(title)) return true;
  if (albumFull()) return false;
  const previous = photos().slice();
  if (addPrint(canvas, title)) return true;
  reel = previous;
  return false;
}
export function gallerySize() {
  return photos().length;
}
export function gallery(index: number) {
  const p = photos()[index];
  if (!p) return '';
  const stamp = new Date(p.stamp);
  return `<div class="prints"><header><small>1207\u3000/\u3000宅家相簿</small><button id="exitPrints">返回\u3000Esc</button></header>
 <img class="largePrint" src="${p.url}" alt="合影">
 <div class="labelPrint"><b>${p.title}</b><span>${stamp.toLocaleString('zh-CN')}</span>
 <div class="printTools"><button id="selectPrint" aria-pressed="${p.pinned === true}">${p.pinned ? '取消固定' : '固定到相框'}</button><button id="backupPrint">下载小图</button><button id="erasePrint">移除</button></div></div>
 <div class="roll">${photos()
   .map(
     (o, i) => `<button data-print="${i}" class="${index === i ? 'chosen' : ''} ${o.pinned ? 'pinned' : ''}"><img alt="${o.title}" src="${o.url}"></button>`,
   )
   .join('')}</div>
 <p>本机保存 ${keep} 张 · 已固定的照片会保留 · 可在相机或印刷机下载原图</p></div>`;
}
export function selectPrint(i: number) {
  const list = photos();
  if (!list[i]) return;
  const active = list[i].pinned === true;
  list.forEach((p) => {
    delete p.pinned;
  });
  if (!active) list[i].pinned = true;
  flush();
}
export function backupPrint(i: number) {
  const p = photos()[i];
  if (!p) return;
  const a = document.createElement('a');
  a.download = `宅家相片-${p.title}-${p.stamp}.jpg`;
  a.href = p.url;
  a.click();
}
export function erasePrint(i: number) {
  const list = photos();
  if (!list[i]) return;
  list.splice(i, 1);
  flush();
}

let initial: T.Material | undefined;
export function pictureFrame(g: T.Group) {
  initial ??= basic(
    '#ffffff',
    paint(512, 288, (c, w, h) => {
      const grad = c.createLinearGradient(0, 0, 442, 291);
      grad.addColorStop(0, '#25434b');
      grad.addColorStop(1, '#467c72');
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#ffc087';
      c.lineWidth = 2;
      c.strokeRect(10, 10, w - 20, h - 20);
      c.fillStyle = '#edbe77';
      c.beginPath();
      c.arc(260, 124, 76, 0, Math.PI * 2);
      c.fill();
      for (let i = 0; i < 5; i++) {
        c.fillStyle = ['#b59a67', '#bb6740', '#b34438', '#873e3d', '#263442'][i];
        c.beginPath();
        c.moveTo(0, 237);
        for (let x = 0; x < 513; x += 4) c.lineTo(x, 168 + i * 15 + 12 * Math.cos(x * 0.022 + i) + 19 * Math.cos(x * 0.05 + 3 * i));
        c.lineTo(512, 288);
        c.lineTo(0, 288);
        c.fill();
      }
      c.textAlign = 'center';
      c.fillStyle = '#ffecc2';
      c.font = '600 15px sans-serif';
      c.fillText('1 2 0 7       /       柳   州', 256, 261);
    }),
  );
  box(g, initial, 0, 1.163, -0.018, 1.207, 0.676, 0.014).name = 'photoFrame';
}
const cache = new Map<number, T.MeshBasicMaterial>();
function frame(p: Print) {
  let m = cache.get(p.stamp);
  if (!m) {
    for (const [id, mat] of cache) if (!photos().some((o) => o.stamp === id)) {
        mat.map?.dispose();
        mat.dispose();
        cache.delete(id);
      }
    const tex = new T.TextureLoader().load(p.url, (image) => {
      const pic = image.image as HTMLImageElement;
      // Portraits keep their complete framing. Extend a muted copy under the matte.
      const ratio = pic.width / pic.height;
      if (Math.abs(ratio - 16 / 9) < 0.005) return;
      const page = document.createElement('canvas');
      page.width = 672;
      page.height = 378;
      const ctx = page.getContext('2d')!;
      const behind = Math.max(720 / pic.width, 426 / pic.height);
      const front = Math.min(672 / pic.width, 378 / pic.height);
      ctx.translate(336, 189);
      const draw = (k: number) => ctx.drawImage(pic, -(pic.width * k) / 2, -(pic.height * k) / 2, pic.width * k, pic.height * k);
      ctx.filter = 'blur(14px) brightness(.65)';
      draw(behind);
      ctx.filter = 'none';
      draw(front);
      image.image = page;
      image.needsUpdate = true;
    });
    tex.colorSpace = T.SRGBColorSpace;
    m = basic('#ffffff', tex);
    cache.set(p.stamp, m);
  }
  return m;
}
export function framedPhoto(g: T.Group) {
  const portrait = g.getObjectByName('photoFrame') as T.Mesh;
  let last = -1;
  let id = -1;
  return (time: number, u?: Use) => {
    const reelNow = photos();
    if (!reelNow.length) {
      if (initial && id !== -1) {
        portrait.material = initial;
        id = -1;
      }
      return;
    }
    const pinned = Math.max(
      0,
      reelNow.findIndex((p) => p.pinned),
    );
    const slide = (pinned + (u ? (u.spot.touches ?? Math.floor(u.elapsed / 5.71)) : 0)) % reelNow.length;
    if (slide === id && last === version) return;
    const next = frame(photos()[slide]);
    // Keep the previous print while the new JPEG is being decoded.
    if (!next.map?.image) return;
    last = version;
    id = slide;
    portrait.material = next;
  };
}
