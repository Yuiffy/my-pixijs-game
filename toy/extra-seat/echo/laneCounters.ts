import { prints } from "./lanePortrait";
import * as T from "three";
import { paint, pi, plane } from "./art";
import type { LaneBatch } from "./laneBatch";

const iron = 0x5a6258;
const trim = 0xb4b3a3;
const ink = 0x1f3232;
const jade = 0x34543d;
const pale = 0xeee1be;
const wood = 0x945831;

function rentals() {
  return ["单间", "一房一厅", "两室整租"].map((kind, i) => {
    const map = paint(184, 241, (c, w, h) => {
      c.fillStyle = "#e0d8ba";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#864328";
      c.fillRect(5, 5, w - 10, 42);
      c.font = "bold 28px Microsoft YaHei";
      c.fillStyle = "#f8ebc7";
      c.fillText(kind, 17, 38);
      c.fillStyle = "#364d43";
      c.font = "bold 26px Georgia";
      c.fillText(["800", "1,350", "2,100"][i], 22, 82);
      c.font = "bold 19px Microsoft YaHei";
      c.fillText("元/月", 110, 82);
      c.fillStyle = "#47716c";
      c.fillRect(17, 102, 148, 81);
      c.fillStyle = "#dedbb5";
      c.fillRect(21, 106, 140, 73);
      c.fillStyle = "#47716c";
      c.fillRect(94, 104, 5, 47);
      c.fillRect(117, 141, 49, 5);
      if (i > 0) c.fillRect(19, 144, 45, 5);
      c.font = "bold 20px SimSun";
      c.fillText(i ? "押二付一" : "随时看房", 23, 219);
    });
    return new T.MeshBasicMaterial({ map, color: 0xe2cea5 });
  });
}

export function displayWindows(b: LaneBatch) {
  const rental = rentals();
  const headshots = prints();
  return (x: number, z: number, a: number, id: number, room: number) => {
    const f = b.frame(x, z, a);
    if (room === 12) {
      for (let i = 0; i < 3; i++) {
        const u = -1.647 + i * 0.18;
        const [q, v] = f.point(u, 0.164);
        const h = 0.152 + (i % 2) * 0.065;
        b.cyl(q, 1.073 + h * 0.5, v, 0.049, h, [0x743321, 0xb5452a, 0x2d4934][i], 1);
        b.cyl(q, 1.073 + h * 0.5, v, 0.052, 0.071, pale);
        b.cyl(q, 1.106 + h, v, 0.032, 0.041, ink);
      }
      for (let i = 0; i < 4; i++) {
        const [u, v] = f.point(1.477, 0.158);
        b.pot(u, 1.116 + 0.047 * i, v, 0.061, 0.089, pale);
        b.cyl(u, 1.143 + 0.047 * i, v, 0.063, 0.013, jade);
      }
      f.box(0.672, 1.153, 0.151, 0.211, 0.161, 0.123, wood);
      for (let i = 0; i < 7; i++) f.rod(
          0.597 + i * 0.024,
          1.174,
          0.139,
          0.581 + i * 0.028,
          1.399 + 0.027 * Math.cos(i * 3.15),
          0.146 + i * 0.004,
          0.008,
          0xdeab67,
          0,
        );
      for (let i = 0; i < 3; i++) {
        const u = -0.681 + i * 0.222;
        f.box(
          u,
          1.812,
          0.148,
          0.173,
          0.333,
          0.017,
          id === 7 ? 0xd9b580 : 0xaa3d27,
          0,
          0,
          0.047 * Math.sin(i * 2.01),
        );
        f.box(u, 1.947, 0.167, 0.041, 0.053, 0.034, ink);
        f.box(u, 1.858, 0.167, 0.131, 0.024, 0.011, pale);
        for (let j = 0; j < 5; j++) f.box(u, 1.798 - 0.023 * j, 0.164, 0.104, 0.008, 0.009, j % 2 ? 0xe5c78a : 0x7d5034);
      }
    } else if (room === 13) {
      for (let i = 0; i < 3; i++) {
        const u = (i - 1) * 0.543;
        const [q, v] = f.point(u, 0.133);
        plane(rental[i], q, 1.116, v, 0.422, 0.557, a, 0.016 * (i - 1), 0, b.root);
        f.box(u, 1.411, 0.144, 0.137, 0.046, 0.017, iron);
        f.rod(u, 1.421, 0.139, u, 1.933, 0.139, 0.004, trim);
      }
    } else if (room === 14) {
      const [q, v] = f.point(1.481, 0.144);
      f.box(1.481, 1.148, 0.114, 0.904, 0.677, 0.051, ink);
      plane(headshots, q, 1.147, v, 0.821, 0.607, a, -0.019, 0, b.root);
      for (let j = 0; j < 6; j++) {
        const h = 0.298 + (j % 4) * 0.057;
        f.box(-0.771 + j * 0.237, 0.682 + h * 0.5, 0.16, 0.203, h, 0.117, j % 2 ? 0xe0c399 : 0x804133);
        f.box(-0.775 + j * 0.237, 0.735 + h * 0.5, 0.221, 0.139, 0.043, 0.011, pale);
      }
    } else if (id === 11) {
      for (const side of [-1, 1]) {
        const [u, v] = f.point(side * 0.523, 0.163);
        b.ring(u, 1.339, v, 0.663, 0.663, ink, a, 0, 0.68);
        b.ring(u, 1.339, v, 0.601, 0.601, trim, a, 0, 0.341);
        for (let i = 0; i < 6; i++) {
          const angle = (i * pi) / 6;
          f.rod(
            side * 0.523 - Math.cos(angle) * 0.301,
            1.339 - Math.sin(angle) * 0.301,
            0.162,
            side * 0.523 + Math.cos(angle) * 0.301,
            1.339 + Math.sin(angle) * 0.301,
            0.172,
            0.004,
            trim,
          );
        }
        f.rod(side * 0.523, 1.642, 0.173, side * 0.523, 1.951, 0.162, 0.014, iron);
      }
    } else if (room === 15) {
      const shades = [0x8b3021, 0x8c5917, 0x367451, 0xc29749, 0x523c2e];
      for (let j = 0; j < 2; j++) {
        const y = 0.711 + j * 0.366;
        f.box(0, y, 0.149, 3.921, 0.027, 0.141, ink, 1);
        for (let i = 0; i < 14; i++) {
          const u = (i - 6.5) * 0.251;
          const h = 0.224 + 0.034 * (i % 4);
          f.box(u, y + h * 0.5 + 0.018, 0.159, 0.202, h, 0.096, shades[Math.floor(i / 3)]);
          f.box(u, y + h * 0.5 + 0.049, 0.211, 0.159, 0.069, 0.011, pale);
          f.box(u, y + h * 0.5 + 0.028, 0.221, 0.127, 0.019, 0.012, ink);
          f.box(u, y + h + 0.018, 0.158, 0.208, 0.023, 0.107, 0xd2b177);
        }
      }
    }
  };
}
