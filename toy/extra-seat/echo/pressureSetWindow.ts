import { half, paint, pi } from "./art";
import type { Furnishing } from "./reunionFurniture";
import { sheet, type Palette } from "./pressureSetKit";

// One decal on the inside of the glass. Most of the centre is left clear
// for the family close-up. No new scene capture or animated canvas upload.
function steamedGlass() {
  return paint(768, 384, (c, w, h) => {
    const halo = c.createLinearGradient(0, 0, 0, h);
    halo.addColorStop(0, "#bce7ea38");
    halo.addColorStop(0.47, "#90e3ef0a");
    halo.addColorStop(0.9, "#93d8e437");
    halo.addColorStop(1, "#c5e9ea91");
    c.fillStyle = halo;
    c.fillRect(0, 0, w, h);
    let seed = 731;
    const next = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let i = 0; i < 1430; i++) {
      const x = next() * w;
      const y = (i % 4 ? next() : 1 - next() ** 4) * h;
      const r = 0.4 + 1.58 * next() ** 3;
      if (i % 39 === 1) {
        c.strokeStyle = "rgba(219,236,228,.22)";
        c.lineWidth = r * 0.83;
        c.beginPath();
        c.moveTo(x, y);
        c.bezierCurveTo(x + 1, y - 49, x - 7, y - 24, x - 3, y - 78);
        c.stroke();
      }
      c.fillStyle = "rgba(15,30,32,.38)";
      c.beginPath();
      c.ellipse(x, y, r * 0.88, r * 1.27, 0.1, 0, 2 * pi);
      c.fill();
      c.fillStyle = i % 6 ? "#cbe5e387" : "#fff4c8b8";
      c.fillRect(x - 0.6 * r, y + 0.23 * r, 1.2 * r, 0.7 * r);
    }
    // A double layer of red paper cut into a plum flower, slowly bleaching.
    for (const s of [-1, 1]) {
      c.save();
      c.translate(w / 2 + 244 * s, 144);
      c.rotate(s * 0.083);
      c.fillStyle = "#b12316da";
      c.strokeStyle = "#b62516df";
      c.lineWidth = 2.7;
      c.beginPath();
      c.arc(0, 0, 37, 0, 2 * pi);
      c.stroke();
      c.beginPath();
      c.arc(0, 0, 10.2, 0, 2 * pi);
      c.fill();
      for (let i = 0; i < 8; i++) {
        c.rotate(pi / 4);
        c.beginPath();
        c.moveTo(0, 6);
        c.bezierCurveTo(16, 16, 4, 26, 0, 37);
        c.bezierCurveTo(-4, 26, -16, 16, 0, 6);
        c.stroke();
        c.beginPath();
        c.ellipse(0, 22, 2, 5.6, 0, 0, 2 * pi);
        c.fill();
      }
      c.restore();
    }
  });
}

function springOnions(k: Furnishing, x: number, z: number) {
  k.vessel(x, 0.932, z, [[0.037, 0], [0.053, 0.011], [0.058, 0.132], [0.061, 0.145], [0.056, 0.153], [0.052, 0.136], [0, 0.122]], 0xede1bd);
  for (const y of [0.952, 1.071]) k.circlet(x, y, z, 0.055, 0.0043, 0x2c6372);
  for (let j = 0; j < 12; j++) {
    const a = j * 2.4;
    const dx = Math.cos(a);
    const dz = Math.sin(a);
    const end = 1.21 + 0.107 * Math.sin(j * 18.13) + 0.052 * (j % 2);
    k.filament([
      [x + dx * 0.017, 1.057, z + dz * 0.033],
      [x + dx * 0.066, end * 0.69 + 0.351, z + dz * 0.053],
      [x + dx * (0.084 + 0.097 * (j % 2)), end, z + dz * 0.106],
    ], 0.009, [0x5c903e, 0x8da83c, 0x3e7546][j % 3], 5);
  }
}

export function winter(p: Palette, k: Furnishing) {
  // Bright inner edge and deeper channel are visible against a dark street.
  k.cuboid(0, 0.886, 3.21, 3.17, 0.078, 0.306, 0x87522c, 0.004);
  k.cuboid(0, 0.928, 3.21, 3.21, 0.012, 0.329, 0xdebd83);
  k.cuboid(0, 2.056, 3.253, 2.925, 0.014, 0.044, 0x8b8561);
  for (const side of [-1, 1]) {
    const x = side * 0.736;
    k.cuboid(x, 1.63, 3.293, 0.047, 1.47, 0.069, 0x283e40);
    k.cuboid(x + side * 0.012, 1.63, 3.254, 0.011, 1.47, 0.025, 0xbba378);
    k.cuboid(0.052 * side, 1.62, 3.249, 0.019, 1.465, 0.017, 0x998567);
    k.cuboid(0.05 * side, 1.482, 3.206, 0.028, 0.158, 0.027, 0xd8a652, 0.002);
    // Shallow metal guards along the bottom of the window only.
    k.cuboid(0, 1.14 + side * 0.131, 3.176, 2.88, 0.021, 0.023, 0x293f43);
    for (let i = 0; i < 5; i++) {
      k.cuboid((i + 0.5) * side * 0.281, 1.106, 3.178, 0.013, 0.363, 0.014, 0x35494b);
    }
  }
  springOnions(k, -1.301, 3.106);
  springOnions(k, -1.143, 3.109);
  const damp = sheet(p.root, steamedGlass(), 0, 1.625, 3.338, 2.985, 1.523);
  damp.opacity = 0.83;
  k.filament([[1.126, 2.46, 3.144], [0.729, 2.327, 3.116], [0.341, 2.393, 3.124]], 0.003, 0x573c24);
  // A handful of tangerine peels drying after New Year.
  for (let i = 0; i < 6; i++) {
    const x = 1.033 - i * 0.118;
    const y = 2.33 + (x - 0.69) ** 2 * 0.63;
    k.cuboid(x, y - 0.012, 3.115, 0.014, 0.057, 0.017, 0xc79452, 0, 0, ((i % 2) - 0.5) * 0.24);
    for (const s of [-1, 1]) {
      k.shape(x + s * 0.019, y - 0.063, 3.118, 0.054, 0.093, 0.024, i % 3 ? 0xde802e : 0xab4f21, 0.53 * i, 0.23, s * 0.42, 7);
    }
  }
  k.circlet(0.341, 2.433, 3.124, 0.04, 0.004, 0xb39051, 0, half, 12);
}
