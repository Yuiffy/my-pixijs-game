import * as T from "three";
import { bright, paint, piece, plane, pi } from "./art";
import { furnishing } from "./reunionFurniture";
import { ownResources } from "./firstFrame";
import { prop } from "./dawnHands";
import { penumbra } from "./dawnLight";
import { cropRiver, labTexture, negative } from "./filmPaper";
import { familyPage } from "./insideCrayon";
import { pictureAtHome } from "./weddingKin";
import type { Play } from "./play";

function letter(index: number, answered: boolean, soup: boolean) {
  const receipt = index === 1 && answered;
  const title = ["交 房 清 单", receipt ? "棉川南　→　广州南" : "房 屋 续 租", "棉 川 车 站"][index];
  const map = paint(720, 476, (c, w, h) => {
    const bg = c.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, receipt ? "#b5e0df" : "#e2c896");
    bg.addColorStop(0.356, receipt ? "#dae5d6" : "#f6e6c4");
    bg.addColorStop(0.94, receipt ? "#a2ced1" : "#e2cca3");
    bg.addColorStop(1, receipt ? "#a9d2ce" : "#bea986");
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#7859371b";
    for (let i = 0; i < w; i++) {
      c.fillRect((i * 129.13) % w, (i * 344.76) % h, 1.7, 2);
    }
    c.strokeStyle = "#946f52aa";
    c.lineWidth = 2;
    c.strokeRect(18, 18, w - 36, h - 36);
    c.fillStyle = "#82452c";
    c.font = "28px Georgia";
    c.fillText(["1804", receipt ? "K 042" : "203", "P 06"][index], 119, 67);
    c.fillStyle = "#223d44";
    c.textAlign = "center";
    c.font = "bold 58px SimSun, serif";
    c.fillText(title, 360, 154);
    c.fillStyle = "#405357bb";
    c.fillRect(58, 184, 609, 2);
    c.font = "35px Microsoft YaHei";
    const who = [
      "房门钥匙　3 把",
      receipt ? "06:42   开　　 07 车   08 A / B" : "203　　周宁　　 续期壹年",
      "出站口　　旅客接送",
    ][index];
    c.fillText(who, 360, 245);
    c.fillStyle = "#793126";
    c.font = "bold 44px KaiTi,SimSun";
    c.rotate(-0.021);
    c.fillText(
      [
        "靠窗那间，留给爸妈",
        receipt ? "这回不退了" : "住到明年春天",
        soup ? "给小宁的，不加葱" : "到家吃饭",
      ][index],
      315,
      381,
    );
    c.translate(581, 348);
    c.rotate(-0.216);
    c.fillStyle = "#ae331db8";
    c.strokeStyle = c.fillStyle;
    for (const r of [62, 69]) {
      c.beginPath();
      c.arc(0, 0, r, 0, pi * 2);
      c.stroke();
    }
    c.font = "bold 34px SimSun";
    c.fillText(["已 交", receipt ? "检 票" : "已 续", "平 安"][index], 0, 12);
  });
  return new T.MeshBasicMaterial({ map });
}

