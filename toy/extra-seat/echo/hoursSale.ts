import { paint, pi } from "./art";
import { ownResources } from "./firstFrame";
import { hallX, stops } from "./afterHours";
import { cloth, half, oak, on, shell, steel, velvet, type Room } from "./hoursKit";
import { scaleModel } from "./hoursSaleModel";
import { gallery } from "./hoursSaleHall";
import { queueScreens } from "./clinicArt";
import { ticket } from "./clinic";
import { displays } from "./hoursSaleDisplays";

const brass = 0xc29056;
const jade = 0x25534a;
const wood = 0x603d2d;
const cream = 0xe7d7b9;

function contract(signed: boolean) {
  return paint(414, 558, (c, w, h) => {
    c.fillStyle = "#ecdfc6";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#ba965e";
    c.strokeRect(13, 12, w - 26, h - 24);
    c.textAlign = "center";
    c.fillStyle = "#795638";
    c.font = "bold 23px SimSun";
    c.fillText("云　岸　里", w / 2, 57);
    c.font = "bold 36px SimSun";
    c.fillText("定 金 签 收 单", w / 2, 112);
    c.fillStyle = "#4a3930";
    c.fillRect(27, 145, w - 54, 2);
    c.font = "23px SimSun";
    c.textAlign = "left";
    ["房号　　　Ａ座　１８０４", "付款人　　周宁", "定金　　　人民币　　　　元", "签名"].forEach(
      (line, i) => {
        c.fillText(line, 39, 197 + i * 64);
        c.fillRect(37, 211 + i * 64, w - 74, 1);
      },
    );
    c.font = "17px SimSun";
    c.fillText("第一联　存根　　　　第二联　客户", 39, 515);
    if (!signed) return;
    c.translate(290, 408);
    c.rotate(0.146);
    c.fillStyle = "#a42a1acc";
    c.strokeStyle = c.fillStyle;
    c.lineWidth = 7;
    c.beginPath();
    c.arc(0, 0, 73, 0, pi * 2);
    c.stroke();
    c.textAlign = "center";
    c.font = "bold 42px SimSun";
    c.fillText("收 讫", 0, 12);
  });
}

