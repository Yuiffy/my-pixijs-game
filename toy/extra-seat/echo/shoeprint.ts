import { paint, pi } from "./art";

// The water a shoe picks up on the terrace and the trace it leaves at the
// office use the same tread. Keep each room's sequence of raindrops local.
export function shoeprint(random: () => number) {
  return paint(132, 284, (c, w, h) => {
    c.fillStyle = "#fff";
    c.beginPath();
    c.moveTo(29, 105);
    c.bezierCurveTo(12, 25, 55, 2, 82, 16);
    c.bezierCurveTo(113, 32, 119, 76, 102, 121);
    c.quadraticCurveTo(94, 149, 77, 158);
    c.lineTo(36, 145);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(31, 201);
    c.lineTo(83, 192);
    c.bezierCurveTo(106, 278, 23, 295, 31, 201);
    c.fill();
    c.globalCompositeOperation = "destination-out";
    c.lineWidth = 6;
    c.strokeStyle = "#000b";
    for (let y = 24; y < 265; y += 17) {
      c.beginPath();
      c.moveTo(10, y);
      c.lineTo(66, y + 11);
      c.lineTo(123, y);
      c.stroke();
    }
    for (let i = 0; i < 1620; i++) c.clearRect(random() * w, random() * h, 1 + random() * 3, 1 + random() * 4);
    c.globalCompositeOperation = "source-over";
    for (let i = 0; i < 37; i++) {
      c.beginPath();
      c.ellipse(random() * w, random() * h, 1 + random(), 1 + 3 * random(), 0.2, 0, pi * 2);
      c.fill();
    }
  });
}
