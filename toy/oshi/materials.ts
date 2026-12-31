import { compact, paintScale } from './mobile-profile';
import { external, resource } from './resources';
import * as T from 'three';

declare const assets: Record<string, string>;
const pi = Math.PI;
export const loader = new T.TextureLoader();
// Three can reuse one uploaded image for several materials with different UV
// transforms. Give every caller its own sampler, even when the image is still
// in flight. An unfinished texture must stay at version zero until it loads.
const images = new Map<string, { base: T.Texture; waiting: T.Texture[] }>();
function source(file: string) {
  const existing = images.get(file);
  if (existing) return existing;
  const waiting: T.Texture[] = [];
  const base = loader.load(
    resource(file),
    () => {
      for (const t of waiting) t.needsUpdate = true;
      waiting.length = 0;
    },
    undefined,
    () => images.delete(file),
  );
  const entry = { base, waiting };
  images.set(file, entry);
  return entry;
}
// Keep the offline warm-up. Web clients only request textures in use.
for (const f of Object.keys(assets)) if (!external(f) && (f.endsWith('_1k.jpg') || f === 'river.png')) source(f);
export function texture(file: string, color = true) {
  const { base, waiting } = source(file);
  const t = new T.Texture();
  t.source = base.source;
  if (base.image) t.needsUpdate = true;
  else waiting.push(t);
  if (color) t.colorSpace = T.SRGBColorSpace;
  t.wrapT = T.RepeatWrapping;
  t.wrapS = t.wrapT;
  t.anisotropy = 4;
  return t;
}
export function paint(
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D, w: number, h: number) => void,
  rawPixels = false,
) {
  const a = document.createElement('canvas');
  const scale = rawPixels ? 1 : paintScale(w, h);
  a.width = Math.max(1, Math.round(w * scale));
  a.height = Math.max(1, Math.round(h * scale));
  // These drawings are read back as static WebGL textures, never displayed
  // as 2D canvases. Avoid a GPU round trip for the large desktop atlases.
  const ctx = a.getContext('2d', { willReadFrequently: !compact });
  if (!ctx) throw new Error('画布内存不足，请关闭其他网页后重新打开');
  if (scale !== 1) ctx.scale(a.width / w, a.height / h);
  draw(ctx, w, h);
  const t = new T.CanvasTexture(a);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
export function sign(text: string, color: string, bg: string, w = 1024, h = 192) {
  return paint(w, h, (c, W, H) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, W, H);
    c.strokeStyle = color;
    c.lineWidth = 4;
    c.strokeRect(8, 8, W - 16, H - 16);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = color;
    c.shadowColor = color;
    c.shadowBlur = compact ? 2 : 14;
    c.font = `900 ${Math.floor(H * 0.65)}px Microsoft YaHei, sans-serif`;
    c.fillText(text, W * 0.5, H * 0.52, W * 0.89);
  });
}
export const basic = (color: string, map?: T.Texture) => new T.MeshBasicMaterial({ color, map: map || null });
export const std = (color: string) => new T.MeshStandardMaterial({ color, roughness: 0.61 });
export const boxGeo = new T.BoxGeometry();
export function box(
  parent: T.Object3D,
  mat: T.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) {
  const mesh = new T.Mesh(boxGeo, mat);
  mesh.position.set(x, y, z);
  mesh.scale.set(w, h, d);
  parent.add(mesh);
  return mesh;
}
export function gradient() {
  return paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'white');
    g.addColorStop(0.24, '#ffffff65');
    g.addColorStop(0.65, '#ffffff13');
    g.addColorStop(1, '#ffffff00');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
}
export const soft = gradient();
export function blob(parent: T.Object3D, color: string, w: number, d: number, opacity: number, add = false) {
  const m = new T.Mesh(
    new T.PlaneGeometry(w, d),
    new T.MeshBasicMaterial({
      color,
      map: soft,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: add ? T.AdditiveBlending : T.NormalBlending,
    }),
  );
  m.rotation.x = -pi / 2;
  parent.add(m);
  return m;
}
