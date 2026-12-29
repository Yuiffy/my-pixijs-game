import { controls, setHidden, holdAction, keyAction } from "./controls";
import { ramp } from "./walker";
import { lines } from "./lines";
import { age, holiday } from "./pressureBook";
import { actions, props, type ObjectId } from "./pressurePlan";
import type { FamilyYears } from "./pressureYears";
import type { Play } from "./play";

const $ = (id: string) => document.getElementById(id)!;
function set(id: string, content: string) {
  const node = $(id);
  if (node.textContent !== content) node.textContent = content;
}

const objects: Record<ObjectId, string> = {
  phone: "我的手机", book: "存折", form: "委托书", work: "笔记本", pay: "工资条", dial: "座机", door: "大门", bowl: "我的碗", pouch: "保管袋",
};
// Listening follows what the player is actually facing, including the laptop
// and the door. If nothing is in view, let an unanswered sound lead them back.
function direction(p: Play, a: FamilyYears, fallback: ObjectId) {
  let id = fallback;
  let best = 0.74;
  for (const target of actions(a)) {
    const facing = Math.cos(Math.atan2(target.x - p.x, target.z - p.z) - p.yaw);
    if (facing > best) { best = facing; id = target.id; }
  }
  id = a.near?.id ?? id;
  const [x, , z] = props[id];
  const ray = Math.atan2(x - p.x, z - p.z) - p.yaw;
  const target = Math.round(10 * Math.hypot(z - p.z, x - p.x)) / 10;
  const dir = Math.cos(ray) < -0.86 ? "身后" : Math.cos(ray) > 0.84 ? "前方" : Math.sin(ray) > 0 ? "左边" : "右边";
  return `${dir}\u3000${objects[id]}\u3000${target.toFixed(1)} m`;
}

