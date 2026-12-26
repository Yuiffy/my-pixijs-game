import { controls, keyAction, holdAction } from "./controls";
import { targets, type StudioChapter } from "./studioChapter";
import { lines } from "./lines";
import type { CoffeeChapter } from "./coffeeChapter";
import { clamp, dist } from "./plan";

const el = (id: string) => document.getElementById(id)!;
function label(id: string, words: string) {
  const node = el(id);
  if (node.textContent !== words) node.textContent = words;
}
function guidance(game: StudioChapter) {
  const { p, stage } = game;
  const beacon = el("st-marker");
  beacon.hidden = true;
  if ((!p.guided && !(p.listening && game.chasing)) || game.taking || game.bath.busy || game.retry) return;
  let target = targets[stage];
  if (stage === 3 || (stage === 5 && p.z > 15.39) || (stage === 7 && p.z < 15.49)) {
    target = { x: p.x < 0 ? -3.66 : 3.66, z: 15.5 };
  }
  if (stage === 0 && p.z < -0.2) target = { x: 0, z: 0 };
  if (stage === 1 && p.z < 5.6) target = { x: 0, z: 6 };
  if (stage === 8 && p.z < 22) target = { x: 0, z: 22.4 };
  pointGuide(p, target, !!game.near);
}

function pointGuide(p: StudioChapter["p"], target: { x: number; z: number }, hide: boolean) {
  const beacon = el("st-marker");
  const angle = p.yaw - Math.atan2(target.x - p.x, target.z - p.z);
  const gap = dist(p, target);
  const dx = Math.atan2(Math.sin(angle), Math.cos(angle));
  const edge = clamp(0.5 + dx * 0.41, 0.08, 0.92);
  beacon.style.left = `${edge * 100}%`;
  beacon.style.top = gap < 2 ? "55%" : "44%";
  label("st-marker", `${edge < 0.09 ? "‹  " : ""}◇  ${Math.ceil(gap)} m${edge > 0.91 ? "  ›" : ""}`);
  beacon.hidden = hide;
}
export function coffeeHud(game: CoffeeChapter) {
  const { stage, p } = game;
  const root = el("studio-hud");
  root.hidden = p.mode !== "play";
  if (root.hidden) return;
  root.classList.remove("processing");
  root.classList.toggle("filming", stage >= 3);
  root.classList.add("cafe");
  el("st-frame").hidden = true;
  el("st-task").hidden = (stage >= 3 && !game.nextWeek) || (game.age > 5.1 && !p.guided);
  label(
    "st-place",
    game.nextWeek ? "正月十四  /  09 : 12" : p.z < 0 ? "正月初七  /  09 : 27" : "山 茶 冰 室",
  );
  label("st-text", game.task);
  const hand = game.near;
  el("st-aim").hidden = stage >= 3;
  el("st-aim").classList.toggle("hot", false);
  el("st-command").hidden = !hand;
  controls(el("st-command"), hand ? game.splitting ? holdAction(hand) : keyAction(hand, "左键", "E") : "");
  const bar = el("st-meter");
  bar.hidden = !game.splitting || game.share <= 0;
  if (!bar.hidden) {
    bar.querySelector("span")!.textContent = "一人一半";
    bar.querySelector("i")!.style.transform = `scaleX(${game.share})`;
  }
  el("expose").style.opacity = "0";
  label("st-hint", game.help);
  const voice = p.story.line;
  el("st-voice").hidden = !voice;
  if (voice) {
    label("st-speaker", lines[voice.id].speaker);
    label("st-line", lines[voice.id].text);
  }
  el("veil").style.setProperty("--danger", `rgba(96,14,0,${p.warning * 0.842})`);
  if (p.guided && stage < 3) pointGuide(p, game.waypoint, !!hand);
  else el("st-marker").hidden = true;
}
export function studioHud(game: StudioChapter) {
  const { p, bath, stage, taking, threat } = game;
  const active = p.mode === "play";
  const tray = bath.busy;
  const busy = taking || tray || stage === 9;
  const root = el("studio-hud");
  root.hidden = !active;
  if (!active) return;
  root.classList.remove("cafe");
  root.classList.toggle("processing", tray);
  root.classList.toggle("filming", taking);
  el("st-frame").hidden = !game.framing;
  if (game.framing) {
    label("st-pose", `表情 · ${game.portrait.title}`);
    label("st-backdrop", `底色 · ${game.portrait.hue}`);
    label("st-look", `服装 · ${game.portrait.outfit}`);
  }
  el("expose").style.opacity = String(game.flash);
  el("st-task").hidden = busy || (!game.chasing && game.elapsed > 5.1 && !p.guided);
  label(
    "st-place",
    stage === 8
      ? "江 边  /  06 : 07"
      : p.z < 0
        ? "林 雨  /  23 : 57"
        : p.z > 15.51
          ? "暗 房  /  0 2"
          : "光 记  /  0 1",
  );
  label("st-text", game.task);
  el("st-aim").hidden = busy;
  el("st-aim").classList.toggle(
    "hot",
    game.chasing && (threat.negative || threat.figures.some((q) => q.aimed && !q.freeze)),
  );
  el("st-command").hidden = !game.near;
  controls(el("st-command"), game.near.startsWith("E ") ? keyAction(game.near.slice(1).trim(), "E") : game.near);
  const meter = el("st-meter");
  meter.hidden = !tray && !game.chasing;
  const scale = tray ? bath.fraction : threat.charge;
  const words = tray ? `显影   ${bath.passes} / ${bath.needed}` : scale >= 1 ? "闪光就绪" : "回电中";
  const meterText = meter.querySelector("span")!;
  if (meterText.textContent !== words) meterText.textContent = words;
  meter.querySelector("i")!.style.transform = `scaleX(${scale})`;
  let hint = "";
  if (game.retry) hint = "又被摆回了合影里";
  else if (stage === 8 && p.z > 25.85) {
    const phone = game.delivered ? (game.phoneLift > 0.5 ? "Tab 收起手机" : "Tab 查看锁屏") : "";
    const wish = game.canThrow ? "左键 抛硬币" : p.z >= 29.11 && game.wish < 0 ? "面向江面许愿" : "";
    hint = [wish, phone].filter(Boolean).join("    ·    ");
  } else if (tray) hint = bath.done || bath.passes === bath.needed ? "" : "等提示换向再换键，也可以左右移动鼠标";
  else if (game.chasing && !game.near) hint = threat.help;
  else if (!game.near && !taking && stage !== 8) {
    if (stage === 0 && p.z < 0) hint = "WASD 走动 · 鼠标环视 · Q 找路";
    else if (p.guided && stage === 1 && p.z > 11.4) hint = "幕布前有把圆凳";
    else if ((stage === 4 || stage === 7) && p.z > 18.05) hint = "显影台在红灯下，从正面放入相纸";
    else if (!p.listening && game.elapsed > 10 && game.elapsed < 14) hint = "按住 Q 侧耳";
  }
  label("st-hint", game.hintTime ? game.hint : hint);
  const voice = p.story.line;
  el("st-voice").hidden = !voice;
  if (voice) {
    label("st-speaker", lines[voice.id].speaker);
    label("st-line", lines[voice.id].text);
  }
  el("veil").style.setProperty(
    "--danger",
    game.chasing ? `rgba(138,13,1,${threat.held * 0.91 + threat.tension * 0.42})` : "#0000",
  );
  guidance(game);
}

export function openAlbum(game: StudioChapter) {
  const pages = [
    { code: "01", name: "第一张", sheet: game.print(false) },
    { code: "02", name: "第二张", sheet: game.print(true) },
    ...Array.from(game.reprints, ([name, sheet]) => ({ code: name, name, sheet })),
  ];
  let current = pages.length - 1;
  function change() {
    const page = pages[current];
    el("proof").replaceChildren(page.sheet);
    label("print-id", `光记   A027 · ${page.code}`);
    label(
      "photo-other",
      pages.length === 2 ? (current ? "看第一张" : "看第二张") : `翻页  ${current + 1}/${pages.length}`,
    );
  }
  change();
  el("photo-other").onclick = () => {
    current = (current + 1) % pages.length;
    change();
  };
  el("photo-save").onclick = () => {
    const link = document.createElement("a");
    link.download = `光记-林雨-${current === 1 ? "给自己留一张" : pages[current].name}.png`;
    link.href = pages[current].sheet.toDataURL("image/png");
    link.click();
  };
}
