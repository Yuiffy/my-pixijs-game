import * as T from "three";
import { bright, glow, paint, pi, piece, plane, scene } from "./art";
import { block } from "./plan";
import { LaneBatch } from "./laneBatch";
import { sample } from "./trainStory";
import type { Play } from "./play";
import { ownResources } from "./firstFrame";

const base = -7.2;
const ink = "#771d1a";
const silk = "#f1cb84";
const serif = "STSong, SimSun, serif";
type Page = CanvasRenderingContext2D;

function paper(c: Page, w: number, h: number, shade: string) {
  c.fillStyle = shade;
  c.fillRect(0, 0, w, h);
  // A separate seed keeps the construction order of other rooms immaterial.
  let seed = 213;
  for (let i = 0; i < 18000; i++) {
    seed = (seed * 48271) % 2147483647;
    c.fillStyle = i % 2 ? "#fff3de12" : "#6d381817";
    c.fillRect(seed % w, Math.floor(seed / 1024) % h, 0.5 + (seed % 4), 1.4);
  }
  const shadow = c.createLinearGradient(0, 0, w, 0);
  shadow.addColorStop(0, "#19020463");
  shadow.addColorStop(0.08, "#19020406");
  shadow.addColorStop(0.6, "#e6b05c0a");
  shadow.addColorStop(1, "#24040a24");
  c.fillStyle = shadow;
  c.fillRect(0, 0, w, h);
}

export function invitationCover(pair: boolean, banquet = false) {
  const page = paint(576, 768, (c, w, h) => {
    paper(c, w, h, "#9f201d");
    c.strokeStyle = silk;
    for (const margin of [24, 33]) {
      c.lineWidth = margin === 24 ? 4 : 2;
      c.strokeRect(margin, margin, w - 2 * margin, h - 2 * margin);
    }
    for (const side of [-1, 1]) {
      for (const end of [-1, 1]) {
        c.save();
        c.translate(w / 2, h / 2);
        c.scale(side, end);
        c.beginPath();
        c.arc(-w / 2 + 33, -h / 2 + 33, 58, 0, pi / 2);
        c.stroke();
        c.restore();
      }
    }
    c.textAlign = "center";
    c.fillStyle = silk;
    c.font = `bold 34px ${serif}`;
    c.fillText(banquet ? "谨   订   于   腊   月" : "谨   订   于   正   月", 288, 113);
    c.font = `bold 169px ${serif}`;
    c.fillText("囍", 288, 308);
    c.font = `bold 73px ${serif}`;
    c.fillStyle = "#fff3bf";
    c.fillText(banquet ? "周 宁 先 生" : pair ? "周宁  ·  林雨" : "周 宁", 288, 439);
    c.strokeStyle = "#fdc57c";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(68, 489);
    c.lineTo(508, 489);
    c.stroke();
    c.font = `bold 34px ${serif}`;
    c.fillStyle = silk;
    c.fillText(banquet ? "上 班  ·  赴 宴  ·  带 娃" : "云 岸 里   ·   1804", 288, 573);
    c.font = `30px ${serif}`;
    c.fillText(banquet ? "请 务 必 同 时 到 场" : "敬 备 喜 筵     恭 请 光 临", 288, 674);
  });
  return new T.MeshBasicMaterial({ map: page });
}

