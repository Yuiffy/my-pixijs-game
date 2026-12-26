import type * as T from "three";

// Read only at the shutter or on an explicit album request. Both cameras
// expose to sRGB. WebGL and canvas store rows in the opposite order.
export function readPrint(renderer: T.WebGLRenderer, target: T.WebGLRenderTarget) {
  const { width, height } = target;
  const sheet = document.createElement("canvas");
  sheet.width = width;
  sheet.height = height;
  const c = sheet.getContext("2d")!;
  const image = c.createImageData(width, height);
  const pixels = new Uint8Array(image.data.buffer);
  renderer.readRenderTargetPixels(target, 0, 0, width, height, pixels);
  const stride = width * 4;
  const row = new Uint8Array(stride);
  for (let j = 0; j < Math.floor(height / 2); j++) {
    const top = j * stride;
    const bottom = (height - 1 - j) * stride;
    row.set(pixels.subarray(top, top + stride));
    pixels.copyWithin(top, bottom, bottom + stride);
    pixels.set(row, bottom);
  }
  c.putImageData(image, 0, 0);
  return sheet;
}
