// Shared linework for the 800 × 450 programme masters. All strokes/shapes
// are drawn at the current projection, not samples from pre-rendered movies.
export type Ink = CanvasRenderingContext2D;
export type Color = string | CanvasGradient;
export const white = '#fffdf5';
export const black = '#10172d';
export const tau = Math.PI * 2;
export const { sin, cos, PI } = Math;
export const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
export const mix = (x: number, y: number, k: number) => x + (y - x) * k;
export const ramp = (t: number, start: number, end: number) => clamp01((t - start) / (end - start));
export const ease = (t: number, start: number, end: number) => {
  const k = ramp(t, start, end);
  return k * k * (3 - 2 * k);
};
export function box(c: Ink, color: Color, x: number, y: number, w: number, h: number, r = 0) {
  c.fillStyle = color;
  if (!r) c.fillRect(x, y, w, h);
  else {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  }
}
export function oval(c: Ink, color: Color, x: number, y: number, w: number, h = w, a = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, w, h, a, 0, tau);
  c.fill();
}
export function mark(c: Ink, color: Color, ...points: number[]) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.closePath();
  c.fill();
}
export function line(c: Ink, color: Color, width: number, ...points: number[]) {
  c.strokeStyle = color;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.lineWidth = width;
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.stroke();
}
export function curve(
  c: Ink,
  color: Color,
  width: number,
  x: number,
  y: number,
  cx: number,
  cy: number,
  ex: number,
  ey: number,
) {
  c.strokeStyle = color;
  c.lineCap = 'round';
  c.lineWidth = width;
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(cx, cy, ex, ey);
  c.stroke();
}
export function grad(c: Ink, at: number, end: number, ...colors: string[]) {
  const g = c.createLinearGradient(0, at, 0, end);
  for (let i = 0; i < colors.length; i++) g.addColorStop(i / (colors.length - 1), colors[i]);
  return g;
}
export function glow(c: Ink, color: string, x: number, y: number, w: number) {
  const light = c.createRadialGradient(x, y, 0, x, y, w);
  light.addColorStop(0, color);
  light.addColorStop(1, `${color.slice(0, 7)}00`);
  box(c, light, x - w, y - w, w * 2, w * 2);
}
export function word(
  c: Ink,
  msg: string,
  x: number,
  y: number,
  size: number,
  color = white,
  align: CanvasTextAlign = 'center',
  weight = 800,
  width = 800,
) {
  c.fillStyle = color;
  c.font = `${weight} ${size}px 'Microsoft YaHei',sans-serif`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(msg, x, y, width);
}
export function pose(c: Ink, x: number, y: number, scale = 1, rotation = 0, mirror = false) {
  c.save();
  c.translate(x, y);
  c.rotate(rotation);
  c.scale(mirror ? -scale : scale, scale);
}
export function shine(c: Ink, x: number, y: number, size: number, color = white) {
  mark(
    c,
    color,
    x,
    y - size,
    x + size * 0.24,
    y - size * 0.19,
    x + size * 0.81,
    y,
    x + size * 0.24,
    y + size * 0.19,
    x,
    y + size,
    x - size * 0.24,
    y + size * 0.19,
    x - size * 0.81,
    y,
    x - size * 0.24,
    y - size * 0.19,
  );
}
