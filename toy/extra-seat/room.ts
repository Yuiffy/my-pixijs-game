import { finishScan } from "./materials"
// eslint-disable-next-line import/extensions
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import * as T from "three";
// Three exports the loader by its complete filename.
// eslint-disable-next-line import/extensions
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

declare const models: string[];
export const scene = new T.Scene();
export const camera = new T.PerspectiveCamera(65, 1, 0.025, 24);
export const renderer = new T.WebGLRenderer({ antialias: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
document.body.prepend(renderer.domElement);
scene.background = new T.Color(0x101718);
scene.fog = new T.FogExp2(0x252120, 0.067);
function paint(draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  draw(canvas.getContext("2d")!);
  const t = new T.CanvasTexture(canvas);
  t.colorSpace = T.SRGBColorSpace;
  t.wrapS = T.RepeatWrapping;
  t.wrapT = T.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
let seed = 696;
function rand() {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
}
// Tileable layers of plaster bloom, fibres and flaked oil paint.
function patina(c: CanvasRenderingContext2D, grain: boolean) {
  const mask = document.createElement("canvas");
  mask.width = 512;
  mask.height = 512;
  const ctx = mask.getContext("2d")!;
  for (let dim = 4; dim <= 256; dim *= 2) {
    const nx = grain ? dim / 4 : dim;
    const ny = grain ? dim * 2 : dim;
    const image = ctx.createImageData(nx + 1, ny + 1);
    for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) {
        const offset = (y * (nx + 1) + x) * 4;
        const sample = image.data[((y % ny) * (nx + 1) + (x % nx)) * 4];
        const v = x === nx || y === ny ? sample : Math.floor(rand() * 240);
        image.data.set([v, v, v, 255], offset);
      }
    ctx.putImageData(image, 0, 0);
    c.save();
    c.globalAlpha = grain ? 0.16 : 0.105;
    c.globalCompositeOperation = "overlay";
    c.drawImage(mask, 0.5, 0.5, nx, ny, 0, 0, 512, 512);
    c.restore();
  }
  if (grain) {
    for (let i = 0; i < 300; i++) {
      c.strokeStyle = i % 3 ? "#300d0033" : "#fcdcae2e";
      c.beginPath();
      const y = rand() * 512;
        const shift = rand() * 2;
      for (let x = 0; x <= 512; x += 8) {
        const bend =
          Math.sin(x * 0.025 + y * 0.02) * 5 + Math.sin(x * 0.0123) * shift;
        c.lineTo(
          x,
          y +
            bend +
            Math.cos(x * 0.02) * Math.exp(-(((y - 168) / 24) ** 2)) * 12,
        );
      }
      c.stroke();
    }
  }
}
function surface(color: number, grain = false) {
  const map = paint((c) => {
    c.fillStyle = "#ddd5cb";
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 55000; i++) {
      c.fillStyle = rand() < 0.48 ? "#321b0e20" : "#ffffff32";
      c.fillRect(
        rand() * 512,
        rand() * 512,
        grain ? rand() * 78 : rand() * 4,
        rand() * 2,
      );
    }
    for (let i = 0; i < 280; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const r = rand() * 58 + 1;
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "#33190013");
      g.addColorStop(1, "#381d0200");
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    patina(c, grain);
  });
  return new T.MeshStandardMaterial({
    color,
    map,
    bumpMap: map,
    roughnessMap: map,
    bumpScale: grain ? 0.0009 : 0.003,
    roughness: grain ? 0.53 : 0.92,
  });
}
const wood = surface(0x814328, true);
const dark = surface(0x45271f, true);
const plaster = surface(0xd6c5a2);
const green = surface(0x568075);
const red = surface(0xb62717);
const tile = surface(0xc2b598);
tile.roughness = 0.38;
const stone = tile.map!.image.getContext("2d") as CanvasRenderingContext2D;
for (let i = 0; i < 2400; i++) {
  stone.fillStyle = ["#61483250", "#e8e3c8aa", "#45464361", "#40352e37"][i % 4];
  stone.beginPath();
  stone.ellipse(
    rand() * 512,
    rand() * 512,
    rand() * 1.7,
    rand() * 3,
    rand() * Math.PI,
    0,
    Math.PI * 2,
  );
  stone.fill();
}
for (let i = 0; i < 3; i++) {
  stone.lineWidth = 5 - i * 1.9;
  stone.strokeStyle = ["#4b3d3042", "#827566", "#2c221c"][i];
  stone.strokeRect(0, 0, 512, 512);
}
tile.map!.repeat.set(16, 14)
 finishScan(tile, 2, 4, 4)
 finishScan(plaster, 1, 3, 2)
 finishScan(green, 1, 3, 1)
 finishScan(wood, 0)
 finishScan(dark, 0)
 
const mesh = (
  geo: T.BufferGeometry,
  m: T.Material | number,
  x: number,
  y: number,
  z: number,
) => {
  const o = new T.Mesh(
    geo,
    typeof m === "number" ? new T.MeshStandardMaterial({ color: m }) : m,
  );
  o.position.set(x, y, z);
  o.castShadow = true;
  o.receiveShadow = true;
  scene.add(o);
  return o;
};
const box = (
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  m: T.Material | number,
) => mesh(new T.BoxGeometry(w, h, d), m, x, y, z);
const round = (
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  m: T.Material | number,
  base = r,
) => mesh(new T.CylinderGeometry(r, base, h, 48), m, x, y, z);
const glow = (color: number) => new T.MeshBasicMaterial({ color });
function sign(
  word: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  bg: string,
  ink: string,
  vertical = false,
) {
  const map = paint((c) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, 512, 512);
    c.fillStyle = ink;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "bold 410px KaiTi,serif";
    if (vertical) {
      c.scale(1, 1 / word.length);
      Array.from(word).forEach((ch, i) => c.fillText(ch, 256, 256 + 512 * i));
    } else c.fillText(word, 256, 270, 476);
  });
  return box(x, y, z, w, h, 0.008, new T.MeshStandardMaterial({ map }));
}
mesh(new T.PlaneGeometry(8, 7), tile, 0, 0, 0).rotation.x = -Math.PI / 2;
box(0, 3.08, 0, 8, 0.16, 7, plaster);
for (let i = 0; i < 4; i++) {
  const side = i % 2 === 1;
  const s = i < 2 ? -1 : 1;
  for (const [y, h, m] of [
    [1.5, 3, plaster],
    [0.56, 1.12, green],
    [1.13, 0.038, dark],
    [0.07, 0.14, dark],
    [2.94, 0.09, wood],
  ] as const) {
    const offset =
      (side ? 4 : 3.5) + (m === plaster ? 0.05 : m === green ? 0.03 : 0);
    box(
      side ? s * offset : 0,
      y,
      side ? 0 : s * offset,
      side ? 0.1 : 8,
      h,
      side ? 7 : 0.1,
      m,
    );
  }
}
// Water damage follows the walls rather than stretching over furniture.
const damp = paint((c) => {
  const g = c.createLinearGradient(0, 0, 0, 512);
  for (const [y, a] of [
    [0, 0.87],
    [0.26, 0.05],
    [0.6, 0.06],
    [0.64, 0.31],
    [0.67, 0.07],
    [1, 0.93],
  ]) {
    g.addColorStop(y, `rgba(24,17,6,${String(a)})`);
  }
  c.fillStyle = g;
  c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 84; i++) {
    const x = rand() * 512;
      const y = 50 + rand() * 38;
      const r = rand() * 72;
    const stain = c.createRadialGradient(x, y, 0, x, y, r);
    stain.addColorStop(0, "#2e231236");
    stain.addColorStop(1, "#28200700");
    c.fillStyle = stain;
    c.fillRect(x - r, y - r, r * 2, 2 * r);
  }
  for (let i = 0; i < 9; i++) {
    let x = rand() * 512;
    c.beginPath();
    c.moveTo(x, 0);
    for (let j = 0; j < 9; j++) {
      x += rand() * 17 - 8;
      c.lineTo(x, j * rand() * 17);
    }
    c.strokeStyle = "#110e0b60";
    c.lineWidth = 0.7;
    c.stroke();
  }
  for (let i = 0; i < 3200; i++) {
    const y = i % 2 ? rand() ** 3 * 75 + 310 : rand() * 190 + 322;
    c.fillStyle = i % 3 ? "#d6c2a244" : "#291e1c26";
    c.fillRect(rand() * 512, y, rand() * 3, rand() * 5);
  }
});
damp.repeat.set(2, 1);
const stains = new T.MeshBasicMaterial({
  map: damp,
  transparent: true,
  depthWrite: false,
});
for (const s of [-1, 1]) {
  const a = mesh(new T.PlaneGeometry(8, 3), stains, 0, 1.5, 3.475 * s);
  a.rotation.y = s === 1 ? Math.PI : 0;
  const b = mesh(new T.PlaneGeometry(7, 3), stains, 3.975 * s, 1.5, 0);
  b.rotation.y = (-s * Math.PI) / 2;
  a.castShadow = false;
  b.castShadow = false;
}
// Entrance and paper couplets
box(1.9, 1.16, -3.41, 1.46, 2.32, 0.14, dark);
box(1.9, 1.1, -3.32, 1.23, 2.2, 0.06, wood);
for (const y of [0.54, 1.59]) {
  box(1.9, y, -3.276, 1.06, 0.9, 0.03, dark);
  box(1.9, y, -3.25, 0.99, 0.83, 0.026, wood);
}
const brass = new T.MeshStandardMaterial({
  color: 0xd0a665,
  metalness: 0.43,
  roughness: 0.32,
  map: wood.map,
});
box(2.4, 1, -3.23, 0.095, 0.263, 0.04, brass);
round(2.4, 0.942, -3.201, 0.019, 0.02, dark).rotation.x = Math.PI / 2;
round(2.4, 1.055, -3.174, 0.031, 0.109, brass).rotation.x = Math.PI / 2;
round(2.328, 1.055, -3.119, 0.021, 0.179, brass).rotation.z = Math.PI / 2;
for (const y of [0.26, 1.99]) round(1.28, y, -3.25, 0.016, 0.17, brass);
box(0.58, 1.24, -3.44, 0.143, 0.149, 0.04, 0xe3cfad);
box(0.58, 1.24, -3.412, 0.087, 0.107, 0.02, 0xc9bea2).rotation.x = 0.21;
box(0.58, 1.955, -3.456, 0.021, 1.36, 0.027, 0xb7b193);
sign("福", 1.9, 1.56, -3.21, 0.53, 0.53, "#db2010", "#ffcc68").rotation.z =
  Math.PI;
