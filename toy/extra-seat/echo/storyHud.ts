import { controls, keyAction } from "./controls";
import { hoursHud } from "./hoursHud";
import { familyText } from "./homecoming";
import { datingHud } from "./datingHud";
import { shutters } from "./lastFlight";
import { dateGates, datePlan, gateIsOpen } from "./datePlan";
import { reunionDoors } from "./reunionPlan";
import { lines } from "./lines";
import { clamp, dist, type Point } from "./plan";
import { ramp } from "./walker";
import type { Play } from "./play";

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
  set("street-age", next[0]);
  set("street-location", next[1]);
  card.style.opacity = String(ramp(time / 0.62) * ramp((6.2 - time) / 1.35));
}
export function placeName(p:Play) {
  const s = p.story;
  if (s.wharf.active) return "西堤码头";
  if (s.hours.inside) return s.hours.info.where;
  return s.indoors ? (p.z < 5.5 ? "出租屋 203" : p.z < 46 ? "回字廊" : p.z < 50.5 ? "包厢洗手间" : p.z > 66.8 ? "春茗阁走廊" : "团年饭") :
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
    homeLife: s.indoors ? { sink: s.homeLife.sink, washer: s.homeLife.washer, sat: s.homeLife.chair, seated: s.homeLife.seated, pickup: s.homeLife.pickup } : null,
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
    pursuers: s.visibleThreats.map(q => ({
      x: q.x,
z: q.z,
variant: q.variant,
walk: q.walk,
attention: q.attention,
      grace: q.grace,
bait: q.bait,
distance: dist(p, q),
stalled: q.stalled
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
  panel.hidden = !s.phone;
  const viewing = s.phone && p.pair && p.walk.album > 0;
  el("phone-album").hidden = !viewing;
  el("messages").hidden = viewing;
  const family = s.phone && !viewing ? familyText(p) : null;
  el("family-text").hidden = !family;
  if (family) {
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
    set("picture-date", ours ? "除夕　23:51" : "除夕　南边二巷");
    set("picture-text", ours ? p.stage < 3 ? "这张就咱们俩看。" : "发给你啦。就咱们俩有。" : "二姨　刚碰到的！你们看，多般配。");
    set("phone-use", ours ? "G 保存这张　·　滚轮切换　·　Tab 收起" : s.messages.length ? "滚轮 翻看照片和语音　·　Tab 收起" : p.walk.pictures > 1 ? "滚轮 切换照片　·　Tab 收起" : "Tab 收起");
  } else if (s.phone) {
    set("phone-use", s.canEcho ? s.extraCalls < 3 ? "R 外放，会多一串脚步　·　Tab 收起" : "R 外放引开她们　·　Tab 收起" : "滚轮 选语音　·　R 重听　·　Tab 收起");
    if (p.pair && p.walk.pictures) set("phone-use", "滚轮 照片和语音　·　R 重听　·　Tab 收起");
    const index = s.messages.length - 1 - s.phoneScroll;
    set("current", index < 0 ? "暂无新消息" : `${index + 1} / ${s.messages.length}`);
    set("contact", family ? "最近消息" : index < 0 ? "微信" : lines[s.messages[index]].speaker);
    const log = el("messages");
    const key = `${s.messages.join(".")}.${index}.${family?.[1] ?? ""}`;
    if (log.dataset.key !== key) {
      log.dataset.key = key;
      log.replaceChildren();
      s.messages.forEach((id, i) => {
        const row = document.createElement("div");
        if (i === index)row.className = "focus";
        const name = document.createElement("b");
        name.textContent = `${lines[id].speaker}  ${Math.ceil(lines[id].seconds)}″`;
        row.append(name, document.createTextNode(lines[id].text));
        log.appendChild(row);
      });
      const row = log.children[index] as HTMLElement;
      if (row)log.scrollTop = row.offsetTop - log.clientHeight * 0.5 + row.offsetHeight * 0.5;
    }
  }
  el("subtitle").hidden = !phrase || chat;
  el("message").hidden = !chat || s.phone;
  if (!phrase || !s.line) return;
  if (chat) {
    const pos = clamp((p.clock - s.line.start) / phrase.seconds);
    set("channel", s.line.id === "loanReady" ? "电话" : "微信");
    set("from", phrase.speaker);
    set("seconds", `${Math.ceil(phrase.seconds)}″`);
    set("words", phrase.text);
    el("message").style.setProperty("--voice", `${pos * 100}%`);
  } else {
    set("speaker", phrase.speaker);
    set("spoken", phrase.text);
    el("subtitle").classList.toggle("distant", s.line.id === "hiss");
  }
}
type Pin = (i:number, q:Point, y:number, title:string, detail:string, color:string)=>void;
export function dreamHUD(p:Play, mark:Pin) {
  const s = p.story;
  const nearby = s.near(p);
  const mutedHelp = !!s.line || s.phone || s.frozen || p.traceTime > 0;
  const location = placeName(p);
  el("aimer").classList.remove("lock");
  el("aimer").hidden = s.frozen || s.rising > 0.36 || s.kind || s.clink > 0 ||
    (s.indoors && p.z > 51.5 && p.z < 65 && !p.listening);
  el("money").hidden = !s.carrying;
  set("info", p.listening ? location : "");
  controls(el("cmd"), nearby && !s.phone && s.clink <= 0 ? keyAction(nearby.label, "E") : "");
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
      const i = p.z < 5.5 ? 0 : p.z < 46 ? 1 : 2;
      point(0, reunionDoors[i], "门", i === 0 ? "203" : i === 1 ? s.second ? "雨声" : "碰杯声" : "离席");
    }
  } else if (!s.last) {
    if (s.chase) {
      if (s.chaseTime > 0.92 && s.chaseTime < 7.24)hint = s.round === 2 ? "水声停了  ·  绿灯处能过" : "Shift  跑  ·  左键掷币引开她  ·  Q 侧耳";
      if (p.listening) {
        if (p.z < 38.36)dateGates.slice(0, 5).forEach((q, i) => {
          if (gateIsOpen(i, s))point(i, q, "↓", i === 2 ? "水幕" : i < 2 ? "花店" : "咖啡馆");
        });
        else point(0, datePlan.exit, "门", "楼梯间");
        s.visibleThreats.sort((a, b) => dist(p, a) - dist(p, b))
          .forEach((q, i) => mark(i + 6, q, 1.84, "!", `${Math.round(dist(p, q))} m`, "#ff8062"));
      }
    } else {
      const spot = ["露台 · 圆桌", "未晚咖啡 · 吧台", "木棉花房 · 花墙"][s.round];
      if (p.guided && !s.before.near(p) && !s.before.looking && !s.before.result) point(0, s.seat, "灯", spot);
      if (s.time > 9 && p.z < 10 && !s.retry && !p.listening) hint = "轻点 Q 看反光  ·  按住听方向";
      if (s.round && s.time > 12 && dist(p, s.seat) > 4 && s.time < 16) hint = "按住 Q 侧耳";
      if (s.retry)hint = "左键把硬币扔向别处  ·  C 轻步绕开追兵";
    }
  } else if (p.guided) {
    if (s.kind)point(0, datePlan.leave, "门", "一起走");
    else if (s.chase) {
      mark(0, s.woman, 1.7, "!", `${Math.round(dist(p, s.woman))} m`, "#ff8665");
      point(1, shutters.find(q => q.z > p.z - 0.15) || datePlan.leave, "↓", "电梯");
    } else point(0, datePlan.finalSeat, "灯", "咖啡桌");
  }
  if (s.last && s.chase && !nearby && s.chaseTime < 4.26)hint = "顺着绿灯跑  ·  过门时按 E 落闸";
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
  lid.hidden = (wake + fade + closing === 0) || p.mode !== "play";
  if (!lid.hidden) {
    // The baked iris extends 1.1 radii on either side of the opening.
    const aperture = (1 - clamp(wake + closing)) * 79 * 2.2;
    lid.style.setProperty("--eye", `${aperture.toFixed(2)}%`);
    lid.style.backgroundColor = `rgba(3,7,10,${fade})`;
  }
}
