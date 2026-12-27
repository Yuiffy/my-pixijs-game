import { controls, keyAction, holdAction, type Hint } from "./controls";
import { meetingAge, memories } from "./beforeLin";
import type { Play } from "./play";
import { dist } from "./plan";
import { ramp } from "./walker";

const el = (id: string) => document.getElementById(id)!;
const word = (id: string, value: string) => {
  if (el(id).textContent !== value) el(id).textContent = value;
};

export function datingHud(p: Play) {
  const s = p.story;
  const root = el("dates");
  root.hidden = s.indoors || s.city || s.kind || s.chase || s.phone;
  if (root.hidden) return;
  const index = s.last ? 3 : s.round;
  const m = memories[index];
  const b = s.before;
  const active = !s.last && b.active;
  const first = s.time;
  const when = el("season");
  when.hidden = first > 7.6 && !p.listening;
  when.style.opacity = String(p.listening ? 1 : ramp(first / 0.62) * ramp((7.6 - first) / 1.68));
  word("season-number", `${meetingAge[index]} 岁\u3000·\u3000${m.when}`);
  word("season-set", m.where);
  el("two-cups").hidden = !active || b.lens === 0;
  el("date-action").hidden = !active;
  el("dates-flash").hidden = !active || b.flash <= 0;
  el("date-response").hidden = true;
  root.dataset.act = active ? b.phase : "";
  if (!active) {
    if (!s.last && b.result && !s.line && first > 1.2 && first < 6.18) word("help", "又是刚才那张桌子。");
    return;
  }
  el("money").hidden = true;
  el("aimer").hidden = true;
  word("cmd", "");
  word("help", "");
  word("info", "");
  const frame = el("two-cups");
  frame.style.opacity = String(ramp(b.lens));
  el("lens-note").hidden = b.phase !== "lens";
  if (b.phase !== "lens") frame.classList.remove("clear");
  if (b.flash > 0) el("dates-flash").style.opacity = String(0.9 * ramp(b.flash / 0.31));
  let main: Hint = "";
  let secondary: Hint = "";
  let extra = "";
  if (b.phase === "lens") {
    const a = b.frame(p);
    frame.classList.toggle("clear", a.ok);
    word("lens-note", a.guide);
    main = keyAction("拍下两杯", "左键", "空格");
    secondary = keyAction("放下手机", "E");
  } else if (b.phase === "reel") {
    main = keyAction("摇动胶片", "A", "D", "滚轮");
    secondary = keyAction("收起", "E");
    extra = b.spool > 0.79 ? "倒回去一点，找码头" : "找到码头，停一停";
  } else if (b.phase === "offer") {
    if (b.near(p)) main = keyAction("递给她一张", "左键", "E");
    else if (p.guided) extra = "手里还捏着两张连座";
  } else if (b.phase === "receive") {
    if (b.near(p)) {
      main = holdAction("把票推回去");
      if (b.push > 0 && b.push < 1) extra = "松手暂停";
      el("date-response").hidden = false;
      el("date-response").style.setProperty("--returned", String(b.push));
    }
  } else if (b.phase === "hello") {
    const action = b.near(p);
    if (action) {
      main = keyAction(action, "E");
    } else if (!s.line && p.guided) {
      main = dist(p, s.seat) > 3.46 ? `走近${m.name}` : `看向${m.name}`;
    }
  }
  controls(el("date-motion"), main, secondary);
  word("date-spare", extra);
}
