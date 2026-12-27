import * as T from "three";
import { paint, pi } from "./art";

let sheet: T.CanvasTexture | undefined;

// Draw the wax in several loose passes, including the spots where the paper
// grain shows through. The same page returns, much smaller, at the dinner.
export function familyPage() {
  if (sheet) return sheet;
  sheet = paint(672, 448, (c, w, h) => {
    let seed = 1137;
    function random() {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    }
    const yellow = "#ffc54f";
    const red = "#c74327";
    const black = "#514036";
    const blue = "#2e7caa";
    const green = "#529240";
    const paper = c.createLinearGradient(0, 0, 0, h);
    paper.addColorStop(0, "#fff5d8");
    paper.addColorStop(0.71, "#e7cfac");
    paper.addColorStop(1, "#dcb98c");
    c.fillStyle = paper;
    c.fillRect(0, 0, w, h);
    c.lineCap = "round";
    c.lineJoin = "round";
    function stroke(color: string, size: number, ...xy: number[]) {
      c.strokeStyle = color;
      for (let j = 0; j < 5; j++) {
        c.globalAlpha = 0.51;
        c.lineWidth = size * (0.51 + random() * 0.33);
        c.beginPath();
        for (let i = 0; i < xy.length; i += 2) {
          const x = xy[i] + (random() - 0.5) * (2 + size * 0.42);
          const y = xy[i + 1] + (random() - 0.5) * (2 + size * 0.42);
          if (!i) c.moveTo(x, y);
          else c.lineTo(x, y);
        }
        c.stroke();
      }
      c.globalAlpha = 1;
    }
    function circle(x: number, y: number, r: number, color: string, fill: string) {
      c.fillStyle = fill;
      c.beginPath();
      c.arc(x, y, r, 0, pi * 2);
      c.fill();
      const points: number[] = [];
      for (let j = 0; j <= 21; j++) {
        const a = j * pi * 0.096;
        points.push(x + r * Math.cos(a), y + r * 1.04 * Math.sin(a));
      }
      stroke(color, r > 12 ? 4.3 : 1.3, ...points);
    }
    // The roof is the same yellow house as the reverse side of the train card.
    for (let j = 0; j < 28; j++) {
      const x = 66 + j * 5.33;
      stroke(yellow, 6.6, x, 217, x + 12, 226 + 122 * random(), x + 11, 376);
    }
    stroke(blue, 5, 65, 215, 74, 379, 226, 374, 211, 209, 65, 215);
    for (let j = 0; j < 21; j++) stroke(red, 7, 41 + j * 4, 213 - j * 4.1, 233 - j * 5.2, 209 - j * 4.1);
    stroke(red, 7, 34, 217, 124, 123, 239, 207, 34, 217);
    stroke(black, 6, 92, 375, 88, 285, 125, 283, 134, 377);
    stroke(blue, 4, 153, 254, 201, 251, 205, 295, 154, 294, 153, 254);
    stroke(blue, 3, 176, 254, 181, 295);
    stroke(blue, 3, 155, 275, 203, 271);
    for (let i = 0; i < 10; i++) {
      const a = i * pi * 0.2;
      stroke(
        "#ef8834",
        4,
        554 + 48 * Math.sin(a),
        85 + 47 * Math.cos(a),
        554 + 69 * Math.sin(a),
        84 + 65 * Math.cos(a),
      );
    }
    circle(554, 85, 36, "#ed8e24", "#ffcf53");
    stroke(red, 4, 537, 90, 552, 102, 571, 91);
    for (const x of [543, 565]) stroke(black, 5, x, 74, x + 1, 78);
    for (let i = 0; i < 96; i++) {
      const x = 21 + 6.45 * i;
      stroke(
        i % 2 ? green : "#8da847",
        5,
        x + 7 * random(),
        399,
        x + random() * 22 - 13,
        373 + random() * 14,
      );
    }
    const person = (x: number, y: number, r: number, color: string, hair: boolean) => {
      const small = y > 250;
      circle(x, y, r, black, "#ffe3bd");
      if (hair) {
        stroke(
          black,
          18,
          x - r * 0.98,
          y + r,
          x - r,
          y - 16,
          x - 14,
          y - r,
          x + 24,
          y - r * 0.79,
          x + r,
          y - 7,
          x + r,
          y + r,
        );
      } else for (let j = -3; j <= 3; j++) stroke(black, 6, x + j * 7, y - r * 0.88, x + j * 10, y - r - 14 + random() * 10);
      for (const s of [-1, 1]) {
        const eye = x + r * 0.39 * s;
        stroke(black, 6, eye, y - 7, eye + 1, y - 2);
        stroke(red, 4, eye + s * 5, y + 9, eye + s * 9, y + 9);
      }
      stroke(red, 3.7, x - 14, y + 10, x, y + 18, x + 13, y + 10);
      const length = small ? 37 : 57;
      for (let j = 0; j < 17; j++) {
        const t = j / 16;
        const u = 18 + t * (hair ? length * 0.57 : 5);
        const v = y + r + 5 + (331 - y - r) * t;
        stroke(color, 7, x - u, v, x + u, v - 2);
      }
      for (const s of [-1, 1]) {
        stroke(black, 5.6, x + s * 11, 335, x + s * (small ? 12 : 22), 379);
        if (small) {
          stroke(red, 15, x + s * 13, 361, x + s * 14, 380, x + s * 30, 380);
          stroke(yellow, 4, x + s * 6, 364, x + s * 19, 364);
        } else stroke(black, 10, x + s * 17, 382, x + s * 31, 382);
      }
    };
    person(293, 202, 42, blue, false);
    person(425, 270, 31, "#d24131", false);
    person(549, 218, 39, "#ce6281", true);
    stroke(black, 6, 270, 262, 243, 315);
    stroke(black, 6, 316, 262, 358, 318, 404, 310);
    stroke(black, 6, 447, 313, 480, 319, 526, 269);
    stroke(black, 6, 570, 273, 613, 301, 627, 281);
    stroke(blue, 4, 79, 69, 106, 46, 120, 51, 129, 42, 156, 50, 160, 60, 178, 69, 170, 77, 82, 78);
    // A child's irregular lettering, with a reverse hook below the second dot.
    c.fillStyle = red;
    c.font = "bold 64px KaiTi";
    for (const [i, ch] of Array.from("我的家").entries()) {
      c.save();
      c.translate(239 + 74 * i, 97 + Math.sin(i * 4) * 6);
      c.rotate(i % 2 ? 0.098 : -0.057);
      c.fillText(ch, 0, 0);
      c.restore();
    }
    c.fillStyle = "#fff6e874";
    for (let i = 0; i < 21783; i++) c.fillRect(random() * w, random() * h, random() * 2.1, 1.14);
    c.fillStyle = "#61472f42";
    c.fillRect(335, 0, 2, h);
    c.fillStyle = "#fff8dc94";
    c.fillRect(337, 0, 3, h);
  });
  return sheet;
}
