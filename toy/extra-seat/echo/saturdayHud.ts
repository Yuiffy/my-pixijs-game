import { controls, setHidden, holdAction, keyAction } from "./controls";
import { lines } from "./lines";
import type { Play } from "./play";

const node = (id: string) => document.getElementById(id)!;
const invitation = "爸问我，想见二姨介绍的姑娘吗？";
const question = `爸\u3000「${lines.yrSeventhB.text}」`;

export function saturdayHud(p: Play) {
  const a = p.echoes.meal.saturday;
  setHidden(node("saturday"), !a.open);
  if (!a.open) return;
  const say = (id: string, value: string) => {
    if (node(id).textContent !== value) node(id).textContent = value;
  };
  // The morning can be resumed after the call. Keep its context on the
  // ticket when the greeting is still using the upper subtitle space.
  const talking = !!p.story.line;
  say("sat-voice", talking ? "" : a.selected ? question : invitation);
  say(
    "sat-plan",
    a.selected === 1
      ? "留一张给自己。爸，这回我不想见。"
      : a.selected === 2
        ? "多留一张。爸，也问问她想不想来。"
        : talking ? invitation : "周六的放映，留几张票？",
  );
  const movement = keyAction("收起或拿出第二张", "A", "D");
  if (a.selected) controls(node("sat-keys"), movement, holdAction("给爸回话"));
  else controls(node("sat-keys"), movement);
  say("sat-help", a.nudge ? "先往左或往右移动鼠标" : "也可以左右移动鼠标　·　Tab 放回");
  setHidden(node("sat-bar"), !a.selected);
  node("sat-progress").style.transform = `scaleX(${a.held})`;
}