for (const s of [-1, 1]) sign(
    s < 0 ? "人丁兴旺福满堂" : "花开富贵子孙多",
    1.9 + s * 0.83,
    1.28,
    -3.31,
    0.19,
    1.92,
    "#b9180b",
    "#ffcb74",
    true,
  );
sign("五世其昌", 1.9, 2.51, -3.41, 1.02, 0.24, "#b9180b", "#ffcb74");
for (const s of [-1, 1]) {
  box(s * 3.91, 2.72, 0, 0.1, 0.12, 7, dark);
  box(0, 2.72, s * 3.41, 8, 0.12, 0.1, dark);
}
// Rain-streaked window
const rain = paint((c) => {
  c.fillStyle = "#437789";
  c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3000; i++) {
    c.fillStyle = rand() < 0.5 ? "#defcff55" : "#09222d66";
    c.fillRect(rand() * 512, rand() * 512, 1, rand() ** 5 * 64 + 2);
  }
});
const estate = paint((c) => {
  c.fillStyle = "#356674";
  c.fillRect(0, 0, 512, 512);
  c.filter = "blur(3px)";
  for (let j = 0; j < 3; j++) {
    const y = rand() * 130;
    c.fillStyle = "#102834";
    c.fillRect(j * 180 - 35, y, 144, 512);
    for (let i = 0; i < 32; i++) {
      c.fillStyle =
        rand() < 0.19 ? "#e5ae67" : rand() < 0.15 ? "#8ab6bc" : "#061420";
      c.fillRect(
        j * 180 - 26 + (i % 4) * 34,
        y + 18 + Math.floor(i / 4) * 65,
        20,
        35,
      );
    }
  }
  c.filter = "none";
  const g = c.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, "#53859800");
  g.addColorStop(1, "#274957dd");
  c.fillStyle = g;
  c.fillRect(0, 0, 512, 512);
});
box(
  -3.973,
  1.79,
  0,
  0.024,
  1.76,
  3.6,
  new T.MeshBasicMaterial({ map: estate }),
);
export const glass = new T.MeshBasicMaterial({
  map: rain,
  transparent: true,
  opacity: 0.35,
  depthWrite: false,
});
box(-3.93, 1.79, 0, 0.06, 1.76, 3.6, glass);
for (let i = -4; i <= 4; i++) box(-3.84, 1.79, i * 0.45, 0.12, 1.84, 0.04, dark);
for (const y of [0.91, 1.55, 2.67]) box(-3.82, y, 0, 0.19, 0.083, 3.76, dark);
const cloth = surface(0x457267);
cloth.side = T.DoubleSide;
for (const s of [-1, 1]) {
  const fabric = new T.PlaneGeometry(1, 2.48, 84, 12);
  const p = fabric.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5;
      const v = p.getY(i);
    p.setXYZ(
      i,
      -0.082 * Math.sin(44 * u + v * 0.4),
      v + 0.021 * Math.cos(u * 33),
      s * ((0.96 - v * 0.126) * u + 1.39 + v * 0.114),
    );
  }
  fabric.computeVertexNormals();
  mesh(fabric, cloth, -3.648, 1.49, 0);
}
// Sideboard and CRT
box(-1.34, 0.42, -2.94, 2.94, 0.84, 0.86, wood);
for (let i = 0; i < 4; i++) {
  const x = -2.4 + i * 0.7;
  box(x, 0.43, -2.49, 0.66, 0.69, 0.05, dark);
  box(x, 0.43, -2.45, 0.6, 0.63, 0.03, wood);
  round(x, 0.63, -2.41, 0.04, 0.067, 0xb58042).rotation.x = 1.57;
}
box(-1.36, 0.85, -2.93, 3, 0.07, 0.91, dark);
box(-1.39, 1.33, -2.91, 1.34, 0.9, 0.76, 0x232122);
box(-1.48, 1.34, -2.52, 1.08, 0.78, 0.04, 0x080909);
export const tv = sign(
  "相亲角",
  -1.48,
  1.34,
  -2.486,
  1,
  0.7,
  "#293e40",
  "#a4b49c",
);
const tube = tv.material as T.MeshStandardMaterial;
tube.emissiveMap = tube.map;
const channelArt = tube.map
const heir = paint(c => {
 c.fillStyle = "#481411"
 c.fillRect(0, 0, 512, 512)
 c.fillStyle = "#ffdab7"
 c.textAlign = "center"
 c.font = "78px SimSun"
 c.fillText("代言人", 256, 166)
 c.font = "bold 136px SimSun"
 c.fillText("周宁", 256, 348)
})
export function broadcast(renew:boolean) {
 tube.map = renew ? heir : channelArt
 tube.emissiveMap = tube.map
}
tube.emissive.setHex(0xbaffff);
for (let i = 0; i < 17; i++) box(-0.82, 1.14 + i * 0.03, -2.52, 0.13, 0.011, 0.03, 0x62594b);
for (const x of [-2.6, -0.45]) {
  round(x, 1.19, -2.87, 0.107, 0.58, red);
  round(x, 1.54, -2.87, 0.064, 0.13, 0xcead78);
  round(x, 1.45, -2.87, 0.07, 0.08, 0xcead78, 0.11);
}
round(-1.44, 2.33, -3.37, 0.34, 0.1, dark).rotation.x = 1.571;
round(-1.44, 2.33, -3.308, 0.295, 0.03, 0xead9ae).rotation.x = 1.571;
for (let i = 0; i < 12; i++) box(
    -1.44 + 0.253 * Math.sin(i * 0.524),
    2.33 + 0.253 * Math.cos(i * 0.524),
    -3.28,
    0.015,
    0.05,
    0.016,
    dark,
  ).rotation.z = -i * 0.524;
