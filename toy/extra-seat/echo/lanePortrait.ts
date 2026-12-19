import * as T from "three";
import { paint } from "./art";

type Brush = CanvasRenderingContext2D;

// Sample prints taped to a neighbourhood photo studio window. Drawn once
// at print resolution, including the registration photo on red paper.
function portrait(c: Brush, x: number, y: number, scale: number, longHair: boolean, formal: boolean) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  function fill(path: string, color: string | CanvasGradient) {
    c.fillStyle = color;
    c.fill(new Path2D(path));
  }
  function line(path: string, color: string, width: number) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke(new Path2D(path));
  }
  const hair = longHair ? "#2e2321" : "#252328";
  const face = c.createRadialGradient(-8, 49, 1, -2, 46, 38);
  face.addColorStop(0, longHair ? "#ffe4ca" : "#ffdbbc");
  face.addColorStop(0.57, longHair ? "#f5c4a5" : "#e8af8e");
  face.addColorStop(1, "#b57157");
  const coat = c.createLinearGradient(-53, 0, 51, 10);
  coat.addColorStop(0, formal ? "#302e32" : "#dfd9ce");
  coat.addColorStop(0.33, formal ? "#474955" : "#fffef5");
  coat.addColorStop(1, formal ? "#24242a" : "#c3c8c7");
  if (longHair) fill("M-26 34 Q-31 53 -27 79 Q-22 100 -36 112 L31 112 Q29 79 28 42Z", hair);
  fill("M-14 70 L-13 85 Q-14 91 -28 97 L0 118 L27 97 Q13 91 13 85 L14 67Z", "#d99d80");
  fill("M-13 71 L-12 82 Q1 95 13 83 L13 70Z", "#94543e");
  fill(
    "M-56 137 Q-55 111 -49 106 L-19 93 L-13 88 L0 102 L13 88 L20 93 Q45 100 51 107 Q56 114 58 137Z",
    coat,
  );
  fill("M-14 90 L0 102 L13 90 L18 96 L10 119 L0 106 L-10 119 L-19 95Z", "#fff8e7");
  if (formal) {
    fill("M-19 94 L0 135 L18 94 L10 132 L9 137 L-10 137 Z", "#d0d6d6");
    fill("M0 104 L5 110 L3 115 L7 137 L-7 137 L-3 115 L-5 110Z", "#963f36");
  }
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    fill("M21 47 Q27 40 28 50 Q28 62 21 64Z", "#dc9c78");
    fill("M22 51 Q25 46 26 50 L22 58Z", "#bd7259");
    if (formal) fill("M18 91 L33 105 L27 108 L32 113 L10 137 L18 91Z", "#313439");
    c.restore();
  }
  fill("M-24 46 Q-25 23 -10 18 Q22 9 24 43 L21 65 Q15 79 4 83 Q-4 85 -8 82 Q-20 73 -22 64Z", face);
  fill("M-22 51 Q-24 65 -8 77 Q-27 70 -22 51Z", "#ac5b4b61");
  fill("M4 49 L5 59 L8 62 L0 65 L-6 62 L-3 59 L0 44Z", "#c37a5c4c");
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    fill("M5 43 Q11 39 19 43 L18 45 Q11 43 5 46Z", hair);
    fill("M5 50 Q10 45 17 49 Q12 53 5 50Z", "#f8e8d4");
    fill("M9 48 Q13 47 13 50 Q12 53 9 51 Q8 50 9 48Z", "#33211c");
    line("M5 50 Q10 45 17 49", "#40291f", 1.13);
    line("M7 53 Q13 54 16 51", "#86564566", 0.8);
    c.fillStyle = "#ffffff";
    c.fillRect(10, 48, 1, 1);
    line("M2 63 L5 62", "#8c4e3f", 0.7);
    c.restore();
  }
  fill("M-9 69 Q-3 70 0 69 Q6 70 9 68 Q1 77 -9 69Z", longHair ? "#ae5146" : "#984937");
  line("M-9 69 Q0 72 9 68", "#793929", 0.8);
  if (longHair) {
    fill(
      "M-24 58 Q-33 17 -10 11 Q3 6 11 12 Q34 19 25 57 Q19 37 3 27 Q-4 39 -19 42 L-15 34 Q-22 39 -24 58Z",
      hair,
    );
    line("M-22 39 Q0 30 1 15 M5 16 Q11 31 20 38", "#83604c", 0.9);
  } else {
    fill(
      "M-22 56 L-28 31 L-26 34 Q-27 22 -18 19 Q-14 9 5 11 L0 9 Q17 7 22 19 Q30 21 23 56 L18 31 Q5 38 -11 32 L-7 32 L-18 29Z",
      hair,
    );
    line("M-20 24 Q-7 33 11 25 M-9 20 Q10 21 13 15", "#514142", 1);
  }
  c.restore();
}

export function studioPrint(c: Brush, x: number, y: number, w: number, h: number) {
  c.save();
  c.translate(x, y);
  c.scale(w / 480, h / 352);
  c.fillStyle = "#eee5d4";
  c.fillRect(0, 0, 480, 352);
  for (let i = 0; i < 4; i++) {
    const bx = 11 + i * 116;
    c.save();
    c.beginPath();
    c.rect(bx, 10, 109, 137);
    c.clip();
    c.fillStyle = "#376b87";
    c.fillRect(bx, 10, 109, 137);
    portrait(c, bx + 54, 10, 1, i > 1, true);
    c.restore();
  }
  for (let i = 0; i < 2; i++) {
    const bx = 11 + i * 232;
    c.save();
    c.beginPath();
    c.rect(bx, 157, 225, 151);
    c.clip();
    c.fillStyle = "#a82f29";
    c.fillRect(bx, 157, 225, 151);
    portrait(c, bx + 58, 161, 1.09, false, false);
    portrait(c, bx + 168, 168, 1.04, true, false);
    c.restore();
  }
  c.fillStyle = "#674638";
  c.font = "bold 21px Microsoft YaHei";
  c.fillText("快照　·　证件照", 21, 338);
  c.fillText("结婚登记照", 302, 338);
  c.restore();
}
export function prints() {
  return new T.MeshBasicMaterial({
    map: paint(480, 352, (c, w, h) => studioPrint(c, 0, 0, w, h)),
    color: 0xede1c7,
  });
}
