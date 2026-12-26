import { controls, holdAction, keyAction } from "./controls";
import { ramp } from "./walker";
import { age, holiday, names } from "./pressureBook";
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
  $("year-pages").hidden = !band;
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
    text = "手机已交。车在楼下。\n门边的人正等着我过去。";
  } else if (a.resolved) {
    if (a.year === 0) { from = "新的朋友"; text = "那我们说好了。\n各自跟家里回个话。"; }
    if (a.year === 1) { from = "口腔门诊"; text = "预约成功　明早 09:00\n记得带病历。"; }
    if (a.year === 2) { from = a.backed ? "亲戚来电" : "同事来电"; text = a.cleared < 1 ? "保持通话。\n我听见你了。" : "楼下的车开走了。\n我在楼下等你。"; }
  } else if (a.year === 0 && a.mobile) {
    from = "新的朋友　/　短信";
    text = "座机响两声，是我。\n三声是你二姨。";
  } else if (a.year === 1 && a.bank) {
    from = a.visit ? "口腔门诊　/　明早" : "提前支取　/　整存整取";
    if (a.visit) text = a.reserved ? "老号 017　已约复诊。\n号单就夹在存折里吧。" : "上午九点，带原来的病历。\n号单就夹在存折里吧。";
    else if (a.accounted) text = "座机留言\n「口腔科，请您回电。」";
    else text = p.items.has(6) ? "那张旧工资条……\n就在电脑边上。" : "「你一个月拿八千多，\n怎么就不够？」";
  } else if (a.year === 2) {
    if (a.sent) { from = "已送达　/　照片"; text = "这张纸我拍下来了。\n座机还能打出去。"; } else if (a.read) { from = "家长代签　/　背页"; text = "封闭训练　九十天\n手机由校方统一保管"; } else if (a.mobile) { from = "接送通知"; text = "「亲子沟通，就两天。」\n报名表还有一面。"; }
  }
  if (a.near?.id === "work" && !a.closing) {
    from = "工作群　/　梁经理";
    text = a.past.includes("work") ? "「上次也是你在公司睡的吧？」\n头疼又开始了。" : "「其他人都回家了。\n能帮忙熬到天亮吗？」";
  }
  $("year-receipt").hidden = !from || a.busy;
  set("year-source", from);
  set("year-words", text);
  const dots = "●".repeat(a.count) + (a.ringReady ? "　·" : "");
  set("year-ring", a.ring ? dots : "");
  $("year-ring").style.opacity = String(0.74 + a.pulse * 0.26);
}

export function pressureHUD(p: Play, a: FamilyYears) {
  $("warm-cut").hidden = true;
  $("lids").hidden = true;
  $("veil").style.setProperty("--danger", a.ending ? "#0000" : `rgba(96,17,5,${a.heat * 0.47})`);
  if (a.ending) {
    set("film-sub", a.caption);
    $("film-sub").hidden = !a.caption || !a.rolling;
    return;
  }
  if (p.mode !== "play") return;
  const n = a.near;
  const closing = !!a.closing;
  const interlude = a.interludeTime;
  const f = closing ? ramp(interlude / 0.47) : 1 - ramp(a.time / 0.86);
  const overlay = $("year-fade");
  overlay.hidden = !f;
  overlay.style.opacity = String(f);
  overlay.classList.toggle("memory", closing);
  overlay.classList.toggle("calls", a.callLog >= 0);
  overlay.style.setProperty("--wash", String(closing ? ramp((a.elapsed - a.span + 0.62) / 0.62) : 0));
  $("year-date").hidden = f > 0 && closing;
  set("year-month", a.callLog >= 0 ? ["十一个月里", "第七次来电", "听筒里　/　爸"][a.callLog] : "");
  set("year-wait", closing ? a.bridge : "");
  const skip = $("year-forward");
  skip.hidden = !closing || (!a.skipping && (a.elapsed < 1.6 || a.elapsed > a.span - 0.94));
  if (!skip.hidden) skip.style.setProperty("--read", `${a.skipping * 100}%`);
  set("year-age", `${age[a.year]} 岁\u3000·\u3000${holiday[a.year]}`);
  set("year-day", ["棉川　/　又一年", "两年后　/　棉川", "又过了两年　/　棉川"][a.year]);
  $("year-line").hidden = !a.cue || a.callLog >= 0;
  set("year-who", a.cue ? names[a.cue.by] : "");
  set("year-spoken", a.cue?.text ?? "");
  $("year-dot").hidden = a.busy;
  $("year-dot").classList.toggle("ready", a.framing ? a.inFocus : !!n);
  $("year-finder").hidden = !a.framing;
  $("year-finder").classList.toggle("aligned", a.inFocus);
  $("year-shot").hidden = !a.flash;
  $("year-shot").style.opacity = String(a.flash * 2.1);
  const hint = $("year-hint");
  $("years").classList.toggle("hold-e", p.keys.has("KeyE"));
  $("years").classList.toggle("hold-mouse", p.keys.has("MouseLeft"));
  if (a.ledger) controls(hint, keyAction("移工资条", "A", "D"), keyAction("对账", "左键", "E"));
  else if (n) controls(hint, n.hold ? holdAction(n.label) : keyAction(n.label, "左键", "E"));
  else controls(hint);
  $("year-hold").hidden = !n?.hold;
  $("year-meter").style.transform = `scaleX(${a.held})`;
  const exit = a.door && !closing && p.z < -1.4;
  const guide = a.framing ? (a.proof ? "02　家长代签" : "01　封闭期限") : p.guided && a.task ? direction(p, a, a.task) : "";
  set("year-guide", guide);
  let echo = "";
  if (p.traceTime > 0) echo = p.trace;
  else if (a.framing && !a.inFocus) echo = "对准纸上标记的那一行　·　按住 Q 看近些";
  else if (a.ledger) echo = "滚轮可移动　·　Tab 放下";
  else if (exit) echo = a.packed ? "门外是来接我的人。跨过去就不能回头了。" : "走出门，就到下一年了。";
  else if (!a.busy && !n && !p.guided && a.time < 6.2) echo = "按住 Q 侧耳";
  set("year-echo", echo);
  numbers(a);
  receipt(p, a);
}
