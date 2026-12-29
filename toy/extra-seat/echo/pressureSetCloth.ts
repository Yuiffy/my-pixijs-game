import { half, paint, pi } from "./art";
import { sheet, type Palette } from "./pressureSetKit";

// The translucent vinyl cover (and everything printed under it) lies
// below the loose props. One faded sheet replaces six separate dish pools.
export function vinyl(p: Palette) {
  const print = paint(1024, 512, (c, w, h) => {
    c.lineJoin = "round";
    for (const [u, width] of [[5, 2.4], [10, 1.3]]) {
      c.lineWidth = width;
      c.strokeStyle = "#f1d79c5c";
      c.strokeRect(u, u, w - 2 * u, h - 2 * u);
    }
    for (let i = 0; i < 4; i++) {
      c.save();
      c.translate(i % 2 ? w : 0, i > 1 ? h : 0);
      c.scale(i % 2 ? -1 : 1, i > 1 ? -1 : 1);
      c.strokeStyle = "#64261c8c";
      c.lineWidth = 3.5;
      c.beginPath();
      c.moveTo(17, 115);
      c.lineTo(17, 17);
      c.lineTo(115, 17);
      c.moveTo(10, 45);
      c.lineTo(44, 45);
      c.lineTo(44, 10);
      c.stroke();
      c.translate(33, 32);
      c.fillStyle = "#74261997";
      for (let j = 0; j < 5; j++) {
        c.rotate((2 * pi) / 5);
        c.beginPath();
        c.ellipse(5.6, 0, 4.6, 3.15, 0, 0, 2 * pi);
        c.fill();
      }
      c.restore();
    }
    for (const [x, z, a, b] of [
      [0, 0.61, 0.42, 0.192], [0.57, 0.887, 0.128, 0.12], [-0.57, 0.887, 0.128, 0.12],
      [1.058, 0.47, 0.195, 0.18], [-0.401, 0.603, 0.149, 0.126], [0.385, 0.612, 0.158, 0.142],
    ]) {
      c.save();
      c.translate(w * (0.5 + x / 2.432), h * (0.5 + (z - 0.6) / 1.211));
      c.scale((a * w) / 2.432, (b * h) / 1.211);
      const shade = c.createRadialGradient(0, 0, 0.12, 0, 0, 1);
      shade.addColorStop(0, "#1b0903bb");
      shade.addColorStop(0.51, "#39180594");
      shade.addColorStop(0.7, "#260e033c");
      shade.addColorStop(1, "#39180500");
      c.fillStyle = shade;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    }
    // Tea rings and the long scuffs left by the tray.
    for (const [x, y] of [[788, 472], [811, 465], [123, 188]]) {
      c.strokeStyle = "#65241b4f";
      c.lineWidth = 1.9;
      c.beginPath();
      c.arc(x, y, 15, 0.36, 5.46);
      c.stroke();
    }
    for (let i = 0; i < 43; i++) {
      const x = 389 + Math.sin(i * 371) * 310;
      const y = 177 + 137 * Math.cos(i * 72.3);
      c.strokeStyle = i % 2 ? "#fff5cf39" : "#42211d35";
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 71, y + 12 * Math.sin(i));
      c.stroke();
    }
  });
  sheet(p.root, print, 0, 0.7602, 0.6, 2.432, 1.211, 0, -half);
}
