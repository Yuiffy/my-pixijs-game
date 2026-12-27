import * as T from "three";
import { half, paint, pi, plane } from "./art";
import { pool, sheet, type Palette } from "./pressureSetKit";
import { labTexture } from "./filmPaper";
import { furnishing, type Furnishing } from "./reunionFurniture";
import type { FilmLab } from "./filmLab";

declare const scans: Record<string, string>;

// A rota in Zhou's own handwriting. Its reverse turns up at the banquet.
function rota() {
  return paint(410, 532, (c, w, h) => {
    c.fillStyle = "#dbc192";
    c.fillRect(0, 0, w, h);
    c.lineWidth = 3;
    c.strokeStyle = "#7b4332";
    c.strokeRect(15, 14, w - 30, h - 30);
    c.fillStyle = "#822917";
    c.textAlign = "center";
    c.font = "bold 51px KaiTi, SimSun";
    c.fillText("街坊放映组", 205, 82);
    c.font = 'bold 27px "Microsoft YaHei"';
    c.fillText("五 月 排 班　/　西 堤", 205, 137);
    c.font = "32px KaiTi, SimSun";
    c.fillStyle = "#302f33";
    c.textAlign = "left";
    for (const [i, line] of ["03   小陆    借场地", "10   阿杰    借幕布", "17   周宁    放电影", "24   美姐    还凳子"].entries()) {
      const y = 207 + i * 63;
      c.fillText(line, 41, y);
      c.fillStyle = "#ae8b6a";
      c.fillRect(38, y + 16, 334, 2);
      c.fillStyle = "#302f33";
    }
    c.strokeStyle = "#96391e";
    c.lineWidth = 4;
    c.beginPath();
    c.ellipse(168, 324, 49, 26, -0.094, 0, pi * 2);
    c.stroke();
    c.fillStyle = "#74240e";
    c.font = "bold 31px KaiTi, SimSun";
    c.fillText("来早的搭把手！", 97, 478);
  });
}
function order() {
  return paint(380, 428, (c, w, h) => {
    c.fillStyle = "#e7bfa1";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#96281a";
    c.textAlign = "center";
    c.font = "bold 46px SimSun";
    c.fillText("光记冲印单", 190, 77);
    c.fillStyle = "#823128";
    c.font = "bold 26px monospace";
    c.fillText("NO.  00203    /    加急", 190, 123);
    for (const [i, line] of ["客　户　 亲友代办", "规　格　 7 寸彩印", "张　数　 10 张", "底　片　 待本人取"].entries()) {
      const y = 183 + i * 62;
      c.fillStyle = "#39241c";
      c.font = "bold 29px KaiTi, SimSun";
      c.fillText(line, 190, y);
      c.fillStyle = "#ba7d69";
      c.fillRect(29, y + 14, 322, 2);
    }
  });
}

function exhaust(p: Palette, k: Furnishing) {
  const x = -3.443;
  const y = 2.216;
  const z = 2.523;
  k.cuboid(x - 0.047, y, z, 0.114, 0.889, 0.889, 0x61685f, 0.019);
  const disk = (u: number, radius: number, color: number) => {
    k.add(new T.CylinderGeometry(radius, radius, 0.015, 32).rotateZ(half).translate(u, y, z), color);
  };
  disk(x + 0.027, 0.398, 0x141d1b);
  k.circlet(x + 0.049, y, z, 0.397, 0.023, 0xb4ada1, 0, half, 32);
  const blades = furnishing(1.24);
  for (let i = 0; i < 4; i++) {
    const a = (pi * i) / 2;
    blades.shape(-0.009, 0.219 * Math.cos(a), 0.219 * Math.sin(a), 0.051, 0.318, 0.162, 0xb9beb1, 0, a + 0.23, 0, 13);
  }
  const rotor = p.mount(blades);
  rotor.position.set(x + 0.079, y, z);
  disk(x + 0.108, 0.089, 0x807b68);
  for (let j = -5; j <= 5; j++) {
    k.cuboid(x + 0.137, y + 0.07 * j, z, 0.019, 0.013, 0.784, 0x474c4b);
    k.cuboid(x + 0.146, y, z + 0.07 * j, 0.011, 0.784, 0.008, 0x474c4b);
  }
  k.filament([[x - 0.016, y - 0.442, z + 0.278], [x + 0.011, 1.593, z + 0.367], [x - 0.016, 1.576, 3.496], [x - 0.046, 1.253, 3.797]], 0.012, 0x1f2829);
  k.cuboid(x - 0.039, 1.277, 3.797, 0.115, 0.221, 0.153, 0x847d6e, 0.013);
  return rotor;
}

