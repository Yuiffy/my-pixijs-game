import * as T from "three";
import { bright, label, piece, pi } from "./art";

const paper = bright(0xded1ae);
const steel = bright(0xb1ab95);
const red = bright(0xae3829);
const iron = bright(0x282a2e);
// A carried object on the sill is the same mesh the player found, including handwriting.
export function keepsake(i: number) {
  const g = new T.Group();
  if (i === 0) {
    for (const s of [-1, 1]) {
      const p = new T.Group();
      g.add(p);
      p.rotation.y = s * 0.21;
      p.position.set(s * 0.083, 0, 0);
      piece(p, bright(0x87b7c9), 0, 0.028, 0, 0.211, 0.152, 0.012).rotation.x =
        -1.18;
      label(
        0,
        0.037,
        -0.014,
        0.208,
        0.149,
        pi,
        "棉川南 → 广州南",
        "01 车　02 排",
        "#86b7ca",
        "#182831",
        0,
        p,
      ).rotation.x = 1.18;
    }
  } else if (i === 1) {
    piece(g, red, 0, 0.194, 0, 0.22, 0.386, 0.22, 2);
    piece(g, steel, 0, 0.42, 0, 0.216, 0.095, 0.216, 2);
    piece(g, paper, 0, 0.336, 0, 0.222, 0.016, 0.222, 2);
    piece(g, steel, 0.13, 0.213, 0, 0.043, 0.231, 0.056);
    for (const s of [-1, 1]) piece(g, steel, 0.116, 0.216 + s * 0.112, 0, 0.093, 0.03, 0.052);
    label(
      0,
      0.23,
      -0.114,
      0.134,
      0.096,
      pi,
      "小宁",
      "",
      "#e9d5a8",
      "#8f2717",
      0.07,
      g,
    );
  } else if (i === 2) {
    const ring = new T.Mesh(new T.TorusGeometry(0.071, 0.008, 7, 26), steel);
    ring.rotation.x = pi / 2;
    ring.position.set(0, 0.013, 0.057);
    g.add(ring);
    for (let n = 0; n < 3; n++) {
      const key = new T.Group();
      g.add(key);
      key.rotation.y = (n - 1) * 0.69;
      piece(key, steel, 0, 0.012 + n * 0.004, -0.075, 0.029, 0.014, 0.149);
      piece(key, steel, 0.018, 0.012 + n * 0.004, -0.132, 0.03, 0.014, 0.026);
    }
    piece(g, red, 0.097, 0.022, 0.052, 0.086, 0.017, 0.112).rotation.y = 0.65;
  } else if (i === 3) {
    piece(g, bright(0x194560), 0, 0.142, 0, 0.194, 0.281, 0.024).rotation.x =
      -0.18;
    piece(g, steel, 0, 0.294, -0.035, 0.076, 0.032, 0.036);
    label(
      0,
      0.11,
      -0.043,
      0.183,
      0.121,
      pi,
      "周 宁",
      "临时通行证",
      "#cacbbd",
      "#1c2734",
      0,
      g,
    ).rotation.x = 0.18;
    piece(g, paper, 0, 0.212, -0.058, 0.08, 0.065, 0.01);
    piece(g, iron, 0, 0.216, -0.067, 0.04, 0.047, 0.026, 1);
  } else if (i === 4) {
    piece(g, red, 0, 0.103, 0, 0.293, 0.204, 0.043);
    label(
      0,
      0.118,
      -0.024,
      0.279,
      0.168,
      pi,
      "平 安",
      "爸",
      "#992918",
      "#fadd88",
      0,
      g,
    );
  } else if (i === 5 || i === 6) {
    piece(g, paper, 0, 0.081, 0, 0.327, 0.213, 0.031).rotation.x = -0.76;
    label(
      0,
      0.101,
      -0.024,
      0.329,
      0.212,
      pi,
      i === 5 ? "业 务 回 单" : "妈，见字好",
      i === 5 ? "提前支取   150,000" : "7,600 － 5,039 ……",
      i === 5 ? "#b7cac3" : "#e6d6b8",
      i === 5 ? "#23484c" : "#49332b",
      0,
      g,
    ).rotation.x = 0.76;
  } else if (i === 7) {
    piece(g, paper, 0, 0.023, 0, 0.277, 0.039, 0.277, 2);
    piece(g, red, 0, 0.133, 0, 0.167, 0.215, 0.171, 1);
    piece(g, bright(0xf8b233), 0, 0.17, -0.066, 0.051, 0.039, 0.038, 1);
  } else {
    piece(g, iron, 0, 0.109, 0, 0.339, 0.22, 0.141);
    piece(g, steel, 0, 0.144, -0.073, 0.216, 0.102, 0.013);
    for (const s of [-1, 1]) piece(g, iron, s * 0.069, 0.141, -0.083, 0.056, 0.056, 0.01, 1);
    for (let j = 0; j < 5; j++) piece(
        g,
        j === 4 ? red : steel,
        -0.112 + j * 0.056,
        0.227,
        0,
        0.046,
        0.018,
        0.048,
      );
    label(
      0,
      0.049,
      -0.075,
      0.21,
      0.042,
      pi,
      "小宁　周岁",
      "",
      "#c5b697",
      "#31221a",
      0,
      g,
    );
  }
  return g;
}
