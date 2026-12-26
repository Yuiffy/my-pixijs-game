import { controls, keyAction, holdAction, type Hint } from "./controls";
import { bench, pierExit } from "./wharf";
import { stops } from "./afterHours";
import { dist, type Point } from "./plan";
import { ramp } from "./walker";
import type { Play } from "./play";

type Pin = (i: number, q: Point, y: number, title: string, detail: string, color: string) => void;
const el = (id: string) => document.getElementById(id)!;
const word = (id: string, v: string) => {
  if (el(id).textContent !== v) el(id).textContent = v;
};
function pierHud(p: Play, mark: Pin) {
  const w = p.story.wharf;
  const intro = w.age < 6.21 && w.mode === "wait";
  const close = w.close(p);
  const end = w.mode === "after";
  const path = end || p.listening || (w.shown && p.z > 10.5);
  el("hours").dataset.view = "pier";
  el("aimer").hidden = !w.fixing;
  word("trace", "");
  el("hour-hold").hidden = true;
  el("hour-record").hidden = true;
  el("hour-tally").hidden = !intro;
  el("hour-tally").style.opacity = String(ramp(w.age / 0.74));
  word("hour-number", "西堤码头　 /　 周六 19:30");
  word("hour-title", "街坊放映　·　过江");
  let action: Hint = "";
  let hint = "";
  if (w.guiding) {
    if (!close) hint = "走到放映机后面";
    else if (!w.fixing) action = keyAction("把旧片装上去", "E");
    else {
      const lead = w.joined ? "第二处" : "第一处";
      action = w.ready ? { ...keyAction("压下接片杆", "左键", "E"), lead } : `${lead}\u3000/\u3000移动鼠标，把准星对准大白圈`;
      if (!w.ready) hint = w.aim.x < 0 ? "转身看向银幕" : w.aim.y < 0.23 ? "抬头看银幕" : "两个圆重合时会变绿";
    }
    if (!close && (!intro || p.listening)) mark(0, bench, 1.486, "◇", "放映机", "#efda95");
  } else if (path && w.shown) {
    hint = p.z > 18 ? "穿过候船厅" : "绕到银幕后面，从候船厅出去";
    if (close && end) action = keyAction("再放一遍", "E");
    if (p.listening || p.z > 17) mark(0, pierExit, 1.54, "◇", "候船厅", "#e3d49f");
  }
  controls(el("hour-main"), action);
  word("hour-help", hint);
  el("hour-foot").hidden = !action && !hint;
}
export function hoursHud(p: Play, mark: Pin) {
  const s = p.story;
  const h = s.hours;
  const node = el("hours");
  node.hidden = (!h.inside && !s.wharf.active) || s.phone;
  if (node.hidden) return;
  el("money").hidden = true;
  el("dates").hidden = true;
  el("aimer").hidden = !!h.end || h.credit || h.readout > 0;
  word("cmd", "");
  word("info", "");
  word("help", "");
  if (s.wharf.active) return pierHud(p, mark);
  const v = h.choice;
  const which = h.aim(p);
  const flag = h.end ? "film" : h.readout > 0 ? "balance" : h.stage;
  if (node.dataset.view !== flag) node.dataset.view = flag;
  if (h.end) {
    word("trace", "");
    return;
  }
  if (h.schedule.walking) {
    el("aimer").hidden = true;
    el("hour-tally").hidden = true;
    el("hour-hold").hidden = true;
    const note = h.cue(p);
    word("hour-main", "");
    word("hour-help", note);
    el("hour-foot").hidden = !note;
    if (p.listening) mark(0, stops.scheduled, 1.54, "◇", "连廊", "#94d9c7");
    return;
  }
  const intro = h.age < 7.18 && !h.started;
  const open = s.hours.done;
  const path = p.z > 18.43 && open;
  const show = p.listening || intro || path || (open && h.age - h.releaseAt < 6.4);
  el("hour-tally").hidden = !show;
  word(
    "hour-number",
    path
      ? "连廊　 /　 19:30"
      : intro
        ? h.info.time
        : open
          ? v
            ? "给自己留了一晚"
            : "这一天也排满了"
          : h.info.where,
  );
  word(
    "hour-title",
    intro
      ? h.info.where
      : !path && open
        ? v
          ? `${h.info.item}\u3000·\u3000已收好`
          : `${h.info.spill}\u3000·\u3000已排定`
        : "一晚剪片，一晚去江边放",
  );
  word("hour-record", `留给自己\u3000${h.count} / 2 晚`);
  if (h.count === 3) word("hour-record", "三段空闲都留了下来");
  el("hour-record").hidden = intro && s.round === 0;
  const scale = h.held || h.smudge;
  el("hour-hold").hidden = !scale;
  el("hour-hold").style.setProperty("--degree", `${(scale * 100).toFixed(2)}%`);
  el("hour-hold").classList.toggle("seal", !!h.smudge || which === "assign" || which === "scheduled");
  const label = h.hint(p);
  let action: Hint =
    which === "next"
      ? label
      : which === "desk"
        ? keyAction(label, "E")
        : label
          ? holdAction(label)
          : "";
  if (h.credit) action = keyAction("调整贷款年限", "A", "D", "滚轮");
  if (h.stamped) action = "席签上多了四个字";
  if (h.done && h.age - h.releaseAt < 0.89) action = "";
  const hint = h.cue(p);
  controls(el("hour-main"), action);
  word("hour-help", hint);
  el("hour-foot").hidden = !hint && !action;
  el("hour-tally").style.opacity = String(ramp(h.age / 0.6));
  const map =
    p.listening ||
    (!h.done && h.clock > 14) ||
    (h.age > 9 && !h.started) ||
    (path && p.z < 21.84 && h.round === 2 && h.age - h.releaseAt > 9);
  if (!map || h.credit || h.readout > 0) return;
  let i = 0;
  const pin = (q: Point, labelText: string, color: string) => {
    const near = dist(q, p);
    if (near > 2.04) mark(i++, q, 1.26, "◇", `${labelText}\u3000${Math.round(near)} m`, color);
  };
  if (!h.started) pin(stops.desk, ["打印机", "楼盘沙盘", "签到台"][s.round], "#f9ddad");
  else if (!h.done) {
    pin(stops.assign, ["接下排班", "交定金", "主婚台"][s.round], "#ffbd96");
    pin(stops.release, ["找插头", "还存折", "家属桌"][s.round], "#9ce7cf");
  } else if (path && s.round === 2) {
    pin(stops.scheduled, "下一场", "#ffbd96");
    pin(stops.home, "回家", "#b6e8cf");
    if (h.allowed) pin(stops.next, "去江边", "#e3cfaa");
  } else if (!path || p.listening) pin(stops.next, "穿过连廊", "#a1e3d8");
}
