import type { mall } from './mall';
import { basic, texture } from './materials';

type Face = Parameters<typeof mall>[1];
// One 3x3 sheet. Use the same three draw batches along the street, including
// under the lower mobile texture budget. Keep the UVs clear of the gutters.
const finishes = new WeakMap<Face, ReturnType<typeof makeFinish>>();
function makeFinish(quad: Face) {
  const sheet = texture('surface59.png');
  const trim = basic('#e0e5e9', sheet);
  const glass = basic('#ffffff', sheet);
  glass.color.setRGB(2.12, 1.63, 1.16);
  const ink = basic('#ffffff', sheet);
  ink.color.setRGB(3.39, 2.03, 1.02);
  const night = basic('#ffe1b8', sheet);
  return (
    tile: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    yaw: number,
    cropX = 1,
    cropY = 1,
    startX = (1 - cropX) * 0.5,
    startY = (1 - cropY) * 0.5,
  ) => {
    const border = 0.015;
    const stride = (1 - 2 * border) / 3;
    const ox = ((tile % 3) + border) / 3 + startX * stride;
    const oy = (2 - Math.floor(tile / 3) + border) / 3 + startY * stride;
    const m = tile === 0 ? ink : tile === 7 ? glass : tile === 3 ? night : trim;
    quad(m, x, y, z, w, h, yaw, stride * cropX, stride * cropY, ox, oy);
  };
}
export function streetFinish(quad: Face) {
  let draw = finishes.get(quad);
  if (!draw) {
    draw = makeFinish(quad);
    finishes.set(quad, draw);
  }
  return draw;
}