box(-1.51, 2.29, -3.26, 0.17, 0.026, 0.01, dark).rotation.z = 0.5;
export const minute = box(-1.33, 2.36, -3.26, 0.23, 0.018, 0.01, dark);
// Family registry cabinet
for (let i = 0; i < 4; i++) {
  const z = -1.3 + i * 0.84;
  box(3.55, 1.18, z, 0.83, 2.36, 0.83, dark);
  box(3.12, 1.18, z, 0.064, 2.23, 0.77, wood);
  for (const y of [0.57, 1.67]) box(3.08, y, z, 0.04, 0.94, 0.65, dark);
  box(3.024, 1.12, z + 0.23, 0.09, 0.23, 0.047, 0xa8803a);
}
const beforeKitchen = scene.children.length;
for (let i = -3; i <= 3; i++) {
  box(i * 0.87, 1.76, 3.39, 0.74, 1.01, 0.07, dark);
  sign(
    "囍",
    i * 0.87,
    1.76,
    3.34,
    0.64,
    0.91,
    "#9d170f",
    "#e0ad69",
  ).rotation.y = Math.PI;
}
const frames = scene.children.slice(beforeKitchen);
// Four chairs, one missing place
for (const s of [-1, 1]) {
  for (const x of [-0.27, 0.27]) for (const z of [-0.24, 0.24]) box(x, 0.25, s * 1.04 + z, 0.055, 0.5, 0.055, wood);
  box(0, 0.5, s * 1.04, 0.62, 0.06, 0.6, wood);
  for (let j = -2; j <= 2; j++) box(j * 0.13, 0.83, s * 1.31, 0.052, 0.69, 0.049, wood);
  box(0, 1.17, s * 1.31, 0.65, 0.105, 0.065, wood);
}
round(0, 0.4, 0, 0.24, 0.8, dark, 0.39);
round(0, 0.78, 0, 1, 0.09, wood);
const silk = red.clone();
silk.map = paint((c) => {
  c.drawImage(red.map!.image, 0, 0);
  c.translate(256, 256);
  c.strokeStyle = "#ffe7a294";
  c.fillStyle = "#ffebaa6a";
  for (const r of [90, 95, 166, 169, 224, 232, 239, 241]) {
    c.beginPath();
    c.arc(0, 0, r, 0, 2 * Math.PI);
    c.stroke();
  }
  for (let i = 0; i < 32; i++) {
    c.rotate(Math.PI / 16);
    c.save();
    c.translate(0, 197);
    for (let j = 0; j < 8; j++) {
      c.rotate(Math.PI / 4);
      c.beginPath();
      c.ellipse(0, 8, 3, 8, 0, 0, 2 * Math.PI);
      c.stroke();
    }
    c.restore();
  }
  for (let i = 0; i < 8; i++) {
    c.rotate(Math.PI / 4);
    c.font = "bold 56px KaiTi";
    c.fillText("囍", -28, -111);
  }
});
silk.roughness = 0.54;
round(0, 0.835, 0, 0.96, 0.022, silk);
const porcelain = new T.MeshStandardMaterial({
  map: paint((c) => {
    c.fillStyle = "#fffdf4";
    c.fillRect(0, 0, 512, 512);
    c.fillStyle = "#264776";
    c.fillRect(0, 156, 512, 7);
    c.fillRect(0, 183, 512, 4);
    for (let i = 0; i < 16; i++) {
      c.beginPath();
      c.ellipse(32 * i, 119, 9, 21, 0.44, 0, Math.PI * 2);
      c.fill();
    }
  }),
  color: 0xfff2cd,
  roughness: 0.19,
  side: T.DoubleSide,
});
export const extra: T.Object3D[] = [];
for (let i = 0; i < 4; i++) {
  const a = (i * Math.PI) / 2;
  const x = 0.71 * Math.sin(a);
  const z = 0.71 * Math.cos(a);
  const place = [
    mesh(
      new T.LatheGeometry(
        [
          [0, 0.01],
          [0.06, 0.01],
          [0.083, 0.034],
          [0.12, 0.113],
          [0.123, 0.114],
          [0.11, 0.061],
          [0.062, 0],
          [0, 0],
        ].map(([u, v]) => new T.Vector2(u, v)),
        48,
      ),
      porcelain,
      x,
      0.848,
      z,
    ),
    mesh(new T.TorusGeometry(0.118, 0.0026, 8, 48), 0x183475, x, 0.952, z),
  ];
  place[1].rotation.x = Math.PI / 2;
  for (const d of [0.16, 0.18]) place.push(
      box(
        x + d * Math.cos(a),
        0.857,
        z - d * Math.sin(a),
        0.012,
        0.014,
        0.29,
        dark,
      ),
    );
  place.slice(2).forEach((stick) => {
    stick.rotation.y = a;
  });
  if (i === 1) extra.push(...place);
}
extra.forEach((o) => {
  o.visible = false;
});
round(0, 0.87, 0, 0.29, 0.045, porcelain, 0.21);
const peel = surface(0xe17c19);
peel.bumpScale = 0.0018;
for (let i = 0; i < 10; i++) {
  const a = i < 7 ? (i * Math.PI) / 3.5 : (i * Math.PI * 2) / 3;
  const r = i < 7 ? 0.176 : 0.087;
  const x = r * Math.cos(a);
  const z = r * Math.sin(a);
  const y = i < 7 ? 0.954 : 1.054;
  mesh(new T.SphereGeometry(0.074, 32, 24), peel, x, y, z).scale.y = 0.86;
  round(x, y + 0.062, z, 0.011, 0.006, 0x484214);
}
box(0.36, 0.862, 0.51, 0.149, 0.032, 0.274, 0x141313);
const chat = paint((c) => {
  c.fillStyle = "#dddace";
  c.fillRect(0, 0, 512, 512);
  c.fillStyle = "#213028";
  c.fillRect(0, 0, 512, 67);
  c.fillStyle = "#fafafa";
  c.font = "bold 34px SimSun";
  c.fillText("19:12      家长帮", 25, 46);
  c.fillStyle = "#e68638";
  c.fillRect(28, 110, 450, 140);
  c.fillStyle = "white";
  c.font = "bold 55px serif";
  c.fillText("¥ 32.00", 62, 186);
  c.font = "32px SimSun";
  c.fillText("已收款", 62, 225);
  c.fillStyle = "#405147";
  c.fillText("请不要再联系我了。", 31, 302);
  c.fillStyle = "#6ec683";
  c.fillRect(137, 362, 341, 74);
  c.fillStyle = "#162515";
  c.fillText("好的。祝顺利。", 177, 410);
});
export const phone = mesh(
  new T.PlaneGeometry(0.133, 0.25),
  new T.MeshBasicMaterial({ map: chat }),
  0.36,
  0.881,
  0.51,
);
phone.rotation.x = -Math.PI / 2;
round(1.9, 1.57, -3.194, 0.041, 0.04, 0x966930).rotation.x = Math.PI / 2;
round(1.9, 1.57, -3.168, 0.027, 0.024, 0x080604).rotation.x = Math.PI / 2;
const shade = paint((c) => {
  const g = c.createRadialGradient(256, 256, 0, 256, 256, 256);
  g.addColorStop(0, "#0c0501ec");
  g.addColorStop(0.58, "#0c050189");
  g.addColorStop(1, "#0c050100");
  c.fillStyle = g;
  c.fillRect(0, 0, 512, 512);
});
function ao(x: number, y: number, z: number, w: number, h: number) {
  const m = mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({
      map: shade,
      transparent: true,
      depthWrite: false,
    }),
    x,
    y,
    z,
  );
  m.rotation.x = -Math.PI / 2;
  m.castShadow = false;
  return m;
}
ao(0, 0.003, 0, 2.9, 2.9);
ao(-1.34, 0.005, -2.87, 5, 2);
ao(3.54, 0.003, 0, 2.6, 6);
ao(0, 0.847, 0, 0.8, 0.8);
for (const s of [-1, 1]) ao(0, 0.004, s * 1.04, 1.4, 1.4);
for (const [x, z] of [
  [0, 0.71],
  [0, -0.71],
  [-0.71, 0],
]) ao(x, 0.847, z, 0.32, 0.32);
round(0, 2.75, 0, 0.012, 0.5, dark);
round(0, 2.46, 0, 0.115, 0.26, green, 0.41);
round(0, 2.32, 0, 0.36, 0.022, glow(0xffdd9e));
scene.add(new T.HemisphereLight(0xd1e3f0, 0xb88972, 0.57));
function light(x: number, y: number, z: number, color: number, power: number) {
  const l = new T.PointLight(color, power, 10);
  l.position.set(x, y, z);
  scene.add(l);
  return l;
}
export const lamp = light(0, 2.21, 0, 0xffc17a, 11);
lamp.castShadow = true;
lamp.shadow.mapSize.set(1024, 1024);
lamp.shadow.bias = -0.00025;
lamp.shadow.normalBias = 0.018;
light(-3.36, 1.92, 0, 0x82ddff, 5);
export const crt = light(-1.45, 1.42, -2.18, 0x71eaff, 1.8);
export const omen = light(1.96, 1.65, -2.51, 0xff2109, 1.9);
export const ring = light(0.36, 0.99, 0.51, 0x64ffee, 0.19);
export const toys = Promise.all(
  models.map(async (url, i) => {
    const { scene: toy } = await new GLTFLoader()
      .setMeshoptDecoder(MeshoptDecoder)
      .loadAsync(url);
    if (!i) toy.rotateY(-Math.PI / 2);
    const bounds = new T.Box3().setFromObject(toy);
    const center = bounds.getCenter(new T.Vector3());
    const size = (i ? 0.53 : 0.46) / (bounds.max.y - bounds.min.y);
    toy.scale.setScalar(size);
    toy.position.set(
      (i ? 0.71 : -2.41) - center.x * size,
      (i ? 0.876 : 0.89) - bounds.min.y * size,
      (i ? 0 : -2.66) - center.z * size,
    );
    toy.traverse((o) => {
      o.castShadow = true;
    });
    toy.visible = !i;
    scene.add(toy);
    return toy;
  }),
);

