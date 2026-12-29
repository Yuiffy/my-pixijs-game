import { controls, setHidden, keyAction, type StreetHints } from "./controls";
import type { Play } from "./play";
import { clamp, dist, gates, ground, plates, visible, type Point } from "./plan";
import { seesTable, snapPoint, streetTurn, supperPoint, supperReach } from "./underOneUmbrella";

// The latch is on Lin's side. End the walking cue on the carpet,
// where both the shutter and her hand stay in view.
const waitingPlace = { x: 0.91, z: 42.41 };
type Mark = (i: number, q: Point, y: number, title: string, detail: string, color: string) => void;
const el = (id: string) => document.getElementById(id)!;
const set = (id: string, value: string) => {
  const node = el(id);
  if (node.textContent !== value) node.textContent = value;
};

export function walkHUD(p: Play, mark: Mark, near: Play["nearby"], hasCoinTarget: boolean, hints: StreetHints) {
  const w = p.walk;
  const s = p.story;
  const page = el("walk");
  const photo = s.phone ? "" : w.photo;
  setHidden(page, !p.together && !photo);
  setHidden(el("finder"), !w.framing);
  const table = el("table-commands");
  const conversation = p.stage === 1 && w.lockers.engaged && !s.phone && !w.filming;
  setHidden(table, !w.sitDown || s.phone || !!w.alarm || p.traceTime > 0);
  if (conversation && !p.listening) {
    hints.hideAimer = true;
    hints.hideMoney = true;
  }
  if (w.framing) {
    const advice = w.shootingHint(p);
    controls(el("shutterWord"), advice || keyAction(w.shutterMiss > p.clock ? "没拍上，再试一次" : "拍照", "左键"));
    el("finder").classList.toggle("aligned", !advice);
  }
  if (page.hidden) return;
  const privateShot = photo === "ours";
  const failed = photo === "caught";
  const ink = w.rewind ? clamp(w.photoTime / 0.64) : 1;
  const t = w.focus;
  const danger = !failed && t > 0;
  const album = el("portrait");
  setHidden(album, !photo);
  album.classList.toggle("printed", failed);
  setHidden(el("wedding"), privateShot);
  setHidden(el("shoe"), !privateShot);
  set("recipient", privateShot ? "林雨" : "一家人  (28)");
  set(
    "sent",
    privateShot
      ? "这张就咱们俩看。"
      : failed
        ? "二姨　喜帖都印好了，不能改了。"
        : "二姨　刚碰到的！你们看，多般配。",
  );
  set("postmark", privateShot ? "23:51" : failed ? "明年今日" : "刚刚");
  const exposure = el("shutter");
  exposure.style.opacity = String(
    failed ? ink * (w.rewind ? 1 : 0.91 + 0.09 * clamp((0.34 - w.alarm) * 3)) : w.flash,
  );
  album.style.setProperty("--lift", String((1 - ink) ** 2));
  exposure.classList.toggle("failed", failed);
  const frame = el("viewfinder");
  setHidden(frame, !danger);
  const ready = w.covered;
  const recovering = !ready && !w.canLower;
  const urgent = w.duckNow;
  if (danger) {
    frame.style.setProperty("--focus", String(1 - 0.53 * t));
    frame.style.setProperty("--tint", ready ? "#8bffcf" : urgent ? "#ff795f" : "#ffecbc");
    set(
      "duck",
      ready ? "伞已压低" : recovering ? "重新撑伞中" : urgent ? s.phone ? "空格　收手机压伞！" : "空格　压伞！" : "镜头正在对焦",
    );
  }
  album.style.opacity = String(failed ? clamp(ink * 1.52) : clamp(w.photoTime * 2.8));
  if (w.framing || failed) {
    hints.hideMoney = true;
    hints.hideCommand = true;
    hints.trace = "";
    hints.help = "";
    hints.info = "";
    hints.hideAimer = true;
    return;
  }
  if (p.stage > 2) {
    if (p.guided && !near && w.goodbyeSide(p)) {
      mark(3, w.lin, ground(w.lin.z) + 1.91, "◇", "林雨", "#ffe2b7");
    }
    if (p.together && !p.listening && (w.farewell || near?.kind === "wave" || (w.waveTime < 3.8 && p.z < 72))) {
      hints.hideAimer = true;
      hints.hideMoney = true;
      hints.info = "";
    }
    return;
  }
  if (s.landing.photo > 0.1) return;
  const listening = p.guided;
  const gate = gates[p.stage];
  let tip = "";
  if (p.stage < 2 && p.z > 4 && !gate.open) {
    if (w.story.seen && (!w.group || danger) && !s.phone) {
      tip = w.finale
        ? "林雨在开门"
        : danger
          ? "等框变红按空格　·　也能躲到遮挡后"
          : w.cooldown > 0
            ? "重新撑伞中"
            : listening ? "左键 掷币　·　空格 压伞" : "";
      if (dist(p, gate) < 3.6 && !w.finale && !danger) tip = "等林雨过来一起开门";
      if (p.stage === 1 && !w.story.supper && !danger && !near) {
        if (listening && seesTable(p) && dist(p, supperPoint) >= supperReach) tip = "窗边的空桌上，摆了三只茶杯。";
      }
    }
    if (danger && w.lead >= 0) {
      const camera = w.cameras[w.lead];
      mark(0, camera, ground(camera.z) + 1.98, "◎", "", urgent ? "#ffa384" : "#fff0c5");
    }
    if (listening) {
      const next = p.stage === 1 ? streetTurn(p) : gate;
      const meal = p.stage === 1 && !w.story.supper && !w.finale ? streetTurn(p, true) : null;
      const shared = meal && dist(next, meal) < 0.5;
      // Keep the original corner choices until the last leg. Never
      // point back onto the carpet when the player walked past the dot.
      const station = p.stage === 1 && next === gate;
      const here = station && dist(p, gate) < 3.53 && (p.z > waitingPlace.z || dist(p, waitingPlace) < 0.42);
      const target = station && visible(p, waitingPlace, 0.249, 0.01) ? waitingPlace : next;
      if (!w.finale && !here) {
        const height = target === waitingPlace ? 0.84 : target === gate ? 2.25 : 1.62;
        mark(1, target, ground(target.z) + height, "↓", shared ? "雨巷" : gate.name, "#95f6de");
      }
      if (meal && !shared && !here) mark(2, meal, ground(meal.z) + 1.36, "♨", "云吞面", "#ffe8a9");
    }
  } else if (p.stage === 0 && p.z <= 4 && !s.landing.taken && p.z > -0.4 && p.x < -3.2) {
    if (listening) tip = "信箱里有张纸在响";
  } else if (p.stage === 2) {
    if (!gate.open) {
      if (listening) tip = w.pad < 0 ? "地上有两对脚印" : "还有一盏灯没亮";
      const pad = plates[w.pad === 0 ? 1 : 0];
      if (listening && p.z > 56 && !p.pressure.some(Boolean)) mark(0, pad, -6.45, "足", "脚印", "#ffdc94");
    } else if (!w.story.photo && near?.kind !== "keep" && p.z < 66.9) {
      if (listening && dist(p, snapPoint) > 3.1) mark(1, snapPoint, -5.25, "◇", "林雨", "#f5e3b6");
    }
  }
  if (listening && !urgent && (dist(w.lin, p) > 2.9 || w.latchSide(p))) {
    mark(3, w.lin, ground(w.lin.z) + 1.89, "人", "林雨", "#ffe7af");
  }
  if (danger && !near && !hasCoinTarget) hints.hideCommand = true;
  const busy = s.phone || near || w.photo || s.line;
  hints.help = busy ? (danger && !s.phone ? "对焦框变红时按空格" : "") : tip;
  if (danger && !s.phone && (ready || recovering)) {
    hints.help = !recovering ? "" : w.finale ? "等伞撑开，再替林雨挡一下" : "退到墙后，避开镜头";
  }
  if (p.stage === 1 && !s.phone && !danger && !near && listening && w.lockers.waiting && !s.line) {
    hints.help = "看向林雨，回应她";
  }
  // Timing is all that matters. Asking for a turn during the red frame
  // takes the player away from the key that actually covers them both.
  if (urgent) hints.help = "";
  else if (w.finale && !s.phone && w.canLower && !s.line) hints.help = "林雨在开门，等框变红再压伞";
  if (p.stage < 2) hints.info = listening ? (gate.open ? "门开了" : p.stage ? "一起去棠下站" : "一起下楼") : "";
  if (danger && p.traceTime <= 0) hints.hideAimer = true;
  if (w.sitDown) {
    hints.hideMoney = true;
    hints.hideCommand = true;
    const { tea } = w;
    let hint = tea.hint(p);
    // Sitting moves the eye to the stool, but keeps the player's viewing angle.
    if (!tea.poured && w.seatedGirl > 0.76) {
      const toLin = (-w.seatSide * Math.PI) / 2 - p.yaw;
      if (Math.cos(toLin) < -0.87) hint = "回头看林雨";
      else if (Math.cos(toLin) < 0.7) hint = Math.sin(toLin) > 0 ? "往左看林雨" : "往右看林雨";
    }
    hints.hideAimer = !tea.waiting || s.phone;
    hints.help = "";
    if (!table.hidden) {
      const action = hint.startsWith("左键") ? keyAction(hint.slice(2).trim(), "左键") : hint;
      controls(table, action, keyAction("起身", "E"));
    }
  }
}
