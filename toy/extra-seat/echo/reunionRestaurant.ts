import * as T from "three";
import { box, glow, half, pi, plane, tube } from "./art";
import {
  bone,
  bronze,
  coal,
  cream,
  gradient,
  metal,
  ring,
  shadowAt,
  spindle,
  turned,
  unlit,
  walnut,
  wine,
} from "./reunionCraft";

// Gold bamboo against dark lacquer. Repeat the two panels either side of
// the powder-room doorway so the real table remains framed in the centre.
export function powderPanels() {
  const bamboo = (side: number) => unlit(208, 628, (c, w, h) => {
      gradient(c, 0, 0, w, h, ["#31231e", "#583528", "#332221"], true);
      c.strokeStyle = "#b38854";
      c.lineWidth = 3;
      c.strokeRect(9, 9, w - 18, h - 18);
      c.lineWidth = 1;
      c.strokeRect(16, 16, w - 32, h - 32);
      c.save();
      c.beginPath();
      c.rect(17, 17, w - 34, h - 34);
      c.clip();
      for (let i = 0; i < 3; i++) {
        c.save();
        c.translate(side > 0 ? 42 + i * 47 : 173 - i * 52, 621);
        c.rotate((i === 1 ? 0.196 : -0.151) * side);
        const tint = ["#8d6743", "#d4a763", "#a77f49"][i];
        c.fillStyle = tint;
        for (let j = 0; j < 7; j++) {
          c.fillRect(0, -85, 5, 83);
          c.fillRect(-1, -84, 7, 2);
          c.translate(0, -87);
          if ((i + j + side) % 3 === 2) continue;
          c.save();
          c.rotate((j % 2 ? 1 : -1) * 0.846 * side);
          c.fillRect(0, -71, 1.55, 70);
          c.translate(0, -55);
          for (let k = 0; k < 4; k++) {
            c.save();
            c.rotate((k - 1.5) * 0.71);
            c.beginPath();
            c.moveTo(0, 0);
            c.quadraticCurveTo(-5, -18, 4, -50);
            c.quadraticCurveTo(7, -25, 0, 0);
            c.fill();
            c.restore();
          }
          c.restore();
        }
        c.restore();
      }
      c.restore();
      c.fillStyle = "#a03524";
      c.fillRect(43, 517, 31, 42);
      c.fillStyle = "#e0b97e";
      c.font = "bold 24px SimSun";
      c.fillText("春", 46, 546);
    });
  for (const s of [-1, 1]) {
    const x = 100 + s * 1.429;
    box(x, 1.649, 50.501, 0.509, 1.414, 0.067, walnut, 2);
    box(x, 1.649, 50.462, 0.472, 1.378, 0.023, bronze);
    plane(bamboo(s), x, 1.649, 50.445, 0.436, 1.316, pi);
    box(x, 0.817, 50.466, 1.006, 0.053, 0.107, walnut, 2);
    box(x, 0.853, 50.451, 1.006, 0.016, 0.094, bronze);
  }
}

// On the way out the camera drops to carpet height. The diamond motif here
// also occurs on the small rug inside the apartment.
function runner() {
  const wool = unlit(
    512,
    512,
    (c, w, h) => {
      for (const s of [-1, 1]) {
        const x = 256 + 197 * s;
        c.fillStyle = "#4a18158a";
        c.fillRect(x - 15, 0, 30, h);
        c.fillStyle = "#f1cd867b";
        c.fillRect(x - 15, 0, 2, h);
        c.fillRect(x + 13, 0, 2, h);
        for (let j = 0; j < 16; j++) {
          c.save();
          c.translate(x, 16 + j * 32);
          c.rotate(pi / 4);
          c.strokeStyle = "#f5b16c73";
          c.lineWidth = 1.61;
          c.strokeRect(-6, -6, 12, 12);
          c.restore();
        }
      }
      c.translate(256, 256);
      for (let j = -4; j <= 4; j++) {
        for (let i = -2; i <= 2; i++) {
          c.save();
          c.translate(78 * i, 64 * j);
          c.rotate(pi / 4);
          c.strokeStyle = "#d48a5159";
          c.lineWidth = 1.5;
          c.strokeRect(-13, -13, 26, 26);
          c.strokeRect(-7, -7, 14, 14);
          c.fillStyle = "#edbb7149";
          c.fillRect(-2, -2, 4, 4);
          c.restore();
        }
      }
      for (let i = 0; i < 12; i++) {
        c.rotate(pi / 6);
        c.fillStyle = "#380e0e42";
        c.strokeStyle = "#f4bf724c";
        c.beginPath();
        c.ellipse(0, -69, 14, 41, 0, 0, 2 * pi);
        c.fill();
        c.stroke();
      }
      c.resetTransform();
      for (let i = 0; i < 27312; i++) {
        c.fillStyle = i % 3 ? "#3414132b" : "#e9b58323";
        c.fillRect((((i * 2377) % 4093) * w) / 4093, (((i * i * 97) % 3977) * h) / 3977, 2, 0.8);
      }
    },
    true,
  );
  wool.map!.wrapT = T.RepeatWrapping;
  wool.map!.repeat.set(1, 6);
  plane(wool, 100, 0.021, 72.946, 1.877, 12.181, 0, 0, -half);
}

