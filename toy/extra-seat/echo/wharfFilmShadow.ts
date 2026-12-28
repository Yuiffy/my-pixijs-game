import { brush, type Page } from "./dateReelPaint";
import { glide } from "./wharfFilmHarbour";
import type { WharfShadow } from "./wharf";

// The silhouette interrupts the lamp, independent of the camera moves
// inside the old film. A crouch drops it below the lower hem of the sheet.
export function passingShadow(c: Page, v: WharfShadow) {
  if (!v.zoom || v.top > 1.02 || v.x < -0.18 || v.x > 1.18 || v.seat > 0.42) return;
  c.save();
  c.translate(c.canvas.width * v.x, c.canvas.height * v.top);
  const k = (v.zoom * c.canvas.width) / 4800;
  c.scale(k, k);
  c.globalAlpha = 0.74 * (1 - glide(v.seat, 0.03, 0.42));
  c.fillStyle = "#100e1d";
  c.beginPath();
  c.moveTo(-156, 384);
  c.quadraticCurveTo(-149, 191, -124, 170);
  c.lineTo(-47, 139);
  c.lineTo(-35, 112);
  c.lineTo(-46, 91);
  c.bezierCurveTo(-60, 85, -65, 60, -54, 63);
  c.quadraticCurveTo(-62, 20, -32, 10);
  c.lineTo(-39, 3);
  c.lineTo(-23, 6);
  c.quadraticCurveTo(9, -8, 28, 7);
  c.lineTo(47, 3);
  c.lineTo(41, 13);
  c.quadraticCurveTo(63, 32, 53, 64);
  c.bezierCurveTo(66, 57, 59, 87, 46, 91);
  c.lineTo(37, 113);
  c.lineTo(44, 138);
  c.lineTo(117, 166);
  c.quadraticCurveTo(155, 183, 159, 384);
  c.fill();
  c.restore();
}

// Same chipped red stool as the first row, but on the opposite bank.
// Plant both soles on the boards, bend the knees and let the head
// straighten a moment after the hips settle.
export function seatedShadow(c: Page, v: WharfShadow, t: number) {
  const { line, oval, polygon, gradient } = brush(c);
  const down = glide(v.seat, 0.15, 0.85);
  const settle = glide(v.seat, 0.62, 1);
  const weight = Math.sin(Math.PI * down);
  const x = 422 - 84 * down;
  const y = 327 + 123 * down + 4 * weight;
  const dark = "#231e33";
  const trim = "#cb835e";
  const alpha = v.light * glide(v.seat, 0.08, 0.43);
  if (!alpha) return;
  c.save();
  c.globalAlpha = 0.85 * alpha;
  oval("#201931b0", 449, 644, 109, 12, -0.07);
  for (const back of [true, false]) {
    const ax = back ? 413 : 453;
    const ay = back ? 598 : 623;
    const hx = back ? x - 16 : x;
    const hy = back ? y - 17 : y;
    const dx = ax - hx;
    const dy = ay - hy;
    const length = Math.hypot(dx, dy);
    const bend = Math.sqrt(Math.max(0, 152 ** 2 - 0.25 * length ** 2)) / length;
    const knee = hx + dx / 2 + bend * dy;
    const kneecap = hy + dy / 2 - bend * dx;
    line(back ? "#211f31" : dark, back ? 53 : 59, hx, hy, knee, kneecap, ax, ay - 22);
    line(dark, 34, ax, ay - 41, ax, ay + 4);
    oval(dark, ax + 18, ay + 10, 42, 13, 0.057);
    line(back ? "#734653" : trim, 3.3, ax - 19, ay + 20, ax + 52, ay + 21);
    line("#ac6954", 2.6, ax + 23, ay + 1, ax + 15, ay + 7);
    if (!back) line("#7e4e50", 3, knee + 18, kneecap + 9, ax + 21, ay - 38);
  }
  c.translate(x, y);
  c.rotate(0.138 + 0.341 * weight - 0.104 * settle);
  c.globalAlpha = 0.89 * alpha;
  const jacket = gradient(-72, -72, 77, -95, dark, "#312840", "#413144");
  c.beginPath();
  c.moveTo(-49, 7);
  c.quadraticCurveTo(-78, -78, -62, -164);
  c.bezierCurveTo(-56, -207, -12, -226, 23, -211);
  c.bezierCurveTo(73, -188, 66, -118, 76, -57);
  c.lineTo(96, -8);
  c.quadraticCurveTo(7, 17, -49, 7);
  c.fillStyle = jacket;
  c.fill();
  line("#8c5351", 3, 52, -184, 60, -159, 70, -99);
  line("#201c30", 16, -36, -201, -42, -217, 23, -226, 42, -215);
  line("#cd8060", 3, 4, -229, 26, -226, 45, -215);

  polygon("#43283c", -34, -228, -22, -264, 33, -264, 36, -208, 13, -191, -19, -202);
  c.save();
  c.translate(6, -223);
  c.rotate(0.123 + 0.11 * weight - 0.18 * settle + 0.016 * Math.sin(t * 2.7));
  polygon("#70414a", -21, 7, -34, -49, 57, -71, 56, -39, 69, -24, 59, -21, 55, 7, 26, 6, 15, 11);
  line("#e6915f", 3.9, 56, -47, 57, -38, 69, -24, 60, -22);
  line(trim, 2.6, 56, -14, 55, -1, 52, 6, 43, 7);
  oval(dark, 0, -55, 60, 54);
  const hair = [
    -56, -48, -48, -16, -37, -8, -36, 9, 11, 1, 22, -24, 33, -19,
    36, -52, 58, -46, 50, -63, 68, -62, 54, -92, 33, -108, 14, -105,
    -2, -117, -4, -110, -23, -108, -43, -114, -34, -99, -59, -84, -55, -77, -69, -61,
  ];
  polygon(dark, ...hair);
  line("#f4a366", 3, 3, -112, 16, -106, 34, -108, 55, -91, 67, -64);
  line("#905256", 2.4, -41, -111, -29, -104, -16, -105);
  oval("#71414b", 26, -27, 9, 14, -0.29);
  line("#cd7456", 2.4, 28, -36, 32, -31, 31, -26);
  c.restore();

  const elbow = -69 - 7 * settle;
  const wrist = -37 - 26 * weight - 6 * settle;
  line("#241f34", 44, -17, -164, -7, elbow, 95, wrist);
  line("#653e4b", 3.1, -39, -167, -26, elbow + 9, -21, elbow + 15, 62, wrist + 15);
  line("#cf7952", 3, 33, elbow + (wrist - elbow) * 0.38 - 21, 90, wrist - 23);
  c.translate(94, wrist);
  c.rotate(0.17 * settle);
  polygon("#75434c", 3, -16, 31, -14, 47, -3, 56, 10, 52, 16, 34, 4, 14, 3, 4, 6);
  line("#e58e5d", 3, 8, -16, 29, -15, 46, -5, 54, 8);
  line("#b7624b", 2, 31, -8, 40, -3, 48, 9);
  c.restore();
}
