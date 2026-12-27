import type { StreetAudio } from './audio';
import type { Screen } from './screen-programs';

const progress = new WeakMap<Screen, { channel: number; time: number; serial: number }>();

// Punctuate the picture with short physical sounds. The room mixer already
// handles master volume, and the playback clock stops as the menu opens.
export function screenSound(a: StreetAudio, tv: Screen, near: number) {
  let old = progress.get(tv);
  if (!old) {
    old = { channel: -1, time: 0, serial: -1 };
    progress.set(tv, old);
  }
  const before = old.channel === tv.channel ? old.time : tv.time;
  const previous = old.serial;
  old.channel = tv.channel;
  old.serial = tv.console.serial;
  old.time = tv.time;
  if (!tv.audience.length || tv.pause || tv.kind === 'local' || near <= 0) return;
  const v = (tv.audience[0] === 'cookie' ? 1 : 0.41) * near;
  const due = (at: number) => before < at && tv.time >= at && tv.time - before < 0.33;
  const hit = (freq: number, end: number, span: number, intensity: number, delay = 0) => a.voice('sine', freq, end, span, intensity * v, -0.1, delay, 0.004);
  const rush = (freq: number, end: number, span: number, intensity: number, delay = 0) => a.voice('noise', freq, end, span, intensity * v, -0.1, delay, 0.011);
  if (tv.game) {
    if (previous === tv.console.serial) return;
    const { sound } = tv.console;
    if (sound === 'pick') hit(1088, 2041, 0.092, 0.039);
    if (sound === 'boost') rush(431, 2879, 0.29, 0.081);
    if (sound === 'bump') rush(1064, 229, 0.251, 0.117);
    if (sound === 'jump') hit(323, 907, 0.149, 0.042);
    if (sound === 'go') hit(988, 894, 0.2, 0.044);
    if (sound === 'win') rush(2180, 901, 0.341, 0.076);
    if (sound === 'fail') hit(205, 89, 0.26, 0.042);
  } else if (tv.kind === 'comedy') {
    if (due(5.37) || due(15.37)) rush(523, 2461, 0.394, 0.118);
    if (due(6.6) || due(16.6)) {
      hit(285, 68, 0.169, 0.077);
      rush(1025, 422, 0.107, 0.24);
    }
    if (due(17.05)) rush(1268, 241, 0.17, 0.16);
  } else if (tv.kind === 'drama') {
    if (due(5.83) || due(15.23)) {
      hit(246, 231, 0.727, 0.041);
      rush(1388, 403, 0.578, 0.076);
    }
    if (due(21.2)) rush(1821, 419, 0.47, 0.155);
  } else if (tv.kind === 'horror') {
    if (due(1.83) || due(3.78) || due(11.71) || due(26.26)) {
      hit(1544, 1218, 0.185, 0.031);
      hit(1427, 1206, 0.169, 0.026, 0.128);
    }
    if (due(7.16) || due(19.23)) {
      rush(1088, 96, 0.71, 0.213);
      hit(148, 58, 0.245, 0.089);
    }
  } else if (tv.kind === 'romance') {
    if (due(4.7) || due(13.1)) rush(2605, 927, 0.283, 0.087);
    if (due(9.23) || due(20.12)) {
      hit(632, 1344, 0.068, 0.022);
      rush(2121, 793, 0.092, 0.06);
    }
  }
}
