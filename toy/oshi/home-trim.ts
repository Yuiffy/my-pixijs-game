import * as T from 'three';
import { swatches } from './home-catalogue';
import { weave } from './home-materials';
import { std } from './materials';

// Tag just the upholstery or enamel. Two copies of the same chair can have
// different finishes without tinting its wood, hardware or the adjacent chair.
const surfaces = new Map<T.MeshStandardMaterial, number>();
const variants = new Map<T.Material, T.MeshStandardMaterial[]>();
export function trim(hex: string, tone = 1, woven = false) {
  const m = std(hex);
  if (woven) {
    m.roughness = 0.94;
    m.userData.woven = true;
  }
  surfaces.set(m, tone);
  return m;
}
export function applyTrim(g: T.Group, tint: number) {
  if (!swatches[tint]) tint = 0;
  g.traverse((o) => {
    if (!(o instanceof T.Mesh)) return;
    const base = o.material;
    const slot = surfaces.get(base);
    if (slot === undefined) return;
    if (base.userData.woven && !base.map) base.map = weave();
    if (!tint) return;
    let pool = variants.get(base);
    if (!pool) {
      pool = [];
      variants.set(base, pool);
    }
    if (!pool[tint]) {
      const m = base.clone();
      m.color.set(swatches[tint][slot]);
      pool[tint] = m;
    }
    o.material = pool[tint];
  });
  return g;
}
