import * as T from "three";
import { blocks, movable, panels, type Rect } from "./plan";

// The atlas is sampled in world space by the six shared floor/wall materials.
// A single channel avoids a full RGBA upload and per-object canvas blur passes.
const w = 1920;
  const h = 3584;
const radius = 17;
const dim = new Uint8Array(radius * radius + 1);
for (let i = 0; i < dim.length; i++) dim[i] = Math.round(255 - 70 * Math.exp(-i / 66) - 58 * Math.exp(-i / 5));
let map: T.DataTexture | undefined;
let last = 0;
const moving = new Set<Rect>([...panels, ...movable].map((v) => v.box));

function stamp(data: Uint8Array, b: Rect) {
  if (
    b.h < 0.1 ||
    moving.has(b) ||
    ["dateGate", "reunionDoor", "lobbyShutter", "sliding","carDoor"].includes(b.kind)
  ) return;
  const at = b.l >= 160 ? 2 : b.l >= 50 ? 1 : 0;
  const offsetX = at === 2 ? 190 : at === 1 ? 70 : -32;
  const offsetZ = at === 2 ? -80 : at === 1 ? -9 : -5;
  const x = (b.l - offsetX) * (at ? 19 : 12) + (at ? 768 : 0);
  const far = x + (b.r - b.l) * (at ? 19 : 12);
  const y = (b.n - offsetZ) * 19;
    const end = (b.s - offsetZ) * 19;
  const l = Math.max(0, Math.floor(x - radius));
    const r = Math.min(w, Math.ceil(far + radius));
  const n = Math.max(0, Math.floor(y - radius));
    const s = Math.min(h, Math.ceil(end + radius));
  for (let j = n; j < s; j++) {
    const dy = Math.max(0, y - j - 0.5, j + 0.5 - end);
    const row = (h - j - 1) * w;
    for (let i = l; i < r; i++) {
      const dx = Math.max(0, x - i - 0.5, i + 0.5 - far);
      const square = dx * dx + dy * dy;
      if (square > radius * radius) continue;
      data[row + i] = Math.min(
        data[row + i],
        square === 0 ? 68 : dim[Math.floor(square)],
      );
    }
  }
}
export function contacts() {
  if (!map) {
    map = new T.DataTexture(new Uint8Array(w * h).fill(255), w, h, T.RedFormat);
    map.magFilter = T.LinearFilter;
    map.minFilter = T.LinearMipmapLinearFilter;
    map.generateMipmaps = true;
  }
  if (last < blocks.length) {
    for (; last < blocks.length; last++) stamp(map.image.data as Uint8Array, blocks[last]);
    map.needsUpdate = true;
  }
  return map;
}