export function walls(p: Palette, k: Furnishing, wood: Furnishing) {
  const fan = exhaust(p, k);
  const cork = 0xbc7746;
  const board = 0x492f25;
  const pin = 0xbd3b27;
  // Six prints from the neighbourhood, taped over an old screening flyer.
  wood.cuboid(3.482, 1.881, 1.445, 0.134, 1.361, 2.714, board, 0.026);
  k.cuboid(3.396, 1.881, 1.445, 0.064, 1.294, 2.656, cork);
  k.cuboid(3.358, 1.881, 1.812, 0.021, 1.083, 1.866, 0x1d1a13);
  const prints = new T.MeshBasicMaterial({ map: labTexture(scans["studio-proof.webp"]), color: 0xbba893 });
  plane(prints, 3.345, 1.881, 1.812, 1.795, 1.016, -half, 0, 0, p.root);
  for (let i = 0; i < 14; i++) for (const y of [1.357, 2.404]) k.cuboid(3.341, y, 0.947 + i * 0.132, 0.014, 0.018, 0.053, 0xc8b28b);
  sheet(p.root, rota(), 3.322, 1.839, 0.514, 0.698, 0.911, -half).color.setHex(0xc9b39a);
  for (const z of [0.228, 0.804, 1.026, 2.622]) k.shape(3.291, z < 0.9 ? 2.275 : 2.402, z, 0.042, 0.043, 0.044, pin);
  // Two stools kept inside the edge of the workbench.
  for (const z of [0.254, 1.118]) {
    const x = 3.255;
    k.disk(x, 0.576, z, 0.234, 0.077, 0x985536);
    k.circlet(x, 0.592, z, 0.221, 0.021, 0xdea364);
    k.circlet(x, 0.236, z, 0.193, 0.011, 0x715639);
    for (const s of [-1, 1]) for (const sign of [-1, 1]) k.cuboid(x + 0.133 * s, 0.273, z + 0.136 * sign, 0.041, 0.541, 0.041, 0x723f26, 0.007, 0, -0.092 * sign, 0.092 * s);
    pool(p.root, x, 0.008, z, 1.123, 1.067, 0.77);
  }
  // Rows of sleeves with consecutive order numbers. The one in the
  // middle has a duplicate of the order the caller placed on his behalf.
  wood.cuboid(-3.482, 1.646, 0.581, 0.204, 1.48, 1.784, board, 0.012);
  k.cuboid(-3.367, 1.642, 0.581, 0.032, 1.341, 1.678, 0x573526);
  for (let i = 0; i < 4; i++) {
    const h = 1.013 + 0.318 * i;
    wood.cuboid(-3.294, h + 0.018, 0.581, 0.194, 0.061, 1.693, 0xc1884a);
    k.cuboid(-3.217, h + 0.109, 0.581, 0.019, 0.148, 1.698, 0x814222);
    k.cuboid(-3.207, h + 0.182, 0.581, 0.018, 0.013, 1.693, 0xd79552);
    for (let j = 0; j < 6; j++) {
      if (i === 1 && j === 4) continue;
      const z = 1.275 - 0.276 * j;
      const color = (j + i * 3) % 3 === 0 ? 0xd2a064 : 0xe9c498;
      k.cuboid(-3.283, h + 0.156, z, 0.035, 0.261, 0.252, color, 0.006, 0.016 * i, 0, (i % 2) * 0.061);
      k.cuboid(-3.261, h + 0.235, z - 0.033, 0.004, 0.013, 0.113, 0x65372b);
      k.cuboid(-3.259, h + 0.242, z + 0.091, 0.005, 0.037, 0.032, pin);
    }
  }
  const stock = new T.MeshBasicMaterial({ map: order(), color: 0xb99b86 });
  const ticket = plane(stock, -3.176, 1.695, 0.562, 0.68, 0.786, half, 0.074, 0, p.root);
  k.shape(-3.154, 2.041, 0.586, 0.039, 0.034, 0.034, pin);
  // The old light box has a roll of test exposures draped over the rail.
  k.cuboid(-3.442, 1.208, 2.511, 0.162, 0.419, 1.348, 0x303532, 0.031);
  k.cuboid(-3.343, 1.208, 2.511, 0.052, 0.369, 1.253, 0xffbf80);
  k.cuboid(-3.304, 1.208, 2.511, 0.019, 0.25, 1.238, 0x502a19);
  for (let i = 0; i < 6; i++) {
    const z = 2.015 + i * 0.195;
    k.cuboid(-3.288, 1.208, z, 0.016, 0.173, 0.167, i % 2 ? 0xb98743 : 0x937557);
    for (const s of [-1, 1]) k.cuboid(-3.286, 1.208 + s * 0.108, z, 0.016, 0.016, 0.048, 0xffc07b);
  }
  const dark = new T.Color(0xad8d82);
  const lit = new T.Color(0xf7e3c5);
  return (a: FilmLab) => {
    fan.rotation.x = -a.age * 4.712;
    ticket.rotation.z = 0.074 + 0.013 * Math.sin(a.age * 1.34);
    stock.color.copy(dark).lerp(lit, a.light);
    prints.color.copy(stock.color);
  };
}
