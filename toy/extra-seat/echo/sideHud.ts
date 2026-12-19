import { dist, type Point } from "./plan";
import { brackets, cradle, icebox, inspection, threadLimit } from "./sidePlan";
import type { Play } from "./play";

export function extraHUD(
  p: Play,
  mark: (
    point: Point,
    y: number,
    icon: string,
    text: string,
    color: string,
  ) => void,
) {
  const area = p.region;
  if (area < 4 || area > 6) return;
  const q = p.side;
  const info = document.getElementById("info")!;
  const help = document.getElementById("help")!;
  const index = area - 4;
  const done = [q.measured, q.fed, q.rested][index];
  const inside = [p.x > 18, p.x < -15, p.x > 15][index];
  const mint = "#a7ece3";
  const honey = "#ffdd99";
  const warn = "#ff8053";
  if (done) {
    if (inside) {
      help.textContent = ["交付通道开了", "回「公司」打卡", "「带娃」的灯亮了"][
        index
      ];
      const d = brackets[2 * index + 1];
      if (p.listening) mark(d, -5.47, "↓", d.name, mint);
    }
    return;
  }
  const to = q.target;
  if (!to) {
    if (!inside) {
      const place = brackets[2 * index];
      if (p.listening && dist(place, p) < 24) mark(place, -5.08, "◇", place.name, honey);
      return;
    }
    const start = [inspection[0], icebox, cradle][index];
    const name = ["工具箱", "冰箱", "布兔"][index];
    if (dist(p, start) > 1.9 && (p.listening || dist(p, start) < 4.7)) mark(start, -7.2 + [1.31, 1.94, 1.34][index], "◇", name, honey);
    info.textContent = "";
    help.textContent = ["沿尺带量完三面墙", "冰箱里留了一份饭", "有人还没睡"][
      index
    ];
    return;
  }
  let label = "";
  let symbol = "";
  let h = 0.38;
  let color = honey;
  if (q.measuring) {
    label = inspection[q.hook + 1].label;
    symbol = String(q.hook + 1);
    h = 1.33;
    info.textContent = `卷尺   ${q.strain.toFixed(1)} / ${threadLimit.toFixed(1)} m`;
    if (q.miss > 0.055 || q.tension > 0.89) color = warn;
    help.textContent =
      q.miss > 0.055
        ? q.tension > 1
          ? "尺带太紧，往回走"
          : "尺带卡在墙角了"
        : "依次扣紧三道刻线";
  } else if (q.carried) {
    label = q.progress === 1 ? "小被子" : "轻轻走";
    symbol = q.progress === 1 ? "☾" : "✧";
    h = q.progress === 1 ? 1.25 : 0.31;
    info.textContent = `摇篮曲   ${q.lullaby} / 5`;
    help.textContent =
      q.progress === 1 ? "把布兔放回床上" : "慢慢踩过发光的星星";
  } else {
    symbol = "◇";
    h = 1.68;
    label = "微波炉";
    info.textContent = "";
    if (q.lunch === "serving") {
      label = "家里";
      h = 0.42;
      help.textContent = "把便当带回「家里」";
    } else if (q.lunch === "heating") {
      info.textContent = `热饭   00 : 0${Math.ceil(q.remaining)}`;
      help.textContent = "";
    } else if (q.lunch === "hot") {
      help.textContent = "饭热好了";
      color = mint;
    } else help.textContent = "把饭热一热";
  }
  const ahead = Math.cos(Math.atan2(to.x - p.x, to.z - p.z) - p.yaw);
  const inSight = q.carried && q.progress < 1 && ahead > 0.75 && p.pitch < 0.16;
  if (dist(to, p) > 1.19 && (p.listening || !inSight)) mark(to, -7.2 + h, symbol, label, color);
}
