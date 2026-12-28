import * as T from "three";
import { ownResources } from "./firstFrame";
import { box, half, paint, pi, plane } from "./art";
import type { Play } from "./play";
import type { Pages } from "./trainKeepsake";

const base = -7.2;
const dark = 0x223234;
const alloy = 0x6a8281;
const sans = "Microsoft YaHei, sans-serif";

function quietCar() {
  const map = paint(960, 320, (c, w, h) => {
    c.fillStyle = "#163f44";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#d7dbc9";
    c.fillRect(7, 7, w - 14, h - 14);
    c.fillStyle = "#163f44";
    c.fillRect(11, 11, 938, 74);
    c.fillStyle = "#e1e5da";
    c.font = `bold 33px ${sans}`;
    c.fillText("01    静 音 车 厢", 42, 60);
    c.font = `26px ${sans}`;
    c.fillText("请调低手机音量", 735, 57);
    c.fillStyle = "#203633";
    c.font = `bold 76px ${sans}`;
    c.fillText("朱村站", 42, 190);
    c.font = `bold 62px ${sans}`;
    c.fillText("03 车厢下车", 331, 187);
    c.strokeStyle = "#193f3c";
    c.lineJoin = "round";
    c.lineCap = "round";
    c.lineWidth = 15;
    c.beginPath();
    c.moveTo(718, 154);
    c.lineTo(894, 154);
    c.moveTo(852, 114);
    c.lineTo(894, 154);
    c.lineTo(852, 194);
    c.stroke();
    c.fillStyle = "#e6bf66";
    c.fillRect(10, 221, w - 20, 89);
    c.fillStyle = "#5b251d";
    c.font = `bold 42px ${sans}`;
    c.fillText("过车时会熄灯   ·   请勿在红光内停留", 95, 279);
  });
  return new T.MeshBasicMaterial({ map });
}

function destination(label: string, order: number, wrong = false) {
  const map = paint(640, 132, (c, w, h) => {
    c.fillStyle = "#0d1718";
    c.fillRect(0, 0, w, h);
    c.textAlign = "center";
    c.fillStyle = wrong ? "#ff7653" : "#a7e5c6";
    c.font = `bold 52px ${sans}`;
    c.fillText("下一站", 107, 85);
    c.font = `bold 92px ${sans}`;
    c.shadowColor = wrong ? "#b52710" : "#5b9d7c";
    c.shadowBlur = 15;
    c.fillText(label, 333, 99);
    c.shadowBlur = 0;
    c.fillStyle = "#e7c485";
    c.font = `bold 32px ${sans}`;
    c.fillText(`0${order + 1} 车`, 555, 78);
    c.fillStyle = "#04212a77";
    for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 0.9);
    for (let x = 0; x < w; x += 4) c.fillRect(x, 0, 0.9, h);
  });
  return new T.MeshBasicMaterial({ map });
}

function ad(pages: Pages, isHome: boolean) {
  const map = paint(840, 360, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#71241c");
    g.addColorStop(0.53, "#8c2c21");
    g.addColorStop(1, "#41161c");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.lineWidth = 2;
    c.strokeStyle = "#dbac6e";
    c.strokeRect(12, 12, w - 24, h - 24);
    c.fillStyle = "#e8b978";
    c.font = `bold 27px ${sans}`;
    c.fillText("云 岸 里     /     1 8 0 4", 56, 83);
    c.fillRect(56, 110, 112, 3);
    c.font = "bold 86px STSong, SimSun, serif";
    c.fillStyle = "#f3d8a5";
    c.fillText(isHome ? "儿 童 房" : "订 婚 宴", 55, 215);
    c.font = `32px ${sans}`;
    c.fillText(isHome ? "小的那间，朝南。" : "好日子，替您挑好了。", 58, 298);
    c.translate(630, 199);
    c.rotate(isHome ? -0.07 : 0.067);
    c.drawImage(isHome ? pages.house.map!.image : pages.photo.map!.image, -142, -169, 281, 375);
  });
  return new T.MeshBasicMaterial({ map });
}

