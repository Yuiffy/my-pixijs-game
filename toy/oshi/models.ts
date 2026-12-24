import type * as T from 'three';
import { GLTFLoader } from 'three/addons';
import type { Role } from './entity';

declare const assets: Record<string, string>;
const current = new Map<Role, Promise<void>>();
export const models = new Map<Role, T.Group>();

export async function decode(k: string) {
  // Three exposes the Meshopt decoder directly under addons/libs.
  // eslint-disable-next-line import/extensions
  const { MeshoptDecoder } = await import('three/addons/libs/meshopt_decoder.module.js');
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  if (!assets[k]) throw new Error(`缺少模型 ${k}`);
  const s = atob(assets[k]);
  const buf = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) buf[i] = s.charCodeAt(i);
  const { scene } = await loader.parseAsync(buf.buffer, '');
  return scene;
}

// Coalesce a fast sequence of clicks on the same dossier. No request leaves
// the offline document. A failed decode can be retried on the next visit.
export function ensureModel(k: Role) {
  if (models.has(k)) return Promise.resolve();
  let job = current.get(k);
  if (!job) {
    job = decode(k)
      .then((model) => {
        models.set(k, model);
      })
      .finally(() => {
        current.delete(k);
      });
    current.set(k, job);
  }
  return job;
}
export const hasModel = (k: Role) => models.has(k);
export const missing = (ids: Role[]) => Array.from(new Set(ids)).filter((id) => !models.has(id));
export async function preload(ids: Role[], onLoaded?: (n: number) => void) {
  const todo = missing(ids);
  let done = ids.length - todo.length;
  await Promise.all(
    todo.map(async (k) => {
      await ensureModel(k);
      done++;
      onLoaded?.(done);
    }),
  );
}
const faces = new Map<string, string>();
export function headshot(r: Role) {
  const existing = faces.get(r);
  if (existing) return existing;
  const uri = assets[`heads/${r}.webp`];
  if (!uri) return '';
  const bytes = atob(uri.slice(uri.indexOf(',') + 1));
  const buf = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) buf[i] = bytes.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([buf], { type: 'image/webp' }));
  faces.set(r, url);
  return url;
}
