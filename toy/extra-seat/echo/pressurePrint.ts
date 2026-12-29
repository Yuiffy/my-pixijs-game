import { paint, pi } from "./art";

type Ink = CanvasRenderingContext2D;
function write(c: Ink, x: number, y: number, text: string, size: number, color: string, heavy = false) {
  c.font = `${(heavy ? "bold " : "") + size}px 'Microsoft YaHei',sans-serif`;
  c.fillStyle = color;
  c.fillText(text, x, y);
}
function bar(c: Ink, x: number, y: number, length: number, color: string) {
  c.fillStyle = color;
  c.fillRect(x, y, length, 2);
}
export function chat() {
  return paint(322, 608, (c, w, h) => {
    c.fillStyle = "#d5e7df";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#264847";
    c.fillRect(0, 0, w, 93);
    write(c, 24, 27, "18:17", 17, "#c6ddd7");
    write(c, 21, 70, "‹      新的朋友", 25, "#e9fff3", true);
    for (const [i, text] of ["是你本人吗？", "明天见。", "这是你自己说的？"].entries()) {
      const y = 132 + 100 * i;
      const mine = i === 1;
      c.fillStyle = mine ? "#70db92" : "#fdf9ef";
      c.fillRect(mine ? 168 : 21, y, mine ? 130 : 233, 68);
      write(c, mine ? 184 : 39, y + 43, text, 23, "#172525");
    }
    c.fillStyle = "#246455";
    c.fillRect(0, 485, w, 123);
    write(c, 24, 537, "家里的座机", 28, "#d7eedd");
    write(c, 24, 579, "响两声，是我。", 28, "#ffffff", true);
  });
}

export function laptop(late: boolean) {
  return paint(684, 413, (c, w, h) => {
    c.fillStyle = late ? "#103340" : "#14343f";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#0b1b27";
    c.fillRect(0, 0, w, 54);
    write(c, 29, 36, "设计部   /   送印  ·  第 09 版", 22, "#b0cdd2");
    write(c, 578, 36, late ? "03:14" : "待回复", 21, "#d4bca5");
    c.fillStyle = "#147174";
    c.fillRect(32, 82, 46, 46);
    write(c, 40, 115, "梁", 29, "#fff");
    write(c, 97, 109, "梁经理", 20, "#88bbc7");
    write(c, 99, 159, "小周，今晚还能做吗？", 34, "#ffedd6", true);
    if (late) {
      c.fillStyle = "#26504b";
      c.fillRect(306, 197, 349, 72);
      write(c, 329, 242, "好，我再改一版。", 32, "#bde4d9");
    } else {
      write(c, 100, 213, "其他人都回家了。", 31, "#d0e9ea");
    }
    bar(c, 29, 298, 622, "#2a596c");
    write(c, 36, 368, late ? "正在上传  ▰ ▰ ▰ ▱" : "回复…", 23, "#94b7bf");
    c.fillStyle = "#c88361";
    c.fillRect(514, 323, 138, 65);
    write(c, 549, 365, "发送", 29, "#fff8ed");
  });
}
export function wage(old: boolean) {
  return paint(604, 357, (c, w, h) => {
    c.fillStyle = "#dbd9b6";
    c.fillRect(0, 0, w, h);
    write(c, 28, 62, "周宁     个人工资条", 41, "#274a50", true);
    write(c, 28, 124, `实发工资\u3000\u3000${old ? "7,600.00" : "7,380.00"}`, 35, "#673830");
    for (let i = 0; i < 5; i++) bar(c, 26, 156 + i * 37, 550, "#3d6b7188");
    write(c, 32, 187, "基本工资    夜班补助    个税    五险一金", 25, "#4c6d61");
    write(c, 32, 298, "财务留存联", 27, "#3f6468");
  });
}

export function bankCover() {
  return paint(547, 344, (c, w, h) => {
    c.fillStyle = "#9c281a";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#efc77d";
    c.lineWidth = 4;
    c.strokeRect(24, 22, w - 48, h - 44);
    write(c, 45, 76, "棉川储蓄", 28, "#ebc581");
    write(c, 100, 205, "定 期 存 折", 60, "#ffe5a6", true);
    write(c, 316, 288, "家庭储蓄", 29, "#ffd994");
  });
}

