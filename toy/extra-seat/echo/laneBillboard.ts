import * as T from "three";
import { bright, half, paint, pi, piece, plane, scene } from "./art";
import { gates, lamps, prices } from "./plan";
import { curb } from "./lanePlan";
import type { LaneBatch } from "./laneBatch";

function directions(front: boolean, pair = false) {
  const map = paint(512, 672, (c, w, h) => {
    const fill = (name: string, y: number, size: number, ink: string) => {
      c.fillStyle = ink;
      c.font = `bold ${size}px Microsoft YaHei`;
      c.textAlign = "center";
      c.fillText(name, w * 0.5, y, w - 67);
    };
    c.fillStyle = "#103d40";
    c.fillRect(0, 0, w, h);
    c.lineWidth = 3;
    c.strokeStyle = "#82beb0";
    c.strokeRect(9, 9, w - 18, h - 18);
    c.fillStyle = "#123235";
    c.fillRect(15, 16, w - 30, 73);
    if (pair && !front) {
      const invitation = c.createLinearGradient(0, 0, 0, h);
      invitation.addColorStop(0, "#5c1414");
      invitation.addColorStop(0.53, "#9d2d1e");
      invitation.addColorStop(1, "#5e1112");
      c.fillStyle = invitation;
      c.fillRect(0, 0, w, h);
      c.strokeStyle = "#ce974f";
      for (const margin of [12, 17]) c.strokeRect(margin, margin, w - 2 * margin, h - 2 * margin);
      c.fillStyle = "#f9d990";
      c.font = "bold 66px SimSun";
      c.textAlign = "center";
      c.fillText("囍", 256, 87);
      c.font = "bold 46px SimSun";
      c.fillText("周宁  ·  林雨", 256, 148);
      const photo = document.getElementById("wedding") as HTMLImageElement;
      if (photo.naturalWidth) c.drawImage(photo, 35, 183, 442, 295);
      else photo.addEventListener("load", () => {
        c.drawImage(photo, 35, 183, 442, 295);
        map.needsUpdate = true;
      }, { once: true });
      c.strokeRect(33, 181, 446, 299);
      fill("明 年 今 日　 敬 备 喜 宴", 555, 30, "#ffe5b0");
      fill("春茗阁　 /　 恭候您和家人光临", 614, 22, "#deae79");
      return;
    }
    fill(front ? "棠 下 站   /   TANGXIA" : "棠 下   ·   南 边 二 巷", 66, 33, "#bddfd6");
    fill(front ? "地铁口" : "驿　站", 204, 92, "#fff2c5");
    fill("←   两侧绕行   →", 282, 45, "#9afbd5");
    c.fillStyle = "#092a31";
    c.fillRect(27, 321, w - 54, 311);
    if (pair) {
      fill("雨天请走店内通道", 402, 36, "#fff0be");
      fill("两家通铺均可穿行", 478, 31, "#a8cdc7");
      fill("B 口　 末班车 23:51", 586, 32, "#ffcb88");
      return;
    }
    fill("三盏声控灯同亮开闸", 382, 34, "#ffdda2");
    ["壹", "贰", "叁"].forEach((name, i) => {
      const x = 111 + i * 145;
      c.beginPath();
      c.arc(x, 456, 39, 0, pi * 2);
      c.fillStyle = "#184447";
      c.fill();
      c.fillStyle = "#f1ebcd";
      c.font = "bold 45px SimSun";
      c.fillText(name, x, 471);
      c.font = "bold 24px Microsoft YaHei";
      c.fillStyle = "#93c5b9";
      c.fillText(["肠粉店", "洗衣房", "云吞面"][i], x, 593);
    });
  });
  return map;
}

