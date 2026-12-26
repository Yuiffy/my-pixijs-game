import * as T from 'three';
import { electric, minibus } from './motor-pool';
import { decor } from './home-catalogue';

// Render real meshes once. No extra WebGL context, no embedded product images.
// The house stays paused behind the menu while the miniatures are filled in.
const cache = new Map<number, string>();
let queued = false;
export function showCards(renderer: T.WebGLRenderer, make: (id: number, tint?: number) => T.Group) {
  if (queued) return;
  const cards = Array.from(document.querySelectorAll<HTMLImageElement>('[data-item-art]'));
  const pending: number[] = [];
  for (const image of cards) {
    const id = Number(image.dataset.itemArt);
    if (cache.has(id)) image.src = cache.get(id)!;
    else if (!pending.includes(id)) pending.push(id);
  }
  if (!pending.length) return;
  const w = 176;
  const h = 152;
  const view = new T.Scene();
  const light = new T.DirectionalLight('#ffefdb', 2.32);
  light.position.set(3.5, 5.7, 3.82);
  const fill = new T.DirectionalLight('#b4ddff', 1.614);
  fill.position.set(-5, 2.5, -2);
  view.add(light, fill, new T.HemisphereLight('#fff9ee', '#e6c2a1', 1.587));
  const target = new T.WebGLRenderTarget(w, h, { samples: 2 });
  target.texture.colorSpace = T.SRGBColorSpace;
  const camera = new T.OrthographicCamera(-1, 1, h / w, -h / w, 0.02, 20);
  const pixels = new Uint8Array(w * h * 4);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const frame = ctx.createImageData(w, h);
  const color = new T.Color();
  const draw = (art: number) => {
    const id = art % 100;
    const tint = Math.trunc(art / 100);
    const spec = id === -1 ? { w: 0.83, h: 1.31, d: 1.82 } : id === -2 ? { w: 1.83, h: 1.97, d: 4.72 } : decor[id];
    const model = id === -1 ? electric(0) : id === -2 ? minibus() : make(id, tint);
    view.add(model);
    const y = 0.295;
    const pad = Math.max(spec.w * 0.912 + spec.d * 0.417, 0.89 * (spec.w * 0.42 + spec.d * 0.92) * y + spec.h);
    camera.position.set(3.12, 2.835 + spec.h * 0.5, 6.781);
    camera.lookAt(0, spec.h * 0.5, 0);
    camera.zoom = 1.391 / pad;
    camera.updateProjectionMatrix();
    const prev = renderer.getRenderTarget();
    const alpha = renderer.getClearAlpha();
    renderer.getClearColor(color);
    try {
      renderer.setRenderTarget(target);
      renderer.setClearColor(0, 0);
      renderer.render(view, camera);
      renderer.readRenderTargetPixels(target, 0, 0, w, h, pixels);
    } finally {
      renderer.setRenderTarget(prev);
      renderer.setClearColor(color, alpha);
      view.remove(model);
      model.traverse((o) => {
        if (o instanceof T.InstancedMesh) o.dispose();
      });
    }
    for (let i = 0; i < h; i++) frame.data.set(pixels.subarray(i * w * 4, (i + 1) * w * 4), (h - 1 - i) * w * 4);
    ctx.putImageData(frame, 0, 0);
    const src = canvas.toDataURL();
    cache.set(art, src);
    document.querySelectorAll<HTMLImageElement>(`[data-item-art="${art}"]`).forEach((o) => {
      o.src = src;
    });
  };
  const slice = () => {
    if (!document.querySelector('[data-item-art]')) {
      queued = false;
      target.dispose();
      return;
    }
    const till = performance.now() + 8;
    do {
      draw(pending.shift()!);
    } while (pending.length && performance.now() < till);
    if (pending.length) window.setTimeout(slice, 9);
    else {
      queued = false;
      target.dispose();
      showCards(renderer, make);
    }
  };
  queued = true;
  window.setTimeout(slice, 0);
}
