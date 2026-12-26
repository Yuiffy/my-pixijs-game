import { print, tau } from "./studioBuild";
import { hei, song } from "./studioSigns";

type Ink = CanvasRenderingContext2D;
const gold = "#e9b55e";
const cream = "#fff1c8";
const wine = "#8f321d";
const face = `'STKaiti',KaiTi,${song}`;

// Two signboards, door, menu and transom use one painted camellia seal.
export function blossom(c: Ink, x: number, y: number, d: number) {
  c.save();
  c.translate(x, y);
  c.scale(d / 160, d / 160);
  c.fillStyle = "#366653";
  for (const angle of [-0.644, 2.346, 3.066]) {
    c.save();
    c.rotate(angle);
    c.beginPath();
    c.moveTo(27, 0);
    c.bezierCurveTo(50, -29, 78, -21, 99, -14);
    c.bezierCurveTo(86, 5, 67, 17, 27, 0);
    c.fill();
    c.strokeStyle = "#9eaa74";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(37, 0);
    c.lineTo(92, -12);
    c.stroke();
    c.restore();
  }
  for (const [count, r, size, color] of [
    [7, 43, 33, "#b73120"],
    [6, 28, 23, "#e95732"],
    [5, 14, 15, "#f98b55"],
  ] as const) {
    for (let i = 0; i < count; i++) {
      c.rotate(tau / count);
      c.fillStyle = color;
      c.strokeStyle = "#8e241c";
      c.lineWidth = 1.6;
      c.beginPath();
      c.ellipse(0, r, size * 1.13, size * 0.851, 0.34, 0, tau);
      c.fill();
      c.stroke();
    }
    c.rotate(0.286);
  }
  for (let i = 0; i < 14; i++) {
    c.rotate(tau / 14);
    c.fillStyle = "#ffd773";
    c.beginPath();
    c.arc(0, 7 + (i % 3) * 3.2, 3.4, 0, tau);
    c.fill();
  }
  c.restore();
}

function field(c: Ink, w: number, h: number, light: boolean) {
  const grad = c.createLinearGradient(0, 0, w, h * 0.11);
  const color = light
    ? ["#d49a53", "#f8d692", "#ffe7ac", "#f5d89f", "#bb8740"]
    : ["#0e2f2e", "#18493d", "#24594a", "#154437", "#102e29"];
  color.forEach((a, i) => grad.addColorStop(i / 4, a));
  c.fillStyle = grad;
  c.fillRect(0, 0, w, h);
  c.strokeStyle = light ? "#8c3b24" : "#bb8e4d";
  for (const d of [12, 21]) {
    c.lineWidth = d === 12 ? 5 : 2;
    c.beginPath();
    c.roundRect(d, d, w - 2 * d, h - 2 * d, 12);
    c.stroke();
  }
  c.textAlign = "center";
  c.textBaseline = "middle";
}
function aged(c: Ink, w: number, h: number) {
  let n = 73;
  function flip() {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  }
  c.fillStyle = "#472f1717";
  for (let i = 0; i < (w * h) / 76; i++) c.fillRect(flip() * w, flip() * h, flip() * 3.9, flip() * 3.9);
  for (const x of [33, w - 33]) for (const y of [33, h - 33]) {
      c.fillStyle = "#3b2214";
      c.beginPath();
      c.arc(x, y, 5, 0, tau);
      c.fill();
      c.fillStyle = "#dbb679";
      c.beginPath();
      c.arc(x - 1, y - 1, 3, 0, tau);
      c.fill();
    }
}

export function marquee() {
  return print(1856, 288, (c, w, h) => {
    field(c, w, h, false);
    for (const side of [-1, 1]) {
      const x = w / 2 + side * 736;
      blossom(c, x, h / 2, 171);
      c.fillStyle = gold;
      for (const v of [-1, 1]) {
        c.fillRect(x - 114, h / 2 + v * 95, 228, 3);
      }
    }
    for (const [i, ch] of Array.from("山茶冰室").entries()) {
      const x = w / 2 + (i - 1.5) * 287;
      c.font = `bold 192px ${face}`;
      c.fillStyle = "#321809";
      c.fillText(ch, x + 7, 131);
      c.fillStyle = "#b47c3c";
      c.fillText(ch, x + 4, 127);
      c.shadowColor = "#ffd57061";
      c.shadowBlur = 21;
      c.fillStyle = cream;
      c.fillText(ch, x, 121);
      c.shadowBlur = 0;
    }
    c.fillStyle = gold;
    c.font = "bold 28px Georgia";
    c.fillText("C A M E L L I A        •        C A F É", w / 2, 235);
    for (const x of [420, 1143]) c.fillRect(x, 235, 293, 2);
    aged(c, w, h);
  });
}

