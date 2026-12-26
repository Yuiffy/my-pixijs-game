import { controls, keyAction } from "./controls";
import type { Play } from "./play";
import { clamp, dist, gates, ground, plates, type Point } from "./plan";
import { seesTable, snapPoint, supperPoint, supperReach } from "./underOneUmbrella";

type Mark = (i: number, q: Point, y: number, title: string, detail: string, color: string) => void;
const el = (id: string) => document.getElementById(id)!;
const set = (id: string, value: string) => {
  const node = el(id);
  if (node.textContent !== value) node.textContent = value;
};

export function walkHUD(p: Play, mark: Mark) {
  const w = p.walk;
  const s = p.story;
  const page = el("walk");
  const photo = s.phone ? "" : w.photo;
  page.hidden = !p.together && !photo;
  el("finder").hidden = !w.framing;
  const table = el("table-commands");
  const conversation = p.stage === 1 && w.lockers.engaged && !s.phone && !w.filming;
  table.hidden = !w.sitDown || s.phone || !!w.alarm || p.traceTime > 0;
  if (conversation && !p.listening) {
    el("aimer").hidden = true;
    el("money").hidden = true;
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
  const near = p.nearby;
  const album = el("portrait");
  album.hidden = !photo;
  album.className = failed ? "printed" : "";
  el("wedding").hidden = privateShot;
  el("shoe").hidden = !privateShot;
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
  frame.hidden = !danger;
  const ready = w.shield > 0.12;
  const urgent = t >= 0.49 && !ready;
  if (danger) {
    frame.style.setProperty("--focus", String(1 - 0.53 * t));
    frame.style.setProperty("--tint", ready ? "#8bffcf" : urgent ? "#ff795f" : "#ffecbc");
    set(
      "duck",
      ready ? "伞已压低" : w.cooldown > 0.15 ? "移到遮挡后" : urgent ? "空格　压伞！" : "镜头正在对焦",
    );
  }
  album.style.opacity = String(failed ? clamp(ink * 1.52) : clamp(w.photoTime * 2.8));
  if (p.stage > 2) {
    if (p.together && !p.listening && (w.farewell || near?.kind === "wave" || (w.goodbye < 3.8 && p.z < 72))) {
      el("aimer").hidden = true;
      el("money").hidden = true;
      set("info", "");
    }
    return;
  }
  if (w.framing || failed) {
    el("money").hidden = true;
    for (const id of ["cmd", "trace", "help", "info"]) set(id, "");
    el("aimer").hidden = true;
    return;
  }
  if (s.landing.photo > 0.1) return;
  const listening = p.listening && !s.phone;
  const gate = gates[p.stage];
  let tip = "";
  if (p.stage < 2 && p.z > 4 && !gate.open) {
    if (w.story.seen && (!w.group || danger) && !s.phone) {
      tip = w.finale
        ? "回头看，替林雨挡住这一张"
        : danger
          ? "等框变红按空格　·　也能躲到遮挡后"
          : w.cooldown > 0
            ? "重新撑伞中"
            : "右键 找路　·　左键 掷币引开镜头　·　空格 压伞";
      if (dist(p, gate) < 3.6 && !w.finale && !danger) tip = "等林雨过来一起开门";
      if (p.stage === 1 && !w.story.supper && !danger && !near) {
        // Give the wedding sign at the station the player's attention as they leave.
        const leaving = p.z > supperPoint.z + 0.45 && Math.cos(p.yaw) > 0.5;
        if (!leaving && seesTable(p)) {
          tip = dist(p, supperPoint) < supperReach
            ? "看向窗边冒热气的桌子，可以坐下"
            : "窗边的空桌上，摆了三只茶杯。";
          if (!listening) mark(2, supperPoint, -2.35, "♨", "窗边空位", "#ffe8a9");
        } else if (p.z > 29 && p.z < 34.4 && Math.abs(p.x) < 5) {
          tip = Math.cos(p.yaw) > 0.82
            ? "云吞面往左　·　直行去地铁"
            : "棉川家常菜有云吞面　·　右键找路";
        }
      }
    }
    if (danger && w.lead >= 0) {
      const camera = w.cameras[w.lead];
      mark(0, camera, ground(camera.z) + 1.98, "◎", "", urgent ? "#ffa384" : "#fff0c5");
    }
    if (listening) {
      mark(1, gate, ground(gate.z) + 2.25, "↓", gate.name, "#95f6de");
      if (p.stage === 1 && !w.story.supper) mark(2, supperPoint, -2.05, "♨", "云吞面", "#ffe8a9");
    }
  } else if (p.stage === 0 && p.z <= 4 && !s.landing.taken && p.z > -0.4 && p.x < -3.2) {
    tip = "203 信箱里夹着一封信。";
  } else if (p.stage === 2) {
    if (!gate.open) {
      tip = w.pad < 0 ? "任选一侧，站上脚印" : "等两边的脚印同时亮起";
      const pad = plates[w.pad === 0 ? 1 : 0];
      if (!listening && p.z > 56 && !p.pressure.some(Boolean)) mark(0, pad, -6.45, "足", "站在这里", "#ffdc94");
    } else if (!w.story.photo && p.z < 66.9) {
      if (dist(p, snapPoint) > 3.1) mark(1, snapPoint, -5.25, "◇", "林雨", "#f5e3b6");
      tip = "靠近林雨，或直接去站台";
    }
  }
  if (listening && dist(w.lin, p) > 2.9) mark(3, w.lin, ground(w.lin.z) + 1.89, "人", "林雨", "#ffe7af");
  if (!near && p.aim().index < 0 && danger) set("cmd", "");
  const busy = s.phone || near || w.photo || s.line;
  set("help", busy ? (danger && !s.phone ? "对焦框变红时按空格" : "") : tip);
  if (p.stage === 1 && !s.phone && !danger && !near && w.lockers.waiting && !s.line) {
    set("help", "看向林雨，回应她");
  }
  if (w.finale && !s.phone && !ready && !urgent && Math.cos(p.yaw) > -0.32) set("help", "回头看，替林雨挡住这一张");
  if (p.stage < 2) set("info", listening ? (gate.open ? "门开了" : p.stage ? "一起去棠下站" : "一起下楼") : "");
  if (danger && p.traceTime <= 0) el("aimer").hidden = true;
  if (w.sitDown) {
    el("aimer").hidden = true;
    el("money").hidden = true;
    set("cmd", "");
    const { tea } = w;
    let hint = tea.hint(p);
    // Sitting moves the eye to the stool, but keeps the player's viewing angle.
    if (!tea.poured && w.seatedGirl > 0.76) {
      const toLin = (-w.seatSide * Math.PI) / 2 - p.yaw;
      if (Math.cos(toLin) < -0.87) hint = "回头看林雨";
      else if (Math.cos(toLin) < 0.7) hint = Math.sin(toLin) > 0 ? "往左看林雨" : "往右看林雨";
    }
    el("aimer").hidden = !tea.waiting || s.phone;
    set("help", "");
    if (!table.hidden) {
      const action = hint.startsWith("左键") ? keyAction(hint.slice(2).trim(), "左键") : hint;
      controls(table, action, keyAction("起身", "E"));
    }
  }
}