export function delegation(back: boolean, focus = -1) {
  return paint(486, 608, (c, w, h) => {
    // Cheap two-part form, folded in a pocket before the visit.
    const fold = c.createLinearGradient(0, 0, 0, h);
    fold.addColorStop(0, "#f6e9cb");
    fold.addColorStop(0.49, "#ece0c3");
    fold.addColorStop(0.5, "#ccb795");
    fold.addColorStop(0.503, "#fff3d7");
    fold.addColorStop(0.53, "#f5e9cd");
    fold.addColorStop(1, "#decdac");
    c.fillStyle = fold;
    c.fillRect(0, 0, w, h);
    const red = "#8c3327";
    const ink = "#353331";
    write(c, 34, 66, "正禾   ·   家庭成长中心", 25, red);
    write(c, 341, 66, "NO. 0719", 20, red);
    bar(c, 30, 81, 421, "#9b4b3696");
    write(c, 33, 141, back ? "封闭训练委托书" : "亲子沟通体验班", 46, ink, true);
    bar(c, 31, 172, 417, red);
    const words = back ? ["期限", "外出须家长同意", "手机由校方统一保管", "学员签字", "家长代签"] : ["周六、周日　包食宿", "亲子关系　　行为训练", "姓名　　　　周宁", "接送　　　　上门", "背页附有委托书　 ›"];
    words.forEach((str, i) => {
      if (i === focus) {
        c.fillStyle = "#efaf4c";
        c.fillRect(23, 184 + i * 65, 440, 61);
        c.lineWidth = 10;
        c.strokeStyle = "#74291d";
        c.strokeRect(23, 184 + i * 65, 440, 61);
      }
      write(c, 39, 226 + i * 65, str, 31, i === 4 ? red : ink, i === focus);
      if (back && i === 0) write(c, 309, 228, "九十日", 37, ink, true);
      bar(c, 32, 248 + i * 65, 421, "#92543344");
    });
    if (back) {
      bar(c, 235, 429, 164, "#7c6d54");
      bar(c, 235, 495, 164, "#7c6d54");
      c.save();
      c.translate(293, 486);
      c.rotate(-0.087);
      c.transform(1, 0, -0.11, 1, 0, 0);
      c.font = "bold 51px KaiTi, SimSun, serif";
      c.fillStyle = "#1c3451";
      c.fillText("周建华", 0, 0, 134);
      c.restore();
    }
    write(c, 35, 564, back ? "第二联  ·  监护人留存" : "第一联  ·  校方留存", 21, "#7b674e");
    c.save();
    c.translate(385, 526);
    c.rotate(-0.22);
    c.strokeStyle = "#ab301b98";
    c.lineWidth = 6;
    c.beginPath();
    c.arc(0, 0, 73, 0, pi * 2);
    c.stroke();
    write(c, -53, 7, "已登记", 34, "#a12916ba", true);
    c.restore();
  });
}

export function passbookEntries() {
  return paint(486, 296, (c, w, h) => {
    c.fillStyle = "#efe1bc";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#9e86704a";
    for (let i = 0; i < w; i += 16) c.fillRect(i, 0, 1, h);
    write(c, 20, 43, "周建华   ·   定期储蓄", 25, "#8f4435", true);
    for (let i = 0; i < 7; i++) bar(c, 14, 56 + i * 36, w - 28, "#679380aa");
    for (const x of [104, 248, 361]) c.fillRect(x, 56, 2, 218);
    write(c, 21, 83, "初二     提前支取                柜员", 22, "#394945");
    c.save();
    c.translate(389, 87);
    c.rotate(-0.12);
    c.lineWidth = 3;
    c.strokeStyle = "#a43124";
    c.strokeRect(-51, -23, 104, 40);
    write(c, -45, 6, "已支取", 23, "#ac3324", true);
    c.restore();
    const gutter = c.createLinearGradient(0, 0, 0, 23);
    gutter.addColorStop(0, "#53402796");
    gutter.addColorStop(1, "#94735300");
    c.fillStyle = gutter;
    c.fillRect(0, 0, w, 25);
  });
}

export function returnSlip(old: boolean, waiting = false) {
  return paint(400, 227, (c, w, h) => {
    c.fillStyle = waiting ? "#e2d5ac" : "#b7d6cb";
    c.fillRect(0, 0, w, h);
    write(c, 23, 46, "口腔门诊　/　复诊", 30, "#184844", true);
    bar(c, 21, 67, 356, "#589784");
    write(c, 25, 145, old ? "017" : waiting ? "未到诊" : "09:00", 60, "#2b4345", true);
    c.save();
    c.translate(227, 145);
    c.rotate(-0.14);
    write(c, 0, 0, old ? "退掉" : waiting ? "请回电" : "明早见", 32, "#a53e2c");
    c.restore();
    write(c, 25, 195, "棉川   ·   二楼西侧", 23, "#27554a");
  });
}
