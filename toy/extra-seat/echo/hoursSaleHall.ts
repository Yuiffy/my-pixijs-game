import { paint, pi } from "./art";
import { oak, on, steel, type Room } from "./hoursKit";

const gold = 0xc19765;
const bronze = 0x75482a;
const jade = 0x20443f;

// A pair of backlit enamel panels. From the central model these look
// like the same estate. Up close one is an elevation, the other a plan.
function elevation(plan: boolean) {
  return paint(704, 400, (c, w, h) => {
    const wash = c.createLinearGradient(0, 0, 60, h);
    wash.addColorStop(0, "#132c2e");
    wash.addColorStop(1, "#396057");
    c.fillStyle = wash;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#cfb584";
    c.font = "bold 32px SimSun,serif";
    c.fillText("云 岸 里", 43, 89);
    c.font = "22px Microsoft YaHei";
    c.fillStyle = "#d2d2b0";
    c.fillText(plan ? "两 房 一 厅" : "滨 水 住 区", 44, 131);
    c.fillStyle = "#ebd29c";
    c.font = "45px Georgia,serif";
    c.fillText(plan ? "18 / 04" : "A – C", 44, 211);
    c.lineWidth = 2;
    c.strokeStyle = "#d4a76590";
    c.strokeRect(14, 14, w - 28, h - 28);
    if (plan) {
      c.strokeStyle = "#d2b689";
      c.lineWidth = 7;
      c.strokeRect(266, 64, 363, 247);
      c.lineWidth = 5;
      for (const [x, y, a, b] of [
        [266, 169, 334, 169], [372, 169, 433, 169], [433, 63, 433, 209],
        [433, 249, 433, 311], [557, 64, 557, 117], [557, 150, 629, 150],
        [473, 308, 473, 343], [473, 343, 628, 343], [628, 343, 628, 308],
      ]) {
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(a, b);
        c.stroke();
      }
      c.lineWidth = 1.7;
      for (const [x, y, a, b] of [[277, 93, 71, 54], [278, 209, 97, 83], [566, 76, 54, 21], [597, 222, 24, 67], [493, 232, 63, 43]]) {
        c.strokeRect(x, y, a, b);
      }
      c.beginPath();
      c.arc(334, 170, 37, 0, pi / 2);
      c.stroke();
    } else {
      c.fillStyle = "#de985b";
      c.beginPath();
      c.arc(527, 127, 68, 0, pi * 2);
      c.fill();
      for (let i = 0; i < 5; i++) {
        const x = 226 + 82 * i;
        const y = [163, 98, 131, 192, 149][i];
        c.fillStyle = i % 2 ? "#1d4344" : "#345958";
        c.fillRect(x, y, 73, 310 - y);
        c.strokeStyle = "#d2bc94";
        c.strokeRect(x, y, 73, 310 - y);
        for (let j = y + 9; j < 294; j += 14) {
          c.fillStyle = j % 3 ? "#aeac82" : "#e6c795";
          c.fillRect(x + 5, j, 59, 3);
        }
        c.fillStyle = "#254347";
        c.fillRect(x + 38, y + 2, 9, 304 - y);
      }
      for (let i = 0; i < 15; i++) {
        c.beginPath();
        c.moveTo(16, 304 + i * 4);
        c.bezierCurveTo(315, 212 + i * 9, 399, 368 + i * 4, 687, 271 + i * 6);
        c.strokeStyle = "#debe8e88";
        c.stroke();
      }
    }
  });
}

function coves(k: Room) {
  // Every moving part stays above the shader's ceiling threshold. When
  // the room compresses, both rings and their cables descend together.
  for (const s of [-1, 1]) {
    k.box(s * 2.061, 3.402, 10.28, 0.242, 0.302, 16.76, bronze, oak);
    k.box(s * 1.928, 3.286, 10.28, 0.027, 0.039, 16.75, 0xfdd99e, on);
    k.box(s * 2.064, 3.229, 10.28, 0.268, 0.038, 16.76, gold, steel);
    for (let i = 0; i < 10; i++) k.box(s * (2.24 + i * 0.124), 3.459, 10.27, 0.071, 0.191, 16.74, i % 3 ? 0x72452b : bronze, oak);
  }
  for (const z of [5.15, 12.7]) {
    const n = 32;
    for (let i = 0; i < n; i++) {
      const angle = (i * 2 * pi) / n;
      const x = 1.147 * Math.sin(angle);
      const u = z + 1.147 * Math.cos(angle);
      k.box(x, 3.231, u, 0.238, 0.127, 0.062, i % 2 ? bronze : gold, steel, angle);
      k.box(x, 3.149, u, 0.231, 0.044, 0.043, 0xfce2a7, on, angle);
      if (i % 4 === 2) k.box(x, 3.43, u, 0.013, 0.308, 0.013, gold, steel);
    }
  }
}

export function gallery(k: Room) {
  coves(k);
  for (const s of [-1, 1]) {
    const x = s * 4.235;
    k.box(x, 1.719, 18.76, 4.804, 3.394, 0.1, 0x563d2a, oak);
    k.box(x, 1.717, 18.686, 3.498, 2.013, 0.091, gold, steel);
    k.box(x, 1.717, 18.626, 3.431, 1.948, 0.038, jade, steel);
    k.sheet(x, 1.717, 18.603, 3.39, 1.915, elevation(s > 0)).material.color.setHex(0xe2c69a);
    k.box(x, 2.78, 18.624, 3.516, 0.047, 0.08, 0xffdf99, on);
    k.box(x, 0.548, 18.601, 4.594, 0.043, 0.082, gold, steel);
    for (const d of [-1, 1]) {
      for (let j = 0; j < 6; j++) {
        k.box(x + d * (1.81 + j * 0.106), 1.668, 18.614, 0.045, 3.297, 0.12, j % 2 ? bronze : gold, steel);
      }
    }
    k.light(x, 18.15, 0xffd18c, 3.73, 0.71);
  }
}