function collection(k: Room) {
  const x = stops.assign.x - hallX;
  const z = 16.78;
  k.shade(x, z, 3.1, 1.66, 0.96);
  k.light(x, z - 0.41, 0xffaf75, 2.76, 0.89);
  k.box(x, 0.481, z, 1.976, 0.961, 0.904, 0x4b241c, oak);
  for (const y of [0.073, 0.19, 0.884, 0.966]) {
    k.box(x, y, z, 2.012, 0.024, 0.93, brass, steel);
  }
  for (const s of [-1, 1]) {
    for (let n = 0; n < 16; n++) {
      k.cyl(
        x + s * (0.419 + n * 0.036),
        0.532,
        z - 0.449,
        0.017,
        0.66,
        n % 4 === 0 ? brass : wood,
        n % 4 === 0 ? steel : oak,
      );
    }
    k.box(x + s * 0.99, 0.538, z, 0.035, 0.682, 0.932, wood, oak);
    k.box(x + s * 0.982, 0.538, z - 0.469, 0.039, 0.682, 0.008, 0xffba79, on);
  }
  k.box(x, 0.923, z, 2.017, 0.023, 0.937, 0xffb86d, on);
  k.box(x, 0.99, z, 2.123, 0.07, 1.072, 0xa9846c, shell);
  k.box(x, 1.028, z, 2.106, 0.015, 1.059, brass, steel);
  k.box(x, 1.042, z, 2.107, 0.024, 1.061, 0x452b28, shell);
  k.box(x, 1.06, z - 0.165, 0.954, 0.01, 0.59, 0x783e31, cloth);
  k.box(x, 1.073, z - 0.155, 0.347, 0.018, 0.466, 0x5b3327, oak);
  k.box(x, 1.085, z - 0.155, 0.314, 0.011, 0.418, 0xd9cba8);
  const blank = contract(false);
  const paid = contract(true);
  const paper = k.sheet(x, 1.092, z - 0.155, 0.309, 0.416, blank, pi, -half);
  ownResources(paper, blank, paid);
  k.box(x, 1.101, z + 0.049, 0.14, 0.012, 0.041, brass, steel);
  // Rubber stamp on its pad. The paper changes only once the player decides.
  k.box(x + 0.313, 1.077, z - 0.119, 0.142, 0.028, 0.121, 0x321f1e, shell);
  k.box(x + 0.314, 1.092, z - 0.118, 0.128, 0.012, 0.104, 0x8b1e14);
  k.cyl(x + 0.314, 1.116, z - 0.12, 0.045, 0.035, 0x9b4334, shell);
  k.cyl(x + 0.314, 1.159, z - 0.12, 0.017, 0.068, 0x42211d, oak);
  k.orb(x + 0.314, 1.196, z - 0.12, 0.081, 0.053, 0.081, 0x632822, shell);
  k.cyl(x - 0.355, 1.089, z - 0.052, 0.063, 0.042, brass, steel);
  k.line(x - 0.34, 1.106, z - 0.071, x - 0.35, 1.259, z - 0.154, 0.011, 0x222827);
  k.line(x - 0.351, 1.256, z - 0.154, x - 0.352, 1.29, z - 0.169, 0.009, brass);
  k.line(x - 0.237, 1.084, z - 0.365, x - 0.228, 1.084, z - 0.136, 0.009, 0x253f36);
  k.line(x - 0.237, 1.084, z - 0.365, x - 0.24, 1.079, z - 0.397, 0.005, brass);
  for (let n = 0; n < 3; n++) {
    k.box(
      x - 0.74,
      1.082 + n * 0.051,
      z + 0.082,
      0.42,
      0.044,
      0.49,
      n === 2 ? 0x802825 : wood,
      cloth,
      -0.06 * n,
    );
    k.box(x - 0.74, 1.084 + n * 0.051, z + 0.082, 0.405, 0.034, 0.498, 0xd1c19e, 0, -0.06 * n);
  }
  const labelX = x + 0.378;
  k.box(labelX, 1.092, z + 0.225, 1.116, 0.069, 0.245, wood, oak);
  k.box(labelX, 1.268, z + 0.233, 1.042, 0.336, 0.077, brass, steel);
  k.sign(labelX, 1.268, z + 0.192, 1.006, 0.3, "定 金 签 收", "", "#752817", "#ffdd9e");
  const glow = k.glow(labelX, 1.196, z + 0.113, 1.32, 0.48, 0xff833e, 0.14);
  k.steps.push((h, t) => {
    const focused = h.charging === "assign";
    glow.material.opacity = focused
      ? 0.23 + 0.38 * h.held
      : h.confirmed && !h.done
        ? 0.21 + 0.071 * Math.sin(t * 2.13)
        : 0.065;
    paper.material.map = h.choice === false ? paid : blank;
  });
}

