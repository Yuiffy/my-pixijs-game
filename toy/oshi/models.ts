import { compact } from './mobile-profile';
import { binaryAsset } from './resources';
import type * as T from 'three';
import { GLTFLoader } from 'three/addons';
import type { Role } from './entity';

declare const assets: Record<string, string>;
const current = new Map<Role, Promise<void>>();
let decoderAvailable = Promise.resolve();
export const models = new Map<Role, T.Group>();

export async function decode(k: string) {
  // Three exposes the Meshopt decoder directly under addons/libs.
  // eslint-disable-next-line import/extensions
  const { MeshoptDecoder } = await import('three/addons/libs/meshopt_decoder.module.js');
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const { scene } = await loader.parseAsync(await binaryAsset(k), '');
  return scene;
}

// Coalesce a fast sequence of clicks on the same dossier. A failed decode can be retried on the next visit.
export function ensureModel(k: Role) {
  if (models.has(k)) return Promise.resolve();
  let job = current.get(k);
  if (!job) {
    const modelReady = compact ? decoderAvailable.then(() => decode(k)) : decode(k);
    job = modelReady
      .then((model) => {
        models.set(k, model);
      })
      .finally(() => {
        current.delete(k);
      });
    // Rapid pause/resume can overlap two different preload requests. A
    // failed request must not poison the next one or start a second decoder.
    if (compact) decoderAvailable = job.catch(() => undefined);
    current.set(k, job);
  }
  return job;
}
export const hasModel = (k: Role) => models.has(k);
export const missing = (ids: Role[]) => Array.from(new Set(ids)).filter((id) => !models.has(id));
export async function preload(ids: Role[], onLoaded?: (n: number) => void, active?: () => boolean) {
  const todo = missing(ids);
  let done = ids.length - todo.length;
  const one = async (k: Role) => {
    await ensureModel(k);
    done++;
    onLoaded?.(done);
  };
  if (!compact) {
    await Promise.all(todo.map(one));
    return;
  }
  // Yield between residents so WebKit can present loading progress. Resolve
  // the next task only after the previous decode releases its temporary data.
  await todo.reduce(async (previous, k) => {
    await previous;
    if (active && !active()) return;
    await one(k);
    if (done < ids.length) await new Promise<void>((resolve) => {
      window.setTimeout(resolve, 0);
    });
  }, Promise.resolve());
}
const faces = new Map<string, string>();
export function headshot(r: Role) {
  const existing = faces.get(r);
  if (existing) return existing;
  const uri = assets[`heads/${r}.webp`];
  if (!uri || !uri.startsWith('data:')) return uri || '';
  const bytes = atob(uri.slice(uri.indexOf(',') + 1));
  const buf = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) buf[i] = bytes.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([buf], { type: 'image/webp' }));
  faces.set(r, url);
  return url;
}