export function blade() {
  return print(428, 672, (c, w, h) => {
    field(c, w, h, true);
    blossom(c, w / 2, 112, 128);
    c.fillStyle = wine;
    c.font = `bold 163px ${face}`;
    for (const [i, ch] of Array.from("山茶冰室").entries()) c.fillText(ch, 129 + (i % 2) * 171, i < 2 ? 274 : 461);
    c.fillStyle = "#804124";
    c.fillRect(68, 557, w - 136, 3);
    c.font = `bold 35px ${song}`;
    c.fillText("始 于 一 九 八 七 年", w / 2, 601);
    aged(c, w, h);
  });
}

export function plaque(inside: boolean) {
  return print(432, 220, (c, w, h) => {
    field(c, w, h, true);
    c.fillStyle = wine;
    c.font = `bold 97px ${song}`;
    c.fillText(inside ? "多谢晒" : "营业中", w / 2, 94);
    c.font = `bold 26px ${hei}`;
    c.fillText(inside ? "下  次  再  来" : "07:00  –  22:00", w / 2, 165);
    aged(c, w, h);
  });
}

export function menu() {
  return print(430, 640, (c, w, h) => {
    c.fillStyle = "#f4dbac";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#a34a31";
    c.lineWidth = 3;
    c.strokeRect(12, 12, w - 24, h - 24);
    c.fillStyle = wine;
    c.font = `bold 54px ${face}`;
    c.fillText("早 晨 呀", 33, 79);
    blossom(c, 349, 66, 74);
    c.fillRect(29, 104, w - 58, 4);
    // A baked pineapple bun and a glass of milk tea.
    c.fillStyle = "#dcc393";
    c.beginPath();
    c.ellipse(208, 312, 151, 26, 0, 0, tau);
    c.fill();
    c.fillStyle = "#557668";
    c.beginPath();
    c.ellipse(266, 278, 109, 32, 0, 0, tau);
    c.fill();
    c.strokeStyle = "#466455";
    c.lineWidth = 12;
    c.beginPath();
    c.arc(328, 230, 31, 0, tau);
    c.stroke();
    c.fillStyle = "#fff6d4";
    c.beginPath();
    c.roundRect(193, 171, 136, 106, 25);
    c.fill();
    c.beginPath();
    c.ellipse(261, 173, 68, 17, 0, 0, tau);
    c.fill();
    c.fillStyle = "#905127";
    c.beginPath();
    c.ellipse(261, 173, 60, 12, 0, 0, tau);
    c.fill();
    blossom(c, 264, 228, 43);
    c.fillStyle = "#fbe8b9";
    c.beginPath();
    c.ellipse(127, 299, 113, 30, 0, 0, tau);
    c.fill();
    c.beginPath();
    c.ellipse(126, 274, 86, 42, 0, 0, tau);
    c.fillStyle = "#95421b";
    c.fill();
    c.beginPath();
    c.ellipse(126, 262, 83, 44, 0, 0, tau);
    c.fillStyle = "#e99b42";
    c.fill();
    c.save();
    c.clip();
    c.strokeStyle = "#a55e27";
    c.lineWidth = 4;
    for (const dir of [-1, 1]) for (let k = -4; k < 5; k++) {
        c.beginPath();
        c.moveTo(126 + 34 * k, 197);
        c.lineTo(126 + 34 * k + dir * 87, 312);
        c.stroke();
      }
    c.restore();
    for (const [i, [snack, price]] of [
      ["热美式", "15"],
      ["鸳鸯", "18"],
      ["冻柠茶", "12"],
      ["菠萝包", "8"],
    ].entries()) {
      const y = 396 + 59 * i;
      c.fillStyle = "#2e4439";
      c.textAlign = "left";
      c.font = `bold 38px ${song}`;
      c.fillText(snack, 37, y);
      c.fillStyle = wine;
      c.textAlign = "right";
      c.fillText(`${price} 元`, 389, y);
      c.strokeStyle = "#937456";
      c.lineWidth = 1;
      c.setLineDash([3, 6]);
      c.beginPath();
      c.moveTo(31, y + 14);
      c.lineTo(386, y + 14);
      c.stroke();
    }
  });
}

export function fanlight() {
  return print(880, 192, (c, w, h) => {
    const j = c.createLinearGradient(0, 0, w, 0);
    ["#226355", "#558363", "#edbc67", "#578665", "#226355"].forEach((color, i) => j.addColorStop(i * 0.25, color),);
    c.fillStyle = j;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#452b1c";
    for (let u = 0; u < w; u += 5) {
      c.fillStyle = u % 10 ? "#ffd38b43" : "#352c1118";
      c.fillRect(u, 0, 2, h);
    }
    for (const x of [0, 440, 880]) {
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 8;
        c.beginPath();
        c.moveTo(x, h);
        c.lineTo(x + Math.cos(a) * 221, h - Math.sin(a) * 184);
        c.lineWidth = 4;
        c.stroke();
      }
      for (const r of [80, 171, 187]) {
        c.beginPath();
        c.ellipse(x, h, r * 1.175, r, 0, Math.PI, tau);
        c.lineWidth = 6;
        c.stroke();
      }
      c.beginPath();
      c.arc(x, h, 59, Math.PI, tau);
      c.fillStyle = "#dfac5e";
      c.fill();
    }
  });
}
