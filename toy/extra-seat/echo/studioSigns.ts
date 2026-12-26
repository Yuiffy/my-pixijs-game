import * as T from "three";
import { F, print, type StudioBuild } from "./studioBuild";

declare const scans: Record<string, string>;
export const song = "STSong, SimSun, serif";
export const hei = "'Microsoft YaHei', sans-serif";
export const stock = {
  dark: 0x241d1b,
  old: 0x463327,
  brass: 0xba8947,
  white: 0xf1debb,
  teal: 0x205152,
  red: 0x973422,
  steel: 0x879293,
};

export function proofs() {
  const name = "studio-proof.webp";
  const tex = new T.TextureLoader().load(typeof scans === "undefined" ? `panoramas/${name}` : scans[name]);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Six full-frame 35 mm prints share one atlas. Keep the edges inside the
// exposure so trilinear filtering doesn't pick up the neighbouring negative.
export function proof(
  b: StudioBuild,
  map: T.Texture,
  i: number,
  x: number,
  y: number,
  z: number,
  size: number,
  yaw: number,
  frame = true,
  tilt = 0,
) {
  const sin = Math.sin(yaw);
  const cos = Math.cos(yaw);
  if (frame) {
    b.box(x - sin * 0.029, y, z - cos * 0.029, size, size, 0.052, stock.old, F.wood, yaw);
    b.box(x, y, z, size * 0.937, size * 0.937, 0.013, stock.white, F.cloth, yaw);
  }
  const w = size * (frame ? 0.81 : 1);
  const q = b.panel(map, x + sin * 0.0071, y, z + cos * 0.0071, w, w, yaw, 0xdac9b4, 0, tilt);
  const uv = q.geometry.getAttribute("uv");
  for (let j = 0; j < uv.count; j++) {
    const u = uv.getX(j) * 0.974 + 0.013;
    const v = uv.getY(j) * 0.974 + 0.013;
    uv.setXY(j, ((i % 3) + u) / 3, (1 - Math.floor(i / 3) + v) / 2);
  }
  return q;
}

export function plate(
  b: StudioBuild,
  title: string,
  foot: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  yaw: number,
  back = "#153e40",
  color = "#f8dfae",
  glow = false,
) {
  const map = print(Math.ceil((220 * w) / h), 220, (c, width, height) => {
    c.fillStyle = back;
    c.fillRect(0, 0, width, height);
    c.strokeStyle = color;
    c.lineWidth = 3;
    c.strokeRect(10, 10, width - 20, height - 20);
    c.fillStyle = color;
    c.textAlign = "center";
    c.font = `bold ${foot ? 89 : 113}px ${hei}`;
    c.fillText(title, width / 2, foot ? 115 : 151, width - 52);
    if (foot) {
      c.font = `43px ${hei}`;
      c.fillText(foot, width / 2, 181, width - 54);
    }
  });
  const sin = Math.sin(yaw);
  const cos = Math.cos(yaw);
  b.box(x - sin * 0.032, y, z - cos * 0.032, w + 0.043, h + 0.041, 0.057, stock.dark, F.metal, yaw);
  const label = b.panel(map, x, y, z, w, h, yaw);
  if (glow) {
    b.glow(x + sin * 0.054, y, z + cos * 0.054, w * 1.43, h * 1.93, 0xf7ab6e, 0.152);
    b.animate(() => label.material.color.setRGB(1, 1, 1));
  }
  return label;
}

export function arch(b: StudioBuild, z: number, x: number, w: number, h: number, gold = false) {
  const oak = gold ? stock.old : 0x2a2626;
  for (const side of [-1, 1]) {
    const q = x + side * (w / 2 + 0.052);
    b.box(q, h / 2, z, 0.136, h, 0.337, oak, F.wood);
    b.box(q, h / 2, z, 0.045, h, 0.363, gold ? stock.brass : 0x44352f, F.metal);
  }
  b.box(x, h + 0.06, z, w + 0.235, 0.131, 0.352, oak, F.wood);
  b.box(x, h + 0.02, z, w + 0.115, 0.026, 0.371, gold ? stock.brass : stock.steel, F.metal);
  b.box(x, 0.012, z, w, 0.024, 0.31, oak, F.metal);
  for (let i = -2; i <= 2; i++) b.box(x, 0.026, z + i * 0.058, w - 0.013, 0.004, 0.006, 0xb9a57c, F.metal);
}

export function lamp(b: StudioBuild, x: number, h: number, z: number, r: number, red = false) {
  b.cyl(x, (3.343 + h) / 2, z, 0.013, 3.343 - h, 0x271b14, F.matte);
  b.cyl(x, 3.308, z, 0.084, 0.071, 0x38332e, F.metal);
  b.cyl(x, h + 0.114, z, 0.057, 0.142, 0x705235, F.metal);
  b.cyl(x, h, z, r, 0.161, red ? 0x3d2321 : 0x285049, F.metal, 0, 0, 0, true);
  b.cyl(x, h - 0.087, z, r * 0.95, 0.021, red ? 0xff3d12 : 0xffeabe, red ? F.red : F.bulb);
  b.glow(x, h - 0.114, z, r * 5.62, r * 3.59, red ? 0xff2b0c : 0xffc476, red ? 0.83 : 0.55, !red);
}
