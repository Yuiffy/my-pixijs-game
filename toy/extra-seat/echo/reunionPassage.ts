import * as T from "three";
import { box, glow, half, pi, plane, tube } from "./art";
import { bronze, coal, dusk, metal, unlit } from "./reunionCraft";

// The first lift is architectural. Both paths around it stay open.
export function maintenanceNotice() {
  const notice = unlit(552, 321, (c, w, h) => {
    const paper = c.createLinearGradient(0, 0, w, h);
    paper.addColorStop(0, "#b6b49b");
    paper.addColorStop(0.34, "#e1d9ba");
    paper.addColorStop(0.96, "#b2ae94");
    c.fillStyle = paper;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#7d3227";
    c.lineWidth = 4;
    c.strokeRect(10, 10, w - 20, h - 20);
    c.fillStyle = "#843629";
    c.fillRect(22, 21, w - 44, 42);
    c.textAlign = "center";
    c.fillStyle = "#d9d6bd";
    c.font = "bold 28px Microsoft YaHei";
    c.fillText("榕 景 楼  ·  二 层", w / 2, 51);
    c.font = "bold 96px SimSun,serif";
    c.fillStyle = "#75301f";
    c.fillText("停梯检修", w / 2, 170);
    c.fillStyle = "#34453c";
    c.font = "bold 47px Microsoft YaHei";
    c.fillText("←  请从两侧绕行  →", w / 2, 251, w - 64);
    c.fillRect(62, 197, w - 124, 2);
    c.fillStyle = "#4c342835";
    c.fillRect(282, 23, 2, h - 50);
    c.strokeStyle = "#972d2578";
    c.beginPath();
    c.arc(470, 263, 43, 0, 2 * pi);
    c.stroke();
    c.font = "bold 19px SimSun";
    c.fillStyle = "#7c231c88";
    c.fillText("管理处", 470, 268);
  });
  plane(notice, 100, 1.437, 17.316, 0.632, 0.369, pi, -0.037);
  for (const side of [-1, 1]) {
    const x = 100 + side * 0.268;
    box(x, 1.611 + 0.009 * side, 17.308, 0.112, 0.037, 0.004, 0xd2b897, 5, 0, -side * 0.174);
    box(100 + side * 0.663, 1.434, 17.319, 0.061, 0.021, 0.007, 0xc5a777);
  }
  // Rails at the lower end of each wall make the U-shaped detour readable
  // even when the player is right up against the closed cabin.
  for (const side of [-1, 1]) {
    const x = 100 + side * 1.443;
    for (const y of [0.713, 0.783]) {
      box(x, y, 20.423, 0.034, 0.042, 5.82, 0x496160);
      box(100 + side * 1.209, y, 17.391, 0.482, 0.034, 0.036, 0x496160);
    }
    tube(x, 0.756, 17.537, 100 + side * 1.209, 0.756, 17.37, 0.027, metal);
    box(x, 0.748, 20.423, 0.062, 0.039, 5.8, bronze);
  }
}

function lampPaper() {
  return unlit(152, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, "#77634a");
    g.addColorStop(0.166, "#d2c6aa");
    g.addColorStop(0.5, "#fffde9");
    g.addColorStop(0.833, "#dccfbb");
    g.addColorStop(1, "#866f5b");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#332b2622";
    for (let j = 0; j < h; j += 7) c.fillRect(0, j, w, 2);
    for (const y of [60, 256, 452]) {
      c.save();
      c.translate(76, y);
      c.rotate(pi / 4);
      c.strokeStyle = "#4e291d";
      c.lineWidth = 6;
      c.strokeRect(-29, -29, 58, 58);
      c.strokeRect(-17, -17, 34, 34);
      c.restore();
    }
    c.fillStyle = "#4e291d";
    c.fillRect(73, 101, 6, 112);
    c.fillRect(73, 298, 6, 112);
  });
}

// A warm grille at the end of the hall becomes cold etched glass on the
// second walk. Do not move or relight the doors themselves.
export function thresholdLight() {
  const silk = lampPaper();
  const halo: T.Sprite[] = [];
  for (const side of [-1, 1]) {
    const x = 100 + side * 1.072;
    box(x, 1.934, 45.867, 0.224, 0.649, 0.111, dusk);
    box(x, 1.934, 45.803, 0.186, 0.576, 0.062, bronze);
    box(x, 1.934, 45.772, 0.161, 0.531, 0.019, coal);
    plane(silk, x, 1.934, 45.756, 0.138, 0.494, pi);
    for (const y of [1.647, 2.221]) box(x, y, 45.786, 0.228, 0.027, 0.114, 0x563b28);
    halo.push(glow(x, 1.934, 45.698, 0xffb066, 0.871, 1.431, 0.285));
    box(x, 0.172, 45.879, 0.189, 0.23, 0.068, 0x3c4743);
    for (let i = 0; i < 9; i++) box(x, 0.097 + 0.017 * i, 45.836, 0.132, 0.009, 0.016, metal);
  }
  const shade = unlit(
    256,
    384,
    (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#fff8b25c");
      g.addColorStop(0.11, "#fff8b22e");
      g.addColorStop(0.56, "#fff8b212");
      g.addColorStop(1, "#fff8b200");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = "destination-in";
      const fade = c.createLinearGradient(0, 0, w, 0);
      fade.addColorStop(0, "#ffffff00");
      fade.addColorStop(0.365, "#ffffffce");
      fade.addColorStop(0.635, "#ffffffce");
      fade.addColorStop(1, "#ffffff00");
      c.fillStyle = fade;
      c.fillRect(0, 0, w, h);
    },
    true,
  );
  shade.blending = T.AdditiveBlending;
  plane(shade, 100, 0.018, 44.992, 2.308, 1.795, pi, 0, -half);
  return (_clock: number, second: boolean) => {
    const hue = second ? 0x8de1eb : 0xffbd78;
    silk.color.setHex(hue);
    shade.color.setHex(hue);
    for (const light of halo) light.material.color.setHex(hue);
  };
}
