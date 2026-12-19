// The room has its own navigation cells and occupies no city space.
// One game metre in here represents roughly three centimetres on the desk.
export const origin = 512;
export const little = (x: number, z: number, y = 0) => ({ x: x + origin, z, y });
export const tiny = (x: number) => x > origin - 150;
export const bedside = little(-41, 1, 9);
export const start = little(3, 39);
export const rug = little(-2, 9);
export const microphone = little(44, -32, 18);
export const keys = 'SUI'.split('');
export const rows = ['1234567890-=', 'QWERTYUIOP[]', "ASDFGHJKL;'", 'ZXCVBNM,./'];
export const caps = rows.flatMap((s, i) => s.split('').map((letter, j) => ({ ...little(3 + i * 0.49 + j * 1.94, -35.2 + i * 2.04, 18.23), letter })),);
export const codes = keys.map((k) => caps.find((c) => c.letter === k)!);
export const stairs = [
  { x: -13, z: 30, y: 0, dx: -1, dz: 0, width: 5.5, name: '书脊' },
  { x: -27, z: 26, y: 4.5, dx: 0, dz: -1, width: 4.8, name: '登床铺' },
  { x: -24, z: -5, y: 9, dx: 1, dz: 0, width: 3.82, name: '耳机线' },
  { x: -8, z: -9, y: 13.5, dx: 0, dz: -1, width: 3.82, name: '耳机线' },
];
export const approach = [little(-12.65, 30), little(-27, 30, 4.5), little(-27, 13, 9), bedside];
export const cross = [little(-25, -5, 9), little(-8, -5, 13.5), little(-8, -22, 18)];
// Eight tuned bars bridge the open gap between the foot of the pillow and the desk.
export const musicStart = little(-39.58, -23.15, 9);
export const bars = Array.from({ length: 8 }, (_, i) => ({
  ...little(
    musicStart.x - origin + (i + 1) * 2.9 + (i === 7 ? 1.13 : 0),
    musicStart.z,
    9 + (i + 1) * 1.125 + (i === 7 ? 0.065 : 0),
  ),
  width: i === 7 ? 4.98 : 2.72,
  depth: 5.54 - i * 0.12,
}));
export const tea = little(33, -27, 18);
export const checkpoint = [start, little(-27, 12, 9), little(-8, -6, 13.5), little(-8, -24, 18)];
export const parts: { x: number; z: number; y: number; w: number; h: number; d: number; type: string }[] = [];
function block(x: number, z: number, w: number, d: number, y: number, h: number, type = 'toy') {
  parts.push({ ...little(x, z, y), w, d, h, type });
}
for (const s of [-1, 1]) {
  block(s * 56.6, 0, 1.4, 108, 0, 78);
  block(0, s * 52.6, 115, 1.4, 0, 78);
}
// Bed, two books and a shoe box. There is room to walk underneath the bed.
block(-38, -3, 28, 34, 6.5, 2.5, 'slab');
for (const x of [-50, -26]) for (const z of [-18, 12]) block(x, z, 2.1, 2.1, 0, 6.5);
block(-38.7, -14.2, 18.7, 7.1, 9, 2.35);
block(-27.5, 30, 5, 8, 0, 4.5, 'slab');
block(-8, -5, 8, 8, 0, 13.5, 'slab');
block(musicStart.x - origin, -22.94, 2.98, 6.47, 8.3, 0.7, 'slab');
for (const q of bars) block(q.x - origin, q.z, q.width, q.depth, q.y - 0.73, 0.73, 'slab');
for (const i of [0, 3, 7]) {
  const q = bars[i];
  for (const side of [-1, 1]) block(q.x - origin, q.z + side * 1.97, 0.64, 0.64, 0, q.y - 0.73);
}
// Desk and the real hazards on its surface.
block(19, -35, 68, 28, 16.4, 1.6, 'slab');
for (const x of [-13, 51]) for (const z of [-47, -23]) block(x, z, 1.46, 1.64, 0, 16.4);
block(14.3, -32.12, 25.86, 8.29, 18, 0.23, 'slab');
block(13.2, -44, 15, 5.4, 18, 0.29, 'slab');
block(13.2, -44, 3.2, 1.51, 18.29, 7.2);
block(13.2, -44.6, 44, 1.37, 25, 22);
block(-12, -34, 5.8, 15.8, 18, 17);
block(36.7, -28.14, 5.31, 5.19, 18, 9.67);
block(45.8, -36, 3.4, 3.61, 18, 10);
block(36, -6.5, 14, 11.5, 0, 16.5);
block(42, 28, 19, 21, 0, 26);
block(19, 40, 10, 14, 0, 7);
block(-39, 37, 12, 11, 0, 15);
block(-13, -1.5, 4, 2, 0, 5.6);
block(17, -11, 6.3, 6.3, 0, 10.3);
for (const s of stairs) {
  for (let i = 0; i < 30; i++) {
    const x = s.x + (i + 0.5) * 0.4 * s.dx;
    const z = s.z + (i + 0.5) * 0.4 * s.dz;
    block(x, z, s.dx ? 0.4 : s.width, s.dx ? s.width : 0.4, s.y, (i + 1) * 0.15, 'stair');
  }
}
export function bedroomName(x: number, z: number, y: number) {
  if (y > 8.6 && z > musicStart.z - 3.3 && z < musicStart.z + 3.15 && x > musicStart.x - 1.5 && x < bars[7].x + 1.6) return '八音盒';
  if (y > 16.3) return x - origin > 30 ? '奶茶海岸' : x - origin > 1 ? '键盘阵列' : '风扇口';
  if (y > 9.35) return '耳机线桥';
  if (y > 8.4) return '枕边高地';
  if (z < -20) return '电脑桌下';
  if (x - origin < -23) return '床底';
  return y > 0.2 ? '书脊斜坡' : '地毯原野';
}
