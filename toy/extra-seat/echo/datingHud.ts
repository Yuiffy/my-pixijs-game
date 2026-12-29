import { controls, setHidden, keyAction, holdAction, type Hint } from "./controls";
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
  setHidden(root, s.indoors || s.city || s.kind || s.chase || s.phone);
  if (root.hidden) return;
  const index = s.last ? 3 : s.round;
  const m = memories[index];
  const b = s.before;
  const active = !s.last && b.active;
  const first = s.time;
  const when = el("season");
  setHidden(when, (first > 7.6 && !p.listening) || (s.round === 1 && active && b.viewer > 0));
  when.style.opacity = String(p.listening ? 1 : ramp(first / 0.62) * ramp((7.6 - first) / 1.68));
  word("season-number", `${meetingAge[index]} 岁\u3000·\u3000${m.when}`);
  word("season-set", m.where);
  setHidden(el("two-cups"), !active || b.lens === 0);
  setHidden(el("date-action"), !active);
  setHidden(el("dates-flash"), !active || b.flash <= 0);
  const returning = active && b.phase === "receive" && !!b.near(p);
  setHidden(el("date-response"), !returning);
  const act = active ? b.phase : "";
  if (root.dataset.act !== act) root.dataset.act = act;
  if (!active) {
    if (!s.last && b.result && !s.line && first > 1.2 && first < 6.18) word("help", "又是刚才那张桌子。");
    return;
  }
  word("cmd", "");
  word("help", "");
  word("info", "");
  const frame = el("two-cups");
  frame.style.opacity = String(ramp(b.lens));
  setHidden(el("lens-note"), b.phase !== "lens");
  if (b.phase !== "lens" && b.lens > 0) {
    frame.classList.remove("clear");
    setHidden(el("rim-a"), true);
    setHidden(el("rim-b"), true);
  }
  if (b.flash > 0) el("dates-flash").style.opacity = String(0.9 * ramp(b.flash / 0.31));
  let main: Hint = "";
  let secondary: Hint = "";
  let extra = "";
  if (b.phase === "lens") {
    const a = b.frame(p);
    frame.classList.toggle("clear", a.ok);
    word("lens-note", a.guide);
    a.cups.forEach(({ x, y }, i) => {
      const target = el(i ? "rim-b" : "rim-a");
      setHidden(target, !a.rims[i] || b.lens <= 0.55);
      if (!target.hidden) target.style.transform = `translate(-50%,-50%) translate(${(100 * x).toFixed(2)}vh,${(100 * y).toFixed(2)}vh)`;
    });
    if (b.lens > 0.55) main = keyAction("拍下两杯", "左键", "空格");
    secondary = keyAction("不拍了", "E");
  } else if (b.phase === "reel") {
    main = keyAction("摇动胶片", "A", "D", "滚轮");
    secondary = keyAction("收起", "E");
    if (b.spool < 0.001) extra = "已到片头，按 D 或向下滚";
    else if (b.spool > 0.999) extra = "已到片尾，按 A 或向上滚";
    else extra = b.spool > 0.79 ? "倒回去一点，找码头" : "找到码头，停一停";
  } else if (b.phase === "found") {
    if (b.age > 0.41 && b.viewer > 0.98 && !p.listening) {
      main = { ...keyAction("凑近看", "Q", "右键"), hold: true };
    }
  } else if (b.phase === "offer") {
    if (b.near(p)) main = keyAction("递给她一张", "左键", "E");
    else if (p.guided) extra = "手里还捏着两张连座";
  } else if (returning) {
    const grip = b.ticketGrip(p);
    if (grip === "release") main = "先松手，再按住推票";
    else {
      main = holdAction(grip === "open" && b.push > 0 ? "继续推回去" : "把票推回去");
      if (grip === "holding" && b.push > 0) extra = "松手暂停";
    }
    el("date-response").style.setProperty("--returned", String(b.push));
  } else if (b.phase === "hello") {
    const action = b.near(p);
    if (action && b.viewer <= 0.17) {
      main = keyAction(action, "左键", "E");
    } else if (b.viewer <= 0.17 && !s.line && p.guided) {
      main = dist(p, s.seat) > 3.46 ? `走近${m.name}` : `看向${m.name}`;
    }
  }
  controls(el("date-motion"), main, secondary);
  word("date-spare", extra);
}
