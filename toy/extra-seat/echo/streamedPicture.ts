import { readPart } from "./partReader";
import * as T from "three";

declare const quickView: Record<string, string> | undefined;
type Layer = [url: string, offset: number, length: number, total: number, id: string];
export type SurfaceRef = string | Layer;

// Match a web asset by its original content ID, including in packed maps.
// Never show a placeholder over a valid picture supplied at the station.
export function smallPicture(src: SurfaceRef) {
  if (typeof quickView === "undefined") return undefined;
  const id = Array.isArray(src) ? src[4] : /\/([a-f0-9]{24})\.(?:jpg|webp)$/.exec(src)?.[1];
  const data = id && quickView[id];
  return data ? `data:image/jpeg;base64,${data}` : undefined;
}

const firstPass = new Set<() => void>();
const retry = new Set<() => void>();
// Finish fetching the first line before saturating a connection with
// normal/roughness maps. Diffuse images are queued first by art.ts.
export function startSurfaces() {
  if (!firstPass.size) return;
  for (const request of firstPass) request();
  firstPass.clear();
}
export function retrySurfaces() {
  for (const request of retry) request();
  retry.clear();
}

const layers = new Map<string, Promise<Blob>>();
async function part([url, offset, length, total]: Layer) {
  let pending = layers.get(url);
  if (!pending) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 16000);
    pending = readPart(url, { signal: controller.signal }).then(response => {
      if (!response.ok) throw new Error(`Surface HTTP ${response.status}`);
      return response.blob();
    }).finally(() => {
      layers.delete(url);
      window.clearTimeout(timer);
    });
    layers.set(url, pending);
  }
  const batch = await pending;
  if (batch.size !== total || offset < 0 || length <= 0 || offset + length > total) throw new Error("Incomplete surface batch");
  return URL.createObjectURL(batch.slice(offset, offset + length, "image/jpeg"));
}

const images = new T.ImageLoader();
const repeats = new WeakMap<T.Texture, Map<string, T.Texture>>();
// One Texture object per surface even when the full-size image arrives
// after the material has been compiled, or a failed layer recovers.
export function streamedPicture(src: SurfaceRef, surface: "defer" | "immediate" | false = false, alternate?: string) {
  const texture = new T.Texture();
  function show(image: HTMLImageElement) {
    const old = texture.image;
    if (old && (old.width !== image.width || old.height !== image.height)) {
      // WebGL2 immutable storage cannot grow in place. All repeats share
      // one source, so retire every reference before uploading a larger mip.
      repeats.get(texture)?.forEach(variant => variant.dispose());
      texture.dispose();
    }
    texture.image = image;
    texture.needsUpdate = true;
    repeats.get(texture)?.forEach(variant => { variant.needsUpdate = true; });
  }
  function placeholder(data: string) {
    images.load(data, image => { if (!texture.image) show(image); });
  }
  const request = () => {
    if (Array.isArray(src)) {
      part(src).then(url => {
        images.load(url, image => {
          show(image);
          URL.revokeObjectURL(url);
        }, undefined, () => {
          URL.revokeObjectURL(url);
          retry.add(request);
        });
      }).catch(() => { retry.add(request); });
      return;
    }
    images.load(src, show, undefined, () => {
      if (alternate && alternate !== src) {
        const backup = smallPicture(alternate);
        if (backup) placeholder(backup);
        images.load(alternate, show);
      }
      if (surface && !src.startsWith("data:")) retry.add(request);
    });
  };
  const small = smallPicture(src);
  if (small) placeholder(small);
  if (surface === "defer" && small) firstPass.add(request);
  else request();
  return texture;
}

// These exact repeat settings are shared by the rental, terrace, city
// and portrait studio. One decoded surface survives a change of district.
// releaseRoom still disposes the GPU allocation, which Three can upload
// again when another material uses the same Texture.
declare const scans: Record<string, SurfaceRef>;
const surfaces = new Map<string, T.Texture>();
export function buildingSurface(key: string, defer = true) {
  const existing = surfaces.get(key);
  if (existing) return existing;
  const ref = typeof scans === "undefined" ? `../maps/${key}` : scans[key];
  const map = ref ? streamedPicture(ref, defer ? "defer" : "immediate") : new T.Texture();
  map.wrapS = T.RepeatWrapping;
  map.wrapT = T.RepeatWrapping;
  map.anisotropy = 4;
  map.colorSpace = T.NoColorSpace;
  if (!ref) {
    const pixel = document.createElement("canvas");
    pixel.width = 1;
    pixel.height = 1;
    const ctx = pixel.getContext("2d")!;
    ctx.fillStyle = key.includes("_nor_") ? "#8080ff" : "#808080";
    ctx.fillRect(0, 0, 1, 1);
    map.image = pixel;
    map.needsUpdate = true;
  }
  surfaces.set(key, map);
  return map;
}

// A train window pans through the atlas. The same source can be seen
// through an unmoving window in another room. Keep their UVs independent.
function viewOf(base: T.Texture, repeat: string) {
  const group = repeats.get(base) ?? new Map<string, T.Texture>();
  if (!group.has(repeat)) {
    const variant = new T.Texture();
    variant.source = base.source;
    variant.wrapS = base.wrapS;
    variant.wrapT = base.wrapT;
    variant.anisotropy = base.anisotropy;
    variant.colorSpace = base.colorSpace;
    if (variant.image) variant.needsUpdate = true;
    group.set(repeat, variant);
    repeats.set(base, group);
  }
  return group.get(repeat)!;
}

export function rentalSurface(key: string, u: number, v: number) {
  const base = buildingSurface(key);
  if (u === 1 && v === 1) return base;
  const variant = viewOf(base, `${u}/${v}`);
  variant.repeat.set(u, v);
  return variant;
}

// Windows also appear outside the main simulation loop, for example
// in the wardrobe. Start these requests without waiting on the 3D map.
const skylines = new Map<string, T.Texture>();
export function skylineTexture(key: string, crop?: "carriage" | "tea") {
  let base = skylines.get(key);
  if (!base) {
    const ref = typeof scans === "undefined" ? `panoramas/${key}` : scans[key];
    base = streamedPicture(ref, "immediate");
    base.colorSpace = T.SRGBColorSpace;
    base.anisotropy = 4;
    skylines.set(key, base);
  }
  return crop ? viewOf(base, crop) : base;
}