// Visible from the second safe stretch. The single open door is sideways,
// not at the end of the aisle where the driver's cab is.
function wayOut() {
  const map = paint(480, 136, (c, w, h) => {
    c.fillStyle = "#0f5c50";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#e0ffdf";
    c.font = `bold 88px ${sans}`;
    c.fillText("下 车", 218, 98);
    c.strokeStyle = "#daffde";
    c.lineCap = "round";
    c.lineJoin = "round";
    c.lineWidth = 16;
    c.beginPath();
    c.moveTo(164, 68);
    c.lineTo(40, 68);
    c.moveTo(78, 29);
    c.lineTo(39, 68);
    c.lineTo(78, 107);
    c.stroke();
  });
  const lit = new T.MeshBasicMaterial({ map });
  const x = -14.65;
  for (const z of [75.21, 75.88]) box(x, base + 2.478, z, 0.04, 0.697, 0.036, alloy);
  box(x, base + 2.112, 75.55, 0.079, 0.36, 1.188, dark);
  plane(lit, x + 0.041, base + 2.112, 75.55, 1.148, 0.317, half);
  const cabin = new T.MeshBasicMaterial({
    map: paint(320, 96, (c, w, h) => {
      c.fillStyle = "#25393b";
      c.fillRect(0, 0, w, h);
      c.font = `bold 57px ${sans}`;
      c.fillStyle = "#b4c1bb";
      c.fillText("司 机 室", 51, 70);
    }),
  });
  for (const side of [-1, 1]) plane(cabin, side * 17.795, base + 1.68, 75, 0.491, 0.147, -side * half);
}

export function trainScreens(pages: Pages) {
  wayOut();
  const entrance = quietCar();
  plane(entrance, 14, base + 1.62, 76.795, 2.58, 0.86, pi);
  box(14, base + 1.62, 76.813, 2.62, 0.894, 0.03, dark);
  const signs = [9.16, 0.71, -8.29].map((x, i) => {
    const clean = destination(i === 0 ? "黄村" : "朱村", i);
    const warped = destination(["订婚", "婚房", "添丁"][i], i, true);
    for (const s of [-1, 1]) box(x, base + 2.714, s * 0.503 + 75, 0.062, 0.4, 0.058, alloy);
    box(x, base + 2.431, 75, 0.093, 0.39, 1.44, dark);
    box(x, base + 2.238, 75, 0.092, 0.017, 1.427, alloy);
    const front = plane(clean, x + 0.048, base + 2.434, 75, 1.365, 0.315, half);
    ownResources(front, clean.map!, warped.map!);
    return { front, clean, warped };
  });
  const ads = [4.535, -4.465].map((x, i) => {
    const paper = ad(pages, i === 1);
    return plane(paper, x, base + 1.62, 76.798, 1.801, 0.772, pi);
  });
  return (p: Play) => {
    const { chapter, fold, elapsed } = p.lineRide;
    const on = fold < 0.655;
    signs.forEach(({ front, clean, warped }, i) => {
      const wrong = on && chapter > i;
      const material = wrong ? warped : clean;
      front.material = material;
      const change = wrong && chapter === i + 1 && elapsed < 0.227;
      const flicker = change ? 0.79 + 0.19 * Math.sin(31 * elapsed) : 1;
      material.color.setScalar((p.lightsOut && wrong ? 1.59 : 1) * flicker);
    });
    ads.forEach((screen, i) => {
      screen.visible = on && chapter > i;
      if (screen.visible) {
        const material = screen.material as T.MeshBasicMaterial;
        material.color.setScalar((1 - fold) * (p.lightsOut ? 0.66 : 0.858));
      }
    });
    // The destination boards and route strips change on the same frame.
    return on ? chapter : 0;
  };
}
