import * as T from "three";
import { box, glow, label, paint, pi, plane, shadow, tube } from "./art";
import { block } from "./plan";
import { casePlace } from "./saturday";
import type { Play } from "./play";

// A folding table and a scuffed 16 mm field case by the entrance. Only
// the loose tickets and their light move. The runner to the window stays open.
const brass = 0xb39159;
const teal = 0x265655;
const steel = 0x879690;
const coal = 0x1d2525;
const base = -7.2;
let stock: T.MeshBasicMaterial | undefined;
function paper() {
  const map = paint(396, 180, (c, w, h) => {
    c.fillStyle = "#f5e3b6";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#254546";
    c.lineWidth = 4;
    c.strokeRect(7, 7, w - 14, h - 14);
    c.fillStyle = "#254546";
    c.font = "bold 83px SimSun";
    c.fillText("过江", 32, 99);
    c.fillRect(24, 111, 253, 2);
    c.font = "bold 34px Microsoft YaHei";
    c.fillText("周六  19:30", 34, 150);
    c.fillStyle = "#aa462b";
    c.beginPath();
    c.arc(242, 61, 33, 0, 2 * pi);
    c.fill();
    for (let y = 9; y < h - 11; y += 12) c.fillRect(296, y, 3, 6);
    c.font = "bold 40px SimSun";
    c.fillText("留", 325, 74);
    c.fillText("座", 325, 124);
  });
  return new T.MeshBasicMaterial({ map });
}

export function projectionCase(i: number) {
  const { x, z } = casePlace(i);
  block(x - 0.567, x + 0.567, z - 0.303, z + 0.303, 1.02, "filmCase");
  shadow(x, z, 2.06, 1.53);
  for (const s of [-1, 1]) {
    const d = z + s * 0.223;
    for (const a of [-1, 1]) {
      tube(x - 0.41 * a, base + 0.024, d, x + 0.41 * a, base + 0.749, d, 0.021, coal);
      tube(x + a * 0.405, base, d - 0.051, x + a * 0.405, base, d + 0.051, 0.03, coal);
    }
    tube(x, base + 0.39, d - 0.036, x, base + 0.39, d + 0.036, 0.033, brass);
  }
  box(x, base + 0.75, z, 1.126, 0.063, 0.596, 0x71412c, 2);
  box(x, base + 0.888, z, 0.979, 0.208, 0.542, teal);
  for (const s of [-1, 1]) {
    for (const a of [-1, 1]) box(x + s * 0.47, base + 0.887, z + a * 0.251, 0.052, 0.205, 0.052, brass);
    box(x + s * 0.318, base + 0.932, z - 0.277, 0.071, 0.082, 0.029, brass);
    box(x + s * 0.318, base + 0.927, z - 0.296, 0.036, 0.036, 0.018, coal);
    box(x + s * 0.119, base + 0.88, z - 0.295, 0.036, 0.047, 0.071, brass);
  }
  box(x, base + 0.88, z - 0.329, 0.233, 0.046, 0.029, 0x3a241c);
  box(x, base + 0.957, z, 0.984, 0.018, 0.552, 0x95a27c);
  box(x, base + 1.155, z + 0.254, 0.972, 0.426, 0.058, teal);
  box(x, base + 1.183, z + 0.218, 0.849, 0.258, 0.025, 0x77422d);
  label(x, base + 1.183, z + 0.203, 0.798, 0.226, pi, "西堤放映队", "周 六   ·   街 坊 场", "#efe2b6", "#224643");
  // One metal spool and the empty ticket sleeve lie beside the box.
  const rx = x + 0.254;
  tube(rx, base + 0.994, z - 0.012, rx, base + 1.032, z - 0.012, 0.188, coal);
  for (const h of [0.998, 1.032]) tube(rx, base + h, z - 0.012, rx, base + h + 0.006, z - 0.012, 0.197, steel);
  for (let j = 0; j < 6; j++) {
    const angle = (j * pi) / 3 + 0.18;
    const u = rx + 0.119 * Math.cos(angle);
    const v = z - 0.012 + 0.119 * Math.sin(angle);
    tube(u, base + 1.038, v, u, base + 1.04, v, 0.048, coal);
  }
  tube(rx, base + 1.038, z - 0.012, rx, base + 1.051, z - 0.012, 0.034, brass);
  box(x - 0.225, base + 0.999, z - 0.018, 0.367, 0.012, 0.326, 0xba804d, 0, 0.044);
  stock ??= paper();
  const tickets = [0, 1].map((k) => plane(
      stock!,
      x - 0.216 - 0.015 * k,
      base + 1.007 + k * 0.003,
      z + 0.024 - k * 0.104,
      0.298,
      0.135,
      pi - k * 0.139,
      0,
      -pi / 2,
    ),);
  const gleam = glow(x - 0.22, base + 1.092, z - 0.111, 0xffd577, 0.547, 0.362);
  return (g: Play) => {
    const a = g.echoes.meal.saturday;
    const idle = a.lift < 0.125 && !a.open;
    tickets[0].visible = idle && a.sent !== 2;
    tickets[1].visible = idle && !a.sent;
    gleam.visible = tickets[1].visible && g.mode === "play";
    gleam.material.opacity = 0.21 + 0.078 * Math.sin(2.48 * g.clock);
  };
}
