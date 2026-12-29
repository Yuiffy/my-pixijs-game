import { preview, slot } from "./saveSlot";
import { framePace } from "./framePace";
import { controls, setHidden, setText, keyAction } from "./controls";
import { age, familyDoor, results } from "./pressureBook";
import { firstHoliday, replayHomecoming, settled } from "./homecoming";
import { pressureView } from "./pressureView";
import { pressureHUD } from "./pressureHud";
import { rideHome } from "./rideHome";
import { stationPrint, prepareAlbum } from "./stationPrint";
import { boardingDoor } from "./trainStory";
import { inHandHelp, labHelp, pierHelp, stationHelp } from "./pauseText";
import { leanToTable } from "./dawnReach";
import { cutStrength, hoursCamera } from "./hoursFilm";
import { endings, errands } from "./afterHours";
import { filmRoom } from "./filmRoom";
import { filmHUD } from "./filmHud";
import { chapterDesk, darkroomStop, nightAt, sectionName } from "./chapterDesk";
import { StudioChapter, hasStudio, unlockStudio } from "./studioChapter";
import { CoffeeChapter } from "./coffeeChapter";
import { coffeeView } from "./coffeeView";
import { coffeeHud, studioHud, openAlbum, closeAlbum } from "./studioHud";
import { mirror } from "./linMirror";
import { bindSensitivity } from "./sensitivity";
import { bookmark, restartPrompt } from "./restart";
import { tablePlace, phonePlace } from "./lastMeal";
import { casePlace } from "./saturday";
import { saturdayHud } from "./saturdayHud";
import { extraHUD } from "./sideHud";
import { lens, qualityChoice } from "./lens";
import { LightEdge } from "./lightEdge";
import { touchLight } from "./touchLight";
import { chapters } from "./worlds";
import { reunionPillow } from "./reunionPlan";
import { firstPerson } from "./encounter";
import { ramp } from "./walker";
import { dreamHUD, eyelids, subtitles, placeName, storyState, streetSeason } from "./storyHud";
import { requestRelativeMouse, usableMouseMotion } from "../../../src/lib/relativeMouse";
import * as T from "three";
import { retrySurfaces, startSurfaces } from "./streamedPicture";
import { pi, scene, setTime, vec, setMood, realtime } from "./art";
import { projectiles } from "./actors";
import { audio } from "./audio";
import { walkHUD } from "./walkHud";
import { Play } from "./play";
import {
  clamp,
  inLobby,
  decoys,
  bells,
  panels,
  prices,
  banquetTables,
  shifts,
  shiftDisplay,
  exits,
  dist,
  doors,
  gates,
  ground,
  lamps,
  memories,
  plates,
  visible,
  type Point,
} from "./plan";