// Pencil under the gilt paper. The house is also the one on the other side
// of the show flat door. Keeping this drawing tiny rewards walking closer.
function drawing() {
  const page = paint(576, 768, (c, w, h) => {
    paper(c, w, h, "#e0ceb0");
    c.fillStyle = "#708a9261";
    for (let y = 56; y < 745; y += 39) c.fillRect(9, y, 558, 1.6);
    const line = (shade: string, ...coords: number[]) => {
      c.strokeStyle = shade;
      for (let k = 0; k < 4; k++) {
        c.beginPath();
        for (let i = 0; i < coords.length; i += 2) {
          const x = coords[i] + Math.sin(k * 4 + i * 0.95) * 2;
          const y = coords[i + 1] + Math.cos(k * 3.6 + i * 0.9) * 2;
          if (!i) c.moveTo(x, y); else c.lineTo(x, y);
        }
        c.stroke();
      }
    };
    c.lineJoin = "round";
    c.lineCap = "round";
    c.lineWidth = 4;
    c.fillStyle = "#db9e358e";
    c.fillRect(132, 254, 308, 207);
    for (let j = 0; j < 31; j++) {
      const x = 139 + j * 10;
      line("#efb831a4", x + 2 * Math.sin(j * 3), 256, x - 5 * Math.cos(j), 460);
    }
    line("#84552f", 134, 456, 132, 251, 440, 252, 436, 458, 134, 456);
    line("#ab311e", 91, 265, 282, 115, 482, 265, 91, 265);
    line("#975633", 251, 460, 249, 343, 325, 338, 326, 458);
    for (const x of [164, 352]) {
      line("#3d6e83", x, 301, x + 55, 300, x + 57, 363, x, 365, x, 301);
      line("#3d6e83", x + 27, 303, x + 29, 361);
      line("#3d6e83", x + 1, 332, x + 54, 331);
    }
    line("#51643e", 55, 662, 271, 675, 524, 660);
    const brown = "#52372f";
    for (const [x, y, r] of [[145, 484, 37], [289, 548, 25], [429, 488, 34]]) {
      c.fillStyle = "#e8c996";
      c.strokeStyle = brown;
      c.lineWidth = 6;
      c.beginPath();
      c.ellipse(x, y, r, r + 4, 0.14, 0, pi * 2);
      c.fill();
      c.stroke();
      c.fillStyle = brown;
      for (const side of [-1, 1]) c.fillRect(x + side * r * 0.37 - 3, y, 6, 8);
      c.beginPath();
      c.arc(x, y + 10, 7, 0, pi);
      c.stroke();
      line(brown, x, y + r, x, 614);
      line(brown, x - r, 666, x, 614, x + r, 664);
    }
    line(brown, 85, 585, 145, 545, 229, 603, 289, 583, 348, 605, 429, 549, 481, 580);
    c.fillStyle = ink;
    c.font = `bold 53px KaiTi, ${serif}`;
    c.fillText("我  家", 92, 108);
  });
  return new T.MeshBasicMaterial({ map: page });
}

function proof() {
  const photo = document.getElementById("wedding") as HTMLImageElement | null;
  const render = (c: Page) => {
    paper(c, 576, 768, "#ece1be");
    if (photo?.naturalWidth) c.drawImage(photo, 89, 0, 506, 600, 29, 29, 518, 615);
    c.fillStyle = ink;
    c.font = `bold 35px ${serif}`;
    c.textAlign = "center";
    c.fillText("样  张    /    尚  未  确  认", 288, 717);
  };
  const map = paint(576, 768, render);
  if (photo && !photo.complete) photo.addEventListener("load", () => {
    render(map.image.getContext("2d")!);
    map.needsUpdate = true;
  }, { once: true });
  return new T.MeshBasicMaterial({ map });
}

export type Pages = ReturnType<typeof trainPages>;
export function trainPages() {
  return { names: [invitationCover(false), invitationCover(true)], photo: proof(), house: drawing() };
}