function numbers(a: FamilyYears) {
  const band = a.ledger;
  setHidden($("year-pages"), !band);
  if (!band) return;
  const take = a.savedPay ? 7600 : 7380;
  const loan = a.savedPay ? 5039 : 4980;
  const labels = ["税前应发", "基本工资", "夜班补助", "社保个税", "实发工资", "公积金"];
  const amount = [take + 1020, take - 300, 1320, 610, take, 410];
  const pay = $("pay-lines");
  if (pay.dataset.salary !== String(take)) {
    pay.dataset.salary = String(take);
    pay.replaceChildren(...labels.map((label, i) => {
      const row = document.createElement("div");
      row.append(label);
      const n = document.createElement("span");
      n.textContent = `${amount[i].toLocaleString("zh-CN")}.00`;
      row.append(n);
      return row;
    }));
  }
  pay.style.transform = `translateY(-${2 * band.index}em)`;
  set("pay-debt", `${loan.toLocaleString("zh-CN")} ＋ 2,840`);
  set("pay-result", `${String(amount[band.index] - loan - 2840)} 元`);
}
function receipt(p: Play, a: FamilyYears) {
  let from = "";
  let text = "";
  if (a.packed) {
    from = "接送员　/　待出发";
    text = "车在楼下。\n柜上的袋子还没封口。";
  } else if (a.resolved) {
    if (a.year === 0) {
      from = a.finished("yrMe06") ? "新的朋友" : "座机　/　通话中";
      text = a.finished("yrMe06") ? "那我们说好了。\n各自跟家里回个话。" :
        a.finished("yrCaller01") ? "明天的事，\n你怎么想？" : a.cue?.id === "yrCaller01" ? "两声。\n这次，是她本人。" : "两声。\n听筒里还有杂音。";
    }
    if (a.year === 1) {
      from = "口腔门诊";
      text = a.reserved ? "017　明早 09:00 复诊\n旧号单还在。" : a.finished("yrCaller03") ? "预约成功　明早 09:00\n记得带病历。" : "回电中……\n存折还给爸了。";
    }
    if (a.year === 2) {
      from = a.backed ? `座机\u3000/\u3000那天碰过杯的${a.contact}` : "座机　/　同事";
      const update = a.finished("yrBrother") ? "表弟到楼下了。" :
        a.finished("yrFriend01") ? "表妹正上楼。" : a.finished("yrFriend02") ? "同事在路上。" : "";
      text = a.cleared >= 1 ? "楼下的车开走了。\n电话还通着。" :
        update ? `${update}\n电话还通着。` :
          !a.dialling ? "电话接通了。\n门口的人还没走。" :
            "回铃声一阵一阵的。\n门口的人还没走。";
    }
  } else if (a.year === 0 && a.awaitingCall) {
    from = "座机　/　已接听";
    text = "二姨";
  } else if (a.year === 0 && a.mobile) {
    from = "新的朋友　/　短信";
    text = "座机响两声，是我。\n三声是你二姨。";
  } else if (a.year === 1 && a.bank) {
    from = a.visit ? "口腔门诊　/　明早" : "提前支取　/　整存整取";
    if (a.visit) text = a.reserved ? "老号 017　已约复诊。\n旧号单压在存折旁边。" : a.finished("yrCaller03") ? "上午九点，带原来的病历。\n号单这么小，别又弄丢了。" : "口腔科回电中……\n爸的存折还在桌上。";
    else if (a.accounted) text = "座机留言\n「口腔科，请您回电。」";
    else if (!a.savedPay) text = "「你一个月拿八千多，\n怎么就不够？」";
    else text = p.items.has(3) ? "工牌套里的小纸条　7,600\n工资条在电脑旁边。" : "上次实发　7,600\n工资条在电脑旁边。";
  } else if (a.year === 2) {
    if (a.sent) {
      from = `已送达\u3000/\u3000${a.contact}`;
      text = a.backed ? "上回酒席上留的号码。\n座机还有拨号音。" : "照片发出去了。\n座机还有拨号音。";
    } else if (a.read) {
      from = "家长代签　/　背页";
      text = "封闭训练　九十天\n手机由校方统一保管";
    } else if (a.mobile) {
      from = "接送通知";
      text = "「亲子沟通，就两天。」\n报名表还有一面。";
    }
  }
  const atWork = a.near?.id === "work" && !a.closing;
  if (atWork) {
    from = "工作群　/　梁经理";
    text = a.past.includes("work") ? "「上次也是你在公司睡的吧？」\n头疼又开始了。" : "「其他人都回家了。\n能帮忙熬到天亮吗？」";
  }
  setHidden($("year-receipt"), !from || a.busy);
  set("year-source", from);
  set("year-words", text);
  const dots = "●".repeat(a.count) + (a.ringReady ? "　·" : "");
  set("year-ring", a.ring ? (atWork ? "座机 " : "") + dots : "");
  $("year-ring").style.opacity = String(0.74 + a.pulse * 0.26);
}

