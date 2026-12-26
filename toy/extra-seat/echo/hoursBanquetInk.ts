import { paint, pi } from "./art";

function foil(c: CanvasRenderingContext2D, w: number, h: number) {
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, "#b46e39");
  g.addColorStop(0.18, "#fcd999");
  g.addColorStop(0.39, "#c98946");
  g.addColorStop(0.5, "#ffe7ac");
  g.addColorStop(0.78, "#d6a060");
  g.addColorStop(1, "#a96439");
  return g;
}

function border(c: CanvasRenderingContext2D, w: number, h: number, color: CanvasGradient) {
  c.strokeStyle = color;
  c.lineWidth = 3;
  c.strokeRect(12, 12, w - 24, h - 24);
  c.lineWidth = 1;
  c.strokeRect(18, 18, w - 36, h - 36);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      c.save();
      c.translate(sx > 0 ? 0 : w, sy > 0 ? 0 : h);
      c.scale(sx, sy);
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(78, 25);
      c.lineTo(25, 25);
      c.lineTo(25, 78);
      c.moveTo(25, 54);
      c.lineTo(53, 54);
      c.lineTo(53, 36);
      c.lineTo(36, 36);
      c.lineTo(36, 46);
      c.lineTo(46, 46);
      c.stroke();
      c.restore();
    }
}