// The album entry is optional. A player who kept the picture private sees
// it in their own room. Skipping it leaves an equally legible object here.
export function printOnSill(root: T.Group, index: number, photo: T.MeshBasicMaterial) {
  const frame = new T.Group();
  root.add(frame);
  frame.position.set(1.954, 0.676, 180.455);
  frame.rotation.set(0.243, -0.15, 0.024);
  piece(frame, bright(0xe7d8bd), 0, 0, 0, 0.419, 0.32, 0.012);
  piece(frame, bright(0x423532), 0, -0.07, 0.073, 0.028, 0.201, 0.034).rotation.x = -0.69;
  const image = plane(photo, 0, 0.016, -0.007, 0.386, 0.257, pi, 0, 0, frame);
  const k = furnishing(1.74);
  for (const x of [0.132, 0.171]) {
    k.filament(
      [
        [x, 0.116, -0.01],
        [x, 0.147, -0.011],
        [x, 0.163, 0],
        [x, 0.148, 0.013],
        [x, 0.129, 0.012],
      ],
      0.0023,
      0xb88648,
    );
  }
  k.filament(
    [
      [0.132, 0.116, -0.01],
      [0.148, 0.106, -0.012],
      [0.171, 0.116, -0.01],
    ],
    0.0023,
    0xb88648,
  );
  frame.add(prop(k));
  const dark = penumbra(root, 0.584, 0.164, 0.71);
  dark.ground.position.set(1.928, 0.523, 180.412);
  const childhood = new T.Group();
  childhood.position.set(1.489, 0.677, 180.474);
  childhood.rotation.set(0.191, 0.13, -0.042);
  root.add(childhood);
  piece(childhood, bright(0x68352a), 0, 0, 0, 0.44, 0.307, 0.024);
  piece(childhood, bright(0x36231f), 0, -0.061, 0.068, 0.031, 0.205, 0.022).rotation.x = -0.711;
  piece(childhood, bright(0xdebb7d), 0, 0, -0.013, 0.422, 0.288, 0.003);
  plane(new T.MeshBasicMaterial({ map: familyPage() }), 0, 0, -0.015, 0.406, 0.271, pi, 0, 0, childhood);
  const ribbon = new T.Group();
  childhood.add(ribbon);
  ribbon.position.set(-0.117, 0.133, -0.026);
  for (const side of [-1, 1]) {
    piece(ribbon, bright(0xb23b2f), side * 0.014, 0.003, 0, 0.029, 0.017, 0.011, 1).rotation.z =
      side * 0.384;
    piece(ribbon, bright(0xa13123), side * 0.009, -0.015, 0, 0.011, 0.038, 0.005).rotation.z = side * 0.346;
  }
  piece(ribbon, bright(0xd3a755), 0, 0, -0.0052, 0.015, 0.016, 0.013, 1);
  const stamp = paint(518, 47, (c, w, h) => {
    c.fillStyle = "#eddfbf";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#653b28";
    c.font = "bold 27px KaiTi, SimSun";
    c.fillText("西堤  ·  五月　   只洗这一张", 14, 33);
    c.fillStyle = "#af4524";
    c.font = "bold 25px monospace";
    c.fillText("1 / 1", w - 91, 34);
  });
  const imprint = plane(new T.MeshBasicMaterial({ map: stamp }), 0, -0.134, -0.0073, 0.383, 0.034, pi, 0, 0, frame);
  let river: ReturnType<typeof plane> | undefined;
  // A room walk sees only the current page. Keep the hidden alternatives
  // with the frame, including the station photo shared by all three rooms.
  if (photo.map) ownResources(frame, photo.map);
  const papers = new Map<boolean, T.MeshBasicMaterial>();
  return (p: Play) => {
    childhood.visible = p.side.visit.drawing;
    // A drawing picked up after accepting soup stays in its plain frame.
    ribbon.visible = !!pictureAtHome(p.side.visit);
    const album = p.walk.story;
    let page = photo;
    imprint.visible = p.keptPrint;
    const water = !album.photo && p.keptPrint;
    if (water && !river) {
      river = plane(new T.MeshBasicMaterial({ map: labTexture(negative(p)) }), 0, 0.016, -0.007, 0.386, 0.257, pi, 0, 0, frame);
      cropRiver(river.geometry);
    }
    if (river) river.visible = water;
    image.visible = !water;
    if (!album.photo && !water) {
      const { heard } = p.echoes.meal;
      const key = Boolean((index === 1 && heard) || (index === 2 && album.supper));
      let paper = papers.get(key);
      if (!paper) {
        paper = letter(index, heard, album.supper);
        ownResources(frame, paper.map!);
        papers.set(key, paper);
      }
      page = paper;
    }
    image.material = page;
    const t = p.clock;
    frame.rotation.y = -0.15 + 0.004 * Math.sin(t * 3.762);
  };
}
