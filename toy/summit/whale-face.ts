import * as T from 'three';

// Paint both expressions once, in the local coordinates of the cheeks. The
// eyes and lashes belong to the very same triangles as the skin: no raised
// decals, no sorting and no parallax between the far iris and the cheek.
let cached: T.CanvasTexture | undefined;
const ink = '#211c39';
type Pen = CanvasRenderingContext2D;
function ellipse(c: Pen, x: number, y: number, w: number, h: number, fill: string | CanvasGradient, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}
function drawEye(c: Pen, side: number, blink: boolean) {
  c.save();
  c.translate(2.18 * side, 0);
  c.scale(side, 1);
  // Under-eye blush, shaded into the skin with slanted pink hatches.
  c.save();
  c.translate(0.66, 0.5);
  c.scale(1.25, 0.59);
  const blush = c.createRadialGradient(0, 0, 0.05, 0, 0, 1);
  blush.addColorStop(0, '#ff95a8');
  blush.addColorStop(0.63, '#ffadb9');
  blush.addColorStop(1, '#ffb2bb00');
  ellipse(c, 0, 0, 1, 1, blush);
  c.restore();
  for (let i = -1; i <= 1; i++) ellipse(c, 0.64 + 0.354 * i, 0.5, 0.068, 0.241, '#f47792', -0.41 * side);

  c.beginPath();
  c.moveTo(-0.907, 2.97);
  c.quadraticCurveTo(-0.13, 3.31, 0.891, 3.035);
  c.quadraticCurveTo(-0.15, 3.54, -0.907, 3.08);
  c.closePath();
  c.fillStyle = '#453047';
  c.fill();
  if (blink) {
    c.beginPath();
    c.moveTo(-1.266, 1.45);
    c.bezierCurveTo(-0.61, 2.29, 0.49, 2.51, 1.48, 1.546);
    c.quadraticCurveTo(1.62, 1.33, 1.317, 1.405);
    c.bezierCurveTo(0.53, 1.99, -0.31, 2.08, -1.18, 1.315);
    c.quadraticCurveTo(-1.37, 1.223, -1.266, 1.45);
    c.fillStyle = ink;
    c.fill();
    c.restore();
    return;
  }

  // A broad horizontal upper lid, with a little white showing at each
  // corner. Clip the iris, pupil and both catchlights to one opening.
  c.save();
  c.beginPath();
  c.moveTo(-1.31, 2.34);
  c.quadraticCurveTo(-0.216, 2.706, 1.33, 2.55);
  c.bezierCurveTo(1.513, 1.62, 0.94, 0.778, -0.024, 0.815);
  c.bezierCurveTo(-0.897, 0.836, -1.433, 1.313, -1.31, 2.34);
  c.closePath();
  const sclera = c.createLinearGradient(0, 2.58, 0, 1.572);
  sclera.addColorStop(0, '#bcadcc');
  sclera.addColorStop(0.6, '#fffbfc');
  sclera.addColorStop(1, '#fffdfc');
  c.fillStyle = sclera;
  c.fill();
  c.clip();
  ellipse(c, -0.053, 1.916, 0.999, 1.084, '#30243e');
  const iris = c.createLinearGradient(0, 2.56, 0, 0.906);
  iris.addColorStop(0, '#2c2154');
  iris.addColorStop(0.33, '#60448e');
  iris.addColorStop(0.67, '#975dce');
  iris.addColorStop(1, '#ebc5ff');
  ellipse(c, -0.053, 1.91, 0.911, 0.988, iris);
  ellipse(c, -0.072, 2.282, 0.564, 0.593, '#422869');
  ellipse(c, -0.012, 1.215, 0.483, 0.171, '#f3ceff96');
  ellipse(c, -0.41 * side - 0.012, 2.049, 0.213, 0.197, '#ffffff');
  ellipse(c, 0.32 * side - 0.01, 1.355, 0.115, 0.096, '#fffaff');
  c.restore();

  // Single tapered wing with two short lashes, flush against the eye.
  c.fillStyle = ink;
  c.beginPath();
  c.moveTo(-1.393, 2.37);
  c.bezierCurveTo(-1.056, 2.718, 0.071, 2.697, 0.984, 2.715);
  c.lineTo(1.394, 3.008);
  c.lineTo(1.273, 2.709);
  c.quadraticCurveTo(1.562, 2.68, 1.79, 2.893);
  c.quadraticCurveTo(1.731, 2.598, 1.346, 2.448);
  c.lineTo(1.303, 2.088);
  c.quadraticCurveTo(1.131, 2.377, 0.832, 2.39);
  c.bezierCurveTo(0.23, 2.405, -0.68, 2.476, -1.29, 2.241);
  c.quadraticCurveTo(-1.461, 2.186, -1.393, 2.37);
  c.fill();
  c.restore();
}
function smile(c: Pen) {
  c.beginPath();
  c.moveTo(-0.653, 0.61);
  c.quadraticCurveTo(-0.091, 0.536, 0.607, 0.629);
  c.bezierCurveTo(0.754, 0.622, 0.526, -0.373, -0.019, -0.331);
  c.bezierCurveTo(-0.472, -0.312, -0.782, 0.262, -0.653, 0.61);
  c.closePath();
  c.fillStyle = '#812942';
  c.fill();
  c.strokeStyle = '#622137';
  c.lineWidth = 0.073;
  c.stroke();
  c.save();
  c.clip();
  ellipse(c, 0, -0.159, 0.499, 0.425, '#ff7d88');
  c.restore();
}
export function expressions() {
  if (cached) return cached;
  const sheet = document.createElement('canvas');
  sheet.width = 1024;
  sheet.height = 512;
  const c = sheet.getContext('2d', { alpha: false })!;
  c.fillStyle = '#ffdfd4';
  c.fillRect(0, 0, 1024, 512);
  for (const cell of [0, 1]) {
    c.setTransform(512 / 9, 0, 0, -64, 256 + 512 * cell, 6.322 * 64);
    for (const side of [-1, 1]) drawEye(c, side, cell === 1);
    smile(c);
  }
  cached = new T.CanvasTexture(sheet);
  cached.anisotropy = 4;
  return cached;
}
