import { bindSensitivity } from "./sensitivity";
import { tablePlace, phonePlace } from "./lastMeal";
import { extraHUD } from "./sideHud";
import { lens } from "./lens";
import { chapters } from "./worlds";
import { reunionPillow } from "./reunionPlan";
import { firstPerson } from "./encounter";
import { ramp } from "./walker";
import { dreamHUD, eyelids, subtitles, placeName, storyState } from "./storyHud";
import { requestRelativeMouse, usableMouseMotion } from "../../../src/lib/relativeMouse";
import * as T from "three";
import { pi, scene, setTime, vec, setMood, realtime } from "./art";
import { projectiles } from "./actors";
import { audio } from "./audio";
import { Play } from "./play";
import {
  clamp,
  inLobby,
  decoys,
  bells,
  panels,
  prices,
  shifts,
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
const renderer = new T.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance",
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
const optics = lens(renderer, camera, scene);
const canvas = renderer.domElement;
document.body.prepend(canvas);
const $ = (id: string) => document.getElementById(id)!;
const sound = audio(p);
p.sound = sound.fx;
const worlds = chapters(camera, renderer);
const ready = () => worlds.ready(p.story.district);
function card(fraction:number) {
  const active = p.mode === "play" && !ready();
  $("threshold").hidden = !active;
  if (!active) return;
  const town = p.story.city;
  $("destination").textContent = town ? "南边二巷" : "汀岸里";
  $("level").textContent = town ? "02" : "03";
  $("crossing").style.transform = `scaleX(${fraction})`;
}
const project = projectiles();
const hands = firstPerson(camera);
scene.add(camera);
let world = -1;
const coins = Array.from(document.querySelectorAll<HTMLElement>("#money i"));
const marks = [...lamps, ...plates, null, ...decoys].map(() => {
  const el = document.createElement("div");
  el.className = "mark";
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
canvas.tabIndex = 0;
canvas.style.outline = "none";
let muted = false;
function menu() {
  if (p.mode !== "play") rightHeld = false;
  sound.update();
  const playing = p.mode === "play";
  const end = p.mode === "end";
  const paused = p.mode === "pause";
  $("game").hidden = !playing;
  card(0);
  $("caught").textContent = p.story.city ? "又回到了原地" : "电话又响了";
  if (!playing)$("lids").hidden = true;
  canvas.style.cursor = playing ? "none" : "auto";
  $("caught").hidden = p.mode !== "fail";
  if (!playing) {
    $("veil").classList.remove("dim");
    $("veil").style.setProperty("--danger", "#0000");
  }
  $("overlay").hidden = playing || p.mode === "fail";
  if (playing || p.mode === "fail") return;
  if (document.pointerLockElement) document.exitPointerLock();
  document.querySelector("h1")!.innerHTML = end
    ? ["交楼日", "再住一年", "慢车南下"][p.echoes.ending]
    : paused
      ? "停一停"
      : "添双筷子<em>又一年</em>";
  $("guide").hidden = end;
  $("stamp").hidden = end;
  $("kicker").textContent = end
    ? "天 亮   /   06 : 42"
    : "广 州   /   除 夕    18 : 17";
  const epilogue = p.echoes.meal.spokeToMom ? [
    "妈问你，靠窗那间能放下缝纫机吗？\n你拿出卷尺。尺子那头，爸替你按住了。",
    "房东回了个「好」。妈发来两张车票。\n你把窗边的衣服挪了挪，腾出两副衣架。",
    "爸在前面拎行李。妈把你的手揣进她大衣的口袋里。\n三个人走得很慢，谁也没催。",
  ] : [
    "钥匙上有三个人的指纹。\n新家唯一亮着的灯，是手机里下个月的还款日。",
    "楼下又来了一车搬家的。窗外有人收衣服。\n你把筷子一双双洗干净，挂在窗边。",
    "车站外，爸把后座的纸箱搬到了脚边。\n你第一次看见他也得把字放大才看得清。",
  ];
  $("desc").textContent = end
    ? `${epilogue[p.echoes.ending]}\n\n随身旧物  ${p.items.size} / ${memories.length}      惊醒  ${
        p.lost
      } 次`
    : paused
      ? "Tab 打开手机，滚轮选语音，R 重听。\nQ 侧耳，空格掷币，方向键转身，Alt 临时放开鼠标。"
      : "“小宁，菜都上齐了。”\n“你今年，还是一个人来吗？”";
  const nav = document.querySelector("nav")!;
  nav.replaceChildren();
  function button(name: string, action: () => void, id = "") {
    const b = document.createElement("button");
    b.textContent = name;
    b.id = id;
    b.onclick = action;
    nav.append(b);
  }
  if (end) button("重走老屋", () => start("load"), "again");
  if (paused) button("接着走", () => start("resume"), "resume");
  else if (!end && p.saved) button("继续", () => start("load"), "load");
  button(
    end ? "重新入夜" : paused || p.saved ? "从头开始" : "入  夜",
    () => start("new"),
    "start-btn",
  );
  if (!paused && !end) {
    if (p.legacy) button("继续旧档", () => start("legacy"), "legacy-btn");
    button("从老街开始", () => start("city"), "city-btn");
  }
  if (paused && optics.supported)button(`画面 ${optics.label}`, () => {
    optics.change();
    resize();
    menu();
    draw();
  }, "quality");
  button(muted ? "开声音" : "静音", () => {
    muted = sound.toggle();
    menu();
  });
}
function lock() {
  if (
    p.mode !== "play" ||
    altHeld ||
    requesting ||
    document.pointerLockElement === canvas
  ) return;
  canvas.focus({ preventScroll: true });
  requesting = true;
  requestRelativeMouse(canvas, () => p.mode === "play" && !altHeld && !document.hidden)
    .catch(() => { requesting = false; });
}
function start(kind: string) {
  sound.start();
  if (kind === "resume") p.mode = "play";
  else p.begin(kind === "load", kind === "city", kind === "legacy");
  menu();
  lock();
}
function pause() {
  p.keys.clear();
  altHeld = false;
  relock = false;
  altRelease = false;
  p.listening = false;
  if (p.mode === "play") {
    p.mode = "pause";
    menu();
  }
}
function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setPixelRatio(
    Math.min(devicePixelRatio, 1.45, Math.sqrt((optics.quality === "light" ? 1480000 : optics.quality === "balanced" ? 1910000 : 2780000) / w / h)),
  );
  renderer.setSize(w, h, false);
  optics.resize();
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
const placed: { x: number; y: number }[] = [];
function placeMarker(
  i: number,
  q: Point,
  y: number,
  title: string,
  detail: string,
  color: string,
) {
  const el = marks[i];
  const pt = vec(q.x, y, q.z).project(camera);
  const sin = Math.sin(p.yaw);
  const cos = Math.cos(p.yaw);
  const dx = q.x - p.x;
  const dz = q.z - p.z;
  const lead = dx * sin + dz * cos;
  const side = dz * sin - dx * cos;
  const edge = lead < 0.3 || Math.abs(pt.x) > 0.89;
  const x = edge ? (side > 0 ? 0.93 : 0.07) : 0.5 + 0.5 * pt.x;
  let top = edge ? 0.44 + (i % 3) * 0.105 : clamp(0.5 - 0.5 * pt.y, 0.12, 0.8);
  const step = Math.min(0.18, 69 / window.innerHeight);
  for (const d of [0, -1, 1, -2, 2, -3, 3]) {
    const candidate = top + step * d;
    if (
      candidate > 0.09 &&
      candidate < 0.84 &&
      !placed.some(
        (other) => Math.abs(other.x - x) < 68 / window.innerWidth &&
          Math.abs(other.y - candidate) < step * 0.95,
      )
    ) {
      top = candidate;
      break;
    }
  }
  placed.push({ x, y: top });
  el.style.left = `${x * 100}%`;
  el.style.top = `${top * 100}%`;
  el.hidden = false;
  el.style.color = color;
  const html = `${title}<small>${edge ? (side > 0 ? "  › " : " ‹  ") : ""}${
    detail
  }</small>`;
  if (el.innerHTML !== html) el.innerHTML = html;
}
function hud() {
  placed.length = 0;
  subtitles(p);
  if (!p.story.city) {
    marks.forEach(el => { el.hidden = true });
    coins.forEach((el, i) => { el.style.background = p.ammo[i] > 0 ? "#26252086" : "#edd495" });
    dreamHUD(p, placeMarker);
    return;
  }
  const n = p.nearby;
  const aim = p.aim();
  $("aimer").classList.toggle("lock", aim.index >= 0);
  $("veil").classList.toggle(
    "dim",
    p.z > 72.96 && p.z < 77.13 && !!p.lightsOut,
  );
  $("cmd").textContent = n
    ? `E  ${n.label}`
    : aim.index >= 0
      ? `左键  掷币  ·  ${decoys[aim.index - 20]?.name || lamps[aim.index]?.name || (p.region === 4 ? "敲铃" : p.region === 7 ? "叩门" : "踏板")}`
      : "";
  $("trace").textContent = p.traceTime > 0 ? p.trace : "";
  $("help").textContent =
    inLobby(p.x, p.z) ? p.z < -0.54 ? "" : p.story.landing.hold > 0 ? "" : "Shift 跑动或掷币点亮声控灯" :
    p.story.time < 10 && p.stage === 0 && p.z < 4.1 && !doors[0].open
      ? "鼠标环视  ·  WASD 移动  ·  E 开门"
      : p.z > 4.2 && p.story.time < 48 && !gates[0].open && !p.listening
        ? "长按右键侧耳  ·  左键掷币  ·  跑动也会响"
        : "";
  coins.forEach((el, i) => {
    el.style.background = p.ammo[i] > 0 ? "#26252086" : "#edd495";
  });
  const h = p.hunter;
  marks.forEach((el) => {
    el.hidden = true;
  });
  const area = p.region;
  const active = lamps.filter((l) => l.group === area);
  const lit = active.filter((l) => l.time > 0);
  $("info").textContent =
    p.z > 4 && gates[area] && !gates[area].open && (lit.length || p.listening)
      ? active
          .map((l) => l.name + (l.time > 0 ? ` ${Math.ceil(l.time)}″` : " ○"))
          .join("     ")
      : "";
  if (area === 2 && p.z > 49 && !gates[2].open) {
    if (p.listening || p.pressure.some(Boolean)) $("info").textContent =
        `双人同行   ${p.pressure.filter(Boolean).length} / 2`;
    if (p.listening) plates.forEach((l, i) => placeMarker(
          lamps.length + i,
          l,
          ground(l.z) + 0.33,
          "足",
          `${Math.round(dist(l, p))} m`,
          p.pressure[i] ? "#96fbe6" : "#ffce91",
        ),);
  }
  if (p.listening && area < 3 && gates[area].open && p.z < gates[area].z) {
    const g = gates[area];
    placeMarker(0, g, ground(g.z) + 1.92, "↓", g.name, "#98ffe1");
  }
  if (p.listening && (area === 0 || area === 1)) {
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
    if (p.listening || e.flash > 0) $("info").textContent = `挂牌  ${prices[e.phase]} 万`;
    if (p.listening && p.x < 18) bells.forEach((b, i) => placeMarker(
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
    if (!state.open[room]) {
      $("info").textContent = pads
        .map((pad, i) => {
          const times = state.arrivals(pad, p.clock, room + 1);
          const next = times.length
            ? `  ${times.map((t) => `${t.toFixed(1)}″`).join(" / ")}`
            : "";
          return `${pad.name} ${state.occupied[i] ? "●" : "○"}${next}`;
        })
        .join("     ");
      if (p.listening || Math.max(...state.atPad) > 0.35) $("help").textContent = room
          ? "脚步回放    −6 秒  /  −12 秒"
          : "脚步回放    −6 秒";
      if (p.listening && Math.abs(p.x) < 15) pads.forEach((b, i) => placeMarker(
            i,
            b,
            ground(b.z) + 0.46,
            String(i + 1),
            b.name,
            state.occupied[i] ? "#9fffc8" : "#ffda89",
          ),);
    } else if (p.listening) placeMarker(0, panels[room + 5], -5.53, "↓", "出口", "#9fffc8");
  }
  if (p.z >= 165.91) {
    $("money").hidden = true;
    $("aimer").hidden = !n;
    $("cmd").textContent = n ? `E  ${n.label}` : "";
    if (p.listening && p.echoes.arrived >= 0 && !p.echoes.meal.answered) {
      const a = p.echoes.arrived;
      const position = p.echoes.meal.served ? phonePlace(a) : tablePlace(a);
      placeMarker(0, position, -6.01, "◇", p.echoes.meal.served ? "手机" : "碗筷", "#f7cf98");
    }
  } else {
    $("money").hidden = false;
    $("aimer").hidden = false;
  }
  if (area === 7 && p.listening && p.echoes.arrived < 0) exits.forEach((b, i) => placeMarker(i, b, -5.54, "门", b.name, "#fbd79b"));
  if (area === 7 && p.z < 165.9 && p.echoes.doors.some((t) => t > 0)) $("info").textContent = exits
      .map((d, i) => (p.echoes.doors[i] > 0
          ? `${d.name} ${Math.ceil(p.echoes.doors[i])}″`
          : ""),)
      .join("  ");
  if (area === 3 && p.z < 78 && p.z > 70) {
    $("info").textContent = p.lightsOut
      ? `过车声  ·  ${(3.14 - p.train).toFixed(1)}`
      : p.exposure > 0
        ? "视线"
        : "";
    if (p.listening) $("help").textContent = "列车经过时，灯会熄灭。";
  }
  lamps.forEach((l, i) => {
    if (p.listening && l.group === area && !gates[l.group].open) placeMarker(
        i,
        l,
        ground(l.z) + 1.38,
        l.name,
        `${Math.round(dist(l, p))} m`,
        l.time > 0 ? "#b9ffce" : "#ffe3a1",
      );
  });
  if (
    h.state !== "idle" &&
    h.zone === area &&
    h.grace <= 0 &&
    (p.listening || (h.foot > 0 && p.warning > 0.12))
  ) {
    placeMarker(
      lamps.length + plates.length,
      h,
      ground(h.z) + 1.74,
      "!",
      `${Math.round(dist(h, p))} m`,
      "#ff8665",
    );
  }
  if (p.story.landing.photo > 0.1) {
    $("aimer").hidden = true;
    $("cmd").textContent = "";
    $("help").textContent = "E 收好照片";
  }
  extraHUD(p, (...args) => placeMarker(marks.length - 1, ...args));
  if (p.traceTime > 0) $("help").textContent = "";
  $("veil").style.setProperty("--danger", `rgba(129,17,4,${p.warning * 0.85})`);
}
function draw() {
  if (!ready()) return;
  const bob = 0.026 * Math.sin(p.stride * 5.54) * p.walking;
  const home = p.mode === "menu";
  const s = p.story;
  if (world !== s.district) {
    world = s.district;

    realtime.forEach(light => light.set(0, -45, 0, 0));
    renderer.shadowMap.needsUpdate = true;
    camera.far = s.city ? 33 : s.indoors ? 40 : 53;
  }
  const rise = home ? 0 : s.rising;
  const stagger = s.falling;
  const sink = ramp((stagger - 0.56) / 1.04);
  const dizzy = ramp(stagger / 0.67) * (1 - ramp((stagger - 1.12) / 0.79));
  camera.position.set(p.x, p.y + bob, p.z);
  if (rise)camera.position.lerp(vec(reunionPillow.x, reunionPillow.y, reunionPillow.z), rise);
  if (s.indoors && s.homeLife.seated)camera.position.lerp(vec(100, 1.286, 55.36), s.homeLife.seated);
  if (stagger) {
    // A short stumble, then the knees give way. Keep the eye above the carpet.
    camera.position.z += 0.68 * (1 - Math.exp(-stagger * 3.4));
    camera.position.x += 0.087 * dizzy * Math.sin(stagger * 4.1);
    camera.position.y = T.MathUtils.lerp(camera.position.y, 0.68, sink);
  }
  camera.rotation.set(
    p.pitch + (home ? -0.052 : 0) + rise * 0.195 - sink * 0.32 + dizzy * 0.04 * Math.sin(stagger * 5),
    p.yaw + pi + (home ? Math.sin(p.clock * 0.23) * 0.058 : 0),
    p.walking * 0.005 * Math.sin(p.stride * 2.7) - rise * 0.1 + sink * 0.071 + dizzy * 0.048 * Math.sin(stagger * 4.2),
    "YXZ"
  );
  camera.fov = 70 - p.focus * 9 + p.rush * 3 + dizzy * 3.2;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  const fog = scene.fog as T.FogExp2;
  fog.density = s.city ? 0.044 : s.indoors ? 0.034 : 0.023 + s.shade * 0.006;
  fog.color.setHex(s.city ? 0x142329 : s.indoors ? 0x152428 : s.kind ? 0x414343 : 0x16252d);
  if (s.shade > 0)fog.color.lerp(new T.Color(0x32111e), s.shade);
  setTime(p.clock);
  setMood(s.shade, s.flash, s.kind ? s.cover : s.indoors && p.z > 50 ? 0.34 : 0);
  worlds.draw(p);
  project(p);
  hands(p);
  eyelids(p);
  sound.update();
  if (p.mode === "play") hud();
  optics.paint(p);
}
function advance(sec: number, fixed = false) {
  if (!ready()) {
    if (fixed)worlds.finish(p.story.district);
    else {
      const fraction = worlds.step(p.story.district);
      if (!ready()) {
        card(fraction);
        return;
      }
      sec = 0;
    }
    card(1);
    last = performance.now();
  }
  const before = p.mode;
  while (sec > 1e-7) {
    const dt = Math.min(1 / 60, sec);
    p.tick(dt);
    if (!ready()) {
      if (fixed)worlds.finish(p.story.district);
      else {
        card(0);
        return;
      }
    }
    sec -= dt;
  }
  if (p.mode !== before) menu();
  draw();
}
const keys = (e: KeyboardEvent) => {
  if (e.code === "Escape" || e.code === "KeyP") {
    pause();
    return;
  }
  if (e.code === "KeyF") {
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
  if (!ready()) return;
  if (e.code === "Tab")p.story.togglePhone(p);
  if (e.code === "KeyR")p.story.replay(p);
  if (e.code === "KeyE") p.use();
  if (e.code === "Space") p.toss();
  if (e.code === "KeyQ") p.listening = true;
  if (e.code === "KeyM") {
    muted = sound.toggle();
    p.flash(muted ? "静音" : "声音已开", 1);
  }
  p.keys.add(e.code);
};
window.addEventListener("keydown", keys);
window.addEventListener("wheel", e => {
  if (p.mode === "play" && p.story.phone && e.deltaY !== 0) {
    p.story.scroll(-Math.sign(e.deltaY));
    e.preventDefault();
  }
}, { passive: false });
window.addEventListener("keyup", (e) => {
  p.keys.delete(e.code);
  if (e.key === "Alt" && altHeld) {
    altHeld = false;
    canvas.style.cursor = "none";
    if (altRelease) relock = true;
    else lock();
  }
  if (e.code === "KeyQ") p.listening = rightHeld;
});
window.addEventListener("resize", () => {
  resize();
  // Resizing a canvas clears its buffer, even while the simulation is stopped.
  if (p.mode === "pause" || p.mode === "end") draw();
});
window.addEventListener("blur", pause);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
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
  } else if (prior && !wasLocked && !altHeld) pause();
});
document.addEventListener("contextmenu", (e) => e.preventDefault());
document.addEventListener("mousemove", (e) => {
  if (p.mode !== "play" || altHeld || !ready()) return;
  const { movementX: x, movementY: y } = e;
  if (requesting || altRelease || document.hidden || wasLocked !== (document.pointerLockElement === canvas)) return;
  if (!usableMouseMotion(x, y)) return;
  // Unlocked movement is intentional for browsers that reject Pointer Lock.
  p.yaw -= x * 0.00255 * sensitivity;
  p.pitch = clamp(p.pitch - y * 0.00255 * sensitivity, -1.38, 1.36);
});
canvas.addEventListener("mousedown", (e) => {
  if (p.mode !== "play" || altHeld || !ready()) return;
  e.preventDefault();
  if (!document.pointerLockElement) lock();
  if (e.button === 2) {
    rightHeld = true;
    p.listening = true;
  }
  if (e.button === 0) p.toss();
});
window.addEventListener("mouseup", (e) => {
  if (e.button === 2) {
    rightHeld = false;
    p.listening = p.keys.has("KeyQ");
  }
});
let last = performance.now();
function frame(now: number) {
  const delta = clamp((now - last) / 1000, 0, 0.1);
  last = now;
  if (p.mode !== "pause" && p.mode !== "end") advance(delta);
  requestAnimationFrame(frame);
}
function beginNight() {
  if (!ready()) {
    const fraction = worlds.step(1);
    $("initial").style.transform = `scaleX(${fraction})`;
    if (!ready()) {
      window.setTimeout(beginNight, 12);
      return;
    }
  }
  resize();
  menu();
  draw();
  $("first-view").hidden = true;
  performance.mark("first room");
  last = performance.now();
  Object.assign(window, {
  render_game_to_text: () => JSON.stringify(
      {
        mode: p.mode,
        ready: ready(),
        districts: worlds.loaded(),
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
        story: storyState(p),
        location: !p.story.city ? placeName(p) : inLobby(p.x, p.z) ? "二楼门厅" :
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
        echo: p.echoes.copies,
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
        aim: p.aim(),
        nearby: p.nearby,
        hunter:
          p.hunter.state === "idle"
            ? null
            : { ...p.hunter, visible: visible(p, p.hunter) },
        shots: p.shots,
        rings: p.rings,
        trace: p.traceTime > 0 ? p.trace : "",
        muted,
        mix: sound.snapshot(),
        quality: optics.quality,
        draws: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
      },
      (_, v) => (typeof v === "number" ? +v.toFixed(3) : v),
    ),
  advanceTime: (ms: number) => {
    advance(ms / 1000, true);
    last = performance.now();
  },
});
  requestAnimationFrame(frame);
}
window.setTimeout(beginNight, 8);