function guestLift() {
  const steel = unlit(512, 576, (c, w, h) => {
    gradient(c, 0, 0, w, h, [
      "#281f19",
      "#724f37",
      "#bc9768",
      "#736149",
      "#4e3c2a",
      "#8e6944",
      "#ac8b69",
      "#644b35",
      "#36251b",
    ]);
    gradient(c, 0, 0, w, h, ["#21190fed", "#ffe0bc41", "#311d0d3e", "#0c1314ba"], true);
    for (let i = 0; i < 2724; i++) {
      c.fillStyle = i % 2 ? "#1f160b12" : "#efdfce18";
      c.fillRect(((i * 73) % 573) - 148, (((i * i * 33) % 4129) * h) / 4129, 241, 0.85);
    }
    c.fillStyle = "#271912";
    c.fillRect(w / 2 - 2, 0, 5, h);
    c.fillStyle = "#e2bd8a";
    c.fillRect(w / 2 + 3, 0, 2, h);
    c.fillRect(0, h - 30, w, 2);
  });
  plane(steel, 100, 1.212, 78.917, 1.932, 2.417, pi);
  for (const s of [-1, 1]) {
    box(100 + s * 1.057, 1.224, 78.956, 0.126, 2.448, 0.243, walnut, 2);
    box(100 + s * 1.017, 1.224, 78.825, 0.04, 2.448, 0.033, bronze);
  }
  box(100, 2.445, 78.956, 2.258, 0.076, 0.243, bronze);
  box(100, 0.009, 78.911, 1.973, 0.024, 0.262, metal);
  box(98.668, 1.291, 78.988, 0.162, 0.611, 0.082, bronze);
  box(98.668, 1.444, 78.935, 0.126, 0.194, 0.024, coal);
  for (const y of [1.052, 1.206]) {
    tube(98.668, y, 78.953, 98.668, y, 78.906, 0.048, coal);
    tube(98.668, y, 78.913, 98.668, y, 78.901, 0.037, metal);
  }
  ring(98.668, 1.052, 78.899, 0.044, 0.005, bronze, 0, 0, 16);
  glow(98.668, 1.059, 78.882, 0xff9548, 0.29, 0.223, 0.264);
}

function teaCart() {
  // Beyond the occupied stretch of carpet. The service side retains its
  // own little signs of a late shift, even with every dining room closed.
  const x = 98.918;
  const z = 75.445;
  shadowAt(x, z, 1.118, 1.723);
  for (const u of [-0.226, 0.226]) {
    for (const v of [-0.481, 0.481]) {
      tube(x + u, 0.132, z + v, x + u, 0.963, z + v, 0.019, bronze);
      tube(x + u - 0.021, 0.092, z + v, x + u + 0.021, 0.092, z + v, 0.087, coal);
      tube(x + u - 0.027, 0.092, z + v, x + u + 0.027, 0.092, z + v, 0.049, metal);
    }
  }
  for (const y of [0.213, 0.808]) {
    box(x, y, z, 0.521, 0.048, 1.048, walnut, 2);
    box(x, y + 0.031, z, 0.499, 0.017, 1.031, bronze);
    for (const s of [-1, 1]) {
      box(x + s * 0.248, y + 0.061, z, 0.018, 0.052, 1.041, bronze);
      box(x, y + 0.061, z + s * 0.511, 0.491, 0.052, 0.017, bronze);
      tube(x - 0.226, 0.958, z + s * 0.481, x + 0.226, 0.958, z + s * 0.481, 0.022, metal);
    }
  }
  for (let j = 0; j < 4; j++) box(x, 0.295 + 0.076 * j, z, 0.301, 0.074, 0.631, j % 2 ? wine : cream);
  for (const v of [-0.31, 0.018]) {
    for (let j = 0; j < 5; j++) {
      turned(
        x,
        0.847 + 0.031 * j,
        z + v,
        [
          [0.056, 0],
          [0.071, 0.017],
          [0.115, 0.079],
          [0.109, 0.078],
          [0.041, 0.016],
        ],
        bone,
        16,
      );
    }
  }
  turned(
    x,
    0.847,
    z + 0.337,
    [
      [0.085, 0],
      [0.091, 0.028],
      [0.09, 0.281],
      [0.057, 0.317],
      [0.056, 0.369],
      [0, 0.372],
    ],
    0x2a5350,
    20,
  );
  spindle(x, 1.231, z + 0.337, 0.062, 0.046, bronze);
  ring(x, 1.033, z + 0.251, 0.074, 0.012, coal, half, 0, 17);
}

export function serviceHall() {
  runner();
  teaCart();
  guestLift();
}
