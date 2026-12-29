import { controls, setHidden, keyAction, type Hint } from "./controls";
import { clamp } from "./plan";
import type { FilmLab } from "./filmLab";
import type { Play } from "./play";

const el = (id: string) => document.getElementById(id)!;
function label(id: string, text: string) {
  const node = el(id);
  if (node.textContent !== text) node.textContent = text;
  if (node.hidden === !!text) node.hidden = !text;
}

export function filmHUD(p: Play, lab: FilmLab) {
  const place = lab.near(p);
  const quiet = !lab.leaving && !lab.active;
  setHidden(el("lab-dot"), !quiet);
  el("lab-dot").classList.toggle("close", !!place);
  const intro = el("lab-time");
  intro.style.opacity = String(clamp((5.5 - lab.age) / 1.1) * (1 - lab.zoom));
  el("lab-light").style.opacity = String(Math.max(clamp(1 - lab.age / 0.77), clamp((lab.leaving - 0.38) / 0.52)));
  let cue: Hint = "";
  let second: Hint = "";
  let line = "";
  if (lab.seated && lab.zoom > 0.87) {
    if (!lab.visiblePrint) line = "等底片浮出来。";
    else if (lab.canLift) cue = keyAction("捞起相纸", "左键", "E");
    else if (!lab.ready) {
      const nudge = lab.edge > 0 ? "按住，向左晃" : "按住，向右晃";
      cue = lab.edge && (lab.spent > 1.21 || p.listening)
        ? keyAction(nudge, lab.edge > 0 ? "A" : "D")
        : keyAction("轮流按住，或左右移动鼠标", "A", "D");
    }
    second = keyAction("放下", "Tab");
  }
  if (place === "clip" && !lab.visiblePrint) line = "等底片浮出来。";
  else if (place) {
    const door = lab.sheet === "held" ? "放下湿相纸，下楼" : "下楼";
    cue = keyAction({ tray: "俯身看显影盘", clip: "夹上照片", door }[place], "左键", "E");
  }
  if (lab.alarm > 0.18 && !lab.ready) line = "家人群　·　二姨　　洗十张啊，老家一桌发一张。";
  if (quiet) {
    if (lab.needsClipHint && !place) line = "窗边还空了一个夹子。";
    if (lab.sheet === "hung" && lab.onLine > 1.63 && lab.onLine < 6.35) {
      line = p.walk.story.photo ? "底片留在这儿。只洗这一张。" : "我在这儿等过一趟船。";
    }
    if (p.listening) line = lab.listen(p);
    else if (lab.lost && !place) cue = keyAction("侧耳", "Q");
  }
  if (p.traceTime > 0) line = p.trace;
  label("lab-line", lab.leaving ? "" : line);
  controls(el("lab-action"), cue, second);
}
