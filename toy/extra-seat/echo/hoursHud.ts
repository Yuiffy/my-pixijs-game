import { controls, setHidden, keyAction, holdAction, type Hint } from "./controls";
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
  setHidden(el("aimer"), !w.fixing);
  word("trace", "");
  setHidden(el("hour-hold"), true);
  setHidden(el("hour-record"), true);
  setHidden(el("hour-tally"), !intro);
  el("hour-tally").style.opacity = String(ramp(w.age / 0.74));
  word("hour-number", "西堤码头　 /　 周六 19:30");
  word("hour-title", "街坊放映　·　过江");
  let action: Hint = "";
  let hint = "";
  if (w.guiding) {
    if (!close) hint = p.listening ? "放映机还在空转" : w.age > 13 && w.age < 17 ? "按住 Q 侧耳" : "";
    else if (!w.fixing) action = keyAction("把旧片装上去", "E");
    else {
      const lead = w.joined ? "第二处" : "第一处";
      action = w.ready ? { ...keyAction("压下接片杆", "左键", "E"), lead } : `${lead}\u3000/\u3000移动鼠标，把准星对准大白圈`;
      if (!w.ready) hint = w.aim.x < 0 ? "转身看向银幕" : w.aim.y < 0.23 ? "抬头看银幕" : "两个圆重合时会变绿";
    }
    if (!close && p.guided) mark(0, bench, 1.486, "◇", "放映机", "#efda95");
  } else if (path && w.shown) {
    if (p.listening || (end && w.age > 20 && p.z < 12)) hint = "银幕后面传来汽笛声";
    if (close && end) action = keyAction("再放一遍", "E");
    if (p.guided) mark(0, pierExit, 1.54, "◇", "候船厅", "#e3d49f");
  }
  controls(el("hour-main"), action);
  word("hour-help", hint);
  setHidden(el("hour-foot"), !action && !hint);
}
export function hoursHud(p: Play, mark: Pin) {
  const s = p.story;
  const h = s.hours;
  const node = el("hours");
  setHidden(node, (!h.inside && !s.wharf.active) || s.phone);
  if (node.hidden) return;
  setHidden(el("money"), true);
  setHidden(el("dates"), true);
  if (!s.wharf.active) setHidden(el("aimer"), !!h.end || h.credit || h.readout > 0 || h.schedule.walking);
  word("cmd", "");
  word("info", "");
  word("help", "");
  node.toggleAttribute("data-paper", !s.wharf.active && h.paperVisible && !h.credit && h.readout <= 0);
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
    setHidden(el("hour-tally"), true);
    setHidden(el("hour-hold"), true);
    const note = h.cue(p);
    word("hour-main", "");
    word("hour-help", note);
    setHidden(el("hour-foot"), !note);
    if (p.guided) mark(0, stops.scheduled, 1.54, "◇", "连廊", "#94d9c7");
    return;
  }
  const intro = h.age < 7.18 && !h.started;
  const open = s.hours.done;
  const path = p.z > 18.43 && open;
  // A tap catches the sheen. Keep listening to separate distant sounds.
  const listen = p.guided;
  const show = listen || intro || (open && h.releaseAt >= 0 && h.age - h.releaseAt < 4.5);
  setHidden(el("hour-tally"), !show);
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
        : "西堤　·　旧片放映组",
  );
  const record = el("hour-record");
  setHidden(record, !listen || (!h.round && !h.started));
  if (!record.hidden) {
    Array.from(record.children).forEach((stub, i) => {
      stub.toggleAttribute("hidden", i === 2 && h.count < 3);
      stub.toggleAttribute("data-punched", h.count > i);
    });
    record.setAttribute("aria-label", `留给自己的晚上 ${h.count}，剪片与放映各需一晚`);
  }
  const scale = h.held || h.smudge;
  setHidden(el("hour-hold"), !scale);
  el("hour-hold").style.setProperty("--degree", `${(scale * 100).toFixed(2)}%`);
  el("hour-hold").classList.toggle("seal", !!h.smudge || (which === "release" && !h.round && !h.quiet));
  const label = h.hint(p);
  let action: Hint =
    which === "next"
      ? label
      : which === "desk" || (!which && label)
        ? keyAction(label, "E")
        : label
          ? holdAction(label)
          : "";
  // The lamp can interrupt a pull. The cue replaces the hold control
  // while it is unsafe, so the HUD never asks to hold and release at once.
  if (which && which !== "desk" && which !== "next" &&
    (h.needsRelease || (which === "release" && !h.round && !h.quiet))) action = "";
  if (h.credit) action = keyAction(label, "左键", "E");
  if (h.stamped) action = { ...keyAction(p.low ? "揭开贴纸" : "蹲下揭掉贴纸", "C"), hold: true };
  if (h.done && h.age - h.releaseAt < 0.89) action = "";
  const hint = h.cue(p);
  controls(el("hour-main"), action);
  word("hour-help", hint);
  setHidden(el("hour-foot"), !hint && !action);
  el("hour-tally").style.opacity = String(ramp(h.age / 0.6));
  if (!listen || h.credit || h.readout > 0 || h.stamped) return;
  let i = 0;
  const pin = (q: Point, labelText: string) => {
    const near = dist(q, p);
    if (near > 2.04 || (!which && !label && near > 0.75)) mark(i++, q, 1.26, "◇", `${labelText}\u3000${Math.round(near)} m`, "#ffe1ab");
  };
  if (!h.started) pin(stops.desk, ["打印机", "楼盘沙盘", "签到台"][s.round]);
  else if (!h.done) {
    pin(stops.assign, ["签收台", "收款台", "主婚台"][s.round]);
    pin(stops.release, ["电流声", "候客椅", "家属桌"][s.round]);
    if (h.clinic.calling) {
      const ringing = h.clinic.counters.find(q => q.number === "017");
      if (ringing) pin(ringing, "叫号声");
    }
  } else if (path && s.round === 2) {
    pin(stops.scheduled, "下一场");
    pin(stops.home, "203");
    if (h.allowed) pin(stops.next, "汽笛声");
  } else pin(stops.next, "连廊");
}
