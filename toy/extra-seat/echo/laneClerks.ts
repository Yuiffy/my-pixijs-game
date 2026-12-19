import { pi } from "./art";

// The figures are seen from the street through rain on the glass.
// They occupy a second depth plane between the counter and the back wall.
export function clerk(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  role: number,
  shirt: string,
) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  function fill(path: string, color: string | CanvasGradient) {
    c.fillStyle = color;
    c.fill(new Path2D(path));
  }
  function dash(path: string, color: string, width = 1) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke(new Path2D(path));
  }
  const cook = role === 12;
  const bun = role === 13 || role === 3;
  const back = role === 15 || cook;
  const sweater = c.createLinearGradient(-21, 0, 19, 0);
  sweater.addColorStop(0, "#292027");
  sweater.addColorStop(0.24, shirt);
  sweater.addColorStop(0.68, shirt);
  sweater.addColorStop(1, "#352727");
  const hair = role === 15 ? "#493832" : "#282020";
  fill("M-5 4 L-5 13 L-10 17 L8 17 L5 5Z", "#764732");
  fill("M-9 -2 Q-9 -13 0 -13 Q9 -13 10 -4 L11 4 L6 9 L1 11 L-8 7Z", "#a06a4d");
  fill("M-12 -3 Q-12 -14 -2 -14 Q6 -16 10 -8 L8 -7 L11 -5 L6 -5 L5 0 L2 -1 L1 6 L-4 11 L-9 7Z", hair);
  if (back) {
    fill("M-10 -7 Q3 -19 10 -7 L9 4 L6 4 L4 10 L-7 9Z", hair);
    dash("M-8 -9 Q-6 -4 -7 3 M-5 -8 Q1 -7 4 6", "#f8ca8a32", 0.82);
  } else {
    fill("M8 -4 Q11 -1 11.4 .65 L8 2Z", "#ae7350");
    dash("M6 -2 L10 -1", "#351e1a", 1);
  }
  if (bun) {
    c.fillStyle = hair;
    c.beginPath();
    c.arc(-9, -8, 6, 0, 2 * pi);
    c.fill();
    dash("M-13 -11 L-6 -8", "#a88857", 1);
  }
  fill("M-16 21 L-24 44 L-17 60 L-11 55 L-15 43 L-9 31Z", "#724831");
  fill("M13 21 L23 41 L31 54 L27 58 L16 48 L8 33Z", "#af6f47");
  fill(
    "M-8 10 Q-17 12 -19 24 L-23 36 L-15 40 L-12 35 L-10 46 L-16 83 L16 83 L14 52 L11 37 L14 35 L15 39 L23 35 L18 24 Q15 13 6 11Z",
    sweater,
  );
  fill("M-11 12 Q-2 17 8 12 L6 9 L-8 9Z", cook ? "#d8c8a9" : "#453333");
  dash("M-2 18 L-3 45 L8 48 M-13 24 L-10 36 L-8 36 M-6 51 L9 61 M-12 52 L-5 53", "#2d221e53", 1.2);
  dash("M-8 9 L-14 12 Q-20 20 -20 27", "#ffdc9979", 1.1);
  if (cook) {
    fill("M-11 -6 L-12 -14 Q-6 -19 9 -17 L11 -9 L16 -7 L10 -6Z", "#f9ebca");
    fill("M-11 -11 Q-7 -14 7 -12 L11 -10 L11 -7 L-11 -7Z", "#beaa8b");
    dash("M-9 13 L11 46 M10 14 L-11 45 M-12 46 L12 46", "#8e3823", 2.9);
    dash("M9 13 L-11 45", "#d3824b", 0.8);
    fill("M-13 46 L14 46 L16 82 L-16 82Z", "#8f3d2d");
    dash("M-11 47 Q-4 55 -6 74 M-6 49 Q5 54 11 51", "#efcc823e", 1.1);
  } else if (role === 15) {
    fill("M-13 14 L-8 12 L3 26 L8 14 L14 16 L12 37 L14 47 L-12 47 L-11 34Z", "#366055");
    dash("M-10 17 L-9 38 L7 38", "#98aca151", 1);
  } else if (role === 14) {
    fill("M-11 11 L-4 17 L0 15 L4 21 L10 13Z", "#d8d1b4");
    dash("M-17 29 Q-22 41 -12 43 L-8 42", "#c1ab9260", 1.1);
  }
  c.restore();
}
