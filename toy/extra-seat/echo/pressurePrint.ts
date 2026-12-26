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
    write(c, 578, 36, late ? "03:14" : "21:47", 21, "#d4bca5");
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
    c.fillStyle = "#eddcba";
    c.fillRect(0, 0, w, h);
    const red = "#8c3327";
    const ink = "#353331";
    write(c, 34, 66, "正禾   ·   家庭成长中心", 25, red);
    write(c, 33, 141, back ? "封闭训练委托书" : "亲子沟通体验班", 46, ink, true);
    bar(c, 31, 172, 417, red);
    const words = back ? ["期限　　　　九十日", "外出须家长同意", "手机由校方统一保管", "学员签字", "家长代签　　　周建华"] : ["周六、周日　包食宿", "亲子关系　　行为训练", "姓名　　　　周宁", "接送　　　　上门", "背页附有委托书　 ›"];
    words.forEach((str, i) => {
      if (i === focus) {
        c.fillStyle = "#efaf4c";
        c.fillRect(23, 184 + i * 65, 440, 61);
        c.lineWidth = 10;
        c.strokeStyle = "#74291d";
        c.strokeRect(23, 184 + i * 65, 440, 61);
      }
      write(c, 39, 226 + i * 65, str, 31, i === 4 ? red : ink, i === focus);
      bar(c, 32, 248 + i * 65, 421, "#92543344");
    });
    c.save();
    c.translate(375, 504);
    c.rotate(-0.22);
    c.strokeStyle = "#ab301bba";
    c.lineWidth = 7;
    c.beginPath();
    c.arc(0, 0, 73, 0, pi * 2);
    c.stroke();
    write(c, -53, 7, "已登记", 34, "#a12916ba", true);
    c.restore();
  });
}

export function returnSlip(old: boolean) {
  return paint(400, 227, (c, w, h) => {
    c.fillStyle = "#b7d6cb";
    c.fillRect(0, 0, w, h);
    write(c, 23, 46, "口腔门诊　/　复诊", 30, "#184844", true);
    bar(c, 21, 67, 356, "#589784");
    write(c, 25, 145, old ? "017" : "09:00", 60, "#2b4345", true);
    write(c, 223, 139, "明早见", 32, "#a53e2c");
    write(c, 25, 195, "棉川   ·   二楼西侧", 23, "#27554a");
  });
}