// Hotel stationery follows the same double-rule border as the embroidered
// wall hangings. The only card with a printed name changes places.
export function nameSlip() {
  return paint(576, 264, (c, w, h) => {
    const paper = c.createLinearGradient(0, 0, 0, h);
    paper.addColorStop(0, "#ffeac2");
    paper.addColorStop(0.62, "#ffe2b3");
    paper.addColorStop(1, "#c99568");
    c.fillStyle = paper;
    c.fillRect(0, 0, w, h);
    border(c, w, h, foil(c, w, h));
    c.fillStyle = "#58191a";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "600 106px SimSun,serif";
    c.fillText("周　宁", w * 0.5, h * 0.504);
    // Keep the inscription legible here and identical to the slip in hand.
    c.fillStyle = "#9a3722";
    c.font = "600 24px SimSun,serif";
    c.fillText("春　茗　阁　　 /　　 赴　宴", w * 0.5, 46);
    c.fillRect(84, 194, w - 168, 1.5);
    c.font = "22px SimSun,serif";
    c.fillText("家 属 桌　　　　附 宴", w * 0.5, 219);
  });
}
export function book() {
  return paint(600, 370, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0);
    for (const [x, color] of [
      [0, "#cfaa7d"],
      [0.43, "#ead4a9"],
      [0.49, "#ba8650"],
      [0.501, "#6d4028"],
      [0.53, "#d6a777"],
      [0.59, "#f4d39e"],
      [1, "#dabc8b"],
    ] as const) g.addColorStop(x, color);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (const start of [0, 300]) {
      c.strokeStyle = "#975335";
      c.lineWidth = 1;
      c.strokeRect(start + 26, 65, 246, 274);
      c.fillStyle = "#833321";
      c.textAlign = "center";
      c.font = "600 27px SimSun,serif";
      c.fillText("亲 友 签 到 簿", start + 147, 48);
      c.font = "18px SimSun,serif";
      c.fillText("姓名", start + 88, 86);
      c.fillText("席次", start + 206, 86);
      c.fillStyle = "#a46648";
      c.fillRect(start + 156, 65, 1, 275);
      for (let i = 0; i < 7; i++) c.fillRect(start + 26, 93 + i * 35, 246, 1);
    }
    // One signature is unmistakable even from above the lectern.
    c.save();
    c.translate(52, 121);
    c.rotate(-0.097);
    c.fillStyle = "#2c3033";
    c.font = "italic 500 31px KaiTi,SimSun,serif";
    c.textAlign = "left";
    c.fillText("周宁", 0, 0);
    c.restore();
    c.fillStyle = "#ad2d1e";
    c.fillRect(306, 0, 5, 369);
    c.strokeStyle = "#8d271b";
    c.lineWidth = 2;
    c.beginPath();
    c.arc(506, 270, 43, 0, 2 * pi);
    c.stroke();
    c.font = "600 38px SimSun,serif";
    c.fillStyle = "#a83926";
    c.fillText("囍", 506, 283);
  });
}
export function silkPanel() {
  return paint(960, 570, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h * 0.43, 3, w / 2, h * 0.45, 529);
    g.addColorStop(0, "#a12218");
    g.addColorStop(0.57, "#731319");
    g.addColorStop(1, "#290a10");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i++) {
      c.fillStyle = `rgba(45,3,11,${0.119 + 0.084 * Math.sin(i * 0.159) + 0.035 * Math.cos(i * 0.231)})`;
      c.fillRect(i, 0, 1, h);
    }
    const gold = foil(c, w, h);
    border(c, w, h, gold);
    c.save();
    c.translate(w / 2, h * 0.496);
    c.strokeStyle = gold;
    for (const r of [155, 162, 170]) {
      c.lineWidth = r === 162 ? 5 : 1.5;
      c.beginPath();
      c.arc(0, 0, r, 0, 2 * pi);
      c.stroke();
    }
    for (let j = 0; j < 24; j++) {
      c.rotate(pi / 12);
      c.lineWidth = 1.45;
      c.beginPath();
      c.moveTo(-23, 167);
      c.bezierCurveTo(-19, 179, -4, 184, 0, 198);
      c.bezierCurveTo(4, 184, 19, 179, 23, 167);
      c.stroke();
    }
    c.fillStyle = gold;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "600 192px SimSun,serif";
    c.fillText("囍", 0, 5);
    c.restore();
    for (const side of [-1, 1]) {
      c.save();
      c.translate(w * 0.5, h * 0.5);
      c.scale(side, 1);
      c.lineWidth = 1.7;
      c.strokeStyle = gold;
      c.beginPath();
      c.moveTo(425, -213);
      c.bezierCurveTo(361, -153, 345, -56, 282, 1);
      c.bezierCurveTo(261, 29, 245, 177, 157, 206);
      c.bezierCurveTo(192, 199, 218, 220, 246, 172);
      c.stroke();
      for (let j = 0; j < 10; j++) {
        const x = 384 - j * 18;
        const y = -161 + 36 * j;
        c.save();
        c.translate(x, y);
        c.rotate(j % 2 ? 0.7 : -2.01);
        c.beginPath();
        c.moveTo(0, 0);
        c.bezierCurveTo(23, -8, 41, -15, 62, 0);
        c.bezierCurveTo(44, -2, 14, 28, 0, 0);
        c.stroke();
        c.restore();
      }
      for (const [x, y, r] of [
        [343, 119, 62],
        [281, -52, 83],
        [390, -160, 38],
        [206, 177, 28],
      ]) {
        c.save();
        c.translate(x, y);
        for (let j = 0; j < 19; j++) {
          c.rotate(2.39996);
          const q = r * (1 - j * 0.041);
          c.fillStyle = j % 3 === 0 ? "#ab3426" : "#881d20";
          c.beginPath();
          c.ellipse(0, q * 0.62, q * 0.33, q * 0.58, -0.084, 0, 2 * pi);
          c.fill();
          c.stroke();
        }
        c.restore();
      }
      c.restore();
    }
  });
}

export function standLabel(title: string, bottom: string) {
  return paint(640, 252, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#ac342c");
    g.addColorStop(1, "#62131d");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const gold = foil(c, w, h);
    border(c, w, h, gold);
    c.fillStyle = "#ffe3ad";
    c.textBaseline = "middle";
    c.textAlign = "center";
    c.font = "600 103px SimSun,serif";
    c.fillText(title, w * 0.5, h * 0.433);
    c.font = "29px SimSun,serif";
    c.fillStyle = gold;
    c.fillText(bottom, w * 0.5, h * 0.802);
  });
}