function reminder(k: Room, x: number, y: number, z: number) {
  const slip = paint(498, 317, (c, w, h) => {
    c.fillStyle = "#e2dec8";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#2e6663";
    c.fillRect(0, 0, w, 44);
    c.fillStyle = "#f1e9d0";
    c.font = "bold 26px SimSun";
    c.fillText("门 诊 挂 号 单", 18, 31);
    c.fillStyle = "#24413b";
    c.font = "bold 60px SimSun";
    c.fillText("口腔科", 26, 128);
    c.font = "30px SimSun";
    c.fillText("复 诊", 267, 126);
    c.fillRect(25, 158, w - 50, 2);
    c.font = "bold 25px SimSun";
    c.fillText("候诊号", 28, 207);
    c.font = "bold 38px monospace";
    c.fillText("017", 36, 262);
    for (let a = 182; a < 460; a += 6) {
      c.fillRect(a, 191, 2 + Math.cos(a) * 1.7, 67);
    }
    c.fillStyle = "#aea88f";
    c.fillRect(0, 172, w, 4);
    c.fillStyle = "#fff8dc";
    c.fillRect(0, 176, w, 3);
  });
  k.box(x + 0.008, y + 0.002, z - 0.005, 0.18, 0.004, 0.28, 0x958776, 0, 0);
  const note = k.sheet(x, y + 0.006, z, 0.279, 0.178, slip, half, -half);
  k.steps.push(({ clinic }) => {
    const lean = clinic.lift * 0.28;
    note.rotation.x = -half + lean;
    note.position.y = y + 0.006 + 0.089 * Math.sin(lean);
    note.position.x = x + 0.089 * (1 - Math.cos(lean));
    note.visible = clinic.age < 0.33 && !clinic.held;
  });
  // A faded checked handkerchief, folded to keep one edge clean.
  const u = x - 0.036;
  const v = z - 0.336;
  for (let i = 0; i < 3; i++) {
    k.box(u, y + 0.008 + i * 0.012, v, 0.289, 0.015, 0.288, 0x94b7b3, cloth, -0.063 * (2 - i));
  }
  for (let i = -3; i <= 3; i++) {
    k.box(u + i * 0.04, y + 0.04, v, 0.005, 0.0018, 0.287, 0x52716f, cloth);
    k.box(u, y + 0.041, v + i * 0.04, 0.287, 0.0016, 0.005, 0x466961, cloth);
  }
  k.box(u + 0.125, y + 0.048, v, 0.039, 0.015, 0.281, 0xb7d0c7, cloth, 0, 0, 0.19);
  // Small open case with a partial plate and a gap in the row of teeth.
  k.orb(u, y + 0.048, v, 0.143, 0.022, 0.15, 0x46615b);
  k.cyl(u, y + 0.066, v, 0.075, 0.031, 0xe9dec4, shell);
  k.cyl(u, y + 0.082, v, 0.066, 0.004, 0x9fa696, shell);
  k.cyl(u, y + 0.085, v, 0.061, 0.004, 0xccc4a7);
  k.cyl(u - 0.086, y + 0.13, v, 0.072, 0.016, 0xf2e9ce, shell, 0, 1.314);
  k.cyl(u - 0.077, y + 0.128, v, 0.06, 0.005, 0xbcc6b9, shell, 0, 1.314);
  for (let i = -6; i <= 6; i++) {
    const a = i * 0.326;
    const X = u + 0.039 * Math.cos(a);
    const Z = v + 0.037 * Math.sin(a);
    k.orb(X, y + 0.094, Z, 0.03, 0.02, 0.025, 0xcc876c, shell, -a);
    if (i !== 2) {
      k.orb(
        X + 0.003 * Math.cos(a),
        y + 0.105,
        Z + 0.003 * Math.sin(a),
        0.013,
        0.019,
        0.011,
        i === -5 ? brass : 0xffffe4,
        shell,
        -a,
      );
    }
  }
}

