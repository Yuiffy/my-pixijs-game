import { controls, holdAction, keyAction } from "./controls";
import type { Play } from "./play";

const node = (id: string) => document.getElementById(id)!;

export function saturdayHud(p: Play) {
  const a = p.echoes.meal.saturday;
  node("saturday").hidden = !a.open;
  if (!a.open) return;
  const say = (id: string, value: string) => {
    if (node(id).textContent !== value) node(id).textContent = value;
  };
  say("sat-voice", p.story.line ? "" : "爸　「我还没回她。小宁，你想去吗？」");
  say(
    "sat-plan",
    a.selected === 1
      ? "留一张给自己。爸，这回我不想见。"
      : a.selected === 2
        ? "多留一张。爸，也问问她想不想来。"
        : "周六的放映，留几张票？",
  );
  const movement = keyAction("收起或拿出第二张", "A", "D");
  if (a.selected) controls(node("sat-keys"), movement, holdAction("给爸回话"));
  else controls(node("sat-keys"), movement);
  say("sat-help", a.nudge ? "先往左或往右移动鼠标" : "也可以左右移动鼠标　·　Tab 放回");
  node("sat-bar").hidden = !a.selected;
  node("sat-progress").style.transform = `scaleX(${a.held})`;
}
