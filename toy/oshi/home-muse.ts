import { type Role, names } from './entity';
import { headshot } from './models';
import { basic, paint } from './materials';
import { addPrint } from './home-album';

const pigments = [
  ['#ffe2b1', '#b25435', '#76322e', '#fffcdf'],
  ['#b8dbce', '#206066', '#133a49', '#f9efce'],
  ['#eccdda', '#995384', '#46254c', '#fff1e4'],
];
const { PI: pi } = Math;
// The existing cut-out of the actual guest becomes the central layer of
// the print. Both the easel and the album use the same finished canvas.
function lino(role: Role, which: number) {
  const c = palette(which);
  const texture = paint(448, 392, (ctx, w, h) => {
    ctx.fillStyle = '#fff4da';
    ctx.fillRect(0, 0, w, h);
  }, true);
  const entry = {
    material: basic('#ffffff', texture),
    canvas: texture.image as HTMLCanvasElement,
    ready: false,
    failed: false,
  };
  const face = new Image();
  face.onload = () => {
    const ctx = entry.canvas.getContext('2d')!;
    const {
      colors: [light, mid, ink, ivory],
    } = c;
    ctx.save();
    ctx.beginPath();
    ctx.rect(16, 16, 416, 360);
    ctx.clip();
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, 448, 392);
    ctx.fillStyle = ivory;
    ctx.beginPath();
    ctx.arc(297, 130, 140, 0, 2 * pi);
    ctx.fill();
    ctx.fillStyle = mid;
    for (let j = 0; j < 6; j++) {
      ctx.save();
      ctx.translate(j % 2 ? 436 : 12, 332 - 17 * j);
      ctx.rotate((j % 2 ? -1 : 1) * (0.14 + 0.213 * j));
      ctx.beginPath();
      ctx.ellipse(0, -61, 18, 78, 0, 0, 2 * pi);
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 0.67;
    for (let i = 0; i < 37; i++) {
      const x = (Math.sin(13 * i) * 0.45 + 0.5) * 418;
      const y = (Math.cos(9.7 * i) * 0.45 + 0.5) * 368;
      ctx.fillStyle = i % 2 ? ink : ivory;
      ctx.beginPath();
      ctx.arc(x, y, 2 + (i % 3) * 0.97, 0, 2 * pi);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const w = 340;
    const h = Math.min(370, (w * face.height) / face.width);
    ctx.shadowColor = ivory;
    ctx.shadowBlur = 9;
    ctx.drawImage(face, 54, 350 - h, w, h);
    ctx.shadowBlur = 0;
    // Print in four pigments on warm paper. A tiny dither and fine contour
    // separate the image from the smooth, lit headshot in the resident menu.
    try {
      const patch = ctx.getImageData(16, 16, 416, 360);
      const pixels = patch.data;
      for (let y = 0; y < 360; y++) for (let x = 0; x < 416; x++) {
          const i = (y * 416 + x) * 4;
          const lum = pixels[i] * 0.254 + pixels[i + 1] * 0.667 + pixels[i + 2] * 0.079;
          const grain = (((x * 179 + y * 73 + x * y * 89) % 151) / 151 - 0.5) * 14;
          const v = lum + grain;
          const tone = v < 71 ? 0 : v < 138 ? 1 : v < 197 ? 2 : 3;
          for (let n = 0; n < 3; n++) pixels[i + n] = Math.min(255, c.rgb[tone][n] * 0.684 + pixels[i + n] * 0.316 + grain * 0.59);
        }
      ctx.putImageData(patch, 16, 16);
    } catch {
      // Unreadable textures cannot safely be uploaded to WebGL either.
      ctx.restore();
      entry.failed = true;
      return;
    }
    ctx.fillStyle = ink;
    ctx.fillRect(16, 326, 416, 55);
    ctx.fillStyle = ivory;
    ctx.font = '600 26px "Microsoft YaHei", sans-serif';
    ctx.fillText(names[role], 39, 360, 262);
    ctx.font = 'italic 21px Georgia,serif';
    ctx.fillText(`No. 0${which + 1}`, 349, 359);
    ctx.restore();
    texture.needsUpdate = true;
    entry.ready = true;
  };
  face.onerror = () => {
    entry.failed = true;
  };
  face.src = headshot(role);
  return entry;
}
function palette(variant: number) {
  const colors = pigments[variant % 3];
  const rgb = [colors[2], colors[1], colors[0], colors[3]].map((hex) => [1, 3, 5].map((x) => parseInt(hex.slice(x, x + 2), 16)),);
  return { colors, rgb };
}
const prints = new Map<string, ReturnType<typeof lino>>();
export function drawing(r: Role, edition: number) {
  const ix = edition % 3;
  const key = `${r}/${ix}`;
  if (!prints.has(key)) {
    if (prints.size >= 8) {
      const [id, p] = prints.entries().next().value!;
      p.material.map?.dispose();
      p.material.dispose();
      prints.delete(id);
    }
    prints.set(key, lino(r, ix));
  }
  return prints.get(key)!;
}
export function collect(r: Role, edition: number) {
  const card = drawing(r, edition);
  if (!card.ready) return;
  const page = document.createElement('canvas');
  page.width = 896;
  page.height = 504;
  const ctx = page.getContext('2d')!;
  const [paper, mid, ink, ivory] = pigments[edition % 3];
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 896, 504);
  ctx.fillStyle = ink;
  ctx.fillRect(0, 0, 372, 504);
  ctx.fillStyle = ivory;
  ctx.font = 'italic 30px Georgia,serif';
  ctx.fillText('Liujiang  /  1207', 43, 94);
  ctx.fillRect(46, 141, 62, 3);
  ctx.font = '700 48px "Microsoft YaHei",sans-serif';
  ctx.fillText(names[r], 43, 253, 295);
  ctx.font = '500 21px "Microsoft YaHei",sans-serif';
  ctx.fillText('柳 江  ·  肖 像 习 作', 46, 309);
  ctx.font = 'italic 26px Georgia,serif';
  ctx.fillText(`No. 0${(edition % 3) + 1}`, 46, 440);
  ctx.shadowBlur = 12;
  ctx.shadowColor = mid;
  ctx.shadowOffsetY = 6;
  ctx.translate(630, 252);
  ctx.rotate(-0.057);
  ctx.drawImage(card.canvas, -224, -196);
  return addPrint(page, `${names[r]} · 肖像习作`);
}
export function elapsedPaint(t: number, event: number, count: number) {
  return count % 2 ? 10.962 : Math.min(11.3, count ? t - event : t);
}