export function pressureHUD(p: Play, a: FamilyYears, stationReady: boolean) {
  setHidden($("warm-cut"), true);
  setHidden($("lids"), true);
  $("veil").style.setProperty("--danger", a.ending ? "0" : String(a.heat * 0.47));
  if (a.ending) {
    set("film-sub", a.caption);
    setHidden($("film-sub"), !a.caption || !a.rolling);
    return;
  }
  if (p.mode !== "play") return;
  const n = a.near;
  const closing = !!a.closing;
  const interlude = a.interludeTime;
  const boarding = closing && a.year < 2 && p.stage !== 7;
  const cut = boarding ? ramp(1 - Math.abs(interlude) / 0.39) : 0;
  const f = boarding ? (a.trainBack ? 1 : cut) : a.travel ? ramp((a.travel - a.travelDuration + 0.49) / 0.49) :
    closing ? ramp(interlude / 0.47) : 1 - ramp(a.time / 0.86);
  const overlay = $("year-fade");
  setHidden(overlay, !f);
  overlay.style.opacity = String(f);
  overlay.classList.toggle("memory", closing);
  overlay.classList.toggle("calls", a.callLog >= 0);
  overlay.classList.toggle("back", boarding);
  setHidden($("year-words-box"), boarding && !a.trainBack);
  const fade = closing && (!boarding || stationReady) ? ramp((a.elapsed - a.span + 0.62) / 0.62) : 0;
  overlay.style.setProperty("--wash", String(Math.max(cut, fade)));
  setHidden($("year-date"), f > 0 && closing);
  const next = a.year === 0 ? "初一　/　回广州的车上" : "初四　/　回广州的车上";
  set("year-month", a.callLog >= 0 ? ["十一个月里", "第七次来电", "听筒里　/　爸"][a.callLog] : closing && a.year < 2 && p.stage !== 7 ? next : "");
  set("year-wait", closing ? a.bridge : "");
  const skip = $("year-forward");
  setHidden(skip, !closing || (!a.skipping && (a.elapsed < 1.6 || a.elapsed > a.span - 0.94)));
  if (!skip.hidden) skip.style.setProperty("--read", `${a.skipping * 100}%`);
  set("year-age", `${age[a.year]} 岁\u3000·\u3000${holiday[a.year]}`);
  set("year-day", a.travel ? "广州南　→　棉川南" : ["棉川　/　厨房里的手机", "棉川　/　初四的号", "棉川　/　等在楼下的车"][a.year]);
  $("years").classList.toggle("riding", !!a.travel);
  const riding = a.travel && p.story.line ? lines[p.story.line.id] : null;
  setHidden($("year-line"), (!a.cue && !riding) || a.callLog >= 0);
  const source = riding && a.year === 1 && riding.message ? `除夕夜\u3000·\u3000${riding.speaker}` : riding?.speaker;
  set("year-who", riding && p.story.line?.id === "laterText" ? "林雨　·　回复黑白照片" : source ?? a.speaker);
  set("year-spoken", riding?.text ?? a.cue?.text ?? "");
  // Two rings can still become three. Offer the receiver only when a
  // fresh press can pick it up, including after an early press was held.
  const receiver = a.year === 0 && n?.id === "dial";
  const waiting = receiver && !a.ringReady;
  const held = receiver && (p.keys.has("KeyE") || p.keys.has("MouseLeft") || p.keys.has("Space"));
  setHidden($("year-dot"), a.busy);
  $("year-dot").classList.toggle("ready", a.framing ? a.inFocus : !!n && !waiting && !held);
  setHidden($("year-finder"), !a.framing);
  $("year-finder").classList.toggle("aligned", a.inFocus);
  setHidden($("year-shot"), !a.flash);
  $("year-shot").style.opacity = String(a.flash * 2.1);
  const hint = $("year-hint");
  $("years").classList.toggle("hold-e", p.keys.has("KeyE"));
  $("years").classList.toggle("hold-mouse", p.keys.has("MouseLeft"));
  if (a.ledger) controls(hint, keyAction("移工资条", "A", "D"), keyAction("对账", "左键", "E"));
  else if (waiting) controls(hint, "●　".repeat(a.count).trimEnd());
  else if (held) controls(hint, "松开，再接");
  else if (n) controls(hint, n.hold ? holdAction(n.label) : keyAction(n.label, "左键", "E"));
  else controls(hint);
  setHidden($("year-hold"), !n?.hold);
  $("year-meter").style.transform = `scaleX(${a.held})`;
  const exit = !closing && ((a.door && p.z < -1.4) || (a.packed && n?.id === "door"));
  const guide = a.framing ? (a.proof ? "02　家长代签" : "01　封闭期限") : p.guided && a.task ? direction(p, a, a.task) : "";
  set("year-guide", guide);
  let echo = "";
  if (p.traceTime > 0) echo = p.trace;
  else if (a.framing && !a.inFocus) echo = "对准纸上标记的那一行　·　按住 Q 看近些";
  else if (a.ledger) echo = "滚轮可移动　·　Tab 放下";
  else if (exit) echo = a.packed ? "手机还能拿回来。出门就晚了。" :
    a.year === 2 ? "出了这道门，今晚的话就说到这儿了。" : "回广州的车票还在口袋里。";
  else if (!a.busy && !n && !p.guided && a.time < 6.2) echo = "按住 Q 侧耳";
  set("year-echo", echo);
  numbers(a);
  receipt(p, a);
}
