declare const assets: Record<string, string>;

// A web build supplies relative, content-addressed URLs. The offline build
// embeds binary assets as plain base64 and images as ready-to-use data URLs.
export const external = (key: string) => assets[key]?.startsWith('./assets/');
export async function binaryAsset(key: string): Promise<ArrayBuffer> {
  const source = assets[key];
  if (!source) throw new Error(`缺少资源 ${key}`);
  if (external(key)) {
    const response = await fetch(source);
    if (!response.ok) throw new Error(`${key} HTTP ${response.status}`);
    return response.arrayBuffer();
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