function propertyAd() {
  const page = paint(720, 1584, (c, w) => {
    for (let row = 0; row < 3; row++) {
      c.save();
      c.translate(0, row * 528);
      const sky = c.createLinearGradient(0, 0, w, 528);
      sky.addColorStop(0, "#881e19");
      sky.addColorStop(0.62, "#b3462b");
      sky.addColorStop(1, "#611621");
      c.fillStyle = sky;
      c.fillRect(0, 0, w, 528);
      c.fillStyle = "#f8ba6e";
      c.beginPath();
      c.arc(562, 217, 107, 0, pi * 2);
      c.fill();
      for (let j = 0; j < 8; j++) {
        const x = 399 + j * 39;
        const y = 194 + 62 * Math.sin(j * 5.39);
        c.fillStyle = j % 2 ? "#532325" : "#792427";
        c.fillRect(x, y, 46, 269);
        c.fillStyle = "#491d24";
        c.fillRect(x + 24, y, 19, 269);
        for (let z = y + 16; z < 380; z += 15) {
          c.fillStyle = "#cd7544";
          c.fillRect(x + 4, z, 17, 4);
        }
      }
      c.strokeStyle = "#f4b764";
      c.lineWidth = 4;
      c.strokeRect(12, 12, w - 24, 504);
      c.fillStyle = "#f5cf9a";
      c.font = "bold 45px SimSun";
      c.fillText("云 岸 里", 44, 77);
      c.font = "bold 24px Microsoft YaHei";
      c.fillText("城 央 准 现 房    /    开 放 日", 321, 75);
      c.fillStyle = "#ffdb9a";
      c.font = "bold 42px Microsoft YaHei";
      c.fillText(["首 期 开 盘", "单 价 下 调", "今 日 特 惠"][row], 49, 174);
      c.font = "bold 172px Georgia";
      c.fillStyle = "#fff2bc";
      c.fillText(prices[row], 42, 331);
      c.font = "bold 57px SimSun";
      c.fillText("万", 351, 331);
      c.fillStyle = "#4c1d1d";
      c.fillRect(18, 376, w - 36, 125);
      c.fillStyle = "#ffd493";
      c.font = "bold 40px Microsoft YaHei";
      c.fillText("把 家 安 在 这 里", 45, 439);
      c.font = "bold 23px Microsoft YaHei";
      c.fillStyle = "#dd9e61";
      c.fillText("棠 下 站 旁    ·    样 板 间 恭 候 一 家 人", 48, 483);
      c.restore();
    }
  });
  page.repeat.y = 1 / 3;
  return page;
}

// The street map is also a live repeater. The player can see which light is
// fading without backing out to the junction or lining up all three bulbs.
export function streetSigns(b: LaneBatch) {
  const lampList = lamps.filter((l) => l.group === 1);
  const repeaters: { bar: T.Mesh; side: number; u: number; index: number }[] = [];
  const dual: T.Object3D[] = [];
  const solo: T.Object3D[] = [];
  const poster = propertyAd();
  const ads = new T.MeshBasicMaterial({ map: poster });
  const signs = new T.Group();
  scene.add(signs);
  for (const side of [-1, 1]) {
    const z = 37 + side * 2.543;
    const angle = side > 0 ? 0 : pi;
    const finish = new T.MeshBasicMaterial({ map: directions(side < 0) });
    const begin = signs.children.length;
    plane(finish, 0, curb + 1.793, z, 2.333, 3.064, angle, 0, 0, signs);
    for (let i = 0; i < 3; i++) {
      const u = (i - 1) * 0.661 * side;
      piece(signs, bright(0x071313), u, curb + 0.866, z + 0.016 * side, 0.519, 0.099, 0.019);
      const bar = piece(
        signs,
        bright(0xe87e3f),
        u,
        curb + 0.866,
        z + 0.029 * side,
        0.473,
        0.061,
        0.013,
      );
      repeaters.push({ bar, side, u, index: i });
    }
    solo.push(...signs.children.slice(begin));
    dual.push(plane(new T.MeshBasicMaterial({ map: directions(side < 0, true) }), 0, curb + 1.793, z, 2.333, 3.064, angle, 0, 0, signs));
    plane(ads, side * 1.353, curb + 1.802, 37, 4.163, 3.036, side * half, 0, 0, signs);
    b.box(0, 0.192, z, 2.693, 0.214, 0.076, 0x273b3a, 1);
    b.box(0, 3.38, z, 2.637, 0.138, 0.089, 0x5e645b, 1);
    b.box(0, 3.448, z, 2.619, 0.036, 0.105, 0xa6e7d9, 2);
    b.box(side * 1.323, 1.811, 37, 0.048, 3.191, 4.289, 0x422721);
    b.box(side * 1.376, 3.454, 37, 0.043, 0.052, 4.333, 0xff9256, 2);
    for (const v of [-1, 1]) {
      b.box(side * 1.274, 1.76, 37 + v * 2.492, 0.092, 3.518, 0.127, 0x796044, 1);
      b.box(side * 1.379, 1.766, 37 + v * 2.142, 0.051, 3.261, 0.046, 0xb48e54, 1);
    }
  }
  return (time: number, show: boolean, pair = false) => {
    solo.forEach((s) => { s.visible = !pair });
    dual.forEach((s) => { s.visible = pair });
    signs.visible = show;
    if (!show) return;
    const page = Math.floor(time / 3.868) % 3;
    poster.offset.y = (2 - page) / 3;
    repeaters.forEach(({ bar, side, u, index }) => {
      const lamp = lampList[index];
      const ratio = gates[1].open ? 1 : Math.max(0, lamp.time / lamp.max);
      bar.material = bright(ratio <= 0 ? 0x8d4833 : ratio < 0.24 ? 0xff9727 : 0x65f4b1);
      bar.scale.x = 0.473 * (ratio || 1);
      bar.position.x = u + side * (bar.scale.x - 0.473) * 0.5;
    });
  };
}
