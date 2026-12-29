import { compact } from './mobile-profile';

declare const assets: Record<string, string>;

// A web build supplies relative, content-addressed URLs. The offline build
// embeds binary assets as plain base64 and images as ready-to-use data URLs.
export const resource = (key: string) => (compact && assets[`compact/${key}`] ? assets[`compact/${key}`] : assets[key]);
export const external = (key: string) => assets[key]?.startsWith('./assets/');
export async function binaryAsset(key: string): Promise<ArrayBuffer> {
  const source = resource(key);
  if (!source) throw new Error(`缺少资源 ${key}`);
  if (external(key)) {
    const [url, clip] = source.split('#');
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${key} HTTP ${response.status}`);
    const bytes = await response.arrayBuffer();
    if (clip === undefined) return bytes;
    // Each call decodes just one complete MP3. Never pass the neighboring
    // speakers' bytes to decodeAudioData, which takes ownership of the buffer.
    const [start, end] = clip.split(':').map(Number);
    if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || start >= end || end > bytes.byteLength) {
      throw new Error(`语音数据不完整 ${key}`);
    }
    return bytes.slice(start, end);
  }
  // Decode large offline model packs directly into native byte buffers
  // where supported. The older path keeps existing browser compatibility.
  const bytesAPI = Uint8Array as typeof Uint8Array & { fromBase64?: (s: string) => { buffer: ArrayBuffer } };
  if (bytesAPI.fromBase64) return bytesAPI.fromBase64(source).buffer;
  const raw = atob(source);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes.buffer;
}