// The same hall on the way back. Its seven wedding prints have become
// notices. Keep the geometry to reuse it on replay.
const marker = scene.children.length;
const doorX = -1.8;
box(doorX, 1.135, 3.39, 1.42, 2.27, 0.134, dark);
box(doorX, 1.08, 3.304, 1.2, 2.16, 0.053, green);
box(doorX, 0.414, 3.263, 0.966, 0.636, 0.027, dark);
box(doorX, 0.414, 3.242, 0.91, 0.58, 0.017, green);
box(doorX, 1.448, 3.265, 1, 1.235, 0.018, wood);
const pane = paint((c) => {
  c.fillStyle = "#e9d2a5";
  c.fillRect(0, 0, 512, 512);
  patina(c, false);
  for (let i = 0; i < 128; i++) {
    c.fillStyle = i % 2 ? "#533c2322" : "#fff7e421";
    c.fillRect(i * 4, 0, 3, 512);
  }
});
const frost = new T.MeshBasicMaterial({ map: pane, color: 0xce9d61 });
box(doorX, 1.448, 3.245, 0.949, 1.186, 0.012, frost);
const shadowMap = paint((c) => {
  c.filter = "blur(16px)";
  c.fillStyle = "#1b1010";
  c.beginPath();
  c.ellipse(231, 179, 76, 92, 0.22, 0, 2 * Math.PI);
  c.fill();
  c.beginPath();
  c.ellipse(249, 484, 169, 221, -0.06, 0, 2 * Math.PI);
  c.fill();
  c.fillRect(191, 211, 99, 103);
  c.fillRect(351, 223, 43, 258);
  c.beginPath();
  c.ellipse(373, 213, 35, 57, 0, 0, Math.PI * 2);
  c.fill();
  for (let i = 0; i < 4; i++) {
    c.fillRect(341 + i * 16, 119 + Math.abs(i - 1) * 10, 12, 83);
  }
});
const silhouette = box(
  doorX,
  1.448,
  3.232,
  0.949,
  1.186,
  0.003,
  new T.MeshBasicMaterial({
    map: shadowMap,
    transparent: true,
    depthWrite: false,
    opacity: 0.9,
  }),
);
silhouette.castShadow = false;
for (const x of [-0.17, 0.17]) box(doorX + x, 1.448, 3.221, 0.032, 1.22, 0.016, green);
box(doorX, 1.56, 3.216, 1, 0.032, 0.017, green);
round(doorX + 0.52, 0.94, 3.206, 0.045, 0.131, brass).rotation.x = Math.PI / 2;
box(doorX, 0.018, 3.24, 1.18, 0.032, 0.015, glow(0xffbc7b));
const spill = light(doorX, 1.336, 2.97, 0xffcb82, 3.3);
const notices = [
  [
    "认 购 意 向",
    "意向人　周宁",
    "云岸里 1804",
    "待本人确认",
    "首付未支付",
    "家长已签字",
  ],
  [
    "年 度 考 勤",
    "加班申请单",
    "周一　23:58",
    "周二　01:17",
    "周三　00:46",
    "审批未通过",
  ],
  ["正 月 初 一", "宜　纳采", "宜　嫁娶", "宜　入宅", "宜　求嗣", "忌　远行"],
  [
    "家庭成员表",
    "户主　周宁",
    "关系　长子",
    "配偶　待填",
    "子女　待填",
    "户主代签",
  ],
];
function notice(lines: string[]) {
  return new T.MeshStandardMaterial({
    map: paint((c) => {
      c.fillStyle = "#e1d5bd";
      c.fillRect(0, 0, 512, 512);
      patina(c, false);
      c.lineWidth = 2;
      c.strokeStyle = "#8c1c11";
      c.strokeRect(20, 20, 472, 472);
      c.textAlign = "center";
      lines.forEach((line, i) => {
        c.font = i ? "bold 39px SimSun" : "bold 57px SimSun";
        c.fillStyle = i === 0 || i === 5 ? "#a51c10" : "#25231c";
        c.fillText(line, 256, 90 + 72 * i);
        c.fillRect(39, 107 + i * 72, 434, 2);
      });
      c.strokeStyle = "#b71e0dc8";
      c.lineWidth = 5;
      c.beginPath();
      c.arc(378, 404, 73, 0, Math.PI * 2);
      c.stroke();
      c.fillStyle = "#b71e0da8";
      c.font = "bold 68px SimSun";
      c.fillText("★", 378, 425);
    }),
  });
}
const paper = notices.map(notice);
for (let i = 0; i < 21; i++) {
  const x = -0.77 + (i % 7) * 0.58;
  const y = 2.21 - Math.floor(i / 7) * 0.734;
  const sheet = mesh(
    new T.PlaneGeometry(0.57, 0.756),
    paper[i % 4],
    x,
    y,
    3.423 - i * 0.002,
  );
  sheet.rotation.y = Math.PI;
  sheet.rotation.z = (rand() - 0.5) * 0.19;
}
for (let i = 0; i < 3; i++) {
  const slip = mesh(
    new T.PlaneGeometry(0.31, 0.408),
    paper[i],
    -0.22 + i * 0.4,
    1.92,
    -3.425,
  );
  slip.rotation.z = (rand() - 0.5) * 0.148;
}
const finale = scene.children.slice(marker);
let lastStage = -2;
export function homeStage(step: number) {
  if (step === lastStage) return;
  lastStage = step;
  frames.forEach((frame) => {
    frame.visible = step < 0;
  });
  finale.forEach((item) => {
    item.visible = step >= 0;
  });
  silhouette.visible = step === 2;
  spill.intensity = step === 3 ? 1.38 : 3.3;
  frost.color.setHex(step === 3 ? 0x8eabbd : 0xce9d61);
  renderer.shadowMap.needsUpdate = true;
}
homeStage(-1);
