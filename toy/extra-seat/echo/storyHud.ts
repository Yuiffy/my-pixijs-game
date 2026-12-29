import { controls, setHidden, keyAction } from "./controls";
import { hoursHud } from "./hoursHud";
import { familyText } from "./homecoming";
import { datingHud } from "./datingHud";
import { shutters } from "./lastFlight";
import { dateGates, datePlan, gateIsOpen, openPassages, southPassage } from "./datePlan";
import { reunionDoors } from "./reunionPlan";
import { lines } from "./lines";
import { clamp, dist, type Point } from "./plan";
import { ramp } from "./walker";
import type { Play } from "./play";

declare const scans: Record<string, string>;

const el = (id:string) => document.getElementById(id)!;
const set = (id:string, text:string) => {
  const node = el(id);
  if (node.textContent !== text)node.textContent = text;
};
// Let the player walk straight through the changes in time. The calendar
// on the wall, the night-shift terminal and the wedding agree with this.
const later = [
  ["31 岁　·　回南天", "云岸里　/　1804"],
  ["31 岁　·　除夕", "广州　/　夜班 23:51"],
  ["32 岁　·　腊月", "喜宴　/　亲友席"],
] as const;
export function streetSeason(p: Play) {
  const card = el("street-season");
  const time = p.clock - p.enteredStreet;
  const next = later[p.stage - 4];
  const show = p.story.city && next && time < 6.2 && !p.story.phone && !p.listening;
  if (card.hidden === !!show) card.hidden = !show;
  if (!show) return;
  // In the wedding hall the whole upper third belongs to the hanging
  // invitation. Leave its three simultaneous demands legible as we walk in.
  card.classList.toggle("banquet", p.stage === 6);
  set("street-age", next[0]);
  set("street-location", next[1]);
  card.style.opacity = String(ramp(time / 0.62) * ramp((6.2 - time) / 1.35));
}
export function placeName(p:Play) {
  const s = p.story;
  if (s.wharf.active) return "西堤码头";
  if (s.hours.inside) return s.hours.info.where;
  return s.indoors ? (p.z < 5.5 ? "出租屋 203" : p.z < 46 ? "回字廊" : s.second ? "汀岸里" : p.z < 50.5 ? "包厢洗手间" : p.z > 66.8 ? "春茗阁走廊" : "团年饭") :
    !s.last ? "汀岸里" : s.kind ? "同路人" : "雨廊";
}
export function storyState(p:Play) {
  const s = p.story;
  const state = s.line && lines[s.line.id];
  return {
    ...s.snapshot(),
    appointment: s.chapter === "date" && !s.hours.inside && !s.wharf.active ? s.before.summary(p) : null,
    shift: s.hours.inside ? s.hours.state(p) : null,
    pier: s.wharf.active ? s.wharf.summary(p) : null,
time: s.time,
arrival: s.arrival,
    wake: s.wake,
    homeLife: s.indoors ? { doorVoice: s.homeLife.doorVoice, sink: s.homeLife.sink, washer: s.homeLife.washer, sat: s.homeLife.chair, seated: s.homeLife.seated, pickup: s.homeLife.pickup } : null,
falling: s.falling,
transition: s.transition,
    doors: reunionDoors.map((d, i) => ({ ...d, open: s.openDoors[i], progress: s.progress[i] })),
    people: s.indoors && p.z > 40 ? s.people.map(q => ({
      x: q.x,
z: q.z,
yaw: q.yaw,
seat: q.seat,
standing: q.rise,
toast: q.toast,
      following: q.following,
greeted: q.greeted,
walk: q.walk,
    })) : [],
    meetingAt: s.chapter === "date" ? s.seat : null,
    extraCalls: s.extraCalls,
    echoDoor: s.echoDoor,
    backThrough: s.eventFlags.has("backThrough"),
    lobby: s.city ? { open: s.landing.open, light: s.landing.light, hold: s.landing.hold, photo: s.landing.photo } : null,
    clink: s.clink,
phone: s.phone,
phoneScroll: s.phoneScroll,
    phrase: s.line?.id || null,
subtitle: state?.text,
speaker: state?.speaker,
    distanceToExit: s.indoors ? null : dist(p, s.last ? datePlan.leave : datePlan.exit),
    chase: s.chase,
chaseTime: s.chaseTime,
alert: p.warning,
    gates: dateGates.map((gate, i) => ({ x: gate.x, z: gate.z, open: gateIsOpen(i, s) })),
    pane: s.pane ? {
      owner: s.pane.who.variant,
      at: s.pane.mark,
      taps: s.pane.count,
      hand: s.pane.weight,
      beat: s.pane.tap,
      age: s.pane.age,
    } : null,
    pursuers: s.visibleThreats.map(q => ({
      x: q.x,
      z: q.z,
      variant: q.variant,
      walk: q.walk,
      attention: q.attention,
      grace: q.grace,
      bait: q.bait,
      listening: q.listen,
      stoop: q.stoop,
      search: q.search,
      tracking: q.tracking,
      distance: dist(p, q),
      stalled: q.stalled,
    })),
    flight: s.last && s.chase ? { dropped: s.flight.dropped, pickup: s.flight.reach, hasIt: s.flight.hasIt, chasing: s.flight.release, gates: s.flight.gates } : null,
    woman: s.last ? { x: s.woman.x,
z: s.woman.z,
walk: s.woman.walk,
stalled: s.woman.stalled,
      distance: dist(p, s.woman),
speaking: s.introduction } : null,
  };
}
export function subtitles(p:Play) {
  const s = p.story;
  const phrase = s.line && lines[s.line.id];
  const chat = !!phrase?.message;
  const panel = el("phone");
  setHidden(panel, !s.phone);
  const viewing = s.phone && p.pair && p.walk.album > 0;
  setHidden(el("phone-album"), !viewing);
  const log = el("messages");
  const reopening = log.hidden;
  setHidden(log, !s.phone || viewing);
  const family = s.phone ? familyText(p) : null;
  const inbox = family && p.pair && p.walk.pictures > 0;
  const letter = el("album-note");
  setHidden(letter, !viewing || !inbox);
  if (viewing && family && inbox) {
    const fresh = s.lastTextSeen !== family[2];
    if (letter.classList.contains("fresh") !== fresh) letter.classList.toggle("fresh", fresh);
    set("note-sender", fresh ? `${family[0]} · 新消息` : family[0]);
    set("note-time", family[1]);
  }
  setHidden(el("family-text"), viewing || !family);
  if (family && !viewing) {
    set("family-from", `${family[0]}\u3000·\u3000${family[1]}`);
    set("family-words", family[2]);
  }
  if (viewing) {
    const ours = p.walk.album === 2;
    const picture = el("picture-print") as HTMLImageElement;
    const source = ours ? "shoe" : "wedding";
    if (picture.dataset.source !== source) {
      const original = el(source) as HTMLImageElement;
      picture.dataset.source = source;
      picture.src = original.src;
      picture.alt = original.alt;
    }
    set("contact", ours ? "林雨" : "一家人  (28)");
    set("current", `照片\u3000${p.walk.album} / ${p.walk.pictures}`);
    const when = ours ? "除夕　23:51" : "除夕　南边二巷";
    set("picture-date", p.stage >= 4 ? `30 岁 · ${when}` : when);
    const caption = s.messages.includes("laterText") ? "她发来彩色的。我回了一张黑白的。" :
      p.stage < 3 ? "这张就咱们俩看。" : "发给你啦。就咱们俩有。";
    set("picture-text", ours ? caption : "二姨　刚碰到的！你们看，多般配。");
    set("phone-use", ours ? "G 保存这张　·　滚轮切换　·　Tab 收起" : s.messages.length || inbox ? "滚轮 翻看消息和照片　·　Tab 收起" : p.walk.pictures > 1 ? "滚轮 切换照片　·　Tab 收起" : "Tab 收起");
  } else if (s.phone) {
    const index = s.messages.length - 1 - s.phoneScroll;
    const history = inbox ? "T 回照片" : p.pair && p.walk.pictures ? "滚轮 照片和语音" : "滚轮 选语音";
    set("phone-use", s.canEcho ? s.extraCalls < 3 ? "R 外放，会多一串脚步　·　Tab 收起" : "R 外放引开她们　·　Tab 收起" :
      index < 0 ? inbox ? "T 回照片　·　Tab 收起" : "Tab 收起" : `${history}\u3000·\u3000R 重听\u3000·\u3000Tab 收起`);
    set("current", index < 0 ? family ? "短信" : "暂无新消息" : `${index + 1} / ${s.messages.length}`);
    set("contact", family ? "最近消息" : index < 0 ? "微信" : lines[s.messages[index]].speaker);
    // The old message changes only after the saucer lands. Keep it in
    // Mom's voice row, so replay, scrolling and old saves share one index.
    const proof = s.before.record[0] === "proof" &&
      (s.chapter !== "date" || s.round > 0 || s.hours.inside || s.before.showThird);
    const list = s.messages.join(".") + (proof ? ".cup" : "") + (p.walk.story.photo ? ".print" : "");
    const changed = log.dataset.key !== list || (reopening && !!log.querySelector("img[data-retry]"));
    if (changed) {
      log.dataset.key = list;
      log.replaceChildren();
      s.messages.forEach(id => {
        const row = document.createElement("div");
        if (id === "laterText" && p.walk.story.photo) {
          // Keep the reply with its voice row. Both versions reference
          // the same local file, and the saved original stays in colour.
          const ours = document.createElement("b");
          ours.textContent = "我　试了下黑白的。";
          const reply = document.createElement("img");
          reply.src = (el("shoe") as HTMLImageElement).src;
          reply.alt = "我回给林雨的那张黑白照片。";
          reply.className = "station-reply";
          ours.appendChild(reply);
          row.appendChild(ours);
        }
        const name = document.createElement("b");
        name.textContent = `${lines[id].speaker}  ${Math.ceil(lines[id].seconds)}″`;
        row.append(name, document.createTextNode(lines[id].text));
        if (id === "home") {
          const print = document.createElement("img");
          print.width = 432;
          print.height = 324;
          print.alt = proof ? "她回过头来。两杯咖啡之间，多了一只红色的喜杯。" : "露台上，一个短发女孩正在接电话。桌上有两杯咖啡。";
          print.onerror = () => { print.dataset.retry = "1"; };
          print.src = scans[proof ? "terrace-late.webp" : "terrace.webp"];
          row.appendChild(print);
        }
        log.appendChild(row);
      });
    }
    // Hidden scroll containers lose their scroll position on resize. Only
    // move the selection, so a wheel tick never replays every message.
    const focus = `${index}.${family?.[1] ?? ""}.${window.innerWidth}.${window.innerHeight}`;
    if (changed || reopening || log.dataset.focus !== focus) {
      if (log.dataset.focus !== focus) log.dataset.focus = focus;
      const row = log.children[index] as HTMLElement;
      const before = log.querySelector(".focus");
      if (before !== row) {
        before?.classList.remove("focus");
        row?.classList.add("focus");
      }
      if (row) log.scrollTop = row.offsetTop - Math.max(0, (log.clientHeight - row.offsetHeight) * 0.5);
    }
  }
  setHidden(el("subtitle"), !phrase || chat);
  setHidden(el("message"), !chat || s.phone);
  if (!phrase || !s.line) return;
  if (chat) {
    const pos = clamp((p.clock - s.line.start) / phrase.seconds);
    set("channel", s.line.id === "loanReady" ? "电话" : s.line.id === "laterText" ? "回复黑白照片" : "微信");
    set("from", phrase.speaker);
    set("seconds", `${Math.ceil(phrase.seconds)}″`);
    set("words", phrase.text);
    el("message").style.setProperty("--voice", `${pos * 100}%`);
  } else {
    set("speaker", phrase.speaker);
    set("spoken", phrase.text);
    // Follow her voice at the latch and after the photo. A glance is
    // enough to lose the cue. Never turn the camera for the player.
    const wave = s.line.id === "otherWay" || s.line.id === "platformGoodbye";
    const side = !p.together ? 0 : wave ? p.walk.goodbyeSide(p)
      : s.line.id === "holdDoor" ? p.walk.latchSide(p) : 0;
    el("subtitle").classList.toggle("from-left", side < 0);
    el("subtitle").classList.toggle("from-right", side > 0);
    el("subtitle").classList.toggle("distant", s.line.id === "hiss");
    el("subtitle").classList.toggle("raised", s.line.id === "safeNow" || s.line.id === "reelHello");
  }
}
type Pin = (i:number, q:Point, y:number, title:string, detail:string, color:string)=>void;
export function dreamHUD(p:Play, mark:Pin) {
  const s = p.story;
  const nearby = s.near(p);
  const mutedHelp = !!s.line || s.phone || s.frozen || p.traceTime > 0;
  const location = placeName(p);
  el("aimer").classList.remove("lock");
  const appointment = s.chapter === "date" && s.before.active && !s.chase && !s.phone;
  const { watchingPane } = p;
  if (!s.hours.inside && !s.wharf.active) {
    setHidden(el("aimer"), appointment || watchingPane || s.frozen || s.rising > 0.36 || s.kind || s.clink > 0 ||
      (s.indoors && p.z > 51.5 && p.z < 65 && !p.listening));
    setHidden(el("money"), appointment || !s.carrying);
  }
  set("info", p.listening && !watchingPane ? location : "");
  const handAction = nearby?.kind === "slat" || nearby?.kind === "talk";
  // Use the same ray as the coin. Looking at a mullion or a handrail
  // should never advertise a knock that the player can't reproduce.
  const toWindow = s.chase && !s.last && p.shots.some(coin => coin.pane);
  const nearWindow = s.pane && dist(p, s.pane.hit) < 13;
  const listeningForSteps = toWindow || nearWindow;
  const paneTarget = s.chase && !s.last && !s.pane && !toWindow && p.guided && !s.phone &&
    p.z > 2 && p.z < 44.6 && p.aim().pane;
  if (paneTarget) {
    el("aimer").classList.add("lock");
    controls(el("cmd"), keyAction("敲窗", "左键"), p.low ? "" : { ...keyAction("放轻脚步", "C"), hold: true });
  } else if (listeningForSteps && !p.low && p.guided && !s.phone && !nearby) {
    controls(el("cmd"), { ...keyAction("放轻脚步", "C"), hold: true });
  } else controls(el("cmd"), nearby && !s.phone && s.clink <= 0
    ? handAction ? keyAction(nearby.label, "左键", "E") : keyAction(nearby.label, "E") : "");
  set("trace", p.traceTime > 0 ? p.trace : "");
  el("veil").style.setProperty("--danger", String(s.shade * 0.21 + p.warning * 0.61));
  el("veil").classList.remove("dim");
  let hint = "";
  const point = (i:number, q:Point, title:string, name:string) => mark(i, q, 1.51, title, `${name}  ${Math.round(dist(p, q))} m`, "#b2ffe6");
  hoursHud(p, mark);
  if (s.hours.inside || s.wharf.active) return;
  if (s.indoors) {
    if (s.wake > 1.7 && p.z < 5 && !s.openDoors[0] && s.time < 15) {
      hint = s.second ? "Tab  手机  ·  R  重听" : "WASD 移动  ·  靠近反光处按 E 互动";
    }
    if (s.homeLife.sitting)hint = "移动起身";
    if (p.z > 6 && p.z < 15 && s.time < 35)hint = "Shift  奔跑  ·  按住右键或 Q 侧耳";
    if (p.guided && p.z < 66.8) {
      const i = p.z < 5.5 && !s.openDoors[0] ? 0 : s.second || p.z < 46.48 ? 1 : 2;
      const door = reunionDoors[i];
      const name = i === 0 ? "203" : i === 1 ? s.second ? "雨声" : "碰杯声" : "离席";
      // The lift is sealed. Follow the side the player chose, or the wet
      // footprints on the second visit. Distance still refers to the sound.
      let turn: Point | undefined;
      if (p.z >= 15.5 && p.z < 26.1) {
        const dx = p.x - door.x;
        if (p.z < 23.97) {
          const side = Math.abs(dx) > 0.25 ? Math.sign(dx) : s.second ? 1 : -1;
          const z = p.x < 96.5 ? 19.76 : p.z < 17.32 && Math.abs(dx) < 1.92 ? 16.27 : 24.85;
          turn = { x: door.x + side * 2.46, z };
        } else if (Math.abs(dx) > 0.86) turn = { x: door.x, z: Math.max(24.94, p.z) };
      }
      if (turn) mark(0, turn, 1.51, "↓", `${name}  ${Math.round(dist(p, door))} m`, "#b2ffe6");
      else if (s.openDoors[i]) {
        const beyond = { x: door.x, z: door.z + (i === 1 ? 4.7 : 3.8) };
        point(0, beyond, "↓", i === 2 ? "客梯" : name);
      } else point(0, door, "门", name);
    }
  } else if (!s.last) {
    if (s.chase) {
      if (s.chaseTime > 0.92 && s.chaseTime < 7.24)hint = s.round === 2 ? "水声停了  ·  绿灯处能过" : "Shift  跑  ·  左键掷币引开她  ·  Q 侧耳";
      if (s.echoDoor && p.z >= 38 && !s.phone) {
        hint = s.chaseTime > 0.7 ? "脚步声从背后追了上来。" : "";
      } else if (p.z > 42.18) hint = "";
      if (!s.round && s.retry && s.chaseTime > 3.7 && s.chaseTime < 7.24 && !p.low) {
        hint = "绕过墙角，按住 C 收住脚步";
      }
      // Let the window answer in the same place as the footsteps. The
      // distance of every other runner stays visible when listening.
      const { pane } = s;
      // Another toss would call her away. Leave the silence between
      // throwing and the first knock, and between the three replies.
      if (listeningForSteps && pane?.count && pane.age < 0.56 && !s.phone) {
        hint = ["", "笃", "笃　笃", "笃　笃　笃"][pane.count];
      } else if (listeningForSteps || paneTarget) hint = "";
      if (p.listening) {
        if (p.z < 38) openPassages(p, s).forEach(({ turn, name }, i) => {
          mark(i, turn, 1.51, "↓", name, "#b2ffe6");
        });
        else {
          const next = southPassage(p);
          if (s.echoDoor) mark(0, next, 1.51, "↶", "背后有脚步声", "#ffc18c");
          else mark(0, next, 1.51, next === datePlan.exit ? "门" : "↓", "南区连廊", "#b2ffe6");
        }
        s.visibleThreats.sort((a, b) => dist(p, a) - dist(p, b))
          .forEach((q, i) => {
            const d = dist(p, q);
            // Her hand, the streaks on the glass and the three taps
            // identify her in close-up. Keep every other pursuer marked.
            if (watchingPane && p.low && pane?.who === q && dist(q, pane.hit) < 2.45) return;
            if (nearWindow && pane?.who === q && pane.weight > 0.36) {
              mark(i + 6, pane.hand, 2.15, "!", pane.count ? "玻璃在响" : "贴着窗", "#ffc18c");
              return;
            }
            const paused = d < 12 && !q.tracking && q.search > 0.7;
            mark(i + 6, q, 2, "!", paused ? "脚步停了" : `${Math.round(d)} m`, paused ? "#ffc18c" : "#ff8062");
          });
      } else {
        const cue = s.footstepCue(p);
        if (cue) mark(6, s.shades[0], 1.4, cue, "脚步", "#ffb079");
      }
    } else {
      const spot = ["露台 · 圆桌", "未晚咖啡 · 吧台", "木棉花房 · 花墙"][s.round];
      // A retry starts at the lift. The far exit is still shut until
      // the player returns to this table, even if Mom's note was skipped.
      const returning = s.before.phase === "outside" && !!s.before.result && !s.before.pending;
      if (p.guided && !s.before.near(p) && !s.before.looking && s.before.phase !== "found" &&
          (!s.before.result || returning)) point(0, s.seat, "灯", spot);
      if (returning) {
        if (!p.listening && s.time > 6.18 && s.time < 11.18) hint = "按住 Q 侧耳";
      } else if (!s.retry) {
        if (s.time > 9 && p.z < 10 && !p.listening) hint = "轻点 Q 看反光  ·  按住听方向";
        if (s.round && s.time > 12 && dist(p, s.seat) > 4 && s.time < 16) hint = "按住 Q 侧耳";
      }
    }
  } else if (p.guided) {
    if (s.kind && p.screeningCut && p.z > 78.54) {
      if (dist(p, s.woman) > 1.14) mark(0, s.woman, 1.63, "…", "林雨", "#ffd8a8");
    } else if (s.kind) {
      // Lin can catch up before any of the three alternating walls.
      // Aim inside the opening until both feet clear it, including the lift.
      const door = shutters.find(q => q.z > p.z - 0.5) ?? datePlan.leave;
      point(0, { x: door.x, z: door.z + 0.91 }, "门", "一起走");
    } else if (s.chase) {
      mark(0, s.woman, 1.94, "!", `${Math.round(dist(p, s.woman))} m`, "#ff8665");
      const opening = shutters.find(q => q.z > p.z - 0.5);
      if (!opening) point(1, datePlan.leave, "↓", "电梯");
      else if (dist(p, opening) > 1.88) {
        mark(1, { x: opening.x, z: opening.z + 0.91 }, 1.51, "↓", "通道", "#b2ffe6");
      }
    } else point(0, datePlan.finalSeat, "灯", "咖啡桌");
  }
  if (s.last && s.chase && !nearby && s.chaseTime < 4.26 && !s.flight.gates.some(g => g.used || g.armed)) {
    hint = "往绿灯跑  ·  到门边按 E 落闸";
  }
  if (s.kind && s.introduction < 6.75 && Math.cos(Math.atan2(s.woman.x - p.x, s.woman.z - p.z) - p.yaw) < 0.1) {
    mark(5, s.woman, 1.55, "…", "身后", "#ffd8a8");
  }
  set("help", mutedHelp && !s.chase ? "" : hint);
  datingHud(p);
}
export function eyelids(p:Play) {
  const s = p.story;
  const opening = s.second ? 1 - ramp(s.wake / 0.47) : 1 - ramp((s.wake - 0.13) / 0.86);
  const wake = s.indoors && p.mode === "play" ? opening + 0.55 * Math.max(0, 1 - Math.abs(s.wake - 1.06) / 0.21) : 0;
  const droop = 0.39 * ramp((s.falling - 0.31) / 0.33) * (1 - ramp((s.falling - 0.64) / 0.39));
  const closing = droop + ramp((s.falling - 1.38) / 0.54);
  const fade = Math.max(ramp(s.arrival / 0.6), ramp(s.transition / 0.38));
  const lid = el("lids");
  setHidden(lid, (wake + fade + closing === 0) || p.mode !== "play");
  if (!lid.hidden) {
    // The baked iris extends 1.1 radii on either side of the opening.
    const aperture = (1 - clamp(wake + closing)) * 79 * 2.2;
    lid.style.setProperty("--eye", `${aperture.toFixed(2)}%`);
    lid.style.backgroundColor = `rgba(3,7,10,${fade})`;
  }
}
