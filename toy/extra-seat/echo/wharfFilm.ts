import * as T from "three";
import { brush, random, sheet } from "./dateReelPaint";
import { harbour } from "./wharfFilmHarbour";
import { handover } from "./wharfFilmBowl";
import { evening } from "./wharfFilmBench";
import { passingShadow } from "./wharfFilmShadow";
import type { WharfShadow } from "./wharf";

const width = 1280;
const height = 720;
const rate = 12;
const total = rate * 24;
const arrive = Math.round(total * 0.36);
const seated = Math.round(total * 0.66);

function* emulsion() {
  const grain = sheet(704, 398);
  const dust = random(2014);
  const bits = grain.createImageData(grain.canvas.width, grain.canvas.height);
  const batch = grain.canvas.width * 4 * 50;
  for (let i = 0; i < bits.data.length; i += 4) {
    if (i && i % batch === 0) yield;
    const tone = dust() < 0.5 ? 19 : 255;
    bits.data[i] = tone;
    bits.data[i + 1] = tone;
    bits.data[i + 2] = tone;
    bits.data[i + 3] = dust() * 32;
  }
  grain.putImageData(bits, 0, 0);
  return grain.canvas;
}

// 《过江》. Register the bowl on the last frame at the stall at (767,390).
// The following shot starts on the same bowl in an adult's hands. Rewinding
// or rejoining the film needs no simulation of the intervening frames.
export function* wharfFilm() {
  // Two independent seeds. Pair a few rows of grain with each piece of
  // scenery so even a sprint from the dock entrance leaves time to finish.
  const scenery = harbour();
  const dust = emulsion();
  let background = scenery.next();
  let noise = dust.next();
  while (!background.done || !noise.done) {
    yield;
    if (!background.done) background = scenery.next();
    if (!noise.done) noise = dust.next();
  }
  yield;
  const { arrive: approach, river } = background.value;
  const grain = noise.value;
  const c = sheet(width, height);
  const map = new T.CanvasTexture(c.canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.minFilter = T.LinearFilter;
  map.generateMipmaps = false;
  const { box, oval, glow } = brush(c);
  const edge = c.createRadialGradient(640, 346, 190, 640, 346, 766);
  edge.addColorStop(0, "#30182c00");
  edge.addColorStop(0.64, "#24193612");
  edge.addColorStop(1, "#24152d99");
  let previous = -1;
  let gate = -1;
  const frame = (progress: number, time: number, shadow?: WharfShadow) => {
    const index = Math.max(0, Math.min(total - 1, Math.floor(total * progress)));
    const tick = Math.floor(time * rate);
    if (gate === tick && Math.abs(previous - index) < 2 && previous >= 0) return;
    gate = tick;
    previous = index;
    const r = random(19805 + tick * 86011);
    c.save();
    c.translate(-3.2 + r() * 1.9, -1.9 + r() * 1.1);
    c.scale(1.004, 1.004);
    c.lineJoin = "round";
    c.lineCap = "round";
    if (index < arrive) approach(c, index / rate);
    else if (index < seated) handover(c, (index - arrive) / rate, river);
    else evening(c, (index - seated) / rate, river, shadow);
    c.restore();
    const flare = 1 - Math.abs(index - arrive) / 4;
    if (flare > 0) {
      c.save();
      c.globalAlpha = flare * 0.71;
      glow(1290, 449, 908, "#ff9144bd");
      glow(1270, 181, 589, "#ffe899a2");
      c.restore();
    }
    if (shadow) passingShadow(c, shadow);
    c.drawImage(grain, -118 * r(), -68 * r(), 1408, 796);
    box(edge, 0, 0, width, height);
    for (let j = 0; j < 31; j++) {
      const x = r() * width;
      const y = r() * height;
      oval(j % 3 ? "#ffeab980" : "#44334398", x, y, 0.36 + 1.06 * r(), 0.51 + 1.91 * r());
    }
    if (tick % 31 < 3) box("#fff1b351", 176 + (Math.floor(tick / 31) % 6) * 181 + r(), 0, 1.23, height);
    c.save();
    c.globalAlpha = 0.028 * r();
    box("#fff1ab", 0, 0, width, height);
    c.restore();
    map.needsUpdate = true;
  };
  frame(0, 0);
  return { map, frame };
}