const p = new Play();
const camera = new T.PerspectiveCamera(70, 1, 0.035, 33);
const canvas = document.createElement("canvas");
const quality = qualityChoice();
let displayIssue = "";
let displayLost = false;
let renderer: T.WebGLRenderer;
let optics: ReturnType<typeof lens>;
let pictures: ReturnType<typeof stationPrint>;
let worlds: ReturnType<typeof chapters>;
let hands: ReturnType<typeof firstPerson>;
// Do not compete with a video decoder for a WebGL context just to show
// the title or open the chapter list. A direct visit can skip entire sets.
function displayMessage(message:string) {
  displayIssue = message;
  const note = [p.saveNotice, message].filter(Boolean).join(" ");
  setText($("save-note"), note);
  setHidden($("save-note"), !note);
  return false;
}
function openDisplay(waking = false) {
  if (worlds) {
    // A tab can lose its context after a prior visit to the wardrobe.
    // A new save must wait even if the contextlost event is still queued.
    if (displayLost) return false;
    if (renderer.getContext().isContextLost()) return displayMessage("画面暂时中断，存档没有改动。请稍后重试。");
    displayIssue = "";
    return true;
  }
  let next: T.WebGLRenderer | undefined;
  try {
    // Ask the real canvas before Three attaches event listeners. A retry
    // after a denied context must not leak a renderer or write a new save.
    // The constructor reuses this context with its usual opaque clear.
    const context = canvas.getContext("webgl2", { antialias: false });
    if (!context || context.isContextLost()) throw new Error("WebGL 2 unavailable");
    next = new T.WebGLRenderer({ canvas, antialias: false });
    next.shadowMap.enabled = true;
    next.shadowMap.type = T.PCFSoftShadowMap;
    next.shadowMap.autoUpdate = false;
    next.shadowMap.needsUpdate = true;
    const nextOptics = lens(next, camera, scene, quality);
    resize(next, nextOptics, waking ? firstLightScale : pace.renderScale);
    if (context.isContextLost()) throw new Error("WebGL 2 interrupted");
    const streets = chapters(camera, next, () => {
      pose();
      return nextOptics.prepare();
    });
    const album = stationPrint(next, scene, camera);
    renderer = next;
    optics = nextOptics;
    pictures = album;
    p.capture = album.capture;
    worlds = streets;
    // Register after Three so its targets are usable before the redraw.
    canvas.addEventListener("webglcontextlost", loseDisplay);
    canvas.addEventListener("webglcontextrestored", restoreDisplay);
    displayIssue = "";
    return true;
  } catch (reason) {
    next?.dispose();
    console.warn("Echo display unavailable", reason);
    return displayMessage("无法启动 3D 画面，存档没有改动。请检查浏览器的 WebGL 2 和图形加速设置，再试一次。");
  }
}
const lightEdge = new LightEdge(scene);
let family: ReturnType<typeof pressureView> | undefined;
let carriage: ReturnType<typeof rideHome> | undefined;
document.body.prepend(canvas);
const $ = (id: string) => document.getElementById(id)!;
let background = false;
const sound = audio(p, () => displayLost || background || document.hidden);
p.sound = sound.fx;
let chapter: StudioChapter | undefined;
let coffee: CoffeeChapter | undefined;
let cafe: ReturnType<typeof coffeeView> | undefined;
const built = () => p.mode === "menu" || p.extra || !!p.years || !!p.lab || worlds.ready(p);
const ready = () => built() && (p.mode !== "play" || !sound.waiting());
// A cold chapter or an interrupted line can hold the card briefly even
// in a scene that needs no streets. Let the place match the actual save.
function destinationCard() {
  if (p.coffee !== null) return ["这次我请", "初七"];
  if (p.studio !== null) return ["给自己留一张", "番外"];
  if (p.years) {
    if (p.years.travel) return ["广州南 · 棉川南", p.years.year ? "D117" : "D325"];
    return ["棉川", p.years.year === 1 ? "初三" : "除夕"];
  }
  if (p.lab) return ["西堤暗房", "留底"];
  if (p.story.city) {
    if (p.echoes.meal.reconciled) return ["天亮", "06:42"];
    if (p.stage === 4) return ["云岸里", "1804"];
    if (p.stage >= 5) return [sectionName("city", p.stage), p.stage === 6 ? "腊月" : "除夕"];
    if (p.stage >= 2) return ["棠下站", p.stage === 2 ? "进站" : "末班"];
    return ["南边二巷", "02"];
  }
  if (p.story.indoors) return ["出租屋", "203"];
  if (p.story.hours.inside || p.story.wharf.active || p.story.last) return [placeName(p), "广州"];
  return ["汀岸里", "03"];
}
function card(fraction:number) {
  const active = p.mode === "play" && !leavingHome && !leavingLab && !ready();
  $("threshold").hidden = !active;
  if (!active) return;
  const [destination, level] = destinationCard();
  $("destination").textContent = destination;
  $("level").textContent = level;
  $("crossing").style.transform = `scaleX(${fraction})`;
}
const project = projectiles();
scene.add(camera);
let world = -1;
const coins = Array.from(document.querySelectorAll<HTMLElement>("#money i"));
const marks = [...lamps, ...plates, null, ...decoys].map(() => {
  const el = document.createElement("div");
  el.className = "mark";
  el.hidden = true;
  $("marks").append(el);
  return el;
});
let wasLocked = false;
let requesting = false;
let sensitivity = 1;
let altHeld = false;
let altRelease = false;
let relock = false;
let rightHeld = false;
bindSensitivity((value) => { sensitivity = value });
const newNight = restartPrompt(() => start("new"));
canvas.tabIndex = 0;
canvas.style.outline = "none";
let muted = false;
function openMirror() {
  if (!openDisplay()) return;
  const photo = p.studio !== null && chapter?.framing ? chapter.portrait.look : undefined;
  $("first-view").hidden = true;
  retrySurfaces();
  wardrobe.start(coffee?.outfit ?? photo);
  pace.sync();
}
const wardrobe = mirror(() => renderer, (chosen) => {
  if (chosen !== undefined) {
    coffee?.changedClothes();
    if (p.studio !== null && chapter?.framing) chapter.portrait.key(`Digit${chosen + 1}`);
  }
  menu();
  draw();
  pace.reset();
});
function visitChapter(index:number, visits = false, screening = false) {
  if (p.mode === "menu") p.syncSave();
  if (!openDisplay()) return;
  clearCrossing();
  sound.start();
  sound.resetScene(true);
  const entry = visits ? firstHoliday() : nightAt(index);
  // A chapter replay carries forward only decisions already made, never
  // the outcomes of visits that still lie ahead.
  if (!visits && index >= 2) entry.homecoming = replayHomecoming(p.saved);
  p.revisit(index, entry);
  if (p.lab) worlds?.rest(p);
  p.screeningCut = preview && screening;
  menu();
  lock();
  draw();
  pace.reset();
}
function backToTitle() {
  p.toTitle();
  sound.resetScene();
  menu();
  draw();
  pace.reset();
}
const desk = chapterDesk(visitChapter);
const inFilm = () => p.inFilm;
function skipFilm() {
  if (!inFilm()) return;
  if (p.story.hours.end) p.story.hours.skip(p);
  else if (p.years) p.years.skip();
  else p.echoes.meal.skip(p);
  menu();
  draw();
}
$("skip-film").onclick = skipFilm;
function visitStudio() {
  if (!openDisplay()) return;
  sound.start();
  chapter ??= new StudioChapter(p, renderer);
  sound.resetScene(true);
  chapter.begin();
  menu();
  lock();
  draw();
  pace.reset();
}
function leaveStudio() {
  if (!chapter || p.studio === null) return;
  chapter.back();
  if (p.mode === "menu") p.syncSave();
  sound.resetScene();
  menu();
  draw();
  pace.reset();
}
function visitCoffee() {
  if (!openDisplay()) return;
  sound.start();
  cafe ??= coffeeView(renderer);
  const next = coffee ? (coffee.seat + 1) % 3 : Math.floor(Math.random() * 3);
  coffee?.back();
  coffee = new CoffeeChapter(p, next);
  sound.resetScene(true);
  coffee.begin();
  menu();
  lock();
  draw();
  pace.reset();
}
function leaveCoffee() {
  if (!coffee) return;
  coffee.back();
  if (p.mode === "menu") p.syncSave();
  cafe?.rest();
  sound.resetScene();
  coffee = undefined;
  renderer.shadowMap.needsUpdate = true;
  menu();
  draw();
  pace.reset();
}
$("coffee-btn").onclick = visitCoffee;
$("studio-btn").onclick = visitStudio;
$("studio-again").onclick = visitStudio;
$("photo-retake").onclick = () => {
  if (!chapter || p.studio !== 9) return;
  chapter.reshoot();
  menu();
  lock();
  draw();
  pace.reset();
};
$("studio-back").onclick = leaveStudio;
// Hold the last view of the journey home while a sleeping district wakes
// up. The train ticket and last line stay in place until the actual cut.
let leavingHome: { ride: NonNullable<Play["years"]>; coast: number } | undefined;
let returnLight = 0;
let darkroom: ReturnType<typeof filmRoom> | undefined;
let leavingLab = 0;
function clearCrossing() {
  leavingHome = undefined;
  leavingLab = 0;
}
function menu() {
  // A focus change can recreate the menu while the next street is
  // still loading. Keep showing the same journey when play resumes.
  if ((leavingHome || leavingLab) && ready()) clearCrossing();
  if (darkroom && darkroom.lab !== p.lab && !leavingLab) {
    darkroom.free();
    darkroom = undefined;
  }
  if (p.mode === "menu" || p.years) returnLight = 0;
  if (p.mode !== "menu") {
    if (p.mode === "play") retrySurfaces();
    if (p.mode === "pause") optics.idle(p);
  } else if (worlds) {
    worlds.rest(p);
    optics.rest();
    wardrobe.rest();
  }
  // Keep the ride while the next district is loading, including when the
  // player changes tabs mid-journey. Release it once the ticket clears.
  if (!p.years && !leavingHome) {
    family?.rest();
    carriage?.rest();
  }
  $("first-view").hidden = p.mode !== "menu" || wardrobe.open;
  pace.sync();
  if (p.mode !== "play") rightHeld = false;
  sound.update();
  const playing = p.mode === "play";
  const end = p.mode === "end";
  const paused = p.mode === "pause";
  const studio = p.studio !== null;
  const early = end && !p.extra ? p.story.hours.end : null;
  const heldFilm = paused && !p.extra && !!p.story.hours.end;
  $("overlay").classList.toggle("early-wake", early === "rest");
  const hard = !p.extra && end && p.years?.ending ? results[p.years.ending] : null;
  const unlocked = p.river || !!(p.saved?.dream?.met && !p.saved.dream.hours);
  if (end && !early && !hard && !p.extra && !inFilm() && !p.visitsOnly) unlockStudio();
  const locked = p.extra || paused || !!early || !!hard || inFilm() || !(unlocked && (end || preview || hasStudio()));
  $("studio-btn").hidden = locked;
  $("coffee-btn").hidden = locked;
  $("overlay").classList.toggle("renewal", end && !locked && p.echoes.ending === 1 && p.echoes.meal.heard);
  $("studio-hud").hidden = !p.extra || !playing;
  $("prints").hidden = !studio || !end;
  if (!studio || !end) closeAlbum();
  $("game").hidden = !playing || p.extra || !!p.years || !!leavingHome || !!p.lab || !!leavingLab;
  $("lab").hidden = !playing || (!p.lab && !leavingLab);
  $("years").hidden = !playing || (!p.years && !leavingHome);
  card(0);
  $("caught").textContent = p.story.city ? "又回到了原地" : "电话又响了";
  if (!playing)$("lids").hidden = true;
  canvas.style.cursor = playing ? "none" : "auto";
  $("caught").hidden = p.mode !== "fail";
  if (!playing) {
    $("veil").classList.remove("dim");
    $("veil").style.setProperty("--danger", "0");
  }
  $("film").hidden = !inFilm();
  if (inFilm() && p.story.hours.end) {
    canvas.style.cursor = "auto";
    if (document.pointerLockElement) document.exitPointerLock();
  }
  $("overlay").hidden = wardrobe.open || playing || p.mode === "fail" || inFilm();
  if (playing || p.mode === "fail") return;
  if (document.pointerLockElement) document.exitPointerLock();
  if (inFilm()) return;
  if (studio && end && chapter) {
    $("overlay").hidden = true;
    openAlbum(chapter);
    return;
  }
  document.querySelector("h1")!.innerHTML = end
    ? hard ? hard.name : early ? endings[early].name : ["交楼日", "再住一年", "慢车南下"][p.echoes.ending]
    : paused
      ? "停一停"
      : "添双筷子<em>又一年</em>";
  const handHelp = paused ? inHandHelp(p) : "";
  $("guide").hidden = end || heldFilm || !!handHelp;
  setHidden($("sensitivity"), heldFilm);
  const { meal } = p.echoes;
  const { story } = p;
  const inHand = story.wharf.active || story.hours.inside ||
    (story.chapter === "date" && story.before.active && !story.chase);
  const left = p.lab || p.years || meal.reconciled || story.indoors || story.last || inHand ? "交互" : "掷币";
  $("mouse-key").innerHTML = `<b>左键</b>\u3000${left}`;
  $("pocket-keys").hidden = !!p.lab || !!p.years;
  const cover = paused && p.canShield;
  $("cover-key").innerHTML = cover ? "<b>空格</b>　压伞" : "<b>C</b>　轻步";
  $("listen-key").innerHTML = cover ? "<b>Q / 右键</b>　找路" : "<b>Q / 右键</b>　侧耳";
  $("stamp").hidden = end;
  $("kicker").textContent = end
    ? hard ? hard.time : early ? endings[early].time : "第七次电话后   /   06 : 42"
    : "广 州   /   除 夕    18 : 17";
  if (paused) $("kicker").textContent = `${p.rehearsing ? "章节重温" : "广州"}  /  ${sectionName(p.story.chapter, p.stage, p.story.met)}`;
  const lastStop = p.saved && bookmark(p.saved);
  const checkpointLabel = p.memoryOnly ? "本页走到" : "上次走到";
  if (!end && !paused && lastStop) $("kicker").textContent = `${checkpointLabel}  /  ${lastStop}`;
  $("stamp").textContent = paused && lastStop ? `${checkpointLabel}  ·  ${lastStop}` :
    !paused && p.saved ? "重温不影响主线存档" :
    !paused && preview ? "试映版　·　入夜或从露台开始可存档" : "天河区　南边二巷　/　203";

  const reserved = early === "loan" && p.story.hours.clinic.held;
  $("desc").textContent = hard ? hard.text : reserved ? endings.loan.reserved : early ? endings[early].words : end
    ? `${p.echoes.meal.words(p.echoes.ending)}${p.keptPrint
        ? p.walk.story.photo ? "\n西堤洗的那张照片还在。只有你和林雨看过。" : "\n那年五月洗的珠江日落，一直摆在窗边。"
        : p.walk.story.photo ? "\n那张照片还在。只有你和林雨看过。" : ""}\n\n随身旧物  ${p.items.size} / ${memories.length}      惊醒  ${
        p.lost
      } 次`
    : paused
      ? p.canShield ? "对焦框变红时按空格压伞，也可以躲到床单或墙后。\n左键投币引开镜头，按住 Q 听方向，Tab 查看手机。"
      : "Tab 看手机，滚轮或 PgUp / PgDn 选语音，R 重听。\n轻点 Q 看反光，按住听方向。Alt 放开鼠标。"
      : "“小宁，菜都上齐了。”\n“你今年，还是一个人来吗？”";
  if (paused && !p.extra) {
    if (p.rehearsing) $("stamp").textContent = "章节重温　·　回标题或刷新后结束";
    if (p.lab) {
      $("kicker").textContent = "西堤暗房　/　留底";
      $("desc").textContent = labHelp(p.lab);
    } else if (p.story.chapter === "date" && p.story.chase && p.story.carrying) {
      $("desc").textContent = "按住 Shift 跑，左键掷币引开她。玻璃窗也能敲响。\n绕到墙后，按住 C 蹲走。按住 Q 听脚步。";
    } else if (p.story.chapter === "date" && p.story.before.phase === "lens") {
      $("kicker").textContent = "汀岸里　 /　 露台";
    } else if (p.story.wharf.active) {
      $("kicker").textContent = "西堤码头　 /　 过江";
      $("desc").textContent = pierHelp(p);
    } else if (heldFilm) {
      const h = p.story.hours;
      $("kicker").textContent = h.end === "rest"
        ? h.bedside < 0 ? "南边二巷　 /　 203" : "次日清晨　 /　 203"
        : h.end === "loan" ? "云岸里　 /　 1804" : "汀岸里　 /　 又一年";
      $("desc").textContent = "接着看会从这里继续。\n空格跳过，片尾可以重看。";
    } else if (p.story.hours.inside) {
      $("kicker").textContent = `${p.story.hours.info.where}\u3000 /\u3000 ${p.story.hours.info.time}`;
      const { schedule } = p.story.hours;
      $("desc").textContent = schedule.waiting
        ? "先松开方向键，看看表上是谁的名字。\n再往前，日子就定了。还可以沿原路退回去。"
        : schedule.walking ? "脚下每过一道门，手里的表就会多填一栏。\n沿原路退回连廊，家门还开着。"
        : "走近反光的物件，看看能做什么。\n轻点 Q 看反光，按住听方向。";
    } else if (p.years) {
      $("kicker").textContent = `回家过年  /  ${age[p.years.year]} 岁`;
      const checkpoint = p.rehearsing ? "这次重温只在本次游玩中保留进度。" : "回家和离家时都会自动存档。重过这顿饭会回到进门时。";
      $("desc").textContent = `按住 Q 侧耳。左键或 E 动手。离家时长按空格可略过回忆。\n${checkpoint}`;
    } else if (p.echoes.meal.reconciled) {
      $("kicker").textContent = "第七次电话后　/　清晨";
      const box = meal.saturday.sent ? "已经给爸回了话。" : "放映箱上还有两张票。";
      const table = meal.answered ? "给妈的语音也发出去了。" : meal.served ? "手机还在饭桌上。" : "桌上留着碗筷。";
      $("desc").textContent = `${box}${table}\n不着急。走到窗边，看看天亮。`;
    } else if (p.stage === 7 && p.echoes.arrived < 0) $("desc").textContent = "对准门按住 Q，听屋里的人回应，也可以掷币叩门。\n明明说好，只回来吃顿饭。";
    else if (p.stage === 3 && story.city) $("desc").textContent = stationHelp(p);
    else if (p.stage === 2 && p.together) $("desc").textContent = gates[2].open
      ? p.walk.story.photo ? "闸门已经开了。\nTab 看手机，滚轮或 PgUp / PgDn 翻看照片。" : "闸门已经开了。\n林雨还在闸机旁边。"
      : "地上有两对脚印。林雨会替你站到另一边，等两盏灯都亮。";
    if (handHelp) $("desc").textContent = handHelp;
  }
  displayMessage(displayIssue);
  const nav = document.querySelector("nav")!;
  nav.replaceChildren();
  let actions:HTMLElement = nav;
  function button(name: string, action: () => void, id = "") {
    const b = document.createElement("button");
    b.textContent = name;
    b.id = id;
    b.onclick = action;
    actions.append(b);
  }
  function lightButton() {
    if (!paused && p.mode !== "menu") return;
    if (paused) button(`物件反光 ${lightEdge.label}`, () => {
      lightEdge.change();
      menu();
      $("edge-mode").focus({ preventScroll: true });
    }, "edge-mode");
    if (!p.extra && (!worlds || optics.supported)) {
      const choice = worlds ? optics : quality;
      button(`画面 ${choice.label}`, () => {
        choice.change();
        if (worlds && !displayLost) resize();
        menu();
        if (paused) draw();
        $("quality").focus({ preventScroll: true });
      }, "quality");
      $("quality").title = choice.quality === "balanced" ? "切到轻量，减少画面特效和显卡负担"
        : choice.quality === "light" ? "切到精细，增加阴影细节" : "切到均衡";
    }
    frameButton();
  }
  function frameButton() {
    button(`帧率上限 ${pace.cap}`, () => {
      pace.change();
      menu();
      $("fps-limit").focus({ preventScroll: true });
    }, "fps-limit");
    const hint = pace.cap === 60 ? "切到 30 帧，给直播留出显卡资源" : "切回 60 帧，转动更流畅";
    $("fps-limit").title = hint;
    $("fps-limit").setAttribute("aria-label", `帧率上限 ${pace.cap}，${hint}`);
  }
  if (coffee) {
    $("guide").hidden = true;
    $("stamp").hidden = true;
    $("kicker").textContent = end ? "正月十四    /    09 : 12" : "初七    /    这次我请";
    document.querySelector("h1")!.textContent = end ? "先到的人" : "停一停";
    $("desc").textContent = end ? "你提前到了十五分钟。\n她隔着玻璃笑。桌上已经摆好了两杯热饮。" : "WASD 走动，按住 Q 看方向。\nE 或左键轻敲玻璃、端起托盘、碰杯。空格扶稳托盘。";
    if (end) {
      button("收好红伞", leaveCoffee, "leave-coffee");
      button("再喝一杯", visitCoffee, "again-coffee");
    } else {
      button("继续", () => start("resume"), "resume");
      button("林雨的衣橱", openMirror, "open-mirror");
      button("离开冰室", leaveCoffee, "leave-coffee");
    }
    lightButton();
    button(muted ? "开声音" : "静音", () => { muted = sound.toggle(); menu(); });
    return;
  }
  if (studio) {
    $("kicker").textContent = "林 雨    /    给自己留一张";
    $("desc").textContent = "WASD 移动，Shift 跑动，按住 Q 看方向。\nE 取号、拍照、冲印，左键或空格闪光。";
    $("stamp").hidden = true;
    $("guide").hidden = true;
    button("继续", () => start("resume"), "resume");
    button("林雨的衣橱", openMirror, "open-mirror");
    if (chapter?.reshooting) {
      $("desc").textContent = "数字 1 到 4 换装，A、D 换表情，W、S 换背景。\n每套衣服保留最近一张，故事里的两张照片一直都在。";
      button("回到相册", () => {
        chapter?.album();
        menu();
        draw();
      }, "cancel-photo");
    } else button("退出番外", leaveStudio, "leave-studio");
    lightButton();
    button(muted ? "开声音" : "静音", () => { muted = sound.toggle(); menu(); });
    return;
  }
  if (p.years && (hard || paused)) {
    const { past: history, travel } = p.years;
    const retry = (from: number) => {
      sound.resetScene();
      p.retryHoliday(from);
      menu(); lock(); draw(); pace.reset();
    };
    if (paused) {
      if (travel) $("desc").textContent = "列车到站前不用操作。下车后按住 Q 侧耳，左键或 E 动手。";
      button(travel ? "接着坐车" : "接着走", () => start("resume"), "resume");
    }
    const missed = history.findIndex(v => !settled(v));
    const point = hard && missed >= 0 ? missed : history.length;
    const notes = [p.saveNotice];
    if (hard && missed >= 0 && history[missed] !== "away") {
      const memory = history[missed] === "work" ? "你接了夜班。" : missed ? "爸错过了复诊。" : "妈替你去道了歉。";
      notes.push(`${age[missed]} 岁那年，${memory}`);
    }
    const missing = history.indexOf("away");
    if (missing >= 0) notes.push(`这份进度里没有 ${age[missing]} 岁的饭局。`);
    if (p.rehearsing) {
      if (hard || travel) notes.push("本次重温不影响主线存档。");
    } else if (history.length) notes.push(p.memoryOnly ? "回到往年会重置本页后续进度。" : "回到往年会覆盖后续进度。");
    setText($("save-note"), notes.filter(Boolean).join(" "));
    setHidden($("save-note"), !notes.some(Boolean));

    const rewind = (year: string) => `从${year}岁${p.rehearsing ? "重温" : p.memoryOnly ? "重走" : "重走主线"}`;
    const again = travel ? "重新上车" : history.length ? `重过${age[history.length]}岁` : "重过这顿饭";
    if (point < history.length) button("只重过今晚", () => retry(history.length), "retry-tonight");
    if (point) button(point < history.length ? rewind(String(age[point])) : again, () => retry(point), "retry-visit");
    button(history.length ? rewind("二十八") : again, () => retry(0), "retry-years");
    if (hard) button("重看结局", () => { p.years?.replay(); menu(); draw(); }, "replay-film");
    button("回到标题", backToTitle, "to-title");
    if (p.river) button("选章节", desk.show, "chapter-btn");
    lightButton();
    button(muted ? "开声音" : "静音", () => { muted = sound.toggle(); menu(); });
    return;
  }
  if (early) {
    button("回到连廊", () => start("load"), "again");
    const { kept } = p.story.hours;
    const missed = kept.indexOf(false);
    const from = missed < 0 ? 2 : missed;
    const retry = (round: number) => {
      sound.resetScene();
      p.retryNote(round);
      menu(); lock(); draw();
    };
    const tonight = `重回${errands[2].where}`;
    if (from < 2) {
      const notes = [p.saveNotice];
      if (kept[0] === false && kept[1] === false) notes.push("前两晚都排满了。剪片、放映各要一晚。");
      notes.push(p.rehearsing ? "本次重温不影响主线存档。" :
        p.memoryOnly ? "重走往年会重置本页后续进度。" : "重走往年会覆盖后续进度。");
      setText($("save-note"), notes.filter(Boolean).join(" "));
      setHidden($("save-note"), false);
      button(tonight, () => retry(2), "retry-tonight");
    }
    const label = from === 2 ? tonight : `从${errands[from].where}${p.rehearsing ? "重温" : "重走"}`;
    button(label, () => retry(from), "restart-night");
  } else if (end)button("重走老屋", () => start("load"), "again");
  if (paused) button(heldFilm ? "接着看" : "接着走", () => start("resume"), "resume");
  else if (!end && p.saved) button("继续", () => start("load"), "load");
  const firstNight = !end && !paused && !p.saved && !p.rehearsing;
  if (firstNight) button("入  夜", () => start("new"), "start-btn");
  if (!end && !paused) button(p.saved ? "重温三次相亲" : "从露台开始", () => {
    if (!openDisplay()) return;
    sound.start(); sound.resetScene(); p.startDates(nightAt(1)); menu(); lock(); draw(); pace.reset();
  }, "dates-btn");
  if (!end && !paused && preview) {
    button("从二十八岁开始", () => visitChapter(1, true), "years-btn");
    button("试映 · 最后一位", () => visitChapter(2, false, true), "cut-btn");
    button("从留底开始", () => visitChapter(darkroomStop), "lab-btn");
    if (unlocked) button("从电梯开始", () => start("walk"), "walk-btn");
  }
  if (p.rehearsing) {
    button(p.visitsOnly ? "从二十八岁再来" : "重走这一段", () => (p.shortcut ? start(p.shortcut) : visitChapter(p.replayIndex, p.visitsOnly, p.screeningCut)), "restart-chapter");
    button("回到标题", backToTitle, "leave-replay");
  } else if (!firstNight && !p.otherSave) button(
    end ? "重新入夜" : paused || p.saved ? "从头开始" : "入  夜",
    () => newNight.ask(p.saved),
    "start-btn",
  );
  if (!paused && !end) {
    if (p.legacy) button("继续旧档", () => start("legacy"), "legacy-btn");
    if (!preview && unlocked) button("从电梯开始", () => start("walk"), "walk-btn");
    if (!preview && unlocked) button("从老街开始", () => start("city"), "city-btn");
  }
  if (!p.rehearsing && (paused || end)) button("回到标题", backToTitle, "to-title");
  if (!locked || (p.replayIndex >= 0 && p.river)) button("选章节", desk.show, "chapter-btn");
  if (!end && unlocked) button("林雨的衣橱", openMirror, "open-mirror");
  if (end) button("重看结局", () => {
    if (early) p.story.hours.rerun(p);
    else p.echoes.meal.replay(p);
    menu();
    draw();
  }, "replay-film");
  if (p.mode === "menu") {
    actions = document.createElement("div");
    actions.id = "display-settings";
    actions.setAttribute("role", "group");
    actions.setAttribute("aria-label", "画面和声音");
    nav.append(actions);
  }
  lightButton();
  button(muted ? "开声音" : "静音", () => {
    muted = sound.toggle();
    menu();
  });
}
function lock() {
  if (
    p.mode !== "play" ||
    inFilm() ||
    altHeld ||
    requesting ||
    document.pointerLockElement === canvas
  ) return;
  canvas.focus({ preventScroll: true });
  requesting = true;
  requestRelativeMouse(canvas, () => p.mode === "play" && !altHeld && !document.hidden)
    .catch(() => { requesting = false; });
}
// The title can remain open while a second tab advances or starts over.
// Recheck on focus and before a destructive click, even if delivery of
// the storage event was delayed (for example by the back/forward cache).
function checkBookmark() {
  if (!p.syncSave()) return false;
  if (newNight.open) newNight.cancel();
  if (p.mode === "menu" || p.mode === "pause" || (p.mode === "end" && !inFilm() && !p.extra)) menu();
  else if (p.mode === "play") p.flash(p.saveNotice, 6);
  return true;
}
function start(kind: string) {
  if (kind === "new" && (checkBookmark() || p.otherSave)) return;
  if (!openDisplay(kind === "new")) return;
  sound.start();
  if (kind === "resume") p.mode = "play";
  else {
    sound.resetScene(true);
    clearCrossing();
    p.begin(kind === "load", kind === "city" || kind === "walk", kind === "legacy", kind === "walk");
  }
  menu();
  lock();
}
function pause() {
  if (p.story.hours.inside) p.story.hours.release();
  p.years?.release();
  p.echoes.meal.saturday.release();
  // Standing up after a manual pause can expose someone hiding behind a
  // low counter. Keep only the stance key. Keyup, blur and hidden tabs
  // still clear it, and movement or a held choice must start afresh.
  const hiding = !background && !document.hidden && p.story.open && p.low;
  for (const key of p.keys) {
    if (hiding && (key === "KeyC" || key === "ControlLeft")) continue;
    p.keys.delete(key);
  }
  rightHeld = false;
  altHeld = false;
  relock = false;
  altRelease = false;
  p.listening = false;
  if (p.mode === "play") {
    p.mode = "pause";
    menu();
  }
}
// At the first blink the eyelids cover nearly the entire screen. Keep
// that first batch small while shaders and textures become resident.
// The HUD, camera and the chosen colour treatment remain at full quality.
const firstLightScale = 0.55;
function sceneScale() {
  return p.mode === "play" && !p.extra && p.story.chapter === "feast" && p.story.wake < 0.36
    ? firstLightScale : pace.renderScale;
}
let bufferScale = 1;
let pendingResize = false;
let sizedWidth = 0;
let sizedHeight = 0;
function resize(target = renderer, view = optics, requested = sceneScale()) {
  if (!target) return false;
  bufferScale = requested;
  const w = Math.max(1, window.innerWidth);
  const h = Math.max(1, window.innerHeight);
  const pixels = view.quality === "light" ? 921600 : view.quality === "balanced" ? 1557504 : 2488320;
  const base = Math.min(devicePixelRatio, 1.35, Math.sqrt(pixels / w / h));
  // Leave the DOM, camera, mouse motion and the player's quality choice
  // untouched. Avoid reducing already small views below 768 × 432 pixels.
  const scale = Math.min(base, Math.max(bufferScale * base, Math.sqrt(331776 / w / h)));
  const ratio = Math.max(scale, 1 / w, 1 / h);
  const changed = target !== renderer || w !== sizedWidth || h !== sizedHeight || ratio !== target.getPixelRatio();
  if (changed) {
    target.setDrawingBufferSize(w, h, ratio);
    sizedWidth = w;
    sizedHeight = h;
    p.viewAspect = w / h;
    camera.aspect = p.viewAspect;
    camera.updateProjectionMatrix();
  }
  // A quality change may affect the passes even at the same resolution.
  view.resize();
  return changed;
}
function fitVisibleView() {
  if (!pendingResize || document.hidden || background || displayLost) return;
  pendingResize = false;
  // A resize clears the canvas. Repaint a stopped scene once, using the
  // final viewport size, even if focus and visibility came back separately.
  if (resize() && (p.mode === "pause" || p.mode === "end" || wardrobe.open)) draw();
}
const placed: { x: number; y: number; half: number; flank: number; count: number; el: HTMLElement }[] = [];
function placeMarker(
  i: number,
  q: Point,
  elevation: number,
  title: string,
  detail: string,
  color: string,
  spareCentre = false,
) {
  const el = marks[i];
  const pt = vec(q.x, elevation, q.z).project(camera);
  const sin = Math.sin(p.yaw);
  const cos = Math.cos(p.yaw);
  const dx = q.x - p.x;
  const dz = q.z - p.z;
  const lead = dx * sin + dz * cos;
  const side = dz * sin - dx * cos;
  const edge = lead < 0.3 || Math.abs(pt.x) > 0.89;
  // The closest feet on each side are reported first. A crowd behind
  // the same shoulder should never cover the way out.
  const flank = edge && title === "!" ? (side > 0 ? 1 : -1) : 0;
  if (flank) {
    const group = placed.find(pin => pin.flank === flank);
    if (group) {
      group.el.firstChild!.nodeValue = `×${++group.count}`;
      return;
    }
  }
  const w = window.innerWidth;
  const h = window.innerHeight;
  const half = 7 + Math.max(20, Array.from(detail).reduce((sum, c) => sum + (c.charCodeAt(0) > 255 ? 6 : 3.5), edge ? 10 : 0));
  const margin = Math.max(half, w * 0.07);
  // Labels on a pad behind a delayed walker otherwise cover its back.
  const pointX = spareCentre && Math.abs(pt.x) < 0.28 ? (pt.x < 0 ? -0.28 : 0.28) : pt.x;
  const x = edge ? (side > 0 ? w - margin : margin) : clamp((0.5 + 0.5 * pointX) * w, half, w - half);
  const top = Math.max(40, 0.1 * h);
  // A pin has a second line below the 40px circle. Keep that entire
  // footprint above the voice and action strip, even on a short window.
  const voice = !$("subtitle").hidden;
  const reserve = voice ? Math.max(p.traceTime > 0 ? 224 : 188, h * 0.17 + 110) : 123;
  const bottom = Math.max(top, Math.min(0.76 * h, h - reserve));
  // Keep both lines of a danger pin above a face at any distance.
  // The projected elevation is the crown, not the centre of the pin.
  const lift = title === "!" ? 48 : 0;
  const anchor = edge ? 0.44 * h : clamp((0.5 - 0.5 * pt.y) * h - lift, top, bottom);
  const rows = placed.filter(other => Math.abs(other.x - x) < other.half + half);
  const candidates = [anchor, top, bottom, ...rows.flatMap(other => [other.y + 67, other.y - 67])];
  const y = candidates.filter(v => v >= top && v <= bottom &&
      !rows.some(other => Math.abs(other.y - v) < 66))
    .sort((a, b) => Math.abs(a - anchor) - Math.abs(b - anchor))[0];
  if (y == null) return;
  placed.push({ x, y, half, flank, count: 1, el });
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  setHidden(el, false);
  el.style.color = color;
  const html = `${title}<small>${edge ? (side > 0 ? "  › " : " ‹  ") : ""}${
    detail
  }</small>`;
  if (el.innerHTML !== html) el.innerHTML = html;
}
function hud() {
  $("game").classList.toggle("hold-mouse", p.keys.has("MouseLeft"));
  $("game").classList.toggle("hold-e", p.keys.has("KeyE"));
  if (p.story.city) { setHidden($("dates"), true); setHidden($("hours"), true); }
  placed.length = 0;
  streetSeason(p);
  subtitles(p);
  saturdayHud(p);
  if (p.echoes.meal.saturday.open) return;
  if (!p.pair) setHidden($("walk"), true);
  const cmd = $("cmd");
  if (!p.story.city) {
    setHidden(cmd, false);
    coins.forEach((el, i) => { el.style.background = p.ammo[i] > 0 ? "#26252086" : "#edd495" });
    dreamHUD(p, placeMarker);
    return;
  }
  const n = p.nearby;
  const usingHands = p.together && (p.walk.sitDown || p.walk.framing || (p.walk.photo === "caught" && !p.story.phone));
  const target = usingHands ? null : p.coinTarget();
  $("aimer").classList.toggle("lock", !!target);
  $("veil").classList.toggle(
    "dim",
    p.z > 72.96 && p.z < 77.13 && !!p.lightsOut,
  );
  const morning = p.z >= 165.91;
  const hints = {
    help: "",
    info: "",
    watching: false,
    trace: p.traceTime > 0 ? p.trace : "",
    hideCommand: usingHands,
    hideMoney: morning,
    hideAimer: morning && !n,
  };
  hints.help =
    inLobby(p.x, p.z) ? p.z < -0.54 ? "" : p.story.landing.hold > 0 ? "" : "Shift 跑动或掷币点亮声控灯" :
    p.story.time < 10 && p.stage === 0 && p.z < 4.1 && !doors[0].open
      ? "鼠标环视  ·  WASD 移动  ·  E 开门"
      : p.z > 4.2 && p.story.time < 17 && !gates[0].open && !p.listening
        ? "按住 Q 侧耳  ·  左键掷币  ·  跑动也会响"
        : "";
  coins.forEach((el, i) => {
    el.style.background = p.ammo[i] > 0 ? "#26252086" : "#edd495";
  });
  const h = p.hunter;
  const area = p.region;
  const active = p.pair ? [] : lamps.filter((l) => l.group === area);
  const lit = active.filter((l) => l.time > 0);
  hints.info =
    p.z > 4 && gates[area] && !gates[area].open && (lit.length || p.listening)
      ? active
          .map((l) => l.name + (l.time > 0 ? ` ${Math.ceil(l.time)}″` : " ○"))
          .join("     ")
      : "";
  if (area === 2 && p.z > 49 && !gates[2].open) {
    if (p.listening || p.pressure.some(Boolean)) hints.info =
        `双人同行   ${p.pressure.filter(Boolean).length} / 2`;
    if (p.guided) plates.forEach((l, i) => placeMarker(
          lamps.length + i,
          l,
          ground(l.z) + 0.33,
          "足",
          `${Math.round(dist(l, p))} m`,
          p.pressure[i] ? "#96fbe6" : "#ffce91",
        ),);
  }
  if (p.guided && area < 3 && gates[area].open && p.z < gates[area].z) {
    const g = gates[area];
    placeMarker(0, g, ground(g.z) + 1.92, "↓", g.name, "#98ffe1");
  }
  if (p.guided && (area === 0 || area === 1)) {
    decoys.forEach((v, i) => {
      if (
        dist(v, p) < 8.3 &&
        Math.cos(p.yaw - Math.atan2(v.x - p.x, v.z - p.z)) > 0.67 &&
        visible(p, v, 0.01, 1.25)
      ) placeMarker(
          lamps.length + plates.length + 1 + i,
          v,
          ground(v.z) + v.height,
          "响",
          v.name,
          "#80dbe3",
        );
    });
  }
  if (area === 4) {
    const e = p.echoes;
    if (p.listening || e.flash > 0) hints.info = `挂牌  ${prices[e.phase]} 万`;
    if (p.guided && p.x < 18) bells.forEach((b, i) => placeMarker(
          i,
          b,
          ground(b.z) + 1.54,
          "铃",
          i === 3 ? "148" : "178 ⇄ 162",
          "#ffdf9c",
        ),);
  }
  if (area === 5 || area === 6) {
    const room = area - 5;
    const pads = shifts[room];
    const state = p.echoes;
    hints.watching = p.guided && state.tracks.watching(p);
    if (!state.open[room]) {
      const timing = p.guided || state.atPad.some(t => t > 0) || state.occupied.some(Boolean);
      hints.info = timing ? shiftDisplay[room]
        .map(i => {
          const pad = pads[i];
          const times = p.side.occupies(room, i) ? [] : state.arrivals(pad, p.clock, room + 1);
          const next = times.length
            ? `  ${times.map((t) => `${t.toFixed(1)}″`).join(" / ")}`
            : "";
          return `${pad.name} ${state.occupied[i] ? "●" : "○"}${next}`;
        })
        .join("     ") : "";
      if (p.guided || Math.max(...state.atPad) > 0.35) hints.help = room
          ? "脚步回放    −6 秒  /  −12 秒"
          : "脚步回放    −6 秒";
      if (p.guided && Math.abs(p.x) < 15) pads.forEach((b, i) => placeMarker(
            i,
            b,
            ground(b.z) + 0.46,
            state.occupied[i] ? "●" : "○",
            b.name,
            state.occupied[i] ? "#9fffc8" : "#ffda89",
            hints.watching,
          ),);
    } else if (p.guided) placeMarker(0, panels[room + 5], -5.53, "↓", "出口", "#9fffc8");
  }
  if (morning) {
    const { arrived, meal } = p.echoes;
    const showMorning = p.guided && meal.available(p);
    if (showMorning && !meal.saturday.sent) {
      const spot = casePlace(arrived);
      placeMarker(1, spot, -6.01, "◇", "放映票", "#ffd59b");
    }
    if (showMorning && !meal.answered) {
      const phone = meal.served > 0;
      const position = phone ? phonePlace(arrived) : tablePlace(arrived);
      // Quiet, optional invitation on the way to the window. Keep the
      // ordinary exit open even if the player never answers the phone.
      placeMarker(0, position, -6.01, "◇", phone ? "妈的语音" : "碗筷", phone ? "#bce7c4" : "#f7cf98");
    }
  }
  if (area === 7 && p.echoes.arrived < 0) {
    if (p.z > 146) hints.help = p.echoes.meal.doorHelp(p);
    const { listening } = p.echoes.meal;
    if (!n && (listening || p.echoes.doors.some(time => time > 0))) hints.hideCommand = true;
    if (p.guided && !listening) exits.forEach((b, i) => {
      placeMarker(i, b, -5.54, "门", b.place, "#fbd79b");
    });
  }
  if (area === 7 && p.z < 165.9 && p.echoes.doors.some((t) => t > 0)) hints.info = exits
      .map((d, i) => (p.echoes.doors[i] > 0
          ? `${d.place} ${Math.ceil(p.echoes.doors[i])}″`
          : ""),)
      .join("  ");
  if (area === 3 && p.stage >= 3 && p.z < 78 && !p.walk.framing && !p.story.phone) {
    hints.info = p.lineRide.info(p);
    if (!n || p.z >= boardingDoor.z) {
      if (p.listening) hints.help = p.lineRide.help(p);
      if (p.guided && p.z < boardingDoor.z) placeMarker(0, boardingDoor, -5.53, "↓", "上车", "#98ffe1");
    }
  }
  lamps.forEach((l, i) => {
    if (!p.pair && p.guided && l.group === area && !gates[l.group].open) placeMarker(
        i,
        l,
        ground(l.z) + 1.38,
        l.name,
        `${Math.round(dist(l, p))} m`,
        l.time > 0 ? "#b9ffce" : "#ffe3a1",
      );
  });
  if (
    h.present(area) &&
    h.grace <= 0 &&
    (p.listening || (h.foot > 0 && p.warning > 0.12))
  ) {
    placeMarker(
      lamps.length + plates.length,
      h,
      ground(h.z) + 2.21,
      "!",
      `${Math.round(dist(h, p))} m`,
      "#ff8665",
    );
  }
  if (p.story.landing.photo > 0.1) {
    hints.hideAimer = true;
    hints.hideCommand = true;
    hints.help = "E 收好照片";
  }
  if (p.pair) walkHUD(p, placeMarker, n, !!target, hints);
  extraHUD(p, (...args) => placeMarker(marks.length - 1, ...args), hints);
  setHidden($("money"), hints.hideMoney);
  setHidden($("aimer"), hints.hideAimer);
  // Keep the coin strip in the DOM while the red frame calls for cover.
  // Its space anchors the captions and keeps the coin meter from flashing.
  setHidden(cmd, !!(p.together && !n && target && p.walk.duckNow));
  if (hints.hideCommand || (morning && !n)) controls(cmd, "");
  else if (n) {
    const both = morning ? n.kind === "tickets" : n.kind === "extra" && "activity" in n && n.activity === "portrait";
    controls(cmd, both ? keyAction(n.label, "左键", "E") : keyAction(n.label, "E"));
  } else if (area === 7 && p.echoes.arrived < 0 && p.echoes.meal.looking >= 0 && !p.listening) {
    const listen = { ...keyAction("侧耳", "Q"), hold: true };
    if (target) controls(cmd, keyAction("叩门", "左键"), listen);
    else controls(cmd, listen);
  } else if (target) {
    const label = decoys[target.index - 20]?.name || lamps[target.index]?.name ||
      (area === 4 ? "敲铃" : area === 7 ? "叩门" : "踏板");
    controls(cmd, keyAction(`掷币 · ${label}`, "左键"));
  } else controls(cmd, "");
  setText($("trace"), hints.trace);
  setText($("help"), p.traceTime > 0 ? "" : hints.help);
  setText($("info"), hints.info);
  const stir = p.walk.seated * p.walk.tea.threat;
  $("veil").style.setProperty("--danger", String(stir ? stir * 0.97 : p.warning * 0.85));
}
function draw() {
  if (displayLost) return;
  lightEdge.clear();
  if (wardrobe.open) { wardrobe.paint(); return }
  if (p.mode === "menu" || !ready()) return;
  if (p.lab) {
    prepareAlbum();
    pictures.sync(p.walk.story.print);
    darkroom ??= filmRoom(p, p.lab);
    darkroom.paint(p, lightEdge);
    optics.paint(p, darkroom.scene, darkroom.camera);
    if (p.mode === "play") {
      filmHUD(p, p.lab);
      // The direct shortcut has no city in memory. Do not assemble it
      // under someone's mouse while they are developing a photograph.
      if (!worlds.ready(p) && (p.lab.leaving || p.lab.near(p) === "door")) worlds.returnTrip(p);
    }
    sound.update();
    return;
  }
  if (p.years) {
    // The second train is the break between the two halves of the city.
    // The next stop still uses this map, but none of the earlier streets.
    if (p.years.year === 1 && p.stage === 4) worlds.rest(p);
    if (p.years.travel || p.years.trainBack) {
      carriage ??= rideHome();
      const ride = carriage(p.years);
      optics.paint(p, ride.scene, ride.camera);
      if (p.mode === "play" && p.years.trainBack) worlds.returnTrip(p);
      if (p.mode === "play" && p.years.travel > 0.55) {
        family ??= pressureView(optics);
        family.prepare(p, p.years);
      }
    } else {
      family ??= pressureView(optics);
      family.draw(p, p.years, lightEdge);
    }
    pressureHUD(p, p.years, worlds.ready(p));
    sound.update();
    return;
  }
  if (coffee && cafe) {
    cafe(coffee, lightEdge);
    coffeeHud(coffee);
    sound.update();
    return;
  }
  if (p.studio !== null && chapter) {
    chapter.draw(lightEdge);
    studioHud(chapter);
    sound.update();
    return;
  }
  pose();
  eyelids(p);
  const { meal } = p.echoes;
  const approach = p.echoes.arrived >= 0 && !meal.reconciled ? ramp((p.z - familyDoor + 0.97) / 0.97) : 0;
  const morning = meal.returned >= 0 ? 1 - ramp((p.clock - meal.returned) / 1.07) : 0;
  const exposure = p.goingToLab && p.echoes.open[0] ? ramp((p.z - 127.49) / 1.01) : 0;
  const cut = Math.max(cutStrength(p), approach, morning, exposure, ramp(returnLight / 0.74));
  setHidden($("warm-cut"), !cut);
  if (cut)$("warm-cut").style.opacity = String(cut);
  sound.update();
  if (p.mode === "play") {
    hud();
    // Update positions in place. Only hide markers that left the view.
    for (const mark of marks) {
      if (!mark.hidden && !placed.some(pin => pin.el === mark)) mark.hidden = true;
    }
  }
  touchLight(lightEdge, p, camera);
  optics.paint(p);
}
function pose() {
  const bob = 0.026 * Math.sin(p.stride * 5.54) * p.walking;
  const s = p.story;
  if (world !== s.district) {
    world = s.district;

    realtime.forEach(light => light.set(0, -45, 0, 0));
    renderer.shadowMap.needsUpdate = true;
    camera.far = s.city ? 33 : s.indoors ? 40 : 53;
  }
  const rise = s.rising;
  const stagger = s.falling;
  const sink = ramp((stagger - 0.56) / 1.04);
  const dizzy = ramp(stagger / 0.67) * (1 - ramp((stagger - 1.12) / 0.79));
  camera.position.set(p.x, p.y + bob, p.z);
  // The phone extends in front of the player as they look down. Aim is
  // relative to their own heading, which is never modified by the shot.
  const over = p.walk.closeup;
  if (over) {
    camera.position.x += over * (0.767 * Math.sin(p.yaw) - 0.231 * Math.cos(p.yaw));
    camera.position.z += over * (0.767 * Math.cos(p.yaw) + 0.231 * Math.sin(p.yaw));
    camera.position.y += over * (ground(p.z) + 1.16 - p.y);
  }
  if (p.walk.seated) camera.position.lerp(vec(p.walk.chair.x, ground(p.z) + 1.247, p.walk.chair.z), ramp(p.walk.seated));
  if (rise)camera.position.lerp(vec(reunionPillow.x, reunionPillow.y, reunionPillow.z), rise);
  if (s.indoors && s.homeLife.seated)camera.position.lerp(vec(100, 1.286, 55.36), s.homeLife.seated);
  if (stagger) {
    // A short stumble, then the knees give way. Keep the eye above the carpet.
    camera.position.z += 0.68 * (1 - Math.exp(-stagger * 3.4));
    camera.position.x += 0.087 * dizzy * Math.sin(stagger * 4.1);
    camera.position.y = T.MathUtils.lerp(camera.position.y, 0.68, sink);
  }
  camera.rotation.set(
    p.pitch - over * 0.675 + rise * 0.195 - sink * 0.32 + dizzy * 0.04 * Math.sin(stagger * 5),
    p.yaw + pi,
    p.walking * 0.005 * Math.sin(p.stride * 2.7) - rise * 0.1 + sink * 0.071 + dizzy * 0.048 * Math.sin(stagger * 4.2),
    "YXZ"
  );
  camera.fov = 70 - over * 8 - p.focus * 9 + p.rush * 3 + dizzy * 3.2;
  if (s.chapter === "date" && !s.chase) camera.fov -= 13 * s.before.lens;
  camera.fov -= 11 * ramp(p.walk.seated) * ramp((p.pitch + 0.6) * 2.28);
  if (s.hours.end)hoursCamera(p, camera);
  if (p.mode === "end" && !s.hours.end) p.echoes.meal.direct(p, camera);
  else if (p.echoes.arrived >= 0) leanToTable(p, camera);
  if (inFilm()) {
    // The earlier films use the phone and subtitles already in the scene.
    const line = s.hours.end ? "" : p.echoes.meal.caption(p);
    $("film-sub").textContent = line;
    $("film-sub").hidden = !line;
  }
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  const fog = scene.fog as T.FogExp2;
  fog.density = s.city ? 0.044 : s.indoors ? 0.034 : 0.023 + s.shade * 0.006;
  fog.color.setHex(s.city ? 0x142329 : s.indoors ? 0x152428 : s.kind ? 0x414343 : 0x16252d);
  if (s.shade > 0)fog.color.lerp(new T.Color(0x32111e), s.shade);
  setTime(p.clock);
  setMood(s.shade, s.flash, p.together ? (p.walk.seated * 0.92 + p.walk.press * 1.24) : s.kind ? s.cover : s.indoors && p.z > 50 ? 0.34 : 0);
  pictures.sync(p.pair ? p.walk.story.print : undefined);
  worlds.draw(p);
  project(p);
  hands ??= firstPerson(camera);
  hands(p);
}
function advance(sec: number, fixed = false) {
  if (displayLost) return;
  if (bufferScale !== sceneScale()) resize();
  if (wardrobe.open) { wardrobe.paint(sec); return }
  if (p.mode === "menu") return;
  if (!sound.waiting()) startSurfaces();
  if (!built()) {
    if (fixed)worlds.finish(p);
    else {
      if (!hands) { hands = firstPerson(camera); return; }
      // During the invitation several tiny assembly steps may fit one
      // frame. Upload batches still get a frame each, even on a fast GPU.
      const sliceStart = performance.now();
      let fraction = worlds.step(p);
      while (leavingLab && fraction < 0.9 && !built() && performance.now() - sliceStart < 4) fraction = worlds.step(p);
      if (!ready()) {
        if (leavingLab && darkroom) {
          leavingLab += sec;
          $("lab-light").style.opacity = String(darkroom.cross(leavingLab, fraction));
          optics.paint(p, darkroom.scene, darkroom.camera);
        } else if (leavingHome && carriage) {
          // Late checkpoints may not even have a platform in memory yet.
          // Keep the view moving while the map streams in, without moving
          // the player or advancing a single line in the next chapter.
          leavingHome.coast += sec;
          const ride = carriage(leavingHome.ride, leavingHome.coast);
          optics.paint(p, ride.scene, ride.camera);
          $("year-fade").style.setProperty("--wash", String(ramp((fraction - 0.925) / 0.075)));
        } else card(fraction);
        return;
      }
      sec = 0;
    }
  }
  if (!ready()) {
    card(0.96);
    return;
  }
  startSurfaces();
  // Release the card before showing the prepared scene.
  if (leavingHome || leavingLab) {
    menu();
    pace.reset();
  } else if (!$("threshold").hidden) {
    card(1);
    sec = fixed ? sec : 0;
    pace.reset();
  }
  const before = p.mode;
  const previousVisit = p.years;
  const previousLab = p.lab;
  const rolling = inFilm();
  while (sec > 1e-7) {
    const dt = Math.min(1 / 60, sec);
    const visit = p.years;
    const inLab = p.lab;
    if (coffee) coffee.tick(dt);
    else if (p.studio !== null && chapter) chapter.tick(dt);
    else if (p.mode === "end" && p.years) p.years.advanceFilm(dt);
    else if (p.mode === "end" && !p.story.hours.end) p.echoes.meal.advance(p, dt);
    else p.tick(dt);
    // Preview only. Cut on the lift doors, never abbreviate a regular replay.
    if (p.screeningCut && p.story.city) {
      const next = nightAt(darkroomStop);
      next.homecoming = replayHomecoming(p.saved);
      worlds.rest(p);
      sound.resetScene();
      p.revisit(darkroomStop, next);
      p.flash("后来在车站，我们拍过一张。说好了，不发群里。", 4.2);
    }
    if (returnLight) returnLight = Math.max(0, returnLight - dt);
    const back = visit?.closing && visit.year < 2 && !p.years && p.mode === "play";
    if (back || (inLab && !p.lab)) returnLight = 0.74;
    if (!built()) {
      if (fixed)worlds.finish(p);
      else {
        if (inLab && !p.lab && darkroom) {
          leavingLab = 0.001;
          $("lab-time").style.opacity = "0";
          $("lab-light").style.opacity = "1";
          return;
        }
        if (back && visit.trainBack && carriage) {
          leavingHome = { ride: visit, coast: 0 };
          $("year-forward").hidden = true;
          return;
        }
        if (previousVisit !== p.years || previousLab !== p.lab || p.mode !== before) menu();
        card(0);
        return;
      }
    }
    sec -= dt;
  }
  if (p.mode !== before || rolling !== inFilm() || previousVisit !== p.years || previousLab !== p.lab) menu();
  draw();
}
const keys = (e: KeyboardEvent) => {
  if (desk.open || newNight.open || e.defaultPrevented) return;
  if (wardrobe.open) { wardrobe.key(e); return }
  if (inFilm() && e.code === "KeyM") {
    e.preventDefault();
    if (!e.repeat) {
      muted = sound.toggle();
      sound.update();
    }
    return;
  }
  if (inFilm() && ["Space", "KeyE", "Enter", "Escape"].includes(e.code)) {
    e.preventDefault();
    if (!e.repeat) skipFilm();
    return;
  }
  const { saturday } = p.echoes.meal;
  if (p.mode === "play" && saturday.open && (e.code === "Tab" || e.code === "KeyS")) {
    e.preventDefault();
    if (!e.repeat) saturday.putDown(p);
    return;
  }
  if (p.mode === "play" && p.years?.ledger && (e.code === "Escape" || e.code === "Tab")) {
    e.preventDefault();
    if (!e.repeat) p.years.putAway();
    return;
  }
  if (e.code === "Escape" || e.code === "KeyP") {
    if (!e.repeat) pause();
    return;
  }
  if (e.code === "KeyF") {
    if (e.repeat) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => {});
    return;
  }
  if (p.mode !== "play") return;
  e.preventDefault();
  if (e.repeat) return;
  if (e.key === "Alt") {
    altHeld = true;
    canvas.style.cursor = "auto";
    altRelease = document.pointerLockElement === canvas;
    if (altRelease) document.exitPointerLock();
    return;
  }
  if (e.code === "KeyM") {
    muted = sound.toggle();
    const message = muted ? "静音" : "声音已开";
    if (coffee) coffee.notice(message, 1);
    else if (p.studio !== null && chapter) chapter.notice(message, 1);
    else p.flash(message, 1);
    // No ordinary scene update runs during the last frames of a crossing.
    if (!ready()) sound.update();
    return;
  }
  if (saturday.open) {
    if (e.code === "KeyA" || e.code === "ArrowLeft") saturday.choose(p, 1);
    if (e.code === "KeyD" || e.code === "ArrowRight") saturday.choose(p, 2);
    if (e.code === "KeyE" || e.code === "Space") {
      pressChoice(e.code);
    }
    return;
  }
  if (p.lab) {
    if (e.code === "KeyQ") p.listening = true;
    if (e.code === "Tab") p.lab.back(p);
    if (e.code === "KeyE" || e.code === "Space") p.lab.use(p);
    p.keys.add(e.code);
    return;
  }
  if (p.years) {
    if (p.years.travel) return;
    if (p.years.closing && e.code === "Space") {
      p.years.skipping = 0.001;
      p.keys.add(e.code);
      return;
    }
    if (p.years.ledger) {
      if (e.code === "KeyA" || e.code === "ArrowLeft") p.years.turn(-1);
      if (e.code === "KeyD" || e.code === "ArrowRight") p.years.turn(1);
      if (e.code === "KeyE" || e.code === "Space") {
        pressChoice(e.code);
      }
      return;
    }
    if (e.code === "KeyQ") p.listening = true;
    if (e.code === "KeyE" || e.code === "Space") pressChoice(e.code);
    else p.keys.add(e.code);
    return;
  }
  if (coffee) {
    if (e.code === "KeyE" || (e.code === "Space" && coffee.stage !== 2)) coffee.use();
    if (e.code === "KeyQ")p.listening = true;
    p.keys.add(e.code);
    return;
  }
  if (p.studio !== null && chapter) {
    chapter.key(e.code);
    if (e.code === "KeyE") chapter.use();
    if (e.code === "Space") chapter.expose();
    if (e.code === "KeyQ") p.listening = true;
    p.keys.add(e.code);
    return;
  }
  if (!ready() || p.walk.alarm) return;
  if (p.story.chapter === "date" && p.story.before.looking && e.code === "Tab") {
    p.story.before.putAway(p);
    return;
  }
  if (p.story.hours.end) return;
  if (e.code === "Tab") { if (p.walk.framing) p.walk.framing = false; else p.story.togglePhone(p) }
  if (p.story.phone && e.code === "KeyT") { p.story.switchInbox(p); return }
  if (p.story.phone && (e.code === "PageUp" || e.code === "PageDown")) {
    p.story.scroll(e.code === "PageUp" ? 1 : -1, p);
    return;
  }
  if (p.story.phone && (e.code === "KeyE" || e.code === "Space")) {
    if (e.code === "Space" && p.canShield && p.walk.filming && p.walk.canLower) {
      p.story.togglePhone(p);
      p.walk.hide(p);
    }
    return;
  }
  if (e.code === "KeyG" && p.story.phone && p.pair && p.walk.album === 2 && p.walk.story.photo) pictures.download();
  if (e.code === "KeyR")p.story.replay(p);
  if (e.code === "KeyE") p.use();
  if (e.code === "Space") { if (p.canShield) p.walk.hide(p); else p.toss() }
  if (e.code === "KeyQ") p.listening = true;
  p.keys.add(e.code);
};
window.addEventListener("keydown", keys);
window.addEventListener("wheel", e => {
  if (e.ctrlKey || e.metaKey || e.defaultPrevented) return;
  if (p.mode === "play" && p.echoes.meal.saturday.open && e.deltaY) {
    p.echoes.meal.saturday.choose(p, e.deltaY < 0 ? 1 : 2);
    e.preventDefault();
    return;
  }
  if (p.years) {
    if (p.mode === "play" && p.years.ledger) {
      e.preventDefault();
      p.years.turn(e.deltaY);
    }
    return;
  }
  if (!p.extra && p.mode === "play" && !p.story.phone) {
    const units = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1;
    if (p.story.hours.credit) { p.story.hours.wind(e.deltaY * units * 0.0038); return; }
    if (p.story.chapter === "date" && p.story.before.turning) { p.story.before.wind(e.deltaY * units * 0.00054); return; }
  }
  if (!p.extra && p.mode === "play" && p.story.phone && e.deltaY !== 0) {
    p.story.scroll(-Math.sign(e.deltaY), p);
    e.preventDefault();
  }
}, { passive: false });
// Holding a key to pick up the tickets (or the phone) is not consent
// to send them. Only presses made during this particular hold can sustain
// it. A deliberate handover between E and the mouse still works.
function pressChoice(code = "MouseLeft") {
  const { saturday } = p.echoes.meal;
  if (!p.years?.holding && !saturday.sending) {
    p.keys.delete("KeyE");
    p.keys.delete("Space");
    p.keys.delete("MouseLeft");
  }
  p.keys.add(code);
  if (p.years) p.years.beginPress();
  else saturday.press();
}
function releaseIfIdle() {
  if (p.keys.has("KeyE") || p.keys.has("Space") || p.keys.has("MouseLeft")) return;
  if (p.story.hours.inside) p.story.hours.release();
  p.years?.release();
  p.echoes.meal.saturday.release();
}
window.addEventListener("keyup", (e) => {
  p.keys.delete(e.code);
  if (e.code === "KeyE" || e.code === "Space") releaseIfIdle();
  if (e.key === "Alt" && altHeld) {
    altHeld = false;
    canvas.style.cursor = "none";
    if (altRelease) relock = true;
    else lock();
  }
  if (e.code === "KeyQ") p.listening = p.mode === "play" && rightHeld;
});
function loseDisplay(event:Event) {
  event.preventDefault();
  displayLost = true;
  pause();
  if (document.pointerLockElement === canvas) document.exitPointerLock();
  $("display-lost").hidden = false;
  sound.update();
  pace.sync();
}
function restoreDisplay() {
  if (!displayLost || renderer.getContext().isContextLost()) return;
  displayLost = false;
  $("display-lost").hidden = true;
  if (displayIssue) displayMessage("");
  renderer.shadowMap.needsUpdate = true;
  sizedWidth = 0;
  resize();
  pendingResize = false;
  draw();
  sound.update();
  pace.reset();
  pace.sync();
}
window.addEventListener("resize", () => {
  pendingResize = true;
  fitVisibleView();
});
window.addEventListener("blur", () => {
  background = true;
  pause();
  // Failures and endings have no pause menu to stop their voice clock.
  if (p.mode === "end" || p.mode === "fail") sound.update();
  pace.sync();
});
window.addEventListener("storage", event => {
  if (event.key === slot || event.key === null) checkBookmark();
});
window.addEventListener("pageshow", event => { if (event.persisted) checkBookmark(); });
window.addEventListener("focus", () => {
  background = false;
  checkBookmark();
  fitVisibleView();
  if (p.mode === "end" || p.mode === "fail") sound.update();
  pace.sync();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
  else fitVisibleView();
  pace.sync();
  sound.update();
});
document.addEventListener("pointerlockerror", () => {
  requesting = false;
});
document.addEventListener("pointerlockchange", () => {
  requesting = false;
  const prior = wasLocked;
  wasLocked = document.pointerLockElement === canvas;
  if (wasLocked && (altHeld || p.mode !== "play")) document.exitPointerLock();
  else if (!wasLocked && altRelease) {
    altRelease = false;
    if (relock) {
      relock = false;
      lock();
    }
  } else if (prior && !wasLocked && !altHeld && !inFilm()) pause();
});
document.addEventListener("contextmenu", (e) => e.preventDefault());
document.addEventListener("mousemove", (e) => {
  if (p.mode !== "play" || altHeld || !ready() || p.story.hours.end || p.years?.travel || p.years?.ledger || p.years?.closing) return;
  const { movementX: x, movementY: y } = e;
  if (requesting || altRelease || document.hidden || wasLocked !== (document.pointerLockElement === canvas)) return;
  if (!usableMouseMotion(x, y)) return;
  if (p.echoes.meal.saturday.open) {
    p.echoes.meal.saturday.slide(p, x * clamp(sensitivity, 0.32, 1.5));
    return;
  }
  if (p.lab?.active) {
    p.lab.wind(x * clamp(sensitivity, 0.48, 1.75));
    return;
  }
  if (coffee?.mouse(x, y, sensitivity)) return;
  if (p.studio !== null && chapter?.mouse(x, y, sensitivity)) return;
  // Unlocked movement is intentional for browsers that reject Pointer Lock.
  const scale = 0.00255 * sensitivity * (1 - 0.52 * (p.years?.zoom ?? 0));
  p.yaw -= x * scale;
  p.pitch = clamp(p.pitch - y * scale, -1.38, 1.36);
});
canvas.addEventListener("mousedown", (e) => {
  if (p.mode !== "play" || altHeld || !ready() || inFilm()) return;
  e.preventDefault();
  if (!document.pointerLockElement) lock();
  if (p.years?.travel) return;
  if (p.echoes.meal.saturday.open) {
    if (e.button === 0) pressChoice();
    return;
  }
  if (e.button === 2) {
    rightHeld = true;
    p.listening = true;
  }
  if (e.button === 0) {
    if (p.lab) { p.lab.use(p); return; }
    if (!p.extra && p.story.phone) return;
    if (!p.extra && p.stage === 6 && !p.years) {
      const n = p.nearby;
      if (n?.kind === "extra" && "activity" in n && n.activity === "portrait") { p.use(); return; }
    }
    if (!p.extra && (p.echoes.meal.reconciled || p.story.indoors || p.story.last) && p.nearby) { p.use(); return }
    if (!p.extra && p.story.chapter === "date" && p.story.before.phase === "hello" && p.nearby?.kind === "invitation") {
      // Picking up a ticket must never also push it back, even on a long press.
      p.keys.add("MouseLeft");
      p.use();
      return;
    }
    if (p.years) pressChoice();
    else if (coffee) {
      p.keys.add("MouseLeft");
      coffee.use();
    } else if (p.studio !== null && chapter) chapter.expose();
    else { if (p.story.hours.inside || (p.story.chapter === "date" && p.story.before.phase === "receive")) p.keys.add("MouseLeft"); p.toss(); }
  }
});
window.addEventListener("mouseup", (e) => {
  if (e.button === 0) { p.keys.delete("MouseLeft"); releaseIfIdle(); }
  if (e.button === 2) {
    rightHeld = false;
    p.listening = p.mode === "play" && p.keys.has("KeyQ");
  }
});
const pace = framePace(
  () => !displayLost && !background && (wardrobe.open || p.mode === "play" || p.mode === "fail" || inFilm()),
  advance,
  () => wardrobe.open || (p.mode === "play" && ready()),
);
function beginNight() {
  // Use the existing photographed title until a destination is chosen.
  // A visitor continuing a save need never build the prologue at all.
  menu();
  performance.mark("title ready");
  pace.reset();
  Object.assign(window, {
  render_game_to_text: () => JSON.stringify(
      {
        mode: p.mode,
        replay: p.replayIndex,
        saveNotice: p.saveNotice,
        river: p.river,
        shortcut: p.shortcut,
        desk: desk.index,
        wardrobe: wardrobe.snapshot(),
        coffee: coffee?.snapshot() ?? null,
        studio: p.studio === null ? null : chapter?.snapshot(),
        ready: ready(),
        warmingVoice: sound.waiting(),
        districts: worlds?.loaded() ?? [],
        mouse: { locked: wasLocked, altHeld, sensitivity },
        coordinates:
          "metres. +z down street, +x left at yaw=0. Heading = [sin(yaw),cos(yaw)].",
        player: {
          ...p.pos(),
          y: p.y,
          yaw: p.yaw,
          pitch: p.pitch,
          crouch: p.low,
          running: p.sprint,
          listen: p.listening,
        },
        lab: p.lab?.snapshot(p) ?? null,
        keptPrint: p.keptPrint,
        printGlint: p.side.visit.glint,
        years: p.years?.snapshot() ?? null,
        homecomings: [...p.homecoming.past],
        story: storyState(p),
        walk: p.pair ? {
          ...p.walk.story,
          print: p.walk.story.print?.length ?? 0,
          lockers: p.stage === 1 ? p.walk.lockers.snapshot() : null,
          teaTable: p.walk.tea.snapshot(p),
          framing: p.walk.framing,
          sharingPrint: p.walk.sharingPrint,
          ready: p.walk.ready(p),
          sitting: p.walk.seated,
          lin: p.together ? p.walk.lin : null,
          focus: p.walk.focus,
          lead: p.walk.lead,
          shield: p.walk.shield,
          cooldown: p.walk.cooldown,
          photoKind: p.walk.photo,
          pad: p.walk.pad,
          assisted: p.walk.savedByLin,
          finale: p.walk.finale,
          alarm: p.walk.alarm,
          rewind: p.walk.rewind,
          blocked: p.walk.deflected,
          sheltered: p.walk.sheltered,
          goodbye: p.walk.goodbye,
          wave: p.walk.farewell,
          album: p.story.phone ? p.walk.album : 0,
        } : null,
        location: p.lab ? "西堤暗房 · 留底" : p.years ? p.years.ending ? results[p.years.ending].name : "棉川 · 回家过年" : coffee ? "山茶冰室" : p.studio !== null ? "光记照相馆" : !p.story.city ? placeName(p) : inLobby(p.x, p.z) ? "二楼门厅" :
          p.z < 4
            ? "203"
            : p.z < 16
              ? "环廊"
              : p.z < 22
                ? "楼梯"
                : p.z < 29
                  ? "驿站"
                  : p.z < 45
                    ? "南边二巷"
                    : p.z < 51
                      ? "地铁楼梯"
                      : p.z < 67
                        ? "双人闸"
                        : p.z < 73
                          ? "棠下站台"
                          : p.z < 77
                            ? "末班车"
                            : p.z < 89
                              ? "云岸里"
                              : p.z < 112
                                ? "样板间"
                                : p.z < 128
                                  ? "夜班"
                                  : p.z < 146
                                    ? "婚宴"
                                    : p.z < 166
                                      ? "老屋"
                                      : "清晨",
        stage: p.stage,
        side: p.side.state(),
        phase: p.echoes.phase,
        panel: panels.map((q) => q.slide),
        pressurePads: shifts,
        banquetTables,
        echo: p.echoes.copies,
        echoBars: p.echoes.occupied.map((_, i) => +p.echoes.replayFraction(i, p.clock).toFixed(3)),
        tracks: p.echoes.tracks.prints.length,
        guests: p.echoes.guests,
        occupied: p.echoes.occupied,
        gatesAfter: p.echoes.open,
        exitTimers: p.echoes.doors,
        ending: p.echoes.ending,
        supper: p.echoes.meal.snapshot(),
        arrived: p.echoes.arrived,
        plates,
        pressure: p.pressure,
        gaze: p.gaze,
        train: p.train,
        lineRide: p.lineRide.snapshot(p),
        lightsOut: p.lightsOut,
        exposure: p.exposure,
        rainCover: p.story.showWeather,
        time: p.elapsed,
        items: Array.from(p.items),
        lost: p.lost,
        doors,
        gates,
        lamps,
        ammo: p.ammo,
        decoys: p.decoys,
        dryer: p.dryer,
        stitch: p.stitch,
        inventory: memories.filter((_, i) => !p.items.has(i)),
        aim: p.extra || p.years || p.lab ? null : p.aim(),
        coinArc: p.showCoinArc,
        nearby: p.lab ? p.lab.near(p) : p.years ? p.years.near : coffee ? coffee.near : p.studio === null ? p.nearby : chapter?.near,
        hunter:
          p.hunter.state === "idle"
            ? null
            : { ...p.hunter, present: p.hunter.present(p.region), visible: visible(p, p.hunter) },
        shots: p.shots,
        rings: p.rings,
        trace: p.traceTime > 0 ? p.trace : "",
        muted,
        mix: sound.snapshot(),
        quality: optics?.quality ?? null,
        performance: { ...pace.snapshot(), ...renderer?.info.memory },
        focusLight: lightEdge.state(),
        draws: renderer?.info.render.calls ?? 0,
        triangles: renderer?.info.render.triangles ?? 0,
      },
      (_, v) => (typeof v === "number" ? +v.toFixed(3) : v),
    ),
  advanceTime: (ms: number) => {
    advance(ms / 1000, true);
    pace.reset();
  },
});
  if (preview && p.river && window.location.hash === "#chapters") desk.show();
  if (preview && window.location.hash === "#coffee") $("coffee-btn").focus({ preventScroll: true });
  if (preview && window.location.hash === "#studio") $("studio-btn").focus({ preventScroll: true });
  if (preview && window.location.hash === "#mirror") openMirror();
}
window.setTimeout(beginNight, 8);
