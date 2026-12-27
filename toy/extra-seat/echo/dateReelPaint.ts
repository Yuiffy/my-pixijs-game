// Shared drawing tools for the hand viewer's walnut veneer and the little
// daylight film. Seeded grain stays on its own frame when the strip rewinds.
export type Ink = string | CanvasGradient;
export type Page = CanvasRenderingContext2D;
export const turn = Math.PI * 2;

export function sheet(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext("2d", { willReadFrequently: true })!;
}

export function random(seed: number) {
  let tag = seed;
  return () => {
    tag = (tag * 1664525 + 1013904223) % 4294967296;
    return tag / 4294967296;
  };
}

export function brush(c: Page) {
  const line = (ink: Ink, width: number, ...points: number[]) => {
    c.strokeStyle = ink;
    c.lineWidth = width;
    c.beginPath();
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.stroke();
  };
  const box = (ink: Ink, x: number, y: number, w: number, h: number, r = 0) => {
    c.fillStyle = ink;
    if (!r) {
      c.fillRect(x, y, w, h);
      return;
    }
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  };
  const oval = (ink: Ink, x: number, y: number, w: number, h: number, tilt = 0) => {
    c.fillStyle = ink;
    c.beginPath();
    c.ellipse(x, y, w, h, tilt, 0, turn);
    c.fill();
  };
  const polygon = (ink: Ink, ...points: number[]) => {
    c.fillStyle = ink;
    c.beginPath();
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fill();
  };
  const gradient = (x: number, y: number, endX: number, endY: number, ...inks: string[]) => {
    const g = c.createLinearGradient(x, y, endX, endY);
    inks.forEach((ink, i) => g.addColorStop(i / (inks.length - 1), ink));
    return g;
  };
  const glow = (x: number, y: number, r: number, ink: string) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, ink);
    g.addColorStop(1, `${ink.slice(0, 7)}00`);
    box(g, x - r, y - r, r * 2, r * 2);
  };
  const label = (value: string, x: number, y: number, size: number, ink: string, font = "SimSun,serif") => {
    c.font = `bold ${size}px ${font}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = ink;
    c.fillText(value, x, y);
  };
  return { line, box, oval, polygon, gradient, glow, label };
}
