import { clear, dist, visible, type Point } from "./plan";
import { seats } from "./echoes";
import type { StreetHints } from "./controls";
import { drawings } from "./insideVisit";
import { brackets, cradle, icebox, inspection, threadLimit, toHall, toOven } from "./sidePlan";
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
  hints: StreetHints,
) {
  const area = p.region;
  if (area < 4 || area > 6) return;
  const q = p.side;
  const index = area - 4;
  const done = [q.measured, q.fed, q.rested][index];
  const inside = [p.x > 18, p.x < -15, p.x > 15][index];
  const mint = "#a7ece3";
  const honey = "#ffdd99";
  const warn = "#ff8053";
  const visiting = !inside && !q.target && visitHUD(p, hints, mark);
  // The playback clock keeps running at full speed while listening.
  // Offer the hint at the source, while there's still time to act on it.
  const room = area - 5;
  if (room >= 0 && !inside && p.guided && p.listening && !q.target && !p.story.line && !p.story.phone &&
      !p.echoes.open[room] && p.echoes.atPad.some((t, i) => t > 0.35 && !q.occupies(room, i))) {
    hints.help = room ? "回放 −6 / −12 秒　·　松开侧耳，脚步会快些" : "回放 −6 秒　·　松开侧耳，脚步会快些";
  }
  if (visiting) return;
  if (done) {
    if (inside) {
      hints.help = area === 5
        ? p.echoes.open[0] || q.visit.office ? "" : "回「公司」打卡"
        : area === 4 ? "交付通道开了" : "「带娃」的灯亮了";
      const d = brackets[2 * index + 1];
      if (p.guided) mark(d, -5.47, "↓", d.name, mint);
    }
    return;
  }
  const to = q.target;
  if (!to) {
    if (!inside) {
      if (area === 6 && q.occupies(1, 2)) return;
      const place = brackets[2 * index];
      if (p.guided && dist(place, p) < 24) mark(place, -5.08, "◇", place.name, honey);
      return;
    }
    const start = [inspection[0], icebox, cradle][index];
    const name = ["工具箱", "冰箱", "布兔"][index];
    if (dist(p, start) > 1.9 && p.guided) mark(start, -7.2 + [1.31, 1.94, 1.34][index], "◇", name, honey);
    hints.info = "";
    if (p.guided && !p.nearby) hints.help = ["尺盒上沾着灰", "冰箱里留了一份饭", "有人还没睡"][index];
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
    hints.info = `卷尺   ${q.strain.toFixed(1)} / ${threadLimit.toFixed(1)} m`;
    if (q.miss > 0.055 || q.tension > 0.89) color = warn;
    hints.help =
      q.miss > 0.055
        ? q.tension > 1
          ? "尺带太紧，往回走"
          : "尺带卡在墙角了"
        : "依次扣紧三道刻线";
  } else if (q.carried) {
    label = q.progress === 1 ? "小被子" : "轻轻走";
    symbol = q.progress === 1 ? "☾" : "✧";
    h = q.progress === 1 ? 1.25 : 0.31;
    hints.info = `摇篮曲   ${q.lullaby} / 5`;
    hints.help =
      q.progress === 1 ? "把布兔放回床上" : "慢慢踩过发光的星星";
  } else {
    symbol = "◇";
    h = 1.68;
    label = "微波炉";
    hints.info = "";
    if (q.lunch === "serving") {
      label = "家里";
      h = 0.42;
      hints.help = "把便当带回「家里」";
    } else if (q.lunch === "heating") {
      hints.info = `热饭   00 : 0${Math.ceil(q.remaining)}`;
      hints.help = "";
    } else if (q.lunch === "hot") {
      hints.help = "饭热好了";
      color = mint;
    } else hints.help = "把饭热一热";
    if (p.guided) {
      const radius = clear(p.x, p.z, 0.31) ? 0.31 : 0.25;
      if (!visible(p, to, radius, 0.01)) {
        const way = q.lunch === "serving" ? toHall : toOven;
        const turn = way.find(v => visible(p, v, radius, 0.01));
        if (turn) {
          mark(turn, -6, "↓", turn.name, color);
          return;
        }
      }
    }
  }
  const ahead = Math.cos(Math.atan2(to.x - p.x, to.z - p.z) - p.yaw);
  const inSight = q.carried && q.progress < 1 && ahead > 0.75 && p.pitch < 0.16;
  const urgent = (q.carried && !inSight) || (q.measuring && q.tension > 0.89);
  if (dist(to, p) > 1.19 && (p.guided || urgent)) mark(to, -7.2 + h, symbol, label, color);
}

// Use the spare marker only for something visible in this room. The regular
// footprint countdown remains available while listening or timing a sprint.
function visitHUD(p: Play, hints: StreetHints, mark: Parameters<typeof extraHUD>[1]) {
  const room = p.region - 5;
  const { visit } = p.side;
  if (room < 0) {
    if (!visit.drawing && !p.nearby) {
      const sheet = drawings.find((d) => d.z > p.z && dist(d, p) < 5.22 &&
        Math.cos(Math.atan2(d.x - p.x, d.z - p.z) - p.yaw) > 0.72);
      if (sheet && p.guided) {
        mark(sheet, -5.002, "◇", "谁的画", "#fbd19b");
        return true;
      }
    }
    return false;
  }
  // Let a held listen recognise the photograph before it is within reach.
  // The photo on the line stays private. The one on the easel came back.
  if (room === 1 && p.guided && !p.story.line && visit.facingPortrait(p, 4.6)) {
    hints.help = "这张婚照……边上还没干。";
    return true;
  }
  if (p.echoes.open[room] || p.nearby) return false;
  // While the roster is in reach, let the stamp land before offering
  // directions elsewhere. The printed line is readable again on a reload.
  if (room === 1 && p.guided && visit.excused && visit.readingPortrait(p)) {
    hints.help = visit.turning || p.story.line || p.traceTime > 0 ? "" : "周六 19:30　《过江》　放映员 周宁";
    return true;
  }
  if (hints.watching) {
    // Let the line already playing finish. The footsteps themselves and
    // their timestamp stay visible even when the player has muted sound.
    if (p.story.line) hints.help = "";
    return true;
  }
  if (room === 0 && p.guided) {
    if (visit.office) hints.help = "工牌还挂在公司。";
    else if (p.x > 3.4 && p.z > 117) hints.help = "工位旁的读卡器还亮着";
  }
  if (room !== 1) return false;
  let guest = -1;
  let nearest = Infinity;
  seats.forEach((v, i) => {
    if (!visit.offered(p, i)) return;
    const facing = Math.cos(Math.atan2(v.x - p.x, v.z - p.z) - p.yaw);
    const d = dist(p, v) + (1 - facing) * 4;
    if (d < nearest) { guest = i; nearest = d }
  });
  if (guest >= 0 && p.guided) {
    mark(seats[guest], -5.062, "◇", seats[guest].pad === 1 ? "碰杯" : visit.drawing ? "蜡笔画" : "留的汤", "#fbd19b");
    hints.help = "有人替你留了位，过去打个招呼";
    return true;
  }
  if (p.guided) {
    hints.help = visit.place > 0 || visit.excused ? visit.overtime ? "脚印还缺一人" : "「上班」的读卡器还亮着"
      : "踩亮脚印，再回头看看有谁来了";
  }
  return false;
}
