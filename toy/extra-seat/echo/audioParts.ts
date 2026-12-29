import { readPart } from "./partReader";

// Portable files carry Base64 strings. The ESA export addresses a complete
// MP3 in a chapter file, or a standalone score track starting at byte zero.
export type Clip = string | [url: string, start: number, length: number, size: number];

// Older decode jobs can settle after a newer download for the same URL.
// That failure belongs to the old generation, not to the replacement.
export class RetiredPartError extends Error {}

type Transfer = { controller: AbortController; data: Promise<ArrayBuffer> };
const maxCache = 3;

// Fetch is lazy. This module does nothing at import time on a file URL.
export function audioParts() {
  const inflight = new Map<string, Transfer>();
  const cache = new Map<string, ArrayBuffer>();
  const songs = new Map<string, ArrayBuffer>();
  const backoff = new Map<string, number>();
  const retried = new Set<string>();
  let received = 0;
  let attempts = 0;
  let misses = 0;

  async function download(url: string, size: number, signal: AbortSignal) {
    attempts++;
    const res = await readPart(url, { signal, credentials: "same-origin", cache: backoff.has(url) ? "reload" : "default" });
    if (!res.ok) throw new Error(`Voice pack HTTP ${res.status}`);
    const bytes = await res.arrayBuffer();
    if (bytes.byteLength !== size) throw new Error("Incomplete voice pack");
    received += bytes.byteLength;
    return bytes;
  }

  function part(url: string, size: number) {
    const song = songs.get(url);
    if (song) return Promise.resolve(song);
    const cached = cache.get(url);
    if (cached) {
      cache.delete(url);
      cache.set(url, cached);
      return Promise.resolve(cached);
    }
    const shared = inflight.get(url);
    if (shared) return shared.data;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 9000);
    const data = download(url, size, controller.signal)
      .then(bytes => {
        if (inflight.get(url)?.controller === controller) {
          // Keeping seven compressed score files costs less than one
          // decoded loop. Revisiting the scene then needs no network.
          if (url.endsWith(".mp3")) songs.set(url, bytes);
          else {
            cache.set(url, bytes);
            if (cache.size > maxCache) cache.delete(cache.keys().next().value!);
          }
          backoff.delete(url);
        }
        return bytes;
      })
      .catch(err => {
        if (inflight.get(url)?.controller === controller) {
          misses++;
          backoff.set(url, performance.now() + 3000);
        }
        throw err;
      })
      .finally(() => {
        if (inflight.get(url)?.controller === controller) inflight.delete(url);
        window.clearTimeout(timeout);
      });
    inflight.set(url, { controller, data });
    return data;
  }
  return {
    blocked: (clip: Clip) => Array.isArray(clip) && (backoff.get(clip[0]) ?? 0) > performance.now(),
    decode(ctx: AudioContext, clip: Clip): Promise<AudioBuffer> {
      if (typeof clip === "string") {
        // The offline player never fetches file:// URLs.
        try {
          const text = atob(clip);
          const bytes = new Uint8Array(text.length);
          for (let i = 0; i < bytes.length; i++) bytes[i] = text.charCodeAt(i);
          return ctx.decodeAudioData(bytes.buffer);
        } catch (error) {
          return Promise.reject(error);
        }
      }
      const [url, start, length, size] = clip;
      return part(url, size).then(bytes => {
        if (start < 0 || length <= 0 || bytes.byteLength !== size || start + length > size) {
          throw new Error("Invalid voice pack range");
        }
        // decodeAudioData detaches its input. Neighbours still need the pack.
        return ctx.decodeAudioData(bytes.slice(start, start + length)).catch(error => {
          // A proxy can deliver a same-size but undecodable response. Evict
          // that exact generation once, not a later download or another cue.
          const source = url.endsWith(".mp3") ? songs : cache;
          if (source.get(url) !== bytes) throw new RetiredPartError();
          if (!retried.has(url)) {
            source.delete(url);
            retried.add(url);
            misses++;
            backoff.set(url, performance.now() + 3000);
          }
          throw error;
        });
      });
    },
    release() {
      for (const job of inflight.values()) job.controller.abort();
      inflight.clear();
      cache.clear();
      songs.clear();
      backoff.clear();
      retried.clear();
    },
    stats: () => ({
      attempts,
      received,
      misses,
      cached: cache.size,
      tracks: songs.size,
      loading: inflight.size,
    }),
  };
}