function waiting(k: Room) {
  const x = -5.39;
  const z = stops.release.z - 0.254;
  k.shade(x, z, 1.85, 1.94, 0.97);
  k.light(x + 0.24, z, 0x97efdb, 2.51, 0.88);
  k.box(x, 0.277, z, 0.922, 0.204, 0.945, wood, oak);
  k.box(x, 0.354, z, 0.94, 0.02, 0.971, brass, steel);
  k.box(x + 0.051, 0.428, z, 0.798, 0.146, 0.862, 0x799985, velvet);
  k.box(x + 0.065, 0.501, z, 0.743, 0.01, 0.802, 0x778f7e, cloth);
  k.orb(x + 0.426, 0.431, z, 0.156, 0.161, 0.887, 0x6c8c7b, velvet);
  k.line(x + 0.461, 0.481, z - 0.406, x + 0.461, 0.481, z + 0.406, 0.009, 0x97a690, cloth);
  for (const s of [-1, 1]) {
    for (const j of [-1, 1]) {
      const u = x + s * 0.392;
      const v = z + j * 0.424;
      k.line(u, 0.28, v, u + 0.039 * s, 0.024, v + 0.026 * j, 0.032, wood, oak);
      k.cyl(u + 0.039 * s, 0.036, v + 0.026 * j, 0.033, 0.057, brass, steel);
      k.shade(u + 0.039 * s, v + 0.026 * j, 0.234, 0.241, 0.8);
    }
    k.box(x + 0.006, 0.494, z + s * 0.458, 0.91, 0.285, 0.104, jade, velvet);
    k.box(x, 0.635, z + s * 0.458, 0.898, 0.049, 0.115, wood, oak);
    k.box(x + 0.039, 0.663, z + s * 0.458, 0.793, 0.008, 0.084, brass, steel);
    k.orb(x + 0.429, 0.505, z + s * 0.458, 0.147, 0.262, 0.109, jade, velvet);
  }
  k.box(x - 0.449, 0.753, z, 0.105, 0.89, 1.012, wood, oak, 0, 0, 0.167);
  k.box(x - 0.353, 0.808, z, 0.16, 0.691, 0.979, jade, velvet, 0, 0, 0.167);
  for (let i = -2; i <= 2; i++) {
    for (const row of [-1, 1]) {
      k.orb(
        x - 0.306 - 0.024 * row,
        0.831 + 0.145 * row,
        z + 0.177 * i,
        0.191,
        0.424,
        0.279,
        0x315d51,
        velvet,
        0,
        0,
        0.167,
      );
    }
    k.orb(x - 0.233, 0.831, z + 0.177 * i, 0.029, 0.026, 0.026, 0x927345, steel);
  }
  for (const s of [-1, 1]) {
    k.line(x - 0.217, 0.516, z + s * 0.477, x - 0.326, 1.136, z + s * 0.477, 0.008, 0x9f8859, cloth);
    k.line(x + 0.404, 0.645, z + s * 0.521, x - 0.414, 0.645, z + s * 0.521, 0.006, brass, steel);
  }
  k.line(x - 0.326, 1.136, z - 0.477, x - 0.326, 1.136, z + 0.477, 0.008, 0x9f8859, cloth);
  k.box(x - 0.522, 1.193, z, 0.103, 0.024, 0.985, brass, steel);
  reminder(k, ticket.x, ticket.y - 0.006, ticket.z);
  // The second cup has gone cold. The other place stays empty.
  const v = z + 0.904;
  k.shade(x, v, 0.77, 0.79);
  k.cyl(x, 0.048, v, 0.215, 0.064, wood, oak);
  k.vase(x, 0.29, v, 0.123, 0.44, jade);
  k.cyl(x, 0.522, v, 0.239, 0.044, brass, steel);
  k.cyl(x, 0.552, v, 0.232, 0.018, 0xe4c9a1, shell);
  for (const i of [-1, 1]) {
    const X = x + 0.081 * i;
    const Z = v + 0.038 * i;
    k.cyl(X, 0.569, Z, 0.067, 0.013, cream, shell);
    k.vase(X, 0.626, Z, 0.052, 0.104, cream);
    k.cyl(X, 0.677, Z, 0.047, 0.005, 0x8e4d24, shell);
    k.cyl(X, 0.658, Z, 0.051, 0.008, brass, steel);
  }
  // A banker’s lamp throws a pool of green light over the chair.
  k.cyl(x - 0.134, 0.587, v + 0.078, 0.088, 0.05, brass, steel);
  k.line(x - 0.134, 0.58, v + 0.078, x - 0.134, 1.477, v + 0.078, 0.014, brass);
  k.line(x - 0.134, 1.477, v + 0.078, x - 0.134, 1.477, v - 0.216, 0.014, brass);
  k.cyl(x - 0.134, 1.408, v - 0.19, 0.058, 0.143, brass, steel);
  k.orb(x - 0.134, 1.34, v - 0.19, 0.261, 0.197, 0.329, 0x214a3b, shell);
  k.orb(x - 0.134, 1.291, v - 0.19, 0.243, 0.112, 0.305, 0xc2ffdf, on);
  const glow = k.glow(x - 0.038, 1.252, v - 0.226, 1.01, 0.78, 0x93ffda, 0.17);
  k.steps.push((h, t) => {
    const resting = h.charging === "release";
    glow.material.opacity = resting
      ? 0.33 + 0.29 * h.held
      : h.confirmed && !h.done
        ? 0.275 + 0.066 * Math.sin(t * 2.13)
        : 0.139;
  });
}

export function showroom(k: Room) {
  gallery(k);
  scaleModel(k);
  collection(k);
  waiting(k);
  displays(k);
  queueScreens(k);
}