function luggage(b: LaneBatch) {
  // A shopping bag with a crumpled collar, foil seal and cord handles.
  const frame = b.frame(sample.x + 0.616, 76.411, -0.28);
  frame.box(0, 0.745, 0, 0.298, 0.403, 0.176, 0x84261d, 4);
  frame.box(0, 0.933, 0, 0.303, 0.028, 0.179, 0xc19047);
  frame.box(0, 0.949, 0, 0.281, 0.006, 0.153, 0x311720);
  for (const s of [-1, 1]) {
    frame.box(s * 0.139, 0.739, -0.09, 0.008, 0.339, 0.003, 0xc08042);
    const a = -0.055 * s;
    frame.rod(-0.097, 0.933, a, -0.063, 1.054, a, 0.0064, 0xc4975b);
    frame.rod(-0.063, 1.054, a, 0.037, 1.089, a, 0.0064, 0xb88341);
    frame.rod(0.037, 1.089, a, 0.108, 0.934, a, 0.0064, 0xd3a766);
  }
  frame.box(0, 0.763, -0.091, 0.11, 0.11, 0.005, 0xc59043, 1, 0, 0.785);
  frame.box(0, 0.763, -0.094, 0.089, 0.089, 0.003, 0x74261b, 4, 0, 0.785);
  // The luggage rests within the solid seat footprints, clear of the aisle.
  for (const [x, z, color] of [[10.545, 73.619, 0x315257], [1.43, 73.615, 0x703b2c], [-8.17, 76.388, 0x456458]]) {
    b.box(x, 0.808, z, 0.37, 0.491, 0.261, color, 1);
    for (let k = -3; k <= 3; k++) {
      b.box(x + 0.047 * k, 0.808, z, 0.018, 0.42, 0.282, color, 1);
    }
    for (const s of [-1, 1]) {
      b.cyl(x + 0.088 * s, 1.17, z, 0.012, 0.274, 0x949c97, 1);
      b.box(x + s * 0.174, 0.808, z, 0.028, 0.51, 0.274, 0x1d2426);
    }
    b.box(x, 1.305, z, 0.202, 0.03, 0.035, 0x23272b);
    b.box(x, 0.568, z, 0.392, 0.048, 0.262, 0x203135);
  }
}

export function trainKeepsake(pages: Pages) {
  const b = new LaneBatch(base, "返乡行李");
  luggage(b);
  b.bake();
  const volume = new T.Group();
  volume.position.set(sample.x, base + 0.551, 76.172);
  volume.rotation.set(-0.777, pi, 0, "YXZ");
  scene.add(volume);
  const leaf = new T.Group();
  leaf.position.z = 0.01;
  volume.add(leaf);
  const w = 0.31;
  const h = 0.414;
  const board = bright(0x75251d);
  piece(volume, board, w * 0.5, h * 0.5, -0.008, w + 0.008, h + 0.008, 0.014);
  piece(leaf, board, -w * 0.5, h * 0.5, -0.006, w + 0.008, h + 0.008, 0.011);
  piece(volume, bright(0xbe914e), 0, h * 0.5, 0, 0.017, h + 0.006, 0.015);
  const names = plane(pages.names[1], w * 0.5, h * 0.5, 0, w, h, 0, 0, 0, volume);
  ownResources(names, ...pages.names.map(m => m.map!));
  plane(pages.photo, -w * 0.5, h * 0.5, 0.001, w, h, 0, 0, 0, leaf);
  plane(pages.house, -w * 0.5, h * 0.5, -0.012, w, h, pi, 0, 0, leaf);
  const light = glow(sample.x, base + 0.71, 76.239, 0xffb159, 1.84, 1.04);
  return (p: Play) => {
    const { fold } = p.lineRide;
    names.material = pages.names[Number(p.pair)];
    leaf.rotation.y = (0.092 + (pi - 0.092) * fold * fold * (3 - 2 * fold));
    light.material.opacity = (1 - fold) * (0.154 + 0.092 * Math.sin(p.clock * 3.73));
  };
}

export function flatProof(pages: Pages) {
  const b = new LaneBatch(base, "1804 预约席");
  const x = -12.57;
  const z = 88.36;
  block(x - 0.28, x + 0.28, z - 0.189, z + 0.189, 1.696);
  b.box(x, 0.038, z, 0.49, 0.065, 0.384, 0x46291b, 1);
  for (const s of [-1, 1]) {
    b.rod(x + s * 0.198, 0.016, z, x + s * 0.139, 1.655, z, 0.021, 0x805035);
  }
  b.box(x, 1.348, z, 0.528, 0.707, 0.051, 0xb18b4d, 1);
  b.box(x, 1.348, z - 0.027, 0.484, 0.662, 0.014, 0x56221d);
  b.box(x, 0.979, z - 0.012, 0.596, 0.039, 0.138, 0xb69257, 1);
  b.bake();
  const sign = plane(pages.house, x, base + 1.348, z - 0.036, 0.462, 0.62, pi);
  return (p: Play) => {
    sign.material = p.lineRide.closed ? pages.house : pages.names[Number(p.pair)];
  };
}
